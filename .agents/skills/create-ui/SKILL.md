---
name: create-ui
description: >
  Build, modernize, or audit React 18 + Inertia.js 2.x screens for ObservaTur (JSX only,
  Tailwind CSS, Leaflet maps where applicable). Use when creating a new page from scratch
  (admin listing, create/edit form, public city/indicator view), when restyling or
  modernizing an existing screen, or when running a UI compliance audit against the
  frontend rules. Produces production-ready JSX. Not for the design sandbox — this
  creates real screens in the actual observatur repo.
license: project-specific
---

# Create UI — ObservaTur

## When to use this skill
- "Build the X page"
- "Create the admin form for Y"
- "Modernize the Z screen"
- "Audit the admin panel UI"

---

## Before Writing Any JSX

1. Read `rules/frontend.md` — all conventions apply.
2. Read `context/DICIONARIO_DADOS.md` — understand what data the controller will pass as props.
3. Check what the controller currently renders (`Inertia::render(...)`) to understand the prop shape.
4. Check `resources/js/Layouts/` and `resources/js/Components/` — use existing layouts and components before creating new ones.

---

## Build Mode (New or Refactored Page)

### File placement
- Admin pages: `resources/js/Pages/Admin/[FeatureName]Page.jsx`
- Public pages: `resources/js/Pages/Main/[FeatureName]Page.jsx`
- Auth pages: `resources/js/Pages/NewAuth/[FeatureName]Page.jsx`

### Required patterns for every page

**Inertia page header:**
```jsx
import { Head, Link, useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
```

**Props — always Hashids-encoded IDs:**
```jsx
// The controller must send hashid, not id
export default function SpotEditPage({ spot }) {
    // spot.hashid is the encoded ID — use it in routes
    // Never: route('editSpot', { id: spot.id })
    // Always: route('editSpot', { hashid: spot.hashid })
}
```

**Forms — always useForm:**
```jsx
const { data, setData, post, put, processing, errors } = useForm({
    name: spot.name,
    city_id: spot.city_id,
    // ...
});
```

**Error display — always show field errors:**
```jsx
{errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
```

### Map pages (Leaflet)

Any page rendering a map must:
1. Parse coordinates to float before passing to Leaflet: `parseFloat(spot.lat)`
2. Guard against SSR — wrap `<MapContainer>` so it only renders client-side:
```jsx
import { useEffect, useState } from 'react';

const [isMounted, setIsMounted] = useState(false);
useEffect(() => setIsMounted(true), []);

{isMounted && (
    <MapContainer center={[lat, lng]} zoom={13}>
        ...
    </MapContainer>
)}
```
3. Import Leaflet CSS once, at the top of the file that first needs it (or in the layout).

---

## Audit Mode (Compliance Check on Existing Screens)

When asked to audit existing pages, score each screen against:

| Check | Rule |
|---|---|
| No raw IDs in route calls | `frontend.md §5` |
| Forms use useForm | `frontend.md §4` |
| Routes use Ziggy | `frontend.md §3` |
| Coordinates parsed to float | `frontend.md §6` |
| Leaflet SSR-guarded | `frontend.md §6` |
| No hardcoded URL strings | `frontend.md §3` |
| No inline style objects (except dynamic map values) | `frontend.md §1` |
| No CNPJ/email from `cadastur_empresas` exposed on a public page | `security.md §9` |

Report: file, check, pass/fail, and the exact line if failing.

---

## Tailwind Conventions for ObservaTur

No design token system is enforced beyond standard Tailwind — use semantic color names from Tailwind's palette (`slate`, `blue`, `green`, `red`, etc.). Keep consistent spacing and sizing across screens by using the same scale values already present in nearby pages.

Admin pages should use a consistent layout wrapper from `Layouts/` — do not build the navigation or header inline in a page component.
