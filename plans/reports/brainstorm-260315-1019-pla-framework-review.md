# PLA Framework Report Review & Improvement Recommendations

**Date:** 2026-03-15 (Updated)
**Source:** `playablelabs_pla_framework_report.md`
**Context:** 13 devs, 4 teams, 100+ shipped playables, 5MB bundle budget

---

## Report Assessment

The report correctly identifies two real problems:
1. **Quality gap** — lack of polish, juiciness, VFX
2. **Feedback inefficiencies** — too many revision cycles

Production pipeline proposal (Team Lead direction → Developer execution → QA) is solid.

**Critical flaw:** Report ignores ~60% of existing codebase and misses the project's core innovations entirely.

---

## Gap Analysis: Report vs Existing Codebase

### Already Exists (DO NOT Rebuild)

| Report Proposal | Current Implementation |
|---|---|
| GameLoop / Lifecycle | `GameLifecycleManager` + `@RegisterLifecycle` decorator |
| GameStateManager | `StateManager` (FSM with `@State` decorator) |
| WinState / FailState | `WinView`, `LoseView` (extend `EndCardView`) |
| Timer / Countdown | `TimerComponent`, `AsyncTask.Delay` |
| TapSystem | `InputService` → `TapSignal` |
| DragSystem | `InputService` → `DragSignal` |
| SwipeSystem | `InputService` → `SwipeSignal` |
| TweenSystem | Cocos built-in `tween()` API |
| SoundManager | `AudioService` singleton with ObjectPool |
| ObjectPool | `ObjectPoolManager` (spawn/recycle) |
| EndCardController | `EndCardView` + `CTAService` |
| ProgressBar | `ProgressBarComponent` |
| HighlightTarget | `HighlightOverlay` component |
| AnimationController | `FlyingAnimation` (14 types: Float, Bounce, Spiral, Punch, etc.) |
| FloatingText | `TextEffectManager` |
| Ad Flow | `GameView` handles Loading → FTUE → Gameplay → Win/Lose → CTA |

**Note:** `basePopup`, `baseScreen`, `baseView`, `uiManager` were **removed** from PLAGameFoundation in latest update. Not needed.

### Report Completely Ignores (Core Innovations)

1. **Parameter System** — `PlayableConfig.ts` → `ConfigWatcher` → `postMessage` → `onUpdate` pipeline
2. **SDK Abstraction** — `SdkFactory` + `BaseSdkAdapter` (TheOne/Voodoo)
3. **SignalBus** — Typed pub/sub singleton gluing all systems
4. **Build Size Tools** — `optimize-size` post-build analyzer

### YAGNI Violations in Report (Do NOT Build)

- **PuzzleModule, MergeModule, RunnerModule** — Extract proven patterns bottom-up, don't design top-down
- **SceneManager** — Single scene pattern is correct for playable ads
- **MemoryManager** — 30-60 second ad lifetime + ObjectPool is sufficient
- **TextureOptimizer** — Belongs in build pipeline (`optimize-size`), not runtime

---

## Recommended Improvements — Full Roadmap

### Phase 1: Juice & Polish (P0, ~2-3 days)

Directly addresses client "juiciness" feedback.

**`PLAGameFoundation/juice/JuiceKit.ts`** — Static tween helpers:
- `scalePunch(node, strength?, duration?)` — Pop+return to original
- `shake(node, intensity?, duration?)` — Positional shake with decay
- `bounce(node, height?, bounces?)` — Elastic bounce
- `squashAndStretch(node, squash?, stretch?)` — Cartoon deformation
- `punchRotation(node, angle?, duration?)` — Rotational punch

**`PLAGameFoundation/juice/ScreenEffects.ts`** — Component:
- `flash(color, duration)` — Full-screen overlay fade
- `zoom(factor, duration)` — Camera FOV punch
- `vignette(intensity)` — Edge darkening overlay

**CameraShake** — Extend `CameraController` with `shake(intensity, duration)`.

**HoldSignal** — Extend `InputService` for hold gesture detection.

### Phase 2: Tutorial Framework (P1, ~2-3 days)

Reduces revision cycles with consistent, reusable tutorials.

**`PLAGameFoundation/tutorials/FingerTutorial.ts`** — Animated finger sprite:
- Point/tap/drag animations on target node
- Configurable via Parameter System

**`PLAGameFoundation/tutorials/ArrowHint.ts`** — Pulsing arrow:
- Point at target, auto-hide after interaction
- Works with ObjectPool

**`PLAGameFoundation/tutorials/TutorialSequence.ts`** — Orchestrator:
- Step-by-step tutorial with advance conditions
- `TutorialStep` abstract base (finger, highlight, dim background, text)
- Auto-skip if user interacts correctly before tutorial completes
- Parameter System integration (enable/disable, customize text)

### Phase 3: Transitions (P1.5, ~1 day)

Eliminates hard cuts between game states.

**`PLAGameFoundation/transitions/TransitionKit.ts`**:
- `FadeTransition` — Black/white fade in/out
- `SlideTransition` — Slide left/right/up/down
- `ScaleTransition` — Scale from center
- `CurtainTransition` — Top+bottom close then open
- Integrates with `GameView` state changes

### Phase 4: Score & Rewards (P2, ~2 days)

Used in 80%+ of playables.

**`PLAGameFoundation/score/ScoreTracker.ts`**:
- Score tracking with combo multiplier
- High score comparison
- Fires `ScoreChangedSignal`, `ComboSignal` via SignalBus

**`PLAGameFoundation/score/RewardCollector.ts`**:
- Collect-and-fly-to-target animation (uses existing `FlyingAnimation`)
- Configurable icon, count, delay between items

**`PLAGameFoundation/score/CurrencyDisplay.ts`**:
- Animated number counter with rolling effect
- Configurable format (thousands separator, prefix/suffix)

### Phase 5: Level Progression (P2, ~2 days)

**`PLAGameFoundation/progression/ProgressionManager.ts`**:
- Level/round/stage tracking
- Win/fail condition triggers
- `LevelStartSignal`, `LevelCompleteSignal`, `LevelFailSignal`

**`PLAGameFoundation/progression/DifficultyScaler.ts`**:
- Auto-adjust parameters based on level (speed, count, complexity)
- Dashboard-configurable difficulty curves via Parameter System
- Presets: linear, exponential, stepped

### Phase 6: Responsive Layout (P2.5, ~2-3 days)

Reduces device-specific QA issues.

**`PLAGameFoundation/layout/ResponsiveLayoutService.ts`**:
- Auto-adjust UI for different aspect ratios (16:9, 19.5:9, tablets)
- Safe area handling for notched devices
- Extends existing `UIScreenResolution.ts`
- Layout breakpoints configurable via Parameter System

### Phase 7: Process & Docs (P2, ~0.5 day)

**`docs/qa-checklist.md`** — Pre-delivery checklist:
- Hook appears within first 2 seconds
- Interaction immediately clear
- Animations responsive, no lag
- Assets polished, end card + CTA functional
- Audio appropriate, build size within budget

**Juice Presets** in `PlayableConfig.ts`: Standard, High, Minimal.

### Phase 8: Particle Presets (P3, ~1 day)

Opt-in prefabs in `resources/prefab/vfx/`:
- Confetti burst, sparkle/shimmer, explosion, coin/star collect trail

---

## Architecture Overview

```
PLAGameFoundation/
├── signalBus/              (existing ✓)
├── async/                  (existing ✓)
├── gameLifecycle/          (existing ✓)
├── StateMachine/           (existing ✓)
├── objectPool/             (existing ✓)
├── inputService/           (existing ✓ → extend with HoldSignal)
├── animations/             (existing ✓)
├── assetsManager/          (existing ✓)
├── gameControl/utilities/  (existing ✓ → CameraShake)
├── utils/                  (existing ✓)
├── juice/                  (NEW — JuiceKit, ScreenEffects)
├── tutorials/              (NEW — FingerTutorial, ArrowHint, TutorialSequence)
├── transitions/            (NEW — TransitionKit)
├── score/                  (NEW — ScoreTracker, RewardCollector, CurrencyDisplay)
├── progression/            (NEW — ProgressionManager, DifficultyScaler)
└── layout/                 (NEW — ResponsiveLayoutService)
```

## Effort Summary

| Phase | System | Effort | ROI | Confidence |
|---|---|---|---|---|
| 1 | JuiceKit + ScreenEffects + CameraShake + HoldSignal | 2-3 days | **Highest** | Very High |
| 2 | TutorialFramework (Finger, Arrow, Sequence) | 2-3 days | **High** | Very High |
| 3 | TransitionKit | 1 day | **High** | High |
| 4 | ScoreAndRewardKit | 2 days | **High** | High |
| 5 | LevelProgressionKit | 2 days | **Medium-High** | Medium-High |
| 6 | ResponsiveLayoutService | 2-3 days | **Medium** | Medium |
| 7 | QA Checklist + Presets | 0.5 day | **High** | Very High |
| 8 | ParticlePresets | 1 day | **Low-Medium** | Medium |

**Total: ~2-3 weeks** for the complete framework expansion.

## Key Principles

1. **Static functions over singletons** — JuiceKit uses static helpers, not manager pattern
2. **Opt-in, not mandatory** — All new systems are optional. No project forced to use them.
3. **Parameter System integration** — All configurable values exposed to dashboard
4. **SignalBus integration** — New systems communicate via typed signals, not direct coupling
5. **Bundle-size conscious** — Tween-based (tiny footprint). Particles opt-in only.
6. **Bottom-up extraction** — For game-specific patterns, extract from shipped projects

## Unresolved Questions

1. Which shipped projects best demonstrate repeating genre patterns worth extracting into progression/score systems?
2. Should FingerTutorial support both 2D and 3D raycasting for target positioning?
3. Do all ad networks support the same audio formats, or do we need format fallbacks?
4. What aspect ratios cause the most layout issues? (Needed for ResponsiveLayoutService breakpoints)
5. Should TransitionKit be a Component on GameView or standalone static functions?
