---
name: code-review
description: >
  Runs a rule-conformance review over an entire git branch or an entire feature/context
  area of the ObservaTur codebase. Use when asked to "review branch X", "code review
  the Y feature", or "review this before opening a PR". Checks changed or targeted code
  against the project's backend, database, frontend, security, storage, and git-workflow
  rules. Does NOT hunt for subtle logic bugs or race conditions — that's brutal-review's job.
license: project-specific
---

# Code Review — ObservaTur

## When to use this skill
- "Review branch X"
- "Code review the Y feature"
- "Review this before opening a PR"
- As a gate step inside `prepare-pr`

Do NOT use for finding deep logic bugs or adversarial security gaps — those are `brutal-review` and `pentest` respectively.

---

## Scope Resolution

**Branch scope:** If a branch name is provided, compare it against `develop`:
```
git diff develop...HEAD --name-only
```
Review every file in the diff.

**Named context scope:** If the user names a feature or area (e.g., "the spots feature", "the admin panel"), identify the relevant files by reading the routes in `web.php`, the corresponding controllers, models, FormRequests, and JSX pages.

When in doubt about scope, ask before proceeding.

---

## Review Protocol

Run through every file in scope against each rule file. Report findings using three categories:

- ✅ **Approved** — conforms to the rule
- 💡 **Suggestion** — improvement that isn't a rule violation but would reduce future friction
- 🚫 **Blocker** — rule violation that must be fixed before this can be merged

Group findings by rule file, not by file name. Cross-reference the exact rule that's violated.

---

## Checklist — What to Check

### `security.md`
- [ ] All `/admin/*` routes have `auth` + role middleware
- [ ] No raw numeric IDs in route parameters or passed to Inertia
- [ ] Hashids used for all resource IDs in URLs
- [ ] All models have explicit `$fillable` (no `$guarded = []`)
- [ ] File uploads validate MIME type and file size server-side
- [ ] External sync endpoints (IBGE, CADASTUR) are auth-protected
- [ ] No sensitive fields (`google_token`, `password`) exposed to frontend props

### `backend.md`
- [ ] No inline `$request->validate()` — all validation in FormRequest classes
- [ ] No new methods added to the already-monolithic `AdminController` — split if needed
- [ ] All new logic lands in `app/Services/` (not `app/Service/`)
- [ ] Eager loading used where a relationship is accessed in a collection
- [ ] No `findOrFail` with raw route parameter IDs (must decode Hashid first)
- [ ] External syncs use `firstOrCreate`/`updateOrCreate`, not blind `create()`

### `database.md`
- [ ] Column names match `context/DICIONARIO_DADOS.md` exactly
- [ ] New migrations have a `down()` method
- [ ] Foreign keys use `foreignId()->constrained()->cascadeOnDelete()` pattern
- [ ] No raw SQL with interpolated user input

### `frontend.md`
- [ ] No `.tsx` files — JSX only
- [ ] Routing via Ziggy `route()` — no hardcoded URL strings
- [ ] Forms use Inertia's `useForm` — no axios + useState pattern
- [ ] `parseFloat()` applied to `spots.lat`/`lng` before Leaflet use
- [ ] Leaflet `<MapContainer>` wrapped in a client-only guard (SSR safety)
- [ ] No raw IDs in route props — Hashids-encoded values only
- [ ] Image URLs come from a backend prop, never hardcoded

### `storage.md`
- [ ] New uploads use `Storage::disk('public')`, never `public/assets/` directly
- [ ] Files deleted alongside the record that owned them

### `git-workflow.md`
- [ ] No orphan files at project root
- [ ] No `dd()` / `console.log` / `var_dump()` if targeting `develop` or `main`
- [ ] Branch name follows the naming convention

---

## Output Format

```
## Code Review — [branch or feature name]

**Scope:** [files reviewed]

### security.md
✅ ...
🚫 [file] — [specific violation] — see security.md §1 (Admin Routes)

### backend.md
💡 ...

### Summary
- Blockers: N
- Suggestions: N
- Approved: N
```

State explicitly at the end whether the branch is **ready to merge** or **blocked**.

---

## State File

Write the result of the review to `.ai_review_state.md` at the root of the `observatur` project — this lets a later session (or `prepare-pr`) pick up the last review's outcome without re-running it from scratch. This file must be in the project's `.gitignore`.
