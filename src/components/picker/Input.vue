<script setup>
import { ref, watch } from "vue";
import { vMaska } from "maska/vue";

const props = defineProps({
  modelValue: {},
});

const emit = defineEmits(["update:modelValue", "changeColor"]);

const input = ref(null);
const value = ref(props.modelValue);

const onBlur = () => {
  if (!value.value || "#" === value.value) {
    value.value = "#000000";
  }
  (() => {
    let hex = value.value;
    if ("#" === hex[0]) {
      hex = hex.substring(1, hex.length);
    }
    if (hex.length > 6) {
      hex = hex.substring(0, 6);
    }
    if (3 === hex.length) {
      hex = `${hex[0]}${""}${hex[0]}${""}${hex[1]}${""}${hex[1]}${""}${hex[2]}${""}${hex[2]}`;
    }
    if (6 !== hex.length && 3 !== hex.length) {
      hex += "0".repeat(6 - hex.length);
    }
    value.value = "#" + hex;
  })();
  emit("update:modelValue", value.value);
  emit("changeColor");
};

watch(
  () => props.modelValue,
  (newValue) => {
    if (document.activeElement !== input.value) {
      value.value = newValue;
    }
  },
);

watch(value, (newValue) => {
  if (document.activeElement === input.value) {
    emit("update:modelValue", newValue);
    emit("changeColor");
  }
});
</script>

<template>
  <fieldset
    class="border border-neutral-300 dark:border-white/15 rounded h-10 relative text-xs"
  >
    <legend
      class="text-center px-2 pointer-events-none text-neutral-500 dark:text-white/50"
    >
      Hexadecimal
    </legend>
    <input
      type="text"
      ref="input"
      v-model="value"
      v-maska="'!#HHHHHH'"
      class="absolute -top-2 left-0 h-7 pt-2 w-full bg-transparent text-center uppercase"
      data-maska-tokens="H:[0-9a-fA-F]"
      @blur="onBlur"
    />
  </fieldset>
</template>
