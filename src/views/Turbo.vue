<script setup>
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";
import PageTitle from "@components/PageTitle.vue";
import TabButton from "@components/TabButton.vue";
import Price from "@components/Price.vue";

const settings = useSettingsStore();
const part = catalog.Turbo;
const turbo = settings.customs.Turbo;

const select = (value) => {
  if (turbo.Selected !== value) {
    turbo.Selected = value;
    settings.apply({ Index: "Turbo", Enable: !!value });
  }
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle :heading="part.name" />
    <div class="flex items-center gap-2">
      <TabButton
        :active="!turbo.Selected"
        label="Desativado"
        @click="select(0)"
      />
      <TabButton
        :active="!!turbo.Selected"
        label="Ativado"
        @click="select(1)"
      />
    </div>
    <Transition name="fade">
      <div v-if="turbo.Selected" class="flex justify-center">
        <Price :value="turbo.Price" />
      </div>
    </Transition>
  </div>
</template>
