import { ref } from "vue";

/**
 * Estado reativo de tema (preenchido por `registerTheme` no App.vue):
 * - `grayscale` quando a cor principal é dessaturada;
 * - `shadow` liga/desliga os brilhos de fundo;
 * - `currency` símbolo monetário vindo do server.
 */
export const theme = ref({ grayscale: false, shadow: false, currency: "$" });

export default theme;
