<template>
  <GridLayout rows="auto, *" class="screen">
    <GridLayout row="0" columns="auto, *" class="header-row">
      <Label text="←" class="back-icon" @tap="uiStore.pop()" />
      <Label text="Профиль продавца" class="screen-title-sm center" col="1" />
    </GridLayout>

    <ScrollView row="1">
      <StackLayout>
        <ActivityIndicator :busy="market.state.publicBusy" />

        <GridLayout columns="auto, *" class="card seller-profile-top">
          <UserAvatar :src="market.state.publicUser?.avatar_url" :name="market.state.publicUser?.username" size="lg" />
          <StackLayout col="1" class="seller-card-body">
            <Label :text="userName(market.state.publicUser?.username, 'Имя продавца')" class="screen-title-sm" />
            <Label :text="`На продаже: ${market.state.publicUser?.items_count_active || 0}`" class="muted" />
            <Label :text="`Продано: ${market.state.publicUser?.items_count_sold || 0}`" class="muted" />
          </StackLayout>
        </GridLayout>

        <StatusChips v-model="market.state.publicStatus" :items="statusItems as any" />

        <EmptyState
          v-if="!market.state.publicBusy && !market.state.publicListings.length"
          title="У продавца пока нет объявлений"
          message="Попробуй переключить статус или вернись позже."
        />

        <ListingRow
          v-for="item in market.state.publicListings"
          :key="item.id"
          :item="item"
          @open="uiStore.openListing(item.id)"
          @favorite="toggleFavorite(item)"
        />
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
import { marketStore as market } from '~/stores/market';
import { uiStore } from '~/stores/ui';
import type { ListingCard } from '~/types';
import { showError } from '~/utils/dialogs';
import { userName } from '~/utils/format';

const props = defineProps<{ userId: number }>();
const statusItems = [
  { value: 'active', label: 'Продаётся' },
  { value: 'sold', label: 'Продано' },
];

watch(
  () => market.state.publicStatus,
  () => {
    load();
  },
);

onMounted(load);

async function load() {
  try {
    await market.loadPublicUser(props.userId);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось открыть профиль продавца');
  }
}

async function toggleFavorite(item: ListingCard) {
  try {
    await market.toggleFavorite(item);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось обновить избранное');
  }
}
</script>
