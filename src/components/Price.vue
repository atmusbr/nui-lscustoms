<script setup>
import { theme } from "@stores/theme";
import { formatNumber } from "@utils/formatNumber";

const props = defineProps({
  value: {},
});
</script>

<template>
  <div class="text-sm text-center text-white/50 bg-from/50 rounded py-2 px-4">
    {{ `${theme.currency}${""}${formatNumber(props.value || 0)}` }}
  </div>
</template>
