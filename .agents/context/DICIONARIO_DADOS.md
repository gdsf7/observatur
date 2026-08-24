# Data Dictionary — ObservaTur

This is the real MySQL schema, derived from the project's migrations. Read this before writing any query, migration, or Eloquent relationship. Never guess a column name — check here first.

---

## Table: `users`

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `first_name` | varchar | no | — | |
| `last_name` | varchar | no | — | |
| `email` | varchar | no | — | unique |
| `email_verified_at` | timestamp | yes | null | |
| `password` | varchar | no | — | hashed (cast) |
| `profile_photo` | varchar | yes | null | |
| `role` | varchar | no | `'user'` | values: `'admin'`, `'researcher'`, `'user'` |
| `google_id` | varchar | yes | null | unique — OAuth |
| `google_token` | text | yes | null | OAuth token |
| `remember_token` | varchar | yes | null | |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

**Relationships:**
- `users` → `subscribers` (one-to-one, optional — not every user is a subscriber)

---

## Table: `password_reset_tokens`

| Column | Type | Notes |
|---|---|---|
| `email` | varchar | PK |
| `token` | varchar | |
| `created_at` | timestamp, nullable | |

---

## Table: `sessions`

| Column | Type | Notes |
|---|---|---|
| `id` | varchar | PK |
| `user_id` | bigint unsigned, nullable | indexed — FK to `users` (not constrained) |
| `ip_address` | varchar(45), nullable | |
| `user_agent` | text, nullable | |
| `payload` | longtext | |
| `last_activity` | integer | indexed |

---

## Table: `subscribers`

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `user_id` | bigint unsigned | yes | null | unique FK → `users.id` cascade delete |
| `email` | varchar | no | — | unique |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

---

## Table: `cities`

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `name` | varchar | no | — | |
| `codigo_ibge` | varchar | no | — | IBGE municipality code |
| `is_quarta_colonia` | boolean | no | `false` | flags cities in the Quarta Colônia region |
| `population` | decimal(10,0) unsigned | yes | null | |
| `region` | varchar | no | — | |
| `populational_growth` | float | no | — | |
| `populational_density` | float | no | — | |
| `area` | float unsigned | no | — | km² |
| `image` | varchar | yes | null | |
| `index_uri` | varchar | yes | null | |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

**Relationships:**
- `cities` → `spots` (one-to-many)
- `cities` → `operators` (one-to-many)
- `cities` → `ibges` (one-to-many)
- `cities` → `cageds` (one-to-many)
- `cities` → `cadastur_empresas` (one-to-many)

---

## Table: `spots`

Tourist spots (points of interest) associated with a city.

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `city_id` | bigint unsigned | no | — | FK → `cities.id` cascade delete |
| `name` | varchar | no | — | |
| `type` | varchar | no | — | category of the spot |
| `address` | varchar | no | — | |
| `lat` | varchar | no | — | stored as string; convert to float for map use |
| `lng` | varchar | no | — | stored as string; convert to float for map use |
| `show` | boolean | no | `true` | visibility flag |
| `image` | varchar | yes | null | |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

---

## Table: `operators`

Tourism operators (businesses). Populated manually by admin or fed from `cadastur_empresas`.

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `city_id` | bigint unsigned | no | — | FK → `cities.id` cascade delete |
| `name` | varchar | no | — | |
| `address` | varchar | no | — | |
| `type` | varchar | no | — | business category |
| `cnpj` | varchar | yes | null | |
| `lat` | varchar | yes | null | stored as string |
| `lng` | varchar | yes | null | stored as string |
| `is_active` | boolean | no | `true` | |
| `show` | boolean | no | `true` | visibility flag |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

---

## Table: `publications`

Research publications / documents.

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `title` | varchar | no | — | |
| `description` | varchar | no | — | note: stored as `string`, not `text` |
| `type` | varchar | yes | null | publication category |
| `file_path` | varchar | yes | null | relative path from `storage/app/public` |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

---

## Table: `ibges`

IBGE official statistics per city per year. Used to feed demographic/economic data into `cities`.

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `city_id` | bigint unsigned | no | — | FK → `cities.id` cascade delete |
| `ano_referencia` | year | no | — | reference year |
| `populacao_total` | integer | yes | null | census / estimate |
| `pib_total` | decimal(15,2) | yes | null | total GDP in BRL |
| `vab_servicos` | decimal(15,2) | yes | null | services sector GVA in BRL |
| `empresas_turismo_ativas` | integer | yes | null | active tourism businesses (CEMPRE) |
| `pessoal_ocupado_turismo` | integer | yes | null | employed persons in tourism (CEMPRE) |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

**Unique constraint:** `(city_id, ano_referencia)` — one record per city per year.

---

## Table: `cageds`

CAGED formal employment movement data, by CNAE sector per city per month.

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `city_id` | bigint unsigned | no | — | FK → `cities.id` cascade delete |
| `competencia` | varchar(6) | no | — | year+month, e.g. `'202310'` for October 2023 |
| `cnae_codigo` | varchar | no | — | CNAE sector code, e.g. `'55108'` (Hotels) |
| `admissoes` | integer | no | `0` | hires |
| `desligamentos` | integer | no | `0` | separations |
| `saldo` | integer | no | `0` | net balance (admissoes − desligamentos) |
| `estoque` | integer | no | `0` | total formal employees at end of month |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

**Unique constraint:** `(city_id, competencia, cnae_codigo)` — prevents duplicate sector data for the same city/month.

---

## Table: `cadastur_empresas`

Raw import from CADASTUR (official Brazilian tourism operator registry). Source data for feeding `operators`.

Primary key: `id` (bigint, auto-increment)

| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | — | PK |
| `city_id` | bigint unsigned | no | — | FK → `cities.id` cascade delete |
| `cnpj_cpf` | varchar | no | — | unique — primary business identifier |
| `razao_social` | varchar | no | — | legal company name |
| `nome_fantasia` | varchar | yes | null | trade name |
| `categoria` | varchar | no | — | CADASTUR category |
| `situacao` | varchar | no | — | e.g. `'REGULAR'`, `'VENCIDO'` |
| `telefone` | varchar | yes | null | |
| `email` | varchar | yes | null | |
| `bairro` | varchar | yes | null | neighborhood |
| `latitude` | decimal(10,8) | yes | null | |
| `longitude` | decimal(11,8) | yes | null | |
| `created_at` | timestamp | yes | null | |
| `updated_at` | timestamp | yes | null | |

---

## Laravel system tables (reference only)

- `cache`, `cache_locks` — Laravel cache driver
- `jobs`, `job_batches`, `failed_jobs` — Laravel queue

---

## Important notes

- `lat`/`lng` on `spots` and `operators` are stored as `varchar`, not decimal — when using in Leaflet, parse to float: `parseFloat(spot.lat)`.
- `cadastur_empresas.latitude`/`longitude` are `decimal` — no parse needed.
- `publications.description` is `varchar` (not `text`) — do not store long documents there.
- The `users.role` column has no database-level enum constraint — valid values are enforced only at the application level.
- `ibges` uses a `year` column type for `ano_referencia` — use `date('Y')` or integer year values, not full datetime.
