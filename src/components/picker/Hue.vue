<script setup>
import { ref, unref, watch } from "vue";
import { useEventListener, useVModel, useMouseInElement } from "@vueuse/core";

const props = defineProps({
  min: { default: 0 },
  max: { default: 100 },
  modelValue: {},
});

const emit = defineEmits(["update:modelValue"]);

const scrubber = ref();
const dragging = ref(false);
const value = ref(0);

useEventListener("mouseup", () => (dragging.value = false));

const model = useVModel(props, "modelValue", emit);
const { elementX, elementWidth } = useMouseInElement(scrubber);

watch([dragging, elementX], () => {
  const percent = Math.max(0, Math.min(1, elementX.value / elementWidth.value));
  value.value = percent * props.max;
  dragging.value && (model.value = value.value);
});
</script>

<template>
  <div
    ref="scrubber"
    class="relative h-3 rounded cursor-pointer select-none"
    @mousedown="dragging = true"
  >
    <div class="relative h-full w-full hue">
      <div
        class="absolute h-full w-1.5 border-[0.0625rem] shadow"
        :style="{
          left: (unref(model) / props.max) * 100 + '%',
          transform: 'translateX(-50%)',
          backgroundColor: `hsl(${unref(model)}, 100%, 50%)`,
        }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.hue {
  background-image: linear-gradient(
    90deg,
    red,
    #ff9a00,
    #d0de21,
    #4fdc4a,
    #3fdad8,
    #2fc9e2,
    #1c7fee,
    #5f15f2,
    #ba0cf8,
    #fb07d9,
    red
  );
}
</style>
