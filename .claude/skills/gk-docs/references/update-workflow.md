# Docs Update Workflow — Post-Change Documentation Protocol

## Trigger → Doc Mapping

| Code Change | Update These Docs |
|---|---|
| New parameter in `PlayableConfig.ts` | `wiki/parameter-system.md` |
| New SDK adapter added | `wiki/sdk-integration.md` |
| New game state or view | `wiki/game-flow.md` |
| New PLAGameFoundation module used | `system-architecture.md` |
| Bug fixed | `project-changelog.md` (Fixed section) |
| Feature shipped | `project-changelog.md` (Added section) + `development-roadmap.md` |
| Breaking change | `project-changelog.md` + `code-standards.md` if conventions changed |

## Step-by-Step Protocol

### Step 1: Identify scope
- Read git diff of completed work: `git diff HEAD~1 --name-only`
- Map changed files to trigger table above

### Step 2: Update wiki files (if triggered)

**wiki/parameter-system.md** — add row to parameter table:
```
| paramName | type | purpose | default |
```

**wiki/sdk-integration.md** — add adapter entry:
```
| AdapterName | Network | CTA method | Notes |
```

**wiki/game-flow.md** — update state diagram if new state/view added

### Step 3: Update changelog

```markdown
## [Unreleased]

### Added
- Brief description of new feature

### Fixed
- Brief description of bug fix
```

### Step 4: Update roadmap status

Change phase status from `In Progress` → `Complete` when phase ships.
Add new items to backlog if discovered during implementation.

### Step 5: Regenerate codebase-summary.md (if major change)

Only needed when: new submodule added, design resolution changed, new SDK target added, or entry point changed.

## Quality Check

- No placeholder text left (`[TODO]`, `TBD`, `your-value-here`)
- Dates are accurate (use actual completion date)
- Parameter table matches actual `PlayableConfig.ts` — no stale entries
