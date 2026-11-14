<script setup>
import { computed, nextTick, ref, watch } from "vue";

import fetchNui from "@utils/fetchNui";
import { formatNumber } from "@utils/formatNumber";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import catalog from "@data/catalog";
import wheels from "@data/wheels";
import { chameleonPaints, resprayCategories } from "@data/respray";

import ShoppingCart01 from "@icons/ShoppingCart01.vue";
import Remove from "@icons/Remove.vue";
import NoModifications from "@icons/NoModifications.vue";

const emit = defineEmits(["pay"]);
const settings = useSettingsStore();
const expanded = ref(true);
const itemOrder = ref([]);
const listRef = ref(null);
let needsScroll = false;

const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const clone = (value) => JSON.parse(JSON.stringify(value));
const restoreInPlace = (target, source) => {
  if (!target || !source) return;

  for (const key of Object.keys(target)) {
    if (!(key in source)) delete target[key];
  }

  Object.assign(target, clone(source));
};
const getPrice = (entry) => {
  const price = entry?.Price;
  if (price === null || price === undefined) return 0;
  if (typeof price !== "object") return Number(price) || 0;

  const selected = Number(entry.Selected);
  if (!Number.isFinite(selected) || selected < 0) return 0;

  return Number(price[selected] ?? price[selected + 1]) || 0;
};

const makeItem = ({ key, name, detail, price, payloads }) => ({
  key,
  name,
  detail,
  price: Number(price) || 0,
  payloads: payloads.filter(Boolean),
});

const getResprayPrice = (category, entry, respray) => {
  const selectedType = entry?.Selected?.Type;
  const isChameleon =
    (category === "PrimaryColour" || category === "SecondaryColour") &&
    chameleonPaints.some((paint) => paint.id === selectedType);

  return getPrice(isChameleon ? respray?.ChameleonColour : entry);
};

const cartItems = computed(() => {
  const selected = settings.customs || {};
  const installed = settings.currentCustoms || {};
  const items = [];

  for (const [key, entry] of Object.entries(catalog)) {
    if (["Respray", "Wheels", "VehicleExtras"].includes(key)) continue;

    const current = selected[key];
    const original = installed[key];
    if (!current || !original || equal(current.Selected, original.Selected))
      continue;

    const payloads = [];
    if (key === "AirSuspension") {
      payloads.push({ Index: key, Value: original.Selected });
    } else if (key === "Turbo") {
      payloads.push({ Index: key, Enable: !!original.Selected });
    } else if (key === "Neons" || key === "Xenons") {
      if (typeof original.Selected === "object") {
        payloads.push({
          Index: key,
          Type: "Toggle",
          Enable: !!original.Selected.Enable,
        });
        if (original.Selected.Color !== undefined)
          payloads.push({
            Index: key,
            Type: "Color",
            Color: original.Selected.Color,
          });
      }
    } else {
      payloads.push({ Index: key, Item: original.Selected });
    }

    items.push(
      makeItem({
        key,
        name: entry.name,
        price: getPrice(current),
        payloads,
      }),
    );
  }

  for (const [category, current] of Object.entries(selected.Respray || {})) {
    // ChameleonColour is a derived UI state; the actual saved changes are the
    // primary and secondary colour entries, just like the Lua Calculate flow.
    if (category === "ChameleonColour") continue;

    const original = installed.Respray?.[category];
    if (!current || !original || equal(current.Selected, original.Selected))
      continue;

    const originalSelected = original.Selected;
    items.push(
      makeItem({
        key: `Respray-${category}`,
        name: "Pintura",
        detail: resprayCategories[category]?.name || category,
        price: getResprayPrice(category, current, selected.Respray),
        payloads: [
          {
            Index: "Respray",
            Category: category,
            ...(typeof originalSelected === "object"
              ? {
                  Type: originalSelected.Type,
                  Color: originalSelected.Color,
                }
              : { Color: originalSelected }),
          },
        ],
      }),
    );
  }

  for (const [category, current] of Object.entries(selected.Wheels || {})) {
    const original = installed.Wheels?.[category];
    if (!current || !original || equal(current.Selected, original.Selected))
      continue;

    const payload = {
      Index: "Wheels",
      Category: category,
      ...(category === "TyreSmoke"
        ? { Color: original.Selected }
        : /^(Camber|Offset)/.test(category)
          ? { Value: original.Selected }
        : category === "CustomTyres"
          ? { Enable: !!original.Selected }
          : { Item: original.Selected }),
    };
    items.push(
      makeItem({
        key: `Wheels-${category}`,
        name: "Rodas",
        detail: wheels[category]?.name || category,
        price: getPrice(current),
        payloads: [payload],
      }),
    );
  }

  for (const [index, current] of Object.entries(
    selected.VehicleExtras || {},
  )) {
    const original = installed.VehicleExtras?.[index];
    if (!current || !original || equal(current.Selected, original.Selected))
      continue;

    items.push(
      makeItem({
        key: `VehicleExtras-${index}`,
        name: "Extra do veículo",
        detail: `Extra ${index}`,
        price: getPrice(current),
        payloads: [
          { Index: "VehicleExtras", Item: index, Enable: original.Selected },
        ],
      }),
    );
  }

  return items;
});

const orderedItems = computed(() => {
  const itemsByKey = new Map(cartItems.value.map((item) => [item.key, item]));
  const ordered = itemOrder.value
    .map((key) => itemsByKey.get(key))
    .filter(Boolean);
  const notOrdered = cartItems.value.filter(
    (item) => !itemOrder.value.includes(item.key),
  );
  return [...ordered, ...notOrdered];
});

const scrollToEnd = async () => {
  await nextTick();
  if (!listRef.value) return;
  listRef.value.scrollTo({
    top: listRef.value.scrollHeight,
    behavior: "smooth",
  });
  needsScroll = false;
};

watch(
  cartItems,
  (items) => {
    const keys = items.map((item) => item.key);
    const added = keys.filter((key) => !itemOrder.value.includes(key));

    itemOrder.value = itemOrder.value.filter((key) => keys.includes(key));
    for (const key of added) itemOrder.value.push(key);

    if (added.length) {
      needsScroll = true;
      expanded.value && scrollToEnd();
    }
  },
  { immediate: true },
);

watch(
  () => settings.display,
  (display) => {
    if (!display) {
      itemOrder.value = [];
      needsScroll = false;
    }
  },
);

watch(expanded, (value) => {
  value && needsScroll && scrollToEnd();
});

const remove = async (item) => {
  for (const payload of item.payloads) {
    await fetchNui("Apply", payload);
  }
  const source = item.key.split("-")[0];
  if (source === "Respray") {
    const category = item.key.replace("Respray-", "");
    restoreInPlace(
      settings.customs.Respray[category],
      settings.currentCustoms.Respray[category],
    );
  } else if (source === "Wheels") {
    const category = item.key.replace("Wheels-", "");
    restoreInPlace(
      settings.customs.Wheels[category],
      settings.currentCustoms.Wheels[category],
    );
  } else if (source === "VehicleExtras") {
    const index = item.key.replace("VehicleExtras-", "");
    restoreInPlace(
      settings.customs.VehicleExtras[index],
      settings.currentCustoms.VehicleExtras[index],
    );
  } else {
    restoreInPlace(settings.customs[source], settings.currentCustoms[source]);
  }
};
</script>

<template>
  <Transition name="fade-right">
    <section
      v-if="settings.display"
      :class="[
        'absolute right-14 bottom-10 z-40 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-from/80 shadow-sm ring-1 ring-white/10',
      ]"
    >
      <header
        class="w-full flex items-center justify-between gap-2 border-b border-white/5 px-5 py-4 text-sm font-extrabold uppercase tracking-wide transition-colors hover:bg-white/5"
      >
        <div class="flex items-center gap-2.5">
          <ShoppingCart01
            :class="theme.grayscale ? 'text-white' : 'text-main'"
            class="size-5 min-w-max"
          />
          <p>CARRINHO</p>
        </div>
        <button
          type="button"
          class="rounded p-0.5 text-white/40 transition-colors hover:text-white/70"
          :aria-expanded="expanded"
          aria-label="Alternar itens do carrinho"
          title="Alternar itens do carrinho"
          @click="expanded = !expanded"
        >
          <span :class="['transition-transform', expanded ? 'rotate-180' : '']">▾</span>
        </button>
      </header>

      <div
        :class="[
          'cart-collapse-shell',
          expanded ? 'cart-collapse-shell-open' : '',
        ]"
      >
        <div class="cart-collapse-content">
          <div ref="listRef" class="h-64 overflow-y-auto px-5 pb-4 scrollbar-hide">
            <Transition name="fade-fast" mode="out-in">
              <p
                v-if="!cartItems.length"
                key="empty"
                class="flex h-full flex-col items-center justify-center gap-2 px-5 py-6 text-center text-xs text-white/60"
              >
                <NoModifications class="size-8 text-white/40" />
                Nenhuma modificação selecionada.
              </p>
              <TransitionGroup
                v-else
                name="cart-item"
                tag="ul"
                key="items"
                class="flex flex-col gap-3"
              >
                <li
                  v-for="item in orderedItems"
                  :key="item.key"
                  class="flex items-center justify-between gap-3"
                >
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-bold">{{ item.name }}</p>
                    <p v-if="item.detail" class="truncate text-xs text-white/40">
                      {{ item.detail }}
                    </p>
                  </div>
                  <p class="shrink-0 text-xs font-semibold">
                    {{ theme.currency }}{{ formatNumber(item.price) }}
                  </p>
                  <button
                    type="button"
                    class="shrink-0 rounded p-1 text-white/35 transition-colors hover:bg-white/10 hover:text-white"
                    title="Remover modificação"
                    aria-label="Remover modificação"
                    @click="remove(item)"
                  >
                    <Remove class="size-3.5" />
                  </button>
                </li>
              </TransitionGroup>
            </Transition>
          </div>
        </div>
      </div>

      <footer class="flex items-center justify-between gap-4 border-t border-white/5 bg-black/10 px-5 py-4">
        <div>
          <p class="text-[0.65rem] uppercase tracking-widest text-white/40">Total</p>
          <Transition name="cart-total" mode="out-in">
            <p :key="settings.price" class="text-lg font-extrabold">
              {{ theme.currency }}{{ formatNumber(settings.price || 0) }}
            </p>
          </Transition>
        </div>
        <button
          type="button"
          :disabled="!cartItems.length"
          :class="[
            'rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-wide transition-colors',
            theme.grayscale
              ? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/50'
              : 'bg-accept text-acceptText hover:bg-accept/80 disabled:bg-accept/50',
          ]"
          @click="emit('pay')"
        >
          PAGAR
        </button>
      </footer>
    </section>
  </Transition>
</template>
