<template>
  <GridLayout rows="auto, *" class="screen">
    <GridLayout row="0" columns="auto, *, auto" class="header-row">
      <Label text="←" class="back-icon" @tap="uiStore.pop()" />
      <Label text="Объявление" class="screen-title-sm center" col="1" />
      <Label :text="detail?.is_favorite ? '★' : '☆'" class="back-icon right" col="2" @tap="toggleFavorite" />
    </GridLayout>

    <ScrollView row="1">
      <StackLayout>
        <ActivityIndicator :busy="market.state.listingBusy" />

        <GridLayout class="hero-image card">
          <Image
            v-if="activeImage"
            :src="activeImage"
            stretch="aspectFill"
            class="hero-image-content"
          />
          <StackLayout v-else class="hero-image-content placeholder-box">
            <Label text="Фото" class="muted center" />
          </StackLayout>
        </GridLayout>

        <ScrollView v-if="detail?.photos?.length" orientation="horizontal" class="chips-scroll">
          <StackLayout orientation="horizontal" class="chips-row">
            <GridLayout
              v-for="photo in detail.photos"
              :key="photo.id"
              class="thumb"
              :class="{ 'thumb-active': photo.url === activeImage }"
              @tap="activeImage = photo.url"
            >
              <Image :src="photo.url" stretch="aspectFill" class="thumb-image" />
            </GridLayout>
          </StackLayout>
        </ScrollView>

        <StackLayout class="card content-card">
          <Label :text="formatPrice(detail?.price)" class="detail-price" />
          <Label :text="detail?.title || ''" class="detail-title" textWrap="true" />
          <Label :text="detail?.category?.name || ''" class="muted" />
          <Label :text="`Дата публикации: ${formatDate(detail?.published_at)}`" class="muted small" />
          <Label :text="detail?.city || ''" class="muted small" />
          <Label :text="detail?.address || ''" class="muted small" />

          <Label text="Описание" class="section-title" />
          <Label :text="detail?.description || ''" textWrap="true" class="body-text" />

          <Button
            v-if="detail?.can_write_message"
            text="Написать"
            class="btn btn-primary"
            @tap="openChat"
          />

          <GridLayout v-if="detail?.is_owner" columns="*, *" class="double-actions">
            <Button col="0" text="Редактировать" class="btn btn-secondary" @tap="editListing" />
            <Button col="1" text="Сменить статус" class="btn btn-secondary" @tap="cycleStatus" />
          </GridLayout>
        </StackLayout>

        <GridLayout columns="auto, *" class="card seller-card" @tap="openSeller">
          <UserAvatar :src="detail?.seller.avatar_url" :name="detail?.seller.username" size="md" />
          <StackLayout col="1" class="seller-card-body">
            <Label :text="sellerName" class="detail-title" />
            <Label text="Открыть профиль продавца" class="muted" />
          </StackLayout>
        </GridLayout>
      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import UserAvatar from '~/components/UserAvatar.vue';
import { chatsStore } from '~/stores/chats';
import { marketStore as market } from '~/stores/market';
import { uiStore } from '~/stores/ui';
import { formatDate, formatPrice, userName } from '~/utils/format';
import { showError } from '~/utils/dialogs';

const props = defineProps<{ listingId: number }>();

const activeImage = ref<string | null>(null);
const detail = computed(() => market.state.listingDetail);
const sellerName = computed(() => userName(detail.value?.seller.username, 'Имя продавца'));

onMounted(load);

async function load() {
  try {
    const response = await market.loadListingDetail(props.listingId);
    activeImage.value = response?.photos?.[0]?.url || null;
  } catch (error: any) {
    await showError(error?.message || 'Не удалось открыть объявление');
  }
}

async function toggleFavorite() {
  if (!detail.value) return;
  try {
    await market.toggleFavorite(detail.value);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось обновить избранное');
  }
}

function openSeller() {
  if (detail.value?.seller.id) {
    uiStore.openSeller(detail.value.seller.id);
  }
}

async function openChat() {
  if (!detail.value) return;
  try {
    const response = await chatsStore.openByListing(detail.value.id);
    uiStore.openChat(response.chat_id);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось открыть чат');
  }
}

function editListing() {
  if (detail.value) {
    uiStore.openListingForm(detail.value.id);
  }
}

async function cycleStatus() {
  if (!detail.value) return;
  const next = detail.value.status === 'active' ? 'sold' : detail.value.status === 'sold' ? 'active' : 'active';
  try {
    await market.updateListingStatus(detail.value.id, next);
  } catch (error: any) {
    await showError(error?.message || 'Не удалось сменить статус');
  }
}
</script>
