import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, Text } from '@/components/ui';
import { useTheme } from '@/theme';
import type { Quote } from '@/types/domain';
import { QuoteActions } from './QuoteActions';

export interface QuoteCardProps {
  quote: Quote;
  variant?: 'featured' | 'compact';
  showActions?: boolean;
  onPress?: () => void;
}

export function QuoteCard({
  quote,
  variant = 'compact',
  showActions = true,
  onPress,
}: QuoteCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const featured = variant === 'featured';

  const body = (
    <Card elevated={featured} padding="lg">
      <Text variant={featured ? 'display' : 'body'}>{quote.text}</Text>
      {quote.authorName ? (
        <Text
          variant="caption"
          color="textSecondary"
          style={{ marginTop: theme.spacing.sm }}
        >
          — {quote.authorName}
        </Text>
      ) : null}
      {showActions ? (
        <View style={{ marginTop: theme.spacing.md }}>
          <QuoteActions quote={quote} />
        </View>
      ) : null}
    </Card>
  );

  if (!onPress) return body;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('quote.createImage')}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
    >
      {body}
    </Pressable>
  );
}
