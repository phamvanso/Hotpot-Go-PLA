# Workflow Modes — gk:plan Flag Behavior

## Mode Reference Table

| Flag | Research | Red Team | Validation | Cook Handoff |
|------|----------|----------|------------|--------------|
| `--auto` | Auto-detect complexity | Follows complexity | Follows complexity | `/gk:cook --auto` |
| `--fast` | Skip | Skip | Skip | `/gk:cook --auto` |
| `--hard` | 2 parallel researchers | Yes (adversarial) | Optional | Manual |
| `--parallel` | 2 parallel researchers | Yes | Optional | `/gk:cook --parallel` |
| (none) | Single researcher | No | No | `/gk:cook` |

## Auto-Detection Logic

When no flag given, assess task complexity:

```
Simple (1-2 files, known pattern)  → --fast behavior
Medium (3-10 files, known area)    → single researcher
Complex (>10 files, new system)    → --hard behavior
```

Signals of complexity:
- "new parameter system" / "new PLAGameFoundation module" → hard
- "refactor" / "redesign" → hard
- "add parameter" / "fix bug" → fast
- "implement [known pattern from skill]" → single researcher

## Subcommand Behaviors

### `/gk:plan archive`
- Move completed plan to `plans/archive/`
- Write journal entry to `plans/journal.md`
- Summarize: what was built, key decisions, gotchas discovered

### `/gk:plan red-team`
- Spawn adversarial researcher: "Find 3 ways this plan will fail"
- Focus areas: parameter wiring gaps, SDK edge cases, size budget risk
- Output: `plans/{dir}/reports/red-team-report.md`
- Planner incorporates mitigations before finalizing

### `/gk:plan validate`
- Interview mode: ask 5-7 critical questions before planning
- Topics: scope, parameter count, SDK targets, size budget, rollback plan
- Answers captured in `plans/{dir}/reports/validation-interview.md`

## Playable-Specific Plan Gates

| Gate | Check |
|---|---|
| Parameter gate | All new params have onUpdate callbacks wired |
| SDK gate | CTA tested on all target adapters |
| Size gate | Bundle within 2-5 MB budget |
| Compile gate | 0 errors in Cocos Editor console |
