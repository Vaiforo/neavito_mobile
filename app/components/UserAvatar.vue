<template>
  <GridLayout class="avatar" :class="sizeClass">
    <Image v-if="src" :src="src" stretch="aspectFill" class="avatar-image" />
    <Label v-else :text="letters" class="avatar-letter" />
  </GridLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { initials } from '~/utils/format';

const props = withDefaults(
  defineProps<{
    src?: string | null;
    name?: string | null;
    size?: 'sm' | 'md' | 'lg';
  }>(),
  {
    src: null,
    name: null,
    size: 'md',
  },
);

const letters = computed(() => initials(props.name));
const sizeClass = computed(() => `avatar-${props.size}`);
</script>
