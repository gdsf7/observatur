# Tracker Map — Template

This is a **template**, not a real map — no project's actual database IDs or property shapes live here, on purpose. Real Notion database IDs are live infrastructure identifiers specific to one team's workspace; they belong in the project's own `context/TRACKER.md`, never in `_canonical/`, where they'd leak one project's private workspace details into every other project that copies these skills.

When setting up the `pm` skill for a project for the first time, copy this shape into that project's own `context/TRACKER.md` and fill it in against the project's real, currently-configured workspace — don't guess IDs or property names. State at the top **which tool** this map describes (Notion, Linear, Jira, …): the `pm` skill's methodology is tool-agnostic and its adapter section is what bridges to the concrete tool, so the map has to say which one it's describing.

## Workspace scope — hard precondition, not a suggestion

State explicitly which teamspace this project's databases belong to, and note that every operation for this project MUST target only databases in that teamspace — never a similarly-named database that turns out to belong to a different one. If there's ever ambiguity, verify with a team lookup and/or a scoped search before writing.

```
Teamspace: [TO FILL IN]
```

## Database map

List every database the workspace actually has, not just the ones an initial skim of "sprint planning" suggests — a full export/screenshot of the workspace sidebar is the reliable way to catch databases a narrower request would miss (this is exactly how `Projetos` and `Sessão de brainstorming` were caught late in one project's setup — neither showed up until the full sidebar was checked).

| Database (project's own name) | Database ID | Title property |
|---|---|---|
| [Sprints DB] | [TO FILL IN] | [TO FILL IN] |
| [Roadmap DB, if tracked separately] | [TO FILL IN] | [TO FILL IN] |
| [Tasks DB] | [TO FILL IN] | [TO FILL IN] |
| [Engineering tech specs / PRD DB, if used] | [TO FILL IN] | [TO FILL IN] |
| [Bugs/issues DB] | [TO FILL IN] | [TO FILL IN] |
| [Feature requests DB, if separate from bugs] | [TO FILL IN] | [TO FILL IN] |
| [Meeting notes DB, if tracked] | [TO FILL IN] | [TO FILL IN] |
| [General/standalone documents DB, if separate from tech specs] | [TO FILL IN] | [TO FILL IN] |
| [Projects DB, if tracked separately from Roadmap] | [TO FILL IN] | [TO FILL IN] |
| [Brainstorming/idea-funnel DB, if used] | [TO FILL IN] | [TO FILL IN] |

## Detailed properties (last confirmed shape)

For each database above, document every property the skill family actually writes to — name, type, and (for select/status/multi-select) the exact, currently-valid option values in the schema's own language and spelling, including anything that looks like a typo or an odd value (e.g. a color name mixed into a size scale) — if it's genuinely in the live database, it's not a documentation error and must not be "corrected" away. This section goes stale the moment someone edits the Notion schema by hand; re-confirm against the live schema (per each skill's own Step 1) rather than trusting this file blindly, and update it here once a drift is confirmed.

```
### [Database name] (`[database ID]`)
- [Property name] ([type]) — [notes, valid options if select/status]
```

## Relation graph

Document which databases have `relation` properties to each other, and which are standalone. This is what `sprint-notion` uses to decide its dependency-creation order, and what tells `notion-capture`/`notion-spec` they never need to create anything else first.

```
[Chain databases, if any — e.g. Sprints -- Tasks, Sprints -- Roadmap -- Tech specs]

[Standalone databases — no relation property to anything else in the workspace]
```

## Mandatory page-body structures (if any database requires one)

Some databases (typically the tech-spec/PRD one) may require a fixed section structure in the page body itself, not just properties. Document it here exactly — `notion-spec` follows this verbatim rather than improvising a structure per page.

```
[Database name]:
## Section 1
## Section 2
...
```

## Conventions

- **Field language:** [TO FILL IN — Portuguese, English, whatever this project's workspace actually uses. Match it exactly; don't translate.]
- **Naming patterns:** [TO FILL IN — e.g. how sprint names are structured, task-title conventions.]
- **Anything else this project's schema does that isn't obvious from the property list alone.**
