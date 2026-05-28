<template>
  <GridLayout rows="auto, *" class="screen">
    <GridLayout row="0" columns="auto, *" class="header-row">
      <Label v-if="!forced" text="←" class="back-icon" @tap="uiStore.pop()" />
      <Label text="Редактирование профиля" class="screen-title" :col="forced ? 0 : 1" />
    </GridLayout>

    <ScrollView row="1">
      <StackLayout>
        <GridLayout columns="140, *" class="card profile-edit-top">
          <GridLayout class="profile-photo-box">
            <Image v-if="avatarPreview" :src="avatarPreview" stretch="aspectFill" class="hero-image-content" />
            <StackLayout v-else class="placeholder-box">
              <Label text="Фото" class="muted center" />
            </StackLayout>
          </GridLayout>
          <StackLayout col="1" class="seller-card-body vertical-middle">
            <Label text="📎 Прикрепить фото" class="title" @tap="pickAvatar" />
          </StackLayout>
        </GridLayout>

        <BaseTextField v-model="username" hint="Имя пользователя" />
        <BaseTextField v-model="city" hint="Город" />
        <BaseTextField v-model="address" hint="Адрес" />
        <BaseTextField v-model="email" hint="Электронный адрес" />
        <BaseTextField v-model="password" hint="Пароль" secure />
        <BaseTextField v-model="passwordConfirm" hint="Подтвердить пароль" secure />

        <Button text="Сохранить" class="btn btn-primary" @tap="save" />
      </StackLayout>
    </ScrollView>
  </GridLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import BaseTextField from '~/components/BaseTextField.vue';
import { api } from '~/services/api';
import { authStore as auth } from '~/stores/auth';
import { uiStore } from '~/stores/ui';
import { askCurrentPassword, showError, showInfo } from '~/utils/dialogs';
import { pickImages } from '~/utils/pickers';

const props = withDefaults(defineProps<{ forced?: boolean }>(), { forced: false });

const username = ref(auth.state.me?.profile.username || '');
const city = ref(auth.state.me?.profile.city || '');
const address = ref(auth.state.me?.profile.address || '');
const email = ref(auth.state.me?.email || '');
const password = ref('');
const passwordConfirm = ref('');
const avatarLocalPath = ref<string | null>(null);

const forced = computed(() => props.forced);
const avatarPreview = computed(() => avatarLocalPath.value || auth.state.me?.profile.avatar_url || null);

async function pickAvatar() {
  try {
    const images = await pickImages(false);
    avatarLocalPath.value = images[0] || null;
  } catch (error: any) {
    await showError(error?.message || 'Не удалось выбрать фото');
  }
}

async function save() {
  try {
    let avatarUploadId: string | null = null;
    if (avatarLocalPath.value) {
      const upload = await api.uploadAvatarImage(avatarLocalPath.value);
      avatarUploadId = upload?.id || null;
    }

    await auth.saveProfile({
      username: username.value.trim() || null,
      city: city.value.trim() || null,
      address: address.value.trim() || null,
      email: email.value.trim() || null,
      avatar_upload_id: avatarUploadId,
    });

    if (password.value || passwordConfirm.value) {
      const currentPassword = await askCurrentPassword();
      if (!currentPassword) {
        throw new Error('Смена пароля отменена');
      }
      await auth.changePassword(currentPassword, password.value, passwordConfirm.value);
      password.value = '';
      passwordConfirm.value = '';
    }

    await auth.fetchMe();

    if (forced.value && !auth.state.me?.profile.is_profile_complete) {
      await showInfo('Заполни имя, город и адрес, чтобы продолжить.');
      return;
    }

    if (forced.value) {
      uiStore.resetToTab('feed');
    } else {
      uiStore.pop();
    }
  } catch (error: any) {
    if (error?.message === 'Смена пароля отменена') return;
    await showError(error?.message || 'Не удалось сохранить профиль');
  }
}
</script>
