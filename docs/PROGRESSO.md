# Progresso — Fases 5 a 9

Registo das atualizações feitas nas Fases 5 a 9 (ESPECIFICACAO §12).
Data: 2026-11-28.

> ⚠️ Ambiente sem Node: o código foi escrito segundo os padrões existentes e os módulos
> nativos carregam de forma **defensiva** (require protegido) para não quebrar no Expo Go.
> Correr localmente antes de continuar: `npm install && npx expo install --fix`, depois
> `npm run typecheck`, `npm run lint`, `npm test` (DoD §13.2). As fases 5+ exigem
> **development build** (AdMob, view-shot, media-library, widgets).

## Fase 5 — Criação + Pesquisa avançada
- `src/lib/ads.ts`, `src/components/ads/AdBanner.tsx` — AdMob defensivo + ATT, só no gratuito.
- `src/lib/imageExport.ts` — captura (view-shot) + guardar (media-library) + partilhar.
- `src/constants/fonts.ts`, `src/constants/editor.ts` — tipos de letra e paletas do editor.
- `src/features/editor/useEditorSelection.ts` — ponte detalhe → editor ("Criar imagem").
- `src/app/(tabs)/create.tsx` — editor completo (fundo, letra, cor, alinhamento, autor, exportar/partilhar, marca d'água).
- `src/features/quotes/api.ts` + `useQuotes.ts` — `searchQuotes(query, filters)` (autor/categoria/idioma).
- `src/app/(tabs)/explore.tsx` — filtros avançados com gate Premium.

## Fase 6 — Widgets + fundos foto
- `src/features/widget/widgetSync.ts` — grava a frase do dia no App Group / SharedPreferences.
- `targets/widget/` — target iOS WidgetKit (via `@bacons/expo-apple-targets`).
- `plugins/android-widget/` + `plugins/withAndroidWidget.js` — widget Android (opt-in).
- `src/features/backgrounds/` — fotos de fundo do Supabase Storage (bucket `backgrounds`).
- `docs/WIDGETS.md` — instruções de build e DoD do widget.

## Fase 7 — Extras
- `src/features/books/books.ts` + `src/app/books.tsx` — livros recomendados + afiliados.
- `src/features/campaigns/seasonal.ts` — campanhas sazonais (banner na Home).
- `src/features/streak/useStreak.ts` — sequência de dias; resumo no Perfil; registo no arranque.

## Fase 8 — Analytics + otimização
- `src/features/analytics/analytics.ts` — `track()` sem PII, com consentimento; eventos §12.1.
- Instrumentação: `app_open`/`notification_opened` (`src/app/_layout.tsx`), `onboarding_complete` (preferências), `quote_favorited`/`quote_shared` (QuoteActions), `image_created` (editor), `purchase_*` (usePremium), `paywall_viewed` (paywall).
- `src/features/experiments/usePaywallVariant.ts` — A/B estável do paywall (plano pré-selecionado).
- `src/features/paywall/usePaywallOrigin.ts` — origem do paywall para analytics (sem query params).
- Toggle de consentimento no Perfil (§15).

## Fase 9 — Futuro
- `targets/watch/` — app Apple Watch (SwiftUI) que lê o App Group (mesmo sync do widget).
- `src/i18n/locales/es.json` + `fr.json` + registo em `src/i18n/index.ts` — 4 idiomas (pt/en/es/fr).
- `docs/WATCH.md` — build do Watch e notas de idiomas.

## Configuração tocada
- `package.json` — novas deps (view-shot, media-library, google-mobile-ads, tracking-transparency, shared-group-preferences, @bacons/expo-apple-targets).
- `app.config.ts` — plugins nativos, App Group, ATT/AdMob, chaves em `extra`.
- `src/constants/config.ts` — AdMob, App Group, afiliados, analytics, 4 idiomas (pt/en/es/fr).
- `.env.example` — novas variáveis (AdMob, afiliados, analytics).
- i18n `pt`/`en`/`es`/`fr` — novas chaves (create, explore, campaigns, books, profile), chaves em paridade.

## A validar localmente (ambiente de geração sem Node)
- `npm install && npx expo install --fix`
- `npm run typecheck && npm run lint && npm test`
- Development build (iOS/Android) para AdMob, editor de imagem, widgets e Watch.
