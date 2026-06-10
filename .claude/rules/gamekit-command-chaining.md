# GameKit Cocos — Command Chaining

## Common Chains (Sequential)

| Chain | Steps | Trigger |
|-------|-------|---------|
| Plan → Implement | `/gk:plan` → `/gk:cook` | New feature request |
| Implement → Validate | `/gk:cook` → `/gk:review` | After implementation |
| Debug cycle | `/gk:debug` → `/gk:fix` → `/gk:review` | Runtime bug |
| Release gate | `/gk:review` → `/gk:git cp` | Before merge |
| Triage → Cook | `/gk:triage` → `/gk:cook` | Actionable issues/PRs |

## Auto-Chains (Run Without User Prompt)

- `/gk:cook` always ends with code review check
- `/gk:fix` always ends with verification

## Require User Intervention

- `/gk:git pr` — PR review needed
- `/gk:git cp` — Push confirmation needed

## Resume Interrupted Workflow

1. Call `TaskList`
2. Find `in_progress` tasks
3. Read `metadata.phaseFile` for context
4. Continue from last completed step

## Task Orchestration Pattern

- `/gk:plan` creates Claude Tasks (one per phase)
- `/gk:cook` picks up existing tasks (never re-creates)
- Protocol: `TaskList` → claim lowest-ID → `TaskUpdate(in_progress)` → code → `TaskUpdate(completed)`
