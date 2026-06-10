# Code Review — Composite Parameter Improvements (Main Project)

**Date**: 2026-03-17
**Scope**: PlayableConfig.ts, ParameterController.ts, LoadingView.ts, CLAUDE.md, docs/code-standards.md, docs/system-design.md

---

## Review Summary

The composite parameter refactor is structurally sound. The progressBar nested config matches the `ProgressBarConfig` interface and `ProgressBarParameter` constructor exactly. The `ParameterBinder` fluent API wiring in `ParameterController` is correct and the `validateConfig` call placement is acceptable (though see Warning #1 below). `LoadingView.setBackgroundColor()` is confirmed fully removed with zero dangling references. Documentation is mostly accurate with two stale entries in `code-standards.md` that need correction.

---

## Issues Found

### Critical

None.

---

### Warnings

**W1 — `validateConfig` called after binder wiring, not CC_DEBUG-gated at call site**

`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/scripts/parameter/ParameterController.ts` line 126:

```typescript
validateConfig(PlayableConfig);
```

`validateConfig` does internally guard with `if (!CC_DEBUG) return;`, so this is safe. However `code-standards.md` (line 363–366) shows the documented pattern as:

```typescript
if (CC_DEBUG) {
    validateConfig(PlayableConfig);
}
```

The external guard avoids even the function call overhead in production. The implementation is not wrong, but it diverges from the documented pattern. Either update the doc to match the implementation (since the internal guard is sufficient) or add the external `CC_DEBUG` guard at the call site.

**W2 — `validateConfig` placement relative to binder wiring**

`validateConfig(PlayableConfig)` is called at line 126, which is after binder `onUpdate` callbacks are wired (lines 106–120). The validation validates the config values at the time of the call (default values), so ordering relative to binder wiring is immaterial — this is fine. However the doc example in `code-standards.md` shows it being called in `onLoad()` before `SetupOnUpdate()`, which is a different pattern. The discrepancy is minor but could confuse future developers. The current placement (end of `SetUpOnUpdate`) is actually preferable since the config object is fully constructed by the time it runs.

**W3 — `code-standards.md` contains phantom file listing**

`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/docs/code-standards.md` line 57:

```
│   │   │   ├── config/
│   │   │   │   ├── PlayableConfig.ts       ← MAIN: Define all dashboard params (grouped composites)
│   │   │   │   └── ParameterBinder.ts      ← Auto-wire grouped parameters (fluent API)
```

`ParameterBinder.ts` does not exist at `scripts/parameter/config/ParameterBinder.ts`. The actual `ParameterBinder.ts` lives at:

`CocosPlayableAdsTemplate/assets/PlayableParamterTool/parameter/ParameterBinder.ts`

This phantom entry is misleading — a developer following this listing will look for a file that does not exist.

**W4 — `code-standards.md` import path example is wrong**

Line 179 in code-standards.md:

```typescript
import { PlayableConfig } from "db://assets/PlayableParamterTool/config/PlayableConfig";
```

The actual path used everywhere in the codebase is:

```typescript
import { PlayableConfig } from "db://assets/scripts/parameter/config/PlayableConfig";
```

`PlayableConfig.ts` is a game-specific file that lives in `scripts/`, not inside `PlayableParamterTool/`. This wrong import path in the docs would cause a compile error if copied verbatim.

---

### Suggestions

**S1 — `LoadingView` unsubscribe is conditional on `blackOverlay` presence but subscribe is also conditional**

`/mnt/Work/1M/2. PlayableLabs/PlayableAdsTemplate/CocosPlayableAdsTemplate/assets/scripts/UI/LoadingView.ts` lines 41–45:

```typescript
onLoad(): void {
    if (this.blackOverlay) {
        SignalBus.instance.subscribe(AllAsyncParametersReadySignal, this.onParametersReady);
    }
}
```

`onDestroy()` at line 154 unconditionally calls `unsubscribe`. This is harmless (unsubscribing a never-subscribed handler is a no-op in most SignalBus implementations), but is logically inconsistent. Add the same `if (this.blackOverlay)` guard to `onDestroy()` for clarity.

**S2 — `ParameterBinder` in `scripts/parameter/config/` listing should be removed or clarified**

The `code-standards.md` listing for `scripts/parameter/config/` should drop the phantom `ParameterBinder.ts` entry. If the intent is to point developers to the binder, add a comment pointing to `PlayableParamterTool/parameter/ParameterBinder.ts` instead.

**S3 — `system-design.md` project structure (line 256) lists `ProgressBarParameter.ts` as standalone file**

The structure diagram shows:

```
│   │   │   ├── ProgressBarParameter.ts
```

In reality, `ProgressBarParameter` is defined inline inside `PLAComposites.ts`, not as its own file. The listing is accurate for the intent but not for the actual filesystem. This is a low-priority discrepancy since `code-standards.md` correctly lists it as being in `PLAComposites.ts` (line 39 of code-standards.md).

---

## Detailed Findings Per File

### `PlayableConfig.ts` — PASS

- `Loading` parameter uses `LoadingScreenParameter` with `progressBar: { fillColor, backgroundColor }`. This exactly matches `ProgressBarConfig` interface in `PLACompositeConfigs.ts` and the `LoadingScreenParameter` constructor in `PLAComposites.ts`.
- No legacy `progressBarColor` / `progressBarBgColor` fields present — the migration to nested `progressBar` is complete.
- Category assignments are correct.
- All composite imports use `db://` protocol from `PLAComposites`.
- `CURRENT_SDK` correctly defined here (not elsewhere).

### `ParameterController.ts` — PASS (with W1)

- `validateConfig` imported from correct path: `db://assets/PlayableParamterTool/parameter/ParameterValidation`.
- Called at end of `SetUpOnUpdate()` after all binder wiring — valid ordering.
- `binder.loadingScreen()` call provides `fillBar` and `fillBarBg` via `this.loadingView.FillBar` / `this.loadingView.FillBarBg` which matches the `applyLoadingScreenParams` view interface signature exactly.
- `ParametersReadySignal` subscribed in `onLoad`, unsubscribed in `onDestroy` — correct cleanup.
- Audio auto-detection via `category === 'Audio'` pattern is unchanged and correct.

### `LoadingView.ts` — PASS

- `setBackgroundColor()` is confirmed absent. Grep across the entire `CocosPlayableAdsTemplate/` directory returns no matches. The removal was clean.
- Exposed properties (`backgroundSprite`, `iconSprite`, `gameNameLabel`, `FillBar`, `FillBarBg`) all match the view interface expected by `ParameterBinder.loadingScreen()`.
- Tween on `FillBar` does not call `Tween.stopAllByTarget()` before starting — this is pre-existing behavior and not introduced by these changes, so not flagged as a new issue.

### `CLAUDE.md` — PASS

- Parameter type hierarchy accurately reflects the 3-tier structure (Base Types / Node Composites / PLA Composites).
- `ProgressBarParameter`, `LoadingScreenParameter`, `EndCardParameter`, `RichTextParameter`, `TutorialHandParameter`, `AnimationPresetParameter` all correctly listed.
- "Adding a New Parameter" section still mentions `ParameterUtils` helpers (`applyNodeParams`, etc.) rather than `ParameterBinder` fluent API — this is a pre-existing stale entry, not introduced by these changes.

### `docs/code-standards.md` — FAIL (W3, W4)

- Phantom `ParameterBinder.ts` in `scripts/parameter/config/` listing (W3).
- Wrong import path for `PlayableConfig` in import organization example (W4).
- `ProgressBarParameter` and `LoadingScreenParameter` section contents are accurate.
- `ParameterValidation` call-site pattern diverges from implementation (W1).

### `docs/system-design.md` — PASS (minor S3)

- `ProgressBarParameter` and `LoadingScreenParameter` structures correctly document the nested relationship.
- Backward compat legacy fields documented.
- Loading state table references `LoadingScreenParameter.progressBar` correctly.

---

## Pattern Compliance

- Parameter system: PASS
- SDK integration: N/A
- Game flow: PASS
- Signal cleanup: PASS
- Size impact: OK (no new imports or dependencies added)
- Async tracking: PASS (`binder.waitForAsync()` called in `onParametersReady`)
- Doc accuracy: FAIL (two stale entries in code-standards.md, see W3 and W4)

---

## Required Actions Before Merge

1. Fix phantom `ParameterBinder.ts` entry in `docs/code-standards.md` codebase structure listing (W3).
2. Fix wrong `PlayableConfig` import path in `docs/code-standards.md` import organization example (W4).

Either of the following for W1 (pick one):
- Add external `if (CC_DEBUG)` guard at the `validateConfig(PlayableConfig)` call site in `ParameterController.ts` to match the documented pattern.
- OR update `code-standards.md` example to show the inline-gated pattern (no external guard needed).

---

## Unresolved Questions

None.
