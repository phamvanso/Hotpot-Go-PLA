# Code Review: OpenCode Migration Sync

**Date:** 2026-03-16
**Reviewer:** code-reviewer
**Scope:** .opencode/ directory setup, AGENTS.md, CLAUDE.md dual CLI section, sync script

---

## Overall Assessment

Migration is well-executed. All 16 OpenCode agents have correct frontmatter format. All 21 cocos-playable skills are byte-identical between `.claude/` and `.opencode/`. The sync script is functional and handles common edge cases. A few medium-priority issues found below.

---

## Critical Issues

**None.**

---

## High Priority

### H1. Sync script copies ALL skills, will overwrite OpenCode-native skills

The sync script iterates `"$CLAUDE_DIR/skills/"*/` which includes ALL skills (93 in `.claude/`), not just the 21 cocos-playable ones. If `.claude/` has skills with the same name as OpenCode-native skills (e.g., `scout`, `plan`, `ask`), running the script will **overwrite the OpenCode versions** with Claude Code versions.

Currently `.claude/skills/` has 93 entries vs `.opencode/skills/` has 87 -- the 6 extras are metadata files (`INSTALLATION.md`, `README.md`, etc.) not skill directories. However the shared skill names (scout, plan, ask, etc.) have **different frontmatter** between CLIs:
- Claude Code: `name: ck:scout`, `argument-hint`, `version`
- OpenCode skills: `name: ck:scout` (same)

**Actual comparison shows the skill frontmatter format is identical** -- both use `name`, `description`, `globs`, `alwaysApply` (or `argument-hint` for command-type skills). So this is lower risk than initially feared, BUT the script comment says "sync skills from .claude/ to .opencode/" implying one-way overwrite of ALL skills. If OpenCode-native skills have been customized independently, those customizations would be lost.

**Recommendation:** Either:
- (a) Add a filter to only sync `cocos-playable-*` skills (project-specific ones)
- (b) Add a `--project-only` flag that defaults to syncing only project skills
- (c) Document explicitly that the script syncs ALL skills and OpenCode-native skills should not be customized locally

### H2. playable-developer and playable-reviewer agents have `mode: primary` in OpenCode

Both playable agents use `mode: primary` while all other project agents (code-reviewer, planner, debugger, etc.) use `mode: subagent`. In OpenCode, `mode: primary` means the agent can be selected as the main agent. This is likely intentional per the CLAUDE.md guidance ("Always use project's custom agents"), but worth confirming this is the desired behavior -- having 4 primary agents (brainstormer + playable-developer + playable-reviewer + default) could cause confusion.

**Recommendation:** Verify this is intentional. If only `playable-developer` should be primary for daily use, set `playable-reviewer` to `mode: subagent`.

---

## Medium Priority

### M1. AGENTS.md references `.claude/rules/` paths

Lines 46-50 of AGENTS.md reference `.claude/rules/*` paths:
```
- Primary workflow: `./.claude/rules/primary-workflow.md`
- Development rules: `./.claude/rules/development-rules.md`
- Orchestration protocols: `./.claude/rules/orchestration-protocol.md`
```

OpenCode may not auto-load `.claude/rules/` files. The CLAUDE.md "Dual CLI Support" table shows "Rules: `.claude/rules/` (shared)" but this assumes OpenCode resolves those paths. If OpenCode only looks in `.opencode/rules/`, these references would be dead.

**Recommendation:** Verify OpenCode loads `.claude/rules/` or create symlinks/copies in `.opencode/rules/`.

### M2. AGENTS.md missing several sections present in CLAUDE.md

Comparing AGENTS.md to CLAUDE.md, the following sections are absent from AGENTS.md:
- **Parameter type hierarchy** (the inheritance tree)
- **Asset Conventions** (`resources/`, `game-assets/`, `ParameterToolBuild/`, design resolution)
- **Adding Audio** pattern
- **Store Links** configuration
- **Jenkins CI details** and `cfgTemplate.json`
- **Dependencies** section (`bytebrew-web-sdk`, `@types/node`)

These are useful context for an AI agent. The AGENTS.md is more condensed but may lack detail needed for correct implementation.

**Recommendation:** Add at minimum the Asset Conventions and Parameter type hierarchy sections, as these directly affect code correctness.

### M3. Duplicate sync script in `.opencode/scripts/`

The sync script exists at both `.claude/scripts/sync-opencode.sh` and `.opencode/scripts/sync-opencode.sh` (byte-identical). This violates DRY -- future edits must update both files.

**Recommendation:** Keep only the `.claude/scripts/` copy (it is the source of truth) and document the path in AGENTS.md. Or create a symlink.

### M4. opencode.json reference in AGENTS.md not verified

Lines 152-158 of AGENTS.md reference an `opencode.json` config file:
```json
{
  "instructions": ["docs/*.md", ".opencode/agents/*.md"]
}
```

This file was not part of the changed files. If it does not exist, this guidance is misleading.

**Recommendation:** Verify `opencode.json` exists and contains the referenced configuration.

---

## Low Priority

### L1. Skill frontmatter uses Claude Code conventions that may not apply to OpenCode

The cocos-playable skills use `globs` and `alwaysApply` fields. OpenCode-native skills (scout, plan, ask) use different fields like `argument-hint` and `version`. The `globs` field may not be recognized by OpenCode for auto-activation.

**Impact:** Skills would still work when manually activated but may not auto-trigger on matching file patterns.

### L2. Agent body references `$HOME/.claude/rules/`

The playable-developer agent body (line 51) says:
```
Also check `$HOME/.claude/rules/development-rules.md`
```
This is a Claude Code global path that would not exist on other developers' machines running OpenCode.

**Recommendation:** Remove or replace with project-local path `.claude/rules/development-rules.md`.

---

## Consistency Check Results

| Check | Status |
|-------|--------|
| All 16 .opencode/agents have correct OpenCode frontmatter | PASS |
| No agents have Claude Code frontmatter (name/model/tools-string) | PASS |
| All 21 cocos-playable skills present in .opencode/skills/ | PASS |
| Skills identical between .claude/ and .opencode/ | PASS (all 21 byte-identical) |
| Both playable agents present in .opencode/agents/ | PASS |
| Sync script `--dry-run` is side-effect-free | PASS (only echoes, no file ops) |
| Sync script handles missing directories | PASS (exits with error) |
| Sync script `set -euo pipefail` correct | PASS |
| `((count++)) \|\| true` handles set -e safely | PASS |

---

## Positive Observations

- Clean separation of concerns: skills (shared format) vs agents (format-specific)
- Sync script is well-structured with dry-run, counters, help flag
- All 14 original OpenCode agents maintained their correct format after the accidental overwrite + restore
- CLAUDE.md dual CLI documentation is clear and accurate about the frontmatter differences
- Change Propagation section in CLAUDE.md was updated to include both directories

---

## Recommended Actions (Priority Order)

1. **[H1]** Add skill filter to sync script (only `cocos-playable-*` or add `--all` flag for full sync)
2. **[M1]** Verify OpenCode resolves `.claude/rules/` paths or provide `.opencode/rules/` equivalents
3. **[M2]** Add Asset Conventions and Parameter type hierarchy to AGENTS.md
4. **[M3]** Remove duplicate sync script from `.opencode/scripts/`
5. **[M4]** Verify `opencode.json` exists with documented config
6. **[H2]** Confirm `mode: primary` is intentional for both playable agents
7. **[L2]** Replace `$HOME/.claude/` references in agent bodies with project-local paths

---

## Unresolved Questions

1. Does OpenCode recognize the `globs` and `alwaysApply` SKILL.md frontmatter fields, or are those Claude Code-specific?
2. Does OpenCode auto-load `.claude/rules/` directory or only `.opencode/rules/`?
3. Does `opencode.json` exist in the repo root? If not, should it be created?
4. Is `mode: primary` on both playable agents the desired configuration for OpenCode?
