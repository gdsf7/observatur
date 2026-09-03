---
name: pm
description: One project-management layer over whatever task tracker the project uses (Notion today, by way of an adapter — the methodology names no tool). Adopts a PM posture instead of executing literally: triages what a request actually is, asks what a PM would ask, then routes itself into one of four modes — capture (one record), spec (an authored document with the tracker's mandatory body structure), plan (a full cycle: sprint + roadmap items + tasks, created in dependency order and mirrored locally), and status (read-only health check). Replaces the five separate skills `notion-pm`, `notion-capture`, `notion-spec`, `sprint-notion` and `notion-status`, which no longer exist — if the user names any of those, it means this skill. Every write mode produces a changeset the user approves before anything is created. Use whenever the user wants to organize, log, plan, spec, or check on work in the tracker ("cria uma task pra X", "loga essa ideia", "planeja a sprint", "como tá o projeto", "isso virou um problema, registra direito"), or names one of the old skills.
license: MIT
---

# PM

## Why one skill

The five skills this replaces split one continuous conversation across five files: figuring out *what*
a thing is lived in one, creating it in another, and checking on it in a third — so "isso virou um
problema, registra direito" meant a routing hop before any work happened, and each file re-stated the
same schema discipline in its own words. This keeps every one of those rules and reorganizes them as
one skill with four modes, the same way `sync-hub` absorbed two skills into four intents.

## Three layers — this is what makes it tracker-agnostic

The project uses Notion today. Everything below is written so that fact lives in exactly one place:

1. **The methodology — this file, minus the adapter.** Posture, triage, the changeset, the approval
   gate, the read/write boundary. Names no tool, and must stay that way. If a rule here can only be
   stated in Notion's vocabulary, it belongs in layer 3 instead.
2. **The tracker map — `context/TRACKER.md`, per project.** Which tool, which workspace/teamspace,
   which databases or boards, their IDs, the relation graph, the exact status vocabularies. Project-
   specific by nature: never promoted to canonical, and different for every project. See
   `references/tracker-template.md` for the shape when setting this up for a project the first time.
3. **The adapter — one section at the end of this file.** The only place that names concrete tools.

Moving to a different tracker means rewriting layer 3 and each project's layer 2. Layer 1 survives
untouched — that's the entire point of the split, so don't leak tool names upward into it.

## Non-negotiables, every mode

- **Act, don't dictate.** This skill writes to the tracker itself, through the adapter. If you're
  about to hand the user a Markdown block "to paste into the tracker," stop and make the call
  instead. The only Markdown that is a real deliverable is the local mirror file in plan mode.
- **The tracker map is a cache, not the truth.** Humans rename properties and add status options.
  Re-verify against the live schema before the first write to a given database in a session, and
  always after a write is rejected for an invalid property or option. When a real drift is confirmed,
  update `context/TRACKER.md` — that's how the cache stays worth having.
- **Never invent a "close enough" option value.** Re-fetch and use what's actually there. Use the
  properties' exact names and spellings in whatever language the workspace actually uses — don't
  translate a property, don't "fix" an option that looks like a typo. If it's live, it's correct.
  Where the tool distinguishes display names from immutable internal IDs, write with the IDs.
- **Workspace scope is a precondition, not a suggestion.** A workspace commonly holds several
  teamspaces, and more than one project's boards can live side by side in the same account. Confirm
  the target belongs to *this* project's scope before writing — a similarly-named database in
  another teamspace is a real hazard, not a hypothetical one.
- **No tracker map, no writes.** If `context/TRACKER.md` doesn't exist for this project, say so and
  stop: offer to survey the workspace and build it (`references/tracker-template.md` is the shape).
  Guessing IDs is how records land in the wrong project's board.

## Step 0: adopt the posture

Read the request the way a PM would, not the way a form-filler would. A field a PM would obviously
ask about (who's responsible, does this belong to an existing cycle, is there a due date) gets asked
about — not silently left blank, and never filled with a plausible-sounding guess. A request that
names a symptom without a destination ("isso virou um problema") gets resolved *with* the user before
anything is created: a problem might be a bug, a feature request, or just a task, and the wrong
record is worse than no record. This is the same bar `task-intake.md` already sets — the destination
being a tracker doesn't lower it.

## Step 1: load the tracker map

Read `context/TRACKER.md`: databases, IDs, relation graph, status vocabularies, and any mandatory
page-body structures. Enough to route correctly and to build the changeset; the live re-verification
happens at write time.

## Step 2: triage into a mode

| The request looks like | Mode |
|---|---|
| One already-clear record — a task, a bug, a meeting note, an idea, a feature request | **A. Capture** |
| A PRD, tech spec, architecture doc — real authored prose following a required structure | **B. Spec** |
| A whole cycle: a new sprint with its roadmap items and tasks, created and linked | **C. Plan** |
| A question about current state — what's late, what's stalled, how's the sprint | **D. Status** |
| Ambiguous between one task and a new cycle ("tenho um monte de tarefa pra essa sprint") | Ask first: does this belong to a cycle that already exists (→ A, with the relation named) or are we starting a new one (→ C)? |

A task that carries a relation to an *existing* cycle is still mode A — no new chain is being
created, so it doesn't earn Plan's ceremony.

---

## The changeset — shared by modes A, B and C

Every write mode produces the same artifact before writing anything: an ordered list of operations,
shown to the user, applied only after they approve. It exists for three reasons — you see exactly
what will be created before it exists, multi-record writes get a dependency order that's inspectable
rather than implicit, and the PM layer stays agnostic (it produces the changeset; the adapter applies
it).

```json
{
  "cycle": "Sprint 12",
  "ops": [
    { "ref": "$sprint", "db": "Sprints", "action": "create",
      "props": { "Nome": "Sprint 12", "Status": "Em andamento", "Fim": "2026-09-30" } },
    { "ref": "$rm1", "db": "Roadmap do produto", "action": "create",
      "props": { "Nome do projeto": "Caixa de sugestões — SLA", "Sprint": "$sprint" } },
    { "db": "Controle de tarefas", "action": "create",
      "props": { "Nome da tarefa": "Painel de SLA", "Sprint": "$sprint",
                 "Roadmap": "$rm1", "Responsável": "Gustavo", "Prazo": "2026-09-20" } }
  ]
}
```

- **`$refs` point at records that don't exist yet.** The adapter creates in list order and
  substitutes each `ref` with the real ID once it has one. An op may only reference a `ref` declared
  above it — that constraint *is* the dependency order, made checkable instead of assumed.
- **Property names and option values are the live ones**, verbatim, in the workspace's own language.
  A changeset that "cleans up" a property name is a changeset that will be rejected.
- **Show it as a readable summary, not raw JSON**, unless the user asks for the JSON or the change is
  big enough that the structure is the clearest way to show it. For a single record — mode A's normal
  case — the changeset collapses to one sentence: "vou criar X em Y com esses campos, ok?" Don't
  ceremonialize a one-record write with a JSON block.
- **Nothing is written until the user approves.** An approval covers that changeset; if the plan
  changes after feedback, show the revised one rather than partially applying the old.
- **If an op fails mid-apply, stop.** Report what was created, what wasn't, and what the remaining
  ops were — never continue past a failure hoping the rest lands, and never silently retry with an
  altered value.

---

## Mode A — Capture (one record)

The fast path, and most real usage. One record, one write, no ceremony.

1. **Resolve the destination.** Exactly one database, from the map. If the request is genuinely
   ambiguous between two ("isso virou um problema" — bug or feature request?), ask; don't guess.
2. **Check the minimum bar.** Does the request give enough to fill the record's real fields without
   inventing any? If not, ask one grouped question covering exactly what's missing. Don't create a
   half-filled record.
3. **Changeset (one line), approve, write.**
4. **Report** in one line: database, title, link.

## Mode B — Spec (an authored document)

For records that are documents, not properties: a PRD, a tech spec, an architecture writeup. Two
directions lead here, and saying which one this is, once, before writing, matters:

- **Forward** — the thing is substantial enough to write up before or alongside building it. Ground
  it in the actual codebase the way `plan-feature`'s research step would; a spec detached from what
  the system already does is worse than none.
- **Backward** — `document-feature`'s triage called for a tech-spec entry for a decision already
  shipped. Ground it in the final implementation, and note explicitly where the shipped result
  diverged from any earlier plan.

**When the project already keeps that document in its own repo** (a `docs/spec/` or `docs/adr/`
file written by `plan-feature` or `write-adr`), the repo file is the source of truth and this mode
does **not** copy its body into the tracker. Create the record with its title, category, relations
and a short summary plus a link back. Two full copies of one document diverge within weeks, and the
tracker copy is the one that silently goes stale.

If the request is still fuzzy at the "what exactly are we building, and for whom" level, that's
`scope-feature`, not this — run it first and come back with its one-pager. Then:

1. **Clarify, in one short batched pass:** what decision must this document settle, who's the
   audience, and does it link to an existing roadmap item or does one need creating separately. This
   is lighter than `scope-feature`'s pass — it's about what the *document* says, not what the
   *feature* is.
2. **Follow the mandatory body structure** documented in the tracker map for that database, exactly.
   Never invent a structure; never drop a required section — write the project's own equivalent of
   "não aplicável neste caso" under it rather than omitting the heading.
3. **Changeset, approve, write** — real content with the depth the audience needs, not a stub.
4. **Report:** database, title, link; and if this came from `document-feature`, confirm back that the
   artifact it called for now exists.

## Mode C — Plan (a full cycle)

Creating a new cycle together with the items and tasks that belong to it.

1. **Build the changeset in dependency order** — the cycle record first, then whatever the relation
   graph shows hanging off it (typically roadmap items, then tasks, then bugs/feature requests), each
   referencing the ones above by `$ref`. Only databases the map shows as chained together belong
   here; standalone databases are mode A.
2. **Fill every select/status/multi-select from the live schema**, exact spelling and language. Where
   the project's convention calls for it, a task's description carries a brief technical explanation,
   who asked for it, and a suggested branch name.
3. **A roadmap item that needs a real spec** — authored prose, not an empty linked record — hands off
   to mode B for that page. This mode may create the linking relation once the page exists; it never
   authors spec content inline.
4. **Approve, then apply** through the adapter, in order.
5. **Mirror locally** to the project's `sprints/YYYY-MM/sprint-<n>.md`, following the project's own
   sprint template. This Markdown is a genuine repository artifact — the exception to the
   act-don't-dictate rule, and not a substitute for the write that already happened.
   - If a project deliberately keeps this mirror *outside* its own repo (its deployed copy of this
     skill will say so), never hardcode that root as an absolute path when the project is used from
     more than one machine: resolve it from a project-specific environment variable, verify it's set
     and points at an existing directory, and ask once if it's missing rather than falling back to
     another machine's path.
6. **Commit the mirror** immediately, per the project's `git-workflow.md`, in that project's own
   commit format and language.
7. **Report:** every record created, with links, plus confirmation the mirror was written and
   committed. The user should never have to go searching for what was just made.

## Mode D — Status (read-only)

**This mode never writes.** Not a fix, not a "while I was there," not even an obviously-correct
one-field correction. It reports, and a write only happens if the user then asks for one — which is a
fresh trip through mode A, B or C.

1. **Resolve and state the scope** before querying: the active cycle; overdue or unassigned tasks;
   stalled bugs; requests awaiting a decision; confirmed ideas that never became items; or — for a
   general "como tá o projeto" — all of them, summarized rather than dumped.
2. **Query filtered**, scoped to what step 1 resolved. Don't pull a whole database to filter locally
   when the tool supports a real filter, and don't read databases outside the resolved scope.
3. **Cross-check the idea backlog.** Whenever the scope includes the brainstorming/ideas database,
   check every confirmed entry against the roadmap and task databases for a match. An idea confirmed
   and never promoted is the one finding nothing else in the workspace surfaces on its own — in most
   setups that database has no relation wiring it to the rest, so only an explicit cross-check finds
   it.
4. **Report by urgency, not by database:**

```markdown
## Status — [escopo]

### Precisa de atenção
- [achado, com link direto pro registro]

### Ideias confirmadas sem item correspondente
- "[ideia]" — confirmada em [data], sem roadmap/task ainda. Promover?

### Panorama geral
- [rollup do ciclo, contagens, o que for relevante ao escopo — breve]
```

Omit a section entirely when it has nothing in it; an empty "Precisa de atenção" is worse than no
heading at all.

---

## After acting: look one step ahead

A literal executor stops when the request is satisfied; a PM doesn't. After a write, consider —
briefly, not as a recited checklist — whether something obvious is worth surfacing: several bugs
logged in one sitting might warrant a status pass; a task created with no cycle relation while an
active cycle clearly exists is worth one question; a confirmed idea surfaced in mode D is worth
offering to promote. Keep it to what's genuinely relevant to what just happened. Never promote,
link, or create anything from one of these suggestions without an explicit yes.

---

## Adapter — Notion

**The only section that names concrete tools.** Everything above is written against the abstract
operations below; this maps them onto the Notion MCP. Replacing the tracker means rewriting this
section and each project's `context/TRACKER.md`, and nothing else.

| Abstract operation | Notion MCP |
|---|---|
| Confirm workspace scope | `notion-get-teams`; scoped `notion-search` when a name is ambiguous |
| Verify a database's live schema | `notion-query-data-sources` |
| Find a page or database by name | `notion-search` — prefer it over reading a database as a plain indexed source; accented or spaced names in a non-English workspace reject easily |
| Create a record | `notion-create-pages` against the resolved database ID |
| Update a record | `notion-update-page` |
| Query records with a filter | `notion-query-data-sources` with the filter, not a full read |

Notion-specific cautions that have already cost time:

- Write properties by their immutable internal IDs, not display names, wherever the call accepts
  both.
- A workspace holding more than one project's teamspaces makes step 0's scope confirmation load-
  bearing, not ceremonial.
- If the invoking tool has its own artifact/file-write convention, do **not** route mode C's local
  mirror through it — that file belongs in the project's repository tree, and a tool-specific artifact
  path will fail or write somewhere else. Write it as a plain repository file.
