/**
 * Espaçamento (grelha de 4), raios e sombras (ESPECIFICACAO §4.5).
 */
import type { ViewStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** Margem lateral padrão dos ecrãs. */
export const SCREEN_PADDING = spacing.lg;

/** Sombra subtil para cards elevados (no dark mode, preferir borda). */
export const shadow: Record<'card', ViewStyle> = {
  card: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
};
