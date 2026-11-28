import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Screen, Tag, Text } from '@/components/ui';
import { Progress } from '@/components/onboarding/Progress';
import { usePreferences } from '@/features/preferences/usePreferences';
import { config } from '@/constants/config';
import { useTheme, type ColorSchemePreference } from '@/theme';

export default function Personalize() {
  const theme = useTheme();
  const { t } = useTranslation();
  const prefs = usePreferences();
  const [name, setName] = useState('');

  const themeOptions: { key: ColorSchemePreference; label: string }[] = [
    { key: 'system', label: t('onboarding.themeSystem') },
    { key: 'light', label: t('onboarding.themeLight') },
    { key: 'dark', label: t('onboarding.themeDark') },
  ];

  const onNext = async () => {
    if (name.trim()) await AsyncStorage.setItem('profile:name:v1', name.trim());
    router.push('/onboarding/notifications');
  };

  return (
    <Screen scroll>
      <Progress step={3} />
      <Text variant="title">{t('onboarding.personalizeTitle')}</Text>

      <Text variant="overline" color="textSecondary" style={{ marginTop: theme.spacing.xl }}>
        {t('onboarding.name')}
      </Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholderTextColor={theme.colors.textMuted}
        style={{
          height: 48,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.md,
          backgroundColor: theme.colors.surfaceRaised,
          borderWidth: 1,
          borderColor: theme.colors.border,
          color: theme.colors.textPrimary,
          fontSize: 16,
          marginTop: theme.spacing.sm,
        }}
      />

      <Text variant="overline" color="textSecondary" style={{ marginTop: theme.spacing.xl }}>
        {t('onboarding.language')}
      </Text>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
        {config.supportedLanguages.map((lang) => (
          <Tag
            key={lang}
            label={lang.toUpperCase()}
            selected={prefs.language === lang}
            onPress={() => void prefs.setLanguage(lang)}
          />
        ))}
      </View>

      <Text variant="overline" color="textSecondary" style={{ marginTop: theme.spacing.xl }}>
        {t('onboarding.theme')}
      </Text>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
        {themeOptions.map((o) => (
          <Tag
            key={o.key}
            label={o.label}
            selected={prefs.theme === o.key}
            onPress={() => void prefs.setTheme(o.key)}
          />
        ))}
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <Button title={t('onboarding.next')} onPress={onNext} />
      </View>
    </Screen>
  );
}
