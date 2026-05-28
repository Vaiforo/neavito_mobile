<template>
  <StackLayout class="field-wrap">
    <Label v-if="label" :text="label" class="field-label" />
    <TextField
      v-if="!multiline"
      :text="modelValue"
      :hint="hint"
      :secure="secure"
      class="input"
      @textChange="onChange"
    />
    <TextView
      v-else
      :text="modelValue"
      :hint="hint"
      class="input textarea"
      @textChange="onChange"
    />
  </StackLayout>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string;
    hint?: string;
    label?: string;
    secure?: boolean;
    multiline?: boolean;
  }>(),
  {
    hint: '',
    label: '',
    secure: false,
    multiline: false,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

function onChange(event: any) {
  emit('update:modelValue', event.value ?? event.object?.text ?? '');
}
</script>
