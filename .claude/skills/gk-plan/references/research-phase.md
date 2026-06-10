# Research Phase — Cocos Playable Ad Patterns

## What Researchers Must Check

### 1. Existing Skills (check first)
Before designing anything, scan `.claude/skills/` for applicable skill:
- `cocos-playable-parameter` — parameter system patterns, gotchas
- `cocos-playable-signalbus` — event bus patterns
- `cocos-playable-gameflow` — state/view lifecycle
- `cocos-playable-sdk` — adapter patterns, CTA routing
- Relevant feature skill (animations, layout, score, tutorials, etc.)

If the feature topic matches a skill, read that skill's SKILL.md and references before researching further.

### 2. PLAGameFoundation — Library-First Check

Before implementing any system, check if PLAGameFoundation already provides it:

```bash
ls "assets/PLAGameFoundation/"
```

| Need | Check Module |
|---|---|
| Object pooling | `PLAGameFoundation/ObjectPool/` |
| State machine | `PLAGameFoundation/FSM/` |
| Async/delay/cancel | `PLAGameFoundation/AsyncUtilities/` |
| Signals/events | `PLAGameFoundation/SignalBus/` |
| Asset loading | `PLAGameFoundation/AssetsManager/` |
| Lifecycle hooks | `PLAGameFoundation/Lifecycle/` |

**Rule:** If PLAGameFoundation has it, use it — never reimplement.

### 3. Existing Scripts

Search `assets/scripts/` for related implementations:
```bash
grep -r "class.*Service\|class.*Manager\|class.*Controller" assets/scripts/ --include="*.ts" -l
```

### 4. Parameter System Impact

For any feature touching visible values: check `PlayableConfig.ts` for existing parameters before adding new ones. Avoid duplicate parameters covering the same concern.

### 5. Size Budget Impact

Estimate bundle impact before planning:
- New sprite atlas: +size in KB
- New audio clip: +size in KB
- New script: negligible
- Total budget: 2-5 MB

## Parallel Research Pattern

For complex features, spawn two researchers simultaneously:
- Researcher A: existing codebase + PLAGameFoundation APIs
- Researcher B: Cocos Creator 3.8.7 API docs via Context7

## Research Report Requirements

Each researcher report must answer:
1. What already exists that can be reused/extended?
2. What PLAGameFoundation modules apply?
3. What parameters are needed in PlayableConfig?
4. What is the size budget impact?
5. What gotchas apply (from relevant skills)?
