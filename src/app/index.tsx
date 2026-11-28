import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { usePreferences } from '@/features/preferences/usePreferences';

export default function Index() {
  const prefs = usePreferences();

  // Espera pela hidratação das preferências antes de decidir o destino.
  if (!prefs.hydrated) return <View />;

  return <Redirect href={prefs.onboardingDone ? '/home' : '/onboarding/welcome'} />;
}
