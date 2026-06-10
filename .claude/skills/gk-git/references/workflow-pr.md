# Pull Request Workflow

## Create PR

```bash
gh pr create \
  --title "type(scope): short description" \
  --body "$(cat <<'EOF'
## Summary
- What changed and why (2-4 bullets)
- Parameters affected (if any)
- SDK / ad network impact (if any)

## Test Plan
- [ ] Cocos Editor console: 0 errors
- [ ] Parameter updates work in Dashboard simulator
- [ ] CTA redirect fires correctly
- [ ] Win / Lose / EndCard states transition correctly
- [ ] Bundle size within budget (2-5 MB)

## Notes
[Breaking changes, migration steps, known issues]
EOF
)"
```

## PR Title Rules

Same as commit subject: `type(scope): description` (max 72 chars), lowercase after colon, no trailing period.

Examples:
```
feat(parameter): add background color parameter with gradient support
fix(sdk): correct postMessage format for Voodoo adapter
perf(animation): reduce tween allocations via object pooling
docs(wiki): update parameter-system with new color parameters
```

## Cocos-Specific PR Body Fields

Always include in Summary:
- **Parameters changed**: list any new/modified PlayableConfig parameters
- **SDK impact**: note if SdkFactory or adapter logic changed
- **Size delta**: approximate bundle size change (e.g., "+12KB sprites")

## Merging

Default: squash merge for feature branches — keeps main history clean.

```bash
gh pr merge {number} --squash --delete-branch
```

Exception: merge commit for large multi-commit features where history is meaningful.
