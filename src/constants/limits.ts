/**
 * Limites do tier gratuito — fonte ÚNICA de verdade (ESPECIFICACAO §9.1).
 * Mudar aqui altera o comportamento em toda a app.
 */
export const FREE_LIMITS = {
  /** Máximo de notificações/dia no plano gratuito. Premium = ilimitado. */
  remindersPerDay: 2,
  /** Fundos sólidos disponíveis no editor (gratuito). */
  imageBackgrounds: 3,
  /** Tipos de letra no editor (gratuito). */
  imageFonts: 2,
  /** Imagem exportada leva marca d'água no gratuito. */
  watermarkOnExport: true,
  /** Pesquisa avançada (filtros combinados/autor/idioma) é Premium. */
  advancedSearch: false,
  /** Fotos de fundo (vs. cores sólidas) são Premium. */
  photoBackgrounds: false,
} as const;

export type FreeLimits = typeof FREE_LIMITS;
