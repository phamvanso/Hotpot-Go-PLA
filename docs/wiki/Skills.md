# Skills

**38 skills** in `.claude/skills/` — 23 knowledge skills (auto-activated) + 15 command skills (`gk-*`).

## Core — Parameter & SDK (3)

| Skill | Purpose |
|-------|---------|
| `cocos-playable-parameter` | TypeScript-first parameter system, PlayableConfig, onUpdate wiring, async tracking |
| `cocos-playable-sdk` | SDK abstraction (TheOne, Voodoo), postMessage handling, CTA routing |
| `cocos-playable-gameflow` | Game states (LOADING→FTUE→GAMEPLAY→WIN/LOSE), views, end cards, audio |

## PLAGameFoundation Systems (8)

| Skill | Purpose |
|-------|---------|
| `cocos-playable-signalbus` | Type-safe pub/sub event bus (SignalBus singleton) |
| `cocos-playable-async-utilities` | AsyncTask & CancellationToken (Delay, WaitUntil, WhenAll) |
| `cocos-playable-lifecycle` | GameLifecycleManager, @RegisterLifecycle, ITickable/IFixedTickable |
| `cocos-playable-animations` | FlyingAnimation & FlyingAnimationController (14 animation types) |
| `cocos-playable-input-service` | InputService (touch, tap, swipe, drag, 3D raycast signals) |
| `cocos-playable-object-pool` | ObjectPoolManager singleton (prefab pooling, spawn/recycle) |
| `cocos-playable-fsm` | StateManager FSM singleton with @State decorator |
| `cocos-playable-asset-management` | AssetsManager singleton (caching, deduplication, resource loading) |

## Utilities & Tools (4)

| Skill | Purpose |
|-------|---------|
| `cocos-playable-utilities` | MathUtils, ArrayUtils, VecUtils, CoordinateUtils, TimeUtils |
| `cocos-playable-font-service` | FontService singleton (global & per-label font management) |
| `cocos-playable-toast` | ToastController singleton (pooled toast notifications) |
| `cocos-playable-editor-tools` | ConfigWatcher (auto-generates dashboard JSON), package manager |

## Framework Modules (7)

| Skill | Purpose |
|-------|---------|
| `cocos-playable-juice` | JuiceKit (scalePunch, shake, bounce, squash) + ScreenEffects (flash, zoom, vignette) |
| `cocos-playable-transitions` | TransitionKit (fade, slide, scale, curtain with onMidpoint callback) |
| `cocos-playable-tutorials` | FingerTutorial, ArrowHint, TutorialSequence for FTUE hints |
| `cocos-playable-score` | ScoreTracker, CurrencyDisplay, RewardCollector (flying rewards) |
| `cocos-playable-progression` | ProgressionManager (level lifecycle), DifficultyScaler (LINEAR/EXPONENTIAL/STEPPED) |
| `cocos-playable-layout` | ResponsiveLayoutService (aspect ratio detection, safe area, adaptive positioning) |
| `cocos-playable-animation-presets` | AnimationPresetPlayer, preset catalog (20 presets), custom registration |
| `cocos-playable-build-size` | Build size optimization, engine module pruning, texture compression, ad network budget compliance |

## Command Skills — `gk-*` (15)

Each `/gk:*` command is backed by a skill in `.claude/skills/gk-*/SKILL.md`:

| Skill | Backing Command |
|-------|----------------|
| `gk-cook` | `/gk:cook` |
| `gk-plan` | `/gk:plan` |
| `gk-fix` | `/gk:fix` |
| `gk-debug` | `/gk:debug` |
| `gk-review` | `/gk:review` |
| `gk-test` | `/gk:test` |
| `gk-git` | `/gk:git` |
| `gk-docs` | `/gk:docs` |
| `gk-brainstorm` | `/gk:brainstorm` |
| `gk-scout` | `/gk:scout` |
| `gk-ask` | `/gk:ask` |
| `gk-watzup` | `/gk:watzup` |
| `gk-issue` | `/gk:issue` |
| `gk-sync-back` | `/gk:sync-back` |
| `gk-triage` | `/gk:triage` |

## Skill Auto-Activation

Skills activate automatically based on keywords in the request. See [Architecture](Architecture) for the full keyword→skill mapping.

**Always active** (no exception):
- `cocos-playable-parameter`
- `cocos-playable-gameflow`
