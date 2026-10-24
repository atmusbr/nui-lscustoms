<script setup>
import { watchEffect } from "vue";
import { useRouter } from "vue-router";
import Item from "@components/Item.vue";
import PageTitle from "@components/PageTitle.vue";
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";

const router = useRouter();
const settings = useSettingsStore();
const data = catalog.VehicleExtras;
const extras = settings.customs.VehicleExtras;

watchEffect(() => {
  if (!extras) router.push({ name: "Home" });
});

const select = (index) => {
  if (extras[index]) {
    extras[index].Selected = extras[index].Selected === 1 ? 0 : 1;
    settings.apply({
      Index: "VehicleExtras",
      Item: index,
      Enable: extras[index].Selected,
    });
  }
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle :heading="data.name" />
    <div
      class="stagger flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-3 auto-rows-min gap-3"
    >
      <Item
        v-for="(extra, index) in extras"
        :key="parseInt(index) - 1"
        :icon="data.icon"
        :value="extra.Price"
        :number="parseInt(index)"
        :installed="extra.Installed === 0"
        :active="extra.Selected === 0"
        @click="select(index)"
      />
    </div>
  </div>
</template>
