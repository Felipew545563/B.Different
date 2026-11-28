import React, { useMemo, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Download,
  Share2,
  User,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, ErrorState, Screen, Skeleton, Tag, Text } from '@/components/ui';
import { AdBanner } from '@/components/ads/AdBanner';
import { useQuotes } from '@/features/quotes/useQuotes';
import { useEditorSelection } from '@/features/editor/useEditorSelection';
import { usePhotoBackgrounds } from '@/features/backgrounds/useBackgrounds';
import { usePremium } from '@/features/premium/usePremium';
import { FREE_LIMITS } from '@/constants/limits';
import { EDITOR_BACKGROUNDS, EDITOR_TEXT_COLORS, type EditorAlign } from '@/constants/editor';
import { EDITOR_FONTS } from '@/constants/fonts';
import { saveQuoteImage, shareQuoteImage, type ExportResult } from '@/lib/imageExport';
import { track } from '@/features/analytics/analytics';
import { openPaywall } from '@/features/paywall/usePaywallOrigin';
import { config } from '@/constants/config';
import { useTheme } from '@/theme';

const ALIGNS: { key: EditorAlign; icon: typeof AlignLeft }[] = [
  { key: 'left', icon: AlignLeft },
  { key: 'center', icon: AlignCenter },
  { key: 'right', icon: AlignRight },
];

export default function CreateScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const quotesQuery = useQuotes();
  const { isPremium } = usePremium();
  const selectedId = useEditorSelection((s) => s.quoteId);
  const photosQuery = usePhotoBackgrounds();
  const previewRef = useRef<View | null>(null);

  const [bg, setBg] = useState(EDITOR_BACKGROUNDS[0].color);
  const [bgPhoto, setBgPhoto] = useState<string | null>(null);
  const [fontKey, setFontKey] = useState(EDITOR_FONTS[0].key);
  const [textColor, setTextColor] = useState<string>(EDITOR_TEXT_COLORS[0]);
  const [align, setAlign] = useState<EditorAlign>('center');
  const [showAuthor, setShowAuthor] = useState(true);
  const [busy, setBusy] = useState(false);

  const quotes = quotesQuery.data ?? [];
  const quote = useMemo(
    () =>
      quotes.find((q) => q.id === selectedId) ??
      quotes.find((q) => q.isFeatured) ??
      quotes[0] ??
      null,
    [quotes, selectedId],
  );

  const font = EDITOR_FONTS.find((f) => f.key === fontKey) ?? EDITOR_FONTS[0];
  const showWatermark = FREE_LIMITS.watermarkOnExport && !isPremium;

  if (quotesQuery.isPending) {
    return (
      <Screen scroll>
        <Text variant="title">{t('create.title')}</Text>
        <View style={{ marginTop: theme.spacing.lg }}>
          <Skeleton height={240} radius={theme.radius.lg} />
        </View>
      </Screen>
    );
  }

  if (quotesQuery.isError || !quote) {
    return (
      <Screen>
        <ErrorState onRetry={() => void quotesQuery.refetch()} />
      </Screen>
    );
  }

  const reportResult = (res: ExportResult, successKey: 'create.saved' | 'create.shared') => {
    if (res.ok) {
      track({ name: 'image_created' });
      Alert.alert(config.appName, t(successKey));
    } else if (res.reason === 'unavailable') {
      Alert.alert(config.appName, t('create.exportUnavailable'));
    } else if (res.reason === 'permission') {
      Alert.alert(config.appName, t('create.permissionDenied'));
    } else {
      Alert.alert(config.appName, t('create.exportError'));
    }
  };

  const onSave = async () => {
    setBusy(true);
    try {
      reportResult(await saveQuoteImage(previewRef), 'create.saved');
    } finally {
      setBusy(false);
    }
  };

  const onShare = async () => {
    setBusy(true);
    try {
      reportResult(await shareQuoteImage(previewRef), 'create.shared');
    } finally {
      setBusy(false);
    }
  };

  const author = quote.authorName ?? t('quote.unknownAuthor');
  const goPaywall = () => router.push(openPaywall('editor'));

  return (
    <Screen scroll>
      <Text variant="title">{t('create.title')}</Text>

      {/* Pré-visualização (canvas capturado na exportação) */}
      <View
        ref={previewRef}
        collapsable={false}
        style={{
          marginTop: theme.spacing.lg,
          backgroundColor: bgPhoto ? '#000000' : bg,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.xl,
          minHeight: 240,
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {bgPhoto ? (
          <>
            <Image source={{ uri: bgPhoto }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.28)' }]} />
          </>
        ) : null}
        <Text
          variant="title"
          align={align}
          style={{
            color: textColor,
            fontFamily: font.fontFamily,
            fontSize: 24 + 2,
            lineHeight: 34,
          }}
        >
          “{quote.text}”
        </Text>
        {showAuthor ? (
          <Text
            variant="body"
            align={align}
            style={{
              color: textColor,
              fontFamily: font.fontFamily,
              opacity: 0.85,
              marginTop: theme.spacing.md,
            }}
          >
            — {author}
          </Text>
        ) : null}

        {showWatermark ? (
          <Text
            variant="caption"
            align="right"
            style={{ color: textColor, opacity: 0.6, marginTop: theme.spacing.lg }}
          >
            {config.appName}
          </Text>
        ) : null}
      </View>

      {/* Fundos */}
      <Text variant="heading" style={{ marginTop: theme.spacing.xl }}>
        {t('create.background')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
        {EDITOR_BACKGROUNDS.map((b) => {
          const locked = b.premium && !isPremium;
          const selected = !bgPhoto && bg === b.color;
          return (
            <Pressable
              key={b.key}
              accessibilityRole="button"
              accessibilityLabel={b.key}
              accessibilityState={{ selected, disabled: locked }}
              onPress={() =>
                locked
                  ? goPaywall()
                  : (setBg(b.color), setBgPhoto(null))
              }
              style={{
                width: 44,
                height: 44,
                borderRadius: theme.radius.md,
                backgroundColor: b.color,
                opacity: locked ? 0.4 : 1,
                borderWidth: selected ? 3 : 1,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
              }}
            />
          );
        })}
      </View>

      {/* Fotos de fundo (Premium) — Supabase Storage */}
      {isPremium ? (
        (photosQuery.data?.length ?? 0) > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: theme.spacing.md, paddingVertical: theme.spacing.md }}
          >
            {photosQuery.data!.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={p.id}
                accessibilityState={{ selected: bgPhoto === p.url }}
                onPress={() => setBgPhoto(p.url)}
              >
                <Image
                  source={{ uri: p.url }}
                  style={{
                    width: 64,
                    height: 44,
                    borderRadius: theme.radius.md,
                    borderWidth: bgPhoto === p.url ? 3 : 1,
                    borderColor: bgPhoto === p.url ? theme.colors.primary : theme.colors.border,
                  }}
                />
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <Text variant="caption" color="textMuted" style={{ marginTop: theme.spacing.md }}>
            {t('create.noPhotos')}
          </Text>
        )
      ) : (
        <View style={{ marginTop: theme.spacing.md }}>
          <Tag label={t('create.premiumPhotos')} locked onPress={() => goPaywall()} />
        </View>
      )}

      {/* Tipo de letra */}
      <Text variant="heading" style={{ marginTop: theme.spacing.xl }}>
        {t('create.font')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
        {EDITOR_FONTS.map((f) => {
          const locked = f.premium && !isPremium;
          return (
            <Tag
              key={f.key}
              label={f.label}
              selected={fontKey === f.key}
              locked={locked}
              onPress={() => (locked ? goPaywall() : setFontKey(f.key))}
            />
          );
        })}
      </View>

      {/* Cor do texto */}
      <Text variant="heading" style={{ marginTop: theme.spacing.xl }}>
        {t('create.textColor')}
      </Text>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
        {EDITOR_TEXT_COLORS.map((c) => (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={c}
            accessibilityState={{ selected: textColor === c }}
            onPress={() => setTextColor(c)}
            style={{
              width: 44,
              height: 44,
              borderRadius: theme.radius.pill,
              backgroundColor: c,
              borderWidth: textColor === c ? 3 : 1,
              borderColor: textColor === c ? theme.colors.primary : theme.colors.border,
            }}
          />
        ))}
      </View>

      {/* Alinhamento + autor */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
        {ALIGNS.map(({ key, icon: Icon }) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={key}
            accessibilityState={{ selected: align === key }}
            onPress={() => setAlign(key)}
            style={{
              width: 44,
              height: 44,
              borderRadius: theme.radius.md,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: align === key ? theme.colors.primarySubtle : theme.colors.surfaceRaised,
              borderWidth: 1,
              borderColor: align === key ? theme.colors.primary : theme.colors.border,
            }}
          >
            <Icon size={20} color={align === key ? theme.colors.primary : theme.colors.textSecondary} />
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={t('create.showAuthor')}
          accessibilityState={{ checked: showAuthor }}
          onPress={() => setShowAuthor((v) => !v)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.xs,
            height: 44,
            paddingHorizontal: theme.spacing.md,
            borderRadius: theme.radius.md,
            backgroundColor: showAuthor ? theme.colors.primarySubtle : theme.colors.surfaceRaised,
            borderWidth: 1,
            borderColor: showAuthor ? theme.colors.primary : theme.colors.border,
          }}
        >
          <User size={18} color={showAuthor ? theme.colors.primary : theme.colors.textSecondary} />
          <Text variant="caption" color={showAuthor ? 'primary' : 'textSecondary'}>
            {t('create.showAuthor')}
          </Text>
        </Pressable>
      </View>

      {/* Exportar / Partilhar */}
      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        <Button title={t('create.export')} icon={Download} loading={busy} onPress={onSave} />
        <Button title={t('create.share')} variant="secondary" icon={Share2} loading={busy} onPress={onShare} />
      </View>

      {showWatermark ? (
        <Pressable onPress={() => goPaywall()} style={{ marginTop: theme.spacing.md }}>
          <Text variant="caption" color="textSecondary" align="center">
            {t('create.watermarkHint')}
          </Text>
        </Pressable>
      ) : null}

      <AdBanner />
    </Screen>
  );
}
