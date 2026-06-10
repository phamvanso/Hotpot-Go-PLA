# Push Workflow

## Standard Push

```bash
git push -u origin HEAD
```

`-u` sets upstream tracking on first push of a new branch. Safe to repeat.

## Rejected Push (non-fast-forward)

```bash
git pull --rebase origin HEAD
# Resolve any conflicts
git push origin HEAD
```

Prefer `--rebase` over `--merge` to keep linear history on feature branches.

## Verify Remote Branch Exists

```bash
git ls-remote --heads origin {branch-name}
```

Empty output = branch does not exist on remote → `git push -u origin HEAD` will create it.

## Pre-Push Checklist

1. Open Cocos Editor — browser console shows 0 errors (project compiles)
2. No sensitive files staged: `git diff --cached --name-only`
3. `ParameterToolBuild/`, `temp/`, `library/`, `local/` not staged
4. Commit message follows conventional commits format

## Force Push (NEVER on main/master)

Only on personal feature branches when explicitly requested:
```bash
git push --force-with-lease origin {branch}
```

`--force-with-lease` fails if remote has commits you haven't fetched — safer than `--force`.

Never force-push `main`, `master`, or `develop`.
