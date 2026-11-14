<script setup>
import { useSettingsStore } from "@stores/settings";
import PageTitle from "@components/PageTitle.vue";
import AdjustmentControl from "@components/AdjustmentControl.vue";

const settings = useSettingsStore();
const item = settings.customs.AirSuspension;
const setHeight = (height) => {
  const value = Math.round(Math.max(-0.1, Math.min(0.1, -Number(height))) * 1000) / 1000;
  item.Selected = value;
  settings.apply({ Index: "AirSuspension", Value: value });
};
</script>

<template>
  <div class="flex flex-col gap-6 h-full">
    <PageTitle heading="Suspensão a ar" />
    <AdjustmentControl title="Altura da suspensão" description="Ajuste e visualize no veículo" :value="-Number(item.Selected)" :reference="0" :min="-0.1" :max="0.1" :step="0.005" :increment="0.005" :precision="3" :price="Number(item.Price) || 0" lower-label="Mais baixa" upper-label="Mais alta" @change="setHeight" />
  </div>
</template>
