---
name: audit-ui
description: Deep UX/UI quality audit of one or more React screens — goes beyond code-compliance (that's `create-ui` Audit mode's job) into actual experience quality: contrast legibility in both themes, WCAG 2.1 AA accessibility, responsiveness, performance perception, defensive UI coverage, and visual hierarchy. Use when asked to "audit this screen," "is this screen accessible?", "check responsiveness," "review the UX," or when running a project-wide quality sweep. Produces a scored report per screen with actionable findings and patches.
license: MIT
---

# Audit UI

## Purpose and boundary

`create-ui` (Audit mode) answers: **"does this screen follow the project's code rules?"**
This skill answers a different question: **"is this screen a good, accessible, usable experience?"**

The two are complementary — code conformance and UX quality are not the same thing. A screen can be perfectly rule-compliant and still have illegible text in dark mode, an inaccessible form, or invisible keyboard focus states. This skill catches what a pattern checklist cannot.

**What this skill does NOT do:**
- Check that the correct component tokens are used (`create-ui` Audit mode does that).
- Check TypeScript correctness or mutation patterns — those are `code-review`'s domain.
- Fix code automatically — it reports, with patches ready to apply. Applying patches requires explicit user instruction.

**Stack note:** the concrete class names, file extensions, and component patterns used as examples below (Tailwind utility classes, `.tsx`, React `Context`) reflect the stack this skill was authored against. Adapt them to the target project's actual UI stack and styling system — the vectors, WCAG thresholds, and scoring model are what's universal here, not the specific class names.

---

## Step 0: determine scope and mode

Before reading any file, resolve two things independently: **scope** and **mode**.

### Scope

| Signal in the request | Scope |
|---|---|
| One named file, component, or page | **Single-screen** — inspect that file line by line |
| Feature name, route prefix, or module (e.g. "the Leads module") | **Module** — all `.tsx` files under that module's directory |
| "All screens," "the whole frontend," "project-wide" | **Global sweep** — all of `frontend/src/pages/` |

### Mode

The mode controls which vectors run and how the score is calculated. It is inferred from the request — no explicit flag required.

| Signal in the request | Mode | Vectors |
|---|---|---|
| "audit this screen," "check accessibility," "review the UX," "is this responsive?" | **Standard** | V1–V6 (total: 100pts) |
| "essa tela tá feia," "por que isso parece estranho," "something looks off," "o design tá ruim" | **Aesthetic** | V7 only (no score, qualitative report) |
| "full audit," "audit tudo," "complete audit," "audit + design" | **Full** | V1–V7 (total: 100pts, redistributed) |

State the resolved scope **and** mode before starting. For global sweeps, produce one report section per screen — do not merge findings across screens into a single score.

---

## Step 1: gather context before judging

For each screen in scope:

1. Open the file fully — never audit a file you have not read completely.
2. Note the file path, the route it maps to, and whether it is a listing, create/edit, detail, or dashboard screen.
3. Check whether a corresponding `dark:` class pattern exists for every visible element — not just "dark mode is enabled" but "this specific surface works in dark mode."
4. For global sweeps: list every target file first, then audit each one in order. Do not skip files.

---

## Step 2: the audit vectors

Score each vector independently. Every deduction must cite a **file and line number** — no vague claims. Which vectors apply depends on the mode resolved in Step 0.

### Vector 1 — Contrast and legibility (both themes)

This is not about whether dark mode *exists* — it is about whether both modes produce *readable, non-obstructive* output.

- **Text contrast:** body text must meet WCAG AA (4.5:1 body, 3:1 large text >= 18pt/14pt bold). Secondary/muted text (`text-slate-400`, `text-gray-500`) must also pass — these are common failures.
- **Dark mode legibility:** check that dark backgrounds do not make text disappear, icons do not blend into the background, borders remain visible, and colored badges retain enough contrast in both themes.
- **Light mode legibility:** the same logic applies in reverse — white cards on white backgrounds, grey text on light surfaces.
- **Focus indicators:** focus rings must be visible in both themes (not just present in code, but actually visible against the background they appear on).

### Vector 2 — Accessibility (WCAG 2.1 AA)

Check these, in this order:

1. **Semantic structure:** is there an `<h1>` on every page? Do heading levels follow hierarchy (`h1` -> `h2` -> `h3`)? Are page regions wrapped in semantic landmarks (`<main>`, `<nav>`, `<section aria-label="...">`)? A flat tree of `<div>` elements with no landmarks is a failure here.
2. **Keyboard navigation:** can every interactive element (buttons, links, selects, inputs, modal triggers) be reached and activated with `Tab` / `Enter` / `Escape`? Are modals trapping focus correctly? Is focus returned to the trigger element after a modal closes?
3. **Form labeling:** every `<input>`, `<select>`, `<textarea>` must have an associated `<label>` (explicit `htmlFor`/`id` pair) or an `aria-label`. A placeholder is not a label.
4. **ARIA:** `aria-required`, `aria-invalid`, `aria-describedby` on fields with validation. `aria-live` regions for toast/notification feedback. Buttons that only contain icons must have `aria-label`.
5. **Touch targets:** minimum `h-9` (36px) on desktop, `44px` on mobile. Small icon-only buttons inside table rows are a common failure.
6. **Images and icons:** decorative icons get `aria-hidden="true"`. Meaningful icons (standalone, no adjacent label) need `aria-label`.

### Vector 3 — Responsiveness

- Stat/card grids must break progressively: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.
- Tables must be wrapped in `overflow-x-auto` — any table that can overflow horizontally without a scroll container is a failure.
- Action bars and page headers must stack vertically on narrow viewports — a row of three buttons that collapses to one pixel wide is a failure.
- Modal widths must be responsive (`w-full max-w-lg mx-auto`), not fixed pixel values.
- Form fields must be `w-full` inside their grid column, not fixed-width.

### Vector 4 — Performance perception

This is not about bundle size analysis — it is about what the user *experiences* while the screen loads and mutates.

- **Skeleton loaders:** the loading state must mirror the real layout (same number of rows, same card shapes). A lone spinner in empty space is a failure.
- **Optimistic updates:** for fast mutations (status toggles, inline edits), is there an optimistic update, or does the UI freeze until the round-trip completes?
- **Re-render discipline:** does the component subscribe to a Context slice it does not fully use, causing unnecessary re-renders? (Check `useContext` calls — if the component only needs one field from a large context, note it as a recommendation, not a critical finding.)
- **Lazy loading:** for screens with large datasets, is there pagination or virtualization? A listing screen that fetches 500 rows and renders all of them is flagged here.

### Vector 5 — Defensive UI coverage

The database *will* return null, empty arrays, and malformed dates. Every rendering path must survive it:

- **Null/undefined fields:** every nullable field displayed must have a fallback (`?? '-'`, `?? 'Nao informado'`). Raw `{item.campo}` on a nullable field is a failure.
- **Empty list state:** a listing that can return zero items must render an explicit empty state (icon + message + CTA), not a blank table or blank page.
- **Error state:** if the fetch fails, the screen must show an error message and a "Try again" action. A white screen or a perpetual skeleton is a failure.
- **Long text overflow:** text fields in table cells or cards that can hold arbitrary-length strings must use `truncate` + `title={fullValue}` or `line-clamp-*`. Wrapping without limit is a failure.
- **Currency and date safety:** `toLocaleString('pt-BR', ...)` wrapped in a null check, `new Date(iso)` inside a try/catch. Raw `.toFixed(2)` on a nullable number is a failure.

### Vector 6 — Visual hierarchy and UX clarity

*(Standard and Full modes)*

Only flag things that have a clear, articulable UX impact. No taste-based findings.

- **Primary CTA discipline:** there must be exactly one visually dominant action per screen. Two equally-styled primary buttons competing for attention is a failure.
- **Information hierarchy:** is the most important information visually prioritized? (e.g. a KPI dashboard where every stat card has the same visual weight as every other one — no hierarchy.)
- **Cognitive noise:** are there visible UI elements with no clear purpose? Tooltips missing from icon-only controls? Labels that say "Field 1," "Field 2"?
- **Action feedback:** does every user action produce immediate feedback? A form submit that goes quiet for 2 seconds with no visual change is a failure here.

### Vector 7 — Visual design principles

*(Aesthetic and Full modes only — does NOT activate in Standard mode)*

These are the codified principles designers use to evaluate whether a screen "looks good." They are subjective in the sense that they involve judgment, but they are not arbitrary — each maps to a named principle with a concrete rationale. "I don't like it" is not a finding here; "this violates Gestalt proximity" is.

Every finding must name the violated principle, show its location, and explain the concrete perceptual impact on the user.

- **Gestalt — Proximity:** elements that are related must be visually closer to each other than to unrelated elements. A label spaced 16px from its input but only 8px from the next field's input is a proximity violation.
- **Gestalt — Similarity:** elements that behave the same must look the same. Three action buttons with different sizes, weights, or colors for no semantic reason confuse the user's mental model.
- **Gestalt — Figure/ground:** the content (figure) must read clearly against the background (ground). A card on a background of the exact same lightness collapses figure and ground.
- **Visual rhythm:** spacing must follow a consistent scale (4px/8px grid). Arbitrary values (`margin: 13px`, `gap: 7px`, `padding: 11px`) break rhythm and make the layout feel unpolished even when correct. Flag any spacing value that does not belong to the 4/8px grid.
- **Typographic contrast:** a heading and its subheading must differ by at least one full step in either size (minimum 4px difference) or weight (e.g. `font-bold` vs `font-medium`). Two lines of nearly identical text with no visual hierarchy is a failure.
- **Color palette coherence:** a screen should use no more than 3–4 semantic colors (primary, danger, success, neutral). More than that without clear semantic purpose creates visual noise. Also flag multiple near-identical gray tones on the same surface if they are not from the design token scale.
- **Visual weight balance:** is the overall composition balanced — not necessarily symmetrical, but intentionally weighted? A header that occupies 40% of the viewport height on a content-heavy screen is a failure. So is a sidebar with three heavy panels leaving the main content visually orphaned.
- **Alignment:** interactive and content elements must align to an implicit grid. Buttons, labels, and inputs that are each offset by different amounts from the left edge look unfinished.

---

## Step 3: scoring

Apply deductions per finding within each vector, then sum to get the screen total. Which table to use depends on the mode resolved in Step 0.

### Standard mode (V1–V6) — total: 100pts

| Vector | Max | Deductions |
|---|---|---|
| V1 — Contrast and legibility | 20 | -10 text below WCAG AA; -5 focus ring invisible in one theme; -5 icon/badge illegible |
| V2 — Accessibility | 25 | -10 missing semantic structure; -5 unlabeled form field; -5 keyboard trap/nav broken; -5 missing aria on interactive element |
| V3 — Responsiveness | 15 | -8 table missing overflow-x-auto; -4 grid not progressive; -3 action bar not stacking |
| V4 — Performance perception | 15 | -8 blank/spinner-only loading state; -4 no pagination on unbounded list; -3 unnecessary context subscription |
| V5 — Defensive UI | 15 | -5 nullable field without fallback; -5 no empty state; -5 no error state |
| V6 — Visual hierarchy | 10 | -5 multiple competing primary CTAs; -3 no action feedback; -2 icon-only control without tooltip/aria-label |

### Full mode (V1–V7) — total: 100pts

V7 carries 13pts. The remaining 87pts are distributed across V1–V6 (each vector reduced slightly to absorb V7's weight — V6 takes the largest cut since V7 covers adjacent territory).

| Vector | Max | Deductions |
|---|---|---|
| V1 — Contrast and legibility | 18 | -9 text below WCAG AA; -5 focus ring invisible in one theme; -4 icon/badge illegible |
| V2 — Accessibility | 22 | -9 missing semantic structure; -5 unlabeled form field; -4 keyboard trap/nav broken; -4 missing aria on interactive element |
| V3 — Responsiveness | 13 | -7 table missing overflow-x-auto; -4 grid not progressive; -2 action bar not stacking |
| V4 — Performance perception | 13 | -7 blank/spinner-only loading state; -4 no pagination on unbounded list; -2 unnecessary context subscription |
| V5 — Defensive UI | 13 | -5 nullable field without fallback; -4 no empty state; -4 no error state |
| V6 — Visual hierarchy | 8 | -4 multiple competing primary CTAs; -2 no action feedback; -2 icon-only control without tooltip/aria-label |
| V7 — Visual design principles | 13 | -4 Gestalt violation (proximity/similarity/figure-ground); -3 visual rhythm broken (off-grid spacing); -3 typographic contrast absent; -2 color palette incoherent (>4 semantic colors or off-token grays); -2 visual weight imbalance; -1 alignment broken |

### Aesthetic mode (V7 only) — no numeric score

Aesthetic mode produces a qualitative report, not a score. For each finding: name the violated principle, cite the location, explain the perceptual impact. Group findings by severity: **Notable** (degrades the experience) and **Minor** (polish-level). End with a short "Why this screen feels off" paragraph synthesizing the findings into a plain-language design diagnosis.

### Score bands (Standard and Full modes)

- 🟢 **90–100** — Production-ready. Minor polish only.
- 🟡 **75–89** — Good. Fix recommended findings before next release.
- 🟠 **55–74** — Needs work. Block on critical findings before shipping.
- 🔴 **< 55** — Critical. Do not ship without addressing blockers.

---

## Step 4: report format

Use the template that matches the mode resolved in Step 0. For multi-screen runs, repeat the applicable template once per screen, then add a cross-screen summary (Step 5).

### Standard and Full mode report

```markdown
# UX/UI Audit Report — [Screen Name]
File: `[path/to/File.tsx]`
Mode: [Standard / Full]
Scope: [Single-screen / Module / Global sweep]

## Executive summary
- UX Health Score: [XX / 100] ([band emoji + label])
- Mode: [Standard (V1–V6) / Full (V1–V7)]
- Screens audited: [N] (omit for single-screen)
- Critical blockers: [N]
- Recommended fixes: [N]

## Score breakdown

Standard mode:
| Vector | Score | Max |
|---|---|---|
| V1 — Contrast and legibility | XX | 20 |
| V2 — Accessibility | XX | 25 |
| V3 — Responsiveness | XX | 15 |
| V4 — Performance perception | XX | 15 |
| V5 — Defensive UI | XX | 15 |
| V6 — Visual hierarchy | XX | 10 |
| **Total** | **XX** | **100** |

Full mode (add V7 row, adjust maxes per Step 3 table):
| Vector | Score | Max |
|---|---|---|
| V1 — Contrast and legibility | XX | 18 |
| V2 — Accessibility | XX | 22 |
| V3 — Responsiveness | XX | 13 |
| V4 — Performance perception | XX | 13 |
| V5 — Defensive UI | XX | 13 |
| V6 — Visual hierarchy | XX | 8 |
| V7 — Visual design principles | XX | 13 |
| **Total** | **XX** | **100** |

## Findings

| ID | Vector | Finding | Severity | Location | Impact |
|---|---|---|---|---|---|
| UX-01 | V2 — Accessibility | Input `email` missing associated label | Blocker | `LoginForm.tsx:34` | Screen reader users cannot identify the field |

## Detail and patches

### [UX-01] <title>
- **Vector:** <name>
- **Location:** `[File.tsx](path#Lnn)`
- **Problem:** <what is wrong and why it matters>
- **Fix:** <concrete instruction>
- **Patch:**

\```diff
- <before>
+ <after>
\```

## Action plan
Ordered by severity — fix blockers before recommended items:
1. [UX-01] ...
2. [UX-02] ...
```

### Aesthetic mode report

```markdown
# Design Review — [Screen Name]
File: `[path/to/File.tsx]`
Mode: Aesthetic (V7 only)
Scope: [Single-screen / Module / Global sweep]

## Notable findings
Issues that meaningfully degrade the experience:

### [D-01] <principle violated> — <short title>
- **Principle:** <Gestalt – Proximity / Visual rhythm / Typographic contrast / etc.>
- **Location:** `[File.tsx](path#Lnn)`
- **What the user perceives:** <concrete perceptual description — not "looks bad" but "the label reads as belonging to the next field, not its own input">
- **Fix:** <concrete instruction>

## Minor findings
Polish-level issues:
- [D-0N] ...

## Why this screen feels off
<2–4 sentence plain-language synthesis: what is the dominant design problem, which principle it traces back to, and what the net effect on the user's perception is. This is the "diagnosis" — skip it only if there are zero findings.>
```

---

## Step 5: multi-screen summary (module and global sweep only)

After the per-screen sections, add:

```markdown
## Cross-screen summary

| Screen | Score | Band | Blockers | Recommended |
|---|---|---|---|---|
| `LeadsIndex.tsx` | 82 | 🟡 Good | 0 | 3 |

### Systemic findings
Issues appearing in 3 or more screens — fix at the source (shared component or global CSS), not screen by screen:
- [pattern description] -> affects [N] screens -> fix in [shared file]

### Priority order
Which screen to fix first, and why:
1. ...
```

---

## Output discipline

- **Never apply patches automatically.** Report only, unless the user explicitly says "apply the fixes" or "fix it" in the same request.
- **Every finding cites a file and line.** No vague claims like "the form is not accessible."
- **No taste-based findings.** If you cannot articulate a concrete user impact, it is not a finding.
- **Distinguish blockers from recommendations.** Blockers are WCAG AA failures, blank screens, missing error states. Recommendations are things that meaningfully improve UX without being objectively broken.
- **Do not expand scope silently.** If you notice a problem in a file outside scope, note it in a short "Observed outside scope" section — name the file and the issue in one sentence. Do not investigate or open additional files to confirm it.
