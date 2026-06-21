<script setup>
import { ref, computed, watch } from "vue";
import { useSettingsStore } from "@stores/settings";
import colors from "@utils/useColors";
import Dropdown from "@components/Dropdown.vue";
import ColorPicker from "./index.vue";

const props = defineProps({
  color: {},
});

const emit = defineEmits(["save"]);

const settings = useSettingsStore();

const rgb = ref(
  typeof props.color == "object" &&
    Array.isArray(props.color) &&
    props.color.length === 3
    ? props.color
    : settings.defaultRgb,
);

const hex = computed(() =>
  ((r, g, b) => {
    const toHex = (value) =>
      Math.max(0, Math.min(255, Math.round(value)))
        .toString(16)
        .padStart(2, "0");
    return `${"#"}${toHex(r)}${""}${toHex(g)}${""}${toHex(b)}`;
  })(rgb.value[0], rgb.value[1], rgb.value[2]),
);

watch(() => {
  typeof props.color != "object" && onSave(hex.value);
});

const onSave = (value) => {
  const result = colors.hexToRgb(value);
  result &&
    ((rgb.value = [result.r, result.g, result.b]), emit("save", rgb.value));
};
</script>

<template>
  <Dropdown>
    <template #trigger>
      <button
        class="size-11 rounded-full ring-4 [--tw-ring-inset:_] ring-from/50"
        :style="{
          backgroundColor: rgb
            ? `${'rgb('}${rgb[0]}${' '}${rgb[1]}${' '}${rgb[2]}${')'}`
            : 'rgb(0, 0, 0)',
        }"
      ></button>
    </template>
    <template #content>
      <div class="w-52 p-2 bg-from/50 rounded-lg">
        <ColorPicker :color="hex" @save="onSave" />
      </div>
    </template>
  </Dropdown>
</template>
