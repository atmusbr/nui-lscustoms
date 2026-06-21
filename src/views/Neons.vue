<script setup>
import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";
import PageTitle from "@components/PageTitle.vue";
import TabButton from "@components/TabButton.vue";
import TitleDescription from "@components/TitleDescription.vue";
import ButtonColor from "@components/picker/ButtonColor.vue";
import Price from "@components/Price.vue";

const settings = useSettingsStore();
const data = catalog.Neons;
const current = settings.customs.Neons;

const onColor = (color) => {
  current.Selected.Color = color;
  settings.apply({ Index: "Neons", Type: "Color", Color: color });
};

const onToggle = (enable) => {
  if (current.Selected.Enable !== enable) {
    current.Selected.Enable = enable;
    settings.apply({ Index: "Neons", Type: "Toggle", Enable: enable });
    if (enable) {
      current.Selected.Color = current.Selected.Color || settings.defaultRgb;
      settings.apply({
        Index: "Neons",
        Type: "Color",
        Color: current.Selected.Color,
      });
    }
  }
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle :heading="data.name" />
    <div class="flex items-center gap-2">
      <TabButton
        label="Desativado"
        :active="!current.Selected.Enable"
        @click="onToggle(false)"
      />
      <TabButton
        label="Ativado"
        :active="current.Selected.Enable"
        @click="onToggle(true)"
      />
    </div>
    <Transition name="fade">
      <div
        v-if="current.Selected.Enable"
        class="flex flex-col items-center gap-6"
      >
        <TitleDescription title="Cor" description="Selecione uma cor" />
        <ButtonColor :color="current.Selected.Color" @save="onColor" />
        <Price v-if="current.Selected.Enable" :value="current.Price" />
      </div>
    </Transition>
  </div>
</template>
