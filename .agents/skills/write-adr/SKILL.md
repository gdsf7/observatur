---
name: write-adr
description: Records one architectural decision as an ADR (Architecture Decision Record) in the project's own `docs/adr/` — the context that forced a choice, the choice itself, the alternatives rejected and why, and the consequences accepted. Deliberately small and invocable at the exact moment a decision gets made: right after `plan-feature` settles a design question, mid-`debug-bug` when a fix approach is chosen over another, or in the middle of a plain conversation ("decidi fazer X em vez de Y, registra isso"). Reads the ADR folder to take the next number and to find any ADR this one supersedes. Do NOT use it to document how a feature works (that's the SPEC, written by `plan-feature`) or why a feature is worth building (that's `scope-feature`'s one-pager/PRD) — this is for one decision that outlives the feature that prompted it.
license: MIT
---

# Write ADR

## What an ADR is for, against the two artifacts it gets confused with

`document-feature`'s Step 2 owns the full triage of which documentation artifact a change needs; this
skill is how the ADR row of that triage actually gets written. The distinction that matters at the
moment of writing:

| Artifact | Answers | Lifespan |
|---|---|---|
| One-pager / PRD (`scope-feature`) | Por que fazer isso — o problema, quem sofre, o que foi descartado no nível de produto | Até a feature existir |
| SPEC (`plan-feature`'s closing step) | Como a feature funciona — desenho técnico, contratos, riscos | Enquanto a feature existir |
| **ADR (this skill)** | **Uma decisão, e por que não as alternativas** | **Sobrevive à feature; só é substituído, nunca reescrito** |

The practical test, when it's unclear: if someone joining in six months would ask *"por que isso é
assim?"* and the code doesn't answer it, that's an ADR. If the question is *"como essa feature
funciona?"*, that's the SPEC. A decision that only makes sense inside one feature and dies with it
isn't an ADR at all — leave it in the SPEC.

## The one rule that makes this skill worth having

**Write it at the moment the decision is made.** The alternatives that were rejected are vivid for
about an hour and then gone — a week later only the chosen option is remembered, and an ADR without
real alternatives is a paragraph restating the code. If a decision is being reconstructed after the
fact, say so in the ADR itself rather than inventing the deliberation that wasn't recorded.

This is also why the skill is small: it must be cheap enough to invoke mid-conversation, without
feeling like starting a documentation task.

## Step 0: confirm this is actually a decision worth recording

Three questions, answered honestly before writing anything:

1. **Was there a real alternative?** If there was only ever one sane way to do it, there's no
   decision — there's an implementation. Don't write an ADR for it.
2. **Does it outlive the feature?** A choice that constrains future work (a data model, an auth
   mechanism, a boundary between modules, a dependency, a convention everything else must follow) is
   an ADR. A choice about how one screen lays out isn't.
3. **Would reversing it be expensive?** Cheap-to-reverse decisions rarely earn an ADR. Expensive ones
   almost always do, even when they feel obvious today — *especially* then, because "obvious" is
   exactly what stops being obvious in six months.

If the answer to all three is no, say so plainly and don't write the file. A folder of ADRs for
non-decisions is worse than a smaller folder, because it teaches everyone to stop reading it.

## Step 1: resolve where and which number

- Find the project's ADR folder (`docs/adr/` where it exists). **If the project has none, stop and
  ask** where ADRs should live rather than creating a documentation convention on your own — that's
  a project-level decision, ironically enough.
- Take the next number as **`max + 1` across the existing filenames, never a count** — the sequence
  usually has gaps (a number reserved and abandoned, an ADR deleted), and counting silently reuses a
  number that once meant something else.
- Match the existing filename convention exactly (`NNNN-slug-em-kebab.md`, zero-padded as the folder
  already does it).
- **Check whether this decision supersedes an existing ADR.** Search the folder for the same subject
  before writing. If one is superseded, this ADR names it, and the older one gets its status updated
  to point here — an ADR is never edited to say something different, only marked as replaced.

## Step 2: fill in what's actually known

Follow the project's own ADR template where one exists — never impose the shape below over a
convention the folder already has. Where there's no template, this is the shape:

```markdown
# ADR-NNNN — [decisão em uma linha, no imperativo ou como afirmação]

**Data:** YYYY-MM-DD
**Status:** Proposed | Accepted | Superseded by ADR-NNNN
**Deciders:** [quem decidiu]
**Tags:** [áreas afetadas]

## Contexto
O que forçou a decisão. As restrições reais — técnicas, de prazo, de time, de custo — que
estreitaram o campo. Sem isso, a decisão parece arbitrária daqui a seis meses.

## Decisão
O que foi decidido, afirmativamente. Concreto o bastante para alguém verificar se o código
obedece.

## Alternativas consideradas
Cada uma que esteve realmente na mesa, e **por que perdeu**. Uma alternativa listada sem o motivo
da rejeição não serve pra nada — a pergunta que essa seção existe pra responder é "já pensaram
em X?", e a resposta útil é "sim, e não deu por causa de Y".

## Consequências
O que essa decisão passa a exigir de todo mundo daqui pra frente, incluindo o que ela custa. A
seção mais fácil de escrever de forma covarde: liste também o que piorou, não só o que melhorou.
Se ela só tem benefícios, não foi uma decisão, foi uma escolha óbvia — e óbvia não vira ADR.
```

Sections the project's own template doesn't have get dropped, not forced in. But **"Alternativas
consideradas" and the negative half of "Consequências" are the two that carry the value** — an ADR
missing either is a description, not a decision record. If either is genuinely empty, that's Step 0
telling you this shouldn't be an ADR.

## Step 3: report and hand off

Say which file was written, its number, and what it supersedes if anything. Then, in one line: if
the project mirrors documents into a tracker, offer to create the index entry through the `pm`
skill's spec mode — the repo file stays the source of truth, and the tracker record carries a
summary and a link, never a second copy of the text.

Don't commit from inside this skill; the session commits per the project's `git-workflow.md`.
