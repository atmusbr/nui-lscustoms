<script setup>
import { onMounted, ref } from "vue";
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
import AdjustmentControl from "@components/AdjustmentControl.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const category = Array.isArray(route.params.category)
  ? route.params.category[0]
  : route.params.category;
const wheel = wheels[category];
const wheelsCustoms = settings.customs.Wheels;
const customs = wheelsCustoms ? wheelsCustoms[category] : null;
const fitment = /^(Camber|Offset)(Front|Rear)$/.test(category);
const isCamber = category.startsWith("Camber");
const bothAxes = ref(route.query.axis !== "single");
const fitmentMin = fitment && customs ? (isCamber ? -0.5 : Math.max(-2, customs.Installed - 0.3)) : 0;
const fitmentMax = fitment && customs ? (isCamber ? 0.5 : Math.min(2, customs.Installed + 0.3)) : 1;

onMounted(() => {
  (wheelsCustoms &&
    customs &&
    category &&
    (fitment || "TyreSmoke" === category ||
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

const setFitment = (input) => {
  const value = Math.round(Math.max(fitmentMin, Math.min(fitmentMax, Number(input))) * 100) / 100;
  customs.Selected = value;
  settings.apply({ Index: "Wheels", Category: category, Value: value });
  if (bothAxes.value) {
    const otherKey = category.replace(/(Front|Rear)$/, category.endsWith("Front") ? "Rear" : "Front");
    const other = wheelsCustoms[otherKey];
    if (other) {
      const otherValue = isCamber ? value : Math.round((other.Installed + value - customs.Installed) * 100) / 100;
      other.Selected = Math.max(-2, Math.min(2, otherValue));
      settings.apply({ Index: "Wheels", Category: otherKey, Value: other.Selected });
    }
  }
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
      !/^(Camber|Offset)/.test(key) &&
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
    <div v-if="fitment && customs" class="flex flex-col gap-3">
      <div class="flex items-center gap-2">
        <TabButton :label="isCamber ? 'Dianteira' : 'Dianteiro'" :active="!bothAxes && category.endsWith('Front')" @click="bothAxes = false; router.push({ name: 'WheelsCategory', params: { category: isCamber ? 'CamberFront' : 'OffsetFront' }, query: { axis: 'single' } })" />
        <TabButton :label="isCamber ? 'Ambas' : 'Ambos'" :active="bothAxes" @click="bothAxes = true" />
        <TabButton :label="isCamber ? 'Traseira' : 'Traseiro'" :active="!bothAxes && category.endsWith('Rear')" @click="bothAxes = false; router.push({ name: 'WheelsCategory', params: { category: isCamber ? 'CamberRear' : 'OffsetRear' }, query: { axis: 'single' } })" />
      </div>
      <AdjustmentControl
        :title="isCamber ? 'Inclinação das rodas' : 'Posição das rodas'"
        :description="bothAxes ? 'Ajustando os dois eixos' : category.endsWith('Front') ? 'Ajustando o eixo dianteiro' : 'Ajustando o eixo traseiro'"
        :value="Number(customs.Selected)" :reference="isCamber ? 0 : Number(customs.Installed)"
        :min="fitmentMin" :max="fitmentMax" :step="0.01" :increment="0.01"
        :price="Number(customs.Price) || 0" price-label="Valor por eixo"
        @change="setFitment"
      />
    </div>
    <div
      v-else-if="'TyreSmoke' === category"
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
