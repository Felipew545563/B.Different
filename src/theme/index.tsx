/**
 * ThemeProvider + useTheme (ESPECIFICACAO §4).
 * Respeita a preferência do utilizador (light/dark/system).
 */
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type ThemeColors } from './colors';
import { radius, shadow, spacing, SCREEN_PADDING } from './spacing';
import { typography } from './typography';

export type ColorSchemePreference = 'light' | 'dark' | 'system';

export interface Theme {
  colors: ThemeColors;
  isDark: boolean;
  spacing: typeof spacing;
  radius: typeof radius;
  shadow: typeof shadow;
  typography: typeof typography;
  screenPadding: number;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({
  preference = 'system',
  children,
}: {
  preference?: ColorSchemePreference;
  children: React.ReactNode;
}) {
  const system = useColorScheme();
  const isDark =
    preference === 'system' ? system === 'dark' : preference === 'dark';

  const value = useMemo<Theme>(
    () => ({
      colors: isDark ? darkTheme : lightTheme,
      isDark,
      spacing,
      radius,
      shadow,
      typography,
      screenPadding: SCREEN_PADDING,
    }),
    [isDark],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme deve ser usado dentro de <ThemeProvider>.');
  }
  return ctx;
}

export { lightTheme, darkTheme, palette } from './colors';
export { typography } from './typography';
export { spacing, radius, shadow, SCREEN_PADDING } from './spacing';
export type { ThemeColors } from './colors';
export type { TypographyVariant } from './typography';
