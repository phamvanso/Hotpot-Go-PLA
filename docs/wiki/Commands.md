# Commands

**15 `/gk:*` commands** for Cocos Creator playable ads development.

## Core Development

| Command | Purpose | Agent | Arguments |
|---------|---------|-------|-----------|
| `/gk:cook` | Feature implementation | cocos-developer | `<task>` |
| `/gk:plan` | Game-aware planning | planner | `<task>` |
| `/gk:fix` | Bug fixing | cocos-debugger | `<issue>` |
| `/gk:test` | Verification | cocos-tester | — |

## Review & Debug

| Command | Purpose | Agent | Arguments |
|---------|---------|-------|-----------|
| `/gk:review` | Code review | cocos-reviewer | `[files]` |
| `/gk:debug` | Issue investigation | cocos-debugger | `<issue>` |

## Documentation

| Command | Purpose | Agent | Arguments |
|---------|---------|-------|-----------|
| `/gk:docs` | Documentation management | docs-manager | `[init|update|summarize]` |

## Git Operations

| Command | Purpose | Agent | Arguments |
|---------|---------|-------|-----------|
| `/gk:git` | Git ops (commit, push, PR, merge) | git-manager | `<cm|cp|pr|merge>` |

## Exploration

| Command | Purpose | Agent | Arguments |
|---------|---------|-------|-----------|
| `/gk:scout` | Codebase exploration | Explore agent | `<query>` |
| `/gk:ask` | Technical Q&A | built-in | `<question>` |
| `/gk:brainstorm` | Game-aware ideation | brainstormer | `<topic>` |
| `/gk:watzup` | Session review | git log | — |

## Meta

| Command | Purpose | Agent | Arguments |
|---------|---------|-------|-----------|
| `/gk:sync` | Track CK upstream updates | — | — |
| `/gk:sync-back` | Push .claude/ changes to gamekit-cocos PR | skills-manager | `[--dry-run]` |
| `/gk:issue` | Report skill/agent issues | skills-manager | `<description>` |
| `/gk:triage` | Triage GitHub issues & PRs | skills-manager | `[--dry-run|--auto]` |

## Auto-Chain Behavior

| Command | Auto-chains to | Reason |
|---------|---|---|
| `/gk:cook` | code review check | Verify implementation |
| `/gk:fix` | verification | Confirm fix works |

## Commands Requiring User Approval

- `/gk:git pr` — PR review needed
- `/gk:git cp` — Push confirmation needed
