/**
 * Target de widget iOS (WidgetKit) — ESPECIFICACAO §11.
 * Lido por @bacons/expo-apple-targets durante o prebuild/EAS build.
 * Partilha dados com a app via App Group (mesmo grupo declarado em app.config.ts).
 */
/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: 'widget',
  name: 'DailyFlow',
  colors: {
    $accent: '#2F6F5E',
    $widgetBackground: { light: '#FBFCFB', dark: '#0E1512' },
  },
  entitlements: {
    'com.apple.security.application-groups': ['group.com.dailyflow.app'],
  },
};
