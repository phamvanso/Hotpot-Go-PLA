# OpenCode AI CLI Research Report

**Date:** 2026-03-16
**Status:** Project Archived (Sept 18, 2025)
**Tech Stack:** Go + Bubble Tea + SQLite

---

## Executive Summary

OpenCode was an open-source, terminal-first AI coding CLI built in Go. **It is no longer maintained** and was archived in September 2025. Development has migrated to **"Crush"** (same author + Charm team). OpenCode had **strong extensibility features comparable to Claude Code** but with different architecture. Migration would be technically feasible but the project is now a legacy reference only.

---

## 1. What is OpenCode?

### Project Definition
- **GitHub:** [opencode-ai/opencode](https://github.com/opencode-ai/opencode) (archived, read-only)
- **Website:** opencode.ai (docs still hosted)
- **Purpose:** Terminal-first AI coding assistant with interactive TUI, supporting multiple LLM providers
- **Tech Stack:** Go, Bubble Tea (TUI), SQLite (session storage), LSP integration
- **License:** MIT

### Key Statistics
- 120K GitHub stars
- 800 contributors
- 5M monthly developers reached
- Supported 7 LLM providers: OpenAI, Anthropic Claude, Google Gemini, AWS Bedrock, Groq, Azure OpenAI, OpenRouter

### Current State
- **ARCHIVED:** September 18, 2025
- **Status:** Read-only, no new development
- **Migration:** Successor project is **"Crush"** (developed by original author + Charm team)

---

## 2. Custom Agents Support

### ✓ YES - Full Support

OpenCode has a **robust custom agent system:**

**Creation Methods:**
1. Interactive: `opencode agent create` (guided setup)
2. Manual: JSON in `opencode.json` or Markdown with YAML frontmatter

**Configuration Locations:**
- Global: `~/.config/opencode/agents/`
- Per-project: `.opencode/agents/`

**Agent Configuration Options:**
- `mode`: `primary`, `subagent`, or `all`
- `description`: (required) what the agent does
- `model`: Override default LLM
- `temperature`: Randomness control (0.0-1.0)
- `tools`: Enable/disable capabilities (file editing, bash, etc.)
- `permission`: `"ask"`, `"allow"`, or `"deny"` for actions
- `prompt`: Custom system prompt file path
- `max_steps`: Limit agentic iterations
- `color`: UI customization
- `hidden`: Hide from `@` autocomplete

**Built-in Agents:** Two primary agents included—Build and Plan. You can switch via `@mention` during sessions.

**Comparison to Claude Code:** Similar to `.claude/agents/` directory with JSON configs, but OpenCode supports both JSON and Markdown formats with clearer mode distinction (primary vs subagent).

---

## 3. Custom Skills/Commands Support

### ✓ YES - Agent Skills + Custom Commands

#### Agent Skills (Reusable Instructions)
Skills are on-demand knowledge loaded dynamically via native `skill` tool.

**File Structure:**
```
.opencode/skills/
├── skill-name-1/
│   └── SKILL.md
├── skill-name-2/
│   └── SKILL.md
```

Also searches: `~/.config/opencode/skills/`, `.claude/skills/` (backward compatible), `.agents/skills/`

**SKILL.md Requirements:**
```yaml
---
name: skill-name (1-64 lowercase alphanumeric + hyphens)
description: What the skill does (1-1024 chars)
license: (optional)
compatibility: (optional)
metadata: (optional)
---
[Markdown content describing the skill]
```

**Discovery:** Walks up git worktree from CWD to find project-local skills, then loads global definitions.

#### Custom Commands
Predefined prompts stored as Markdown files. OpenCode searches multiple locations for command definitions. Similar to Claude Code's slash commands but less emphasized in docs.

**Comparison to Claude Code:**
- Skills system nearly identical (SKILL.md format, discovery pattern)
- Less robust than Claude Code's slash commands (50+ built-in + custom)
- No explicit "commands" directory structure documented (unlike `/cook`, `/plan`, `/debug`)

---

## 4. MCP (Model Context Protocol) Support

### ✓ YES - Full Support

OpenCode **fully supports MCP servers:**

**Configuration:**
```json
{
  "mcp": {
    "server-name": {
      "command": "command to start server",
      "args": ["arg1", "arg2"]
    }
  }
}
```

**In opencode.json:**
- Define MCP servers under the `"mcp"` option
- Can specify command and arguments
- Loaded at runtime alongside agent tools

**Comparison to Claude Code:** Feature parity—both support MCP via config files. OpenCode's approach is more compact (single JSON object vs Claude Code's global registry).

---

## 5. Hooks (Pre/Post Tool Execution)

### ✓ YES - Plugin Hooks System

OpenCode has a **comprehensive event-driven plugin architecture** with hooks at multiple execution points.

**Plugin System Basics:**
- JavaScript/TypeScript modules in `.opencode/plugins/` or `~/.config/opencode/plugins/`
- Auto-loaded at startup
- Can be npm packages (specified in config)

**Available Hooks (Event Categories):**
1. **Command Events:** `command.executed`
2. **File Events:** `file.edited`, `file.watcher.updated`
3. **Tool Events:** `tool.execute.before`, `tool.execute.after` ← *Pre/post execution*
4. **Session Events:** `session.created`, `session.compacted`, `session.updated`
5. **Message, Permission, Server, LSP, TUI, Shell, Todo Events**

**Plugin Context:**
```typescript
{
  project: CurrentProjectInfo,
  client: OpenCodeSDKClient,
  $: BunShellAPI,
  directory: CWD,
  worktree: GitWorktreePath
}
```

**Hook Structure:**
```typescript
export default function plugin(context) {
  return {
    "tool.execute.before": async (event) => { /* ... */ },
    "tool.execute.after": async (event) => { /* ... */ }
  };
}
```

**Loading Precedence:**
1. Global config plugins
2. Project config plugins
3. Global plugin directory
4. Project plugin directory

**Comparison to Claude Code:** Claude Code has simpler hook system (pre/post bash, pre-commit). OpenCode's hooks are more granular (14+ event types across domains).

---

## 6. Custom Rules/Instructions Support

### ✓ YES - AGENTS.md + CLAUDE.md Fallback

OpenCode has a **rule/instruction system similar to Cursor:**

**Configuration Files:**
```
.
├── AGENTS.md              (project-level, primary)
├── opencode.json          (with "instructions" field)
└── ~/.config/opencode/
    └── AGENTS.md          (global fallback)
```

**AGENTS.md Format:**
- Plain Markdown with custom project guidelines
- Auto-generated via `/init` command (scans project)
- Applies to directory and subdirectories

**Extended Instructions (opencode.json):**
```json
{
  "instructions": [
    "CONTRIBUTING.md",
    "docs/guidelines.md",
    ".cursor/rules/*.md",
    "https://example.com/rules.md"
  ]
}
```

**Backward Compatibility:**
- Falls back to `CLAUDE.md` and `~/.claude/CLAUDE.md` if AGENTS.md not found
- Fallback can be disabled via environment variables

**Precedence Order:**
1. Local `AGENTS.md` (traversing up from CWD)
2. Global `~/.config/opencode/AGENTS.md`
3. Claude Code fallback files (CLAUDE.md)

**Comparison to Claude Code:** Nearly identical. OpenCode uses `AGENTS.md` as primary (Cursor convention), with CLAUDE.md fallback. Supports external file references + glob patterns (better for monorepos than Claude Code).

---

## 7. Configuration Format

### JSON/JSONC (No YAML)

**Primary Config File:** `opencode.json` (JSON with Comments)

**Configuration Schema Locations:**
- Server/runtime config: `opencode.ai/config.json`
- TUI settings: `opencode.ai/tui.json`

**Key Configuration Sections:**
```json
{
  "model": "claude-3-5-sonnet",
  "provider": "anthropic",
  "temperature": 0.7,
  "tools": { "bash": true, "file_edit": true },
  "agents": { /* ... */ },
  "mcp": { /* ... */ },
  "commands": { /* ... */ },
  "instructions": [ /* ... */ ],
  "permissions": { /* ... */ },
  "theme": "dark",
  "keybinds": { /* ... */ },
  "plugins": ["@npm-org/plugin"],
  "experimental": { /* ... */ }
}
```

**Configuration Merge Strategy:**
Settings merge (not replace) across multiple sources in this precedence:
1. Remote organizational config
2. Global user config (`~/.config/opencode/opencode.json`)
3. Custom path (`OPENCODE_CONFIG` env var)
4. Project config (`opencode.json` in project root)
5. Runtime overrides

**Locations (Hierarchical):**
- Global: `~/.config/opencode/opencode.json`
- Project: `./opencode.json`
- Environment: `$OPENCODE_CONFIG` (custom path)
- Organizational: Remote server-managed config

**Comparison to Claude Code:**
- Claude Code: YAML in `.claude/` directory (skills, agents, rules as separate files)
- OpenCode: JSON/JSONC in single `opencode.json` (centralized, flatter structure)
- OpenCode is more monolithic; Claude Code is more modular

---

## 8. Comparison: OpenCode vs Claude Code CLI

| Feature | Claude Code | OpenCode | Notes |
|---------|------------|----------|-------|
| **Custom Agents** | ✓ (`.claude/agents/`) | ✓ (`.opencode/agents/`) | Both support JSON config; OpenCode adds Markdown format |
| **Skills/Commands** | ✓✓ (54 skills, 50+ commands) | ✓ (agent skills only) | Claude Code more comprehensive; OpenCode lighter |
| **MCP Support** | ✓ (global registry) | ✓ (per-project config) | Feature parity |
| **Hooks/Plugins** | ✓ (bash pre/post) | ✓✓ (14+ event types) | OpenCode more granular |
| **Rules/Instructions** | ✓ (CLAUDE.md) | ✓ (AGENTS.md + fallback) | OpenCode more Cursor-aligned |
| **Configuration Format** | YAML (distributed) | JSON/JSONC (centralized) | Different philosophy |
| **Plugin/Extension System** | Limited (MCP focus) | Rich (JS/TS plugins + npm) | OpenCode designed for extensibility |
| **Project Status** | ✓ Active (Anthropic) | ✗ Archived (Sept 2025) | Claude Code is current; OpenCode is legacy |
| **Language** | Python/TypeScript | Go | Different tech stacks |
| **Terminal UI** | Native VSCode | Bubble Tea (TUI) | Different approaches |

---

## 9. Migration Feasibility Assessment

### High-Level Compatibility
- **Skills:** Nearly 1:1 migrationable (SKILL.md format compatible)
- **Rules:** AGENTS.md backward-compatible with CLAUDE.md
- **Agents:** Configuration format differs (JSON vs YAML) but concept identical
- **MCP:** Fully supported, simpler config
- **Plugins:** OpenCode's hooks more granular than Claude Code's

### Migration Effort Estimate
**If planning to migrate Claude Code setup to OpenCode:**
- **Skills:** 2-3 hours (rename SKILL.md, verify frontmatter)
- **Agents:** 4-5 hours (convert YAML configs to JSON, restructure)
- **Rules:** 1 hour (rename CLAUDE.md → AGENTS.md, add to opencode.json)
- **Plugins:** 6-8 hours (rewrite bash hooks as JS/TS plugins)
- **Total:** 13-17 hours (medium effort)

### Caveats
1. **Project is archived** — No ongoing support or updates
2. **Successor is Crush** — If committing to the ecosystem, Crush is the forward path
3. **Feature gaps** — OpenCode has fewer built-in skills/commands than Claude Code
4. **Plugin complexity** — JS/TS plugins have higher barrier than bash hooks

---

## Key Gotchas & Observations

### 1. Project Status is Critical
OpenCode was archived September 2025. Using it for new projects is **not recommended** unless you're explicitly maintaining a legacy codebase. The successor, **Crush**, is the evolution.

### 2. Configuration Philosophy Differs
- **Claude Code:** Distributed (agents, skills, rules as separate files) → modular, readable
- **OpenCode:** Centralized (single opencode.json) → compact, but becomes unwieldy at scale

### 3. Plugin Complexity
OpenCode's plugin system is powerful but requires JavaScript/TypeScript—higher barrier than Claude Code's bash hooks. Plugins have access to Bun's shell API, making them capable but also heavyweight.

### 4. Backward Compatibility
OpenCode explicitly supports CLAUDE.md fallback, recognizing the Claude Code ecosystem. This is a design strength but indicates OpenCode was designed partially as a Claude Code alternative.

### 5. Skills Discovery is Git-Aware
OpenCode walks the git worktree tree during skill discovery. This is more robust than Claude Code's path-based search but assumes strict monorepo structure.

---

## Unresolved Questions

1. **Is Crush a drop-in replacement?** What's the migration path from OpenCode to Crush?
2. **Plugin security model:** Are there sandboxing or permission controls for JS/TS plugins beyond the "ask/allow/deny" framework?
3. **Performance:** How does Go + Bubble Tea compare to Python/TypeScript in terms of memory and startup time?
4. **Community:** How many plugins/skills exist in the ecosystem vs Claude Code's 54+ skills?

---

## Sources

- [OpenCode GitHub (Archived)](https://github.com/opencode-ai/opencode)
- [OpenCode Agents Documentation](https://opencode.ai/docs/agents/)
- [OpenCode Plugins Documentation](https://opencode.ai/docs/plugins/)
- [OpenCode Skills Documentation](https://opencode.ai/docs/skills/)
- [OpenCode Configuration Documentation](https://opencode.ai/docs/config/)
- [OpenCode Rules Documentation](https://opencode.ai/docs/rules/)
- [Awesome OpenCode Resources](https://github.com/awesome-opencode/awesome-opencode)
