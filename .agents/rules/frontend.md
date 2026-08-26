# Frontend — ObservaTur

These rules define the mandatory frontend standards for the ObservaTur React + Inertia.js application.

---

## 1. Stack — What's Allowed and What Isn't

- **JSX only.** No TypeScript, no `.tsx`, no type annotations. Plain `.jsx` files everywhere.
- **React 18** with functional components and hooks. No class components.
- **Inertia.js 2.x** for all page transitions and form submissions. No axios calls to return Blade views — Inertia only.
- **Tailwind CSS 3.x** for all styling. No inline `style={{}}` objects except for dynamic map values (e.g., positioning markers).
- **Lucide React** for icons. Do not add another icon library.
- **Headless UI** for accessible interactive components (modals, dropdowns, listboxes).
- **Leaflet + React-Leaflet** for all map views. See Section 6 for map-specific rules.

---

## 2. File Organization

```
resources/js/
  Pages/
    Admin/       ← one file per admin screen
    Main/        ← one file per public screen
    NewAuth/     ← login/register screens
  Components/    ← shared reusable components
  Layouts/       ← layout wrappers
  app.jsx        ← Inertia bootstrap
  ssr.jsx        ← SSR entry point
```

- Page files are PascalCase and end in `Page.jsx` (e.g., `SpotEditPage.jsx`).
- Component files are PascalCase (e.g., `CityCard.jsx`).
- Never put reusable UI logic inside a `Pages/` file — extract it to `Components/`.

---

## 3. Routing — Ziggy

Use Ziggy's `route()` helper for all links and form actions. Do not hardcode URL strings.

```jsx
// ❌ Wrong
<Link href="/admin/spots">

// ✓ Correct
import { route } from 'ziggy-js';
<Link href={route('AllSpotsPage')}>
```

Exception: `/admin/*` routes are blocked from Ziggy's export for security reasons — use the literal absolute path for those (`/admin/spot/create`), and document why if it's a new case.

---

## 4. Forms — Inertia's `useForm`

All form submissions must use Inertia's `useForm` hook. Never use `useState` to manage form fields + axios to submit.

```jsx
// ✓ Correct
const { data, setData, post, processing, errors } = useForm({
    name: '',
    city_id: '',
});

const submit = (e) => {
    e.preventDefault();
    post(route('createSpot'));
};
```

---

## 5. ID Handling in the Frontend

Never display or use raw numeric IDs from the database. Props passed from controllers must already be Hashids-encoded. The frontend should treat IDs as opaque strings, not integers.

```jsx
// ❌ Wrong — assumes raw ID
<Link href={route('SpotEditPage', { id: spot.id })}>

// ✓ Correct — uses the encoded hashid passed by the controller
<Link href={route('SpotEditPage', { hashid: spot.hashid })}>
```

---

## 6. Map Rules (Leaflet / React-Leaflet)

- Always parse `lat` and `lng` to float before passing to Leaflet — they are stored as `varchar` in `spots` and `operators`. Use `parseFloat(spot.lat)`.
- `cadastur_empresas.latitude` / `.longitude` are already decimal — no parse needed.
- Wrap any `<MapContainer>` in a client-only guard — Leaflet breaks on SSR. Use a `useEffect` check or a `dynamic`-style wrapper to ensure it only renders in the browser.
- Never import Leaflet CSS inside a component — import it once in `app.jsx` or the page layout.

---

## 7. Component Discipline

- Extract any JSX block that's used in more than one place into `Components/`.
- A page component (`Pages/`) should read its props and compose components — it should not contain more than ~50 lines of non-trivial business logic inline.
- Props validation is optional (no TypeScript, no PropTypes required), but complex prop shapes should be documented with a comment in the component.

---

## 8. SSR Compatibility

The build runs `vite build --ssr`. All page components must be SSR-safe:

- No direct `window` or `document` access at module level — wrap in `useEffect` or check `typeof window !== 'undefined'`.
- Leaflet maps (see rule 6) are the primary SSR risk — handle them explicitly.

---

## 9. Empty Pages

Several page files are currently 0 bytes or stubs (`IndicatorsPage.jsx`, `ResearchesPage.jsx`, etc.). These are valid WIP placeholders. Do not delete them — fill them in when the feature is built.

---

## 10. Modals and Forms Navigation Flows

- **Modals:** Must only be used **strictly** for alerts and confirmation requests (e.g. confirming deletion of a record).
- **Forms:** Creation and editing of records of any entity (municípios, spots, operators, publications, researchers) **must never** be run inside modals. They must always use dedicated creation/editing pages.
- **Back-and-Forth Navigation:** All form/edit/detail pages must guarantee a clean navigation flow (ida e volta) by including a clearly visible back button (typically with the `ArrowLeft` icon) pointing to the original list or dashboard.

---

## 11. Images and Files

Never hardcode an image URL in JSX. Always use the prop sent by the backend via Inertia — which must already have gone through `Storage::url()` (see `rules/storage.md`).

```jsx
// ✓ Correct
<img src={city.image_url} alt={city.name} />

// ❌ Wrong
<img src={`/assets/cities/${city.image}`} alt={city.name} />
```
