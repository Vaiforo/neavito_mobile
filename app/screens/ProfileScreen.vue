<template>
  <GridLayout rows="auto, auto, auto, *" class="screen">
    <GridLayout row="0" columns="auto, *" class="profile-top card-soft">
      <UserAvatar :src="auth.state.me?.profile.avatar_url" :name="auth.state.me?.profile.username" size="lg" />
      <StackLayout col="1" class="seller-card-body">
        <Label :text="userName(auth.state.me?.profile.username, 'Имя пользователя')" class="screen-title-sm" />
        <Label text="Редактировать" class="link" @tap="uiStore.openProfileEdit(false)" />
      </StackLayout>
    </GridLayout>

    <Button row="1" text="＋ Разместить новое объявление" class="btn btn-primary" @tap="uiStore.openListingForm()" />

    <StackLayout row="2" class="profile-stats">
      <Label text="Товары пользователя" class="section-title center" />
      <Label :text="`Товаров на продаже: ${auth.state.me?.items_count_active || 0}`" class="muted center" />
      <StatusChips v-model="market.state.myStatus" :items="statusItems as any" />
    </StackLayout>

    <ScrollView row="3">
      <StackLayout>
        <ActivityIndicator :busy="market.state.myBusy" />
        <EmptyState
          v-if="!market.state.myBusy && !market.state.myItems.length"
          title="Объявлений пока нет"
          message="Создай первое объявление и оно появится здесь."
        />

        <ListingRow
          v-for="item in market.state.myItems"
          :key="item.id"
          :item="item"
          show-edit
          show-status
          @open="uiStore.openListing(item.id)"
          @edit="uiStore.openListingForm(item.id)"
          @favorite="noop"
        />

        <Button text="Выйти" class="btn btn-secondary" @tap="logout" />
      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import EmptyState from '~/components/EmptyState.vue';
import ListingRow from '~/components/ListingRow.vue';
import StatusChips from '~/components/StatusChips.vue';
import UserAvatar from '~/components/UserAvatar.vue';
import { authStore as auth } from '~/stores/auth';
import { marketStore as market } from '~/stores/market';
import { uiStore } from '~/stores/ui';
import { showError } from '~/utils/dialogs';
import { userName } from '~/utils/format';

const statusItems = [
  { value: 'active', label: 'Продаётся' },
  { value: 'sold', label: 'Продано' },
  { value: 'draft', label: 'Черновики' },
];

watch(
  () => market.state.myStatus,
  () => {
    load();
  },
);

onMounted(load);

async function load() {
  try {
    await auth.fetchMe();
    await market.loadMyListings();
  } catch (error: any) {
    await showError(error?.message || 'Не удалось загрузить профиль');
  }
}

async function logout() {
  await auth.logout();
}

function noop() {
  // owner listings do not use favorite action
}
</script>
