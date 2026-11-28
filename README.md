# DailyFlow — App de frases motivacionais

App iOS/Android (React Native + Expo) construída segundo a [ESPECIFICACAO.md](ESPECIFICACAO.md).
Esta é a **Fase 0 + início da Fase 1** (fundações + núcleo de conteúdo funcional).

## Pré-requisitos
- Node LTS (18+), npm
- App **Expo Go** (para a Fase 0/1) ou **development build** (a partir da Fase 4 — IAP/widgets)

## Arranque
```bash
# 1) Instalar dependências
npm install

# 2) Reconciliar versões nativas com o SDK Expo (importante)
npx expo install --fix

# 3) Variáveis de ambiente (opcional nesta fase; a app corre em modo visitante sem elas)
cp .env.example .env   # preencher quando ligares o Supabase

# 4) Arrancar
npm start
# depois: 'i' (iOS), 'a' (Android) ou ler o QR com o Expo Go
```

## Qualidade
```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # jest
npm run doctor      # expo-doctor
```

## O que já funciona (Fase 0/1)
- Navegação por 5 separadores (Início, Explorar, Favoritos, Criar, Perfil).
- Frase do dia **determinística** + "outra frase".
- Explorar com pesquisa; detalhe de frase; frases relacionadas.
- Favoritos persistentes (modo visitante, AsyncStorage).
- Partilhar e copiar frases (reais).
- Criar: pré-visualização com fundo e partilha de texto.
- Paywall (UI completa) e gate `usePremium` central.
- Modo claro e escuro, i18n pt/en, design system com tokens.

## Fase 2 (feita)
- App lê frases/categorias do **Supabase** quando `.env` está configurado; caso contrário usa a seed local.
- **Painel admin** em [`admin/`](admin/README.md) (Next.js) para gerir frases/categorias/autores.

## Fase 3 (feita)
- **Onboarding** de 5 ecrãs (`src/app/onboarding/`) com gating por `onboardingDone`.
- **Notificações** locais: permissão, agendamento semanal e gestão em Perfil → Lembretes.
- **Autenticação** opcional (email/password) com **merge** de favoritos/preferências visitante→conta.
- **Preferências** persistentes (idioma, tema, interesses) a controlar a app.

## Fase 4 (feita)
- **RevenueCat** ligado: ofertas, compra, restauro e listener de atualizações ([lib](src/lib/revenuecat.ts), [gate](src/features/premium/usePremium.ts)).
- Paywall com **preços localizados** da loja; `premium_monthly/yearly/lifetime` → entitlement `premium`.
- **Webhook** [`supabase/functions/revenuecat-webhook`](supabase/functions/revenuecat-webhook/index.ts) escreve `user_entitlements` (fonte de verdade); a app lê o espelho e prefere-o ao SDK.
- Identidade RevenueCat ligada à conta Supabase no login (`Purchases.logIn`).
- ⚠️ **Exige development build** (`eas build --profile development`); não funciona no Expo Go. Sem chaves/módulo nativo, o gate degrada para gratuito sem rebentar.

## Fase 5 (feita)
- **Editor de imagem** completo ([create](src/app/(tabs)/create.tsx)): canvas, fundos sólidos (3 grátis + Premium), tipos de letra (2 grátis + Premium), cor do texto, alinhamento, toggle de autor, **exportar para a galeria** e **partilhar** ([imageExport](src/lib/imageExport.ts)) com **marca d'água** removível no Premium. Ação "Criar imagem" a partir do detalhe.
- **Pesquisa avançada** ([explore](src/app/(tabs)/explore.tsx)): texto no gratuito; filtros por autor/categoria/idioma no Premium (gatilho de paywall).
- **AdMob** no tier gratuito ([ads](src/lib/ads.ts), [AdBanner](src/components/ads/AdBanner.tsx)) com ATT (iOS). Degrada sem rebentar fora de dev build.

## Fase 6 (feita)
- **Widgets** iOS (WidgetKit em [`targets/widget`](targets/widget/)) e Android (scaffold + config plugin em [`plugins/`](plugins/)); sincronização app↔widget via App Group / SharedPreferences ([widgetSync](src/features/widget/widgetSync.ts)). Ver [docs/WIDGETS.md](docs/WIDGETS.md).
- **Fotos de fundo** do editor via Supabase **Storage** (bucket `backgrounds`, Premium) ([backgrounds](src/features/backgrounds/)).

## Fase 7 (feita)
- **Livros/afiliados** ([ecrã](src/app/books.tsx), [dados](src/features/books/books.ts)) com links de afiliado configuráveis.
- **Campanhas sazonais** ([seasonal](src/features/campaigns/seasonal.ts)) — banner na Home por data.
- **Streak** de dias + resumo no Perfil ([streak](src/features/streak/useStreak.ts)).

## Fase 8 (feita)
- **Analytics** sem PII e com consentimento ([analytics](src/features/analytics/analytics.ts)): todos os eventos de §12.1 instrumentados (app_open, onboarding_complete, quote_favorited/shared, image_created, paywall_viewed com origem, purchase_*, notification_opened). Toggle de consentimento no Perfil (§15).
- **Otimização do paywall — A/B simples** ([usePaywallVariant](src/features/experiments/usePaywallVariant.ts)): variante estável por instalação muda o plano pré-selecionado; reportada em `paywall_viewed`.

## Fase 9 (feita)
- **Apple Watch** ([`targets/watch`](targets/watch/)) — app SwiftUI que lê a frase do App Group (mesmo sync do widget). Ver [docs/WATCH.md](docs/WATCH.md).
- **Mais idiomas**: adicionados **es** e **fr** (i18n completo), além de pt/en. Total: 4 idiomas.

## Estrutura
Ver ESPECIFICACAO §3. Resumo: `src/app` (rotas), `src/components/ui` (primitivos),
`src/features/*` (domínio), `src/theme` (tokens), `src/lib` (supabase/revenuecat/logger),
`src/constants` (limites/produtos), `src/i18n` (traduções), `supabase/` (SQL).

## Notas importantes
- Segredos nunca no código: usar `.env` (anon key ok; service_role **nunca** no cliente).
- O estado Premium nunca é escrito pela app — vem do RevenueCat/webhook (§9.5).
- Node/npm não estavam disponíveis no ambiente onde o código foi gerado, por isso o
  `typecheck`/`lint`/`test` devem ser corridos localmente após `npm install`.
