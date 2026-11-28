/**
 * Tokens de cor — fonte única de verdade (ESPECIFICACAO §4.3).
 * NUNCA usar hex soltos nos componentes: consumir sempre via useTheme().colors.
 */

export const palette = {
  // Marca (ação primária) — tom único, nunca gradiente decorativo
  brand: '#2F6F5E',
  brandPressed: '#255A4C',
  brandSubtle: '#E7F0ED',

  // Neutros
  ink900: '#14201C',
  ink700: '#3A4A44',
  ink500: '#6B7A74',
  ink300: '#B9C4BF',
  ink100: '#EAEEEC',

  // Superfícies claras
  surface: '#FFFFFF',
  surfaceRaised: '#F6F8F7',
  background: '#FBFCFB',

  // Semânticos
  success: '#2E7D4F',
  warning: '#B5791F',
  danger: '#B42318',

  white: '#FFFFFF',
  black: '#0A0F0D',
} as const;

export const lightTheme = {
  bg: palette.background,
  surface: palette.surface,
  surfaceRaised: palette.surfaceRaised,
  textPrimary: palette.ink900,
  textSecondary: palette.ink500,
  textMuted: palette.ink300,
  border: palette.ink100,
  primary: palette.brand,
  primaryPressed: palette.brandPressed,
  primarySubtle: palette.brandSubtle,
  onPrimary: palette.white,
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
};

export const darkTheme: ThemeColors = {
  bg: '#0E1512',
  surface: '#161F1B',
  surfaceRaised: '#1E2A25',
  textPrimary: '#EAF2EE',
  textSecondary: '#9DB0A8',
  textMuted: '#5E6F68',
  border: '#24322C',
  primary: '#5FA98F',
  primaryPressed: '#4E9079',
  primarySubtle: '#1E2A25',
  onPrimary: '#0A1310',
  success: '#5FA98F',
  warning: '#D9A441',
  danger: '#F07167',
};

export type ThemeColors = Record<keyof typeof lightTheme, string>;
