<script setup>
import theme from "@stores/theme";

defineProps({
  label: {},
  active: { type: Boolean },
});
</script>

<template>
  <button
    :class="[
      'rounded-md flex-1 py-2 transition-colors',
      active
        ? theme.grayscale
          ? 'bg-white text-from/80'
          : 'bg-main text-mainText'
        : 'bg-from/50 text-white/50 transition-colors ' +
          (theme.grayscale
            ? 'hover:bg-white hover:text-from/80'
            : 'hover:bg-main hover:text-mainText'),
    ]"
  >
    {{ label }}
  </button>
</template>
