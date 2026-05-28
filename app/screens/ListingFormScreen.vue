<template>
  <GridLayout rows="auto, *" class="screen">
    <GridLayout row="0" columns="auto, *" class="header-row">
      <Label text="←" class="back-icon" @tap="uiStore.pop()" />
      <Label :text="isEdit ? 'Редактирование объявления' : 'Новое объявление'" class="screen-title-sm center" col="1" />
    </GridLayout>

    <ScrollView row="1">
      <StackLayout>
        <PhotoPickerStrip
          :remote-photos="remotePhotos"
          :local-paths="localPhotos"
          @pick="pickPhotos"
          @remove-remote="removeRemote"
          @remove-local="removeLocal"
        />

        <BaseTextField v-model="title" hint="Название объявления" />
        <BaseTextField v-model="price" hint="Цена" />
        <BaseTextField v-model="city" hint="Город" />
        <BaseTextField v-model="address" hint="Адрес" />
        <BaseTextField v-model="description" hint="Описание" multiline />

        <ScrollView orientation="horizontal" class="chips-scroll">
          <StackLayout orientation="horizontal" class="chips-row">
            <Label
              v-for="category in market.state.categories"
              :key="category.id"
              :text="category.name"
              class="chip"
              :class="{ selected: categoryId === category.id }"
              @tap="categoryId = category.id"
            />
          </StackLayout>
        </ScrollView>

        <StatusChips v-model="status" :items="statusItems as any" />

        <Button text="Сохранить" class="btn btn-primary" @tap="save" />
        <Button v-if="isEdit" text="Удалить объявление" class="btn btn-secondary" @tap="remove" />
      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import BaseTextField from '~/components/BaseTextField.vue';
import PhotoPickerStrip from '~/components/PhotoPickerStrip.vue';
import StatusChips from '~/components/StatusChips.vue';
import { api } from '~/services/api';
import { marketStore as market } from '~/stores/market';
import { uiStore } from '~/stores/ui';
import type { ListingPhoto, ListingStatus } from '~/types';
import { confirmAction, showError, showInfo, toUserMessage } from '~/utils/dialogs';
import { pickImages } from '~/utils/pickers';

const props = defineProps<{ listingId?: number }>();
const isEdit = computed(() => Boolean(props.listingId));

const title = ref('');
const price = ref('');
const city = ref('');
const address = ref('');
const description = ref('');
const categoryId = ref<number | null>(null);
const status = ref<ListingStatus>('active');
const remotePhotos = ref<ListingPhoto[]>([]);
const localPhotos = ref<string[]>([]);
const removedPhotoIds = ref<number[]>([]);

const statusItems = [
  { value: 'active', label: 'Продаётся' },
  { value: 'sold', label: 'Продано' },
  { value: 'draft', label: 'Черновик' },
];

onMounted(async () => {
  try {
    await market.loadCategories();
    if (props.listingId) {
      const detail = await api.listing(props.listingId);
      title.value = detail.title;
      price.value = String(detail.price);
      city.value = detail.city;
      address.value = detail.address;
      description.value = detail.description;
      categoryId.value = detail.category.id;
      status.value = detail.status;
      remotePhotos.value = detail.photos;
    } else if (market.state.categories[0]) {
      categoryId.value = market.state.categories[0].id;
    }
  } catch (error: any) {
    await showError(error?.message || 'Не удалось открыть форму объявления');
  }
});

async function pickPhotos() {
  try {
    const picked = await pickImages(true);
    localPhotos.value = [...localPhotos.value, ...picked];
  } catch (error: any) {
    await showError(error?.message || 'Не удалось выбрать фото');
  }
}

function removeRemote(photoId: number) {
  removedPhotoIds.value = [...removedPhotoIds.value, photoId];
  remotePhotos.value = remotePhotos.value.filter((item) => item.id !== photoId);
}

function removeLocal(filePath: string) {
  localPhotos.value = localPhotos.value.filter((item) => item !== filePath);
}

function parsePrice(value: string): number {
  const normalized = value.replace(',', '.').replace(/\s+/g, '').trim();
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error('Укажи корректную цену');
  }
  return parsed;
}

function validateForm() {
  if (!title.value.trim() || title.value.trim().length < 2) {
    throw new Error('Название должно быть не короче 2 символов');
  }
  if (!description.value.trim() || description.value.trim().length < 2) {
    throw new Error('Описание должно быть не короче 2 символов');
  }
  if (!city.value.trim()) {
    throw new Error('Укажи город');
  }
  if (!address.value.trim()) {
    throw new Error('Укажи адрес');
  }
  if (!categoryId.value) {
    throw new Error('Выбери категорию');
  }
}

async function save() {
  try {
    validateForm();
    const parsedPrice = parsePrice(price.value);

    const uploaded = localPhotos.value.length ? await api.uploadListingImages(localPhotos.value) : [];
    const uploadIds = uploaded.map((item) => item.id);

    const payload = {
      title: title.value.trim(),
      description: description.value.trim(),
      price: parsedPrice,
      city: city.value.trim(),
      address: address.value.trim(),
      category_id: categoryId.value as number,
      status: status.value,
      upload_ids: uploadIds.length ? uploadIds : undefined,
      remove_photo_ids: removedPhotoIds.value.length ? removedPhotoIds.value : undefined,
    };

    const response = props.listingId
      ? await market.updateListing(props.listingId, payload)
      : await market.createListing(payload);

    await showInfo('Объявление сохранено');
    uiStore.pop();
    uiStore.openListing(response.id);
  } catch (error: any) {
    await showError(toUserMessage(error, 'Не удалось сохранить объявление'));
  }
}

async function remove() {
  if (!props.listingId) return;
  const confirmed = await confirmAction('Удалить объявление?');
  if (!confirmed) return;

  try {
    await market.deleteListing(props.listingId);
    uiStore.pop();
    uiStore.resetToTab('profile');
  } catch (error: any) {
    await showError(error?.message || 'Не удалось удалить объявление');
  }
}
</script>
