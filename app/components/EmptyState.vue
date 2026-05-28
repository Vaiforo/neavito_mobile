<template>
  <StackLayout class="empty-state card">
    <Label :text="title" class="empty-title" />
    <Label :text="message" textWrap="true" class="empty-message" />
  </StackLayout>
</template>

<script setup lang="ts">
defineProps<{ title: string; message: string }>();
</script>
