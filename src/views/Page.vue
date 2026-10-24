<script setup>
import { watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useSettingsStore } from "@stores/settings";
import catalog from "@data/catalog";

import PageTitle from "@components/PageTitle.vue";
import Item from "@components/Item.vue";
import NoSignal from "@icons/NoSignal.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const entry = catalog[route.name];
const customs = settings.customs[route.name];

watchEffect(() => {
  customs || router.push({ name: "Home" });
});

if (!customs) throw {};

const select = (item) => {
  customs.Selected !== item &&
    ((customs.Selected = item),
    settings.apply({ Index: route.name, Item: item }));
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-5 h-full">
    <PageTitle :heading="entry.name" />
    <div
      class="stagger flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-3 auto-rows-min gap-3.5"
    >
      <Item
        v-if="
          ![
            'SuspensionUpgrade',
            'TransmissionUpgrade',
            'ShieldingUpgrade',
            'EngineUpgrade',
            'BrakeUpgrade',
          ].includes(route.name)
        "
        :icon="NoSignal"
        :active="!(!customs.Selected || -1 !== customs.Selected)"
        @click="select(-1)"
      />
      <Item
        v-for="i in customs.Amount"
        :key="i - 1"
        :icon="entry.icon"
        :value="
          'object' == typeof customs.Price
            ? customs.Price[i - 1]
            : customs.Price
        "
        :number="i"
        :installed="customs.Installed === i - 1"
        :active="
          !(
            (!customs.Selected && 0 !== customs.Selected) ||
            customs.Selected !== i - 1
          )
        "
        @click="() => select(i - 1)"
      />
    </div>
  </div>
</template>
