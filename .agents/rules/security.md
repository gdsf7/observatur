# Security — ObservaTur

These rules address the specific security gaps observed in this codebase, plus mandatory standards for protecting a public-facing application that handles government data and user accounts.

---

## 1. Admin Routes MUST Have Auth and Role Middleware

**This is the single most critical security gap in the current codebase.** All `/admin/*` routes in `web.php` lack any middleware. Anyone can access the admin panel without being logged in.

Every `/admin/*` route — without exception — must be protected with at minimum:
- `auth` — verifies the user is authenticated
- A role check — verifies `auth()->user()->role === 'admin'`

The recommended pattern is a named middleware group or a dedicated `AdminMiddleware`:

```php
// ✓ Correct — route group with middleware
Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'AdminDashboardPage']);
    // ...
});
```

Until middleware is in place, these routes are unauthenticated write access to the entire data layer. If you're not adding the middleware in this task, flag the gap explicitly in the PR.

---

## 2. Role Enforcement — Not Optional

The `users.role` column exists with values `'admin'`, `'researcher'`, `'user'`. Checking it is mandatory for any protected action.

- Do not trust role-based access to the frontend alone — the backend must verify before every state-changing operation.
- Use Laravel Gates, Policies, or a middleware — pick one approach and apply it consistently. Do not mix inline `if ($user->role !== 'admin') abort(403)` with Gates.
- The researcher approval flow (user requests researcher status → admin approves/rejects) must validate that the acting user is `admin` server-side, not just in the UI.
- A `user` must never be able to reach a `researcher`-only endpoint even if they discover the URL — check the role explicitly, don't rely on the route being unlinked from the UI.

---

## 3. Hashids — ID Obfuscation Is Mandatory

Exposing raw numeric IDs in URLs enables enumeration attacks. Hashids is installed — use it.

- All route parameters that are record IDs must be Hashids-encoded in the URL and decoded in the controller before any query.
- This applies to both admin and public routes: `/city/{id}`, `/researchs/{id}`, `/admin/spot/edit/{id}`, etc.
- Never pass raw `$model->id` to Inertia. Encode it before sending to the frontend.

```php
// ❌ Wrong — exposes real database ID
return Inertia::render('Admin/SpotEditPage', ['spot' => $spot]);

// ✓ Correct — encode before sending
$spot->hashid = app('hashids')->encode($spot->id);
return Inertia::render('Admin/SpotEditPage', ['spot' => $spot]);
```

---

## 4. Mass Assignment Protection

All Eloquent models must explicitly define `$fillable`. Do not use `$guarded = []` — it allows any column to be mass-assigned, which is a direct attack surface when controller input flows to a model.

---

## 5. External Data Sync Endpoints

The endpoints that trigger IBGE/CADASTUR syncs (`/sincronizar-ibge`, `/sincronizar-cadastur`, `/admin/data/feed-ibge`, `/admin/data/feed-cadastur`) are currently public and unauthenticated. They:
- Must be behind auth + admin role middleware.
- Should be rate-limited to prevent repeated accidental or malicious triggers.
- Should be idempotent (safe to re-run) — see `backend.md` for sync rules.

---

## 6. File Uploads

Publications accept PDF, DOC, DOCX uploads. Rules:
- Validate MIME type server-side with `mimes:pdf,doc,docx` (already present in some places — maintain it on every upload route).
- Enforce max file size (currently 10240 KB / 10 MB — keep or lower, but never remove the cap).
- Store in `storage/app/public/publications` via `Storage::disk('public')` — never in `public/` directly. See `rules/storage.md`.
- Never trust the client-reported filename — use the sanitized storage path.
- Never execute a file received via upload.

---

## 7. SQL Injection

Never interpolate user input into raw SQL strings. See `database.md` — parameterized queries only. Eloquent's query builder handles this by default; only raw `DB::select()` and `DB::statement()` calls need explicit attention.

---

## 8. Authentication Flow

The project uses a custom auth implementation (`NewAuth/`) alongside Laravel Sanctum. Rules:
- Passwords are hashed via the `password` cast in the User model — never store plaintext.
- Google OAuth tokens (`google_token`) are stored in the database — treat them like credentials: never log them, never expose them to the frontend, and never return them in an Inertia prop even incidentally (pass only the fields the component actually needs to render).
- The `remember_token` and `google_token` columns are in `$hidden` — verify this stays true if you add new sensitive columns.

---

## 9. External Data Exposure (IBGE, CAGED, CADASTUR)

- Data arriving from public APIs is still untrusted text — sanitize before persisting.
- CNPJ/CPF fields come from the CADASTUR API — never expose them on public routes without anonymization or explicit authorization.
- `cadastur_empresas.email` and `.telefone` must never appear on public-facing pages.

---

## 10. CSRF

Inertia.js handles CSRF automatically for requests made through `useForm` and `router`. Do not disable CSRF protection on any POST/PATCH/DELETE route.

---

## 11. Error Exposure

Never expose stack traces or exception messages in production. Set `APP_DEBUG=false` in production environments.
