<template>
  <StackLayout>
    <ScrollView orientation="horizontal" class="chips-scroll">
      <StackLayout orientation="horizontal" class="chips-row">
        <StackLayout v-for="photo in remotePhotos" :key="`remote-${photo.id}`" class="mini-photo">
          <Image :src="photo.url" stretch="aspectFill" class="mini-photo-image" />
          <Label text="Удалить" class="mini-photo-remove" @tap="emit('removeRemote', photo.id)" />
        </StackLayout>

        <StackLayout v-for="path in localPaths" :key="path" class="mini-photo">
          <Image :src="path" stretch="aspectFill" class="mini-photo-image" />
          <Label text="Убрать" class="mini-photo-remove" @tap="emit('removeLocal', path)" />
        </StackLayout>

        <StackLayout class="mini-photo add-photo" @tap="emit('pick')">
          <Label text="＋" class="add-photo-icon" />
          <Label text="Фото" class="muted small center" />
        </StackLayout>
      </StackLayout>
    </ScrollView>
  </StackLayout>
</template>

<script setup lang="ts">
import type { ListingPhoto } from '~/types';

defineProps<{
  remotePhotos: ListingPhoto[];
  localPaths: string[];
}>();

const emit = defineEmits<{
  (e: 'pick'): void;
  (e: 'removeRemote', photoId: number): void;
  (e: 'removeLocal', filePath: string): void;
}>();
</script>
