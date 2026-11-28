# Apple Watch (Fase 9) — ESPECIFICACAO §12

App de pulso que mostra a **frase atual**. É um target nativo (SwiftUI) e **exige
development build** (não corre no Expo Go).

## Como funciona
- O target vive em [`targets/watch/`](../targets/watch/) e é compilado pelo
  `@bacons/expo-apple-targets` (já em `app.config.ts`).
- Lê a chave `currentQuote` do **App Group** `group.com.dailyflow.app` — a mesma que a
  app grava para o widget ([`src/features/widget/widgetSync.ts`](../src/features/widget/widgetSync.ts)).
  Não é preciso código novo de sincronização: ao abrir a app no telefone, o Watch
  passa a ter a frase do dia.
- Estado inicial garantido (fallback) caso a app nunca tenha aberto.

## Build
```bash
npx expo prebuild -p ios --clean
npx expo run:ios            # ou: eas build --profile development -p ios
```

## A fazer antes do lançamento
- Ícone do Watch e nome de produto.
- (Opcional) complicações de watchface e atualização por `WidgetKit` no watchOS.

---

# Idiomas (Fase 9)

A app suporta **pt, en, es, fr** (`config.supportedLanguages`). Os ficheiros de tradução
estão em [`src/i18n/locales/`](../src/i18n/locales/) e são registados em
[`src/i18n/index.ts`](../src/i18n/index.ts). O idioma inicial segue o dispositivo (com
fallback para pt) e pode ser mudado nas preferências. Para adicionar um idioma: criar o
JSON com as mesmas chaves, importá-lo no index e acrescentá-lo a `supportedLanguages`.
