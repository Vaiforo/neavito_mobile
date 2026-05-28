<template>
  <GridLayout rows="auto, auto, *" class="screen">
    <BaseTextField row="0" v-model="search" hint="Поиск по чатам" />
    <StatusChips row="1" v-model="filter" :items="filterItems as any" />

    <ScrollView row="2">
      <StackLayout>
        <ActivityIndicator :busy="chats.state.busy" />

        <EmptyState
          v-if="!chats.state.busy && !visibleItems.length"
          title="Чатов пока нет"
          message="Открой объявление и нажми «Написать», чтобы создать чат."
        />

        <GridLayout
          v-for="chat in visibleItems"
          :key="chat.id"
          columns="auto, *, auto"
          class="chat-row card"
          @tap="uiStore.openChat(chat.id)"
        >
          <UserAvatar :src="chat.other_user.avatar_url" :name="chat.other_user.username" size="md" />
          <StackLayout col="1" class="chat-body">
            <Label :text="userName(chat.other_user.username, 'Имя продавца')" class="title" />
            <Label :text="chat.listing.title" class="muted" textWrap="true" />
            <Label :text="chat.last_message?.text || 'Нет сообщений'" class="muted small" textWrap="true" />
          </StackLayout>
          <StackLayout col="2" class="chat-meta">
            <Label :text="formatTime(chat.updated_at)" class="muted small right" />
            <Label v-if="chat.unread_count" :text="String(chat.unread_count)" class="unread-badge" />
          </StackLayout>
        </GridLayout>
      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import BaseTextField from '~/components/BaseTextField.vue';
import EmptyState from '~/components/EmptyState.vue';
import StatusChips from '~/components/StatusChips.vue';
import UserAvatar from '~/components/UserAvatar.vue';
import { chatsStore as chats } from '~/stores/chats';
import { uiStore } from '~/stores/ui';
import { showError } from '~/utils/dialogs';
import { formatTime, userName } from '~/utils/format';

const search = ref('');
const filter = ref<'all' | 'unread'>('all');
const filterItems = [
  { value: 'all', label: 'Все' },
  { value: 'unread', label: 'Непрочитанные' },
];

const visibleItems = computed(() => {
  const items = chats.state.items.filter((item) =>
    !search.value.trim()
      ? true
      : [item.other_user.username || '', item.listing.title, item.last_message?.text || '']
          .join(' ')
          .toLowerCase()
          .includes(search.value.trim().toLowerCase()),
  );
  return filter.value === 'unread' ? items.filter((item) => item.unread_count > 0) : items;
});

watch(search, () => load());
watch(filter, () => {
  chats.state.unreadOnly = filter.value === 'unread';
});

onMounted(load);

async function load() {
  try {
    chats.state.search = search.value.trim();
    await chats.loadChats();
  } catch (error: any) {
    await showError(error?.message || 'Не удалось загрузить чаты');
  }
}
</script>
