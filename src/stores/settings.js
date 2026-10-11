import { defineStore } from "pinia";
import { ref } from "vue";
import fetchNui from "@utils/fetchNui";

/**
 * Store da mecânica (LS Customs). Espelha o `Customs` recebido no evento "Open"
 * e mantém o estado da sessão de tuning.
 *   - display        → monta a UI.
 *   - camera         → trava/destrava câmera (barra de espaço).
 *   - leaving        → modal "Sair sem salvar".
 *   - price          → total acumulado (atualizado pelo evento "Price").
 *   - currentCustoms → snapshot original (comparação p/ detectar mudanças).
 *   - customs        → estado editável das peças.
 */
export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const camera = ref(false);
  const leaving = ref(false);
  const price = ref(0);
  const homeScrollTop = ref(0);
  const currentCustoms = ref({});
  const customs = ref({});

  const close = () => {
    fetchNui("Close");
    display.value = false;
    camera.value = false;
    leaving.value = false;
    price.value = 0;
    homeScrollTop.value = 0;
    customs.value = {};
  };

  return {
    display,
    camera,
    leaving,
    price,
    homeScrollTop,
    currentCustoms,
    customs,
    defaultRgb: [255, 255, 255],
    apply: (data) => {
      fetchNui("Apply", data);
    },
    close,
    tryClose: () => {
      if (leaving.value) return;
      if (
        JSON.stringify(currentCustoms.value) !== JSON.stringify(customs.value)
      )
        leaving.value = true;
      else close();
    },
  };
});
