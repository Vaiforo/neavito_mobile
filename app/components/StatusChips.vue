<template>
  <StackLayout orientation="horizontal" class="chips-row">
    <Label
      v-for="item in items"
      :key="item.value"
      :text="item.label"
      class="chip"
      :class="{ selected: modelValue === item.value }"
      @tap="emit('update:modelValue', item.value)"
    />
  </StackLayout>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string;
  items: { value: string; label: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
</script>
