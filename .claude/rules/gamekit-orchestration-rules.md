# GameKit Cocos — Orchestration Rules

## Decision Tree

| # | User Request | Command |
|---|---|---|
| 1 | Game feature / implement | `/gk:cook` |
| 2 | Planning / architecture | `/gk:plan` |
| 3 | Bug / error / compile fail | `/gk:fix` |
| 4 | Run tests | `/gk:test` |
| 5 | Investigate / debug | `/gk:debug` |
| 6 | Code review | `/gk:review` |
| 7 | Documentation (docs/) | `/gk:docs` |
| 8 | Git operations | `/gk:git (cm|cp|pr|merge)` |
| 9 | Brainstorm / ideation | `/gk:brainstorm` |
| 10 | Technical question | `/gk:ask` |
| 11 | Explore codebase | `/gk:scout` |
| 12 | Session review | `/gk:watzup` |
| 13 | Skill/agent management | `/gk:issue`, `/gk:sync-back` |
| 14 | CK update check | `/gk:sync` |
| 15 | Triage issues/PRs | `/gk:triage` |

## Command → Agent Routing

| Command | Agent |
|---------|-------|
| `/gk:cook` | cocos-developer |
| `/gk:plan` | planner |
| `/gk:test` | cocos-tester |
| `/gk:fix` | cocos-debugger |
| `/gk:debug` | cocos-debugger |
| `/gk:review` | cocos-reviewer |
| `/gk:docs` | docs-manager |
| `/gk:git` | git-manager |
| `/gk:brainstorm` | brainstormer |
| `/gk:scout` | Explore agent |
| `/gk:ask` | built-in |
| `/gk:watzup` | git log review |
| `/gk:issue` | skills-manager |
| `/gk:sync-back` | skills-manager |
| `/gk:triage` | skills-manager |

## Agent Routing by File Path

```
assets/PlayableParamterTool/     → cocos-developer (parameter/SDK focus)
assets/PLAGameFoundation/        → cocos-developer (framework focus)
assets/scripts/                  → cocos-developer
assets/resources/                → cocos-developer
*.ts                             → cocos-developer
docs/                            → docs-manager
.claude/skills/                  → skills-manager
DEFAULT                          → cocos-developer
```

## Skill Auto-Activation (Quick Reference)

| Context | Skills |
|---------|--------|
| Parameter work | cocos-playable-parameter, cocos-playable-editor-tools |
| SDK/CTA | cocos-playable-sdk |
| Game states/views | cocos-playable-gameflow |
| Animations | cocos-playable-animations, cocos-playable-juice |
| Tutorials | cocos-playable-tutorials |
| Score/rewards | cocos-playable-score |
| Progression | cocos-playable-progression |
| Layout | cocos-playable-layout |
| Transitions | cocos-playable-transitions |
| Input handling | cocos-playable-input-service |
| Object pooling | cocos-playable-object-pool |
| State machine | cocos-playable-fsm |
| Signals/events | cocos-playable-signalbus |
| Async patterns | cocos-playable-async-utilities |
| Asset loading | cocos-playable-asset-management |

## Priority Order

1. GK Commands (full workflows)
2. GK Agents (specialized work)
3. GK Skills (auto-activated knowledge)
4. Standard Tools (trivial tasks only)
