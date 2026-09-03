# UI Standards — Universal Audit Matrix

These are constraints, not suggestions: every screen a project ships is expected to satisfy them. This file is the reference `create-ui`'s Audit mode and `audit-ui` check against — deterministic, evidence-based, never scored on taste ("looks nice/ugly"). Every deduction cites a file and line.

The concrete class names and file extensions in the examples below (Tailwind utility classes, `.jsx`/`.tsx`) reflect the stacks this matrix was distilled from. Adapt them to the target project's actual styling system and file conventions — the 10 vectors and the discipline behind them are what's universal here, not the specific class names.

## Scope of an audit run

State which of these three is being run before starting:

1. **Deep dive** — one specific file or component, inspected line by line.
2. **Branch/diff** — only the UI files changed on the current branch, to catch regressions before merge.
3. **Global sweep** — the whole frontend source tree, hunting for systemic violations.

## The 10 vectors

### 1. Invariant rules and screen architecture (critical)
This vector's specific checklist is stack- and project-specific — see the target project's own `frontend.md` for the concrete list (e.g. "no modals for create/edit," "no `window.confirm()`," "no untreated `any`," "no raw `fetch` outside the mutation hook"). What's universal is the discipline: whatever that project has declared an invariant, a violation here is always **critical**, never a suggestion.

### 2. Dark mode parity (critical)
- Does every light-background utility have its dark-mode pair?
- Does every dark text color have its light-mode pair and vice versa?
- Do borders/dividers have their dark-mode pairs?
- Do inputs and table rows keep contrast in dark mode?

### 3. Design tokens
- Do buttons/inputs/cards/badges use the project's own token classes or component library, not loose/ad-hoc styling?
- Buttons: consistent radius, semantic color, proportional padding?
- Inputs: visible focus ring, adaptive background, standard label typography?
- Cards: soft border, subtle shadow, balanced padding?
- Status badges: correct semantic color (success/warning/error/neutral) with contrast calibrated in both themes?

### 4. Interface states — zero blank screens
- Structured skeleton loader present during load, mirroring the real layout (not a lone spinner)?
- Empty state with icon, title/message, explanation, and CTA when a list/search returns nothing?
- Error state with recovery (a "Try again" action) when a fetch fails?
- Validation errors rendered directly under their input?

### 5. Visual hierarchy and explicit navigation
- Explicit "Back" link/button on every create/edit/detail page?
- Exactly one primary CTA per view?
- Clear `h1`, contextual description present?

### 6. Accessibility (WCAG 2.1 AA)
- Minimum 4.5:1 contrast for secondary text/captions in both themes?
- Touch targets at least ~36px desktop, ~44px mobile?
- Inputs have an associated `label`/`aria-label`?
- Visible focus rings on focusable elements?

### 7. Defensive UI and data robustness
- Do nullable fields have a fallback (never a raw render of a value that can be `null`/`undefined`)?
- Does long text in tables/cards get truncated with a full-value tooltip, rather than wrapping without limit?
- Is currency/date formatting locale-safe and guarded against invalid input?

### 8. Responsiveness
- Do stat/card grids break progressively across breakpoints?
- Are data tables wrapped in a horizontal-scroll container?
- Do headers/action bars collapse to vertical on mobile?

### 9. Micro-interactions and form feedback
- Submit buttons disabled + spinner while processing?
- Hover/click transitions present on interactive elements?
- Table rows have a subtle hover state?

### 10. Icons and asset consistency
- One icon set used exclusively — no mixed icon sets or arbitrary inline SVGs?
- Icon sizes follow the project's standard scale?

## Scoring

Start at 100, deduct per finding. The exact point values are a project-level calibration decision (the weight of vector 1's project-specific invariants especially varies by project), but the shape holds everywhere:

| Deduction | Violation class |
|---|---|
| -20 | Critical invariant-rule violation (project-specific, per vector 1) |
| -15 | Broken dark mode / fixed colors with no dark-mode pair |
| -15 | Another critical invariant-rule violation |
| -10 | Inline subcomponent that should be extracted, or a similarly-weighted structural violation |
| -10 | Missing skeleton loader or empty state |
| -10 | Missing explicit "Back" button on a dedicated page |
| -5 | Missing defensive UI (no truncation, no null fallback) |
| -5 | Form button with no processing/spinner handling |
| -5 | Inline styles or ad-hoc CSS instead of the project's token system |
| -3 | Missing transitions/micro-interactions on interactive elements |

Bands: 🟢 90-100 Excellent · 🟡 75-89 Good (fixes recommended) · 🟠 55-74 Regular · 🔴 <55 Critical.

## Report template

Follow this structure — the audit's value is in being comparable run to run, not creatively formatted.

```markdown
# UI & Frontend Audit Report — [Project]

## 1. Executive summary
- Component/screen analyzed: `[File](relative/path/to/File)`
- UI Health Score: [XX / 100] ([band])
- Invariant compliance: [100% compliant / ⚠️ violations found]
- Dark mode support: [Full / Partial / Absent]
- Screen architecture: [Compliant / ❌ violates a project invariant]

## 2. Non-conformance matrix

| ID | Vector | Finding | Severity | File / line | Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| UI-01 | Invariants | [violation] | 🔴 Critical | `path/to/File:NN` | [what breaks] |
| UI-02 | Dark mode | Missing dark-mode variant on listing card | 🔴 Critical | `path/to/File:NN` | White background blinds users in dark theme |

## 3. Findings in detail, with patches

### 🔴 [UI-01] <title>
- Vector: <name> (Vector N)
- Severity: <level>
- Location: `[File](path#Lline)`
- Problem: <what's wrong>
- Required fix: <concrete instruction>
- Before/after code block if a patch was written.

## 4. Action plan
Numbered list of concrete next fixes, ordered by severity.
```

Do not apply the patches automatically unless the user explicitly asks for that in the same request — an audit's job is to report, not to silently rewrite code.
