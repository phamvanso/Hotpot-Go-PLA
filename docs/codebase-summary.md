# PlayableAdsTemplate — Codebase Summary

Generated from repomix analysis. Updated 2026-03-15.

## Overview

**Repository**: PlayableAdsTemplate (monorepo with 5 submodules)

**Purpose**: Production-ready Cocos Creator 3.8.7 template for building playable ads (HTML5 interactive ads) with:
- Parameter-driven configuration system
- Multi-network SDK abstraction (TheOne, Voodoo)
- Comprehensive game framework (PLAGameFoundation)
- Game flow management (Loading → Gameplay → End → CTA)

**Tech Stack**:
- Cocos Creator 3.8.7 (Cocos2d-x JavaScript API)
- TypeScript (ES2017 target, strict: false)
- Node.js (package management, build tools)
- Git submodules (5 shared components)

**Key Metrics**:
- Total files: 630
- Total LOC: ~1.1M tokens (~3.5M characters)
- Main template scripts: 19 TypeScript files
- Framework modules: 20+ subsystems

---

## Submodule Structure

### 1. PLAGameFoundation (Shared Framework)

**Location**: `CocosPlayableAdsTemplate/assets/PLAGameFoundation/`

**Purpose**: Reusable game development framework for all playables

**Key Modules**:

| Module | Files | Purpose |
|--------|-------|---------|
| `signalBus/` | 1 | Type-safe pub/sub event bus (signals = plain TS classes, supports `waitFor()` async) |
| `async/` | 3 | AsyncTask utilities: `Delay`, `WaitUntil`, `WhenAll`, `Retry` with cancellation tokens |
| `objectPool/` | 1 | `ObjectPoolManager`: spawn/recycle prefabs, pre-warm pools during load |
| `gameLifecycle/` | 2 | `GameLifecycleManager`: per-frame updates via `@RegisterLifecycle()` decorator + `ITickable`/`ILateTickable`/`IFixedTickable` |
| `inputService/` | 2 | `InputService`: tap, swipe, drag detection; fires signals via SignalBus; `FirstInteractionSignal` for audio unlock |
| `gameControl/` | 7 | **AudioSystem**: music queue, SFX pooling, volume control; **handler**: game end, platform detection; **Camera**: CameraController |
| `animations/` | 5 | `FlyingAnimationController`: flying/collecting effects; `TextEffectManager`: text animations; `AnimationPresetPlayer`: 20 animation presets (tap_pulse, bounce, shake, scale_pop, etc.) |
| `assetsManager/` | 2 | `AssetsManager`: load, cache, preload resources (prefabs, sprites, audio) |
| `ui/` | 4 | `UIManager`, `BaseScreen`, `BasePopup`, `ToastController` (note: UI subsystem removed from latest update) |
| `utils/` | 2 | `MathUtils`, `VecUtils`, `ArrayUtils`, `TimeUtils` |
| `StateMachine/` | 2 | `StateManager`, `@RegisterState` decorator, `BaseState` |

**Key Classes**:
- `SignalBus.instance` (singleton) — all event communication
- `AudioService.instance` (singleton) — music + SFX
- `InputService` (Cocos Component) — gesture detection
- `ObjectPoolManager.instance` (singleton) — prefab pooling
- `GameLifecycleManager` — custom update loop
- `StateManager` — FSM for game states
- `UIManager` — screen/popup lifecycle

**Best Practice**: All playables import framework modules via `db://` protocol:
```typescript
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
```

---

### 2. PlayableParamterTool (Parameter System & SDK Abstraction)

**Location**: `CocosPlayableAdsTemplate/assets/PlayableParamterTool/`

**Purpose**: Dashboard parameter system + SDK abstraction layer

**Key Files**:

| File | Purpose |
|------|---------|
| `parameter/BaseParameter.ts` | Base types: `NumberParameter`, `RangeParameter`, `ColorParameter`, `BooleanParameter`, `AudioParameter` |
| `parameter/NodeComposites.ts` | Composite node parameters (moved from scripts/): `NodeParameter`, `UINodeParameter`, `SpriteParameter`, `ButtonParameter`, `LabelParameter`, `CameraParameter` |
| `parameter/NodeCompositeConfigs.ts` | Configuration for node composites |
| `parameter/PLAComposites.ts` | PLA-specific composite types: `LoadingScreenParameter`, `EndCardParameter`, `TutorialHandParameter`, `RichTextParameter`, `AnimationPresetParameter` |
| `parameter/ParameterApply.ts` | Helper functions for applying parameters: `applyLoadingScreen()`, `applyEndCard()`, `applyTutorialHand()` |
| `parameter/ParameterBinder.ts` | Fluent API for wiring grouped parameters with automatic updates |
| `sdk/BaseSdkAdapter.ts` | Base class; all SDKs extend with interface: `onParameterUpdated()`, `redirectToStore()`, analytics hooks |
| `sdk/TheOneSdkAdapter.ts` | TheOne Studio implementation |
| `sdk/VoodooSdkAdapter.ts` | Voodoo ad network implementation |
| `sdk/SdkFactory.ts` | Factory pattern; creates adapter based on `CURRENT_SDK` |
| `ConfigWatcher.ts` | **Editor-only**: watches `PlayableConfig.ts` → auto-generates `playable-config.json` |
| `PlayableParameterUpdates.ts` | **Runtime**: applies parameter values to scene nodes via `onUpdate` callbacks |
| `GameConfig.ts` | `SdkType` enum, shared constants |

**Parameter Flow**:
1. Developer defines params in `PlayableConfig.ts` (TS classes)
2. `ConfigWatcher` (editor) auto-generates `playable-config.json` on save
3. Ad dashboard ingests JSON, user configures values
4. SDK sends values back via `postMessage`
5. `BaseSdkAdapter.onParameterUpdated()` calls `PlayableParameterUpdates` → applies to scene
6. Each parameter's `onUpdate` callback fires (wired in `ParameterController`)
7. `ParametersReadySignal` fires when all params initialized

**SDK Pattern**: Zero SDK branching in game code—all via polymorphism:
```typescript
// Game code
const adapter = SdkFactory.createAdapter(CURRENT_SDK);
adapter.redirectToStore(url, platform); // Works for all SDKs
```

---

### 3. cocos-mcp-server (Editor Extension)

**Location**: `CocosPlayableAdsTemplate/extensions/cocos-mcp-server/`

**Purpose**: MCP (Model Context Protocol) server for Cocos Creator Editor

**Key Files**:
- `mcp-server.ts` — Server implementation
- `release-manifest.json` — Manifest for Cocos extension

**Functionality**: Allows AI models to interact with Cocos Editor via MCP protocol (introspect scenes, read files, execute commands)

---

### 4. ConfigPath (Jenkins Build Templates)

**Location**: `ConfigPath/`

**Purpose**: Jenkinsfile templates with placeholder tokens for CI/CD

**Files**: `cfgTemplate.json`, `cfgAndroidTemplate.json` with `{{ TOKEN }}` placeholders

---

### 5. optimize-size (Post-Build Analyzer)

**Location**: `CocosPlayableAdsTemplate/tools/optimize-size/`

**Purpose**: Express-based file size analyzer (runs on port 3456 after build)

**Functionality**: Shows top 10 largest files, breakdown by type (prefabs, audio, textures, code)

---

## Game-Specific Scripts

**Location**: `CocosPlayableAdsTemplate/assets/scripts/`

### Parameter System (5+ files)

| File | Purpose |
|------|---------|
| `parameter/config/PlayableConfig.ts` | **MAIN**: Define all dashboard-configurable parameters with grouped composites (categories: Default, Audio, GamePlayUI, CTA, Logo, Tutorial, Loading, EndCard, TutText, HandTut) |
| `parameter/ParameterController.ts` | Wire parameters to scene nodes using `ParameterBinder` fluent API |
| `parameter/ParameterManager.ts` | Parameter lifecycle management |
| `parameter/ParameterRegister.ts` | Auto-discovery via decorators |

**Note**: Composite parameter types (NodeComposites, PLAComposites, ParameterApply, ParameterBinder) have been **moved to PlayableParamterTool/parameter/** for reusability across all playables.

**Parameter Types Hierarchy**:
```
Base Types (PlayableParamterTool):
  ├─ NumberParameter / RangeParameter / ColorParameter / BooleanParameter / AudioParameter
  ├─ NodeComposites (position, rotation, scale, UI-specific properties)
  │   ├─ NodeParameter
  │   ├─ UINodeParameter
  │   ├─ SpriteParameter
  │   ├─ ButtonParameter
  │   └─ LabelParameter
  └─ PLAComposites (grouped parameters)
      ├─ LoadingScreenParameter (fillBarBg, etc.)
      ├─ EndCardParameter (backgroundSprite, titleLabel, subtitleLabel)
      ├─ TutorialHandParameter (animationPreset, position, scale)
      ├─ RichTextParameter (text, color, format)
      └─ AnimationPresetParameter (20 built-in presets: tap_pulse, bounce, shake, etc.)
```

### UI System (9 files)

| File | Purpose |
|------|---------|
| `UI/GameView.ts` | **MAIN**: State machine (LOADING → FTUE → GAMEPLAY → WIN/LOSE → CTA) |
| `UI/LoadingView.ts` | Progress bar + FillBarBg (wired via `EndCardParameter`), waits for `AllAsyncParametersReadySignal` |
| `UI/EndCardView.ts` | Base class for win/lose screens with backgroundSprite, titleLabel, subtitleLabel properties |
| `UI/WinView.ts` | Win screen (extends `EndCardView`) |
| `UI/LoseView.ts` | Lose screen (extends `EndCardView`) |
| `UI/HighlightOverlay.ts` | Tutorial overlay (highlight + text) |
| `UI/UIScreenResolution.ts` | Multi-resolution scaling handler |
| `UI/GamViewComponents/ProgressBarComponent.ts` | Progress bar indicator |
| `UI/GamViewComponents/TimerComponent.ts` | Timer display |

### Services (1 file)

| File | Purpose |
|------|---------|
| `services/cta/CTAService.ts` | Handle CTA clicks, detect platform (iOS/Android), redirect to store link |

### Constants (1 file)

| File | Purpose |
|------|---------|
| `constant/constant.ts` | `STORE_LINK`, `AUDIO_NAME`, `EFFECT_NAME`, game constants |

### Helper (1 file)

| File | Purpose |
|------|---------|
| `PlayableHelper.ts` | First touch → play BGM, redirect-after-N-clicks logic |

### Utilities (2 files)

| File | Purpose |
|------|---------|
| `parameter/ParameterRegister.ts` | Auto-discovery via decorators |
| `parameter/ParameterUtils.ts` | Helpers: `applyNodeParams()`, `applySpriteParams()`, `applyLabelParams()`, `applyButtonParams()` |

---

## Asset Organization

### Static Assets (scene references, NOT runtime-loaded)

**Location**: `assets/game-assets/`

```
game-assets/
├── images/              ← Sprites (BgFill.png, cta.png, hand.png, Logo.png, etc.)
├── effects/             ← Cocos effects (.effect files, some with gradients and fill-range)
├── materials/           ← Material files (.mtl)
├── prefabs/             ← Large prefabs for scenes
├── animations/          ← Skeletal/clip animations
└── vfx/                 ← Particle effects (confetti, smoke, explosions)
    ├── Prefabs/         ← VFX prefabs
    │   ├── UI/          ← UI effects (confetti-new.prefab: 40K+ tokens)
    │   └── 3D/          ← 3D effects (smoke_wild.prefab: 24K tokens, ExplodeBlue.prefab: 20K tokens)
    └── Materials/       ← VFX materials (aura-purple.mtl, etc.)
```

### Runtime-Loaded Assets

**Location**: `assets/resources/`

```
resources/
├── audio/               ← Music & SFX (referenced by key from constant.ts)
│   └── [audio files]
└── prefabs/             ← Dynamically spawned prefabs
    ├── AudioEmitter.prefab
    └── [other prefabs]
```

**Note**: `resources/` assets are loaded at runtime via `resources.load()`. Use sparingly to keep bundle small.

---

## Scene Structure

**Location**: `assets/scene/MainScene.scene`

**Design Resolution**: 1080x1920, fitHeight mode (portrait only)

**Hierarchy** (typical):
```
MainScene
├── Canvas (UI Root, 1080x1920)
├── GameplayLayer
│   ├── GameElements (sprites, buttons, dynamic content)
│   └── VFX Layer (particles, flying effects)
├── LoadingView (hidden by default)
├── EndCardView (hidden by default)
├── HighlightOverlay (tutorial, hidden by default)
└── Managers (invisible, attach scripts)
    ├── GameView (state machine)
    ├── GameplayController (orchestrator)
    ├── ParameterController (wire params)
    └── PlayableHelper (BGM, redirects)
```

---

## Dependencies

### Package.json

**Main Dependencies**:
- `bytebrew-web-sdk` — Analytics integration (optional)
- `@types/node` — Type definitions

**Dev Dependencies**:
- Cocos Creator (installed separately)
- TypeScript (via Cocos)

**Build Tools**: None at CLI level (all in Cocos Editor)

---

## Build & Size

### Build Process

**Tool**: Cocos Creator 3.8.7 Editor GUI (File → Build)

**Output**: WebGL/Web bundle (~6-10MB typical)

**No CLI Commands**: All compilation happens inside Editor

### Post-Build Analysis

**Tool**: `tools/optimize-size/` (Express server)

```bash
cd CocosPlayableAdsTemplate/tools/optimize-size
npm start
# Open http://localhost:3456
```

**Shows**: Top 10 files by size, breakdown by type

---

## Development Tools

### TypeScript Configuration

**Target**: ES2017 (no transpilation needed)

**Strict Mode**: false (Cocos convention)

**Extends**: Cocos-generated `temp/tsconfig.cocos.json`

### Project Structure (Best Practice)

- Max 200 lines per file (hard limit 300)
- SOLID principles mandatory
- SignalBus for all cross-module communication
- Object pooling for all dynamic objects
- Parameters via `PlayableConfig.ts`, never hardcoded

### Import Paths

**Cross-submodule** (use `db://` protocol):
```typescript
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
```

**Same package** (relative paths):
```typescript
import { GameView } from "./GameView";
```

---

## File Statistics

**Total Files**: 630

**Top 5 by Size**:
1. `extensions/cocos-mcp-server/release-manifest.json` (188K tokens, 17.1%)
2. `game-assets/vfx/Prefabs/UI/confetti-new.prefab` (40K tokens, 3.7%)
3. `game-assets/vfx/Prefabs/3D/smoke_wild.prefab` (24K tokens, 2.2%)
4. `game-assets/vfx/Prefabs/3D/ExplodeBlue.prefab` (20K tokens, 1.9%)
5. Various other prefabs and scene files (1-2% each)

**Code Distribution**:
- Framework (PLAGameFoundation): ~40K tokens
- Parameter system (PlayableParamterTool): ~10K tokens
- Game scripts: ~5K tokens
- Build config: ~3K tokens
- Assets/prefabs: ~1M tokens (bulk of repo)

---

## Key Architecture Patterns

### 1. Parameter-Driven Configuration

All dashboard params originate from `PlayableConfig.ts` → auto-generated JSON schema → SDK sends values → applied to scene via `onUpdate` callbacks.

**Benefit**: No code changes needed for dashboard reconfiguration.

### 2. SDK Abstraction via Polymorphism

All SDKs extend `BaseSdkAdapter` with same interface. Game code has zero SDK-specific conditionals.

**Benefit**: Adding new SDKs = new adapter class (Open/Closed principle).

### 3. SignalBus for All Cross-Module Communication

Modules never import each other directly; only via signals.

**Benefit**: Eliminates circular dependencies, enables parallel development, easier testing.

### 4. Object Pooling Mandatory

All dynamic objects (bullets, particles, UI) spawned from pre-warmed pools.

**Benefit**: Eliminates GC spikes, predictable memory footprint.

### 5. Single Scene Architecture

One `MainScene.scene`, no scene changes. All UI managed programmatically.

**Benefit**: Faster transitions, simpler lifecycle.

---

## Integration Points

### Ad Network Integration

1. Ad network loads HTML template
2. Template embeds playable ad (HTML5 canvas via Cocos WebGL)
3. Network sends config params via `postMessage` → `BaseSdkAdapter.onParameterUpdated()`
4. Network listens for CTA click → `BaseSdkAdapter.redirectToStore()` → redirect

### Analytics Integration

Optional `bytebrew-web-sdk` for event tracking (install separately).

### Asset Pipeline

1. Design assets in Photoshop/Figma
2. Export to `game-assets/` (static) or `resources/` (runtime-loaded)
3. Reference in scene or via `AssetsManager.load()`
4. Post-build size analysis via `optimize-size` tool

---

## Common Tasks

### Add a New Parameter

1. Define in `PlayableConfig.ts`
2. Add `onUpdate` callback in `ParameterController.SetupOnUpdate()`
3. `ConfigWatcher` auto-generates schema
4. Dashboard ingests + sends values

### Add Audio

1. Place file in `assets/resources/audio/`
2. Add key to `constant.ts` → `AUDIO_NAME`
3. Play via `AudioService.instance.playMusic()` or `playSfx()`

### Create a Signal

1. Define class in `signals/` directory
2. Subscribe via `SignalBus.instance.subscribe(MySignal, handler)`
3. Fire via `SignalBus.instance.fire(new MySignal(data))`

### Optimize Bundle Size

1. Run post-build analyzer: `cd tools/optimize-size && npm start`
2. Identify large prefabs/audio/textures
3. Compress images (WebP), audio (MP3)
4. Move large assets to `resources/` (async load, not in bundle by default)

---

## Version & Status

**Last Updated**: 2026-03-15

**Cocos Creator Version**: 3.8.7

**TypeScript Target**: ES2017

**Git Submodules**: 5 (all on appropriate branches, recently updated)

**Production Ready**: Yes (used for multiple live playables)

---

## Further Reading

- [system-design.md](./system-design.md) — Architecture deep dive
- [project-overview-pdr.md](./project-overview-pdr.md) — Requirements & PDR
- [code-standards.md](./code-standards.md) — Coding standards, patterns, anti-patterns
- [CLAUDE.md](../CLAUDE.md) — Development workflow, skills, agents
- [PLAGameFoundation README](../CocosPlayableAdsTemplate/assets/PLAGameFoundation/README.md) — Framework overview
