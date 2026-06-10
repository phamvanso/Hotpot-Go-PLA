# Agents

**12 specialized agents** in `.claude/agents/`.

## Cocos Agents (6)

| Agent | When to Use |
|-------|-----------|
| `cocos-developer` | Parameter system, SDK, game flow, views, audio — implementation only |
| `cocos-reviewer` | Parameter wiring, SDK compat, signal flow, size impact, pattern compliance |
| `cocos-debugger` | Dedicated runtime debugging, error investigation, root cause analysis |
| `cocos-tester` | In-editor verification, smoke tests, regression checks |
| `cocos-optimizer` | Size/performance optimization, bundle analysis, import auditing |
| `cocos-validator` | Runtime validation, parameter wiring checks, signal flow verification |

## Infrastructure (6)

| Agent | When to Use |
|-------|-----------|
| `planner` | Implementation planning with size constraints, parameter schema design |
| `brainstormer` | Playable ads ideation with feasibility filter (size, SDK, performance) |
| `git-manager` | Cocos-aware git operations with conventional commits |
| `docs-manager` | Documentation updates (docs/ directory) |
| `project-manager` | Phase coordination, task tracking, agent delegation |
| `skills-manager` | Skill governance, `/gk:issue` reports, skill maintenance |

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

## Command → Agent Routing

| Command | Agent |
|---------|-------|
| `/gk:cook` | cocos-developer |
| `/gk:plan` | planner |
| `/gk:fix` | cocos-debugger |
| `/gk:test` | cocos-tester |
| `/gk:debug` | cocos-debugger |
| `/gk:review` | cocos-reviewer |
| `/gk:docs` | docs-manager |
| `/gk:git` | git-manager |
| `/gk:brainstorm` | brainstormer |
| `/gk:scout` | Explore agent |
| `/gk:ask` | built-in |
| `/gk:watzup` | git log |
| `/gk:sync` | — |
| `/gk:issue` | skills-manager |
| `/gk:sync-back` | skills-manager |
