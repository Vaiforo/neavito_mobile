import { computed, reactive } from 'vue';
import type { ScreenEntry } from '~/types';

export type RootTab = 'feed' | 'chats' | 'favorites' | 'profile';

const state = reactive({
  activeTab: 'feed' as RootTab,
  stack: [] as ScreenEntry[],
});

export const currentScreen = computed<ScreenEntry>(() => {
  const top = state.stack[state.stack.length - 1];
  if (top) return top;
  return { name: state.activeTab };
});

export const uiStore = {
  state,
  currentScreen,
  showTabs: computed(() => currentScreen.value.showTabs !== false && currentScreen.value.name !== 'auth'),

  resetToTab(tab: RootTab = 'feed') {
    state.activeTab = tab;
    state.stack = [];
  },

  goToTab(tab: RootTab) {
    state.activeTab = tab;
    state.stack = [];
  },

  push(name: ScreenEntry['name'], props: Record<string, any> = {}, showTabs = false) {
    state.stack.push({ name, props, showTabs });
  },

  pop() {
    state.stack.pop();
  },

  openListing(listingId: number) {
    state.stack.push({ name: 'listing-detail', props: { listingId }, showTabs: true });
  },

  openSeller(userId: number) {
    state.stack.push({ name: 'seller-profile', props: { userId }, showTabs: true });
  },

  openChat(chatId: number) {
    state.stack.push({ name: 'chat-room', props: { chatId }, showTabs: false });
  },

  openProfileEdit(forced = false) {
    state.stack.push({ name: 'profile-edit', props: { forced }, showTabs: false });
  },

  openListingForm(listingId?: number) {
    state.stack.push({ name: 'listing-form', props: { listingId }, showTabs: false });
  },

  replaceWithAuth() {
    state.activeTab = 'feed';
    state.stack = [{ name: 'auth', showTabs: false }];
  },

  ensureProfileCompleted(isComplete: boolean) {
    if (!isComplete) {
      const top = state.stack[state.stack.length - 1];
      if (top?.name !== 'profile-edit') {
        state.stack = [{ name: 'profile-edit', props: { forced: true }, showTabs: false }];
      }
      return;
    }

    const top = state.stack[state.stack.length - 1];
    if (top?.name === 'profile-edit' && top?.props?.forced) {
      state.stack = [];
      state.activeTab = 'feed';
    }
  },
};
