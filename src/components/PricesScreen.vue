<script setup>
/**
 * Tela "Preços" do painel admin: lista + editor, mesmo padrão de
 * ShopsScreen.vue (sidebar de seleção à esquerda, editor à direita) — só
 * troca "mecânica" por "categoria do catálogo". Categorias de Upgrade
 * (Engine/Brake/Transmission/Suspension/Shielding) editam 6 percentuais
 * (Tiers); as outras 42 editam um Price único. Rascunho local (`draft`) +
 * conjunto `dirty` acumulam mudanças em VÁRIAS categorias antes de salvar
 * tudo de uma vez (SavePrices aceita um lote) — a seleção na lista só decide
 * o que aparece no editor, não reseta o que já foi alterado em outras.
 */
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import Empty from "@components/Empty.vue";
import Input from "@components/Input.vue";
import SearchInput from "@components/SearchInput.vue";
import MapPin from "@icons/MapPin.vue";
import Money from "@icons/Money.vue";
import Spinner from "@icons/Spinner.vue";
import Wheels from "@icons/Wheels.vue";
import catalog from "@data/catalog";
import fetchNui from "@utils/fetchNui";
import { notify } from "@stores/notifications";
import { theme } from "@stores/theme";
import { admin, pushDialog, popDialog } from "@stores/admin";

const TABS = [
  { key: "shops", label: "Mecânicas", icon: MapPin },
  { key: "prices", label: "Preços", icon: Money },
];

const UPGRADE_CATEGORIES = [
  "EngineUpgrade",
  "BrakeUpgrade",
  "TransmissionUpgrade",
  "SuspensionUpgrade",
  "ShieldingUpgrade",
];

const search = ref("");
const saving = ref(false);
const draft = reactive({});
const dirty = reactive(new Set());
const selectedCategory = ref(null);

function populateDraft() {
  for (const key of Object.keys(draft)) delete draft[key];
  for (const category of Object.keys(catalog)) {
    const found = admin.prices.find((item) => item.Category === category);
    draft[category] = {
      Price: found?.Price ?? null,
      Tiers: found?.Tiers
        ? [...found.Tiers]
        : UPGRADE_CATEGORIES.includes(category)
          ? [0, 0, 0, 0, 0, 0]
          : null,
    };
  }
}

watch(
  () => admin.prices,
  () => {
    // Não pisa em cima de edições pendentes do admin — só re-popula o
    // rascunho quando não há nada não salvo.
    if (dirty.size === 0) populateDraft();
    if (!selectedCategory.value) selectedCategory.value = Object.keys(catalog)[0] ?? null;
  },
  { immediate: true },
);

function onChange(category) {
  dirty.add(category);
}

function discard() {
  populateDraft();
  dirty.clear();
}

async function save() {
  if (dirty.size === 0 || saving.value) return;
  saving.value = true;
  try {
    const payload = [...dirty].map((category) => ({
      Category: category,
      Price: draft[category].Price ?? null,
      Tiers: draft[category].Tiers ?? null,
    }));
    const response = await fetchNui("SavePrices", payload);
    if (!response?.Success) {
      notify({ type: "vermelho", title: "Atenção", text: response?.Message || "Não foi possível salvar." });
      return;
    }
    admin.prices = response.Prices;
    dirty.clear();
    notify({ type: "verde", title: "Tudo certo", text: response.Message });
  } finally {
    saving.value = false;
  }
}

const filteredCatalog = computed(() => {
  const q = search.value.toLowerCase().trim();
  return Object.entries(catalog).filter(
    ([category, item]) =>
      !q || item.name.toLowerCase().includes(q) || category.toLowerCase().includes(q),
  );
});

const currentItem = computed(() => catalog[selectedCategory.value] ?? null);
const isUpgrade = computed(() => UPGRADE_CATEGORIES.includes(selectedCategory.value));

// Só bloqueia o Escape do AdminPanel enquanto houver edição pendente — não
// tentamos interceptar a troca de aba de forma síncrona (ShopsScreen é
// desmontado por v-if e não há como cancelar isso a partir daqui).
watch(
  () => dirty.size,
  (size, prevSize) => {
    if (size > 0 && (prevSize ?? 0) === 0) pushDialog();
    else if (size === 0 && (prevSize ?? 0) > 0) popDialog();
  },
);

onBeforeUnmount(() => {
  if (dirty.size > 0) popDialog();
});
</script>

<template>
  <div class="size-full flex items-stretch gap-10">
    <div class="w-80 min-w-80 flex flex-col gap-4">
      <div class="flex items-center gap-3">
        <div
          :class="[
            'size-11 min-w-11 rounded-lg flex items-center justify-center ring-1',
            theme.grayscale
              ? 'bg-white/10 text-white ring-white/20'
              : 'bg-main/10 text-main ring-main/20',
          ]"
        >
          <Wheels class="size-5" />
        </div>
        <div>
          <h1 class="text-lg font-bold leading-4">LS CUSTOMS</h1>
          <span class="text-xs text-white/40 font-bold leading-4">
            PAINEL ADMINISTRATIVO
          </span>
        </div>
      </div>

      <SearchInput v-model="search" placeholder="Buscar..." />
      <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
        <Empty
          v-if="filteredCatalog.length === 0"
          text="Nenhuma categoria encontrada."
        />
        <div v-else class="space-y-2">
          <button
            v-for="[category, item] in filteredCatalog"
            :key="category"
            type="button"
            :class="[
              'w-full flex items-center gap-2 py-3 px-4 rounded-md text-left ring-1 transition',
              selectedCategory === category
                ? theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText'
                : 'bg-white/5 ring-white/10 hover:bg-white/10',
            ]"
            :disabled="selectedCategory === category"
            @click="selectedCategory = category"
          >
            <component :is="item.icon" class="size-4 min-w-4" />
            <span class="min-w-0 flex-1 flex flex-col gap-0.5">
              <p class="truncate">{{ item.name }}</p>
              <p class="text-xs opacity-50">
                {{ UPGRADE_CATEGORIES.includes(category) ? "Upgrade · %" : "Preço fixo" }}
              </p>
            </span>
            <span
              v-if="dirty.has(category)"
              class="size-2 min-w-2 rounded-full bg-amber-400"
            />
          </button>
        </div>
      </div>
    </div>

    <section class="flex-1 flex flex-col overflow-hidden">
      <Transition name="fade-fast" mode="out-in">
        <div
          v-if="currentItem"
          :key="selectedCategory"
          class="flex-1 flex flex-col gap-4 overflow-hidden"
        >
          <div class="flex items-start justify-between gap-4 shrink-0">
            <div class="space-y-1 min-w-0">
              <span
                :class="[
                  'text-xs uppercase tracking-widest font-bold',
                  theme.grayscale ? 'text-white/40' : 'text-main',
                ]"
              >
                {{ isUpgrade ? "UPGRADE DE PERFORMANCE" : "CATEGORIA" }}
              </span>
              <h2 class="text-2xl font-semibold">{{ currentItem.name }}</h2>
              <p class="text-white/40 text-sm">
                {{
                  isUpgrade
                    ? "Percentual (%) do valor do veículo em cada tier."
                    : "Preço fixo cobrado nesta categoria."
                }}
              </p>
            </div>

            <nav class="flex items-center gap-2 shrink-0">
              <button
                v-for="tab in TABS"
                :key="tab.key"
                type="button"
                :class="[
                  'flex items-center gap-2 py-2.5 px-4 rounded-md text-sm font-bold transition-colors',
                  admin.screen === tab.key
                    ? theme.grayscale
                      ? 'bg-white text-from'
                      : 'bg-main text-mainText'
                    : 'text-white/50 bg-white/5 hover:bg-white/10 hover:text-white',
                ]"
                @click="admin.screen = tab.key"
              >
                <component :is="tab.icon" class="size-4 min-w-4" />
                <span>{{ tab.label }}</span>
              </button>
            </nav>
          </div>

          <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
            <div v-if="isUpgrade" class="grid grid-cols-3 gap-3">
              <Input
                v-for="i in 6"
                :key="i"
                v-model="draft[selectedCategory].Tiers[i - 1]"
                :label="`Tier ${i}`"
                number
                step="1"
                @input="onChange(selectedCategory)"
              />
            </div>
            <Input
              v-else
              v-model="draft[selectedCategory].Price"
              label="Preço"
              number
              step="1"
              @input="onChange(selectedCategory)"
            />
          </div>

          <div class="flex items-center justify-between gap-4 shrink-0">
            <p v-if="dirty.size" class="text-xs font-bold text-amber-400">
              {{ dirty.size }} {{ dirty.size === 1 ? "alteração" : "alterações" }} não
              {{ dirty.size === 1 ? "salva" : "salvas" }}
            </p>
            <div v-else />
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold ring-1 transition-colors text-white/50 bg-white/5 ring-white/10 hover:bg-white/10 hover:text-white/75 disabled:opacity-50 disabled:pointer-events-none"
                :disabled="dirty.size === 0"
                @click="discard"
              >
                Descartar
              </button>
              <button
                type="button"
                :class="[
                  'py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold transition disabled:opacity-50 disabled:pointer-events-none',
                  theme.grayscale
                    ? 'bg-white text-from hover:bg-neutral-300'
                    : 'bg-main text-mainText hover:bg-mainHover',
                ]"
                :disabled="dirty.size === 0 || saving"
                @click="save"
              >
                <Spinner v-if="saving" class="size-4 min-w-4" />
                <span>Salvar ({{ dirty.size }})</span>
              </button>
            </div>
          </div>
        </div>

        <div v-else class="flex-1">
          <Empty text="Selecione uma categoria na lista para editar." />
        </div>
      </Transition>
    </section>
  </div>
</template>
