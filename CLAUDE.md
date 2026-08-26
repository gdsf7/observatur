# ObservaTur — Start Here

Read this before doing anything else in a new session. It's the map — what this project is, how its governance is organized, and where to look for detail. If this file and a rule file in `ob-docs` ever disagree, the rule file wins for its own topic; this map should get corrected, not trusted over it.

## What this project is

ObservaTur is a **regional tourism observatory** for the Quarta Colônia region in Rio Grande do Sul, Brazil. It aggregates data from official government sources (IBGE, CADASTUR, CAGED), presents tourism indicators and maps to the public, and provides an admin panel for managing cities, tourist spots, tourism operators, and research publications.

**Stack:** Laravel 12 (PHP 8.2+) + MySQL on the backend. React 18 + Inertia.js 2.x — pure JSX, no TypeScript — + Tailwind CSS 3.x on the frontend. Routing via Ziggy. IDs via Hashids (all resource IDs in URLs must be encoded — never raw numeric). Maps via Leaflet + React-Leaflet. Icons via Lucide React + Headless UI. Tests via Pest 4.x.

**Roles (from `users.role` column):**
- `admin` — full admin panel access; manages all content; triggers external data syncs
- `researcher` — elevated user; approval flow managed by admin
- `user` — default; public access + profile

**External data sources:** IBGE (demographics/economy), CADASTUR (registered tourism operators), CAGED (formal employment by sector).

**File storage:** migrating from `public/assets` → Laravel Storage (`storage/app/public`). Every new upload feature **must** use `Storage::disk('public')`, never `public/assets` directly. See `rules/storage.md`.

## How governance is organized

Source of truth for rules, skills, and reference data is the `ob-docs` governance hub, under `.agents/`:

- **`rules/`** — always-on behavioral standards: `git-workflow.md`, `backend.md`, `database.md`, `frontend.md`, `security.md`, `storage.md`
- **`skills/`** — on-demand procedures: `code-review`, `brutal-review`, `pentest`, `plan-feature`, `debug-bug`, `test-code`, `create-ui`, `prepare-pr`, `document-feature`, `catch-up`, `sync-governance` (plus `sprint-notion` and `prototype-ui`, both unconfigured stubs — do not use yet)
- **`context/`** — reference data: `PROJECT_BRIEF.md` (canonical onboarding), `DICIONARIO_DADOS.md` (real MySQL schema)

## Session-start checklist

1. Before any database work, read `context/DICIONARIO_DADOS.md` — never guess a column name.
2. Check `rules/` for the applicable standard before writing code.
3. Match the task to a skill in `skills/`. If nothing fits, proceed directly.
4. Commits require confirmation first — propose, wait for go-ahead, then commit.
5. All resource IDs in URLs go through Hashids — non-negotiable.
6. All `/admin/*` routes must have `auth` + role middleware. If they don't yet, flag it.
7. If the task involves images or uploads, check `rules/storage.md` before writing any line.

## Critical known gaps (as of hub creation)

- **Admin routes lack middleware** — `/admin/*` routes in `web.php` have no auth or role guards. Adding them is a mandatory upcoming task. Until done, flag in every PR that touches admin routes.
- **Hashids not yet applied** — the package is installed but routes still use raw IDs. New routes must use Hashids; old routes should be migrated progressively.
- **`AdminController` is monolithic** — 343 lines covering multiple domains. New methods must go into dedicated controllers; the existing monolith should be split.
- **`app/Service/` vs `app/Services/`** — two directories exist; `app/Services/` is canonical. Don't add new files to `app/Service/`.
