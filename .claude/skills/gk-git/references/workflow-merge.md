# Merge Workflow

Execute via `git-manager` subagent.

## Variables
- `TO_BRANCH`: target branch (defaults to `main`)
- `FROM_BRANCH`: source branch (defaults to current branch)

## Step 1: Sync with Remote

```bash
git fetch origin
git checkout {TO_BRANCH}
git pull origin {TO_BRANCH}
```

## Step 2: Merge from Remote

```bash
git merge origin/{FROM_BRANCH} --no-ff -m "merge: {FROM_BRANCH} into {TO_BRANCH}"
```

`origin/{FROM_BRANCH}` ensures only committed+pushed changes are merged, not local WIP.

## Step 3: Resolve Conflicts

If conflicts:
1. Resolve manually — prefer keeping `PlayableConfig.ts` changes from feature branch
2. `git add . && git commit`
3. If unclear which version to keep, report to main agent before committing

## Step 4: Push

```bash
git push origin {TO_BRANCH}
```

## Pre-Merge Checklist

- FROM_BRANCH pushed to remote (not just local)
- Cocos Editor shows 0 compile errors on FROM_BRANCH
- `ParameterToolBuild/` not included in merge (add to `.gitignore` if needed)
- Dry-run check: `git merge --no-commit --no-ff origin/{FROM_BRANCH}` then `git merge --abort`

## Error Handling

| Error | Action |
|---|---|
| Merge conflicts | Resolve manually, then commit |
| Branch not found | Verify name: `git branch -a \| grep {name}` |
| Push rejected | `git pull --rebase origin {TO_BRANCH}`, retry |
