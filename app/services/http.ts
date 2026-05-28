import { getApiBaseUrl, getApiOriginCandidates, markApiOriginAvailable } from '~/config/env';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from './storage';

const REQUEST_TIMEOUT_MS = 8000;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Response> {
  const AbortControllerCtor = (globalThis as any).AbortController;

  if (AbortControllerCtor) {
    const controller = new AbortControllerCtor();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...init, signal: controller.signal as any });
    } finally {
      clearTimeout(timeout);
    }
  }

  return Promise.race([
    fetch(url, init),
    new Promise<Response>((_, reject) => {
      setTimeout(() => reject(new Error(`Request timeout after ${timeoutMs}ms`)), timeoutMs);
    }),
  ]);
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function buildUrl(origin: string, path: string, query?: Record<string, any>): string {
  const url = new URL(`${getApiBaseUrl(origin)}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      url.searchParams.set(key, String(value));
    });
  }
  return url.toString();
}

async function parseResponse(response: Response): Promise<any> {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

function stringifyApiPayload(payload: any): string {
  if (!payload) return '';
  if (typeof payload === 'string') return payload;

  const detail = payload.detail ?? payload.message ?? payload.error;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === 'string') return item;
        const path = Array.isArray(item?.loc) ? item.loc.join('.') : '';
        const msg = item?.msg || item?.message || JSON.stringify(item);
        return path ? `${path}: ${msg}` : msg;
      })
      .join('\n');
  }

  if (typeof detail === 'string') return detail;
  if (detail && typeof detail === 'object') {
    try {
      return JSON.stringify(detail);
    } catch {
      return String(detail);
    }
  }

  try {
    return JSON.stringify(payload);
  } catch {
    return String(payload);
  }
}

async function refreshTokensRequest(origin: string): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  const response = await fetchWithTimeout(`${getApiBaseUrl(origin)}/auth/refresh`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!response.ok) {
    clearTokens();
    return false;
  }

  const data = await response.json();
  saveTokens(data.access_token, data.refresh_token);
  markApiOriginAvailable(origin);
  return true;
}

function prepareRequest(options: {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
  skipAuth?: boolean;
}) {
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  const token = getAccessToken();
  if (!options.skipAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let body = options.body;
  if (body && !(body instanceof FormData) && typeof body !== 'string') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  return { method, headers, body };
}

export async function request<T>(options: {
  method?: string;
  path: string;
  query?: Record<string, any>;
  body?: any;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  retry?: boolean;
}): Promise<T> {
  const origins = getApiOriginCandidates();
  let lastNetworkError: any = null;

  for (const origin of origins) {
    const { method, headers, body } = prepareRequest(options);

    let response: Response;
    try {
      response = await fetchWithTimeout(buildUrl(origin, options.path, options.query), {
        method,
        headers,
        body,
      });
    } catch (error) {
      lastNetworkError = error;
      continue;
    }

    markApiOriginAvailable(origin);

    if (response.status === 401 && !options.skipAuth && options.retry !== false && getRefreshToken()) {
      const refreshed = await refreshTokensRequest(origin);
      if (refreshed) {
        return request<T>({ ...options, retry: false });
      }
    }

    const data = await parseResponse(response);

    if (!response.ok) {
      const message = stringifyApiPayload(data) || response.statusText || 'Ошибка запроса';
      throw new ApiError(response.status, message);
    }

    return data as T;
  }

  const details = lastNetworkError?.message ? ` (${lastNetworkError.message})` : '';
  throw new ApiError(
    0,
    `Не удалось подключиться к backend${details}. Проверь, что API запущен на 0.0.0.0:8000, а для телефона по USB выполнена команда adb reverse tcp:8000 tcp:8000.`,
  );
}
