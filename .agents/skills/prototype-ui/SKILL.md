---
name: prototype-ui
description: >
  ⚠️ STUB — NOT YET CONFIGURED. Builds and iterates on screens inside a standalone React +
  Tailwind sandbox project (no Laravel, no Inertia, no real backend) that mirrors
  ObservaTur's visual design system using mocked data. Do not use until the sandbox project
  is created and configured. Once ready, remove this warning and complete the sections
  marked [TO FILL IN].
license: project-specific
---

# Prototype UI — ObservaTur

> ⚠️ **This skill is incomplete.** The prototyping sandbox environment does not exist yet.
> Complete the sections marked `[TO FILL IN]` before use.

## What this skill will do (once configured)

Build and iterate on screens in a standalone React + Tailwind project, fully isolated from Laravel. Mocked data only. No backend, Inertia, Ziggy, Hashids, or test rules apply — this is visual exploration. Visual fidelity must match the real app exactly.

## Required Setup

### 1. Create the sandbox project

```bash
# [TO FILL IN] — sandbox project path and name
# Suggestion: observatur-ui-sandbox/ as a sibling of observatur/
npm create vite@latest observatur-ui-sandbox -- --template react
cd observatur-ui-sandbox
npm install tailwindcss @tailwindcss/forms lucide-react leaflet react-leaflet react-router-dom
```

### 2. Configure design tokens

Once the sandbox exists, document here:
- [TO FILL IN] — ObservaTur's color palette (extract from the real project's `tailwind.config.js`)
- [TO FILL IN] — fonts
- [TO FILL IN] — base layout structure (admin sidebar, public header, etc.)

### 3. Sandbox path

```
SANDBOX_PATH=[TO FILL IN]  # absolute path to the sandbox project
```

## Rules Suspended During Prototyping

(Intentionally — nothing here ships to production)
- Hashids, Ziggy, FormRequest, RBAC, strict componentization, tests

## What Is NOT Suspended

- Visual fidelity (colors, typography, spacing, Lucide icons)
- Responsiveness
- Basic accessibility
- Map behavior (Leaflet with mocked data)

## When Ready

Remove the warning block above, fill in the sections, and write out the full operational process.
