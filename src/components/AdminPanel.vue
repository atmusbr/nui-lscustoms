<script setup>
/**
 * Casca do painel administrativo (Lojas/Preços). Sibling do fluxo do jogador
 * em App.vue — nunca entra no <router-view>, tem seu próprio overlay
 * full-viewport (mesmo padrão "absolute inset-0" já usado pelos AdminPanel
 * de garages/chest/crafting) e reaproveita o design system que
 * crafting/web-src já tem (Card/Container/Dialog/Empty). Estado
 * compartilhado vive em @stores/admin (singleton reativo, sem Pinia, mesmo
 * espírito de @stores/theme e @stores/notifications).
 */
import { onMounted } from "vue";
import registerTheme from "@utils/registerTheme";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";
import { admin, upsertShop, removeShopLocal } from "@stores/admin";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import Creative from "@icons/Creative.vue";
import ShopsScreen from "@components/ShopsScreen.vue";
import PricesScreen from "@components/PricesScreen.vue";

useNuiEvent("AdminOpen", (payload) => {
  admin.shops = payload?.Shops || [];
  admin.prices = payload?.Prices || [];
  admin.pendingShopForm = null;

  if (payload?.Form) {
    admin.screen = "shops";
    admin.pendingShopForm = payload.Form;
  } else if (admin.screen === "shops" && admin.shops.length) {
    admin.pendingShopForm = admin.shops[0];
  }

  admin.isOpen = true;
});

useNuiEvent("AdminClose", () => {
  admin.isOpen = false;
});

useNuiEvent("ShopUpdated", (shop) => upsertShop(shop, true));
useNuiEvent("ShopRemoved", (id) => removeShopLocal(id));
useNuiEvent("PricesUpdated", (prices) => {
  admin.prices = prices || [];
});

function close() {
  admin.isOpen = false;
  fetchNui("AdminClose", {});
}

useKeyboard("Escape", () => {
  // Não fecha o painel por cima de um dialog local (excluir loja/adicionar
  // usuário/alterações não salvas de preços) — o dialog filho é fechado pelo
  // X ou clique fora.
  if (admin.isOpen && admin.openDialogs === 0) close();
});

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
    groups: { variable: "groups", default: {} },
  });
});
</script>

<template>
  <div
    :class="[
      'absolute inset-0 size-full flex items-center justify-center',
      admin.isOpen ? 'pointer-events-auto' : 'pointer-events-none',
    ]"
  >
    <Transition name="fade">
      <!-- bg-full (diagonal, cheio nas duas pontas) — não bg-default: aqui `default` é o
      gradiente horizontal pensado pro menu do jogador ancorado à esquerda, errado atrás
      de um card centralizado como este. -->
      <div
        v-if="admin.isOpen"
        class="absolute z-0 top-0 left-0 size-full bg-full pointer-events-none"
      >
        <div class="opacity-50">
          <Creative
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
          <Creative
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
          <Creative
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Creative
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
        </div>
      </div>
    </Transition>

    <Transition name="zoom">
      <div
        v-if="admin.isOpen"
        class="relative w-[87rem] h-[51rem] rounded-2xl p-10 flex items-stretch gap-10 bg-from/90 ring-1 ring-white/10"
      >
        <ShopsScreen v-if="admin.screen === 'shops'" />
        <PricesScreen v-else />
      </div>
    </Transition>
  </div>
</template>
