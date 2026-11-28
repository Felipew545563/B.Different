-- Migração inicial (ESPECIFICACAO §5.2 e §5.3).
-- Aplicar no projeto Supabase: supabase db push  (ou colar no SQL Editor).

-- =========================================================
-- TABELAS
-- =========================================================

create table if not exists authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text,
  created_at timestamptz default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort_order int default 0,
  is_premium boolean default false,
  created_at timestamptz default now()
);

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  author_id uuid references authors(id) on delete set null,
  category_id uuid references categories(id) on delete set null,
  language text not null default 'pt',
  source_url text,
  source_reference text,
  is_premium boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists quotes_category_idx on quotes (category_id) where is_published;
create index if not exists quotes_language_idx on quotes (language) where is_published;
create index if not exists quotes_featured_idx on quotes (is_featured) where is_published;

create table if not exists quote_translations (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid references quotes(id) on delete cascade,
  language text not null,
  text text not null,
  unique (quote_id, language)
);

create table if not exists user_favorites (
  user_id uuid references auth.users(id) on delete cascade,
  quote_id uuid references quotes(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, quote_id)
);

create table if not exists user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text default 'pt',
  theme text default 'system',
  interests text[] default '{}',
  onboarding_done boolean default false,
  updated_at timestamptz default now()
);

create table if not exists user_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  time_local time not null,
  days_of_week int[] not null,
  category_slug text,
  enabled boolean default true,
  created_at timestamptz default now()
);

-- Espelho de entitlements: fonte de verdade = RevenueCat (webhook). Nunca editável pela app.
create table if not exists user_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_premium boolean not null default false,
  product_id text,
  expires_at timestamptz,
  updated_at timestamptz default now()
);

-- =========================================================
-- ROW LEVEL SECURITY (§5.3) — sem política = sem acesso.
-- =========================================================

alter table quotes enable row level security;
create policy "quotes_read_published" on quotes
  for select using (is_published = true);

alter table categories enable row level security;
create policy "categories_read" on categories for select using (true);

alter table authors enable row level security;
create policy "authors_read" on authors for select using (true);

alter table quote_translations enable row level security;
create policy "translations_read" on quote_translations for select using (true);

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
-- Escrita de user_entitlements só via service_role (webhook RevenueCat → Edge Function).
-- Escrita de quotes/categories/authors só via painel admin com service_role.
