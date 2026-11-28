import React from 'react';
import { Pressable } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';

export interface TagProps {
  label: string;
  selected?: boolean;
  locked?: boolean;
  onPress?: () => void;
}

/** Chip de categoria/filtro (ESPECIFICACAO §4.7). */
export function Tag({ label, selected = false, locked = false, onPress }: TagProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.xs,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radius.pill,
        backgroundColor: selected ? theme.colors.primarySubtle : theme.colors.surfaceRaised,
        borderWidth: 1,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {locked ? <Lock size={14} color={theme.colors.textSecondary} /> : null}
      <Text variant="caption" color={selected ? 'primary' : 'textSecondary'}>
        {label}
      </Text>
    </Pressable>
  );
}
