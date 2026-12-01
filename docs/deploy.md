# Deploy

O app (`apps/web`) roda na Vercel, mas **builda no GitHub Actions**: a integração Git da Vercel está desligada (`apps/web/vercel.json` → `git.deploymentEnabled: false`).

- **Produção**: push na `main` → `main.yml` → `deploy-production` (`vercel build` no runner + `vercel deploy --prebuilt`, workflow `vercel-deploy.yml` do toolkit). Só roda com a `main` provada por um PR verde (`provenance`) ou com as checks verdes.
- **Preview**: só em PR com a label `preview` (`preview.yml`); cada push depois disso redeploya, tirar a label para. Dependabot e forks nunca.
- **Deploy manual**: Actions → Main → _Run workflow_.

## Credencial de build

O build pré-renderiza páginas lendo o banco, e a Vercel não entrega variáveis _Sensitive_ fora dela. Por isso o build no runner lê `GABAR_DATABASE_URL` de um secret dos environments `production` e `preview` do GitHub, injetado só no passo de build (`build-secrets`). O runtime continua com a variável da Vercel.

O secret guarda uma **credencial própria de build, só leitura**, nunca a de runtime: um vazamento no CI não dá escrita, e a rotação não mexe no app no ar. Ela é provisionada pelo dono do banco. Sem o secret, o deploy falha dizendo qual falta.
