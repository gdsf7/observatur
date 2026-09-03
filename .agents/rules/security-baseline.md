# Security Baseline

The core security constraints that hold regardless of stack. Every project's own security rule (`security.md`, `security-typescript.md`, or whatever it's named there) extends this with stack-specific mechanics — the concrete attribute/annotation for hiding a model field, the concrete middleware syntax, the concrete ORM protection against mass assignment. That stack-specific layer belongs in the project's own rule file or in `stacks/`, not here. This file only holds what would still be true if the stack changed tomorrow.

## 1. Dynamic ordering and filtering — whitelist, never interpolate

Any endpoint that lets a request parameter control SQL ordering or filtering (`?sort=name&direction=asc`, a dynamic `WHERE` clause) MUST validate that parameter against a **strict, predefined whitelist of allowed columns** before it reaches the query. Never pass a request value directly into a raw `ORDER BY`/`WHERE` fragment.

All queries use parameterized statements (`?`/`$1`-style placeholders, or the ORM's own safe query builder) — never string-interpolated user input. This applies to every raw SQL escape hatch a framework offers; the ORM's default query builder is normally already safe, but any raw-SQL call needs explicit review against this rule.

## 2. Authorization is verified on the server, always

Every write, delete, or access to another user's/tenant's data must confirm — server-side — that the acting user is actually allowed to do it. Never trust a role or permission check that only happens in the frontend; a route that isn't linked from the UI is not the same as a route that's protected. If a role can reach an endpoint that role shouldn't, that's the bug, not the discovery of an unlinked URL.

## 3. Secrets and PII never reach the client or a log

Sensitive fields (passwords, tokens, API keys, government/national IDs, banking data, and anything else the project classifies as PII) must never appear in a response payload, a rendered prop, or a log line, incidentally or otherwise. This holds even for fields that "aren't needed" by the component receiving them — pass only what the UI actually renders, and verify at the model/serializer level that sensitive fields are excluded by default rather than by remembering to exclude them at every call site.
