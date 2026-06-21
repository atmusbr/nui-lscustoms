<script setup>
import { computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { resprayCategories } from "@data/respray";
import PageTitle from "@components/PageTitle.vue";
import TabButton from "@components/TabButton.vue";
import Custom from "@views/Custom.vue";
import Colors from "@views/Colors.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const category = Array.isArray(route.params.category)
  ? route.params.category[0]
  : route.params.category;

watchEffect(() => {
  (!category ||
    ("PrimaryColour" !== category &&
      "SecondaryColour" !== category &&
      "PearlescentColour" !== category &&
      "WheelColour" !== category &&
      "DashboardColour" !== category &&
      "InteriorColour" !== category)) &&
    router.push({ name: "Respray" });
});

const resprayCategory = resprayCategories[category];
const selected = settings.customs.Respray && settings.customs.Respray[category];

selected || router.push({ name: "Respray" });

const setType = (type) => {
  "object" == typeof selected.Selected &&
    ((selected.Selected.Type = type),
    settings.apply({
      Index: "Respray",
      Category: category,
      Type: selected.Selected.Type,
      Color: selected.Selected.Color,
    }));
};
</script>

<template>
  <div class="flex flex-col items-stretch gap-6 h-full">
    <PageTitle
      :heading="resprayCategory ? resprayCategory.name : 'Pintura'"
      back="Respray"
    />
    <div
      v-if="'PrimaryColour' === category || 'SecondaryColour' === category"
      class="flex-1 w-full overflow-hidden flex flex-col items-stretch"
    >
      <div class="flex items-center gap-2">
        <TabButton
          :active="
            'object' == typeof selected.Selected &&
            120 === selected.Selected.Type
          "
          label="Cromado"
          @click="setType(120)"
        />
        <TabButton
          :active="
            'object' == typeof selected.Selected &&
            12 === selected.Selected.Type
          "
          label="Fosco"
          @click="setType(12)"
        />
        <TabButton
          :active="
            'object' == typeof selected.Selected &&
            0 === selected.Selected.Type
          "
          label="Metálico"
          @click="setType(0)"
        />
      </div>
      <Custom
        v-if="'object' == typeof selected.Selected"
        :color="selected.Selected.Color"
        :from="category"
        :typeId="resprayCategory.id"
      />
    </div>
    <Colors v-else :from="category" />
  </div>
</template>
