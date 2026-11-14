<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";
import { formatNumber } from "@utils/formatNumber";

const props = defineProps({
  title: String,
  description: String,
  value: Number,
  min: Number,
  max: Number,
  step: Number,
  increment: Number,
  reference: { type: Number, default: 0 },
  precision: { type: Number, default: 2 },
  price: Number,
  priceLabel: { type: String, default: "Valor do ajuste" },
  lowerLabel: { type: String, default: "Menor" },
  upperLabel: { type: String, default: "Maior" },
});
const emit = defineEmits(["change"]);
const progress = computed(() => Math.max(0, Math.min(100, (props.value - props.min) / (props.max - props.min) * 100)));
const origin = computed(() => Math.max(0, Math.min(100, (props.reference - props.min) / (props.max - props.min) * 100)));
const delta = computed(() => {
  const value = props.value - props.reference;
  const threshold = Math.pow(10, -props.precision) / 2;
  return Math.abs(value) < threshold ? (0).toFixed(props.precision) : `${value > 0 ? "+" : ""}${value.toFixed(props.precision)}`;
});
</script>

<template>
  <section class="rounded-lg bg-from/50 ring-1 ring-white/5 overflow-hidden">
    <div class="p-5">
      <div class="flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="font-semibold text-sm">{{ title }}</p>
          <p class="text-xs text-white/50 mt-1">{{ description }}</p>
        </div>
        <div class="shrink-0 rounded-md bg-white/5 px-3 py-2 text-center min-w-16">
          <p class="text-sm font-semibold tabular-nums">{{ delta }}</p>
          <p class="text-[0.625rem] text-white/40 mt-0.5">AJUSTE</p>
        </div>
      </div>
      <div class="flex items-center gap-3 mt-6">
        <button type="button" class="fitment-step" :disabled="value <= min" :aria-label="`Diminuir ${title}`" @click="emit('change', value - increment)">−</button>
        <div class="relative flex-1 min-w-0 flex items-center">
          <span class="absolute w-px h-4 bg-white/35 pointer-events-none" :style="{ left: origin + '%' }" />
          <input class="fitment-range w-full" type="range" :min="min" :max="max" :step="step" :value="value" :aria-label="title" :style="{ '--fitment-start': Math.min(origin, progress) + '%', '--fitment-end': Math.max(origin, progress) + '%' }" @input="emit('change', Number($event.target.value))" />
        </div>
        <button type="button" class="fitment-step" :disabled="value >= max" :aria-label="`Aumentar ${title}`" @click="emit('change', value + increment)">+</button>
      </div>
      <div class="flex justify-between text-xs text-white/40 mt-3 px-11">
        <span>{{ lowerLabel }}</span><span>{{ upperLabel }}</span>
      </div>
    </div>
    <div class="border-t border-white/5 px-5 py-3 flex items-center justify-between gap-3 text-xs">
      <span class="text-white/50">{{ priceLabel }}</span>
      <span class="font-semibold text-white/80">{{ theme.currency }}{{ formatNumber(price || 0) }}</span>
    </div>
  </section>
</template>
