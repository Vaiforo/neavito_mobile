<template>
  <GridLayout rows="auto, auto, *" class="screen">
    <BaseTextField row="0" v-model="search" hint="Поиск по избранному" />
    <Label row="1" text="↕ Сортировка" class="section-link center" />

    <ScrollView row="2">
      <StackLayout>
        <ActivityIndicator :busy="market.state.favoriteBusy" />
        <EmptyState
          v-if="!market.state.favoriteBusy && !visibleItems.length"
          title="Избранное пусто"
          message="Добавляй объявления в избранное из ленты и карточки объявления."
        />

        <ListingRow
          v-for="item in visibleItems"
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
import { computed, onMounted, ref } from 'vue';
import BaseTextField from '~/components/BaseTextField.vue';
import EmptyState from '~/components/EmptyState.vue';
import ListingRow from '~/components/ListingRow.vue';
import { marketStore as market } from '~/stores/market';
import { uiStore } from '~/stores/ui';
import type { ListingCard } from '~/types';
import { showError } from '~/utils/dialogs';

const search = ref('');
const visibleItems = computed(() => {
  const text = search.value.trim().toLowerCase();
  if (!text) return market.state.favoriteItems;
  return market.state.favoriteItems.filter((item) =>
    [item.title, item.city, item.address].join(' ').toLowerCase().includes(text),
  );
});

onMounted(load);

async function load() {
  try {
    await market.loadFavorites();
  } catch (error: any) {
    await showError(error?.message || 'Не удалось загрузить избранное');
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
