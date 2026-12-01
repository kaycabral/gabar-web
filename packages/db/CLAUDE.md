# packages/db — dados do Gabar (@gabar/db)

## Escopo

Queries usadas pelas páginas, pela Data API do Supabase (supabase-js) no schema `web`. Cada query recebe o `GabarClient`; quem cria o cliente é o app (`apps/web/src/lib/db.ts`).

## Regras

- O front **só lê** concursos publicados; quem escreve é o pipeline, fora deste repositório. O site não escreve nada.
- Schema e migrations têm dono no pipeline. `src/database.types.ts` é gerado lá (`supabase gen types --schema web`) e chega por PR automático — **não editar à mão**.
- Só a publishable key (papel `anon`): nada de secret key, senha de banco ou `pg` no site (a secret key local só aparece no seed e nos testes de integração). O `anon` lê só as colunas concedidas no `web`; agregados que a Data API não faz (`GROUP BY`, `DISTINCT`) viram views no pipeline.
- A Data API devolve no máximo 1000 linhas por request: listas completas usam `selectAll`.
- Unitários (`*.test.ts`) usam um fake da Data API (`fetch` falso no cliente real). Integração (`*.db.test.ts`, `pnpm --filter @gabar/db test:integration`) roda contra a stack local do pipeline — ver README da raiz.

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
