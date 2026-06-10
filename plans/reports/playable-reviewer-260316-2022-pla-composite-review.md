# Code Review: PLA Composite Parameter System
**Date:** 2026-03-16
**Score:** 6.5 / 10
**Reviewer:** playable-reviewer

---

## Review Summary

The composite parameter architecture is structurally sound and the fluent `ParameterBinder` pattern is a clean improvement over scattered `onUpdate` wiring. However, several ES2017 compatibility violations will cause silent build failures in Cocos Creator 3.8.7, the skill documentation describes a different API shape than what was implemented (static class vs instance class, wrong file location), and the `EndCardParameter.entranceAnimation` field is defined but never applied in `ParameterApply.ts`, creating a dead field visible in the dashboard with no runtime effect.

---

## Issues Found

### Critical

**1. Nullish coalescing `??` used in ES2017 target codebase**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/AnimationPresetParameter.ts` lines 31–35
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterApply.ts` lines 18, 26, 34

`??` and `?.` are ES2020 syntax. The Cocos Creator 3.8.7 project targets ES2017 (`tsconfig.json`: `"target": "ES2017"`). Both skills (`cocos-playable-tutorials`, `cocos-playable-animation-presets`) explicitly warn about this. The Cocos Editor TypeScript compiler will reject these at compile time.

Replacement for `??`:
```typescript
// AnimationPresetParameter.ts
this.preset = new SelectParameter("Preset", config.preset !== undefined ? config.preset : 'none', options);
this.speed = new RangeParameter("Speed", config.speed !== undefined ? config.speed : 1.0, ...);
this.delay = new RangeParameter("Delay", config.delay !== undefined ? config.delay : 0, ...);
this.loop = new BooleanParameter("Loop", config.loop !== undefined ? config.loop : false);
this.loopInterval = new RangeParameter("Loop Interval", config.loopInterval !== undefined ? config.loopInterval : 0, ...);

// ParameterApply.ts
params.position.default.z !== undefined ? params.position.default.z : 0
```

**2. `EndCardParameter.entranceAnimation` is a dead dashboard field**
Files: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/PLAComposites.ts` line 79,
`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/PLACompositeConfigs.ts` line 19

`EndCardParameter` declares `entranceAnimation?: AnimationPresetParameter` and `PlayableConfig` passes `entranceAnimation: { preset: 'slideUp' }` for both win and lose end cards. However, `applyEndCardParams()` in `ParameterApply.ts` has no code path that reads or applies `params.entranceAnimation`. The field appears in the dashboard but has zero runtime effect. Either apply it (call `AnimationPresetPlayer.play(view.node, getAnimationPresetValues(params.entranceAnimation))`) or remove it from the config type and `PlayableConfig` defaults.

**3. Skill documentation describes wrong `ParameterBinder` location and API shape**
`cocos-playable-parameter/SKILL.md` line 128 states:
> "Helper class at `db://assets/scripts/services/parameter/ParameterBinder.ts`"

The actual file is at:
`db://assets/PlayableParamterTool/parameter/ParameterBinder.ts` (inside the submodule, not the main project).

The skill also documents a static class API (`ParameterBinder.bindEndCard(this.winView, config)`) while the implementation is an **instance class** with a fluent builder pattern (`new ParameterBinder().endCard(...).loadingScreen(...)`). Any developer reading the skill and writing new code will produce incorrect usage. The `ParameterController` usage is correct, but the skill is misleading.

**4. `RichTextParameter.entranceAnimation` uses `TEXT_ENTRANCE_PRESETS` but `exitAnimation` uses `TEXT_EXIT_PRESETS` — `scaleOut` in exit list is not registered**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/PLAComposites.ts` line 33
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PLAGameFoundation/animations/AnimationPresetPlayer.ts`

`TEXT_EXIT_PRESETS` includes `{ value: 'scaleOut', name: 'Scale Out' }`. The `AnimationPresetPlayer` registers `scaleOut` (line 31). This is fine. However `TEXT_ENTRANCE_PRESETS` includes `{ value: 'scaleIn', name: 'Scale In' }` mapped to `registerPreset('scaleIn', ...)` — this is also registered. No missing preset here, this was a false flag. Mark resolved.

---

### Warnings

**5. `ParameterBinder` is placed inside the `PlayableParamterTool` submodule, not the main project**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterBinder.ts`

`ParameterBinder` imports `cc` types (`Camera`, `Label`, `Node`, `Sprite`, `SpriteRenderer`) and calls `applyEndCardParams` / `applyLoadingScreenParams` which accept a `view` interface typed against `EndCardView`'s properties. The `PlayableParamterTool` submodule is intended to be SDK/framework-agnostic. Adding Cocos `cc` runtime imports and view-shape knowledge into the submodule creates coupling between the shared parameter library and the runtime Cocos engine. Consider whether `ParameterBinder` belongs in `assets/scripts/services/parameter/` (main project) as the skill originally described, keeping the submodule pure TypeScript.

**6. `applyTutorialHandParams` in `ParameterApply.ts` does not apply the `animation` field**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterApply.ts` lines 177–179

```typescript
export function applyTutorialHandParams(sprite: Sprite | SpriteRenderer, params: TutorialHandParameter): Promise<void> | void {
    return applySpriteParams(sprite, params);
}
```

The function only delegates to `applySpriteParams` and ignores `params.animation`. The comment says "Animation playback handled by AnimationPresetPlayer (Phase 4)" — this is acceptable only if Phase 4 is tracked. If Phase 4 has not been scheduled and merged together, the `HandTut` parameter in the dashboard lets the user set `animation.preset = 'tap'` with `loop: true` but nothing ever plays it. Confirm Phase 4 is in scope before this lands.

**7. `ParameterBinder.tutorialHand()` does not call `AnimationPresetPlayer`**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterBinder.ts` lines 82–89

Same as above — the `tutorialHand` binding only calls `applyTutorialHandParams` which only applies the sprite. Animation preset is never triggered. Both the `cocos-playable-tutorials` skill and `cocos-playable-animation-presets` skill say `AnimationPresetPlayer.play(handNode, config.animation)` should be called in `bindTutorialHand()`. This is a Phase 4 stub, which is acceptable if documented, but the dashboard user will see animation options that do nothing.

**8. `applyRichTextParams` ignores `entranceAnimation`, `exitAnimation`, and `autoHideDelay`**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterApply.ts` lines 185–187

```typescript
export function applyRichTextParams(label: Label, params: RichTextParameter): void {
    applyLabelParams(label, params);
}
```

Same Phase 4 stub pattern. The `TutText` parameter exposes `entranceAnimation: { preset: 'fadeIn', delay: 0.5 }` and `autoHideDelay: 3` in `PlayableConfig` but they are ignored at runtime. Users configuring these in the dashboard will see no effect.

**9. `EndCardView.onDestroy` uses `tween(node).stop()` instead of `Tween.stopAllByTarget(node)`**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/scripts/UI/EndCardView.ts` lines 179–186

`tween(node).stop()` only stops the most recently created tween on that target. `Tween.stopAllByTarget(node)` stops all tweens. Since `playEntranceAnimation()` creates one tween per element and `startButtonPulse()` creates a second tween on `actionButton`, using `tween(this.actionButton).stop()` in `onDestroy` will leave the pulse tween running if it was started after the entrance tween. Use `Tween.stopAllByTarget(node)` in cleanup.

**10. `LoadingView.onLoad` conditionally subscribes but `onDestroy` always unsubscribes**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/scripts/UI/LoadingView.ts` lines 41–44, 163–165

```typescript
onLoad(): void {
    if (this.blackOverlay) {
        SignalBus.instance.subscribe(AllAsyncParametersReadySignal, this.onParametersReady);
    }
}
onDestroy(): void {
    SignalBus.instance.unsubscribe(AllAsyncParametersReadySignal, this.onParametersReady);
}
```

If `blackOverlay` is null (the property is optional), the subscription is never registered but `unsubscribe` is still called. This is harmless only if `SignalBus.unsubscribe` is a no-op for non-registered handlers. Verify that `SignalBus.unsubscribe` does not throw when the handler was never registered. If it does, this will produce a console error on scenes without a `blackOverlay` node. Defensive fix: mirror the guard in `onDestroy`.

**11. `AnimationPresetPlayer` loop implementation has estimation error in first loop timing**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PLAGameFoundation/animations/AnimationPresetPlayer.ts` lines 184–192

```typescript
private static _setupLoop(node, factory, speed, interval): void {
    const loopFn = () => { ... tween(node).delay(interval).call(loopFn).start(); };
    tween(node).delay(interval + 0.5 / speed).call(loopFn).start();
}
```

The first loop delay is hardcoded as `interval + 0.5 / speed`. The constant `0.5` is an estimate for "how long the preset animation takes". For short presets like `tap` (0.3s total at speed=1) this overshoots by 0.2s, and for long presets it may fire the loop before the animation completes. The factory returns a `Tween` — the correct approach is to chain the loop call on that tween's `.call()` rather than estimating. This is a minor timing imprecision but will be visible for tutorial hand animations that are expected to loop cleanly.

---

### Suggestions

**12. `EndCardParameter` does not extend `UINodeParameter`**
`EndCardParameter` is a flat class with no node-level fields (position, enable, etc.). This is intentional since the end card node is managed entirely by `EndCardView`. However, if a project ever needs to show/hide or reposition the end card container via a parameter, there is no path to do so without restructuring. A `UINodeConfig` base on `EndCardConfig` (optional) could future-proof this.

**13. `ParameterBinder.waitForAsync()` clears the promise array before awaiting**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterBinder.ts` lines 128–132

```typescript
async waitForAsync(): Promise<void> {
    const pending = [...this._asyncPromises];
    this._asyncPromises = [];
    await Promise.all(pending);
}
```

This is correct — the snapshot-and-clear pattern prevents promises added during await from being lost. No change needed, just confirming the intent is correct.

**14. `LoadingView` has a residual `setBackgroundColor()` method**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/scripts/UI/LoadingView.ts` lines 156–161

`setBackgroundColor(hexColor: string)` is now dead code since background color is applied through `applyLoadingScreenParams` via the composite parameter. This method is never called anywhere in the reviewed files. Remove it or mark it `@deprecated`.

**15. `AnimationPresetPlayer` is in PLAGameFoundation but imports from `../juice/JuiceKit` using a relative path**
File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PLAGameFoundation/animations/AnimationPresetPlayer.ts` line 2

Since both files are in the same submodule (`PLAGameFoundation`), a relative import is correct per project conventions. No issue.

---

## Pattern Compliance

| Checklist Item | Status | Notes |
|---|---|---|
| Parameter system: new types defined correctly | PASS | Hierarchy is correct; `TutorialHandParameter extends SpriteParameter`, `RichTextParameter extends LabelParameter`, `EndCardParameter` is flat-composite |
| `onUpdate` wiring in `SetUpOnUpdate()` | PASS | All wired via `ParameterBinder` fluent chain |
| Async promises tracked | PASS | `binder.waitForAsync()` + `_audioUpdatePromises` both awaited before `AllAsyncParametersReadySignal` fires |
| Import paths: `db://` for cross-submodule | PASS | `PlayableConfig.ts` and `ParameterController.ts` use `db://` correctly |
| Import paths: relative within same submodule | PASS | All `PlayableParamterTool/parameter/` files use relative imports correctly |
| No Cocos `cc` imports in tool submodule | FAIL | `ParameterBinder.ts` and `ParameterApply.ts` import from `cc` inside the `PlayableParamterTool` submodule |
| ES2017 target compliance | FAIL | `??` used in `AnimationPresetParameter.ts` and `ParameterApply.ts` |
| SDK integration | N/A | No SDK changes |
| Game flow: EndCardView exposes required fields | PASS | `backgroundSprite`, `titleLabel`, `subtitleLabel`, `actionButton` all present as `@property` |
| Game flow: LoadingView waits for `AllAsyncParametersReadySignal` | PASS | Subscribes in `onLoad`, unsubscribes in `onDestroy` |
| Tween cleanup (`Tween.stopAllByTarget`) | FAIL | `EndCardView.onDestroy` uses `tween(node).stop()` instead |
| Signal subscriptions cleaned up in `onDestroy` | PASS | `ParameterController` and `LoadingView` both unsubscribe |
| File size under 200 lines | PASS | All files within limit |
| JSON serialization: `ConfigWatcher` recursive walk | PASS | All composite classes use plain nested objects with `BaseParameter`-typed fields; recursive serialization will enumerate them correctly |
| No logic changes in pure refactor (Phase 1) | PASS | `NodeComposites.ts` and `NodeCompositeConfigs.ts` are clean extractions |
| Skill docs match implementation | FAIL | `ParameterBinder` path and API shape mismatch in skill |

**Parameter system:** PARTIAL PASS (hierarchy correct, async tracking correct, but `entranceAnimation` dead field and Phase 4 stubs undocumented)
**SDK integration:** N/A
**Game flow:** PASS
**Size impact:** OK

---

## Summary of Required Fixes Before Merge

1. Replace all `??` operators with ternary expressions in `AnimationPresetParameter.ts` and `ParameterApply.ts` (ES2017 blocker).
2. Either implement `EndCardParameter.entranceAnimation` in `applyEndCardParams()` or remove the field from the type and `PlayableConfig` defaults.
3. Update `cocos-playable-parameter/SKILL.md` to reflect the actual `ParameterBinder` location (`db://assets/PlayableParamterTool/parameter/ParameterBinder`) and instance-based fluent API.
4. Fix `EndCardView.onDestroy` to use `Tween.stopAllByTarget(node)` instead of `tween(node).stop()`.
5. Document the Phase 4 stubs (`applyTutorialHandParams`, `applyRichTextParams`, `ParameterBinder.tutorialHand`) explicitly in code comments and link to a follow-up task so the incomplete animation wiring is not forgotten.

---

## Unresolved Questions

- Is "Phase 4" (AnimationPresetPlayer integration into `applyTutorialHandParams` / `applyRichTextParams`) tracked in a plan file? If not, create a task before this merges so the dead animation fields in the dashboard do not confuse the ad team.
- Should `ParameterBinder` remain in the `PlayableParamterTool` submodule (current) or move to the main project `assets/scripts/services/parameter/` (as the skill originally described)? This has implications for submodule reuse across projects.
- `LoadingView.onDestroy` calls `SignalBus.instance.unsubscribe` unconditionally even when the subscription may not have been registered. Needs a `SignalBus` behavior confirmation: does `unsubscribe` throw or silently no-op for unregistered handlers?
