# Deploy

O app (`apps/web`) roda na Vercel, mas **builda no GitHub Actions**: a integração Git da Vercel está desligada (`apps/web/vercel.json` → `git.deploymentEnabled: false`).

- **Produção**: push na `main` → `main.yml` → `deploy-production` (`vercel build` no runner + `vercel deploy --prebuilt`, workflow `vercel-deploy.yml` do toolkit). Só roda com a `main` provada por um PR verde (`provenance`) ou com as checks verdes.
- **Preview**: só em PR com a label `preview` (`preview.yml`); cada push depois disso redeploya, tirar a label para. Dependabot e forks nunca.
- **Deploy manual**: Actions → Main → _Run workflow_.

## Variáveis

O build pré-renderiza páginas lendo a Data API do Supabase. Build e runtime usam as mesmas duas variáveis da Vercel (Production e Preview), que **não são segredo** e o `vercel build` no runner já recebe:

- `NEXT_PUBLIC_SUPABASE_URL`: URL do projeto Supabase do Gabar;
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: a publishable key (papel `anon`). O `anon` só lê as colunas que o schema `web` concede e só escreve pela `web.subscribe_waitlist`.

E uma variável **Sensitive**, só de runtime (o build não precisa dela):

- `TURNSTILE_SECRET` precisa existir em Production: sem ela `POST /api/waitlist` responde 503 e não grava (fail closed); só dev local e E2E pulam o Turnstile.
- `SUPABASE_SECRET_KEY`: a secret key do projeto. Usada só por `POST /api/waitlist` (`src/lib/service-db.ts`, importável apenas de `src/app/api/**`), depois de verificar o token do Turnstile, para chamar `web.subscribe_waitlist`, que o `anon` não alcança. A resposta é sempre sucesso, sem revelar se o e-mail já estava na lista.

Não há credencial de banco nem secret de build nos environments do GitHub.
