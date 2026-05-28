<template>
  <GridLayout rows="auto, *, auto" class="screen chat-screen">
    <GridLayout row="0" columns="auto, auto, *" class="header-row">
      <Label text="←" class="back-icon" @tap="goBack" />
      <UserAvatar :src="otherUser?.avatar_url" :name="otherUser?.username" size="sm" />
      <StackLayout col="2" class="chat-header-body">
        <Label :text="userName(otherUser?.username, 'Имя продавца')" class="title" />
        <Label :text="chats.state.currentChat?.listing.title || ''" class="muted small" textWrap="true" />
      </StackLayout>
    </GridLayout>

    <ScrollView row="1">
      <StackLayout>
        <ActivityIndicator :busy="chats.state.messagesBusy" />

        <GridLayout columns="120, *" class="card listing-preview" @tap="openListing">
          <GridLayout class="listing-preview-image">
            <Image v-if="chats.state.currentChat?.listing.cover_photo_url" :src="chats.state.currentChat?.listing.cover_photo_url" stretch="aspectFill" />
          </GridLayout>
          <StackLayout col="1">
            <Label :text="chats.state.currentChat?.listing.title || ''" class="title" textWrap="true" />
            <Label :text="formatPrice(chats.state.currentChat?.listing.price)" class="price" />
            <Label text="Открыть объявление" class="link" />
          </StackLayout>
        </GridLayout>

        <GridLayout
          v-for="message in chats.state.messages"
          :key="message.id"
          columns="*, *"
          class="message-row"
        >
          <StackLayout
            :col="isMine(message) ? 1 : 0"
            class="message-bubble"
            :class="isMine(message) ? 'message-me' : 'message-other'"
          >
            <Label :text="message.text" textWrap="true" class="message-text" />
            <Label :text="formatTime(message.created_at)" class="message-time" />
          </StackLayout>
        </GridLayout>
      </StackLayout>
    </ScrollView>

    <GridLayout row="2" columns="auto, *, auto" class="composer card-soft">
      <Label text="📎" class="composer-icon muted" />
      <TextField col="1" :text="draft" hint="Сообщение" class="composer-input" @textChange="draft = $event.value" />
      <Label col="2" text="➤" class="composer-send" @tap="send" />
    </GridLayout>
  </GridLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import UserAvatar from '~/components/UserAvatar.vue';
import { authStore } from '~/stores/auth';
import { chatsStore as chats } from '~/stores/chats';
import { uiStore } from '~/stores/ui';
import type { Message } from '~/types';
import { showError } from '~/utils/dialogs';
import { formatPrice, formatTime, userName } from '~/utils/format';

const props = defineProps<{ chatId: number }>();
const draft = ref('');

const otherUser = computed(() => {
  const chat = chats.state.currentChat;
  if (!chat) return null;
  return chat.buyer.id === authStore.state.me?.id ? chat.seller : chat.buyer;
});

onMounted(async () => {
  try {
    await chats.loadChat(props.chatId);
    chats.connect(props.chatId);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось открыть чат');
  }
});

onUnmounted(() => {
  chats.disconnect();
});

function isMine(message: Message) {
  return message.sender_id === authStore.state.me?.id;
}

async function send() {
  if (!draft.value.trim()) return;
  try {
    await chats.send(props.chatId, draft.value.trim());
    draft.value = '';
  } catch (error: any) {
    await showError(error?.message || 'Не удалось отправить сообщение');
  }
}

function openListing() {
  if (chats.state.currentChat?.listing.id) {
    uiStore.openListing(chats.state.currentChat.listing.id);
  }
}

function goBack() {
  chats.disconnect();
  uiStore.pop();
}
</script>
