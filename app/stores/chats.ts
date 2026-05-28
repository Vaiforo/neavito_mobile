import { reactive } from 'vue';
import { api } from '~/services/api';
import { closeChatSocket, openChatSocket, pingChatSocket } from '~/services/realtime';
import type { ChatDetail, ChatListItem, Message } from '~/types';

const state = reactive({
  items: [] as ChatListItem[],
  busy: false,
  search: '',
  unreadOnly: false,

  currentChat: null as ChatDetail | null,
  messages: [] as Message[],
  messagesBusy: false,
  socketConnected: false,
});

let pingTimer: any = null;

function applyMessageCreated(message: Message) {
  const exists = state.messages.some((item) => item.id === message.id);
  if (!exists) {
    state.messages = [...state.messages, message];
  }

  const listItem = state.items.find((item) => item.id === message.chat_id);
  if (listItem) {
    listItem.last_message = message;
    if (state.currentChat && message.sender_id !== state.currentChat.buyer.id && message.sender_id !== state.currentChat.seller.id) {
      listItem.unread_count += 1;
    }
    state.items = [...state.items];
  }
}

function applyMessagesRead(updatedIds: number[], readAt: string) {
  state.messages = state.messages.map((message) => {
    if (updatedIds.includes(message.id)) {
      return { ...message, is_read: true, read_at: readAt };
    }
    return message;
  });
}

export const chatsStore = {
  state,

  async loadChats() {
    state.busy = true;
    try {
      const response = await api.chats({ search: state.search, limit: 50 });
      state.items = state.unreadOnly ? response.items.filter((item) => item.unread_count > 0) : response.items;
      return state.items;
    } finally {
      state.busy = false;
    }
  },

  async openByListing(listingId: number) {
    return api.createChatByListing(listingId);
  },

  async loadChat(chatId: number) {
    state.messagesBusy = true;
    try {
      state.currentChat = await api.chat(chatId);
      const messagesResponse = await api.messages(chatId, { limit: 100 });
      state.messages = messagesResponse.items;
      await api.readChat(chatId);
      return state.currentChat;
    } finally {
      state.messagesBusy = false;
    }
  },

  async send(chatId: number, text: string) {
    const message = await api.sendMessage(chatId, text);
    applyMessageCreated(message);
    return message;
  },

  connect(chatId: number) {
    closeChatSocket();
    if (pingTimer) {
      clearInterval(pingTimer);
    }

    openChatSocket(chatId, {
      onOpen: () => {
        state.socketConnected = true;
      },
      onClose: () => {
        state.socketConnected = false;
      },
      onMessage: async (payload) => {
        if (payload.type === 'message_created' && payload.message) {
          applyMessageCreated(payload.message);
          if (state.currentChat?.id === chatId) {
            await api.readChat(chatId);
          }
        }

        if (payload.type === 'messages_read') {
          applyMessagesRead(payload.updated_message_ids || [], payload.read_at);
        }
      },
    });

    pingTimer = setInterval(() => {
      pingChatSocket();
    }, 15000);
  },

  disconnect() {
    state.socketConnected = false;
    if (pingTimer) {
      clearInterval(pingTimer);
      pingTimer = null;
    }
    closeChatSocket();
  },
};
