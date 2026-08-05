<script setup>
import { ref, watch, onMounted } from "vue";
import { useRouter } from "vue-router";

import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { formatNumber } from "@utils/formatNumber";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";

import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";

import Scribble from "@icons/Scribble.vue";
import Money from "@icons/Money.vue";
import Exit from "@icons/Exit.vue";

import Dialog from "@components/Dialog.vue";
import TitleDescription from "@components/TitleDescription.vue";
import AdminPanel from "@components/AdminPanel.vue";
import Toasts from "@components/Toasts.vue";

const router = useRouter();
const settings = useSettingsStore();

const logo = ref("");
const loading = ref(false);
const paying = ref(false);
const lastSpace = ref(0);

const setPaying = (value) => {
  value && (loading.value = false);
  paying.value = value;
};

const onConfirm = () => {
  loading.value ||
    ((loading.value = true),
    fetchNui("Save")
      .then((result) => {
        result && (settings.display = false);
      })
      .finally(() => setPaying(false)));
};

const setLeaving = (value) => {
  settings.leaving = value;
};

const onLeave = () => {
  settings.close();
  setPaying(false);
  setLeaving(false);
};

useNuiEvent("Open", (data) => {
  router.push({ name: "Home" });
  const { Logo, Customs } = data;
  logo.value = Logo;
  settings.currentCustoms = structuredClone(Customs);
  settings.customs = structuredClone(Customs);
  settings.price = 0;
  settings.camera = true;
  settings.display = true;
});

useNuiEvent("Price", (price) => {
  settings.price = price;
});

useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard(" ", () => {
  if (!settings.display || paying.value || loading.value || settings.leaving)
    return;

  const now = Date.now();
  if ((now - lastSpace.value) / 1e3 >= 0.5) {
    lastSpace.value = now;
    settings.camera = !settings.camera;
    fetchNui("Camera");
  }
});

useKeyboard("Escape", () => {
  !settings.display || loading.value || settings.leaving || settings.tryClose();
});

watch(
  () => settings.display,
  () => {
    paying.value = false;
    loading.value = false;
    settings.leaving = false;
  },
);

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    shadow: { variable: "shadow", default: true },
    currency: { variable: "currency", default: "$" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="settings.display && theme.shadow"
        key="0"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
        </div>
      </div>
    </Transition>
    <Transition name="fade-bottom">
      <div
        v-if="settings.display"
        key="0"
        class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
      >
        <div
          class="w-44 h-8 text-sm flex items-center justify-center text-center bg-from/50 rounded-md font-extrabold"
        >
          BARRA DE ESPAÇO
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.2em]">
          {{ settings.camera ? "DESTRAVAR" : "TRAVAR" }} CÂMERA
        </p>
      </div>
    </Transition>
    <Transition name="fade">
      <div
        v-if="settings.display && theme.shadow"
        key="0"
        class="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 flex items-center gap-5 z-0 pointer-events-none"
      >
        <div class="w-[80rem] h-[30rem] bg-shadow-out" />
      </div>
    </Transition>
    <Transition name="fade-right">
      <div
        v-if="settings.display"
        key="0"
        class="absolute top-16 right-14 flex items-center gap-5 z-50"
      >
        <p class="text-white/50 drop-shadow-light">
          Para sair da mecânica, clique no botão
        </p>
        <button
          :class="[
            'transition-colors py-1.5 px-5 rounded-md font-bold',
            theme.grayscale
              ? 'bg-white text-from/80 hover:bg-neutral-300'
              : 'bg-main text-mainText hover:bg-mainHover',
          ]"
          @click="settings.tryClose"
        >
          Sair
        </button>
      </div>
    </Transition>
    <Transition name="fade-left">
      <div
        v-if="settings.display"
        key="0"
        class="absolute top-0 left-16 w-96 h-full py-16 flex flex-col items-stretch gap-6"
      >
        <div class="flex items-center justify-center">
          <img
            :src="'./images/' + logo"
            class="h-20 w-full object-center object-contain pointer-events-none"
          />
        </div>
        <div class="flex-1 relative w-full overflow-hidden">
          <router-view v-slot="{ Component }">
            <Transition name="fade">
              <component
                :is="Component"
                class="absolute top-0 left-0 size-full"
              />
            </Transition>
          </router-view>
        </div>
        <div class="flex flex-col items-center text-center">
          <TitleDescription
            title="Total da compra"
            description="Veja o valor total de toda a suas seleções"
          />
          <div
            :class="[
              'mt-6 text-xl font-semibold py-2.5 px-7 bg-from/50 rounded-md group cursor-pointer transition-colors relative',
              theme.grayscale
                ? 'hover:bg-white hover:text-from/80'
                : 'hover:bg-main hover:text-mainText',
            ]"
            @click="setPaying(true)"
          >
            <p
              class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 uppercase transition-opacity opacity-0 group-hover:opacity-100 text-base"
            >
              PAGAR
            </p>
            <p class="transition-opacity group-hover:opacity-0">
              <span :class="theme.grayscale ? 'text-white/30' : 'text-main'">{{
                theme.currency
              }}</span>
              {{ formatNumber(settings.price || 0) }}
            </p>
          </div>
        </div>
      </div>
    </Transition>
    <Dialog
      :show="!(!paying || settings.leaving)"
      title="Pagamento"
      :icon="Money"
      confirm-text="Aplicar"
      :loading="loading"
      @close="setPaying(false)"
      @confirm="onConfirm"
    >
      <p class="text-white/50 text-center">
        Você realmente deseja aplicar as modificações ao veículo pelo valor de
        <span class="font-extrabold text-white"
          >{{ theme.currency }}{{ formatNumber(settings.price || 0) }}</span
        >?
      </p>
    </Dialog>
    <Dialog
      :show="settings.leaving"
      title="Sair"
      :icon="Exit"
      confirm-text="Sair"
      @close="setLeaving(false)"
      @confirm="onLeave"
    >
      <p class="text-white/50 text-center">
        Você realmente deseja sair sem salvar as modificações realizadas no
        veículo?
      </p>
    </Dialog>
    <AdminPanel />
    <Toasts />
  </div>
</template>
