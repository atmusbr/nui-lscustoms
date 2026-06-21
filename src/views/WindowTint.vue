<script setup>
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";
import { windowTints } from "@data/respray";
import PageTitle from "@components/PageTitle.vue";
import ItemColor from "@components/ItemColor.vue";

const settings = useSettingsStore();
const page = catalog.WindowTint;
const customs = settings.customs.WindowTint;

const select = (id) => {
  if (customs.Selected !== id) {
    customs.Selected = id;
    settings.apply({ Index: "WindowTint", Item: id });
  }
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle :heading="page.name" />
    <div
      class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide flex flex-col items-center text-center gap-2"
    >
      <ItemColor
        v-for="tint in windowTints"
        :key="`window-tint-${tint.id}`"
        :background-color="tint.color"
        :name="tint.name"
        :price="customs.Price"
        :installed="customs.Installed === tint.id"
        :active="customs && customs.Selected === tint.id"
        @select="select(tint.id)"
      />
    </div>
  </div>
</template>
