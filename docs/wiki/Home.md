# GameKit Cocos

Claude Code toolkit for Cocos Creator 3.8.7 playable ads development.

## Quick Stats

- **15 Commands** (`/gk:*`)
- **12 Agents** (6 Cocos + 6 infrastructure)
- **38 Skills** (23 knowledge + 15 command skills)

## Installation

```bash
# Copy into your Cocos Creator project
cp -r .claude/ /path/to/your/cocos-project/.claude/
cp CLAUDE.md /path/to/your/cocos-project/CLAUDE.md
```

## Prerequisites

- Claude Code CLI (latest)
- Cocos Creator 3.8.7
- Node.js 18+

## Most-Used Commands

| Command | What It Does |
|---------|------------|
| `/gk:cook <task>` | Feature implementation end-to-end |
| `/gk:plan <task>` | Phased implementation plan |
| `/gk:fix <issue>` | Bug fixing with Cocos context |
| `/gk:review` | Code review (parameter wiring, SDK, size) |
| `/gk:git cm` | Conventional commit with Cocos scopes |

## Wiki Pages

- [Commands](Commands) — 15 `/gk:*` commands
- [Agents](Agents) — 12 agents, routing matrix
- [Skills](Skills) — 38 skills by category
- [Architecture](Architecture) — Decision tree, routing, error recovery
- [Getting Started](Getting-Started) — Installation, first setup

## Relationship to GameKit Unity

- GameKit Cocos mirrors [GameKit Unity](https://github.com/The1Studio/gamekit-unity)'s architecture
- Same command system (`/gk:*`), same orchestration patterns
- Different domain: Cocos Creator 3.8.7 playable ads vs Unity 6 DOTS
- Both standalone — no cross-dependency

## Repository

- Source: `git@github.com:The1Studio/gamekit-cocos.git`
