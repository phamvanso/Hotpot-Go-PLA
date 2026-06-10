#!/usr/bin/env bash
# sync-opencode.sh — Sync skills from .claude/ to .opencode/
# Usage: bash .claude/scripts/sync-opencode.sh [--dry-run]
# Direction: .claude/ → .opencode/ (one-way, .claude/ is source of truth)
# NOTE: Only syncs SKILLS (body content is identical). Agents are NOT synced
# because Claude Code and OpenCode have incompatible frontmatter formats:
#   Claude Code: name, model, tools (comma string)
#   OpenCode: description, mode, tools (YAML map with booleans)
# Agents must be maintained separately for each CLI.

set -euo pipefail

# Find repo root (script lives in .claude/scripts/)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

CLAUDE_DIR="$REPO_ROOT/.claude"
OPENCODE_DIR="$REPO_ROOT/.opencode"

DRY_RUN=false

# Parse args
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
    --help|-h)
      echo "Usage: $0 [--dry-run]"
      echo "  Syncs skills from .claude/ to .opencode/"
      echo "  Agents are NOT synced (incompatible frontmatter formats)"
      exit 0
      ;;
    *) echo "Unknown arg: $arg"; exit 1 ;;
  esac
done

# Counters
COPIED=0
SKIPPED=0
UPDATED=0

sync_item() {
  local src="$1" dest="$2" label="$3"
  if [ ! -e "$dest" ]; then
    if $DRY_RUN; then
      echo "  [NEW] $label"
    else
      cp -r "$src" "$dest"
      echo "  [NEW] $label"
    fi
    ((COPIED++)) || true
  else
    # Compare contents — update if different
    if ! diff -rq "$src" "$dest" &>/dev/null; then
      if $DRY_RUN; then
        echo "  [UPD] $label"
      else
        rm -rf "$dest"
        cp -r "$src" "$dest"
        echo "  [UPD] $label"
      fi
      ((UPDATED++)) || true
    else
      ((SKIPPED++)) || true
    fi
  fi
}

# Validate directories exist
if [ ! -d "$CLAUDE_DIR" ]; then
  echo "Error: $CLAUDE_DIR not found"
  exit 1
fi
if [ ! -d "$OPENCODE_DIR" ]; then
  echo "Error: $OPENCODE_DIR not found"
  exit 1
fi

$DRY_RUN && echo "[DRY RUN MODE]"
echo "Source: .claude/skills/ → Dest: .opencode/skills/"
echo "(Agents skipped — incompatible frontmatter formats)"
echo ""

# Sync skills only (agents have different frontmatter between CLIs)
echo "Skills:"
mkdir -p "$OPENCODE_DIR/skills"
for skill in "$CLAUDE_DIR/skills/"*/; do
  [ -d "$skill" ] || continue
  name="$(basename "$skill")"
  sync_item "$skill" "$OPENCODE_DIR/skills/$name" "skills/$name"
done
echo ""

# Summary
echo "Done: $COPIED new, $UPDATED updated, $SKIPPED unchanged"
$DRY_RUN && echo "(No files were modified — dry run)" || true
