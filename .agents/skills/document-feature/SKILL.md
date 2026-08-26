---
name: document-feature
description: >
  Decides which documentation artifacts a completed change in ObservaTur actually needs
  — the data dictionary, an internal feature doc, a changelog entry — before writing
  any of them, and explicitly says when the answer is none. Use when asked to "document
  this feature", "update the docs", or as the documentation step at the end of a
  feature's lifecycle.
license: project-specific
---

# Document Feature — ObservaTur

## When to use this skill
- "Document the X feature"
- "Update the docs for Y"
- "What docs does this change need?"
- At the end of a feature's lifecycle, before closing the branch

---

## Step 1: Determine What Actually Changed

Read the branch diff (`git diff develop...HEAD --stat`) and the relevant files. Do not assume — look at what actually changed.

---

## Step 2: Decide What Needs Documentation

For each category below, make an explicit yes/no decision and state the reason:

### `context/DICIONARIO_DADOS.md` — Update if:
- A new table was added (add the full table section)
- A column was added, renamed, or dropped from an existing table
- A unique constraint was added or removed
- A new important behavioral note was discovered (e.g., a data type quirk)

**Never** update `DICIONARIO_DADOS.md` to reflect a change that doesn't exist in the migrations.

### `rules/storage.md` — Update if:
- The storage behavior for a file type changed (new subfolder, new disk, new validation rule)

### Internal feature doc — Create if:
- The feature introduces a non-obvious data flow (e.g., a new external sync pipeline)
- The feature has a multi-step admin workflow that a new contributor would not understand from the code alone
- The feature introduces a new role-based permission rule

Place feature docs in `.agents/context/features/[feature-name].md` in `ob-docs`.

### Changelog entry — Create if:
- The change is user-visible (a new public page, a new admin capability, a data source being added)
- Place it in `ob-docs/.agents/context/CHANGELOG.md` (create the file if it doesn't exist yet)

### Nothing needed — Say so if:
- The change is internal refactoring with no schema change and no user-visible behavior change
- The change only adds tests
- The change fixes a bug whose correct behavior is already documented

Explicitly stating "no documentation needed for this change" is a valid and correct output.

---

## Step 3: Write the Documentation

For any category where the answer is yes, write the documentation now — don't defer it. Keep it accurate and minimal: document what a future session needs to know, not a narrative of how you built it.

---

## Step 4: Cross-Reference

If `DICIONARIO_DADOS.md` was updated, verify that any rule or skill referencing the changed table still accurately describes it. If a rule references a column that was renamed, update the rule.
