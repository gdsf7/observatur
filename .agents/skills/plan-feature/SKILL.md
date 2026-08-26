---
name: plan-feature
description: >
  Turns a new feature, complex change, or architectural decision for ObservaTur into a
  reviewable implementation plan before any code is written. Researches existing patterns
  in the codebase, maps data/backend/frontend/test impact against the project's rules,
  and produces an implementation_plan.md artifact with an ordered checklist — then stops
  and waits for explicit user approval. Use when asked to "plan a feature", "design X
  before building it", or before any non-trivial new functionality. Not for simple bug
  fixes, one-field additions, or style tweaks — go straight to code for those.
license: project-specific
---

# Plan Feature — ObservaTur

## When to use this skill
- "Plan the X feature"
- "Design Y before we build it"
- "How should we approach Z?"
- Before any non-trivial new functionality or major refactor

Do NOT use for: simple bug fixes, adding one field to a form, style changes, or anything that fits in a single controller method. Go straight to code for those.

---

## Step 1: Research (Before Forming Any Opinion)

Read the existing codebase before proposing anything. For the feature in scope:

1. **Routes** (`routes/web.php`) — what routes already exist in this area?
2. **Controllers** — what's the current controller handling this area? How large is it? Does it need to be split?
3. **Models** — what Eloquent models are involved? What relationships exist?
4. **Database** — read `context/DICIONARIO_DADOS.md` for every table involved. Do any new columns need to be added?
5. **Frontend** — what pages exist in `resources/js/Pages/` for this area? What components are shared?
6. **Tests** — are there any existing tests in `tests/` for this area?

Look for the analogous feature most similar to what's being planned and use it as the pattern anchor — don't invent a new pattern when an established one exists.

---

## Step 2: Batch Clarifying Questions

If anything about the feature's behavior, scope, or data requirements is ambiguous, collect all questions and ask them in a single batch before producing the plan. Do not ask one at a time.

Questions to always answer before planning:
- Does this need a new database table or new columns on an existing one?
- Does this touch the admin panel, the public area, or both?
- What user roles can see or act on this feature?
- Are there any external data sources (IBGE, CADASTUR, CAGED) involved?
- Does this involve file uploads? → `rules/storage.md` applies.

---

## Step 3: Produce the Plan

Create or update `implementation_plan.md` in the artifact directory. The plan must include:

### Required sections

**Context** — what the feature does and why it's being built.

**Data layer** — new tables (full schema) or new columns (exact migration). Cross-reference `DICIONARIO_DADOS.md`. If no schema changes, say so explicitly.

**Backend** — ordered list of files to create or modify:
- New controller(s) — which directory, what methods
- FormRequest(s) — what validation
- Service class(es) if needed — what logic they encapsulate
- Route additions — what middleware, what group

**Frontend** — ordered list of JSX files to create or modify:
- New page files — which directory, what Inertia props they receive
- New components to extract — where they go in `Components/`
- Ziggy route names needed

**Tests** — what Pest tests will cover this feature.

**Rule compliance checkpoints** — explicitly call out:
- Where Hashids encoding/decoding happens
- What middleware protects the new routes
- Whether any new FormRequests are needed
- Whether the `AdminController` split is triggered
- Whether `rules/storage.md` applies

### Ordered checklist

End the plan with a numbered checklist in dependency order (migration before model, model before controller, controller before route, route before JSX page, page before tests).

---

## Step 4: Stop and Wait

After producing the plan, stop. Do not write any code. State clearly that you're waiting for approval before proceeding. The plan is a proposal, not an execution.
