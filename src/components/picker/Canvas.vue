<script setup>
import { ref, watch } from "vue";
import { useVModel, useMouseInElement, useEventListener } from "@vueuse/core";

const props = defineProps({
  color: { default: "#000000" },
  min: { default: 0 },
  max: { default: 100 },
  modelValue: {},
});

const emit = defineEmits(["update:modelValue"]);

const scrubber = ref();
const dragging = ref(false);
const saturation = ref(0);
const brightness = ref(0);

useEventListener("mouseup", () => (dragging.value = false));

const model = useVModel(props, "modelValue", emit);

const { elementX, elementY, elementWidth, elementHeight } =
  useMouseInElement(scrubber);

watch([dragging, elementX, elementY], () => {
  const s = Math.max(0, Math.min(1, elementX.value / elementWidth.value));
  saturation.value = s * props.max;
  const b = Math.max(0, Math.min(1, elementY.value / elementHeight.value));
  brightness.value = -1 * (b - 1) * props.max;
  dragging.value && (model.value = [saturation.value, brightness.value]);
});
</script>

<template>
  <div
    ref="scrubber"
    class="relative rounded cursor-pointer select-none"
    @mousedown="dragging = true"
  >
    <div class="relative w-full aspect-video canvas">
      <div
        class="absolute h-4 w-4 rounded-full border-[0.0625rem] border-white z-10 shadow"
        :style="{
          top: -1 * ((model[1] / max) * 100 - 100) + '%',
          left: (model[0] / max) * 100 + '%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: color,
        }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.canvas {
  position: relative;
  background-color: hsl(var(--hue) 100% 50%);
}
.canvas:before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: linear-gradient(to right, #fff, #fff0);
}
.canvas:after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: linear-gradient(to top, #000, #0000);
}
</style>
