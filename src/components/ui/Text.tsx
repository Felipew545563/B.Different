import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme, type ThemeColors, type TypographyVariant } from '@/theme';

export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: keyof ThemeColors;
  align?: 'auto' | 'left' | 'right' | 'center';
  children: React.ReactNode;
}

/** Único componente de texto. Só aceita variantes da escala (ESPECIFICACAO §4.4). */
export function Text({
  variant = 'body',
  color = 'textPrimary',
  align = 'auto',
  style,
  children,
  ...rest
}: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      style={[
        theme.typography[variant],
        { color: theme.colors[color], textAlign: align },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
