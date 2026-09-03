---
name: audit-governance
description: Checks one project's governance layer against itself and repairs what is unambiguously broken — an onboarding doc listing skills that no longer exist or missing ones that do, a rule referenced by a name it was renamed away from, a file path pointed at that isn't there, `.claude/` and `.agents/` holding different copies of the same rule or skill, a context file contradicting another. Sorts every finding into three tiers: mechanically verifiable (fixed on the spot), verifiable against the real project (settled by an opt-in deep pass that reads the actual code — invoked with "confere fundo"/"verifica contra o código"), and decidable only by the user (asked in one batch at the end, never auto-corrected). Horizontal and internal by design — it never reads `_canonical/`, never compares a project against the hub, and never syncs anything: that's `sync-hub`'s job, and the two must not be confused. Use for "os arquivos de contexto estão atualizados?", "o CLAUDE.md bate com o que existe?", "confere se o .claude e o .agents estão alinhados", or as a periodic pass after several skills have been added or renamed.
license: MIT
---

# Audit Governance

## What this is, against the two skills it neighbors

- **`sync-hub` is vertical:** it moves content between a project, its hub staging copy, and
  `_canonical/`. It answers "is this project behind the fleet?"
- **This skill is horizontal:** it stays inside one project's governance layer and answers "does this
  project's documentation still describe this project?" It reads no canonical, compares against no
  other project, and **must never be used to justify pulling content from the hub** — a rule missing
  here is a finding, not an excuse to go fetch it.
- **`audit-ui` audits the product's interface.** This audits the governance layer. Different target
  entirely; the shared verb is a coincidence.

A project can be perfectly in sync with canonical and still be internally broken: the onboarding doc
lists a skill deleted three weeks ago, a rule references the name a file had before a rename, half
the skills exist in `.agents/` and not in `.claude/`. None of that is visible from a vertical diff,
because both sides of it are inside the same project.

## Three tiers, and they are never blurred

Every finding lands in exactly one of these, and the tier decides what happens to it.

### Tier M — mechanically verifiable. Fix it.

Decidable by looking at the governance layer alone, with no judgment about which side is right:

- A referenced file path that doesn't exist.
- A skill or rule named in an onboarding doc that isn't in `skills/`/`rules/`, or one that exists and
  isn't listed.
- A rule referenced by an old name when a rename is confirmable (the old file is gone, a new one
  covering the same thing is there, and the project's governance log records the rename).
- The same file in `.claude/` and `.agents/` where **one side is strictly an evolution of the other**
  — same content plus an extra clause, or the same bullet expanded, with nothing contradicting
  between them. Staleness has a direction, and when the direction is visible it isn't a judgment
  call: the fuller side wins. (Say which side won and why, always.)
- A broken relative link between governance files.

### Tier V — verifiable against the real project. Needs the deep pass.

The governance layer alone can't settle it, but **the code can**: a context file naming a route,
a table, a component, a permission, an endpoint. Here there *is* an arbiter — it's just not in the
folder being audited.

These are **not** reported as "needs your decision", because that wastes a question on something
checkable. They're collected and either resolved by the deep pass (below) or listed as *unverified,
pending a deep pass* — which is an honest state, and different from *undecidable*.

### Tier D — only the user knows. Ask.

No amount of reading resolves these, because the source of truth is intent:

- Was a divergence deliberate? Two trees differing in a way where neither is a superset of the other
  usually means someone decided something — but the decision may never have been written down.
- Is a rule still wanted, or is it a leftover from a way of working that ended?
- Should a skill nobody has invoked in months be retired, or is it simply seasonal?
- Two files stating the same constraint differently, where **both** describe something real and the
  question is which one should govern.

Collect these and ask them **in one batch at the end**, never one at a time mid-audit. Each question
carries both sides and a recommendation — a question that just says "these differ, what do you want?"
pushes the whole analysis back onto the person who asked for the audit.

**When unsure between tiers, go up: M → V → D.** Auto-fixing something that was actually a decision
is the worst outcome this skill can produce, because it yields confidently wrong governance content
that then propagates.

## The deep pass — opt-in, not default

By default this skill reads only the governance layer. That's fast, and it's enough for Tier M.

**The deep pass reads the actual project** to settle Tier V — the routes, the schema, the components
a context file claims exist. Ask for it when the user says "confere fundo", "verifica contra o
código", "vê se isso ainda é verdade", or when the shallow pass produced Tier V findings worth
resolving now. It costs real time and context, so it's opt-in and scoped: check the specific claims
that came up, not everything a context file asserts.

Two hard constraints:

- **It needs the live root.** Auditing the hub staging copy, the code isn't there — the deep pass is
  simply unavailable, and the honest report says so instead of guessing. See Step 0.
- **The code is the arbiter, and it wins.** When a context file and the code disagree, the file is
  wrong — fix the file, never "fix" reality by rationalizing the doc. If the disagreement suggests
  the *code* is the problem, that's a bug report, not an audit finding: say so and stop.

A Tier V finding the deep pass resolves gets fixed and reported as such, naming what in the code
settled it — the report must let someone re-check the arbitration without redoing it.

## Step 0: resolve the target, and say which one it is

The same project exists in two places, and they are not the same audit:

- **The live root** (`<project>/.claude/`, `<project>/.agents/`) — the working copy, where the whole
  repo is present around it.
- **The hub staging copy** (`hub-governance/<project>/`) — git-tracked, but it carries only the
  governance folders plus a few mirrored docs. **The rest of the project isn't there.**

This matters more than it sounds: auditing staging, a reference to `docs/README.md` or
`docs/prd/prdX.md` will look broken and isn't — those files exist in the real repo, outside what
staging mirrors. **When auditing staging, a path pointing outside the governance folders is
unverifiable, not broken.** Mark it as unverified; never "fix" it by deleting the reference.

State the resolved target at the top of the report, always.

## Step 1: the checks

### 1. Onboarding docs vs. reality

Compare the skill and rule lists in `CLAUDE.md`/`AGENTS.md` (and `context/PROJECT_BRIEF.md`, where
the project renders those docs from a brief) against what's actually in `skills/` and `rules/`.

Both directions are findings, and the second is the one that rots quietly: a **ghost** (listed,
doesn't exist) gets noticed the first time someone tries to invoke it; an **orphan** (exists, not
listed) is invisible forever — a skill nobody knows they have is a skill nobody uses.

Where the project renders its onboarding docs from a brief, **fix the brief and re-render**, not the
rendered file — patching the rendering leaves the source wrong and the drift comes back on the next
render.

### 2. `.claude/` vs `.agents/` alignment

Compare the two trees: which files exist in each, and whether the shared ones have identical content
(ignoring line endings — CRLF vs LF is not a finding).

**Difference is not automatically divergence.** Before flagging, check against the legitimate cases:

- A file with genuine tool-specific branching inside it (a `subagents.md` with different invocation
  mechanics per tool) is *supposed* to differ.
- A project may deliberately deploy a different skill set per tool. When that's recorded in the
  project's governance log, it's a decision, not drift.
- Onboarding docs and any file carrying paths relative to its own tree can legitimately differ in
  those paths while being otherwise identical.

Anything else — a rule or skill present on one side only, or the same file with different content and
no recorded reason — is a finding. When one side is a strict evolution of the other, that's Tier M and the fuller side wins. When
neither is a superset — each has content the other lacks — that's Tier D: report both sides and ask,
because that shape usually means someone decided something and didn't write it down. Copying the bigger tree
over the smaller one is exactly the kind of confident wrong fix this skill exists to avoid.

### 3. Dead references

Grep the governance layer for referenced filenames and paths, then check each one exists.

**The false positives here outnumber the real findings**, so filter before reporting:

- **Illustrative names.** `Every project's own security rule (security.md, security-typescript.md,
  whatever it's called)` is naming examples, not referencing a file. A name inside a list of
  alternatives, or after "e.g.", "whatever it's called", "such as", is not a reference.
- **Generic placeholders in examples.** `.agents/skills/old-skill/SKILL.md` inside a skill's example
  block is a stand-in, not a path.
- **Conditionally-absent files the reader already handles.** When the referencing text itself says
  what to do when the file is missing ("if the project has no tracker map, stop and say so"), the
  absence is designed for, not broken.
- **Paths outside the governance folder, when auditing staging.** See Step 0.

What's left — a path that is genuinely meant to resolve and doesn't — is Tier M. The most common real
case is a **rename that didn't propagate**: the file was split or renamed, and the old name survives
in a brief, a rule, or a skill's checklist. Confirm the rename against the project's governance log
before rewriting, then rewrite to the new name.

### 4. Internal contradictions between context files

Where two context files describe the same thing (a brief and a module map both naming a screen's
route; two files stating the same table's purpose), check whether they still agree.

Most of this is **Tier V**: which one is right is usually decidable by reading the code, so it goes
to the deep pass rather than to a question. What's left — where both descriptions are accurate and
the real question is which one should govern — is **Tier D**, and gets asked.

The exception, Tier M, is when one of the two explicitly declares itself derived from the other and
the source has since changed: the derived one is wrong by construction and gets re-derived.

## Step 2: fix Tier M, one category at a time

Apply the mechanical fixes. Two rules while doing it:

- **Never batch a fix you can't state in one line.** "`security-typescript.md` → `security.md` in 3
  files" is a fix. "Aligned the trees" is not — it's a sync, and it needs the user.
- **Re-check after fixing.** A rename fix can create a second dead reference elsewhere if the new
  name is wrong; a re-render can drop a hand-edit someone made in the rendered file.

## Step 3: report

```markdown
## Auditoria de governança — [projeto] · alvo: staging | root local

### Corrigido (mecânico)
- [o que estava errado] → [o que virou], em [N arquivo(s)]

### Resolvido contra o código (passada profunda)
- [o que dizia / o que o código diz / o que ficou] — e onde no código isso foi conferido

### Dá pra verificar no código, mas não rodei a passada profunda
- [afirmação, e o que precisaria ser lido pra confirmar] — peça "confere fundo" pra resolver

### Precisa da sua decisão
- [divergência, os dois lados, e a recomendação] — por que só você sabe a resposta

### Não verificável neste alvo
- [referências pra fora da pasta de governança, quando auditando staging]

### Conferido e OK
- [uma linha por categoria de check que passou limpa]
```

The last section matters: an audit that only lists problems doesn't tell you what it actually looked
at, and a check that silently didn't run is indistinguishable from a check that passed.

**Nothing here commits and nothing here touches `_canonical/`.** If a Tier M fix would also be right
for other projects, say so in one line at the end — porting it is `sync-hub`'s Promote, run
deliberately, not a side effect of an audit.
