<script setup>
import Item from "@components/Item.vue";
import PageTitle from "@components/PageTitle.vue";
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";

const plates = [
  { id: 2, name: "Amarelo sobre Azul" },
  { id: 1, name: "Amarelo sobre Preto" },
  { id: 3, name: "Azul sobre Branco 1" },
  { id: 0, name: "Azul sobre Branco 2" },
  { id: 4, name: "Azul sobre Branco 3" },
  { id: 5, name: "North Yankton" },
];

const settings = useSettingsStore();
const data = catalog.PlateHolder;
const item = settings.customs.PlateHolder;

const select = (plate) => {
  if (item.Selected !== plate.id) {
    item.Selected = plate.id;
    settings.apply({ Index: "PlateHolder", Item: plate.id });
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
        v-for="(plate, index) in plates"
        :key="`plate-${plate.id}`"
        :icon="data.icon"
        :value="item.Price"
        :number="index + 1"
        :installed="item.Installed === plate.id"
        :active="
          !(
            (!item.Selected && 0 !== item.Selected) ||
            item.Selected !== plate.id
          )
        "
        :description="plate.name"
        @click="select(plate)"
      />
    </div>
  </div>
</template>
