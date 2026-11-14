<script setup>
import { useSettingsStore } from "@stores/settings";
import { ref } from "vue";
import theme from "@stores/theme";
import { formatNumber } from "@utils/formatNumber";
import catalog from "@data/catalog";
import PageTitle from "@components/PageTitle.vue";
import TabButton from "@components/TabButton.vue";
import ButtonColor from "@components/picker/ButtonColor.vue";

const settings = useSettingsStore();
const part = catalog.Xenons;
const item = settings.customs.Xenons;
const colorTab = ref(Array.isArray(item.Selected.Color) ? "rgb" : "preset");
const lastPreset = ref(typeof item.Selected.Color === "number" ? item.Selected.Color : -1);
const lastRgb = ref(Array.isArray(item.Selected.Color) ? [...item.Selected.Color] : [255, 255, 255]);

const colors = [
  { code: -1, name: "Padrão", color: "#FFFFFF" },
  { code: 5, name: "Amarelo", color: "#FFFF00" },
  { code: 1, name: "Azul", color: "#0000FF" },
  { code: 2, name: "Azul Elétrico", color: "#7DF9FF" },
  { code: 0, name: "Branco", color: "#FFFFFF" },
  { code: 6, name: "Dourado", color: "#DAA520" },
  { code: 7, name: "Laranja", color: "#FFA500" },
  { code: 12, name: "Luz Negra", color: "#8A2BE2" },
  { code: 10, name: "Rosa Choque", color: "#FF69B4" },
  { code: 9, name: "Rosa Pony", color: "#FFB6C1" },
  { code: 11, name: "Roxo", color: "#800080" },
  { code: 4, name: "Verde Limão", color: "#32CD32" },
  { code: 3, name: "Verde Menta", color: "#98FF98" },
  { code: 8, name: "Vermelho", color: "#FF0000" },
];

const toggle = (enable) => {
  if (item.Selected.Enable !== enable) {
    item.Selected.Enable = enable;
    if (!enable) {
      item.Selected.Color = Array.isArray(item.Installed.Color)
        ? [...item.Installed.Color]
        : item.Installed.Color;
    }
    settings.apply({
      Index: "Xenons",
      Type: "Toggle",
      Enable: enable,
    });
    if (enable) {
      item.Selected.Color = item.Selected.Color ?? -1;
      settings.apply({
        Index: "Xenons",
        Type: "Color",
        Color: item.Selected.Color,
      });
    }
  }
};

const select = (code) => {
  lastPreset.value = code;
  if (item.Selected.Color !== code) {
    item.Selected.Color = code;
    settings.apply({
      Index: "Xenons",
      Type: "Color",
      Color: code,
    });
  }
};
const selectRgb = (color) => {
  lastRgb.value = [...color];
  item.Selected.Color = [...color];
  settings.apply({ Index: "Xenons", Type: "Color", Color: [...color] });
};
const setMode = (mode) => {
  if (mode === "off") {
    toggle(false);
    return;
  }
  colorTab.value = mode;
  toggle(true);
  if (mode === "preset") select(lastPreset.value);
  else selectRgb(lastRgb.value);
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle :heading="part.name" />
    <div class="flex items-center gap-2">
      <TabButton
        :active="!item.Selected.Enable"
        label="Desativado"
        @click="setMode('off')"
      />
      <TabButton
        :active="item.Selected.Enable && colorTab === 'preset'"
        label="Predefinido"
        @click="setMode('preset')"
      />
      <TabButton
        :active="item.Selected.Enable && colorTab === 'rgb'"
        label="Customizado"
        @click="setMode('rgb')"
      />
    </div>
    <Transition name="fade">
      <div
        v-if="item.Selected.Enable"
        class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide flex flex-col items-center text-center gap-2"
      >
        <div v-if="colorTab === 'rgb'" class="flex flex-col items-center gap-4 py-4">
          <p class="text-sm text-white/60">Escolha uma cor personalizada</p>
          <ButtonColor :color="Array.isArray(item.Selected.Color) ? item.Selected.Color : [255, 255, 255]" @save="selectRgb" />
        </div>
        <template v-else>
        <div
          v-for="(color, index) in colors"
          :key="index"
          class="flex items-center gap-2 w-full pl-1"
        >
          <div
            class="w-6 h-6 min-w-6 min-h-6 rounded ring-1 ring-offset-2 ring-offset-from/50 ring-white/20"
            :style="{ backgroundColor: color.color }"
          />
          <button
            :class="[
              'flex-1 flex items-center justify-between gap-2 overflow-hidden rounded py-2 px-4 text-left',
              item && item.Selected.Color === color.code
                ? theme.grayscale
                  ? 'bg-white text-from/80'
                  : 'bg-main text-mainText'
                : 'bg-from/40 text-white/50 transition-colors group ' +
                  (theme.grayscale
                    ? 'hover:bg-white hover:text-from/80'
                    : 'hover:bg-main hover:text-mainText'),
            ]"
            @click="select(color.code)"
          >
            <p class="truncate">{{ color.name }}</p>
            <p
              :class="[
                'text-xs',
                item && item.Selected.Color === color.code
                  ? theme.grayscale
                    ? 'text-from/70'
                    : 'text-white'
                  : 'text-white/30 transition-colors ' +
                    (theme.grayscale
                      ? 'group-hover:text-from/70'
                      : 'group-hover:text-white'),
              ]"
            >
              {{
                item.Installed.Color === color.code
                  ? "Instalado"
                  : `${theme.currency}${""}${formatNumber(item.Price || 0)}`
              }}
            </p>
          </button>
        </div>
        </template>
      </div>
    </Transition>
  </div>
</template>
