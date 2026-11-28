import React from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

export interface ScreenProps {
  scroll?: boolean;
  padded?: boolean;
  edges?: readonly Edge[];
  style?: ViewStyle;
  children: React.ReactNode;
}

/** Container base de todos os ecrãs: SafeArea + fundo + margem lateral. */
export function Screen({
  scroll = false,
  padded = true,
  edges = ['top', 'left', 'right'],
  style,
  children,
}: ScreenProps) {
  const theme = useTheme();
  const content: ViewStyle = {
    flex: scroll ? undefined : 1,
    paddingHorizontal: padded ? theme.screenPadding : 0,
  };

  return (
    <SafeAreaView
      edges={edges}
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
    >
      {scroll ? (
        <ScrollView
          contentContainerStyle={[content, { paddingBottom: theme.spacing.xxl }, style]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[content, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
