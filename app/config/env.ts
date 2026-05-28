import { ApplicationSettings } from '@nativescript/core';

/**
 * По умолчанию приложение умеет работать в двух частых режимах:
 * 1) Android Emulator -> http://10.0.2.2:8000
 * 2) Реальный Android по USB -> http://127.0.0.1:8000 + команда `adb reverse tcp:8000 tcp:8000`
 *
 * Для запуска по Wi-Fi/LAN можно заменить первый адрес на IP ПК, например:
 * http://192.168.1.151:8000
 */
const DEFAULT_API_ORIGINS = ['http://127.0.0.1:8000', 'http://10.0.2.2:8000'];
const API_PREFIX = '/api/v1';
const API_ORIGIN_KEY = 'neavito.api_origin';

function normalizeOrigin(value: string): string {
  return value.trim().replace(/\/+$/, '');
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const normalized = normalizeOrigin(value);
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  }).map(normalizeOrigin);
}

export function getApiOriginCandidates(): string[] {
  const saved = ApplicationSettings.getString(API_ORIGIN_KEY, '');
  return unique([saved, ...DEFAULT_API_ORIGINS]);
}

export function getApiOrigin(): string {
  return getApiOriginCandidates()[0] || DEFAULT_API_ORIGINS[0];
}

export function setApiOrigin(value: string): void {
  ApplicationSettings.setString(API_ORIGIN_KEY, normalizeOrigin(value));
}

export function markApiOriginAvailable(value: string): void {
  setApiOrigin(value);
}

export function getApiBaseUrl(origin = getApiOrigin()): string {
  return `${normalizeOrigin(origin)}${API_PREFIX}`;
}

export function getWsBaseUrl(origin = getApiOrigin()): string {
  return normalizeOrigin(origin).replace(/^http/, 'ws');
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return `${getApiOrigin()}/${url.replace(/^\//, '')}`;
}
