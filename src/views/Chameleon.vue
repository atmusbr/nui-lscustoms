<script setup>
import { useSettingsStore } from "@stores/settings";
import { chameleonPaints } from "@data/respray";
import ItemColor from "@components/ItemColor.vue";

const props = defineProps({
  from: {},
});

const settings = useSettingsStore();
const respray = settings.customs.Respray[props.from];
const chameleon = settings.customs.Respray.ChameleonColour;

const onSelect = (paint) => {
  if (!respray || typeof respray.Selected !== "object") return;

  if (respray.Selected.Type !== paint.id) {
    respray.Selected.Type = paint.id;
    settings.apply({
      Index: "Respray",
      Category: props.from,
      Type: respray.Selected.Type,
      Color: respray.Selected.Color,
    });
  }
};
</script>

<template>
  <div
    class="stagger flex-1 overflow-hidden overflow-y-auto scrollbar-hide flex flex-col items-center text-center gap-2 mt-3"
  >
    <ItemColor
      v-for="paint in chameleonPaints"
      :key="`chameleon-${from}-${paint.id}`"
      :background-color="paint.color"
      :name="paint.name"
      :price="chameleon?.Price || respray.Price"
      :active="respray && respray.Selected.Type === paint.id"
      @select="onSelect(paint)"
    />
  </div>
</template>
