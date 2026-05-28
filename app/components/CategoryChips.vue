<template>
  <ScrollView orientation="horizontal" class="chips-scroll">
    <StackLayout orientation="horizontal" class="chips-row">
      <Label
        text="Все"
        class="chip"
        :class="{ selected: modelValue === null }"
        @tap="select(null)"
      />
      <Label
        v-for="item in items"
        :key="item.id"
        :text="item.name"
        class="chip"
        :class="{ selected: modelValue === item.id }"
        @tap="select(item.id)"
      />
    </StackLayout>
  </ScrollView>
</template>

<script setup lang="ts">
import type { Category } from '~/types';

defineProps<{
  items: Category[];
  modelValue: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | null): void;
}>();

function select(value: number | null) {
  emit('update:modelValue', value);
}
</script>
