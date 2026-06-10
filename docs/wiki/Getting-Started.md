# Getting Started

## Prerequisites

- **Claude Code CLI** (latest version)
- **Cocos Creator 3.8.7**
- **Node.js 18+** (for semantic-release tooling)

## Installation

### Copy into existing Cocos project

```bash
# From gamekit-cocos repo root
cp -r .claude/ /path/to/your/cocos-project/.claude/
cp CLAUDE.md /path/to/your/cocos-project/CLAUDE.md
```

### Or clone and copy

```bash
git clone git@github.com:The1Studio/gamekit-cocos.git
cp -r gamekit-cocos/.claude/ /path/to/your/project/.claude/
cp gamekit-cocos/CLAUDE.md /path/to/your/project/CLAUDE.md
```

## Post-Install Structure

```
your-cocos-project/
├── .claude/
│   ├── agents/           (12 agents)
│   ├── skills/           (38 skills)
│   ├── rules/            (6 orchestration rules)
│   └── metadata.json
├── CLAUDE.md             (root instructions)
├── assets/
│   ├── scripts/
│   ├── PLAGameFoundation/
│   └── PlayableParamterTool/
└── ...
```

## First Commands

```bash
# Start Claude Code in your project
claude

# Plan a feature
/gk:plan "add score system with combo multiplier"

# Implement it
/gk:cook "add score system with combo multiplier"

# Review the code
/gk:review

# Commit with conventional format
/gk:git cm
```

## Verify Setup

1. Open your Cocos project in Claude Code
2. Run `/gk:ask "what skills are available?"`
3. Claude should list all 38 skills (23 cocos-playable-* knowledge + 15 gk-* command skills)
4. Run `/gk:scout "PlayableConfig"` to verify codebase access

## Troubleshooting

**Skills not activating?**
- Verify `.claude/skills/` directory exists with 38 subdirectories
- Each skill must have a `SKILL.md` file

**Agents not found?**
- Verify `.claude/agents/` has 12 `.md` files
- Check agent frontmatter format (name, description, model, tools)

**Commands not working?**
- Ensure CLAUDE.md is in project root
- Verify Claude Code CLI is latest version
