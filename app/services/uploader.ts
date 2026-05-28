import { getApiBaseUrl } from '~/config/env';
import { toUserMessage } from '~/utils/dialogs';
import { getAccessToken } from './storage';

declare const java: any;
declare const okhttp3: any;

let okHttpClient: any = null;

function getClient(): any {
  if (!okHttpClient) {
    okHttpClient = new okhttp3.OkHttpClient.Builder()
      .retryOnConnectionFailure(true)
      .build();
  }

  return okHttpClient;
}

function getFileName(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/');
  return normalized.split('/').pop() || `photo_${Date.now()}.jpg`;
}

function guessMimeType(filePath: string): string {
  const lower = filePath.toLowerCase();

  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.jpeg') || lower.endsWith('.jpg')) return 'image/jpeg';

  return 'image/jpeg';
}

function parsePayload(raw: string): any {
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function buildUploadError(payload: any, fallback = 'Ошибка загрузки файла'): Error {
  if (typeof payload === 'string') {
    return new Error(payload || fallback);
  }

  return new Error(toUserMessage(payload?.detail || payload?.message || payload, fallback));
}

export async function uploadMultipart(options: {
  path: string;
  fieldName: string;
  files: string[];
}): Promise<any[]> {
  if (!options.files.length) return [];

  const token = getAccessToken();
  if (!token) {
    throw new Error('Нужно войти в аккаунт');
  }

  const multipartBuilder = new okhttp3.MultipartBody.Builder()
    .setType(okhttp3.MultipartBody.FORM);

  for (const filePath of options.files) {
    const file = new java.io.File(filePath);

    if (!file.exists()) {
      throw new Error(`Файл не найден: ${getFileName(filePath)}`);
    }

    const mediaType = okhttp3.MediaType.parse(guessMimeType(filePath));
    const fileBody = okhttp3.RequestBody.create(mediaType, file);

    multipartBuilder.addFormDataPart(
      options.fieldName,
      getFileName(filePath),
      fileBody
    );
  }

  const request = new okhttp3.Request.Builder()
    .url(`${getApiBaseUrl()}${options.path}`)
    .addHeader('Accept', 'application/json')
    .addHeader('Authorization', `Bearer ${token}`)
    .post(multipartBuilder.build())
    .build();

  return new Promise((resolve, reject) => {
    const Callback = okhttp3.Callback.extend({
      onFailure: (_call: any, error: any) => {
        const message = error?.getMessage?.() || error?.toString?.() || 'Ошибка загрузки файла';
        setTimeout(() => reject(new Error(message)), 0);
      },

      onResponse: (_call: any, response: any) => {
        let raw = '';
        let statusCode = 0;

        try {
          statusCode = Number(response.code());
          const body = response.body();
          raw = body ? String(body.string() || '') : '';
        } catch (error: any) {
          const message = error?.getMessage?.() || error?.toString?.() || 'Ошибка чтения ответа сервера';
          setTimeout(() => reject(new Error(message)), 0);
          try { response.close(); } catch {}
          return;
        }

        try { response.close(); } catch {}

        const payload = parsePayload(raw);

        setTimeout(() => {
          if (statusCode < 200 || statusCode >= 300) {
            reject(buildUploadError(payload));
            return;
          }

          if (!Array.isArray(payload)) {
            reject(new Error('Сервер вернул некорректный ответ при загрузке файла'));
            return;
          }

          resolve(payload);
        }, 0);
      },
    });

    getClient().newCall(request).enqueue(new Callback());
  });
}
