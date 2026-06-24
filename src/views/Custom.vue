<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import TitleDescription from "@components/TitleDescription.vue";
import ButtonColor from "@components/picker/ButtonColor.vue";
import Price from "@components/Price.vue";

const props = defineProps({
  typeId: {},
  color: {},
  from: {},
});

const settings = useSettingsStore();
const customs = settings.customs.Respray[props.from];

onMounted(() => {
  apply(
    "object" != typeof props.color ? settings.defaultRgb : props.color,
    true,
  );
});

const apply = (color, force = false) => {
  "object" != typeof customs.Selected ||
    (`${customs.Selected.Color[0]}${","}${customs.Selected.Color[1]}${","}${customs.Selected.Color[2]}` ==
      `${color[0]}${","}${color[1]}${","}${color[2]}` &&
      !force) ||
    ((customs.Selected.Color = color),
    settings.apply({
      Index: "Respray",
      Category: props.from,
      Type: customs.Selected.Type,
      Color: color,
    }));
};
</script>

<template>
  <div class="flex flex-col items-center gap-6 mt-6">
    <TitleDescription title="Cor" description="Selecione uma cor" />
    <ButtonColor
      :color="
        'object' != typeof props.color
          ? settings.defaultRgb
          : 'object' == typeof customs.Selected
            ? customs.Selected.Color
            : settings.defaultRgb
      "
      @save="apply"
    />
    <Price :value="customs.Price" />
  </div>
</template>
