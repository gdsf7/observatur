---
name: debrief-ux
description: Structured debrief of a real experience using a module or screen, turned into ranked, actionable friction findings. The user narrates what it was like to actually use something ("usei o painel de X e foi ruim", "analisa a UX do módulo Y", "/debrief-ux sugestoes") and this skill interviews for concrete episodes rather than adjectives, separates what happened from what it felt like, corrects for the known biases of self-reported experience, then classifies each finding by what would actually fix it — UI change (hands off to `create-ui`), flow/information-architecture change (may need `scope-feature` first), wording, or "this shouldn't exist" — and hands the synthesis over. Distinct from `audit-ui`, which checks an interface against rules (dark mode, tokens, accessibility); this checks it against lived use. Do NOT use it to design a new screen or to review code.
license: MIT
---

# Debrief UX

## What this is, and what it is not

Someone used something and it wasn't good. This skill turns that into findings a UI skill can act
on. The interview technique borrows from clinical interviewing — open questions, don't lead, chase
the episode instead of accepting the summary — but **the subject under analysis is the interface,
never the person.** Nothing here diagnoses the user, and nothing here should read as if it did.

It is also not `audit-ui`. That skill checks an interface against rules that are true regardless of
who's looking (contrast, dark-mode parity, tokens, keyboard access). This one has exactly one source
of evidence: what actually happened to a person trying to get something done. Both are worth running;
neither substitutes for the other, and a finding from one shouldn't be smuggled into the other's
report.

## The bias that shapes everything below

**The person reporting is usually the person who built it.** That makes them the least representative
user of their own system: they know where everything is, so their friction is *expert* friction —
the slow step, the extra click, the thing that's merely annoying at the tenth repetition. The
friction that actually costs a real user is frequently invisible to the builder, precisely because
knowing the system removes it.

Two consequences, applied throughout:

- **Always ask what they saw other people do**, not only what they felt themselves — someone
  hesitating, asking where something is, doing it wrong, doing it the long way, or giving up. An
  observed behavior outranks a self-reported feeling as evidence, and it should be weighted that way
  in the synthesis.
- **Say so in the report** when a finding rests only on the builder's own experience. That's not a
  reason to discard it — it's a reason to label it, so a cosmetic annoyance doesn't get prioritized
  over something a real user hit.

## Step 1: get the episode, not the adjective

"A tela é confusa" cannot be fixed. "Abri, procurei o filtro, olhei no topo, estava embaixo, levei
uns trinta segundos" can. The whole first pass is converting judgments into episodes.

Start open and let them narrate: *what were you trying to do, and tell me what happened, step by
step, from the moment you opened it.* Then, for every adjective that shows up — confuso, chato,
lento, poluído, esquisito — ask what happened right before they thought that. Don't argue with the
adjective and don't accept it either; find its event.

Ask for the **whole task**, not just the bad part. People narrate the moment that annoyed them and
skip the four steps before it, which is where the cause usually is.

## Step 2: the questions that surface what a plain report misses

Pick what applies — this is an interview, not a form. These exist because each one recovers something
people reliably fail to volunteer:

- **The automatic workaround.** *"O que você faz nessa tela sem nem pensar?"* A workaround that
  became a habit stops being perceived as friction — it gets reported as "normal". This question is
  the single highest-yield one here, and it's almost never answered by an unprompted report.
- **The whole-task question.** *"Do começo ao fim dessa tarefa, onde você parou pra pensar?"* Pauses
  mark friction better than complaints do; people pause without registering that they paused.
- **The first-time question.** *"O que você acha que alguém de fora tentaria fazer aqui primeiro?"*
  Gets at the expert-blindness problem sideways, without asking the builder to un-know the system.
- **Frequency before severity.** *"Quantas vezes por semana isso acontece?"* Self-reported severity
  is unreliable and mood-dependent; frequency is a much steadier signal, and frequency × cost is what
  should drive the ranking.
- **The recency check.** *"Isso foi a pior parte, ou foi só a última?"* People report the most recent
  friction as if it were the worst.
- **The abandonment question.** *"Tem alguma coisa que você simplesmente parou de tentar fazer aí?"*
  Abandoned intentions never show up as complaints — the person stopped having the expectation. These
  are usually the most valuable findings in the whole debrief.
- **Solution vs. problem.** When the report arrives as a fix ("tinha que ter um botão de X"), name it
  and go back one level: what were you trying to do when you wanted that button? Same discipline as
  `scope-feature`'s X/Y test.

Two things not to do: don't lead ("não achou o filtro difícil de ver?" plants the finding), and
don't defend the interface. If a decision behind the screen was deliberate, that belongs in the
synthesis as context, not as a rebuttal mid-interview — arguing shuts the report down and you lose
the rest of it.

## Step 3: separate observation from interpretation

For every friction point, write two lines that are not allowed to blur:

- **O que aconteceu:** the observable episode. Timestamps, clicks, what was looked for, where it was
  found, how long, what was tried first.
- **A leitura:** why that probably happened — a label that doesn't match the mental model, an action
  hidden below the fold, a state with no feedback, a destructive action too close to a common one, a
  form asking for something the person doesn't have at hand yet.

The interpretation is a hypothesis and gets marked as one. Keeping the layers apart is what lets
someone later disagree with the reading without throwing away the observation, which is the durable
part.

## Step 4: classify — not everything here is a UI change

This is the step that decides where the work actually goes, and skipping it produces cosmetic fixes
for structural problems:

| Tipo de achado | Sinal | Vai para |
|---|---|---|
| **UI** | Está tudo lá, no lugar errado, com pouco destaque, sem feedback, com rótulo ruim | `create-ui` |
| **Fluxo / arquitetura de informação** | A ordem dos passos está errada, ou a coisa está na tela errada, ou exige um dado que a pessoa ainda não tem | Provavelmente feature — passa por `scope-feature` antes |
| **Conteúdo** | O texto, o nome do campo, a mensagem de erro ou o vazio da tela é que confundem | `create-ui`, mas como mudança de texto, não de layout |
| **Não deveria existir** | A tela resolve um problema que ninguém tem, ou duplica outra que já resolve | Vira o achado, e o conserto é remover — não redesenhar |
| **Dado / desempenho** | A tela está certa; o que dói é a espera ou o dado errado | Nem UI nem UX — vira bug ou tarefa técnica |

A finding that lands in the last two rows and gets handed to `create-ui` anyway comes back as a
prettier version of the same problem.

## Step 5: synthesize and hand off

```markdown
# Debrief de UX — [módulo/tela]

**Data:** YYYY-MM-DD · **Baseado em:** experiência própria | observação de terceiros | ambos

## Achados, do mais custoso ao menos

### 1. [nome curto do atrito]
- **O que aconteceu:** [episódio concreto]
- **A leitura (hipótese):** [por que provavelmente aconteceu]
- **Frequência:** [quantas vezes, com que regularidade] · **Custo por vez:** [tempo, erro, retrabalho, desistência]
- **Evidência:** relato próprio | observado em outra pessoa
- **Tipo:** UI | fluxo | conteúdo | não deveria existir | dado/desempenho
- **Encaminhamento:** [skill, e o que exatamente pedir a ela]

## O que funcionou bem
[O que não deve ser mexido. Uma redesenhada que conserta o atrito e quebra o que já estava bom
é líquido negativo, e sem esta seção ninguém sabe o que não tocar.]

## Não virou achado
[O que foi relatado mas não sobreviveu — o adjetivo sem episódio por trás, a preferência pessoal
sem custo, o atrito que aconteceu uma vez em três meses. Registrado para não voltar como novidade.]
```

Rank by **frequency × cost**, not by how irritating it felt — and say when a ranking rests on the
builder's own experience alone.

Then hand off explicitly, one line per destination, saying what to ask each skill for. Don't start
redesigning inside this skill: the debrief's value is being the evidence the redesign answers to, and
a skill that both collects the evidence and acts on it stops being able to tell you it found nothing.

**"Nada aqui justifica mexer" is a valid outcome.** If the whole debrief produced only low-frequency
expert annoyances, say that — and say it before offering to fix anything.
