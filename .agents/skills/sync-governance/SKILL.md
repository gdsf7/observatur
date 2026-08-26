---
name: sync-governance
description: >
  Syncs or ports governance rules and skills between ob-docs and the observatur project's
  tool folders (.agents/), or between ob-docs and another hub. Three modes: deploy
  (mirror ob-docs into observatur), port-in (pull a change made in observatur's governance
  back into ob-docs), cross-stack-port (classify and re-author content when moving to a
  project with a different stack). Use when asked to "sync the docs to observatur",
  "deploy these rules", "pull this change into ob-docs", or similar.
license: project-specific
---

# Sync Governance — ObservaTur

## When to use this skill
- "Sync the docs to observatur"
- "Deploy the rules to the project"
- "Pull the change I made in observatur's .agents folder into ob-docs"
- "Port these rules to [different project]"

---

## Mode 1: Deploy (ob-docs → observatur)

Copies the current state of `ob-docs/.agents/` into `observatur/.agents/`. This is the standard sync — hub is the source of truth, project is the destination.

**Before copying:** check whether `observatur/.agents/` has local changes that aren't in the hub — if so, that's a workflow slip (see `git-workflow.md` §8). Stop and resolve via Mode 2 (port-in) before overwriting.

### What gets deployed

Everything under `ob-docs/.agents/rules/`, `ob-docs/.agents/skills/`, and `ob-docs/.agents/context/` gets mirrored into `observatur/.agents/`.

`AGENTS.md` and `CLAUDE.md` (rendered from `PROJECT_BRIEF.md`) go into the `observatur/` root.

### Deploy checklist

1. Verify `ob-docs` is on the latest commit and the content is stable (not mid-edit).
2. For each file in `ob-docs/.agents/`, copy to the equivalent path in `observatur/.agents/`.
3. Render `AGENTS.md` from `PROJECT_BRIEF.md` and write it to `observatur/AGENTS.md` (and `CLAUDE.md`, kept identical).
4. Add any local state files produced by skills to `observatur/.gitignore` (`.ai_review_state.md`, `.agents_catchup_last_run`).
5. Propose a commit in `observatur` with the changes (ask for confirmation before committing — see `git-workflow.md`).
6. If any rule was also updated in ob-docs during this session, propose a commit there too.

### What NOT to deploy

- The `ob-docs/.git/` folder
- The `NEW_GOVERNANCE_HUB.md` template (that's meta-documentation for building hubs, not a governance file)
- Any file with "staged draft" or "WIP" in it that isn't ready

---

## Mode 2: Port-In (observatur → ob-docs)

When a change is made directly to a governance file inside `observatur/.agents/` (e.g., a rule was updated inline during a session), pull that change back into `ob-docs` so the hub stays as the source of truth.

1. Read the changed file in `observatur/.agents/`.
2. Compare it against the corresponding file in `ob-docs/.agents/` — don't assume the observatur version is simply "newer"; both sides may have diverged independently.
3. Merge the substance of both into the hub version — this may mean reconciling genuinely conflicting rules (language, workflow choices), not just picking the longer file. If the conflict is a real operational decision (not just wording), surface it to the user instead of guessing.
4. Verify the ob-docs version is now the superset of what's in observatur.
5. Propose commits for both repos.
6. Re-run Mode 1 to redeploy the merged hub content back to observatur.

---

## Mode 3: Cross-Stack Port (ob-docs → different project)

When asked to port ObservaTur's governance to a project with a **different stack** (e.g., a Python project, a Next.js project), classify every rule and skill by portability before touching any file:

| Tier | Classification | Action |
|---|---|---|
| Tier 1 | Process/near-universal | Copy and adjust lightly (language references, project name) |
| Tier 2 | Pattern-transferable | Re-author for the target stack — same purpose, different implementation |
| Tier 3 | ObservaTur/Laravel-specific | Do not port — build from scratch only if the target project has the analogous need |

**Tier 3 examples for ObservaTur** (do not copy to a non-Laravel project):
- `backend.md` — entirely Laravel 12 specific
- `database.md` — MySQL/Eloquent specific
- `frontend.md` — Inertia/Ziggy specific
- `storage.md` — Laravel Storage specific
- `security.md` — partially (the concepts transfer, but `->middleware(['auth'])` is Laravel-specific)

**Tier 1 examples** (copy with light editing):
- `git-workflow.md` — mostly universal (branch naming, commit confirmation, no orphan files)
- All skills except `create-ui` — the shape transfers, the tool-specific references don't

Never copy a Tier 3 file verbatim into a project with a different stack. If you find yourself pasting a Laravel `$request->validate()` rule into a Django project, that's the signal to stop and re-author.

---

## After Any Sync

Update `context/PROJECT_BRIEF.md`'s "Current sync status" note (if present) to reflect that the sync happened and the date.
