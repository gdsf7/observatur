# Backend — ObservaTur

These rules define the mandatory backend standards for the ObservaTur Laravel 12 application. They exist because the patterns below have caused or will predictably cause real problems in this codebase.

---

## 1. Controller Discipline — No Monoliths

`AdminController` is currently a 343-line single controller handling spots, operators, publications, researcher approvals, and external data feeds. This is the exact pattern to stop here.

**Rule:** One controller per domain area. When adding new functionality to an existing controller that already handles more than one concern, split first.

```
// ❌ Wrong — everything in AdminController
class AdminController {
    public function createSpot() {}
    public function editResearch() {}
    public function feedCitiesFromIbge() {}
}

// ✓ Correct — split by concern
App/Http/Controllers/Admin/SpotController.php
App/Http/Controllers/Admin/ResearchController.php
App/Http/Controllers/Admin/DataSyncController.php
```

---

## 2. FormRequest — Never Validate Inline in Controllers

All validation belongs in a dedicated `FormRequest` class. `$request->validate([...])` inline in a controller method is prohibited.

```
// ❌ Wrong
public function createSpot(Request $request) {
    $request->validate(['name' => 'required|string']);
    ...
}

// ✓ Correct
public function createSpot(CreateSpotRequest $request) {
    // validation already passed before this runs
}
```

Create requests in `app/Http/Requests/`, named after their action: `CreateSpotRequest`, `UpdateOperatorRequest`.

---

## 3. Service Layer — One Directory, `app/Services/`

The project currently has both `app/Service/` and `app/Services/` directories. **`app/Services/` is the canonical location.** The `app/Service/` directory should not receive new files.

Business logic that doesn't belong in a controller or model lives in a service class in `app/Services/`. HTTP-layer concerns (request parsing, redirects, response formatting) stay in the controller.

---

## 4. Hashids — All Resource IDs in URLs Must Be Encoded

Hashids 13.x is installed. Every resource ID that appears in a URL — route parameters, query strings, form hidden fields — must be encoded via Hashids before being sent to the frontend, and decoded before being used in any query.

```
// ❌ Wrong
Route::get('/admin/spot/edit/{id}', ...)
// exposes numeric ID, enables enumeration

// ✓ Correct
Route::get('/admin/spot/edit/{hashid}', ...)
// hashid is decoded in the controller via the Hashids service
```

Never pass raw `$model->id` to Inertia — always encode first.

---

## 5. Eloquent — Eager Load to Prevent N+1

Never pass a collection to Inertia without eager-loading its relationships. Use `with()` on the query, not `load()` inside a loop.

```
// ❌ Wrong
$spots = Spot::all(); // triggers N+1 on ->city in the view

// ✓ Correct
$spots = Spot::with('city')->get();
```

---

## 6. Model Conventions

- Never use `Spot::findOrFail($id)` with a raw ID from a route parameter — decode the Hashid first.
- Mass-assignable fields must be explicitly listed in `$fillable`. No `$guarded = []`.
- Use Eloquent relationships instead of manual joins wherever the ORM supports it.
- Models are singular PascalCase (`City`, `CadasturEmpresa`), matching Laravel convention regardless of the plural table name.

---

## 7. External Data Syncs (IBGE, CADASTUR, CAGED)

Data sync operations (feeding `ibges`, `cageds`, `cadastur_empresas`, and deriving `operators` from CADASTUR) are long-running and write-heavy. Rules:

- Wrap multi-record inserts in a database transaction — if halfway through fails, don't leave partial state.
- Use `firstOrCreate` or `updateOrCreate` on syncs that may re-run, never blind `create()` without a uniqueness check.
- Log what was inserted/updated/skipped — the admin needs feedback beyond a simple success message.
- A single bad record should not abort the whole batch: wrap the per-record write in its own `try/catch` inside the loop, log the failure with enough context to find the offending record, and keep processing the rest. Reserve the outer transaction for the atomicity of what *does* succeed, not for stopping the whole sync on one bad row.

---

## 8. No `findOrFail` Without Authorization

`findOrFail($id)` throws a 404 if the record doesn't exist — but it doesn't check if the current user is allowed to act on it. Combine with a policy or explicit authorization check.

---

## 9. PHP Version

PHP 8.2+ is required. Use named arguments, enum-adjacent patterns, and readonly properties where they improve clarity. Avoid features requiring PHP 8.3+ unless the deployment environment is confirmed.

---

## 10. Naming Conventions

- **Controllers:** grouped by context in subfolders (`Admin/`, `API/`, `NewAuth/`, `Research/`, `Welcome/`).
- **Route names:** PascalCase for admin pages (`AdminDashboardPage`), kebab-case/dot-notation for public routes (`city.operators`).
- **Services:** live in `app/Services/` (see Rule 3) — pick one style of naming per service class and stay consistent with existing ones in the folder.
