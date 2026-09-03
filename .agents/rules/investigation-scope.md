# Investigation Scope and Token Discipline

These rules define how much exploration a task warrants before acting. They apply the same way regardless of which tool (Claude Code, Antigravity, or another) is driving the session, and regardless of stack — the depth of investigation must match the size of the change being made, not the size of the codebase.

---

## 0. Resolve the vocabulary before you search for it

When the request names a module, screen, or feature in everyday language ("as sugestões do admin", "a tela de SLA", "o painel da Direção"), resolve that name against the project's module index (`context/modulos/README.md`) *before* grepping. One small table read turns a vague noun into the actual routes, components, guards and table names to search for — and it names the ambiguities, which a grep can't do.

- **Index first, then one map, then the code.** Read the index; open only the one module map it points at; then search. Never load every module map "to have context" — that's the exact waste rule 2 below exists to prevent.
- **A map is a pointer, not a source.** It tells you what to grep and where to look. The code is still the truth: if what you read contradicts the map, the code wins and the map gets corrected (`map-module`), not trusted.
- **No index, or the module isn't in it:** say so in one line and go straight to grep. A missing map is a normal state, not a blocker — and a module found to be unmapped is worth mentioning at the end so it can be mapped later.
- **When the index shows an alias pointing at two modules,** ask which one rather than picking. That collision was recorded deliberately, precisely so it gets asked instead of guessed.

---

## 1. Grep before you read

Before opening a file end-to-end, search for the specific symbol, class name, or user-visible string named in the request. Read only the surrounding lines needed to understand that spot — not the whole file — unless you're about to change a shared component's public contract (props, an exported function's signature), in which case reading it in full is justified.

---

## 2. Don't read a file "just in case"

A file is fair game to open only once there's a concrete reason tied to the task — not because it shares a name, a folder, or a topic with the target. Before opening a sibling page, a spec/PRD, or a data dictionary, be able to state in one sentence why it's needed for *this* change. If the answer is "to be thorough," that's not a reason — skip it.

- Specs, PRDs, and feature docs are for schema changes, new features, or when behavior is genuinely ambiguous — not for a pure style, layout, copy, or one-line logic fix.
- A file that merely resembles the target (same feature area, similar name) is not the target until confirmed by a grep hit or an explicit mention in the request.

---

## 3. Resolve ambiguity by asking or stating an assumption — not by reading everything

If a request could plausibly point at two or more components (e.g. "the preview modal" could mean an image lightbox or an unrelated detail panel that also happens to preview something), don't silently read every candidate in full to disambiguate. Instead:
- Grep for the distinguishing symptom described (a component pinned to one side of the screen, a specific class name, specific copy) — this usually resolves it in one search.
- If it's still genuinely ambiguous after that, say which one is being assumed and why in one line, or ask.

---

## 4. Match validation to the change's footprint

- Scope the sanity check to the part of the stack that actually changed (frontend-only vs. backend-only vs. both) rather than always running the project's full boot/build sequence — see the project's own `git-workflow.md` for the exact scoped commands.
- Never run the automated test suite as part of a normal coding/fix cycle unless the project's own rules say tests are part of that cycle — running the full suite "to be safe" during a scoped fix is exactly the kind of extra work this rule exists to prevent.
- Reading a test file in full to check for breakage is only needed when an exported symbol's name or shape changed. A rename-only change can usually be confirmed with a grep for the old symbol across the test suite instead of opening the whole file.

---

## 5. Report scope honestly

When reporting what was done, don't imply the change was broader than the diff — if only one component was touched, say so plainly rather than describing exploratory reads as if they were all necessary steps of the fix.

---

## 6. Don't repeat a verification command without a state change

Running the same check twice in a row (a linter, a build, a test run) with nothing edited in between produces the same result at the cost of a second round trip — it isn't extra rigor, it's a wasted call. Run each verification command once per batch of edits; only run it again if a file it covers actually changed since the last run.

---

## 7. Batch bookkeeping tool calls

Task-tracking/todo-list tools exist to record state, not to narrate every micro-step. Update a task list in as few calls as the tool allows — one call covering several items finished together, not one call per item. A string of many single-item bookkeeping calls in a row is a sign the granularity is wrong, not a sign of thoroughness — it costs real tool-call/token overhead for zero improvement in the actual result.
