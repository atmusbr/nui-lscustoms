<script setup>
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { paintColors } from "@data/respray";
import ItemColor from "@components/ItemColor.vue";

const props = defineProps({
  from: {},
});

const router = useRouter();
const settings = useSettingsStore();
const respray = settings.customs.Respray[props.from];

if (!respray) router.push({ name: "Respray" });

const onSelect = (color) => {
  const id = color.id;
  if (respray.Selected !== id) {
    respray.Selected = id;
    settings.apply({
      Index: "Respray",
      Category: props.from,
      Color: id,
    });
  }
};
</script>

<template>
  <div
    class="stagger flex-1 overflow-hidden overflow-y-auto scrollbar-hide flex flex-col items-center text-center gap-2"
  >
    <ItemColor
      v-for="color in paintColors"
      :key="`respray-${from}-${color.id}`"
      :background-color="color.color"
      :name="color.name"
      :price="respray.Price"
      :installed="respray.Installed === color.id"
      :active="respray && respray.Selected === color.id"
      @select="onSelect(color)"
    />
  </div>
</template>
