import { computed, reactive } from 'vue';
import { api } from '~/services/api';
import { clearTokens, getRefreshToken, hasSession, saveTokens } from '~/services/storage';
import type { MeResponse } from '~/types';
import { uiStore } from './ui';

const state = reactive({
  me: null as MeResponse | null,
  booting: true,
  busy: false,
});

export const authStore = {
  state,
  isAuthenticated: computed(() => Boolean(state.me)),
  userId: computed(() => state.me?.id ?? null),

  async initialize() {
    state.booting = true;
    try {
      if (!hasSession()) {
        uiStore.replaceWithAuth();
        return;
      }
      await this.fetchMe();
      uiStore.resetToTab('feed');
      uiStore.ensureProfileCompleted(Boolean(state.me?.profile.is_profile_complete));
    } catch {
      clearTokens();
      state.me = null;
      uiStore.replaceWithAuth();
    } finally {
      state.booting = false;
    }
  },

  async fetchMe() {
    state.me = await api.me();
    uiStore.ensureProfileCompleted(Boolean(state.me?.profile.is_profile_complete));
    return state.me;
  },

  async loginOrRegister(payload: { email: string; password: string; passwordConfirm?: string }) {
    state.busy = true;
    try {
      const response = payload.passwordConfirm
        ? await api.register(payload.email, payload.password, payload.passwordConfirm)
        : await api.login(payload.email, payload.password);
      saveTokens(response.access_token, response.refresh_token);
      await this.fetchMe();
      uiStore.resetToTab('feed');
      uiStore.ensureProfileCompleted(Boolean(state.me?.profile.is_profile_complete));
    } finally {
      state.busy = false;
    }
  },

  async logout() {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await api.logout(refreshToken);
      }
    } catch {
      // ignore backend logout errors
    } finally {
      clearTokens();
      state.me = null;
      uiStore.replaceWithAuth();
    }
  },

  async saveProfile(payload: {
    username?: string | null;
    city?: string | null;
    address?: string | null;
    about?: string | null;
    email?: string | null;
    avatar_upload_id?: string | null;
  }) {
    state.busy = true;
    try {
      state.me = await api.updateProfile(payload);
      uiStore.ensureProfileCompleted(Boolean(state.me?.profile.is_profile_complete));
      return state.me;
    } finally {
      state.busy = false;
    }
  },

  async changePassword(currentPassword: string, password: string, passwordConfirm: string) {
    state.busy = true;
    try {
      return await api.changePassword(currentPassword, password, passwordConfirm);
    } finally {
      state.busy = false;
    }
  },
};
