# Task Management — gk:plan → gk:cook Handoff

## Task Hydration Pattern

After `plan.md` + phase files are written, hydrate tasks:

1. Read `plan.md` — extract phase list + dependencies
2. For each phase: `TaskCreate` with metadata below
3. Set `addBlockedBy` for sequential phases
4. Output: `/gk:cook {plan-path}` — cook picks up via `TaskList`

## TaskCreate Metadata Fields

```
title:     "Phase XX: <phase-name>"
owner:     <agent> (see routing below)
metadata:
  phase:     "phase-XX-<name>"
  planDir:   "plans/<timestamp>-<slug>/"
  phaseFile: "plans/<timestamp>-<slug>/phase-XX-<name>.md"
```

## Agent Routing for Task Owners

| Phase Content | Owner |
|---|---|
| TypeScript code, parameters, SDK | `cocos-developer` |
| Verification, manual testing | `cocos-tester` |
| Code review | `cocos-reviewer` |
| Documentation updates | `docs-manager` |
| Size audit | `cocos-developer` |

## TaskList Pickup by gk:cook

On `/gk:cook {plan-path}`:
1. Call `TaskList` — filter by `metadata.planDir == plan-path`
2. Find lowest-ID unblocked task → claim it (`TaskUpdate` to `in_progress`)
3. Read `phaseFile` from task metadata → load phase context
4. Execute phase → `TaskUpdate` to `completed`
5. Repeat until no unblocked tasks remain

## Sequential vs Parallel Phases

**Sequential** (use `addBlockedBy`):
- Research (phase-01) → Architecture (phase-02) → Implementation (phase-03)
- Parameter design before SDK compatibility (parameters must exist first)
- Implementation before size audit

**Parallel** (no blockers — use with `--parallel` flag):
- Independent visual features (UI changes in separate views)
- Docs update alongside implementation (separate files)

## Minimal Task Example

```
Phase 01: Research
  owner: cocos-developer
  planDir: plans/260322-1000-new-feature/
  phaseFile: plans/260322-1000-new-feature/phase-01-research.md

Phase 02: Implement Core
  owner: cocos-developer
  addBlockedBy: [Phase 01 task ID]
  planDir: plans/260322-1000-new-feature/
  phaseFile: plans/260322-1000-new-feature/phase-02-implement-core.md
```

## Notes

- Always include `phaseFile` — it is the agent's primary context source
- Skip task creation for `--fast` mode — cook reads phase files directly
- `cocos-reviewer` task always blocks on all implementation tasks
