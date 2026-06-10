# Code Review: PlayableParamterTool + PLAGameFoundation Submodule Changes
**Date:** 2026-03-17
**Branch:** composite_parameters
**Reviewer:** playable-reviewer

---

## Review Summary

The composite parameter changes are well-structured and mostly correct. The two audio ES2017 fixes in PLAGameFoundation are clean. There are four issues to address before merge: one incomplete ES2017 fix (two remaining `?.` in AudioEmitter/AudioService that were not in scope but are now the only violations in those files), one logic bug in `applyRichTextParams` around `autoHideDelay`, one missing operator (`>=`/`<=`) in `ParameterCondition`, and a `validateConfig` traversal gap for plain composite instances.

---

## Issues Found

### Critical

**1. Remaining `?.` in AudioEmitter.ts line 53 was not fixed**

The review scope states AudioEmitter line 50 was fixed (`?.getDuration() ?? 0` → ternary). The diff confirms that fix. However line 53 still contains:

```
this.onPlayComplete?.();
```

This was **not touched** in the diff (it was pre-existing), but the file now has zero other `?.` or `??` usages, making this the sole remaining ES2020+ operator. The project compiles to ES2017. If the Cocos bundler strips `?.()` calls in production, this is silent breakage. It should be replaced with:

```typescript
if (this.onPlayComplete) {
    this.onPlayComplete();
}
```

File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioEmitter.ts` line 53

**2. Remaining `?.` in AudioService.ts lines 65 and 113 were not fixed**

Both lines use `AudioContainer.instance?.getAudioClip(audioPath)` which is ES2020 optional chaining. These are pre-existing but in the same file that was modified. Should be:

```typescript
const audioClip = AudioContainer.instance ? AudioContainer.instance.getAudioClip(audioPath) : null;
```

File: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService.ts` lines 65, 113

---

### Warnings

**3. `autoHideDelay` truthiness check in `applyRichTextParams` skips the RangeParameter when `default === 0`**

`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterApply.ts` line 212:

```typescript
if (params.autoHideDelay) {
    result.autoHideDelay = params.autoHideDelay.default;
}
```

`params.autoHideDelay` is a `RangeParameter` object (always truthy when it exists), so this check is safe for the object-level guard. However, the check at `ParameterBinder.ts` line 104 correctly guards `result.autoHideDelay > 0`. The issue is that the `RangeParameter` `default` is set to `0` by default (per `RichTextConfig.autoHideDelay` convention: "0 = no auto-hide"). So `result.autoHideDelay` will be `0` and the binder correctly skips the `setTimeout`. This is functionally correct **but the comment on `autoHideDelay?: number` in the config interface ("0 = no auto-hide") needs to appear on the `RichTextParameter` constructor as well** to prevent future maintainers from changing the default to `undefined` and breaking the check. Low priority but a documentation gap.

**4. `validateConfig` does not traverse plain composite instances**

`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterValidation.ts` — the function only recurses when it encounters an `ObjectParameter`. Plain composite instances (`LoadingScreenParameter`, `ProgressBarParameter`, etc.) stored as direct fields in the config are skipped. The comment in the file acknowledges this:

> "Note: Only recurses into ObjectParameter.parameters. Plain composite instances (e.g., ProgressBarParameter) are not traversed — their fields are validated when the composite is wrapped in ObjectParameter at the PlayableConfig level."

This is a self-contradicting statement: `LoadingScreenParameter` **is** wrapped in `ObjectParameter<LoadingScreenParameter>` at the `PlayableConfig` level, but `ProgressBarParameter` inside `LoadingScreenParameter` is **not** an `ObjectParameter` — it is a plain class instance. When `serializeParameter` recurses into `ObjectParameter.parameters`, it will reach the `LoadingScreenParameter` instance fields (`backgroundColor: ColorParameter`, `progressBar: ProgressBarParameter`), but `validateConfig` won't recurse further into `progressBar`'s fields because `ProgressBarParameter` is not an `ObjectParameter`.

Consequence: `validateConfig` will never catch invalid hex values in `ProgressBarParameter.fillColor` / `backgroundColor` / `borderColor`. This is debug-only so it's not a production issue, but the note in the file implies it is intentionally handled — it is not.

Fix: either add a second recursion branch for plain objects that contain `BaseParameter` properties, or update the comment to say validation of nested composites (like `ProgressBarParameter`) is not currently supported.

**5. `ParameterCondition.operator` missing `>=` and `<=`**

`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/BaseParameter.ts` line 12:

```typescript
operator: "===" | "!==" | ">" | "<";
```

Range-based conditions (e.g., show `loopInterval` only when `speed >= 0.5`) are not expressible. Not blocking for current usage (all current conditions use `===`/`!==`), but the type should include `">="` and `"<="` now to avoid a breaking interface change later. The `value: any` field already allows numbers, so this is purely a type widening.

**6. `setTimeout` in `ParameterBinder.richText()` has no cancellation handle**

`ParameterBinder.ts` line 108 schedules `AnimationPresetPlayer.play` after `delay * 1000` ms using `window.setTimeout`. If the node is destroyed before the timeout fires, the guard `node.isValid` (line 109) prevents the crash. However if `ParameterBinder` itself is re-run (e.g., `onUpdate` fires twice during the same session), two timers will accumulate, and both will fire. Since `AnimationPresetPlayer.play` calls `Tween.stopAllByTarget` internally (per the animation presets skill), this self-corrects, but it's a silent double-fire risk. Not critical for playable ads (parameters update once), but worth a comment.

---

### Suggestions

**7. `BaseParameter.value: any` in `ParameterCondition` could be narrowed**

`value: any` works for serialization but loses type safety. Consider:

```typescript
value: string | number | boolean;
```

All current usages pass `"none"` (string) or `true` (boolean). `any` makes the interface harder to reason about in consumer code.

**8. `ProgressBarParameter` constructor guard pattern is inconsistent with other composites**

`PLAComposites.ts` lines 100–115: each field is created only when `config.X !== undefined`. This is the correct pattern. However, `borderWidth` and `cornerRadius` use `!== undefined` while `fillColor`, `backgroundColor`, `borderColor` use a truthiness check (`config.fillColor ?`). An empty string `""` for a color would pass `!== undefined` but fail `?` — use `!== undefined` consistently for all fields.

**9. `CC_DEBUG` declaration pattern in `ParameterValidation.ts`**

`declare const CC_DEBUG: boolean;` is the correct Cocos pattern (Cocos injects this at compile time). However, `CC_DEBUG` is not listed in the project's `tsconfig.json` globals. If someone runs `tsc` directly (not through Cocos), this will produce a TS error. Standard practice in this codebase (and the Cocos community) is to use `// @ts-ignore` or rely on the `temp/tsconfig.cocos.json` which declares it. No action needed if the project always compiles through the Cocos Editor, but worth documenting.

**10. `BaseParameter.ts` is over the 200-line file size guideline**

At 254 lines, `BaseParameter.ts` exceeds the project's 200-line limit. Not critical for this PR (none of the new lines were added here), but the `TableParameter` definition and its supporting types (`FlattenObjectParameters`, `TableItemValue`) could be extracted to `TableParameter.ts` in a follow-up.

---

## Pattern Compliance

| Area | Status | Notes |
|------|--------|-------|
| ES2017 compliance (modified lines) | PASS | All new lines in parameter files are ES2017 clean |
| ES2017 compliance (audio files) | PARTIAL | 3 pre-existing `?.` remain after the partial fix |
| Type safety | PASS with caveats | `value: any` in `ParameterCondition`, flagged as suggestion |
| Backward compatibility (LoadingScreenConfig) | PASS | Legacy `progressBarColor`/`progressBarBgColor` correctly merged in constructor |
| ConfigWatcher / JsonSerializerUtils compatibility | PASS | `condition` is a plain object; `serializeParameter` deep-copies objects via `JSON.parse(JSON.stringify(...))` at line 35, so `ParameterCondition` serializes correctly |
| ParameterBinder.loadingScreen() | PASS | Correctly delegates to `applyLoadingScreenParams`, which handles `progressBar` sub-parameter. `PlayableConfig.ts` usage and `ParameterController` wiring both confirmed correct |
| validateConfig() correctness | FAIL | Does not traverse nested composites (ProgressBarParameter fields) — see issue #4 |
| ParameterCondition design | PASS with caveats | Missing `>=`/`<=` operators — see issue #5 |
| File size compliance | WARN | `BaseParameter.ts` (254 lines), `ParameterApply.ts` (337 lines) both exceed 200-line limit |
| Parameter system: onUpdate wiring | PASS | `ParameterController.ts` correctly uses `ParameterBinder.loadingScreen()` |
| Game flow | N/A | No game flow changes |
| SDK integration | N/A | No SDK changes |
| Signal flow | N/A | No signal changes |
| Size impact | OK | No new imports or large libraries added |

---

## Specific File Verdicts

| File | Verdict | Key Issues |
|------|---------|------------|
| `BaseParameter.ts` | PASS | `value: any` is a suggestion; file size warning |
| `AnimationPresetParameter.ts` | PASS | Condition wiring is correct |
| `PLACompositeConfigs.ts` | PASS | `@deprecated` tags present, types clean |
| `PLAComposites.ts` | PASS | Backward compat migration logic correct; color field guard inconsistency (suggestion) |
| `ParameterApply.ts` | PASS | `applyProgressBarParams` signature correct; 337 lines exceeds guideline |
| `ParameterValidation.ts` | WARN | Does not traverse `ProgressBarParameter` fields |
| `ParameterBinder.ts` | PASS | `loadingScreen()` correctly delegates; `setTimeout` lacks cancellation (low risk) |
| `AudioEmitter.ts` | WARN | Line 53 `?.()` not fixed |
| `AudioService.ts` | WARN | Lines 65, 113 `?.` not fixed |

---

## Required Before Merge

1. Fix `this.onPlayComplete?.()` in `AudioEmitter.ts` line 53
2. Fix `AudioContainer.instance?.getAudioClip(...)` in `AudioService.ts` lines 65 and 113
3. Update the `validateConfig` comment (or implementation) to accurately reflect that `ProgressBarParameter` fields are not validated

Items 1–2 are in the same commit as the reviewed ES2017 fixes, so the fix scope was incomplete.
