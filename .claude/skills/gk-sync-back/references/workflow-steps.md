# gk:sync-back — Workflow Steps

## Step 1: Diff
```bash
git diff HEAD~10 -- .claude/skills/ .claude/agents/ .claude/rules/
```
List all changed files. Show summary to user.

## Step 2: Validate
For each changed file, check:
- No absolute paths (must be relative)
- No project-specific node names or scene paths
- No credentials, API keys, store links
- No game-specific logic (only toolkit patterns)

## Step 3: Route Check
Map each changed skill file to the correct gotcha category:
- `cocos-playable-parameter` — parameter wiring gotchas
- `cocos-playable-sdk` — SDK/CTA gotchas
- `cocos-playable-signalbus` — signal timing gotchas
- Other skills — domain-specific gotchas

## Step 4: Preview
Show user:
- Files to sync (list)
- Files excluded (list + reason)
- Estimated PR description

## Step 5: Branch
```bash
cd /tmp/gamekit-cocos-sync
gh repo clone The1Studio/gamekit-cocos . -- --depth=1
git checkout -b sync/$(date +%y%m%d)-{slug}
```

## Step 6: Apply
Copy validated files to cloned repo:
```bash
cp -r {changed-files} /tmp/gamekit-cocos-sync/.claude/
```

## Step 7: PR
```bash
git add .claude/
git commit -m "chore(sync): sync skill/agent improvements from {project-name}"
git push origin sync/{branch}
gh pr create --title "sync: skill improvements from {project-name}" --body "{summary}"
```

## Step 8: Verify
Confirm PR created. Output PR URL to user.
Clean up: `rm -rf /tmp/gamekit-cocos-sync`
