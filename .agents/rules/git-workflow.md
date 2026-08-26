# Git, Terminal, and Workflow — ObservaTur

These rules define the mandatory standard for version control, terminal usage, and delivery on the ObservaTur project. They apply regardless of which AI tool is driving the session.

---

## 1. Terminal and Shell

- **Always `cmd.exe` on Windows, never PowerShell.**
- Run commands separately when possible: `git add .` then `git commit -m "..."`.
- Combined via cmd: `cmd.exe /c "git add . && git commit -m \"title\" -m \"body\""` (escape inner quotes with `\"`).

---

## 2. Commits

- **Always ask for confirmation before committing.** Never auto-commit because a change finished — propose the message, wait for the user's go-ahead.
- **Format:** Conventional Commits (`type(scope): short title`) with a body that explains what changed and why.
- **Language — English, always.** Both the title and body must be in English.

```
feat(spots): add Hashids encoding to spot route parameters

Replaces raw numeric IDs in /admin/spot/edit/{id} and the public
spot routes with Hashids-encoded values to prevent ID enumeration.
Decoding handled in SpotController via the Hashids service.
```

---

## 3. Clean Commit Messages (No AI References)

- **Never** mention a skill name, subagent, AI tool, or internal review process in a commit message (`brutal-review`, `code-review`, etc.).
- Messages must be strictly technical — what changed in the code, not what process produced it.

---

## 4. Code and Build Validation

After any code change, confirm the app is still healthy:

- Backend (tests): `vendor\bin\pest`
- Frontend (bundle): `npm run build`

Never mark work done without running both.

---

## 5. Repository Cleanliness

- **No orphan files:** Never leave draft files, temp logs, dumps, or loose scripts at the project root (`debug.php`, `output.txt`, etc.).
- Before marking work done: run `git status` to confirm nothing stray was left behind.
- `console.log` / `dd()` / `var_dump()` may exist in feature branches but must **never** reach `develop` or `main`.
- Governance skill state files (`.ai_review_state.md`, `.agents_catchup_last_run`) belong in `observatur/.gitignore` — they are working state, not project history.

---

## 6. Branch Naming and Lifecycle

### Naming convention

| Type | Pattern | Example |
|---|---|---|
| New feature | `feat/short-description` | `feat/city-detail-map` |
| Bug fix | `fix/short-description` | `fix/operator-null-coordinates` |
| Urgent prod fix | `hotfix/short-description` | `hotfix/admin-auth-bypass` |
| Docs / config | `chore/short-description` | `chore/update-ob-docs` |
| Refactor | `refactor/short-description` | `refactor/admin-controller-split` |

### Feature lifecycle

```
1. Branch from develop:
   git checkout develop && git checkout -b feat/name

2. Develop with continuous commits on the branch

3. Before PR: remove dd()/console.log, run pest and npm run build

4. Open PR: feat/name -> develop

5. After merge: delete local and remote branch
```

### Hotfix flow

```
1. Branch from main (not develop):
   git checkout main && git checkout -b hotfix/description

2. Fix, test, commit

3. Merge into BOTH main AND develop
```

---

## 7. Committing Frequency (Incremental Commits)

- **Commit early, commit often:** Never stack changes across different logical features or files into one giant commit. Make atomic, incremental commits as soon as a logical unit of work is completed and validated (e.g. database migration created, controller action implemented, frontend page styled).
- **Propose and confirm:** Each incremental commit still requires explicit user confirmation. Propose the commit message and wait for the user's approval before executing the commit.

---

## 8. Hub vs. Project — Governance Changes

Changes to governance content (`rules/`, `skills/`, `context/`) are authored in the `ob-docs` hub and committed there. Changes that reach the `observatur` project's `.agents/` folder arrive only via the `sync-governance` skill's deploy mode.

**Never edit governance files directly in `observatur` with the intent to "sync back later."** If a governance file was edited directly in `observatur` (workflow slip), use `sync-governance`'s port-in mode to pull the change back into the hub first — the hub is always the source of truth, and letting the two diverge silently is the failure mode this rule exists to prevent.
