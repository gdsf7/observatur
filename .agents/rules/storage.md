# Storage — ObservaTur

## Why this rule exists

Images and files were historically saved to `public/assets/` — a versioned directory outside Laravel Storage's control, with no normalized URL and no path to move to S3 or another driver later. This caused hardcoded paths scattered across the code, no way to serve via CDN, and risk of files being overwritten on deploy.

---

## Main Rule

**Every new upload, generated file, or file reference must use `Storage::disk('public')`.**

```php
// ✓ Correct
$path = $request->file('image')->store('cities', 'public');
// Returns: 'cities/abc123.jpg'
// Public URL: Storage::url($path) → '/storage/cities/abc123.jpg'

// ❌ Wrong
$request->file('image')->move(public_path('assets/cities'), 'abc123.jpg');
```

The symlink `storage/app/public` → `public/storage` must exist (`php artisan storage:link`). Never move files into `public/assets/`.

---

## Where to Save Each File Type

| Type | Subfolder on the `public` disk |
|---|---|
| City image | `cities/` |
| Spot image | `spots/` |
| Profile photo | `users/` |
| Publication file (PDF, etc.) | `publications/` |
| Imported data (spreadsheets, temporary CSVs) | `imports/` |

---

## Displaying Files in the Frontend

Always use `Storage::url($path)` in the backend and pass it to Inertia as a prop. Never build the URL manually in JSX.

```php
// In the Controller / Resource
'image_url' => $city->image ? Storage::url($city->image) : null,
```

```jsx
// In JSX
<img src={city.image_url} alt={city.name} />
```

---

## Legacy Files in `public/assets/`

Files that already exist in `public/assets/` should not be moved without a deliberate migration plan. When rendering `image` or `file_path` columns that may hold legacy paths:

```php
// Helper to normalize legacy vs. new paths
public static function resolveFileUrl(?string $path): ?string
{
    if (!$path) return null;
    // Legacy paths start with 'assets/' or '/'
    if (str_starts_with($path, 'assets/') || str_starts_with($path, '/')) {
        return asset($path); // served from public/
    }
    return Storage::url($path); // served from storage/
}
```

When an existing feature that touches uploads is being changed anyway: migrate the field to the new pattern at that time — don't let the debt grow.

---

## File Deletion

When deleting a record that has an associated file, delete the file too:

```php
if ($city->image) {
    Storage::disk('public')->delete($city->image);
}
$city->delete();
```

Never leave orphaned files in storage.

---

## Upload Validation

Always validate in the FormRequest:

```php
'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
'file'  => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
```
