<template>
  <ScrollView>
    <StackLayout class="screen auth-screen">
      <ActivityIndicator :busy="auth.state.busy" />
      <Label text="Вход / Регистрация" class="screen-title auth-title" />

      <BaseTextField v-model="email" hint="Электронный адрес" />
      <BaseTextField v-model="password" hint="Пароль" secure />
      <BaseTextField v-model="passwordConfirm" hint="Подтвердить пароль (если регистрация)" secure />

      <Button text="Войти / Зарегистрироваться" class="btn btn-primary" @tap="submit" />
      <Label text="Оставь поле подтверждения пустым для входа" class="muted center auth-hint" textWrap="true" />
    </StackLayout>
  </ScrollView>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import BaseTextField from '~/components/BaseTextField.vue';
import { authStore as auth } from '~/stores/auth';
import { showError } from '~/utils/dialogs';

const email = ref('');
const password = ref('');
const passwordConfirm = ref('');

async function submit() {
  try {
    await auth.loginOrRegister({
      email: email.value.trim(),
      password: password.value,
      passwordConfirm: passwordConfirm.value.trim() || undefined,
    });
  } catch (error: any) {
    await showError(error?.message || 'Не удалось выполнить вход');
  }
}
</script>
