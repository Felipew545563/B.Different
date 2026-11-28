import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { Button, IconButton, Screen, Text } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { useTheme } from '@/theme';

export default function AuthScreen() {
  const theme = useTheme();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    const action = mode === 'signin' ? signIn : signUp;
    const { error: err } = await action(email.trim(), password);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    router.back();
  };

  const inputStyle = {
    height: 48,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.textPrimary,
    fontSize: 16,
  };

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        <IconButton icon={X} accessibilityLabel="Fechar" onPress={() => router.back()} />
      </View>

      <Text variant="title">
        {mode === 'signin' ? 'Entrar' : 'Criar conta'}
      </Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        Sincroniza favoritos e preferências entre dispositivos.
      </Text>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={theme.colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          style={inputStyle}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry
          style={inputStyle}
        />
        {error ? (
          <Text variant="caption" color="danger">
            {error}
          </Text>
        ) : null}
        <Button
          title={mode === 'signin' ? 'Entrar' : 'Criar conta'}
          loading={loading}
          disabled={email.length === 0 || password.length === 0}
          onPress={onSubmit}
        />
        <Button
          title={mode === 'signin' ? 'Não tenho conta' : 'Já tenho conta'}
          variant="ghost"
          onPress={() => {
            setError(null);
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
          }}
        />
      </View>
    </Screen>
  );
}
