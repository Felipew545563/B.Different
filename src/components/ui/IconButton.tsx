import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ThemeColors } from '@/theme';

export interface IconButtonProps {
  icon: LucideIcon;
  /** Obrigatório para acessibilidade (ESPECIFICACAO §4.8). */
  accessibilityLabel: string;
  onPress: () => void;
  color?: keyof ThemeColors;
  size?: number;
  active?: boolean;
}

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  color = 'textPrimary',
  size = 24,
  active = false,
}: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={10}
      style={({ pressed }) => [styles.base, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Icon
        size={size}
        color={active ? theme.colors.primary : theme.colors[color]}
        fill={active ? theme.colors.primary : 'transparent'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
