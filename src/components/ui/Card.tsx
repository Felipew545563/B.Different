import React from 'react';
import { View, type ViewProps } from 'react-native';
import { useTheme } from '@/theme';

export interface CardProps extends ViewProps {
  elevated?: boolean;
  padding?: 'none' | 'md' | 'lg';
  children: React.ReactNode;
}

export function Card({
  elevated = false,
  padding = 'lg',
  style,
  children,
  ...rest
}: CardProps) {
  const theme = useTheme();
  const pad =
    padding === 'none' ? 0 : padding === 'md' ? theme.spacing.md : theme.spacing.lg;

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          padding: pad,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        // Sombra apenas no modo claro; no escuro a borda já separa (ESPECIFICACAO §4.5).
        elevated && !theme.isDark ? theme.shadow.card : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
