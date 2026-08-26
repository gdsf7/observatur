---
name: test-code
description: >
  Runs the Pest test suite for a specific branch or feature scope of ObservaTur,
  diagnoses any failure as either a stale assertion or a real regression and fixes it
  accordingly, and writes new tests for any flow in scope that currently has none.
  Use when asked to "test this branch", "make sure X has tests", "fix the failing tests",
  or as part of finalizing a feature before a PR. Never weakens or removes an assertion
  to make a test pass.
license: project-specific
---

# Test Code — ObservaTur

## When to use this skill
- "Test this branch"
- "Make sure the X feature has tests"
- "Fix the failing tests"
- As a gate step inside `prepare-pr`

---

## Step 1: Run the Suite

```
vendor\bin\pest
```

If a specific scope is given (e.g., "test the spots feature"), run:
```
vendor\bin\pest --filter=Spot
```

Read all failures before attempting any fix.

---

## Step 2: Diagnose Each Failure

For every failing test, determine which of three categories it falls into:

**A — Stale assertion:** The test's expectation is no longer correct because the intended behavior legitimately changed (e.g., a column was renamed, a route was restructured). Fix: update the assertion to match the new correct behavior. Do not do this if the "new behavior" is actually a regression.

**B — Real regression:** The test's expectation is still correct but the code changed in a way that breaks it. Fix: fix the code, not the test.

**C — Environmental / configuration issue:** Missing `.env` value, wrong database state, missing migration. Fix: resolve the environment issue.

State the category explicitly in your response before applying any fix. Never silently update an assertion without explaining why it's category A and not B.

---

## Step 3: Coverage Gap Check

After the suite passes, check whether the feature in scope has meaningful test coverage. For each of the following, verify a test exists:

- **Controller actions** — at minimum one happy-path test per public-facing controller method
- **Auth protection** — verify that unauthenticated requests to `/admin/*` routes are rejected (once middleware is in place, these tests are mandatory)
- **Validation** — at least one test that sends invalid input and asserts the correct error
- **External sync logic** — idempotency: running `feedCitiesFromIbge` or `feedCitiesFromCadastur` twice should not create duplicate records
- **Hashids** — verify that routes using Hashid parameters correctly decode them and return 404 for invalid hashes
- **File uploads** — a valid file is accepted; an invalid one is rejected with the correct error (see `rules/storage.md`)

If a gap exists, write the missing test(s) before marking the task done.

---

## Step 4: Test Writing Standards

- Use Pest's functional syntax (`it('...', function() { ... })`).
- Use `RefreshDatabase` for any test that touches the database.
- Use factories for model creation — do not insert test data with raw `DB::insert()`.
- Name tests descriptively: `it('returns 403 when non-admin accesses admin dashboard')`, not `it('works')`.
- Never use `$this->markTestSkipped()` without a comment explaining when the test will be un-skipped.

---

## Step 5: Final Verification

After all fixes and new tests:
```
vendor\bin\pest
npm run build
```

Both must pass. Report the final test count and pass rate.
