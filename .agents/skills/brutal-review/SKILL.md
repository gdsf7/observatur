---
name: brutal-review
description: >
  Deep, tech-lead-level bug hunt over the same branch or feature scope as code-review,
  run inline with the heaviest model available. Looks for logic edge cases, concurrency
  and idempotency holes, transaction/rollback safety, and adversarial security gaps —
  not rule conformance (that's code-review's job). Use when the user asks for a
  "brutal review", a deep architectural pass, or to "find real bugs" beyond a standard review.
  Run after code-review, not instead of it.
license: project-specific
---

# Brutal Review — ObservaTur

## When to use this skill
- "Brutal review of branch X"
- "Find real bugs, not just style issues"
- "Deep pass on the Y feature before we ship"
- After `code-review` passes and the user wants more

This skill hunts for **actual bugs**, not rule violations. If you find a rule violation, note it briefly and move on — don't spend time on it, that's code-review's territory.

---

## Scope Resolution

Same as `code-review`: branch diff against `develop`, or named feature/area. Read all files in scope in full before forming any hypothesis.

---

## Evidence-First Discipline

Before stating a finding, trace the execution path completely:
1. Where does the data enter (route → controller → model)?
2. What validation or guards exist along the path?
3. What is the failure condition — exact input, race condition, or state combination?

Do not flag a "potential" issue without being able to describe the specific scenario that triggers it.

---

## What to Look For

### Logic edge cases
- What happens when a IBGE/CADASTUR sync runs on a city that was deleted mid-import?
- What happens if `spots.lat` or `lng` contains a non-numeric string — does `parseFloat` silently produce `NaN`, breaking the map?
- What happens if `publications.file_path` is `null` and the frontend tries to generate a download link?
- What happens if `feedCitiesFromIbge` runs on a city where `area` is 0 — division by zero on `populational_density`?

### Transaction and rollback safety
- Multi-step write operations (e.g., `feedCitiesFromCadastur` iterating over hundreds of records) — are they in a transaction? If one `Operator::create()` fails, does the partial state get rolled back?
- File uploads + database writes — if the file stores successfully but the DB write fails, is there a dangling file in storage?

### Idempotency
- Can the external sync endpoints (`/sincronizar-ibge`, `/sincronizar-cadastur`, `/admin/data/feed-ibge`, `/admin/data/feed-cadastur`) be safely re-run? Do they use `updateOrCreate`/`firstOrCreate` everywhere, or are there blind `create()` calls that will fail on duplicate unique keys?

### Authorization gaps
- Any action that modifies data — verify the authorization check happens server-side, not only in the UI. Note even if the middleware gap is already flagged by code-review; here, trace what an attacker could actually *do* with the unprotected route (not just that it exists).

### Data integrity
- Cascading deletes: if a `City` is deleted, what happens to its `spots`, `operators`, `ibges`, `cageds`, `cadastur_empresas`? (They cascade — verify this is actually the desired behavior, not an accidental data wipe.)

---

## Notice-Don't-Chase Discipline

If you find something outside the scope of the current task (e.g., a bug in a feature that isn't being changed), note it in a separate "Out of scope — worth tracking" section and move on. Don't spiral into fixing it inline.

---

## Output Format

```
## Brutal Review — [branch or feature]

### Confirmed findings
**[Finding title]** — [severity: critical / high / medium / low]
- Trigger: [exact scenario that causes it]
- Evidence: [code path traced]
- Impact: [what breaks]
- Fix: [concrete suggestion]

### Out of scope — worth tracking
- [brief note about unrelated issue]

### Nothing found
[If no confirmed findings, say so explicitly — don't invent issues to justify the review.]
```

Severity definitions:
- **Critical** — data loss, authentication bypass, or corruption that affects all users
- **High** — significant data integrity risk or exploitable gap under realistic conditions
- **Medium** — fails under specific but plausible conditions; not easily exploitable
- **Low** — minor edge case; unlikely in practice but worth fixing
