# Especificação Técnica — App de Frases Motivacionais Diárias

> **Nome de trabalho:** `DailyFlow` (substituir pelo nome final de marca — ver §0.4).
> **Objetivo deste documento:** servir de fonte única de verdade para o Claude Code construir a aplicação **sem ambiguidades, sem ecrãs incompletos e sem design genérico**. Cada secção fecha decisões que, se ficassem em aberto, levariam a improviso.
>
> **Como usar com o Claude Code:** desenvolve **por fases** (§12). Não avançar de fase sem cumprir a *Definição de Pronto* (DoD) dessa fase (§13). Cada ecrã só está "pronto" quando tem os **cinco estados** obrigatórios (§4.1). Sempre que houver dúvida de implementação, a regra em caso de conflito é: **este documento > intuição do modelo**.

---

## Índice

0. [Princípios inegociáveis (ler primeiro)](#0)
1. [Visão geral do produto](#1)
2. [Stack técnica e versões](#2)
3. [Estrutura de pastas do projeto](#3)
4. [Design System (anti-AI-slop)](#4)
5. [Modelo de dados (Supabase + SQL + RLS)](#5)
6. [Navegação e mapa de ecrãs](#6)
7. [Especificação ecrã a ecrã](#7)
8. [Onboarding](#8)
9. [Premium, RevenueCat e entitlements](#9)
10. [Notificações e lembretes](#10)
11. [Widgets](#11)
12. [Plano de desenvolvimento por fases](#12)
13. [Definição de Pronto e checklist de qualidade](#13)
14. [Armadilhas técnicas conhecidas](#14)
15. [Segurança, privacidade e conformidade (RGPD)](#15)
16. [Glossário e convenções de código](#16)

---

<a id="0"></a>
## 0. Princípios inegociáveis (ler primeiro)

Estas regras aplicam-se a **todo** o desenvolvimento. Violá-las é considerado um defeito.

### 0.1 Qualidade de código
- **TypeScript estrito** (`strict: true`). Nada de `any` implícito. Tipos partilhados em `src/types`.
- **Zero `console.log` em produção.** Usar um logger central (`src/lib/logger.ts`) com níveis.
- **Nenhum ecrã, botão ou fluxo "a fingir".** Se uma funcionalidade não está implementada, não aparece na UI (ou aparece desativada com rótulo explícito), nunca um botão que não faz nada.
- **Toda a chamada de rede** trata de: `loading`, `success`, `empty`, `error`. Sem exceções (§4.1).
- **Nada de valores mágicos.** Cores, espaçamentos, tamanhos e textos vêm de tokens/constantes (§4) e de ficheiros de i18n (§15.4).

### 0.2 Anti-"AI slop" (design)
Proibido, salvo pedido explícito em contrário:
- ❌ Gradientes roxo→rosa genéricos, "glassmorphism" em tudo, sombras exageradas por defeito.
- ❌ Emojis como ícones de UI (usar um conjunto de ícones consistente — ver §4.6).
- ❌ Tudo centrado; parágrafos sem hierarquia; espaçamentos inconsistentes (8/12/16 misturados ao acaso).
- ❌ Botões com cantos diferentes em ecrãs diferentes; tipografia a variar de ecrã para ecrã.
- ❌ Texto "placeholder"/lorem ipsum entregue como final.

Obrigatório:
- ✅ Um único sistema de tokens (§4.2–4.5) aplicado em **100%** da UI.
- ✅ Grelha de espaçamento de 4 pt e escala tipográfica fechada (§4.4).
- ✅ Hierarquia visual clara: uma ação primária por ecrã, no máximo.
- ✅ Modo claro **e** escuro, ambos testados, com os mesmos tokens.

### 0.3 "Sem erros" significa
- Compila sem warnings de TypeScript nem de ESLint.
- Passa `expo-doctor` e `npm run typecheck && npm run lint`.
- Não há *unhandled promise rejections* nem crashes em nenhum fluxo listado em §7.
- Todos os fluxos críticos (§12) têm teste (unitário ou de integração — ver §13.3).

### 0.4 Marca e conteúdo (legal)
- **Não** copiar nome, logótipo, identidade visual, textos ou banco de frases da app de referência (Monkey Taps / "Motivation"). Reproduzir **conceitos e funcionalidades**, não ativos.
- Frases: usar conteúdo de domínio público, licenciado, ou original. Cada frase guarda **autor** e **fonte** quando conhecidos (§5.2).
- Escolher um nome de marca próprio no início da Fase 1 e substituir `DailyFlow` em todo o lado via uma única constante (`app.config.ts` → `name`).

---

<a id="1"></a>
## 1. Visão geral do produto

**Proposta de valor:** transformar a motivação num hábito diário através de frases curtas, personalizadas e presentes ao longo do dia (notificações + widgets), com um caminho claro de conversão para Premium.

**Plataformas:** iOS e Android, uma só base de código (React Native + Expo).

**Pilares funcionais:**
1. Frase do dia + descoberta por categoria/tema.
2. Favoritos pessoais.
3. Criação de imagens com frases para partilha.
4. Notificações/lembretes configuráveis.
5. Widgets no ecrã inicial / bloqueado.
6. Premium (mensal / anual / vitalício) via lojas, gerido por RevenueCat.

**Utilizador pode usar como visitante** (sem conta). A conta só é necessária para **sincronizar** favoritos/preferências entre dispositivos e **restaurar** compras — nunca obrigatória para experimentar (§8).

**Modelo de negócio:** Freemium. Gratuito com publicidade e limites; Premium remove anúncios e desbloqueia tudo (§9.1).

---

<a id="2"></a>
## 2. Stack técnica e versões

> **Regra de versões:** fixar (`pin`) a versão **estável mais recente** no momento do arranque e registar em `package.json`. Os números abaixo são o alvo mínimo; confirmar a versão corrente de cada pacote antes de instalar e não misturar majors.

| Camada | Tecnologia | Função |
|---|---|---|
| App | **React Native + Expo (SDK estável mais recente)** | UI, navegação, lógica cliente |
| Navegação | **Expo Router** (file-based) | Rotas por ficheiros |
| Estado servidor | **TanStack Query (React Query)** | Cache, sincronização, estados loading/error |
| Estado cliente | **Zustand** | Estado local leve (sessão, preferências em memória) |
| Backend | **Supabase** (Postgres + Auth + Storage) | Dados, autenticação, imagens |
| Pagamentos | **RevenueCat** (`react-native-purchases`) | Compras, subscrições, entitlements |
| Notificações | **expo-notifications** | Lembretes locais agendados |
| Imagens (criação) | **react-native-view-shot** + `expo-media-library` / `expo-sharing` | Capturar e partilhar |
| Publicidade | **react-native-google-mobile-ads** (AdMob) | Anúncios no tier gratuito |
| i18n | **i18next + react-i18next** | Traduções (pt, en no MVP) |
| Armazenamento local | **expo-secure-store** (tokens) + **AsyncStorage** (cache não sensível) | Persistência |
| Testes | **Jest + @testing-library/react-native** | Unit/integração |
| Qualidade | **ESLint + Prettier + TypeScript** | Linting/formatação |
| Build/Deploy | **EAS Build** | Development build e lojas |

**Decisões fechadas:**
- **Expo Router**, não React Navigation puro.
- **TanStack Query** é a única forma de aceder a dados remotos (sem `fetch` solto em componentes).
- **Dev build obrigatória** (não Expo Go) assim que entrarem RevenueCat, AdMob ou widgets (§14.1).
- Gestão de formulários: **react-hook-form + zod** para validação.

---

<a id="3"></a>
## 3. Estrutura de pastas do projeto

```
/
├─ app.config.ts                 # Config Expo (nome, ícones, plugins, env)
├─ eas.json                      # Perfis de build EAS
├─ package.json
├─ tsconfig.json                 # strict: true, paths "@/..."
├─ .env.example                  # Variáveis (nunca commitar .env real)
├─ src/
│  ├─ app/                       # Expo Router (rotas = ficheiros)
│  │  ├─ _layout.tsx             # Root layout (providers, tema)
│  │  ├─ index.tsx               # Redireciona: onboarding vs tabs
│  │  ├─ onboarding/
│  │  │  ├─ _layout.tsx
│  │  │  ├─ welcome.tsx
│  │  │  ├─ goals.tsx
│  │  │  ├─ personalize.tsx
│  │  │  ├─ notifications.tsx
│  │  │  └─ first-quote.tsx
│  │  ├─ (tabs)/
│  │  │  ├─ _layout.tsx          # Tab bar (5 áreas)
│  │  │  ├─ home.tsx
│  │  │  ├─ explore.tsx
│  │  │  ├─ favorites.tsx
│  │  │  ├─ create.tsx
│  │  │  └─ profile.tsx
│  │  ├─ quote/[id].tsx          # Detalhe de frase
│  │  ├─ category/[slug].tsx     # Lista por categoria
│  │  ├─ paywall.tsx             # Modal de subscrição
│  │  └─ settings/               # Subecrãs de definições
│  ├─ components/                # Componentes reutilizáveis (ver §4.7)
│  │  ├─ ui/                     # Primitivos: Button, Card, Text, Icon…
│  │  └─ quote/                  # QuoteCard, QuoteActions…
│  ├─ features/                  # Lógica por domínio
│  │  ├─ quotes/
│  │  ├─ favorites/
│  │  ├─ premium/
│  │  ├─ notifications/
│  │  └─ auth/
│  ├─ lib/                       # supabase.ts, revenuecat.ts, logger.ts, ads.ts
│  ├─ theme/                     # tokens.ts, colors.ts, typography.ts, spacing.ts
│  ├─ hooks/                     # Hooks partilhados
│  ├─ types/                     # Tipos globais (DB, domínio)
│  ├─ i18n/                      # Config + locales/pt.json, locales/en.json
│  └─ constants/                 # Config, limites do tier gratuito, IDs de produto
├─ supabase/
│  ├─ migrations/                # SQL versionado (§5)
│  └─ seed/                      # Frases/categorias de arranque
└─ admin/                        # Painel admin (web) — ver §12 Fase 2
```

**Regras de organização:**
- `components/ui` só contém primitivos "burros" (sem fetch). Lógica de dados vive em `features/*`.
- Convenção de import absoluto `@/` (configurar em `tsconfig.json`).
- Um componente por ficheiro; nome do ficheiro = nome do componente.

---

<a id="4"></a>
## 4. Design System (anti-AI-slop)

Este é o coração contra "AI slop". **Todos** os valores visuais saem daqui.

### 4.1 Os cinco estados obrigatórios (regra de ouro)
Cada ecrã/lista/ação que depende de dados tem de implementar, com UI desenhada (não genérica):
1. **Loading** — skeletons (não spinners a flutuar no vazio quando há layout previsível).
2. **Success / Conteúdo** — o estado normal.
3. **Empty** — mensagem + ilustração/ícone + ação sugerida (ex.: "Ainda não tens favoritos. Explora frases →").
4. **Error** — mensagem humana + botão "Tentar de novo". Nunca mostrar stack traces.
5. **Offline** — banner "Sem ligação" e fallback a cache quando existir.

> Um ecrã sem estes estados **não está pronto**, mesmo que "funcione" com bons dados.

### 4.2 Filosofia visual
- **Calmo, legível, focado numa coisa de cada vez.** A frase é a estrela; a UI recua.
- Fundo neutro, tipografia com bom contraste, **uma** cor de marca usada com parcimónia para a ação primária.
- Cantos consistentes, sombras subtis e intencionais, espaçamento respirado.

### 4.3 Tokens de cor
Definir em `src/theme/colors.ts` como objeto por tema. Valores iniciais (ajustáveis, mas mantidos como tokens — nunca hex soltos no código):

```ts
export const palette = {
  // Marca (ação primária) — tom único, não gradiente
  brand:        '#2F6F5E', // verde-sálvia profundo
  brandPressed: '#255A4C',
  brandSubtle:  '#E7F0ED',

  // Neutros (base da UI)
  ink900: '#14201C', // texto principal
  ink700: '#3A4A44',
  ink500: '#6B7A74', // texto secundário
  ink300: '#B9C4BF',
  ink100: '#EAEEEC',

  // Superfícies
  surface:        '#FFFFFF',
  surfaceRaised:  '#F6F8F7',
  background:     '#FBFCFB',

  // Semânticos
  success: '#2E7D4F',
  warning: '#B5791F',
  danger:  '#B42318',

  white: '#FFFFFF',
  black: '#0A0F0D',
};

export const lightTheme = {
  bg: palette.background,
  surface: palette.surface,
  surfaceRaised: palette.surfaceRaised,
  textPrimary: palette.ink900,
  textSecondary: palette.ink500,
  border: palette.ink100,
  primary: palette.brand,
  primaryPressed: palette.brandPressed,
  onPrimary: palette.white,
  danger: palette.danger,
};

export const darkTheme = {
  bg: '#0E1512',
  surface: '#161F1B',
  surfaceRaised: '#1E2A25',
  textPrimary: '#EAF2EE',
  textSecondary: '#9DB0A8',
  border: '#24322C',
  primary: '#5FA98F',
  primaryPressed: '#4E9079',
  onPrimary: '#0A1310',
  danger: '#F07167',
};
```

**Regras de cor:**
- Contraste mínimo AA (4.5:1 texto normal, 3:1 texto grande). Validar os pares texto/fundo.
- A cor de marca **só** em: botão primário, estado ativo da tab, destaques pontuais. Nunca em fundos grandes.
- Dark mode é um tema completo com os mesmos nomes de token, não "cores invertidas ao calhas".

### 4.4 Escala tipográfica (fechada)
Uma única fonte com pesos definidos. Sugestão: **Inter** (UI) para tudo; opcionalmente uma segunda fonte serifada apenas para o **texto da frase em destaque** (ex.: *Fraunces* ou *Lora*) — no máximo 2 famílias.

```ts
export const typography = {
  display:   { size: 34, lineHeight: 42, weight: '700' }, // frase em destaque
  title:     { size: 24, lineHeight: 30, weight: '700' },
  heading:   { size: 20, lineHeight: 26, weight: '600' },
  body:      { size: 16, lineHeight: 24, weight: '400' },
  bodyStrong:{ size: 16, lineHeight: 24, weight: '600' },
  caption:   { size: 13, lineHeight: 18, weight: '400' },
  overline:  { size: 11, lineHeight: 14, weight: '600', letterSpacing: 0.8, uppercase: true },
};
```
- Proibido usar tamanhos fora desta escala.
- O componente `<Text>` (§4.7) aceita apenas `variant` destes nomes — nunca `fontSize` solto.

### 4.5 Espaçamento, raios e sombras (grelha de 4)
```ts
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius  = { sm: 8, md: 12, lg: 16, pill: 999 };
export const shadow  = {
  // Uma sombra subtil, usada com intenção (cards elevados). Dark mode: usar borda em vez de sombra.
  card: { shadowColor:'#000', shadowOpacity:0.06, shadowRadius:12, shadowOffset:{width:0,height:4}, elevation:2 },
};
```
- Margem lateral padrão dos ecrãs: **16 pt** (`spacing.lg`).
- Raio de botões e cards: **12 pt** (`radius.md`), consistente em toda a app.

### 4.6 Ícones
- Um único conjunto: **lucide-react-native** (ou `@expo/vector-icons` Feather). Escolher um e usar só esse.
- Tamanhos: 20 (inline), 24 (tab/ações), 28 (destaque). Cor via token.
- **Nunca** emojis como ícones de UI.

### 4.7 Componentes primitivos obrigatórios (`components/ui`)
Construir estes **antes** de qualquer ecrã. Cada um consome só tokens:

| Componente | Props essenciais | Notas |
|---|---|---|
| `Text` | `variant`, `color`, `align` | Encapsula tipografia; só variantes de §4.4 |
| `Button` | `variant` (primary/secondary/ghost/danger), `size`, `loading`, `disabled`, `icon` | Estado `loading` mostra spinner e bloqueia toques |
| `IconButton` | `icon`, `label` (acessibilidade), `onPress` | `accessibilityLabel` obrigatório |
| `Card` | `elevated`, `padding` | Superfície + raio + sombra token |
| `Screen` | `scroll`, `safeArea`, `padded` | Container base: SafeArea + fundo + margem lateral |
| `Skeleton` | `width`, `height`, `radius` | Para estados loading |
| `EmptyState` | `icon`, `title`, `description`, `action` | Estado vazio padronizado |
| `ErrorState` | `title`, `description`, `onRetry` | Estado de erro padronizado |
| `Sheet` / `Modal` | — | Bottom sheet consistente |
| `Tag` / `Chip` | `label`, `selected` | Categorias/filtros |
| `Toast` | — | Feedback efémero (sucesso/erro) |

> Nenhum ecrã desenha botões/cards à mão. Se um primitivo falta, cria-se o primitivo primeiro.

### 4.8 Acessibilidade (requisito, não extra)
- `accessibilityRole` e `accessibilityLabel` em todos os controlos.
- Alvos de toque ≥ 44×44 pt.
- Respeitar `prefers-reduced-motion` nas animações.
- Suporte a fontes aumentadas do sistema (não cortar texto).

---

<a id="5"></a>
## 5. Modelo de dados (Supabase + SQL + RLS)

SQL versionado em `supabase/migrations`. Todas as tabelas têm `id uuid default gen_random_uuid()`, `created_at timestamptz default now()` e, quando editáveis, `updated_at`.

### 5.1 Diagrama de relações (resumo)
```
authors 1─┐
categories 1─┤
          └─< quotes >─┐
                       ├─< user_favorites >─ users(auth)
                       └─< quote_translations
users(auth) 1─< user_preferences
users(auth) 1─< user_reminders
users(auth) 1─< user_entitlements (espelho RevenueCat, só leitura de confiança no servidor)
```

### 5.2 Tabelas (SQL)
```sql
-- AUTORES
create table authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text,
  created_at timestamptz default now()
);

-- CATEGORIAS
create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,          -- ex.: 'disciplina'
  name text not null,                 -- rótulo apresentado (idioma base)
  sort_order int default 0,
  is_premium boolean default false,   -- categoria só-Premium
  created_at timestamptz default now()
);

-- FRASES
create table quotes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  author_id uuid references authors(id) on delete set null,
  category_id uuid references categories(id) on delete set null,
  language text not null default 'pt', -- ISO 639-1
  source_url text,
  source_reference text,
  is_premium boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index on quotes (category_id) where is_published;
create index on quotes (language) where is_published;
create index on quotes (is_featured) where is_published;

-- TRADUÇÕES (opcional, 1 frase → N idiomas)
create table quote_translations (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid references quotes(id) on delete cascade,
  language text not null,
  text text not null,
  unique (quote_id, language)
);

-- FAVORITOS (por utilizador autenticado)
create table user_favorites (
  user_id uuid references auth.users(id) on delete cascade,
  quote_id uuid references quotes(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, quote_id)
);

-- PREFERÊNCIAS
create table user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text default 'pt',
  theme text default 'system',        -- 'light' | 'dark' | 'system'
  interests text[] default '{}',      -- slugs de categorias
  onboarding_done boolean default false,
  updated_at timestamptz default now()
);

-- LEMBRETES / NOTIFICAÇÕES
create table user_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  time_local time not null,           -- hora local do utilizador
  days_of_week int[] not null,        -- 0=domingo … 6=sábado
  category_slug text,                 -- null = aleatório
  enabled boolean default true,
  created_at timestamptz default now()
);

-- ESPELHO DE ENTITLEMENTS (fonte de verdade = RevenueCat; nunca editável pela app)
create table user_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_premium boolean not null default false,
  product_id text,                    -- premium_monthly | premium_yearly | premium_lifetime
  expires_at timestamptz,             -- null para vitalício
  updated_at timestamptz default now()
);
```

> **Importante:** a app **nunca** escreve em `user_entitlements`. Esse estado é confirmado por RevenueCat (SDK no cliente para UX imediata) e, idealmente, por **webhook do RevenueCat → função Supabase** para fonte de verdade no servidor (§9.5). Alterar este campo à mão **não** concede Premium (§12 Admin).

### 5.3 Row Level Security (RLS)
Ativar RLS em **todas** as tabelas. Políticas:

```sql
-- Conteúdo público (leitura): quotes/categories/authors publicados são legíveis por todos
alter table quotes enable row level security;
create policy "quotes_read_published" on quotes
  for select using (is_published = true);

alter table categories enable row level security;
create policy "categories_read" on categories for select using (true);

alter table authors enable row level security;
create policy "authors_read" on authors for select using (true);

-- Dados do utilizador: só o próprio
alter table user_favorites enable row level security;
create policy "fav_own" on user_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table user_preferences enable row level security;
create policy "prefs_own" on user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table user_reminders enable row level security;
create policy "reminders_own" on user_reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table user_entitlements enable row level security;
create policy "entitlements_read_own" on user_entitlements
  for select using (auth.uid() = user_id);
-- Escrita só via service role (webhook/função), nunca pelo cliente.
```

**Escrita de conteúdo (quotes/categories/authors):** apenas via painel admin com **service role** no servidor, nunca com a chave anon do cliente.

### 5.4 Modo visitante (sem conta)
- Favoritos e preferências de visitante guardam-se **localmente** (AsyncStorage) com a mesma forma dos registos da BD.
- Ao criar conta/login, fazer **merge** do local para a BD (migração única, idempotente).

---

<a id="6"></a>
## 6. Navegação e mapa de ecrãs

**Tab bar (5 áreas):** Início · Explorar · Favoritos · Criar · Perfil.

```
Root
├─ /onboarding/*           (só no 1.º arranque; condicionado por onboarding_done)
├─ (tabs)
│  ├─ home
│  ├─ explore
│  ├─ favorites
│  ├─ create
│  └─ profile
├─ /quote/[id]             (detalhe, push)
├─ /category/[slug]        (lista por categoria, push)
├─ /paywall                (modal; apresentado em gatilhos Premium — §9.3)
└─ /settings/*             (notificações, idioma, tema, conta, legal)
```

**Regras de navegação:**
- O paywall é sempre **modal** e fechável (botão ✕), exceto onde a loja exige (nunca bloquear a app).
- Deep links: `app://quote/{id}` e `app://category/{slug}` (para notificações e widgets abrirem o conteúdo certo).
- Botão físico "voltar" (Android) tratado em todos os modais.

---

<a id="7"></a>
## 7. Especificação ecrã a ecrã

Formato por ecrã: **Objetivo · Componentes · Dados · Estados · Ações · Regras Premium**. Todos implementam os cinco estados (§4.1).

### 7.1 Início (Home)
- **Objetivo:** apresentar a frase do dia e levar à descoberta.
- **Componentes:** `Screen` > cabeçalho (saudação + data) · `QuoteCard` (destaque, tipografia `display`) · barra de ações (`IconButton` favorito, partilhar, "outra frase") · secção "Categorias" (chips horizontais) · secção "Para ti" (sugestões por interesses).
- **Dados:** frase do dia (determinística por data+utilizador — ver regra), categorias top, sugestões.
- **Regra "frase do dia":** função que escolhe de forma **estável por dia** (seed = data local + id do utilizador/visitante) entre frases publicadas elegíveis (respeitando `is_premium` e idioma). Igual durante todo o dia; muda à meia-noite local.
- **Ações:** guardar favorito (otimista), partilhar (abre partilha nativa), "outra frase" (navega por frases sem perder a do dia), tocar numa categoria → `/category/[slug]`.
- **Premium:** "outra frase" ilimitada só Premium? **Não** — é grátis. Ver tabela de limites §9.1.
- **Estados:** loading = skeleton do card; error = `ErrorState` com retry; offline = última frase em cache.

### 7.2 Explorar
- **Objetivo:** pesquisar e navegar o banco de frases.
- **Componentes:** barra de pesquisa · filtros por categoria (chips) · separadores "Recentes"/"Populares" · lista virtualizada (`FlashList`/`FlatList`) de `QuoteCard` compactos.
- **Dados:** paginação (cursor/offset) via TanStack Query (`useInfiniteQuery`).
- **Regras Premium:** pesquisa **básica** no gratuito (por texto simples), **avançada** (filtros combinados, por autor, por idioma) no Premium → gatilho de paywall ao usar filtro avançado. Categorias `is_premium` mostram cadeado e abrem paywall.
- **Estados:** empty de pesquisa = "Sem resultados para '…'"; loading = lista de skeletons; paginação com indicador no fim.

### 7.3 Favoritos
- **Objetivo:** coleção pessoal.
- **Componentes:** lista de `QuoteCard` · ação remover (swipe ou botão) · partilhar · ordenar (recentes/alfabética).
- **Dados:** `user_favorites` (BD se autenticado; local se visitante).
- **Ações:** remover (com undo via Toast), abrir detalhe, partilhar.
- **Estados:** empty = `EmptyState` "Ainda não guardaste frases" + botão "Explorar".

### 7.4 Criar (editor de imagem)
- **Objetivo:** transformar uma frase em imagem partilhável.
- **Componentes:** área de pré-visualização (canvas) · seletor de fundo (cores sólidas no gratuito; fotos no Premium) · tipografia (família/tamanho/alinhamento) · cor do texto · toggle mostrar autor · botão "Exportar" / "Partilhar".
- **Técnica:** compor a vista e capturar com `react-native-view-shot`; guardar com `expo-media-library`; partilhar com `expo-sharing`.
- **Regras Premium:** fotos de fundo, tipos de letra extra e remoção de marca d'água só Premium. Gratuito: 3 fundos sólidos + 2 tipos de letra, exporta com pequena marca d'água (removível no Premium).
- **Estados:** sem frase selecionada = estado inicial com frase sugerida; erro de exportação = Toast + retry; pedir permissão de guardar/partilhar com fallback explicado se negada.

### 7.5 Perfil e definições
- **Objetivo:** conta, preferências, subscrição, legal.
- **Componentes:** cartão de estado (Visitante / Conta / Premium) · entradas para: Notificações, Idioma, Tema, Gerir subscrição, Restaurar compras, Termos, Privacidade, Eliminar conta, Sobre/versão.
- **Ações:** login/criar conta (opcional), logout, abrir gestão de subscrição da loja, restaurar compras (RevenueCat), eliminar conta e dados (§15.3).
- **Premium:** se Premium ativo, mostrar plano e data de renovação/validade (de RevenueCat). CTA "Tornar-se Premium" se gratuito.

### 7.6 Detalhe de frase `/quote/[id]`
- Frase grande (`display`), autor/fonte, ações (favorito, partilhar, criar imagem, copiar), frases relacionadas (mesma categoria).

### 7.7 Paywall `/paywall`
Ver §9.3 (especificado em detalhe por ser crítico para a conversão).

---

<a id="8"></a>
## 8. Onboarding

**Princípio:** rápido, saltável nos passos opcionais, sem exigir conta. Guarda tudo em `user_preferences` (ou local, se visitante). `onboarding_done = true` no fim.

**Sequência (5 ecrãs):**
1. **Bem-vindo** — valor em 1 frase + ilustração. Botão "Começar".
2. **Objetivos** — seleção múltipla de temas (disciplina, sucesso, autoconfiança, treino, felicidade, desenvolvimento…). Mínimo 1. Alimenta `interests`.
3. **Personalização** — nome (opcional), idioma, tema (claro/escuro/sistema).
4. **Notificações** — quantas por dia (0–4) e horários sugeridos; pedir permissão de notificações **com contexto** antes do prompt do sistema (pré-permissão). Se negar, continuar na mesma.
5. **Primeira frase** — mostra uma frase personalizada pelos interesses; ensina a guardar/partilhar com um toque. Botão "Entrar na app".

**Regras:**
- Barra de progresso (passo N de 5) e botão "Saltar" nos passos 3–4.
- Premium **não** é apresentado no onboarding (apresentado depois, em gatilho natural — §9.3).
- Nenhum ecrã do onboarding fica "meio feito": cada um tem layout final, não placeholder.

---

<a id="9"></a>
## 9. Premium, RevenueCat e entitlements

### 9.1 Matriz Gratuito vs Premium (fonte única de verdade dos limites)
Definir em `src/constants/limits.ts`. Os limites abaixo são a decisão para o MVP (ajustáveis num só sítio):

| Funcionalidade | Gratuito | Premium |
|---|---|---|
| Ver frases | Ilimitado (biblioteca base) | Ilimitado (tudo) |
| Categorias | Subconjunto (as não-`is_premium`) | Todas |
| Favoritos | Ilimitado | Ilimitado |
| Partilhar frase (texto) | Sim | Sim |
| Pesquisa | Básica (texto) | Avançada (filtros/autor/idioma) |
| Notificações | Até **2/dia** | Ilimitadas |
| Temas visuais (app) | Claro/Escuro | + variações extra |
| Fundos de imagem | 3 cores sólidas | Fotos + cores |
| Tipos de letra (editor) | 2 | Todos |
| Marca d'água na imagem | Sim | Não |
| Widgets | 1 estilo básico | Estilos personalizados |
| Publicidade | Sim | Não |
| Conteúdo exclusivo/destaques | Não | Sim |

> Estes limites são a nossa proposta de implementação, não cópia da app de referência.

### 9.2 Produtos e entitlement
| Identificador | Tipo | Duração | Preço (PT, inicial) |
|---|---|---|---|
| `premium_monthly` | Subscrição | 1 mês | 3,99 € |
| `premium_yearly` | Subscrição | 1 ano | 24,99 € |
| `premium_lifetime` | Compra única (**non-consumable**) | Sem expiração | 49,99 € |

- `monthly` e `yearly` no **mesmo grupo de subscrição** (permite upgrade/downgrade sem dupla subscrição).
- `lifetime` é **non-consumable** (não subscrição) e concede o **mesmo** entitlement.
- RevenueCat: **um entitlement** chamado `premium`; os três produtos concedem-no.
- Preços são configurados nas lojas; a app **lê** sempre o preço localizado de RevenueCat (nunca hardcode do preço no botão).

### 9.3 Paywall (ecrã crítico — especificação completa)
**Quando aparece:** ao tocar numa funcionalidade Premium (categoria com cadeado, filtro avançado, foto de fundo, 3.ª notificação diária, remover marca d'água) ou via botão "Premium" no Perfil.

**Elementos obrigatórios (todos presentes):**
- Título claro (ex.: "Desbloqueia tudo").
- Lista de benefícios concretos (ícone + texto), 4–6 itens.
- Três opções: **Mensal**, **Anual** (destaque "Mais popular" + poupança % face ao mensal), **Vitalício**.
- Preço **localizado de RevenueCat** + periodicidade explícita. Para o anual: mostrar **"24,99 €/ano"** e, como apoio, "≈ 2,08 €/mês" — nunca só o valor mensal.
- Se houver teste grátis (3 dias no anual — §9.4): data da 1.ª cobrança bem visível.
- Botão de compra primário (texto muda consoante opção selecionada).
- Botão **"Restaurar compras"**.
- Ligações para **Termos** e **Política de Privacidade**.
- Aviso de **renovação automática** (quando aplicável).
- Botão ✕ para fechar sem comprar.

**Estados:** a comprar (botão em loading, resto bloqueado); compra cancelada (volta ao paywall, sem erro agressivo); compra falhada (mensagem clara + retry); sucesso (fecha paywall, mostra confirmação, desbloqueia na hora).

### 9.4 Teste grátis
- 3 dias grátis **apenas no plano anual** (introductory offer configurado na loja + RevenueCat).
- Após o 3.º dia, cobrança automática do anual. Cancelável durante o período. Aviso explícito da data.

### 9.5 Fluxo de compra e estados (comportamento esperado)
| Situação | Comportamento da app |
|---|---|
| Compra aprovada | Desbloquear Premium imediatamente (via `customerInfo` do RevenueCat) |
| Cancelada no pagamento | Manter gratuito, sem erro alarmante |
| Subscrição cancelada | Manter Premium até ao fim do período pago |
| Renovação aprovada | Manter Premium |
| Pagamento falhado | Ler estado da loja; mostrar aviso suave; respeitar período de tolerância |
| Subscrição expirada | Retirar Premium |
| Reembolso | Atualizar conforme estado |
| Vitalício restaurado | Desbloquear Premium |
| Restauro de subscrição | Recuperar se ainda ativa |

**Arquitetura de confiança:**
1. **Cliente:** `react-native-purchases` → `getCustomerInfo()` → `entitlements.active['premium']` decide a UI em tempo real.
2. **Servidor (recomendado):** **webhook RevenueCat → Edge Function Supabase** escreve em `user_entitlements` com service role. Esta é a fonte de verdade para qualquer verificação sensível. A app lê este espelho em RLS (`entitlements_read_own`).
3. **Gate central:** um único hook `usePremium()` devolve `{ isPremium, isLoading, plan, expiresAt }`. **Todo** o gating de funcionalidades passa por aqui — nunca verificações ad-hoc espalhadas.

### 9.6 Requisito técnico
- RevenueCat, AdMob e compras **exigem development build** (EAS) — **não** funcionam em Expo Go (§14.1).
- "Restaurar compras" obrigatório e testado (troca de dispositivo/reinstalação).

---

<a id="10"></a>
## 10. Notificações e lembretes

**Motor:** `expo-notifications`, **notificações locais agendadas** (não precisa de servidor push para o MVP).

**Configuração do utilizador:** quantidade/dia, horários, dias da semana, categoria preferida (ou aleatória). Guardar em `user_reminders`.

**Regras:**
- Agendar/reagendar localmente sempre que o utilizador muda definições. Cancelar as antigas antes de recriar (evitar duplicados).
- Respeitar **fuso horário local** (`time_local`); usar triggers de calendário por dia-da-semana + hora.
- Pré-permissão com contexto antes do prompt do sistema. Se negada, UI explica e oferece abrir Definições do sistema.
- Limite do tier gratuito: **2/dia** (§9.1). Tentar exceder → paywall.
- Deep link: tocar na notificação abre a frase (`app://quote/{id}`).
- Nunca spam: desativar tudo num toque; frequência totalmente controlável.

**Conteúdo da notificação:** a frase (ou parte) + nome da app. Pré-selecionar a frase no momento do agendamento ou escolher no disparo (se usar `data` com categoria).

**Extras (fase posterior):** resumo semanal de favoritos, sequência de dias (streak), objetivo diário.

---

<a id="11"></a>
## 11. Widgets

> **Aviso:** widgets exigem **código nativo** (não são JS puro). iOS via WidgetKit; Android via AppWidgetProvider. Com Expo, usar um config plugin / targets nativos (ex.: `@bacons/expo-apple-targets` para iOS, módulo nativo para Android). É **Fase 6** (alta complexidade) — não bloquear o MVP.

**Objetivo:** mostrar uma frase no ecrã inicial (e bloqueado, onde suportado).

**Requisitos:**
- Partilha de dados app↔widget: **App Group** (iOS) / `SharedPreferences` ou ficheiro (Android). A app grava a "frase atual do widget"; o widget lê.
- Atualização conforme o orçamento do SO (timelines no iOS; `updatePeriodMillis`/WorkManager no Android). Não prometer "tempo real".
- Personalização: fundo/cor/estilo (básico no gratuito, personalizado no Premium).
- Tocar no widget abre a app na frase (deep link).

**DoD do widget:** aparece na galeria de widgets, mostra uma frase real, atualiza pelo menos 1×/dia e não quebra se a app nunca abriu (ter um estado inicial).

---

<a id="12"></a>
## 12. Plano de desenvolvimento por fases

Cada fase entrega algo **funcional e testável**. Não começar a seguinte sem o DoD da atual (§13).

| Fase | Entregável | Inclui | Prioridade |
|---|---|---|---|
| **0** | Fundações | Projeto Expo + Router + TS estrito + ESLint/Prettier + tema/tokens + componentes `ui` (§4.7) + Supabase ligado + i18n base | Essencial |
| **1** | Núcleo de conteúdo | Home (frase do dia) · Explorar · Detalhe · Favoritos (visitante, local) · Categorias · seed de frases | Essencial |
| **2** | Dados + Admin | Migrações finais + RLS (§5) · painel admin web (CRUD frases/categorias/autores, service role) · conteúdo dinâmico | Essencial |
| **3** | Onboarding + Notificações | Fluxo §8 · lembretes locais §10 · preferências na BD · auth opcional + merge visitante→conta | Essencial |
| **4** | Premium | RevenueCat · 3 produtos · entitlement `premium` · paywall §9.3 · `usePremium()` · restauro · webhook→Supabase | Essencial |
| **5** | Criação + Pesquisa avançada | Editor de imagem §7.4 · pesquisa/filtros avançados · AdMob no gratuito | Alta |
| **6** | Widgets + fundos foto | Widgets iOS/Android §11 · fotos de fundo (Storage) | Alta |
| **7** | Extras | Livros/afiliados · campanhas sazonais · streak/resumos | Média |
| **8** | Analytics + otimização | Eventos (ver §12.1) · otimização de paywall · A/B simples | Alta |
| **9** | Futuro | Apple Watch · mais idiomas | Futura |

### 12.1 Analytics (eventos mínimos a instrumentar na Fase 8, sem PII)
`app_open`, `onboarding_complete`, `quote_favorited`, `quote_shared`, `image_created`, `paywall_viewed` (com origem), `purchase_started`, `purchase_completed` (produto), `purchase_restored`, `notification_opened`. Respeitar consentimento (§15).

---

<a id="13"></a>
## 13. Definição de Pronto (DoD) e checklist de qualidade

### 13.1 DoD por ecrã
- [ ] Implementa os **5 estados** (§4.1).
- [ ] Usa **só** tokens e primitivos `ui` (nenhum hex/tamanho solto).
- [ ] Funciona em **claro e escuro**.
- [ ] Textos vêm de i18n (pt e en).
- [ ] Acessibilidade (labels, alvos 44pt) (§4.8).
- [ ] Sem `console.log`; erros via logger + UI.

### 13.2 DoD por fase
- [ ] `npm run typecheck` sem erros.
- [ ] `npm run lint` sem erros.
- [ ] `expo-doctor` sem problemas.
- [ ] App arranca em iOS e Android (dev build quando aplicável) sem crash.
- [ ] Fluxos novos testados manualmente **e** com teste automatizado dos críticos.
- [ ] README atualizado com como correr a fase.

### 13.3 Testes obrigatórios (mínimo)
- Lógica "frase do dia" é **determinística** por dia (teste unitário).
- `usePremium()` devolve o estado certo para cada produto/estado de entitlement (mock RevenueCat).
- Merge visitante→conta não duplica favoritos (idempotente).
- Agendamento de notificações não cria duplicados ao reagendar.
- Gating: funcionalidade Premium mostra paywall quando `isPremium=false`.

### 13.4 Checklist anti-slop (revisão de design, por ecrã)
- [ ] Uma só ação primária visível.
- [ ] Espaçamentos todos na grelha de 4.
- [ ] Mesma família tipográfica/escala em toda a app.
- [ ] Sem emojis como ícones; conjunto de ícones único.
- [ ] Sem gradiente decorativo não aprovado; sombras só onde fazem sentido.
- [ ] Estados empty/error desenhados, não genéricos.

### 13.5 Checklist de lançamento (lojas)
- [ ] Ícones e splash em todas as resoluções.
- [ ] Textos legais (Termos, Privacidade) acessíveis na app e nas fichas das lojas.
- [ ] Produtos IAP aprovados em App Store Connect e Play Console.
- [ ] "Restaurar compras" testado em dispositivo novo.
- [ ] Permissões justificadas (notificações, fotos) com descrições corretas no `Info.plist`/manifesto.
- [ ] Conformidade de subscrições (renovação automática, preços, impostos) visível antes da compra (§15).

---

<a id="14"></a>
## 14. Armadilhas técnicas conhecidas (ler antes de implementar)

### 14.1 Expo Go não chega
RevenueCat, AdMob e widgets têm código nativo. Usar **EAS development build** desde a Fase 4. Documentar o comando de build no README.

### 14.2 Entitlement nunca vem do cliente "à confiança"
A UI pode reagir ao SDK, mas qualquer decisão sensível usa o espelho `user_entitlements` escrito por **webhook** (§9.5). O admin não concede Premium a editar um campo.

### 14.3 Fuso horário nas notificações
Guardar hora **local**; agendar com triggers de calendário. Testar mudança de fuso/horário de verão. Reagendar ao reabrir a app após muito tempo.

### 14.4 "Frase do dia" tem de ser estável
Determinística por (data local + id). Não aleatória a cada render. Cache do resultado do dia.

### 14.5 Vitalício é non-consumable
Não configurar como subscrição. Na App Store distingue-se; mapear ambos para o entitlement `premium` no RevenueCat.

### 14.6 RLS por omissão bloqueia tudo
Ao ativar RLS, sem política = sem acesso. Garantir políticas de leitura pública para conteúdo publicado e de escrita só service role.

### 14.7 Segredos
`anon key` do Supabase pode ir no cliente; **service role key nunca**. RevenueCat: usar as **public SDK keys** no cliente; a secret key só no servidor/webhook. `.env` fora do controlo de versões.

### 14.8 Permissões negadas
Notificações/fotos podem ser negadas. Ter sempre caminho alternativo e explicação (abrir Definições), nunca um ecrã morto.

### 14.9 Listas grandes
Usar lista virtualizada (FlashList) para a biblioteca; paginação por cursor. Nunca carregar milhares de frases de uma vez.

---

<a id="15"></a>
## 15. Segurança, privacidade e conformidade (RGPD)

- **Autenticação** via Supabase Auth; tokens em `expo-secure-store`.
- **RLS** em todas as tabelas (§5.3); validação de pagamentos no servidor (§9.5).
- **Comunicação** só HTTPS.
- **Política de Privacidade** e **Termos** acessíveis na app e nas lojas, antes da compra.
- **Preços, periodicidade, renovação automática e impostos** apresentados claramente antes de comprar (requisito de consumidor UE).
- **Eliminar conta e dados** (§7.5): apaga `user_*` em cascata; confirmar em dois passos; é irreversível — avisar.
- **Consentimento** para publicidade/rastreio: no iOS, **ATT** (App Tracking Transparency) antes de anúncios personalizados; banner de consentimento quando aplicável. AdMob respeita o consentimento.
- **Sem PII em analytics** nem em URLs.

### 15.4 i18n
- Idiomas MVP: **pt** e **en**. Toda a string de UI em `src/i18n/locales/*`. Nada de texto fixo no código.
- Formatação de datas/números conforme locale.

---

<a id="16"></a>
## 16. Glossário e convenções de código

- **Entitlement:** direito "premium" concedido por qualquer um dos 3 produtos.
- **Visitante:** utilizador sem conta; dados locais.
- **Gate:** verificação de acesso Premium, sempre via `usePremium()`.
- **Nomenclatura:** componentes `PascalCase`; hooks `useCamelCase`; ficheiros de rota conforme Expo Router; constantes `UPPER_SNAKE`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`…).
- **Branches:** `feat/<fase>-<tema>`.
- **Nenhum TODO entregue como final.** Um TODO = trabalho por fazer, não "pronto".

---

## Anexo A — Comandos de arranque (Fase 0)

```bash
# 1) Criar app Expo com TypeScript
npx create-expo-app@latest dailyflow --template

# 2) Dependências base (confirmar versões estáveis atuais)
npx expo install expo-router expo-secure-store expo-notifications \
  expo-media-library expo-sharing react-native-view-shot
npm i @tanstack/react-query zustand @supabase/supabase-js \
  i18next react-i18next react-hook-form zod lucide-react-native

# 3) Qualidade
npm i -D typescript eslint prettier @testing-library/react-native jest \
  eslint-config-expo

# 4) Verificações
npx expo-doctor
npm run typecheck && npm run lint
```

> Fases 4+ (RevenueCat/AdMob/widgets) exigem development build:
```bash
npm i react-native-purchases react-native-google-mobile-ads
eas build --profile development --platform ios   # e android
```

---

## Anexo B — O que é facto vs. proposta

| Tema | Estatuto |
|---|---|
| Funcionalidades (frases, categorias, favoritos, notificações, widgets, Premium mensal/anual/vitalício) | Conceitos da categoria — reproduzíveis |
| Preços 3,99 / 24,99 / 49,99 € | **Proposta** inicial, não cópia dos preços originais |
| RevenueCat, Supabase, painel admin próprio | **Recomendação técnica** (não confirmado na app de referência) |
| Nome, logótipo, textos, banco de frases da referência | **Não usar** — criar próprios |

---

*Fim da especificação. Cada decisão aqui existe para o Claude Code implementar sem adivinhar. Em caso de ambiguidade não coberta, parar e perguntar antes de improvisar.*
