/**
 * Tokens de identidade visual — Manual de Marca (Thaíssa Ribeiro, 2026).
 * Estes hexadecimais são a ÚNICA fonte dos valores da paleta.
 * Os componentes consomem as variáveis CSS definidas em `styles/tokens.css`,
 * nunca estes valores diretamente.
 */
export const brandColors = {
  linho: "#F5EFE6",
  areia: "#E6D9C6",
  latte: "#C4A484",
  cafe: "#5A3E2E",
  espresso: "#2A1C15",
  girassol: "#C1922F",
  cereja: "#7B2323",
} as const;

export type BrandColor = keyof typeof brandColors;

/** Proporção de uso recomendada pelo manual (referência de composição). */
export const brandUsageProportion = {
  linho: "45%",
  areia: "20%",
  espresso: "20%",
  cafe: "7%",
  girassol: "4%",
  latte: "3%",
  cereja: "1%",
} as const;

export const fonts = {
  title: "'Cormorant Garamond', Georgia, serif",
  text: "'Roboto Semi Condensed', 'Arial Narrow', sans-serif",
} as const;
