<script setup>
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import wheels from "@data/wheels";
import Tyre from "@icons/Tyre.vue";
import PageTitle from "@components/PageTitle.vue";
import Item from "@components/Item.vue";
import Price from "@components/Price.vue";
import TabButton from "@components/TabButton.vue";
import TitleDescription from "@components/TitleDescription.vue";
import ButtonColor from "@components/picker/ButtonColor.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const category = Array.isArray(route.params.category)
  ? route.params.category[0]
  : route.params.category;
const wheel = wheels[category];
const wheelsCustoms = settings.customs.Wheels;
const customs = wheelsCustoms ? wheelsCustoms[category] : null;

onMounted(() => {
  (wheelsCustoms &&
    customs &&
    category &&
    ("TyreSmoke" === category ||
      "CustomTyres" === category ||
      "Bespokes" === category ||
      "Highend" === category ||
      "Lowrider" === category ||
      "Muscle" === category ||
      "Offroad" === category ||
      "Originals" === category ||
      "Sport" === category ||
      "Streets" === category ||
      "Super" === category ||
      "Suv" === category ||
      "Trackers" === category ||
      "Tuner" === category)) ||
    router.push({ name: "Wheels" });
});

const setSmoke = (color) => {
  "TyreSmoke" === category &&
    ((customs.Selected = color),
    settings.apply({
      Index: "Wheels",
      Category: category,
      Color: color,
    }));
};

const setCustom = (value) => {
  customs.Selected !== value &&
    "CustomTyres" === category &&
    ((customs.Selected = value),
    settings.apply({
      Index: "Wheels",
      Category: category,
      Enable: value,
    }));
};

const setItem = (index) => {
  if (customs.Selected !== index) {
    for (const [key] of Object.entries(settings.customs.Wheels)) {
      const item = settings.customs.Wheels[key];
      "TyreSmoke" !== key &&
        "CustomTyres" !== key &&
        item &&
        (item.Selected = -1);
    }
    customs.Selected = index;
    settings.apply({
      Index: "Wheels",
      Category: category,
      Item: index,
    });
  }
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle :heading="wheel ? wheel.name : 'Rodas'" back="Wheels" />
    <div
      v-if="'TyreSmoke' === category"
      class="flex flex-col items-center gap-6 text-center"
    >
      <template v-if="'object' == typeof customs.Selected">
        <TitleDescription title="Cor" description="Selecione uma cor" />
        <ButtonColor :color="customs.Selected" @save="setSmoke" />
        <Price :value="customs.Price" />
      </template>
    </div>
    <template v-else-if="'CustomTyres' === category">
      <template v-if="'boolean' == typeof customs.Selected">
        <div class="flex items-center gap-2">
          <TabButton
            :active="!customs.Selected"
            label="Desativado"
            @click="setCustom(false)"
          />
          <TabButton
            :active="customs.Selected"
            label="Ativado"
            @click="setCustom(true)"
          />
        </div>
        <Transition name="fade">
          <div v-if="customs.Selected" class="flex justify-center">
            <Price :value="customs.Price" />
          </div>
        </Transition>
      </template>
    </template>
    <div
      v-else-if="'Amount' in customs"
      class="stagger flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-3 auto-rows-min gap-3"
    >
      <Item
        v-for="number in customs ? customs.Amount : 0"
        :icon="wheel ? wheel.icon : Tyre"
        :value="customs.Price || 0"
        :installed="customs.Installed === number"
        :active="customs.Selected === number"
        :number="number"
        :key="number"
        @click="setItem(number)"
      />
    </div>
  </div>
</template>
