---
name: map-module
description: Creates or refreshes a module map in the project's `context/modulos/` — the file that lets a session resolve everyday vocabulary ("as sugestões do admin", "a tela de SLA") into concrete routes, components, guards, API endpoints and tables without re-discovering them from scratch. Derives the mechanical half (routes, files, authorization, table names) by walking the actual code, then asks about the judgment half (what the module is for, what it's confused with) in one batched round, and updates the `modulos/README.md` index with the module's aliases. Use when a module has no map yet, when a map is stale enough to distrust, or to bootstrap the index and skeletons for a whole project at once. Do NOT use it to document a delivery (that's `document-feature`) or to duplicate the data dictionary — a map points at those, it never restates them.
license: MIT
---

# Map Module

## What a module map is, and what it is not

A module map answers one question fast: *when the user says X, what code are they talking about?*
It's the layer between the vocabulary a person actually uses ("a caixinha de sugestões", "a tela da
Direção") and the file paths, routes, guards, and tables that vocabulary refers to.

It is **not** documentation of what a module does, not a delivery record, and not a second copy of
the data dictionary. Three lines that must stay true of every map this skill writes:

- **It points, it doesn't duplicate.** Column names, constraints, and DDL live in the project's data
  dictionary; the map names the table so a session knows what to grep, and links to the dictionary
  for the rest. The same goes for PRDs, ADRs, and delivered-feature docs — reference, never restate.
  A map that duplicates is a map that will contradict its source within a month.
- **It describes the present, not the history.** What's true on disk right now. What shipped when
  belongs to the project's delivered-feature docs, which are per-delivery and dated; the map is
  overwritten, not appended to.
- **Code is the source of truth, always.** Every map carries a last-updated date and says so in its
  header. A session that finds the map contradicting the code fixes the map — it never trusts the
  map over what it just read.

## Two ways to run

**Single module** (the normal case): one module, full depth, mechanical half derived and judgment
half asked. Produces or replaces one file and updates the index.

**Bootstrap** (once per project): walk the whole codebase, produce the `modulos/README.md` index in
full plus a shallow skeleton per module carrying only what was derived mechanically. No interview —
the judgment half of each skeleton is left explicitly marked as unfilled, to be completed by a
single-module run the first time someone actually works in that module. The index is the point:
it's useful immediately and on its own, and it's what the resolution rule in `investigation-scope.md`
reads first.

Never silently do a bootstrap when asked for one module, or vice versa — they produce very different
amounts of file, and a shallow skeleton overwriting a fully-filled map is a real loss.

## Step 1: resolve the module and find its edges

Take the module name from the request. Then find its actual boundaries in code rather than assuming
the name maps cleanly to one folder — derive, don't guess:

- Backend route file(s) and the middleware/guard each route group sits behind.
- Frontend page components and the routes that render them, including any admin/management surface
  that lives in a different folder from the user-facing one (this split is the single most common
  thing a map needs to make explicit, and the most common thing a person means implicitly when they
  say "a tela de X do admin").
- Tables the module owns, by name only.
- Whether the module is registered in whatever permission/RBAC registry the project has, and with
  which actions.

If the module's name in code differs from the name the user says out loud, note both — that pair is
exactly what the index exists to record.

## Step 2: ask the judgment half — one batched round

Only what the code can't answer. Keep it short; this is usually three or four questions:

- **What is it for, in one or two sentences,** in the language of whoever uses it — not a paraphrase
  of the route names.
- **What is it routinely confused with?** The neighboring module, the similarly-named screen, the
  old version that still exists. This section earns its place every time: it's what stops a session
  from confidently working in the wrong place.
- **Which aliases does the user actually say** when referring to this module, including informal
  ones and the ones that are ambiguous with another module.
- **Anything true about the module that the code doesn't show** — a deliberate absence (no `editar`
  action because the flow is create-then-decide), a known-stale reference elsewhere, a rule that
  lives outside the module's own files.

In bootstrap mode this step is skipped entirely, and each skeleton says which sections are unfilled.

## Step 3: write the map

One file per module at the project's `context/modulos/<módulo>.md`. Keep the shape below; drop
sections that genuinely don't apply rather than filling them with "N/A".

```markdown
# Módulo: [Nome]

> Mapa rápido de onde as coisas ficam neste módulo — não repete o que já está documentado em
> outro lugar, só aponta pra lá. Se algo aqui parecer desatualizado, o código é a fonte da
> verdade; corrija este arquivo em vez de confiar nele às cegas.

**Última atualização:** YYYY-MM-DD · **Docs de origem:** [links pro PRD/SPEC/ADR, se existirem]

## O que é
[uma ou duas frases, em linguagem de quem usa]

## Divisão de acesso
[tabela quando houver mais de um público — usuário vs. gestão, portal vs. interno.
 Linhas úteis: rota frontend, componente, guard, o que cada um vê, o que cada um pode fazer]

## Backend
[tabela: rota da API | arquivo | autorização exigida]
[endpoints principais, em uma linha corrida — não é catálogo de API, é o suficiente pra grepar]

## Banco
[tabelas que o módulo possui, uma linha cada, com o que cada uma guarda.
 Colunas e constraints: aponta pro dicionário de dados, não copia]

## Não confundir com
[o módulo vizinho, a tela parecida, a ausência deliberada de uma ação,
 a referência desatualizada em outro arquivo]
```

## Step 4: update the index

`context/modulos/README.md` is the file the resolution rule reads first, and the whole reason the
maps are cheap to consult. It carries one row per module: the module's canonical name, its file, and
**every alias the user actually says** — including the ambiguous ones, with the ambiguity named
rather than silently resolved.

An entry whose alias collides with another module's must say so explicitly on both sides ("estratégia"
pointing at two different modules is a *finding*, not a problem to quietly pick a winner for). The
index is also where a module with no map yet is listed as such — knowing a module exists and is
unmapped is more useful than it being absent.

Keep the index small enough to read whole in one go. If it ever grows past that, the fix is shorter
rows, not splitting it — a split index stops being a single lookup and the resolution step loses its
point.

## Step 5: report

Say which file was written, whether it was a create or a refresh, what was derived from code versus
answered by the user, and — on a refresh — what had drifted since the last update. Drift found here
is worth naming explicitly in the report even when it was easy to fix: it's the signal for how much
the rest of the maps can still be trusted.
