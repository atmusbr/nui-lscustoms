<script setup>
import { useSettingsStore } from "@stores/settings";
import { resprayCategories } from "@data/respray";
import PageCategory from "@views/PageCategory.vue";

const settings = useSettingsStore();

const list = {};
for (const [key, value] of Object.entries(resprayCategories))
  if (settings.customs.Respray[key]) list[key] = value;
</script>

<template>
  <PageCategory route="ResprayCategory" page="Respray" :list="list" />
</template>
