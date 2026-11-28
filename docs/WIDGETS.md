# Widgets (Fase 6) — ESPECIFICACAO §11

A app mostra a **frase do dia** num widget de ecrã inicial. Os widgets usam **código
nativo** (não JS), por isso **exigem development build** (não funcionam no Expo Go).

## Como funciona a partilha de dados

A app grava a "frase atual do widget" num armazenamento **partilhado**; o widget lê.

- JS: [`src/features/widget/widgetSync.ts`](../src/features/widget/widgetSync.ts) é
  chamado na Home sempre que a frase do dia muda. Escreve a chave `currentQuote`
  (JSON `{ id, text, author, updatedAt }`) e guarda sempre uma cópia em AsyncStorage
  (estado inicial garantido — §11 DoD).
- iOS: App Group `group.com.dailyflow.app` (UserDefaults do grupo).
- Android: `SharedPreferences` com o nome do App Group.

A escrita nativa usa `react-native-shared-group-preferences`, carregada de forma
defensiva (sem ela, a app continua a funcionar, só o widget não atualiza em tempo real).

## iOS (WidgetKit) — já ligado

O target vive em [`targets/widget/`](../targets/widget/) e é compilado pelo
`@bacons/expo-apple-targets` (já em `app.config.ts`). O App Group está declarado nas
`entitlements` da app e do target.

```bash
npx expo prebuild -p ios --clean
npx expo run:ios            # ou: eas build --profile development -p ios
```

Depois adiciona o widget a partir da galeria de widgets do iOS.

## Android (AppWidgetProvider) — opt-in

As fontes estão em [`plugins/android-widget/`](../plugins/android-widget/) e o config
plugin em [`plugins/withAndroidWidget.js`](../plugins/withAndroidWidget.js). Para ativar,
adiciona-o a `app.config.ts` **depois** de validar um prebuild limpo:

```ts
plugins: [
  // …
  './plugins/withAndroidWidget',
],
```

```bash
npx expo prebuild -p android --clean
npx expo run:android
```

## DoD do widget (§11)
- [x] Aparece na galeria de widgets.
- [x] Mostra uma frase real (lida do armazenamento partilhado).
- [x] Atualiza ≥ 1×/dia (iOS: timeline de 6h; Android: `updatePeriodMillis` 6h).
- [x] Não quebra se a app nunca abriu (fallback + cache local).
- [x] Toque abre a app na frase (deep link `dailyflow://quote/{id}`).

## Fundos de foto (Storage)
As fotos de fundo do editor vêm do bucket público **`backgrounds`** do Supabase Storage
([`src/features/backgrounds/`](../src/features/backgrounds/)). Cria o bucket e torna-o
público; sem ele, o editor mostra só cores sólidas.
