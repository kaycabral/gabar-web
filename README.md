# gabar-web

Front do [Gabar](https://gabar.com.br) — plataforma de concursos públicos: listagem, busca, filtros e detalhe dos concursos e seus documentos.

## Estrutura

| Caminho           | O que é                                                 |
| ----------------- | ------------------------------------------------------- |
| `apps/web`        | App Next.js (deploy na Vercel)                          |
| `packages/db`     | Queries pela Data API do Supabase (schema `web`)        |
| `packages/shared` | Tipos e utilitários do domínio (concurso, região, slug) |

Os dados são publicados por um pipeline privado; este repositório só lê concursos já publicados.

## Começando

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.development.local   # e preencher
pnpm --filter @gabar/web db:seed    # dados de exemplo na stack local
pnpm --filter @gabar/web dev        # http://localhost:3004
```

Os dados vêm da stack local do Supabase do pipeline (`supabase start` no repositório privado do pipeline, que tem o schema `web`). `supabase status -o env` lá dá os valores de `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY` (a local; no app ela só serve à lista de espera, e também é usada pelo seed e pelos testes de integração).

## Gates

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @gabar/db test:integration   # queries contra a stack local (abaixo)
pnpm test:e2e                              # contra a stack local com o seed
```

### Testes de integração

`packages/db/src/queries.db.test.ts` roda as queries como `anon` pela Data API da stack local do pipeline: grava fixtures com a secret key local, lê pelo schema `web` e apaga o que criou. Recusa URL que não seja local.

```bash
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:56321
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY do supabase status>
export SUPABASE_SECRET_KEY=<SECRET_KEY do supabase status>
pnpm --filter @gabar/db test:integration
```

O CI deste repositório não tem acesso ao pipeline: ele builda contra uma Data API vazia (`packages/db/scripts/empty-data-api.ts`). Grants e RLS do `web` são provados por pgTAP no pipeline.

## Licença

Código-fonte disponível para leitura; todos os direitos reservados — ver [LICENSE](LICENSE).
