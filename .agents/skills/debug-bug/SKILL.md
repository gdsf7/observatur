---
name: debug-bug
description: >
  Diagnoses and fixes one specific reported bug or unexpected behavior in ObservaTur.
  Isolates whether it originates in the frontend, backend, or database; traces it to
  its actual root cause; applies the fix there (not a patch over the symptom); and adds
  a regression test. Use when asked to "debug X", "fix this bug", "why is Y happening",
  or "this isn't working as expected." Not for broad reviews or new feature design.
license: project-specific
---

# Debug Bug — ObservaTur

## When to use this skill
- "Debug X"
- "Fix this bug: [description]"
- "Why is Y happening?"
- "This isn't working as expected"

Not for: broad code reviews (`code-review`), new feature design (`plan-feature`), or deep architectural sweeps (`brutal-review`). This skill is for one specific, already-reported symptom.

---

## Step 1: Reproduce Before Theorizing

Define the exact reproduction case before forming any hypothesis:
- What is the input or action?
- What is the expected behavior?
- What is the actual behavior?
- Is it reproducible consistently, or intermittent?

If the user hasn't provided this, ask before reading any code.

---

## Step 2: Isolate the Layer

Determine which layer the bug lives in before reading the full stack:

**Frontend symptoms** (wrong data displayed, broken map, form not submitting, SSR error):
- Read the relevant JSX page in `resources/js/Pages/`
- Check if `parseFloat()` is being applied to `lat`/`lng` before Leaflet
- Check if Inertia `useForm` is used correctly
- Check if Hashids-encoded IDs are being passed where raw IDs are expected or vice versa

**Backend symptoms** (wrong HTTP response, 500 error, validation failure, redirect loop):
- Read the relevant controller
- Check if the route has the correct middleware
- Check if validation is in a FormRequest or inline (and whether it's correct)
- Check if a Hashid is being decoded before the DB query

**Database symptoms** (wrong data saved, duplicate key error, missing records):
- Read `context/DICIONARIO_DADOS.md` for the exact column types and constraints
- Check if the unique constraints on `ibges`, `cageds`, or `cadastur_empresas` are causing the error
- Check `lat`/`lng` type mismatch — they're stored as varchar but may be compared as numbers

**Storage symptoms** (broken image, 404 on a file):
- Check whether the path is legacy (`public/assets/...`) being treated as a new-style storage path, or vice versa — see `rules/storage.md`.

---

## Step 3: Root Cause, Not Symptom

Trace the execution path from the entry point (route) to the failure point. State the root cause explicitly before proposing any fix. A fix that patches the symptom without addressing the root cause is not acceptable.

**Common ObservaTur-specific root causes to check first:**
- `parseFloat(NaN)` silently breaking map coordinates — happens when `lat`/`lng` is empty string or non-numeric
- Division by zero in `populational_density` calculation when `area` is 0
- Unauthenticated route being hit by a non-admin — returns a redirect loop instead of a 403 if middleware is absent
- Duplicate creation on sync re-run — `create()` instead of `firstOrCreate()` hitting a unique constraint
- Hashid decoded wrong — `app('hashids')->decode()` returns an array, not a scalar; must use `[0]`
- Legacy `public/assets/` path handled as if it were a `Storage::disk('public')` path (or vice versa)

---

## Step 4: Apply the Fix at the Root

- Fix the actual cause, not the symptom.
- If the fix touches a rule (e.g., moving validation to a FormRequest, adding auth middleware), apply the full correct pattern, not a minimal patch.
- If the fix requires a migration, create it — don't alter existing migration files.

---

## Step 5: Add a Regression Test

After fixing, write a Pest test that:
- Reproduces the exact scenario that triggered the bug
- Asserts the correct behavior
- Would have caught this bug if it existed before

Place the test in the appropriate file under `tests/Feature/` or `tests/Unit/`.

---

## Step 6: Verify

Run:
```
vendor\bin\pest
npm run build
```

Both must pass before the fix is considered complete.
