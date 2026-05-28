<template>
  <Page actionBarHidden="true" class="page">
    <GridLayout rows="*, auto" class="page-wrap">
      <ActivityIndicator v-if="auth.state.booting" :busy="true" row="0" class="boot-loader" />

      <AuthScreen v-else-if="screen.name === 'auth'" row="0" :key="screenKey" />
      <FeedScreen v-else-if="screen.name === 'feed'" row="0" :key="screenKey" />
      <ChatsScreen v-else-if="screen.name === 'chats'" row="0" :key="screenKey" />
      <FavoritesScreen v-else-if="screen.name === 'favorites'" row="0" :key="screenKey" />
      <ProfileScreen v-else-if="screen.name === 'profile'" row="0" :key="screenKey" />
      <ListingDetailScreen
        v-else-if="screen.name === 'listing-detail'"
        row="0"
        :key="screenKey"
        :listing-id="screen.props?.listingId"
      />
      <SellerProfileScreen
        v-else-if="screen.name === 'seller-profile'"
        row="0"
        :key="screenKey"
        :user-id="screen.props?.userId"
      />
      <ChatRoomScreen v-else-if="screen.name === 'chat-room'" row="0" :key="screenKey" :chat-id="screen.props?.chatId" />
      <ProfileEditScreen
        v-else-if="screen.name === 'profile-edit'"
        row="0"
        :key="screenKey"
        :forced="Boolean(screen.props?.forced)"
      />
      <ListingFormScreen
        v-else-if="screen.name === 'listing-form'"
        row="0"
        :key="screenKey"
        :listing-id="screen.props?.listingId"
      />

      <AppBottomTabs
        v-if="uiStore.showTabs && screen.name !== 'auth'"
        row="1"
        :active-tab="uiStore.state.activeTab"
      />
    </GridLayout>
  </Page>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import AppBottomTabs from '~/components/AppBottomTabs.vue';
import AuthScreen from '~/screens/AuthScreen.vue';
import ChatRoomScreen from '~/screens/ChatRoomScreen.vue';
import ChatsScreen from '~/screens/ChatsScreen.vue';
import FavoritesScreen from '~/screens/FavoritesScreen.vue';
import FeedScreen from '~/screens/FeedScreen.vue';
import ListingDetailScreen from '~/screens/ListingDetailScreen.vue';
import ListingFormScreen from '~/screens/ListingFormScreen.vue';
import ProfileEditScreen from '~/screens/ProfileEditScreen.vue';
import ProfileScreen from '~/screens/ProfileScreen.vue';
import SellerProfileScreen from '~/screens/SellerProfileScreen.vue';
import { authStore as auth } from '~/stores/auth';
import { uiStore } from '~/stores/ui';

const screen = computed(() => uiStore.currentScreen.value);
const screenKey = computed(() => `${screen.value.name}-${JSON.stringify(screen.value.props || {})}`);

onMounted(async () => {
  await auth.initialize();
});
</script>
