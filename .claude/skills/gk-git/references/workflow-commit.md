# Commit Workflow

Execute via `git-manager` subagent.

## Step 1: Stage + Analyze

```bash
git add -A && \
echo "=== STAGED ===" && git diff --cached --stat && \
echo "=== SECURITY ===" && \
git diff --cached | grep -c -iE "(api[_-]?key|token|password|secret|credential)" | awk '{print "SECRETS:"$1}' && \
echo "=== GROUPS ===" && \
git diff --cached --name-only | awk -F'/' '{
  if ($0 ~ /\.(md|txt)$/) print "docs:"$0
  else if ($0 ~ /\.claude/) print "config:"$0
  else if ($0 ~ /package\.json|lock/) print "deps:"$0
  else if ($0 ~ /ParameterToolBuild/) print "SKIP:"$0
  else print "code:"$0
}'
```

**If SECRETS > 0:** STOP, show matches, block commit.
**If SKIP files present:** exclude from staging — never commit `ParameterToolBuild/`, `temp/`, `library/`.

## Step 2: Split Decision

**Single commit:** Same type/scope, FILES ≤ 3, LINES ≤ 50

**Multi commit:** Mixed types/scopes — group by:
- Group 1: `config:` → `chore(config): ...`
- Group 2: `deps:` → `chore(deps): ...`
- Group 3: `docs:` → `docs: ...`
- Group 4: `code:` → `feat|fix|perf: ...`

Note: use `feat`, `fix`, or `perf` for `.claude/` files — not `docs`.

## Step 3: Commit

**Single:**
```bash
git commit -m "type(scope): description"
```

**Multi (sequential):**
```bash
git reset && git add file1 file2 && git commit -m "type(scope): desc"
```
Repeat for each group.

## Cocos Scopes

```
parameter, sdk, gameflow, signal, animation, tutorial, score,
ui, editor, audio, layout, transition, pool, fsm, asset, docs, chore, ci
```

## Body Format (for significant changes)

```
type(scope): short subject line

- What changed and why
- Impact on parameter system / SDK / game flow
- Breaking changes if any
```
