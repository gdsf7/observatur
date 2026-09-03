# Governance Log — ObservaTur

## Syncs

### 2026-09-03 — Deploy: staging → root local (**somente aditivo**, por segurança)

Alvo: `C:\Users\LAB MAKER\Desktop\ObservaTur\observatur\.agents`.

**A descoberta que definiu o modo deste deploy:** o root deste projeto tem rules e skills
**autorais**, escritas para o ObservaTur, que nunca foram absorvidas pelo hub. `rules/backend.md`
tem 126 linhas no root contra 84 genéricas no staging e começa com "Backend — ObservaTur";
`rules/security.md` tem 116 contra 60 e fala de dados governamentais e aplicação pública;
`skills/code-review` tem 121 contra 78. O staging carrega as versões **canônicas genéricas**.

Deployar staging por cima disso destruiria o conteúdo mais valioso que este projeto tem. Então o
deploy foi **estritamente aditivo**: só arquivos que não existiam no root.

**Adicionado (15 arquivos):** `ALWAYS.md`, `GOVERNANCE_LOG.md`, as rules `investigation-scope.md`,
`security-baseline.md`, `subagents.md`, `task-intake.md`, `ui-standards.md`, e as skills
`audit-governance`, `audit-ui`, `debrief-ux`, `map-module`, `pm` (+ template), `write-adr`, mais
`create-ui/references/design-tokens.md`.

**Removido:** `sprint-notion`, `sync-governance`, `prototype-ui` — mortas, substituídas por `pm`,
`sync-hub` e pelo modo Live Prototype da `create-ui`.

**NÃO tocado — 16 arquivos:** os 12 autorais acima mais `context/PROJECT_BRIEF.md`,
`rules/git-workflow.md`, `skills/document-feature` e `skills/plan-feature`, onde os dois lados
mudaram. **Todos precisam de um Absorb (root → staging) antes de qualquer deploy futuro**, senão a
próxima passada vai enfrentar o mesmo bloqueio.

**Não criado:** a árvore `.claude/`. Este root não tem nenhuma — criá-la é decisão (o projeto usa
Claude Code?), não consequência de um deploy.

**Anomalia estrutural encontrada:** este projeto **versiona `.agents/` no git** (21 arquivos
rastreados) e o `.gitignore` dele não ignora `.claude/` nem `.agents/`. Isso contraria o modelo do
hub, em que a cópia local é working copy e o hub é a fonte rastreada — do jeito que está, o mesmo
conteúdo tem duas histórias. As 3 remoções acima já aparecem como deleções no `git status` do
projeto. Resolver isso exige `git rm --cached` além do `.gitignore`, o que é decisão do usuário e
não foi feito aqui.
