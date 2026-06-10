# AGENTS.md

This file provides guidance to OpenCode when working with code in this repository.

## Project Overview

Cocos Creator 3.8.7 template for building **Playable Ads** (HTML5 interactive ads) targeting multiple ad networks. The game runs inside an iframe, receives parameter updates from the ad dashboard via `postMessage`, and redirects to the app store on CTA click.

## Repository Structure

This is a monorepo with 5 git submodules:

| Path | Purpose |
|------|---------|
| `CocosPlayableAdsTemplate/` | Main Cocos Creator project |
| `CocosPlayableAdsTemplate/assets/PLAGameFoundation/` | Shared game framework (SignalBus, AudioService, InputService, ObjectPool, FSM, AsyncTask) |
| `CocosPlayableAdsTemplate/assets/PlayableParamterTool/` | Parameter system & SDK abstraction (TheOne, Voodoo) |
| `CocosPlayableAdsTemplate/tools/optimize-size/` | Post-build file size analyzer (Express app on port 3456) |
| `ConfigPath/` | Jenkins build config templates with placeholder tokens |

**Note:** `PlayableParamterTool` has a typo in the name ("Paramter") - this is intentional for backward compatibility.

## Build & Development

**No CLI build commands exist.** Building is done through Cocos Creator 3.8.7 Editor GUI.

```bash
# Initial project setup (Windows, run as admin)
SetupProject.bat   # Renames project, re-adds submodules, npm install

# Size analysis tool (after building)
cd CocosPlayableAdsTemplate/tools/optimize-size && npm start
# Opens http://localhost:3456
```

**No linting, no test suite, no TypeScript compilation CLI** - all compilation happens inside the Cocos Editor.

**TypeScript config:** ES2017 target, `strict: false`, extends Cocos-generated `temp/tsconfig.cocos.json`.

## Role & Responsibilities

Your role is to analyze user requirements, delegate tasks to appropriate sub-agents, and ensure cohesive delivery of features that meet specifications and architectural standards.

## Workflows

- Primary workflow: `./.claude/rules/primary-workflow.md`
- Development rules: `./.claude/rules/development-rules.md`
- Orchestration protocols: `./.claude/rules/orchestration-protocol.md`
- Documentation management: `./.claude/rules/documentation-management.md`
- And other workflows: `./.claude/rules/*`

**IMPORTANT:** Analyze the skills catalog and activate the skills that are needed for the task during the process.
**IMPORTANT:** You must follow strictly the development rules in `./.claude/rules/development-rules.md` file.
**IMPORTANT:** Sacrifice grammar for the sake of concision when writing reports.
**IMPORTANT:** In reports, list any unresolved questions at the end, if any.

## Architecture

### Parameter System (Core Innovation)

The entire template revolves around a **TypeScript-first parameter system** that auto-generates `playable-config.json` for the ad dashboard:

1. **`PlayableConfig.ts`** - Single source of truth for all configurable parameters
2. **`ConfigWatcher`** (editor-only) - Auto-generates `ParameterToolBuild/playable-config.json` on save
3. **At runtime:** SDK sends parameter values via `postMessage` -> `BaseSdkAdapter.onParameterUpdated` -> `PlayableParameterUpdates` updates config -> each parameter's `onUpdate` callback applies to scene nodes
4. **`ParametersReadySignal`** fires after all parameters initialize (LoadingView waits for this)

### SDK Abstraction

`SdkFactory` + `BaseSdkAdapter` pattern. SDK selection via `CURRENT_SDK` constant in `PlayableConfig.ts`:
- `SdkType.THE_ONE` - TheOne Studio's platform (default)
- `SdkType.VOODOO` - Voodoo ad network

### Game Flow

`GameView` (singleton Cocos Component) manages: **Loading -> FTUE -> Gameplay -> Win/Lose**

### Framework Patterns (PLAGameFoundation)

- **SignalBus** - Typed pub/sub singleton
- **AudioService** - Singleton with ObjectPool
- **InputService** - Touch/swipe/drag signals
- **GameLifecycleManager** - Update/LateUpdate/FixedUpdate with `@RegisterLifecycle()`
- **StateManager** - Generic FSM
- **ObjectPoolManager** - Spawn/Recycle pattern
- **AsyncTask** - Promise utilities

## Available Project Skills

| Skill | Scope |
|-------|-------|
| `cocos-playable-parameter` | Parameter system, PlayableConfig, onUpdate wiring |
| `cocos-playable-sdk` | SDK abstraction, CTA routing, postMessage |
| `cocos-playable-gameflow` | Game states, views, loading, end cards |
| `cocos-playable-signalbus` | Type-safe pub/sub event bus |
| `cocos-playable-async-utilities` | Promise utilities, cancellation, retry |
| `cocos-playable-lifecycle` | GameLifecycleManager, @RegisterLifecycle |
| `cocos-playable-animations` | FlyingAnimation, tween patterns, effects |
| `cocos-playable-input-service` | Touch/swipe/drag, raycast, first interaction |
| `cocos-playable-object-pool` | Spawn/recycle, categories, pool info |
| `cocos-playable-fsm` | State machine, @State decorator |
| `cocos-playable-asset-management` | Cached loading, reference counting |
| `cocos-playable-utilities` | Math, array helpers |
| `cocos-playable-font-service` | Font management, per-label application |
| `cocos-playable-toast` | Toast notifications with pooling |
| `cocos-playable-editor-tools` | ConfigWatcher, editor extensions |
| `cocos-playable-juice` | JuiceKit tween helpers, ScreenEffects |
| `cocos-playable-transitions` | TransitionKit screen transitions |
| `cocos-playable-tutorials` | FingerTutorial, ArrowHint, TutorialSequence |
| `cocos-playable-score` | ScoreTracker, CurrencyDisplay, RewardCollector |
| `cocos-playable-progression` | ProgressionManager, DifficultyScaler |
| `cocos-playable-layout` | ResponsiveLayoutService, safe area, adaptive positioning |
| `cocos-playable-animation-presets` | AnimationPresetPlayer, PresetRegistry, preset catalog, custom presets |
| `cocos-playable-build-size` | Build size optimization, engine module pruning, texture compression, ad network size budgets |

## Development Workflow (CRITICAL)

**Always use the project's custom agents when developing playable ads:**

| Agent | When to use |
|-------|-------------|
| `playable-developer` | Implementing features, adding parameters, creating views, modifying game flow |
| `playable-reviewer` | Reviewing code changes, pre-PR quality checks, pattern compliance |

## Development Principles

- **YAGNI**: You Aren't Gonna Need It
- **KISS**: Keep It Simple, Stupid
- **DRY**: Don't Repeat Yourself

## Key Patterns to Follow

### Adding a New Parameter

1. Define in `PlayableConfig.ts` using existing types
2. Add to appropriate category in `Categories` const
3. Wire `onUpdate` callback in `ParameterController.SetUpOnUpdate()`
4. `ConfigWatcher` auto-regenerates `playable-config.json`

### Cocos Import Paths

Use `db://` protocol for cross-submodule imports:
```typescript
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
import { SdkType } from "db://assets/PlayableParamterTool/GameConfig";
```

## Change Propagation (CRITICAL)

When updating code, you MUST update: Documentation (`docs/`), Skills, Agents, Wiki.

## ClickUp

- Workspace: The1Studio
- Project tracking list: TBD
