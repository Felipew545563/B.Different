import { ExpoConfig, ConfigContext } from 'expo/config';

// Nome de marca único — trocar aqui propaga para toda a app (ver ESPECIFICACAO §0.4).
const APP_NAME = 'DailyFlow';
const APP_SLUG = 'dailyflow';
const SCHEME = 'dailyflow'; // deep links: dailyflow://quote/{id}

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: APP_SLUG,
  scheme: SCHEME,
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  // TODO (antes do lançamento §13.5): adicionar ./assets/icon.png, splash e adaptive-icon
  // e voltar a declarar `icon`, `splash` e `android.adaptiveIcon` aqui.
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.dailyflow.app',
    // App Group partilhado com o widget (Fase 6) e o Apple Watch (Fase 9).
    entitlements: {
      'com.apple.security.application-groups': ['group.com.dailyflow.app'],
    },
    infoPlist: {
      // Justificação obrigatória nas lojas (ver ESPECIFICACAO §13.5)
      NSPhotoLibraryAddUsageDescription:
        'Permite guardar as imagens com frases que crias.',
      // ATT antes de anúncios personalizados (ESPECIFICACAO §15).
      NSUserTrackingUsageDescription:
        'Usamos este identificador para mostrar anúncios mais relevantes. Podes recusar sem perder funcionalidades.',
    },
  },
  android: {
    package: 'com.dailyflow.app',
  },
  web: {
    bundler: 'metro',
    output: 'single',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-localization',
    'expo-media-library',
    [
      'expo-notifications',
      {
        // Ícone/cor da notificação (adicionar asset depois)
        color: '#2F6F5E',
      },
    ],
    [
      'expo-tracking-transparency',
      {
        userTrackingPermission:
          'Usamos este identificador para mostrar anúncios mais relevantes. Podes recusar sem perder funcionalidades.',
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        // IDs de app AdMob (substituir pelos reais antes do lançamento §13.5).
        // Estes são os IDs de TESTE oficiais da Google.
        androidAppId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713',
        iosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511',
        userTrackingUsageDescription:
          'Usamos este identificador para mostrar anúncios mais relevantes. Podes recusar sem perder funcionalidades.',
      },
    ],
    // Widget iOS (WidgetKit) via config plugin — targets em /targets (Fase 6).
    '@bacons/expo-apple-targets',
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    // Lidas em runtime via expo-constants (ver src/constants/config.ts)
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
    revenueCatIosKey: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '',
    revenueCatAndroidKey: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '',
    admobIosBanner: process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER ?? '',
    admobAndroidBanner: process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER ?? '',
    amazonAffiliateTag: process.env.EXPO_PUBLIC_AMAZON_AFFILIATE_TAG ?? '',
    analyticsUrl: process.env.EXPO_PUBLIC_ANALYTICS_URL ?? '',
  },
});
