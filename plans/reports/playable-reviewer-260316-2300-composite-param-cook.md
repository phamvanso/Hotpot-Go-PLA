# Code Review: Composite Parameter System — Cook Session
**Date:** 2026-03-16
**Reviewer:** playable-reviewer
**Scope:** P1 ES2017 fixes · P2 ProgressBarParameter · P3 validateConfig

---

## Review Summary

The design intent is sound and the TypeScript logic is clean, but **none of the P1 fixes have been committed to the submodule**. Both PLAGameFoundation audio files still contain `?.` and `??` in their committed HEAD. Additionally, P2 and P3 changes in PlayableParamterTool are also uncommitted (working tree only). The main repo's `fa7a5c8` commit points to the OLD submodule SHAs, so the described changes do not yet exist in any committed state. There is also one logic bug in `applyProgressBarParams` and one dead import in `LoadingView.ts`.

---

## Issues Found

### Critical

**C1: P1 ES2017 fixes are NOT committed to PLAGameFoundation submodule.**

The working tree of `PLAGameFoundation` has the fixes, but `git show HEAD` of that submodule still contains:

- `AudioEmitter.ts:50` — `this.audioSource.clip?.getDuration() ?? 0`
- `AudioEmitter.ts:52` — `this.onPlayComplete?.()` (optional call — ES2020)
- `AudioService.ts:56` — `this.sfxLastPlayTime.get(audioPath) ?? 0`

`AudioService.ts` lines 65 and 113 (`AudioContainer.instance?.getAudioClip(...)`) are also `?.` — these were **not addressed** by P1 at all (still present in both working tree and committed HEAD).

The submodule's `git status` shows:
```
Changes not staged for commit:
    modified: gameControl/utilities/AudioSystem/AudioEmitter.ts
    modified: gameControl/utilities/AudioSystem/AudioService.ts
```

Action required: Commit the fixes in `PLAGameFoundation` and update the parent repo's submodule pointer.

**C2: P2 and P3 changes in PlayableParamterTool are also NOT committed.**

`git status` of `PlayableParamterTool` shows:
```
Changes not staged for commit:
    modified: parameter/PLACompositeConfigs.ts
    modified: parameter/PLAComposites.ts
    modified: parameter/ParameterApply.ts
Untracked files:
    parameter/ParameterValidation.ts
```

The parent repo commit `fa7a5c8` points to an older SHA of this submodule (before P2/P3 working-tree changes). All three phases need to be committed and the parent submodule pointer updated.

**C3: `borderColor` overwrites `fillColor` in `applyProgressBarParams`.**

In `ParameterApply.ts` lines 268–279:
```typescript
if (params.fillColor && fillBar) {
    fillBar.color = Color.fromHEX(color, params.fillColor.default); // applied
}
// ...
if (params.borderColor && fillBar) {
    fillBar.color = Color.fromHEX(color, params.borderColor.default); // OVERWRITES fillColor
}
```

If both `fillColor` and `borderColor` are set, `borderColor` silently replaces the fill color. The comment says "borderColor applied to fill bar node as a tint hint" but this is a destructive overwrite — the fill color is lost. Either skip the `borderColor` application to `fillBar.color` entirely (since there is no border-rendering mechanism in place), or apply it only when `fillColor` is absent. The function signature and JSDoc comment correctly state borderWidth/cornerRadius are not applied, but borderColor silently applying to the wrong target is misleading and produces incorrect visual output.

---

### Warnings

**W1: `AudioService.ts` lines 65 and 113 — `?.` optional chaining NOT fixed.**

P1 only addressed `??` in `AudioService.ts` (line 56) and one `?.` in `AudioEmitter.ts`. The two `AudioContainer.instance?.getAudioClip(audioPath)` calls in `AudioService.ts` use `?.` and were not part of P1's scope. These must also be converted for strict ES2017 compliance. Pattern:

```typescript
// Before
const audioClip = AudioContainer.instance?.getAudioClip(audioPath);
// After
const audioClip = AudioContainer.instance ? AudioContainer.instance.getAudioClip(audioPath) : null;
```

**W2: `AudioEmitter.ts` line 52 — `this.onPlayComplete?.()` not fixed.**

The diff only addresses line 50 (`??`). The optional method call `this.onPlayComplete?.()` on line 52 is ES2020 syntax and remains in the working tree and the committed HEAD. It should be:

```typescript
if (this.onPlayComplete) {
    this.onPlayComplete();
}
```

**W3: `LoadingView.ts` — dead `Color` import after `setBackgroundColor` removal.**

Line 1 imports `Color` from `'cc'`, but `Color` is no longer used in the file after the `setBackgroundColor()` method was removed. This is a dead import — no functional impact, but it is dead code that should be removed.

Relevant file: `/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/scripts/UI/LoadingView.ts`

**W4: `validateConfig` CC_DEBUG guard may behave unexpectedly.**

The guard on line 12 of `ParameterValidation.ts`:
```typescript
if (typeof CC_DEBUG !== 'undefined' && !CC_DEBUG) return;
```

When Cocos replaces `CC_DEBUG` with the literal `false` at build time, this becomes:
```typescript
if (typeof false !== 'undefined' && !false) return;
// -> if (true && true) return;  -> early return -> correct
```

However, in the editor (not a build), `CC_DEBUG` may remain as the declared-but-unreplaced `const`. If `typeof CC_DEBUG` returns `'boolean'` (not `'undefined'`) and `CC_DEBUG` is `false`, the early return fires correctly. But if `CC_DEBUG` is `undefined` at runtime in the editor, the guard skips validation silently. The more conventional Cocos pattern is:

```typescript
if (!CC_DEBUG) return;
```

This is simpler and relies on Cocos substituting the constant at build time, which is standard. The `typeof` guard is technically defensive but could be confusing. It is not a bug, but worth aligning with project conventions.

**W5: `ParameterApply.ts` exceeds the 200-line guideline.**

The file is 340 lines (working tree). The project's file-size rule targets under 200 lines. `applyProgressBarParams` and `applyLoadingScreenParams` could be moved to a dedicated `LoadingScreenApply.ts` module to bring the main file under the limit. Not blocking, but noted.

---

### Suggestions

**S1: Expose `borderColor` as a separate output rather than silently applying it.**

Since there is no sprite-level border rendering in Cocos Creator's built-in `Sprite`, `borderColor` has no valid application target. Consider removing the `borderColor` block from `applyProgressBarParams` entirely and adding a note that callers who implement custom 9-slice or shader borders can read `params.borderColor.default` directly. This is cleaner than the current silent overwrite.

**S2: `validateConfig` does not recurse into composite parameter members.**

`validateConfig` recurses into `ObjectParameter.parameters`, which is the correct entry point for top-level `ObjectParameter<LoadingScreenParameter>` etc. However, `LoadingScreenParameter.progressBar` is a plain class instance (not wrapped in `ObjectParameter`) — so `validateConfig` will not recurse into its `ColorParameter` or `RangeParameter` members.

This is a design limitation rather than a bug (the validation is explicitly described as "lightweight"), but it means `RangeParameter` values inside nested composites like `ProgressBarParameter` will not be range-checked. Document this limitation in the JSDoc of `validateConfig`.

**S3: `ParameterBinder.richText()` uses `setTimeout` for exit animation scheduling.**

`setTimeout` at line 108 of `ParameterBinder.ts` is a browser global. In Cocos Creator's native build targets, `setTimeout` is available but not cancellable via the lifecycle. If the node is destroyed before the delay fires, the guard `node.isValid` prevents the crash, but the callback still fires. Consider using Cocos's `this.scheduleOnce` or `AsyncTask.Delay()` (project utility) for consistency and proper lifecycle integration.

---

## Pattern Compliance

- **Parameter system:** FAIL — P2/P3 uncommitted; borderColor logic bug
- **SDK integration:** N/A
- **Game flow:** PASS — LoadingView correctly exposes `FillBar`/`FillBarBg` for binder
- **ES2017 target:** FAIL — P1 uncommitted; `?.` calls remain in committed submodule HEAD
- **Size impact:** CONCERN — `ParameterApply.ts` at 340 lines exceeds guideline

---

## Commit State Summary

| Submodule / File | Committed? | Notes |
|---|---|---|
| `PLAGameFoundation/AudioEmitter.ts` | NO | Working-tree only |
| `PLAGameFoundation/AudioService.ts` | NO | Working-tree only; `?.` on lines 65/113 not fixed |
| `PlayableParamterTool/PLACompositeConfigs.ts` | NO | Working-tree only |
| `PlayableParamterTool/PLAComposites.ts` | NO | Working-tree only |
| `PlayableParamterTool/ParameterApply.ts` | NO | Working-tree only |
| `PlayableParamterTool/ParameterValidation.ts` | NO | Untracked |
| `scripts/UI/LoadingView.ts` | YES | Dead `Color` import |
| `scripts/parameter/ParameterController.ts` | YES | Correct |
| `scripts/parameter/config/PlayableConfig.ts` | YES | Correct |

---

## Unresolved Questions

1. Is the intent for `borderColor` in `ProgressBarConfig` to be implemented via a shader or custom draw call? If not, the field should be removed from the interface to avoid confusion.
2. Should `validateConfig` be extended to recurse into plain composite class instances (e.g., `ProgressBarParameter`), or is the current shallow-only recursion (into `ObjectParameter.parameters` only) intentional?
3. The `PlayableParamterTool` submodule is on `master` and is 2 commits ahead of `origin/master`. Should P2/P3 be committed as a separate commit or squashed with the animation-wiring commit?
