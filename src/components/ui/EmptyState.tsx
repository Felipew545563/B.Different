import React from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
}

/** Estado "vazio" padronizado (ESPECIFICACAO §4.1). */
export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.xl,
        gap: theme.spacing.md,
      }}
    >
      {Icon ? <Icon size={40} color={theme.colors.textMuted} /> : null}
      <Text variant="heading" align="center">
        {title}
      </Text>
      {description ? (
        <Text variant="body" color="textSecondary" align="center">
          {description}
        </Text>
      ) : null}
      {action ? (
        <View style={{ marginTop: theme.spacing.sm, alignSelf: 'stretch' }}>
          <Button title={action.label} onPress={action.onPress} variant="secondary" />
        </View>
      ) : null}
    </View>
  );
}
