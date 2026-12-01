# apps/web

Aplicação Next.js que serve a interface pública do Gabar — listagem, busca, filtros e detalhe de concursos públicos.

## Stack

- **Next.js 16** (App Router, cache components, partial prerendering)
- **React 19** + TypeScript
- **Tailwind CSS 4** + `@cbrl/design` (Radix via `radix-ui`)
- **Supabase Data API** via `@gabar/db` (supabase-js, schema `web`) — só leitura de concursos publicados
- **Vitest** (unitários) + **Playwright** (E2E)

## Estrutura

```
src/
├── app/
│   ├── (index)/              # Landing
│   ├── concursos/            # Listagem, detalhe e documento
│   ├── privacidade/, termos/ # Páginas legais
│   ├── api/health/           # /api/health → { status, commit, database }
│   ├── api/csp-report/       # Recebe relatórios de violação de CSP
│   ├── api/waitlist/         # POST: Turnstile → web.subscribe_waitlist (service role)
├── components/
└── lib/
    ├── db.ts                 # Cliente da Data API (server-only, anon)
    ├── exams-api.ts          # Consultas de concursos
    ├── filters.ts, exam-stats.ts, date.ts, salary.ts, turnstile.ts
```

## Rotas

| Rota                                         | Tipo              | Descrição              |
| -------------------------------------------- | ----------------- | ---------------------- |
| `/`                                          | Static + cache    | Landing                |
| `/concursos`                                 | Partial Prerender | Listagem c/ filtros    |
| `/concursos/[slug]`                          | Partial Prerender | Detalhe                |
| `/concursos/[slug]/documento/[documentSlug]` | PPR               | Texto do documento     |
| `/concursos/categorias`                      | Static + cache    | Stats por banca/região |
| `/api/health`                                | Dynamic route     | Smoke gate             |
| `/api/csp-report`                            | Dynamic route     | Relatórios de CSP      |

## Configuração

`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` apontam pro projeto Supabase do Gabar (só a publishable key: o `anon` lê só o que o schema `web` concede). `SUPABASE_SECRET_KEY` (server-only) serve só a `POST /api/waitlist`, depois do Turnstile. Em dev, a stack local do pipeline (ver README da raiz); `pnpm --filter @gabar/web db:seed` popula dados de exemplo nela.

## Comandos

```bash
pnpm run dev          # Dev em http://localhost:3004
pnpm run build        # Build de produção
pnpm run test         # Vitest
pnpm run test:e2e     # Playwright
pnpm run test:smoke   # Smoke contra uma URL publicada
```

## Deploy

Vercel (Root Directory `apps/web`): preview a cada PR e produção no merge em `main`.
