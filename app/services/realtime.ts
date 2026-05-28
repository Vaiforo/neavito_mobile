import { getWsBaseUrl } from '~/config/env';
import { getAccessToken } from './storage';

declare const okhttp3: any;

type ChatSocketHandlers = {
  onMessage: (payload: any) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (error: any) => void;
};

type ChatSocket = {
  readonly readyState: number;
  send: (data: string) => boolean;
  close: () => void;
};

const CONNECTING = 0;
const OPEN = 1;
const CLOSING = 2;
const CLOSED = 3;

let socket: ChatSocket | null = null;
let okHttpClient: any = null;

function getClient(): any {
  if (!okHttpClient) {
    okHttpClient = new okhttp3.OkHttpClient.Builder()
      .retryOnConnectionFailure(true)
      .build();
  }

  return okHttpClient;
}

function dispatch(callback: () => void): void {
  setTimeout(callback, 0);
}

function handleRawMessage(raw: any, handlers: ChatSocketHandlers): void {
  const text = String(raw ?? '');

  try {
    handlers.onMessage(JSON.parse(text));
  } catch {
    // Backend sends JSON for chat events. Non-JSON service messages are ignored.
  }
}

function createBrowserSocket(url: string, handlers: ChatSocketHandlers): ChatSocket | null {
  const WebSocketCtor = (globalThis as any).WebSocket;

  if (!WebSocketCtor) return null;

  const ws = new WebSocketCtor(url);

  ws.onopen = () => handlers.onOpen?.();
  ws.onmessage = (event: any) => handleRawMessage(event.data, handlers);
  ws.onerror = (error: any) => handlers.onError?.(error);
  ws.onclose = () => handlers.onClose?.();

  return {
    get readyState() {
      return Number(ws.readyState);
    },
    send(data: string) {
      if (ws.readyState !== OPEN) return false;
      ws.send(data);
      return true;
    },
    close() {
      ws.close();
    },
  };
}

function createAndroidSocket(url: string, handlers: ChatSocketHandlers): ChatSocket {
  let nativeSocket: any = null;
  let readyState = CONNECTING;

  const Listener = okhttp3.WebSocketListener.extend({
    onOpen: (webSocket: any) => {
      nativeSocket = webSocket;
      readyState = OPEN;
      dispatch(() => handlers.onOpen?.());
    },

    onMessage: (_webSocket: any, text: any) => {
      dispatch(() => handleRawMessage(text, handlers));
    },

    onClosing: (webSocket: any, code: number, reason: string) => {
      readyState = CLOSING;
      try { webSocket.close(code || 1000, reason || ''); } catch {}
    },

    onClosed: () => {
      readyState = CLOSED;
      dispatch(() => handlers.onClose?.());
    },

    onFailure: (_webSocket: any, error: any, response: any) => {
      readyState = CLOSED;

      const message =
        error?.getMessage?.() ||
        error?.toString?.() ||
        response?.message?.() ||
        'WebSocket connection failed';

      dispatch(() => {
        handlers.onError?.(new Error(String(message)));
        handlers.onClose?.();
      });
    },
  });

  const request = new okhttp3.Request.Builder()
    .url(url)
    .build();

  nativeSocket = getClient().newWebSocket(request, new Listener());

  const wrapper: any = {
    send(data: string) {
      if (!nativeSocket || readyState !== OPEN) return false;
      return Boolean(nativeSocket.send(String(data)));
    },

    close() {
      if (!nativeSocket || readyState === CLOSED) return;
      readyState = CLOSING;
      try {
        nativeSocket.close(1000, 'normal');
      } catch {
        readyState = CLOSED;
      }
    },
  };

  Object.defineProperty(wrapper, 'readyState', {
    get: () => readyState,
  });

  return wrapper as ChatSocket;
}

function createChatSocket(url: string, handlers: ChatSocketHandlers): ChatSocket {
  const browserSocket = createBrowserSocket(url, handlers);
  if (browserSocket) return browserSocket;

  if (typeof okhttp3 === 'undefined') {
    throw new Error('WebSocket runtime is not available');
  }

  return createAndroidSocket(url, handlers);
}

export function openChatSocket(chatId: number, handlers: ChatSocketHandlers): ChatSocket | null {
  closeChatSocket();

  const token = getAccessToken();
  if (!token) {
    handlers.onError?.(new Error('Нужно войти в аккаунт'));
    return null;
  }

  const url = `${getWsBaseUrl()}/api/v1/chats/ws/chats/${chatId}?token=${encodeURIComponent(token)}`;

  try {
    socket = createChatSocket(url, handlers);
    return socket;
  } catch (error) {
    handlers.onError?.(error);
    handlers.onClose?.();
    socket = null;
    return null;
  }
}

export function pingChatSocket(): void {
  if (socket?.readyState === OPEN) {
    socket.send('ping');
  }
}

export function closeChatSocket(): void {
  if (socket) {
    socket.close();
    socket = null;
  }
}
