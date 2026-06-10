# Skill Activation Matrix — Error Type to Skill Mapping

## Activate by Error / Symptom

| Error / Symptom | Activate Skill | Key Reference |
|---|---|---|
| TypeScript compile error (TS2xxx) | — | `workflow-typescript.md` |
| `db://` import not resolved | `cocos-playable-parameter` | import path rules |
| Parameter `onUpdate` not firing | `cocos-playable-parameter`, `cocos-playable-editor-tools` | `workflow-parameter.md` |
| Signal not received | `cocos-playable-signalbus` | `workflow-signal.md` |
| CTA not triggering | `cocos-playable-sdk` | `workflow-sdk.md` |
| postMessage not sent | `cocos-playable-sdk` | SdkFactory adapter section |
| Animation stacking / tween conflict | `cocos-playable-animations`, `cocos-playable-juice` | stopAllByTarget gotcha |
| Layout broken on device | `cocos-playable-layout` | ResponsiveLayoutService |
| Node not found at runtime | — | check `cc.find()` path |
| Pool exhaustion / null spawn | `cocos-playable-object-pool` | pool sizing guide |
| State not transitioning | `cocos-playable-fsm`, `cocos-playable-gameflow` | StateManager guide |
| Asset load fails / null ref | `cocos-playable-asset-management` | cached loading guide |
| Performance drop in simulator | `cocos-playable-utilities` | profiling patterns |

## Activate by File Location

| File Path Pattern | Activate Skills |
|---|---|
| `assets/PlayableParamterTool/` | `cocos-playable-parameter`, `cocos-playable-editor-tools` |
| `assets/PLAGameFoundation/SignalBus/` | `cocos-playable-signalbus` |
| `assets/PLAGameFoundation/ObjectPool/` | `cocos-playable-object-pool` |
| `assets/PLAGameFoundation/FSM/` | `cocos-playable-fsm` |
| `assets/scripts/*View*` | `cocos-playable-gameflow` |
| `assets/scripts/*Sdk*` / `*CTA*` | `cocos-playable-sdk` |
| `assets/scripts/*Animation*` | `cocos-playable-animations`, `cocos-playable-juice` |
| `assets/scripts/*Layout*` | `cocos-playable-layout` |

## Always Activate

For any Cocos fix, always activate:
- `cocos-playable-parameter` — SSOT for config, common root cause
- `cocos-playable-gameflow` — state context prevents misdiagnosis
