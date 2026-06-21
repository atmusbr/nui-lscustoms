<script setup>
defineProps({
  title: {},
  description: {},
});
</script>

<template>
  <div class="flex flex-col items-center text-center">
    <p class="font-semibold">{{ title }}</p>
    <p class="text-sm text-white/50 mt-1">{{ description }}</p>
  </div>
</template>
