<script setup>
import theme from "@stores/theme";
import { formatNumber } from "@utils/formatNumber";

defineProps({
  backgroundColor: {},
  active: { type: Boolean },
  name: {},
  installed: { type: Boolean },
  price: {},
});

const emit = defineEmits(["select"]);

const select = () => {
  emit("select");
};
</script>

<template>
  <div class="flex items-center gap-2 w-full pl-1">
    <div
      class="w-6 h-6 min-w-6 min-h-6 rounded ring-1 ring-offset-2 ring-offset-from/50 ring-white/20"
      :style="{ backgroundColor: backgroundColor }"
    />
    <button
      :class="[
        'flex-1 flex items-center justify-between gap-2 overflow-hidden rounded py-2 px-4 text-left',
        active
          ? theme.grayscale
            ? 'bg-white text-from'
            : 'bg-main text-mainText'
          : 'bg-from/50 text-white/50 transition-colors group ' +
            (theme.grayscale
              ? 'hover:bg-white hover:text-from/80'
              : 'hover:bg-main hover:text-mainText'),
      ]"
      @click="select"
    >
      <p class="truncate">{{ name }}</p>
      <p
        :class="[
          'text-xs',
          active
            ? theme.grayscale
              ? 'text-from/70'
              : 'text-mainText'
            : 'text-white/30 transition-colors ' +
              (theme.grayscale
                ? 'group-hover:text-from/70'
                : 'group-hover:text-mainText'),
        ]"
      >
        {{
          installed
            ? "Instalado"
            : `${theme.currency}${""}${formatNumber(price || 0)}`
        }}
      </p>
    </button>
  </div>
</template>
