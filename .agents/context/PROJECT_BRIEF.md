# ObservaTur — Project Brief

This is the canonical source of truth for onboarding AI sessions on the ObservaTur project. `AGENTS.md` and `CLAUDE.md` at the hub root are renderings of this file. If they ever disagree with this document, this document wins.

## What this project is

ObservaTur is a **regional tourism observatory**, focused on monitoring and presenting tourism data for the Quarta Colônia region in Rio Grande do Sul, Brazil. It aggregates data from official government sources (IBGE, CADASTUR, CAGED) and presents indicators, tourist spots, and operator directories to the public, while allowing administrators to manage all content through an internal panel.

**Stack:**
- Backend: Laravel 12 (PHP 8.2+) + MySQL
- Frontend: React 18 + Inertia.js 2.x — pure JSX, no TypeScript — + Tailwind CSS 3.x
- Routing: Ziggy 2.x (for frontend route helpers)
- IDs: Hashids 13.x (all resource IDs exposed in URLs must be hashed — never raw numeric IDs)
- Maps: Leaflet + React-Leaflet (used for tourist spot and operator maps)
- Icons: Lucide React
- UI primitives: Headless UI
- Tests: Pest 4.x
- Build: Vite 7 + SSR (`vite build --ssr`)

**Roles (from the `users.role` column, default: `'user'`):**
- `admin` — full access to the admin panel; manages cities, spots, operators, publications, researchers; triggers external data syncs (IBGE, CADASTUR)
- `researcher` — elevated public user; can publish or access research-related features (approval flow managed by admin)
- `user` — default; public area access, profile management, can request researcher status

**External data sources:**
- **IBGE** — demographic and economic indicators (population, GDP, employment) per city, stored in `ibges`
- **CADASTUR** — official registry of tourism operators in Brazil, stored in `cadastur_empresas`, then fed into `operators`
- **CAGED** — formal employment movement data by CNAE sector, stored in `cageds`

## How governance is organized

Governance lives in `ob-docs/.agents/`, with three categories:

**`rules/`** — always-on behavioral standards. Five files:
- `git-workflow.md` — commits, branches, terminal, sanity checks
- `backend.md` — Laravel 12 conventions, controller discipline, FormRequest, Services, Hashids
- `database.md` — schema reference discipline, migrations, Eloquent relationships
- `frontend.md` — React 18 + Inertia 2 + Tailwind conventions, Leaflet patterns
- `security.md` — auth middleware, role enforcement, ID obfuscation, external data handling

**`skills/`** — on-demand procedures (each references rules; never restates them):
- `code-review` — rule-conformance review over a branch or feature scope
- `brutal-review` — deep adversarial bug hunt, same scope as code-review
- `plan-feature` — produce a reviewable implementation plan before writing code
- `debug-bug` — diagnose and fix one specific reported bug
- `test-code` — run tests, diagnose failures, write missing coverage
- `create-ui` — build or modernize React + Inertia screens
- `prepare-pr` — pre-PR gate + PR description + handoff format
- `document-feature` — decide what documentation a completed change needs
- `catch-up` — retrospective summary of what changed since a timestamp
- `sync-governance` — deploy hub content to the live project or port between hubs

**`context/`** — factual reference data (this file, plus `DICIONARIO_DADOS.md`):
- `PROJECT_BRIEF.md` — this document
- `DICIONARIO_DADOS.md` — real MySQL schema, column by column, derived from migrations

## Session-start checklist

1. Before any database work (query, migration, Eloquent relationship), read `context/DICIONARIO_DADOS.md` — never guess a column name.
2. Check `rules/` for the applicable constraint before writing code — don't guess conventions.
3. Match the task to a skill above. If nothing clearly fits, proceed directly without forcing a skill.
4. Commits require confirmation first — propose, wait for go-ahead, then commit.
5. All resource IDs in URLs must go through Hashids — this is non-negotiable.
6. All `/admin/*` routes must have `auth` and role middleware — if they don't yet, flag it.

## What this project is NOT

- Not a marketplace (no cart, no orders, no payments, no seller/buyer relationship)
- Not a multi-tenant SaaS
- Not a TypeScript project — JSX only
- Not currently using `sprint-notion` or `prototype-ui` skills — don't reference them
