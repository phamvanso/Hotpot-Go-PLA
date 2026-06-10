# Architecture

## Decision Tree

When a user makes a request, route to the correct GK command:

| # | User Request | Command |
|---|---|---|
| 1 | Game feature / implement | `/gk:cook` |
| 2 | Planning / architecture | `/gk:plan` |
| 3 | Bug / error / compile fail | `/gk:fix` |
| 4 | Run tests / verify | `/gk:test` |
| 5 | Investigate / debug | `/gk:debug` |
| 6 | Code review | `/gk:review` |
| 7 | Documentation | `/gk:docs` |
| 8 | Git operations | `/gk:git` |
| 9 | Brainstorm | `/gk:brainstorm` |
| 10 | Technical question | `/gk:ask` |
| 11 | Explore codebase | `/gk:scout` |
| 12 | Session review | `/gk:watzup` |
| 13 | Skill/agent management | `/gk:issue`, `/gk:sync-back` |
| 14 | CK update check | `/gk:sync` |

## Skill Activation Algorithm

1. File path → agent routing
2. Request keywords → skill activation
3. Always active: `cocos-playable-parameter`, `cocos-playable-gameflow`
4. Context extras: SDK code → `cocos-playable-sdk`, animation → `cocos-playable-juice`

## Command Chaining

| Chain | Steps |
|-------|-------|
| Plan → Implement | `/gk:plan` → `/gk:cook` |
| Implement → Validate | `/gk:cook` → `/gk:review` |
| Debug cycle | `/gk:debug` → `/gk:fix` → `/gk:review` |

## Error Recovery

| Error | Command | Action |
|-------|---------|--------|
| TS compile error | `/gk:fix` → cocos-debugger | Fix TS, check `db://` imports |
| Parameter not updating | `/gk:fix` → cocos-debugger | Check onUpdate wiring |
| Signal not received | `/gk:debug` → cocos-debugger | Verify subscription timing |
| Size budget exceeded | `/gk:review` → cocos-optimizer | Audit imports, remove unused |
| Animation stacking | `/gk:fix` → cocos-debugger | Add Tween.stopAllByTarget() |

## Session Lifecycle

**Start**: Read CLAUDE.md → Check plans/ → TaskList → Activate baseline skills
**During**: GK commands → TaskUpdate → Verify in editor → Update skill gotchas
**Finalize**: cocos-reviewer → docs-manager → git-manager
**Wrap**: git log → Confirm tasks → Note blockers

## Priority Order

1. GK Commands (full workflows)
2. GK Agents (specialized work)
3. GK Skills (auto-activated knowledge)
4. Standard Tools (trivial tasks only)
