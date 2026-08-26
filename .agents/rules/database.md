# Database — ObservaTur

These rules define how to interact with the database in the ObservaTur project. Before writing any query, migration, or Eloquent relationship, read `context/DICIONARIO_DADOS.md` — it has the real column names and types. Never guess.

---

## 1. Schema Reference is Mandatory

Before writing any of the following, open `context/DICIONARIO_DADOS.md`:
- A new Eloquent query referencing columns by name
- A new migration
- A new Eloquent relationship
- Any raw SQL query

The schema has real gotchas: `lat`/`lng` on `spots` and `operators` are `varchar` (not decimal), `publications.description` is `varchar` (not `text`), and `ibges.ano_referencia` uses MySQL's `year` type.

---

## 2. Migrations

- **One concern per migration file.** Do not add unrelated columns to an existing migration — create a new one.
- **Always write a `down()` method.** `Schema::dropIfExists()` is the minimum; reverse column additions with `dropColumn`.
- **Column naming:** use `snake_case`. Match the naming style already present in the schema (e.g., `populational_density`, `nome_fantasia`, `cnpj_cpf`).
- **Never rename a column without a dedicated migration.** Renaming directly in an old migration file breaks the migration history.
- **Never alter a migration that already ran in production.** Create a new migration for the change instead.

---

## 3. Unique Constraints and Idempotency

Several tables have composite unique constraints that prevent duplication on re-sync:
- `ibges`: `(city_id, ano_referencia)`
- `cageds`: `(city_id, competencia, cnae_codigo)`
- `cadastur_empresas`: `(cnpj_cpf)`
- `operators`: no explicit unique — use `cnpj` for deduplication in sync logic

When writing insert logic for any of these tables, use `firstOrCreate` or `updateOrCreate` — not blind `create()`.

---

## 4. Foreign Keys

All inter-table relationships use `foreignId()->constrained()->cascadeOnDelete()`. Follow this pattern for every new FK:

```php
// ✓ Correct
$table->foreignId('city_id')->constrained()->cascadeOnDelete();

// ❌ Wrong — no constraint, no cascade
$table->unsignedBigInteger('city_id');
```

Relationships should be defined on both sides of the pair (`hasMany` + `belongsTo`), not just the side that's convenient for the current feature.

---

## 5. Soft Deletes

No table currently uses soft deletes. If you add `SoftDeletes` to a model, you must create a migration adding the `deleted_at` column first. Do not add the trait without the column.

---

## 6. Coordinate Storage

`spots.lat`, `spots.lng`, `operators.lat`, `operators.lng` are stored as `varchar`. This is an existing schema decision.

- When querying for map rendering, parse to float in PHP or in JSX: `parseFloat(spot.lat)`.
- `cadastur_empresas.latitude` and `.longitude` are `decimal(10,8)` / `decimal(11,8)` — no parsing needed there; cast as `float` on the model:
```php
protected $casts = [
    'latitude'  => 'float',
    'longitude' => 'float',
];
```
- Do not try to add a spatial index or change these to `decimal` without a migration and an explicit decision.

---

## 7. Timestamps

All application tables use Laravel's `timestamps()` (`created_at`, `updated_at`). Do not set them manually — let Eloquent handle them.

---

## 8. No Raw SQL in Controllers

All queries must go through Eloquent or the Query Builder. Raw `DB::statement()` or `DB::select()` with interpolated user input is prohibited. If a complex query genuinely requires raw SQL, parameterize it:

```php
// ❌ Wrong
DB::select("SELECT * FROM cities WHERE name = '$name'");

// ✓ Correct
DB::select('SELECT * FROM cities WHERE name = ?', [$name]);
```

---

## 9. The `is_quarta_colonia` Filter

Most observatory queries are scoped to `is_quarta_colonia = true`. Always make explicit in the code whether a query is meant to cover all cities or only the Quarta Colônia ones — an unscoped query in a context that expects the region filter is a recurring source of bugs.

```php
// ✓ Explicit
City::where('is_quarta_colonia', true)->get();

// ❌ Ambiguous — may return cities outside the region
City::all();
```

---

## 10. Seeds and Factories

- Factories are for tests. Seeds are for base data (the Quarta Colônia cities and their IBGE codes).
- Never use seeds in production for data that arrives via API sync — that's what the sync endpoints and `updateOrCreate`/`firstOrCreate` (Rule 3) are for.
