---
name: catch-up
description: >
  Retrospective time-windowed summary of what changed in ObservaTur since a given point
  — a timestamp, a commit hash, or "since last session". Flags changes to critical areas
  (auth middleware, Hashids encoding, external sync logic, schema). Use when asked "what
  changed since X", "catch me up", or at the start of a session after a period away.
license: project-specific
---

# Catch-Up — ObservaTur

## When to use this skill
- "What changed since yesterday?"
- "Catch me up on the last week"
- "What happened since commit [hash]?"
- At the start of a new session after time away

---

## Step 1: Establish the Time Window

If the user provides a timestamp or commit hash, use it. If they say "last session" or "since we last worked on this", check `.agents_catchup_last_run` at the project root first — if present, use its timestamp as the window start. Otherwise use:

```
git log --oneline -20
```

and read from the last meaningful commit (not a WIP or chore commit).

---

## Step 2: Read What Changed

```
git log [from]..[to] --oneline --stat
git diff [from]..[to] --stat
```

Read the full diff for every file that changed. Do not summarize from commit messages alone — read the actual code changes.

---

## Step 3: Produce the Summary

Group changes by area:

**Database** — new migrations, schema changes, new unique constraints
**Backend** — new controllers, methods, FormRequests, services, route changes
**Frontend** — new pages, modified pages, new components
**External integrations** — changes to IBGE/CADASTUR/CAGED sync logic
**Tests** — new or modified tests

For each group, describe what changed in plain English — what it does, not just what files were touched.

---

## Step 4: Flag Critical Zone Changes

After the summary, always check and explicitly comment on:

| Zone | Why it's critical |
|---|---|
| Auth middleware on `/admin/*` routes | Was middleware added or removed? Are all admin routes still protected? |
| Hashids encoding | Were any new routes added without Hashid encoding? |
| External sync endpoints | Were sync triggers moved, unprotected, or changed in behavior? |
| Schema changes | Does `DICIONARIO_DADOS.md` need to be updated? |
| Storage / upload logic | Any new file paths that bypass `Storage::disk('public')` (see `rules/storage.md`)? |
| Security-relevant changes | Any new file uploads, new user input paths, new role checks? |

State explicitly for each zone: **changed** (and how), **unchanged**, or **not applicable to this period**.

---

## Step 5: Open Items

List any commits, branches, or incomplete work that was started but not merged:
```
git branch -a | grep feat/
git branch -a | grep fix/
```

Flag branches that have been open for more than two weeks with a note.

---

## Step 6: Record the Timestamp

Write the current date/time to `.agents_catchup_last_run` at the root of the `observatur` project, so the next catch-up knows where to start. This file must be in the project's `.gitignore`.
