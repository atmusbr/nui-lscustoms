import { reactive } from "vue";

/**
 * Estado reativo do painel de administração (Lojas/Preços). Singleton
 * simples (mesmo padrão de theme.js/notifications.js) — sem Pinia,
 * consistente com o resto do projeto. AdminPanel.vue escreve aqui a partir
 * dos eventos NUI; as telas (ShopsScreen/PricesScreen) leem e mutam
 * diretamente, evitando prop-drilling de listas grandes.
 */
export const admin = reactive({
  isOpen: false,
  screen: "shops", // 'shops' | 'prices'
  shops: [],
  prices: [],
  pendingShopForm: null,
  // Contador (não booleano) para suportar dialogs aninhados (ex.: "Adicionar
  // usuário" aberto sobre o form de Loja): só permite o Escape do AdminPanel
  // fechar o painel quando nenhum dialog filho está aberto.
  openDialogs: 0,
});

export function pushDialog() {
  admin.openDialogs++;
}

export function popDialog() {
  admin.openDialogs = Math.max(0, admin.openDialogs - 1);
}

export function upsertShop(shop, merge = false) {
  const index = admin.shops.findIndex((item) => item.Id === shop.Id);
  if (index >= 0) {
    admin.shops.splice(
      index,
      1,
      merge ? { ...admin.shops[index], ...shop } : shop,
    );
  } else {
    admin.shops.push(shop);
  }
  admin.shops.sort((a, b) => a.Id - b.Id);
}

export function removeShopLocal(id) {
  admin.shops = admin.shops.filter((shop) => shop.Id !== id);
}
