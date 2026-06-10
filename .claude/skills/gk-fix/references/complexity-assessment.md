# gk:fix — Complexity Assessment

## Simple (quick fix, 5-15 min)
- Single TypeScript compile error (missing import, typo, wrong type)
- `db://` import path incorrect
- Parameter name mismatch between PlayableConfig and Dashboard
- Missing `export` on class/function
- Wrong method signature (callback arity)

## Moderate (standard fix, 30-60 min)
- Parameter `onUpdate` not firing (ConfigWatcher or wiring issue)
- SignalBus subscription not received (timing, wrong signal type)
- SDK CTA not triggering (SdkFactory adapter, STORE_LINK missing)
- Scene node not found at runtime (path changed, node renamed)
- Animation tween stacking (missing Tween.stopAllByTarget)

## Complex (deep investigation, 1-3 hours)
- PLAGameFoundation integration bug (API mismatch, version conflict)
- Cascade from structural refactor (parameter rename across files)
- Scene layout broken on specific device aspect ratios
- SDK postMessage payload format mismatch (ad network-specific)
- Performance issue (60fps drop in Simulator)

## Routing by Complexity
- Simple → `cocos-developer` direct fix
- Moderate → `/gk:debug` first, then `cocos-developer`
- Complex → `/gk:debug` deep investigation, may need `/gk:plan`
