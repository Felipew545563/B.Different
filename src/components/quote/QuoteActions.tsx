import React, { useCallback, useState } from 'react';
import { Share, View } from 'react-native';
import { router } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Copy, Heart, ImageDown, Share2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { IconButton, Text } from '@/components/ui';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useEditorSelection } from '@/features/editor/useEditorSelection';
import { track } from '@/features/analytics/analytics';
import { useTheme } from '@/theme';
import { logger } from '@/lib/logger';
import type { Quote } from '@/types/domain';

export function QuoteActions({ quote }: { quote: Quote }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isFavorite, toggle } = useFavorites();
  const selectForEditor = useEditorSelection((s) => s.select);
  const [copied, setCopied] = useState(false);

  const author = quote.authorName ?? t('quote.unknownAuthor');
  const shareText = `“${quote.text}” — ${author}`;

  const onShare = useCallback(async () => {
    try {
      await Share.share({ message: shareText });
      track({ name: 'quote_shared', quoteId: quote.id });
    } catch (err) {
      logger.error('Falha ao partilhar frase', err);
    }
  }, [shareText, quote.id]);

  const onToggleFavorite = useCallback(() => {
    // Só contamos quando ADICIONA aos favoritos (§12.1).
    if (!isFavorite(quote.id)) track({ name: 'quote_favorited', quoteId: quote.id });
    void toggle(quote.id);
  }, [isFavorite, toggle, quote.id]);

  const onCopy = useCallback(async () => {
    try {
      await Clipboard.setStringAsync(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      logger.error('Falha ao copiar frase', err);
    }
  }, [shareText]);

  const onCreateImage = useCallback(() => {
    selectForEditor(quote.id);
    router.navigate('/create');
  }, [quote.id, selectForEditor]);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
      <IconButton
        icon={Heart}
        active={isFavorite(quote.id)}
        accessibilityLabel={isFavorite(quote.id) ? t('quote.saved') : t('quote.save')}
        onPress={onToggleFavorite}
      />
      <IconButton icon={Share2} accessibilityLabel={t('quote.share')} onPress={onShare} />
      <IconButton icon={Copy} accessibilityLabel={t('quote.copy')} onPress={onCopy} />
      <IconButton icon={ImageDown} accessibilityLabel={t('quote.createImage')} onPress={onCreateImage} />
      {copied ? (
        <Text variant="caption" color="success">
          {t('quote.copied')}
        </Text>
      ) : null}
    </View>
  );
}
