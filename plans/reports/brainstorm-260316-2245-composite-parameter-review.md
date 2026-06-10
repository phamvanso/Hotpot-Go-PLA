# Brainstorm: Composite Parameter System Review

**Date:** 2026-03-16
**Status:** Complete
**Participants:** tuha + Claude (brainstorm)

---

## Problem Statement

Review composite parameter system against industry standards. Identify gaps and improvement opportunities while respecting YAGNI/KISS within 2MB playable ad budget.

## Current System Assessment

### Strengths (Exceeds Industry)
- 4-level composite hierarchy (Node → UINode → Sprite → Button) — most ad platforms only support flat types
- Auto-generated `playable-config.json` via ConfigWatcher — keeps dashboard in sync
- Fluent `ParameterBinder` API eliminates wiring boilerplate
- 20+ animation presets with speed/delay/loop configuration
- Multi-SDK abstraction (TheOne, Voodoo) via SdkAdapter

### Industry Comparison
| Feature | Luna (best ad platform) | Your System |
|---------|------------------------|-------------|
| Parameter types | 6 basic (color, enum, bool, int32, vector3, string) | 13+ primitives + composites |
| Grouping | Flat sections | Hierarchical categories |
| Composite types | None | Full hierarchy |
| Animation presets | None | 20+ with config |
| Type safety | JSON only | TypeScript compile-time |
| Auto-generation | Manual | ConfigWatcher auto-gen |

**Verdict:** System is architecturally ahead of all major playable ad platforms.

## Critical Bugs (Must Fix)

1. **ES2017 violation** — `??` nullish coalescing in `AnimationPresetParameter.ts` + `ParameterApply.ts`. Must use ternary.
2. **Dead field** — `EndCardParameter.entranceAnimation` declared but never applied in `applyEndCardParams()`.
3. **Phase 4 stubs** — `applyTutorialHandParams()` and `applyRichTextParams()` never call `AnimationPresetPlayer.play()`.

## Agreed Improvements

### P1: Fix Critical Bugs (2-3h)
- Replace `??` with ternary operators
- Wire `entranceAnimation` in `applyEndCardParams()` or remove dead field
- Complete animation wiring in `applyTutorialHandParams()` and `applyRichTextParams()`

### P2: Add ProgressBarParameter (1-2h)
- New composite: `backgroundColor`, `fillColor`, `borderColor`, `borderWidth`, `cornerRadius`
- Replace individual color params in `LoadingScreenParameter`
- Reusable if progress bars appear elsewhere

### P3: Lightweight validateConfig() (1h)
- **Not Zod** — ~20-line function with `console.warn` for out-of-range values
- Wrapped in `DEBUG` flag for zero prod bundle cost
- Covers: range bounds, required fields, enum membership
- **Rationale**: Dashboard is the validation boundary. Runtime validation = safety net, not primary defense.

### P4: Conditional Visibility (2-3h) — BLOCKED
- Add `condition` metadata to parameter definitions
- Show/hide related params (e.g., spring stiffness only when easing=spring)
- **BLOCKER**: Must verify TheOne/Voodoo dashboard supports conditional rendering
- If dashboards show all params flat → this is dead code → skip

## Rejected Approaches

| Suggestion | Verdict | Why |
|------------|---------|-----|
| **Zod runtime validation** | Rejected | 13KB bundle cost; RangeParameter/SelectParameter already enforce constraints; dashboard should validate, not game |
| **Network-specific filtering** | Rejected (YAGNI) | Only 2 SDKs; SdkAdapter handles differences at runtime |
| **Schema versioning** | Rejected | Playable ads are ephemeral; no one migrates old configs |
| **ParticleParameter** | Deferred | No concrete use case yet |
| **Cross-parameter validation** | Replaced by P3 | Lightweight warns instead of Zod schemas |

## Implementation Considerations

- ES2017 target: No `??`, `?.`, `Promise.allSettled()` — use ternary/explicit checks
- File size: Keep all parameter files under 200 lines
- Submodule boundary: Composites in `PlayableParamterTool/`, project-specific wiring in `assets/scripts/`
- ConfigWatcher: Must handle new `ProgressBarParameter` serialization
- ParameterBinder: May need `progressBar()` method or reuse `sprite()` pattern

## Success Metrics

- All 3 critical bugs resolved (compilable, no ES2017 violations)
- ProgressBarParameter used in LoadingScreenParameter
- validateConfig() catches out-of-range values in dev mode
- Conditional visibility metadata added (if dashboard supports it)

## Unresolved Questions

1. **Does TheOne dashboard support conditional parameter visibility?** — Must check before P4
2. **Should ParameterBinder stay in PlayableParamterTool submodule?** — It imports Cocos `cc` types, coupling the submodule to engine
3. **BaseParameter.ts at 264 lines** — Exceeds 200-line guideline. Split?

## Next Steps

- Fix critical bugs (P1) immediately
- Implement ProgressBarParameter (P2)
- Add validateConfig (P3)
- Check dashboard capabilities before P4
