<script setup>
import { useRoute } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";
import PageTitle from "@components/PageTitle.vue";
import Item from "@components/Item.vue";
import NoSignal from "@icons/NoSignal.vue";
import Info from "@icons/Info.vue";
import fetchNui from "@utils/fetchNui";

const route = useRoute();
const settings = useSettingsStore();
const key = route.name;
const item = settings.customs[key];
const options = ["Desativado", ...Array.from({ length: key === "Wastegate" ? 6 : 5 }, (_, i) => `${key === "Pops" ? "Pipoco" : key === "Wastegate" ? "Espirro" : "Tamanho"} ${i + 1}`)];
const select = (value) => {
  item.Selected = value;
  settings.apply({ Index: key, Item: value });
  if (value > 0 || key === "Purge") fetchNui("PreviewExhaust", { Index: key, Item: value });
};
</script>

<template>
  <div class="flex flex-col gap-6 h-full">
    <PageTitle :heading="catalog[key].name" />
    <div class="stagger min-h-0 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-3 auto-rows-min gap-3.5">
      <button v-for="(name, value) in options" :key="value" type="button" class="w-full rounded-md" :aria-label="name" :title="name" @click="select(value)">
        <Item :icon="value === 0 ? NoSignal : catalog[key].icon" :number="value === 0 ? undefined : value" :value="value === 0 ? undefined : (item.Price || 0)" :installed="item.Installed === value" :active="item.Selected === value" />
      </button>
    </div>
    <div v-if="key === 'Purge'" class="w-full text-xs py-3 px-4 bg-from/50 rounded-lg ring-1 ring-white/5 flex items-center gap-3">
      <Info class="w-5 h-5 min-w-5 text-main" />
      <p class="text-white/50 leading-5 translate-y-px">Pressione <span class="font-semibold text-white/80">X</span> enquanto dirige para ativar o purgador.</p>
    </div>
  </div>
</template>
