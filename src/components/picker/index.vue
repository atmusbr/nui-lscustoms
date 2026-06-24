<script setup>
import { ref, watch, onMounted } from "vue";
import Canvas from "@components/picker/Canvas.vue";
import Hue from "@components/picker/Hue.vue";
import Input from "@components/picker/Input.vue";

const props = defineProps({
  color: {},
});

const emit = defineEmits(["save"]);

const color = ref(props.color);
const hex = ref("#000000");
const hue = ref(200);
const saturationBrightness = ref([100, 100]);

const setHsb = (value) => {
  const hsb = hexToHsb(value);
  if (!hsb) return false;
  hue.value = hsb.h;
  saturationBrightness.value = [hsb.s, hsb.b];
  return true;
};

const onChangeColor = () => {
  color.value || (color.value = "#000000");
  if (setHsb(color.value)) return;
  const missing = 7 - color.value.length;
  7 === missing && (color.value += "#");
  for (let i = 1; i <= missing; i++) color.value += "0";
  setHsb(color.value);
};

function hexToHsb(value) {
  const rgb = hexToRgb(value);
  if (!rgb) return null;
  const hsb = rgbToHsb(rgb.r, rgb.g, rgb.b);
  return { h: hsb[0], s: hsb[1], b: hsb[2] };
}

function hexToRgb(value) {
  "#" === value[0] && (value = value.substring(1, value.length));
  value.length > 6 && (value = value.substring(0, 6));
  3 === value.length &&
    (value = `${value[0]}${""}${value[0]}${""}${value[1]}${""}${value[1]}${""}${value[2]}${""}${value[2]}`);
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(value);
  return m && m[1] && m[2] && m[3]
    ? {
        r: parseInt(m[1], 16),
        g: parseInt(m[2], 16),
        b: parseInt(m[3], 16),
      }
    : null;
}

function rgbToHsb(r, g, b) {
  (r /= 255), (g /= 255), (b /= 255);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h;
  const v = max,
    d = max - min,
    s = 0 === max ? 0 : d / max;
  if (max === min) {
    h = 0;
  } else {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
      default:
        h = 0;
    }
    h /= 6;
  }
  return [360 * h, 100 * s, 100 * v];
}

function hsbToHex(h, s, b) {
  const [r, g, bl] = hsbToRgb(h, s, b);
  return rgbToHex(r, g, bl);
}

function hsbToRgb(h, s, v) {
  (s /= 100), (v /= 100);
  const k = (n) => (n + h / 60) % 6,
    f = (n) => v * (1 - s * Math.max(0, Math.min(k(n), 4 - k(n), 1)));
  return [
    Math.round(255 * f(5)),
    Math.round(255 * f(3)),
    Math.round(255 * f(1)),
  ];
}

function rgbToHex(r, g, b) {
  return (
    "#" +
    ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()
  );
}

watch([hue, saturationBrightness], () => {
  hex.value = hsbToHex(
    hue.value,
    saturationBrightness.value[0],
    saturationBrightness.value[1],
  );
  color.value = hex.value;
  emit("save", hex.value);
});

onMounted(() => {
  const hsb = hexToHsb(props.color);
  hsb && ((hue.value = hsb.h), (saturationBrightness.value = [hsb.s, hsb.b]));
});
</script>

<template>
  <div class="w-full flex flex-col gap-2" :style="{ '--hue': hue }">
    <Canvas v-model="saturationBrightness" :color="hex" />
    <Hue :min="0" :max="360" v-model="hue" />
    <Input v-model="color" @change-color="onChangeColor" />
  </div>
</template>
