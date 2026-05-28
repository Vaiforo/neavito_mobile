<template>
  <GridLayout columns="110, *, auto" class="listing-row card" @tap="emit('open')">
    <GridLayout col="0" class="listing-row-thumb">
      <Image v-if="item.cover_photo_url" :src="item.cover_photo_url" stretch="aspectFill" class="listing-row-image" />
      <StackLayout v-else class="grid-card-placeholder">
        <Label text="Фото" class="muted center" />
      </StackLayout>
    </GridLayout>

    <StackLayout col="1" class="listing-row-body">
      <Label :text="formatPrice(item.price)" class="price" />
      <Label :text="item.title" class="title" textWrap="true" />
      <Label :text="item.city" class="muted small" />
      <Label :text="item.address" class="muted small" textWrap="true" />
      <Label v-if="showStatus" :text="statusText" class="muted small" />
      <Label v-if="showEdit" text="Редактировать" class="link" @tap="emit('edit')" />
    </StackLayout>

    <Label col="2" class="favorite-inline" :text="item.is_favorite ? '★' : '☆'" @tap="emit('favorite')" />
  </GridLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ListingCard } from '~/types';
import { formatPrice } from '~/utils/format';

const props = withDefaults(
  defineProps<{
    item: ListingCard;
    showEdit?: boolean;
    showStatus?: boolean;
  }>(),
  {
    showEdit: false,
    showStatus: false,
  },
);

const emit = defineEmits<{
  (e: 'open'): void;
  (e: 'favorite'): void;
  (e: 'edit'): void;
}>();

const statusMap: Record<string, string> = {
  draft: 'Черновик',
  active: 'Продаётся',
  sold: 'Продано',
  archived: 'Архив',
};

const statusText = computed(() => `Статус: ${statusMap[props.item.status] || props.item.status}`);
</script>
