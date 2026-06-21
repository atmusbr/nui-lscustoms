<script setup>
import PageCategory from "@views/PageCategory.vue";
import { useSettingsStore } from "@stores/settings";
import wheels from "@data/wheels";

const settings = useSettingsStore();
const list = {};

for (const [key, value] of Object.entries(wheels)) {
  const wheel = settings.customs.Wheels[key];
  if (
    (settings.customs.Wheels &&
      wheel &&
      "Amount" in wheel &&
      wheel.Amount > 0) ||
    key === "TyreSmoke" ||
    key === "CustomTyres"
  ) {
    list[key] = value;
  }
}
</script>

<template>
  <PageCategory route="WheelsCategory" page="Wheels" :list="list" />
</template>
