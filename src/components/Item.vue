<script setup>
import theme from "@stores/theme";
import { formatNumber } from "@utils/formatNumber";

const props = defineProps({
  number: {},
  icon: {},
  description: {},
  value: {},
  installed: { type: Boolean },
  active: { type: Boolean },
});
</script>

<template>
  <div
    :class="[
      'flex flex-col items-center justify-center rounded-md w-full aspect-[2/2.4] transition-all duration-200 overflow-hidden relative p-3 cursor-pointer text-center ring-1 ring-transparent',
      active
        ? theme.grayscale
          ? 'bg-white text-from/80 ring-white/20 shadow-sm'
          : 'bg-main text-mainText/80 ring-main/30 shadow-sm'
        : 'bg-from/50 text-white/30 group ' +
          (theme.grayscale
            ? 'hover:bg-white hover:text-from/80 hover:ring-white/15'
            : 'hover:bg-main hover:text-mainText/80 hover:ring-main/20'),
    ]"
  >
    <div
      v-if="'number' == typeof number"
      :class="[
        'absolute top-0 right-0 rounded-bl-md py-1 px-2 transition-colors text-xs',
        active
          ? theme.grayscale
            ? 'bg-from/20 text-from'
            : 'bg-from/20 text-mainText'
          : 'bg-white/5 text-white/50 group-hover:bg-from/20 ' +
            (theme.grayscale
              ? 'group-hover:text-from'
              : 'group-hover:text-mainText'),
      ]"
    >
      {{ number }}
    </div>
    <div
      v-if="'number' == typeof value"
      :class="[
        'absolute bottom-0 left-0 rounded-tr-md py-1 px-2 transition-colors whitespace-nowrap text-xs',
        active
          ? theme.grayscale
            ? 'bg-from/20 text-from'
            : 'bg-from/20 text-mainText'
          : 'bg-white/5 text-white/50 group-hover:bg-from/20 ' +
            (theme.grayscale
              ? 'group-hover:text-from'
              : 'group-hover:text-mainText'),
      ]"
    >
      {{
        installed ? "Instalado" : `${theme.currency}${""}${formatNumber(value)}`
      }}
    </div>
    <component :is="icon" class="w-12 h-12 min-w-12 min-h-12" />
    <p v-if="description" class="text-sm mt-2">{{ description }}</p>
  </div>
</template>
