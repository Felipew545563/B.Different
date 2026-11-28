import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';

export function Progress({ step, total = 5 }: { step: number; total?: number }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.xs, marginBottom: theme.spacing.lg }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: 4,
            borderRadius: 2,
            backgroundColor: i < step ? theme.colors.primary : theme.colors.border,
          }}
        />
      ))}
    </View>
  );
}
