import React from 'react';
import { Linking, View } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, Screen, Text } from '@/components/ui';
import { AdBanner } from '@/components/ads/AdBanner';
import { BOOKS, buildAffiliateUrl, type BookRec } from '@/features/books/books';
import { logger } from '@/lib/logger';
import { useTheme } from '@/theme';

export default function BooksScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  const openBook = async (book: BookRec) => {
    try {
      await Linking.openURL(buildAffiliateUrl(book));
    } catch (err) {
      logger.error('Falha ao abrir link do livro', err);
    }
  };

  return (
    <Screen scroll>
      <Text variant="title">{t('books.title')}</Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        {t('books.subtitle')}
      </Text>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
        {BOOKS.map((book) => (
          <Card key={book.id} padding="lg">
            <Text variant="bodyStrong">{book.title}</Text>
            <Text variant="caption" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
              {book.author}
            </Text>
            <Text variant="body" style={{ marginTop: theme.spacing.sm }}>
              {t(book.noteKey)}
            </Text>
            <View style={{ marginTop: theme.spacing.md }}>
              <Button
                title={t('books.view')}
                variant="secondary"
                size="sm"
                icon={ExternalLink}
                fullWidth={false}
                onPress={() => void openBook(book)}
              />
            </View>
          </Card>
        ))}
      </View>

      <Text variant="caption" color="textMuted" style={{ marginTop: theme.spacing.lg }}>
        {t('books.affiliateNotice')}
      </Text>

      <AdBanner />
    </Screen>
  );
}
