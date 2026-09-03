# Subagent Orchestration Guidelines

These rules define the standard for parallel delegation and subagent orchestration.

## 1. When to Delegate to a Subagent
- **Long-running parallel tasks:** security audits, schema sweeps, or test suites that can run while the main agent keeps talking or editing the frontend.
- **Context isolation:** when research requires reading dozens of files or heavy logs that would needlessly pollute the main conversation's context window.

## 2. Model Selection by Workload
- **Fast/cheap model:** use for tasks requiring maximum speed and repetitive script execution (e.g. running the project's test suite, checking syntax, linters, quick lookups).
- **Strong/reasoning model:** use for tasks requiring deep architectural reasoning, security audits (`pentest`), transactional integrity, or critical refactors.

## 3. Workspace Modes and Repository Protection
- **`inherit` (default):** the subagent shares the same working directory as the main agent. Use for read, audit, and collaborative-edit tasks on the same branch.
- **`branch`/isolated worktree:** the subagent creates an isolated copy/branch. Use whenever the subagent will run risky code experiments or refactors that shouldn't affect the main working tree until approved.

## 4. Inter-Agent Communication and Notifications
- The main agent must NOT poll in a loop waiting for a subagent. The system wakes the main agent reactively as soon as the subagent finishes its task and sends its completion message.
