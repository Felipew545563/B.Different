/**
 * Target Apple Watch (ESPECIFICACAO §12 Fase 9 — Futuro).
 * Lido por @bacons/expo-apple-targets. Partilha dados com a app via o mesmo App Group,
 * reutilizando o que a app já grava para o widget ([widgetSync](../../src/features/widget/widgetSync.ts)).
 */
/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: 'watch',
  name: 'DailyFlow',
  colors: {
    $accent: '#2F6F5E',
  },
  entitlements: {
    'com.apple.security.application-groups': ['group.com.dailyflow.app'],
  },
};
