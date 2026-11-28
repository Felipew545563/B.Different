# Supabase — base de dados

## Aplicar
1. Criar projeto em https://supabase.com e copiar `Project URL` e `anon key` para o `.env`.
2. Correr a migração: `supabase/migrations/0001_init.sql` (via `supabase db push` ou SQL Editor).
3. (Opcional) Correr `supabase/seed/seed.sql` para dados de exemplo.

## Regras de ouro (ESPECIFICACAO §5, §14.6, §14.7)
- RLS ativo em **todas** as tabelas. Sem política = sem acesso.
- A app usa apenas a **anon key**. A **service_role key** nunca entra no cliente.
- `user_entitlements` só é escrito pelo **webhook do RevenueCat** (Edge Function com service_role),
  nunca pela app nem pelo painel admin — alterar à mão **não** concede Premium (§9.5).

## Webhook RevenueCat → Supabase (Fase 4)
A Edge Function está em `supabase/functions/revenuecat-webhook/index.ts` e faz `upsert`
em `user_entitlements` com a service_role key (a app só lê este espelho).

```bash
# Deploy (sem verificação de JWT — a função valida o seu próprio header)
supabase functions deploy revenuecat-webhook --no-verify-jwt

# Secret do header de autorização que o RevenueCat vai enviar
supabase secrets set REVENUECAT_WEBHOOK_AUTH="uma-string-secreta-longa"
```

No RevenueCat → Project → Integrations → Webhooks:
- **URL:** `https://<project>.functions.supabase.co/revenuecat-webhook`
- **Authorization header:** igual a `REVENUECAT_WEBHOOK_AUTH`.

> Para o `app_user_id` do evento coincidir com o utilizador, a app chama
> `Purchases.logIn(<supabase user id>)` ao autenticar (ver `src/features/auth`).
