<template>
  <GridLayout rows="auto, auto, auto, *, auto" class="screen">
    <BaseTextField row="0" v-model="search" hint="Поиск" />

    <CategoryChips
      row="1"
      :items="market.state.categories"
      v-model="market.state.feedFilters.categoryId"
    />

    <StackLayout row="2" class="sort-row">
      <Label text="↕ Сортировка" class="section-link center" />
      <StatusChips v-model="market.state.feedFilters.sort" :items="sortItems as any" />
    </StackLayout>

    <ScrollView row="3">
      <StackLayout>
        <ActivityIndicator :busy="market.state.feedBusy" />
        <EmptyState
          v-if="!market.state.feedBusy && !market.state.feedItems.length"
          title="Объявлений пока нет"
          message="Попробуй изменить фильтр или создай первое объявление в профиле."
        />

        <FlexboxLayout v-else flexWrap="wrap" justifyContent="space-between">
          <ListingCardGrid
            v-for="item in market.state.feedItems"
            :key="item.id"
            :item="item"
            width="48%"
            @open="open(item.id)"
            @favorite="toggleFavorite(item)"
          />
        </FlexboxLayout>
      </StackLayout>
    </ScrollView>

    <Button row="4" text="Обновить" class="btn btn-secondary" @tap="load" />
  </GridLayout>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import BaseTextField from '~/components/BaseTextField.vue';
import CategoryChips from '~/components/CategoryChips.vue';
import EmptyState from '~/components/EmptyState.vue';
import ListingCardGrid from '~/components/ListingCardGrid.vue';
import StatusChips from '~/components/StatusChips.vue';
import { marketStore as market } from '~/stores/market';
import { uiStore } from '~/stores/ui';
import type { ListingCard } from '~/types';
import { showError } from '~/utils/dialogs';

const search = ref(market.state.feedFilters.search);
const sortItems = [
  { value: 'newest', label: 'Новые' },
  { value: 'oldest', label: 'Старые' },
  { value: 'price_asc', label: 'Цена ↑' },
  { value: 'price_desc', label: 'Цена ↓' },
];

watch(search, (value) => {
  market.state.feedFilters.search = value;
});

watch(
  () => [market.state.feedFilters.categoryId, market.state.feedFilters.sort],
  () => {
    load();
  },
);

onMounted(async () => {
  try {
    await market.loadCategories();
    await load();
  } catch (error: any) {
    await showError(error?.message || 'Не удалось загрузить ленту');
  }
});

async function load() {
  try {
    await market.loadFeed();
  } catch (error: any) {
    await showError(error?.message || 'Не удалось загрузить объявления');
  }
}

function open(id: number) {
  uiStore.openListing(id);
}

async function toggleFavorite(item: ListingCard) {
  try {
    await market.toggleFavorite(item);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось обновить избранное');
  }
}
</script>
