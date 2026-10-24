<script setup>
import ChevronLeft from "@icons/ChevronLeft.vue";

defineProps({
  heading: {},
  subheading: { default: "Veja as opções" },
  back: { default: "Home" },
});
</script>

<template>
  <div class="flex flex-col items-start">
    <router-link
      :to="{ name: back }"
      class="flex items-center gap-2 text-xs py-2 pr-2 text-white/50 transition-colors hover:text-white"
    >
      <ChevronLeft class="w-4 h-4" />
      Voltar
    </router-link>
    <div
      class="w-full min-h-12 py-3 px-6 bg-from/50 rounded-lg ring-1 ring-white/5 flex items-center justify-between gap-4 overflow-hidden"
    >
      <p class="font-semibold text-xl truncate">{{ heading }}</p>
      <p class="text-white/50 text-xs text-right whitespace-nowrap">{{
        subheading
      }}</p>
    </div>
  </div>
</template>
