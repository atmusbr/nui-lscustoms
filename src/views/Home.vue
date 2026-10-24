<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";

import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import catalog from "@data/catalog";
import Item from "@components/Item.vue";
import Info from "@icons/Info.vue";

const settings = useSettingsStore();
const categoryList = ref(null);

onMounted(() => {
  nextTick(() => {
    if (categoryList.value) categoryList.value.scrollTop = settings.homeScrollTop;
  });
});

onBeforeUnmount(() => {
  if (categoryList.value) settings.homeScrollTop = categoryList.value.scrollTop;
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <div
      class="w-full min-h-12 text-xs py-3 px-6 bg-from/50 rounded-lg ring-1 ring-white/5 flex items-center gap-4"
    >
      <Info
        :class="[
          'w-5 h-5 min-w-max',
          theme.grayscale ? 'text-white/50' : 'text-main',
        ]"
      />
      <p class="text-white/50">
        Clique nas opções abaixo e escolha o tipo das opções da peça.
      </p>
    </div>
    <div
      ref="categoryList"
      class="stagger flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-3 auto-rows-min gap-3.5"
    >
      <template v-for="(part, key) in catalog" :key="key">
        <div
          v-if="settings.customs[key]"
          v-tooltip="{ text: part.name, placement: 'top' }"
          class="size-full"
          container="#container"
        >
          <router-link :to="{ name: part.route }" class="rounded-md">
            <Item :icon="part.icon" />
          </router-link>
        </div>
      </template>
    </div>
  </div>
</template>
