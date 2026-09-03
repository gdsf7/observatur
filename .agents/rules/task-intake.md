# Task Intake — Minimum Bar for Task-Initiating Prompts

This rule governs the first message of a new task that asks for an actual change — not a question, not a mid-conversation follow-up, and not a message already delivered in a structured handoff format (e.g. `prepare-agy-handoff`'s output). It applies the same way regardless of which tool is receiving the message.

---

## 1. What counts as sufficient

A task-initiating message is sufficient if it lets you identify, without guessing:
- **(a) Location** — the page, route, file, or component, whenever the requester could reasonably know it.
- **(b) The concrete trigger or current behavior** (for a bug) — or the desired shape/scope (for a feature or refactor).
- **(c) The expected or desired outcome.**
- **(d) Any explicit constraint** — "don't touch X," "preserve behavior Y."

Judge the message *and any attachment together*, not the prose alone. A screenshot with a full stack trace and a file:line reference may already answer (a) and part of (b) on its own — that's sufficient, even with very little accompanying text.

---

## 2. What's insufficient

- "Tá dando esse erro aqui, conserta" plus a screenshot, with no page named and nothing in the image that pins down a location, does not meet the bar — the screenshot shows a symptom, not a location.
- "Isso não tá funcionando direito" with no page or component named.
- "Melhora essa tela" with no screen named and no concrete complaint about what's wrong with it.

The common failure shape: a message that names a *symptom* but not a *location*, or names a *desire* but not a *scope*.

---

## 3. On an insufficient task-initiating message: ask, don't explore to compensate

Do not open the codebase to reconstruct the missing pieces by guessing — that is exactly the token-expensive path `investigation-scope.md` exists to prevent, and guessing wrong here means the eventual fix targets the wrong component. Instead, ask one grouped clarifying question covering exactly the missing minimum-bar fields, referencing whatever the attachment already shows.

Example: "O print mostra um erro de [X] — em qual página/rota isso acontece, e o que estava sendo feito imediatamente antes?"

This is a stricter, generalized version of the `debug-bug` skill's Step 0 ("get a real reproduction before touching anything") — extended here to cover feature requests and refactors too, not just bugs, and to apply as a gate before any exploration starts rather than as a step inside one specific skill.

---

## 4. A superficial feature idea is not license to improvise — route it

Some task-initiating messages *do* meet the bar in §1 (a location or area is named, the desired outcome is clear) but describe the scope at a purely business/idea level — no data model, no specific files, no technical layers named — for a change that plausibly touches more than one layer (data + backend + frontend) or is otherwise non-trivial. Don't treat "the message was clear enough to act on" as license to improvise the technical shape inline, one exploratory step at a time, burning tokens on ad hoc design decisions as you go.

Apply the project's own `plan-feature` skill's Step 0 criteria here: if this is the kind of change that skill says deserves a plan, invoke it instead of designing the architecture in conversation. This is what makes the "plan vs. improvise" choice deterministic instead of inconsistent from one session to the next — the trigger is the shape of the request (idea-level scope, multi-layer or non-trivial change), not whether the user happened to say the word "plan."

If the idea-level scope is *itself* ambiguous at the business level — not just lacking technical detail, but leaving open who it's for, what exactly should happen, or what "done" looks like — and especially when it originated from a raw ticket or a stakeholder who isn't present in this conversation, run `scope-feature` first. Resolve the business ambiguity there, then hand the resulting brief to `plan-feature` for the technical pass. Don't let `plan-feature`'s own Step 1.5 absorb business-level questions that should have been settled first — keep the two passes separate.

## 5. Exceptions

- Read-only questions ("why does X happen," "explain Y," "what would it take to...") are not task-initiating in this sense — answer them directly, no gate applies.
- A message already in a structured/ticket shape — a bug report with location + trigger + expected/actual, or a `prepare-agy-handoff`-style spec — is sufficient by construction. Don't demand more detail than the format already provides.
- A very small, self-evidently scoped request ("rename this button's label from X to Y in file Z") doesn't need a full breakdown — the message itself already is the full spec.
- **Explicitly invoking a skill by name** ("run `test-code`," "prepare the PR," `/prepare-pr`) never triggers this gate, regardless of how little else the message says. The named skill owns its own scope resolution (e.g. `test-code`/`code-review`'s branch-vs-context Step 0, `prepare-pr`'s current-branch default) — asking the location/trigger/outcome questions this rule would otherwise ask is redundant with what the skill already resolves itself, and would just add a clarification round the skill doesn't need.
