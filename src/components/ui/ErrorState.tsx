import React from 'react';
import { View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Text } from './Text';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/** Estado "erro" padronizado — nunca mostrar stack traces (ESPECIFICACAO §4.1). */
export function ErrorState({
  title = 'Algo correu mal',
  description = 'Não foi possível carregar o conteúdo.',
  onRetry,
  retryLabel = 'Tentar de novo',
}: ErrorStateProps) {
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
      <TriangleAlert size={40} color={theme.colors.danger} />
      <Text variant="heading" align="center">
        {title}
      </Text>
      <Text variant="body" color="textSecondary" align="center">
        {description}
      </Text>
      {onRetry ? (
        <View style={{ marginTop: theme.spacing.sm, alignSelf: 'stretch' }}>
          <Button title={retryLabel} onPress={onRetry} variant="secondary" />
        </View>
      ) : null}
    </View>
  );
}
