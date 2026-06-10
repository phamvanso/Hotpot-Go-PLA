# gk:git — Safety Protocols

## Secret Detection
Scan staged diff before every commit:
```bash
git diff --cached | grep -iE "(api[_-]?key|token|password|secret|credential|appid|app_id)"
```
**If found:** STOP immediately, warn user, suggest `.gitignore` entry.

## Never Commit
- `ParameterToolBuild/` — auto-generated parameter tool artifacts
- `temp/`, `library/` — Cocos Editor cache
- `local/` — local editor settings
- `*.env`, `*.local` — environment files
- Any file with API keys, store links, or ad network credentials

## Branch Protection
- Never force-push to `main`
- PR required for `main` merges
- Use feature branches: `feat/parameter-xxx`, `fix/sdk-yyy`

## Cocos .gitignore Essentials
```
ParameterToolBuild/
temp/
library/
local/
*.js (compiled output)
*.js.map
```
