// Formatter Intl reusado: construir `new Intl.NumberFormat` a cada chamada é caro
// no CEF (grid de itens reformata por célula/render). A saída é idêntica.
const numberFormatter = new Intl.NumberFormat("pt-BR");

export const formatNumber = (value) => numberFormatter.format(value);
