# DailyFlow — Painel administrativo

Painel web (Next.js App Router) para gerir **frases, categorias e autores** (ESPECIFICACAO §10).
Projeto independente da app mobile, mas sobre a **mesma** base de dados Supabase.

## Arranque
```bash
cd admin
npm install
cp .env.example .env   # preencher (ver abaixo)
npm run dev            # http://localhost:3000
```

## Variáveis (`admin/.env`) — SÓ servidor
| Variável | Para quê |
|---|---|
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave service_role (acesso total — **privada**) |
| `ADMIN_PASSWORD` | Password de entrada no painel |
| `ADMIN_SESSION_SECRET` | String aleatória longa para o cookie de sessão |

> Nenhuma destas tem prefixo `NEXT_PUBLIC_`, por isso **nunca** chega ao browser.

## O que faz
- **Frases:** criar, publicar/despublicar, destacar, marcar Premium, eliminar.
- **Categorias:** criar, marcar Premium, eliminar (as frases ficam sem categoria, não são apagadas).
- **Autores:** criar e eliminar.
- Conteúdo dinâmico: ao publicar uma frase, a app mobile passa a vê-la **sem nova versão na loja** (§9).

## Regras de segurança (ESPECIFICACAO §10, §14.2)
- O `service_role` ignora RLS; toda a autorização depende do gate de password deste painel.
  Antes de expor publicamente: autenticação forte (ex.: Supabase Auth com papel admin), HTTPS e rede restrita.
- **O painel NUNCA concede Premium.** Não há (nem deve haver) escrita em `user_entitlements`:
  o estado Premium vem só do RevenueCat/webhook (§9.5). Alterar um campo à mão não desbloqueia nada.

## Estrutura
```
admin/
├─ middleware.ts                 # Protege rotas (redireciona para /login)
├─ lib/supabaseAdmin.ts          # Cliente service_role (server-only)
├─ lib/auth.ts                   # Sessão por cookie httpOnly
├─ components/                   # NavLink, ConfigError
└─ app/
   ├─ login/                     # Página + ação de login
   └─ (dashboard)/
      ├─ layout.tsx              # Nav + logout
      ├─ quotes/                 # CRUD de frases (page + actions)
      ├─ categories/             # CRUD de categorias
      └─ authors/                # CRUD de autores
```
