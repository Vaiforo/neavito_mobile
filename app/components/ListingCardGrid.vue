<template>
  <StackLayout class="grid-card card" @tap="emit('open')">
    <GridLayout class="grid-card-image-wrap">
      <Image v-if="item.cover_photo_url" :src="item.cover_photo_url" class="grid-card-image" stretch="aspectFill" />
      <StackLayout v-else class="grid-card-placeholder">
        <Label text="Фото" class="muted center" />
      </StackLayout>
      <Label
        class="favorite-badge"
        :text="item.is_favorite ? '★' : '☆'"
        @tap="emit('favorite')"
      />
    </GridLayout>
    <Label :text="formatPrice(item.price)" class="price" />
    <Label :text="item.title" class="title" textWrap="true" />
    <Label :text="item.city" class="muted small" />
  </StackLayout>
</template>

<script setup lang="ts">
import type { ListingCard } from '~/types';
import { formatPrice } from '~/utils/format';

const props = defineProps<{ item: ListingCard }>();
const emit = defineEmits<{
  (e: 'open'): void;
  (e: 'favorite'): void;
}>();
</script>
