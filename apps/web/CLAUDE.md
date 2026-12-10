# apps/web — Frontend (@gabar/web)

## Escopo

Modifique `apps/web/`; `packages/shared/` e `packages/db/` só quando o front precisar de tipo ou query nova.

## Aliases (cross-workspace)

`@gabar/<pkg>` (resolvido via pnpm workspaces). Ex.: `import type { Exam } from '@gabar/shared'`.

## Design system (`@cbrl/design`)

`@cbrl/design` é a base: primitivos (`Button`, `Dialog`, `Select`, `Sheet`, `Tabs`…) vêm de lá, nunca de cópia local. A identidade do Gabar é extensão, não fork:

- **Tokens** vêm do DS (superfícies, acento interativo, escala `text-ui`/`text-body`/`text-title`/`text-display`/`text-hero`, fonte do sistema). O Gabar só redefine `--brand` (âmbar) em `src/app/globals.css` e soma a escala editorial da landing (`text-display-xl`, `text-display-lg`, `text-h1`…`text-meta`).
- **Casca pública**: `SiteHeader`/`SiteBrand`/`ThemeToggle` em `app/_components/Nav.tsx`, conteúdo em `SITE_CONTAINER`; títulos com `Typography`; estados vazios/erro com `EmptyState`; status com `Badge tone` (`StatusBadge`).
- **Variações de marca** compondo o primitivo no app (ex.: `StatusBadge`), nunca sobrescrevendo classes dele.
- **Componentes só do Gabar** (`components/ui/accordion.tsx`, `slider.tsx`) usam o pacote unificado `radix-ui` e o `cn` de `@/lib/utils` — que estende o tailwind-merge com a escala tipográfica.

Componente genérico que faltar no pacote nasce no `@cbrl/design`, não aqui.

## Logging

Código de produção loga via `@cbrl/log` (estruturado, com redação de PII); `no-console` é erro em `src/` (testes fora).
