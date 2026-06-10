# GameKit Cocos — Session Lifecycle

## Start of Session

1. Read `CLAUDE.md` — confirm Cocos version, project scope
2. **Detect execution context** (see `gamekit-execution-context.md`):
   - `ls assets/ 2>/dev/null` → Cocos project (full implementation)
   - Fails → gamekit-cocos repo (skills/docs/triage only)
3. Check `plans/` for active plan (most recent timestamp)
4. Call `TaskList` — identify `in_progress` tasks to resume
5. Activate baseline skills: `cocos-playable-parameter`, `cocos-playable-gameflow`

## During Work

- Use GK commands exclusively
- Track every task with `TaskUpdate` (start + finish)
- After code change: verify TypeScript compiles in editor
- After any error: update relevant `.claude/skills/` gotcha
- **After any skill file updated**: run `/gk:sync-back --dry-run` — if changes are generic, create PR
- **After discovering a skill/agent bug**: run `/gk:issue` to report to gamekit-cocos

### Self-Validation Rule (MANDATORY)

**AI MUST verify its own work before asking user to test.**

1. After ANY fix/update/implementation: verify TypeScript compiles in Cocos Editor → confirm zero errors
2. After ANY skill update: read the skill file back → verify content is correct
3. After ANY parameter change: verify `PlayableConfig.ts` → `onUpdate` wiring is complete
4. **NEVER ask user "please test this"** until you have confirmed it works yourself
5. If you cannot verify (e.g., needs visual check in editor), state exactly what you verified and what remains

## Finalize Phase/Feature

1. `cocos-reviewer` — code review
2. `docs-manager` — update docs/ if needed
3. **Sync-back check**: if any `.claude/skills/` files were modified, run `/gk:sync-back`
4. `git-manager` — `/gk:git cm` with conventional commit

## Wrap Session

- Run `/gk:watzup` equivalent: `git log --oneline -10`
- Confirm all `in_progress` tasks → `completed`
- **Sync-back audit**: `git diff --name-only HEAD~10 | grep '.claude/skills/'` — if any skill files changed and weren't synced, run `/gk:sync-back` now
- Note blocked tasks and blockers
