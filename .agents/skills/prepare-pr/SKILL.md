---
name: prepare-pr
description: >
  Prepares an ObservaTur branch for a pull request. Runs the pre-PR gate (code-review +
  test-code against the branch), produces a dual-layer PR description (human-readable
  Markdown + machine-readable ai_handoff XML block), posts it in chat for copy-paste,
  and generates the GitHub smart compare URL. Use when asked to "prepare the PR",
  "get this ready to merge", or "open a PR for this branch".
license: project-specific
---

# Prepare PR — ObservaTur

## When to use this skill
- "Prepare the PR for branch X"
- "Get this ready to merge"
- "Open a PR for feat/Y"

---

## Step 1: Pre-PR Gate

Run both gate skills in sequence against the branch in scope. Do not skip either.

1. **`code-review`** — full rule-conformance review. If there are any 🚫 blockers, stop and report them. Do not produce a PR description until all blockers are resolved.
2. **`test-code`** — run the test suite, fix any failures, and verify coverage for the branch's changes.

Only proceed to Step 2 if both gates pass.

---

## Step 2: Gather Branch Information

```
git log develop...HEAD --oneline
git diff develop...HEAD --stat
```

Read the full diff to understand what changed. Do not summarize from memory.

---

## Step 3: Produce the PR Description

Output the following in chat (formatted for copy-paste into GitHub):

```markdown
## Summary
[2–4 sentences explaining what this PR does and why — written for a human reviewer who hasn't seen the code.]

## Changes
- [bullet list of meaningful changes, grouped by area: Backend / Frontend / Database]

## Testing
- [what was tested and how — Pest results, manual verification steps]

## Rule compliance
- [ ] Admin routes have auth + role middleware
- [ ] Hashids used for all resource IDs in URLs
- [ ] FormRequests used (no inline validation)
- [ ] No dd() / console.log / var_dump in production paths
- [ ] Pest passes: `vendor\bin\pest`
- [ ] Build passes: `npm run build`

<ai_handoff>
<branch>[branch name]</branch>
<base>develop</base>
<scope>[files changed — comma-separated]</scope>
<rules_checked>backend.md, database.md, frontend.md, security.md, storage.md, git-workflow.md</rules_checked>
<blockers_at_review>none</blockers_at_review>
<open_items>[anything left for a follow-up PR or known TODO]</open_items>
<context>[anything a future AI session needs to know to continue work from this PR]</context>
</ai_handoff>
```

---

## Step 4: Generate GitHub Compare URL

Produce the GitHub compare URL for the PR:

```
https://github.com/[org]/observatur/compare/develop...[branch-name]?quick_pull=1&title=[url-encoded-title]
```

Post this in chat alongside the PR description.

---

## Step 5: Final Checklist

Before marking the PR as ready:
- [ ] No orphan files at project root (`git status` is clean)
- [ ] No `dd()` / `console.log` / `var_dump()` in any file targeting `develop`
- [ ] `vendor\bin\pest` passes
- [ ] `npm run build` passes
- [ ] PR description posted in chat
- [ ] GitHub compare URL generated
