<template>
  <GridLayout columns="*, *, *, *" class="bottom-tabs">
    <StackLayout
      v-for="tab in tabs"
      :key="tab.key"
      :col="tab.col"
      class="bottom-tab"
      :class="{ active: activeTab === tab.key }"
      @tap="selectTab(tab.key)"
    >
      <Label :text="tab.icon" class="bottom-tab-icon" />
      <Label :text="tab.label" class="bottom-tab-label" />
    </StackLayout>
  </GridLayout>
</template>

<script setup lang="ts">
import { uiStore, type RootTab } from '~/stores/ui';

const props = defineProps<{ activeTab: RootTab }>();

const tabs = [
  { key: 'feed', label: 'Лента', icon: '≣', col: 0 },
  { key: 'chats', label: 'Чаты', icon: '▢', col: 1 },
  { key: 'favorites', label: 'Избранное', icon: '★', col: 2 },
  { key: 'profile', label: 'Профиль', icon: '◉', col: 3 },
] as const;

function selectTab(tab: RootTab) {
  uiStore.goToTab(tab);
}
</script>
