import { ApplicationSettings } from '@nativescript/core';

const ACCESS_KEY = 'neavito.access_token';
const REFRESH_KEY = 'neavito.refresh_token';

export function getAccessToken(): string {
  return ApplicationSettings.getString(ACCESS_KEY, '');
}

export function getRefreshToken(): string {
  return ApplicationSettings.getString(REFRESH_KEY, '');
}

export function hasSession(): boolean {
  return Boolean(getAccessToken() && getRefreshToken());
}

export function saveTokens(accessToken: string, refreshToken: string): void {
  ApplicationSettings.setString(ACCESS_KEY, accessToken);
  ApplicationSettings.setString(REFRESH_KEY, refreshToken);
}

export function clearTokens(): void {
  ApplicationSettings.remove(ACCESS_KEY);
  ApplicationSettings.remove(REFRESH_KEY);
}
