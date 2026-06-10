# PlayableAdsTemplate — System Architecture

A Cocos Creator 3.8.7 template for building playable ads (HTML5 interactive ads) with a parameter-driven architecture, multi-network SDK support, and production-ready game framework.

## System Overview

The template separates concerns into **4 layers**:

```
┌──────────────────────────────────────────────────┐
│           Ad Network (postMessage API)            │
└────────────────────┬─────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────┐
│    SDK Abstraction (TheOne, Voodoo, ...)         │
│    PlayableParameterTool · BaseSdkAdapter        │
└────────────────────┬─────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────┐
│    Game Framework (PLAGameFoundation)            │
│    SignalBus · AudioService · InputService · UI │
└────────────────────┬─────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────┐
│    Game-Specific Logic (Game Views & Gameplay)   │
│    GameView · ParameterController · GameFlow     │
└──────────────────────────────────────────────────┘
```

---

## Key Architecture Components

### 1. Parameter System (Core Innovation)

**Single Source of Truth**: All dashboard-configurable values originate from `PlayableConfig.ts` TypeScript file.

**Flow**:
1. Developer defines parameter in `PlayableConfig.ts` using composite types:
   - **Base types**: `NumberParameter`, `RangeParameter`, `ColorParameter`, `BooleanParameter`, `SelectParameter`
   - **Node composites**: `NodeParameter`, `UINodeParameter`, `SpriteParameter`, `ButtonParameter`, `LabelParameter`, `CameraParameter`, `RedirectParameter`
   - **PLA composites**: `ProgressBarParameter`, `LoadingScreenParameter`, `EndCardParameter`, `RichTextParameter`, `TutorialHandParameter`, `AnimationPresetParameter`
   - Parameters grouped into categories (Loading, EndCardWin, EndCardLose, TutText, HandTut, etc.)

2. `ConfigWatcher` (editor-only) watches file changes → auto-generates `ParameterToolBuild/playable-config.json`

3. Build published → Ad dashboard ingests JSON → SDK sends parameter values back via `postMessage`

4. At runtime: `BaseSdkAdapter.onParameterUpdated()` → `PlayableParameterUpdates.updateParameter()` → `ParameterBinder` applies values via helper functions

5. `ParametersReadySignal` fires after all params initialize → `LoadingView` waits for this

**Code Pattern** (auto-wiring via `ParameterBinder`):
```typescript
// Wire grouped composite parameters using fluent API
const binder = new ParameterBinder();
binder
    .bind(PlayableConfig.Loading, LoadingScreenParameter, (param, view) => {
        ParameterApply.applyLoadingScreen(view, param);
    })
    .bind(PlayableConfig.EndCardWin, EndCardParameter, (param, view) => {
        ParameterApply.applyEndCard(view, param);
    });
```

### 2. SDK Abstraction

**Pattern**: `SdkFactory` + `BaseSdkAdapter` polymorphism

**Current SDKs**:
- `SdkType.THE_ONE` — TheOne Studio platform (default)
- `SdkType.VOODOO` — Voodoo ad network

**Selection**: Edit `CURRENT_SDK` constant in `PlayableConfig.ts`

**Flow**:
```typescript
const adapter = SdkFactory.createAdapter(CURRENT_SDK);
// All SDK calls → adapter.method()
adapter.onParameterUpdated(payload);  // Called by ad network
adapter.redirectToStore(url, platform); // Called on CTA click
```

All adapters extend `BaseSdkAdapter` with same interface—**zero SDK-specific branching in game code**.

### 3. Game Flow (UI Lifecycle)

`GameView` singleton manages: **Loading → FTUE → Gameplay → Win/Lose → CTA**

| State | Component | Behavior |
|-------|-----------|----------|
| LOADING | `LoadingView` | Progress bar (via `LoadingScreenParameter.progressBar`), waits for `AllAsyncParametersReadySignal` |
| FTUE | Tutorial screen | Optional first-time user experience |
| GAMEPLAY | Game-specific | Active gameplay loop |
| WIN | `WinView` | Extends `EndCardView`, plays win audio |
| LOSE | `LoseView` | Extends `EndCardView`, plays lose audio |

**ProgressBarParameter Structure**:
```typescript
ProgressBarParameter {
  fillColor?: ColorParameter        // Progress fill color
  backgroundColor?: ColorParameter  // Background color
  borderColor?: ColorParameter      // Border color
  borderWidth?: RangeParameter      // Border thickness (0-10px)
  cornerRadius?: RangeParameter     // Rounded corners (0-50px)
}
```

**LoadingScreenParameter Structure** (uses nested ProgressBarParameter):
```typescript
LoadingScreenParameter {
  backgroundColor?: ColorParameter
  icon?: SpriteParameter
  gameName?: LabelParameter
  progressBar?: ProgressBarParameter  // New: grouped progress bar config
  // Legacy fallback (backward compat): progressBarColor, progressBarBgColor
}
```

**Transition**: Each state calls `GameView.startGame()` → `GameView.onWin()` / `GameView.onLose()` → CTA visible.

### 4. Framework Services (PLAGameFoundation)

| Service | Purpose |
|---------|---------|
| **SignalBus** | Type-safe pub/sub for all cross-module communication. Signals = plain TS classes. Supports `waitFor()` async. |
| **AudioService** | Music + SFX with object pooling, debouncing, volume control. |
| **InputService** | Gesture detection (tap, swipe, drag). Fires `TapSignal`, `SwipeSignal`, `FirstInteractionSignal` (for audio unlock). |
| **GameLifecycleManager** | Custom per-frame updates via `@RegisterLifecycle()` decorator + `ITickable`/`ILateTickable`/`IFixedTickable`. |
| **ObjectPoolManager** | Spawn/Recycle pattern for prefabs. Pre-warm pools during loading. |
| **AsyncTask** | Delay, WaitUntil, WhenAll, Retry with cancellation tokens. |
| **StateManager** | Generic FSM with `@RegisterState` decorator + `BaseState`. |
| **UIManager** | Screen/Popup lifecycle with params. |
| **AssetsManager** | Cached resource loading (prefabs, sprites, audio). |
| **FlyingAnimationController** | Flying/collecting effects (coins → UI element). |
| **ToastController** | Toast notifications with pooling. |

---

## Data Flow

### Startup (Boot → Gameplay Ready)

```
GameView.onLoad()
  ├─ isLoading=true? → LoadingView.show()
  │    └─ Waits for AllAsyncParametersReadySignal
  ├─ ParameterController.setupOnUpdate()
  │    └─ Wires each parameter's onUpdate callbacks
  ├─ PlayableHelper: onLoad (first touch → play BGM)
  ├─ GameView.startGame()
  │    └─ Transitions from LOADING → FTUE or GAMEPLAY
  └─ Gameplay module (game-specific) initializes
```

**Key Signals**:
- `ParametersReadySignal` — All sync params loaded
- `AllAsyncParametersReadySignal` — All async params (audio, textures) ready
- `FirstInteractionSignal` — First touch detected (audio unlock on iOS)

### Per-Frame (Gameplay Loop)

```
InputService.onTouchEnd()
  └─ Fires TapSignal

[GameplayController or Entity] subscribes:
  ├─ Processes input
  ├─ Updates state
  └─ Fires domain signal (e.g., ProjectileFiredSignal)

[Other modules] subscribed:
  ├─ GameplayController: Updates game state
  ├─ VFXController: Plays animation/particle
  └─ AudioService: Plays SFX
```

### Win/Lose (End Game)

```
Gameplay module detects win/lose condition
  └─ Fires WinSignal / LoseSignal

GameplayController subscribes:
  └─ Calls GameView.onWin() / GameView.onLose()

GameView transition:
  ├─ Shows WinView / LoseView (extends EndCardView)
  ├─ Plays win/lose audio
  ├─ Shows CTA button
  └─ OnCTAClick: CTAService.handleCTAClick()
     ├─ Detects platform (iOS/Android) via DetectPlatform
     └─ Redirects to STORE_LINK.ANDROID_LINK or IOS_LINK
```

---

## Module Boundaries (Critical Rules)

### Anti-Patterns to Avoid

| Pattern | Issue | Fix |
|---------|-------|-----|
| Module A imports Module B | Tight coupling | Fire signal from A, subscribe in B |
| Game logic in VFXController | Violates SRP | VFX only reacts to signals |
| Direct `cc.find()` across modules | Hidden dependency | Pass references or use signals |
| Instantiate with `new Node()` | Bypasses pooling | Use `ObjectPoolManager.spawn()` |
| Entity calls CTAService | Bypasses orchestrator | Fire signal, let GameplayController handle |
| SDK-specific conditionals | Violates OCP | Use `BaseSdkAdapter` polymorphism |

### Cross-Module Communication: Always SignalBus

```typescript
// NEVER do this:
this.elephantController.onTap();  // ❌ Direct call

// DO this:
SignalBus.instance.fire(new ElephantTappedSignal(elephant));
// Other modules subscribe independently
```

---

## Project Structure

```
CocosPlayableAdsTemplate/
├── assets/
│   ├── PLAGameFoundation/           # Shared framework (all playables use)
│   │   ├── signalBus/
│   │   ├── async/
│   │   ├── objectPool/
│   │   ├── gameLifecycle/
│   │   ├── inputService/
│   │   ├── gameControl/
│   │   │   ├── AudioSystem/
│   │   │   ├── handler/             # Game end, platform detection
│   │   │   └── utilities/
│   │   ├── animations/              # Flying effects, text effects
│   │   ├── assetsManager/
│   │   ├── ui/                      # UI manager, toast controller
│   │   └── utils/                   # Math, vectors, arrays, time
│   │
│   ├── PlayableParamterTool/        # Parameter system & SDK abstraction
│   │   ├── parameter/
│   │   │   ├── BaseParameter.ts     # Base parameter types
│   │   │   ├── NodeComposites.ts    # Composite node parameters (moved from scripts/)
│   │   │   ├── NodeCompositeConfigs.ts
│   │   │   ├── PLAComposites.ts     # PLA-specific composites
│   │   │   ├── ParameterApply.ts    # Helper functions for applying parameters
│   │   │   ├── ParameterBinder.ts   # Fluent API for wiring parameters
│   │   │   ├── AnimationPresetParameter.ts  # New: animation presets
│   │   │   ├── TutorialHandParameter.ts     # New: tutorial hand animations
│   │   │   ├── RichTextParameter.ts         # New: rich text with formatting
│   │   │   └── EndCardParameter.ts          # New: grouped end card parameters
│   │   ├── sdk/
│   │   ├── PlayableConfig.json      # Auto-generated by ConfigWatcher
│   │   └── README.md
│   │
│   ├── scripts/                     # Game-specific code
│   │   ├── parameter/
│   │   │   ├── config/
│   │   │   │   ├── PlayableConfig.ts       # Define all dashboard params
│   │   │   │   └── ParameterBinder.ts      # Auto-wire parameter updates (fluent API)
│   │   │   ├── ParameterController.ts     # Parameter lifecycle management
│   │   │   ├── ParameterManager.ts
│   │   │   └── ParameterRegister.ts
│   │   ├── UI/
│   │   │   ├── GameView.ts          # Main game state machine
│   │   │   ├── LoadingView.ts       # Loading screen
│   │   │   ├── WinView.ts / LoseView.ts
│   │   │   ├── EndCardView.ts       # Base class for win/lose
│   │   │   ├── HighlightOverlay.ts
│   │   │   ├── GamViewComponents/   # Progress bars, timers
│   │   │   └── UIScreenResolution.ts
│   │   ├── services/
│   │   │   └── cta/
│   │   │       └── CTAService.ts    # Handle CTA clicks, redirect
│   │   ├── constant/
│   │   │   └── constant.ts          # STORE_LINK, AUDIO_NAME, EFFECT_NAME
│   │   ├── PlayableHelper.ts        # First touch → play BGM
│   │   └── [GameplayModule]/        # Game-specific logic (varies per playable)
│   │
│   ├── game-assets/
│   │   ├── images/                  # Static sprites
│   │   ├── effects/                 # Cocos effects
│   │   ├── materials/               # Materials
│   │   ├── prefabs/                 # Prefabs
│   │   ├── animations/              # Skeletal animations
│   │   └── vfx/                     # Particle effects
│   │
│   ├── resources/                   # Runtime-loaded assets
│   │   ├── audio/                   # Background music & SFX (referenced by name)
│   │   └── prefabs/                 # Dynamically spawned prefabs
│   │
│   └── scene/
│       └── MainScene.scene          # Single scene (design: 1080x1920)
│
├── tools/
│   └── optimize-size/               # Post-build analyzer (Express on :3456)
│
└── ConfigPath/                      # Jenkins build templates
```

---

## Constants & Configuration

Edit `assets/scripts/constant/constant.ts` to configure store links and game constants:

```typescript
static STORE_LINK = {
    ANDROID_LINK: 'https://play.google.com/store/apps/details?id=[APP_ID]',
    IOS_LINK: 'https://apps.apple.com/app/[APP_ID]',
}

static AUDIO_NAME = {
    BGM_MAIN: 'bgm_main',
    SFX_CLICK: 'sfx_click',
    // Add more audio keys...
}

static EFFECT_NAME = {
    PARTICLE_HIT: 'hit_particle',
    // Add effect keys...
}
```

---

## Key Cocos Patterns

### Import Paths

**Cross-submodule** (use `db://` protocol):
```typescript
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
import { AudioService } from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService";
import { PlayableConfig } from "db://assets/scripts/parameter/config/PlayableConfig";
```

**Same package** (relative paths):
```typescript
import { GameView } from "./GameView";
import { CTAService } from "../services/cta/CTAService";
```

### Asset Loading

**Runtime-loaded** (placed in `resources/`):
```typescript
const audio = await resources.load('audio/bgm_main', AudioClip);
const prefab = await resources.load('prefabs/Bullet', Prefab);
```

**Static** (referenced in scene/inspector):
- Sprites, materials, effects in `game-assets/`
- Direct scene references via properties

---

## Development Workflow

### Adding a New Parameter

1. Define in `PlayableConfig.ts` using base or composite types
2. Add to appropriate category in `Categories` const
3. Wire via `ParameterBinder` in `ParameterController` using `ParameterApply` helpers (or custom `onUpdate` if needed)
4. `ConfigWatcher` auto-regenerates `playable-config.json` on save

### Adding Audio

1. Place file in `assets/resources/audio/`
2. Add name to `constant.ts` → `AUDIO_NAME`
3. Play via `AudioService.instance.playMusic(name)` or `playSfx(name)`
4. Wait for `FirstInteractionSignal` on mobile (audio unlock)

### Creating Game Signals

```typescript
// Define in signals/ directory
export class MyGameSignal {
    constructor(public value: SomeType) {}
}

// Subscribe
SignalBus.instance.subscribe(MyGameSignal, (signal) => {
    // Handle event
});

// Fire
SignalBus.instance.fire(new MyGameSignal(data));
```

---

## Build & Deployment

**No CLI build commands.** All building happens in Cocos Creator 3.8.7 Editor GUI.

```bash
# Setup (Windows, run as admin)
SetupProject.bat

# Size analysis (after building)
cd CocosPlayableAdsTemplate/tools/optimize-size && npm start
# Open http://localhost:3456
```

**Jenkins CI** uses templates in `ConfigPath/` with placeholder tokens.

---

## Best Practices Summary

1. **One Responsibility Per Module**: `VFXController` handles visuals only, `GameplayController` handles flow
2. **Always Use SignalBus**: Never import modules directly; communicate via signals
3. **Extend, Don't Branch**: Use polymorphism (e.g., `BaseSdkAdapter`) instead of SDK-specific conditionals
4. **Pool Everything**: Use `ObjectPoolManager` for frequent spawn/destroy (bullets, particles, UI)
5. **Pre-warm Pools**: Load pools during `LoadingView` phase
6. **Unsubscribe Properly**: Always unsubscribe from signals in `onDestroy()` to prevent memory leaks
7. **Keep It Small**: Keep individual code files under 200 lines; split large features into focused modules
8. **Test Imports**: Use `db://` for cross-submodule imports, relative for same-package

---

## Further Reading

- [CLAUDE.md](../CLAUDE.md) — AI development guidance, patterns, skills
- [system-design-template.md](./system-design-template.md) — Architecture template for game-specific docs
- [system-design-example.md](./system-design-example.md) — Full example (HexaPixel Smash)
- [PLAGameFoundation README](../CocosPlayableAdsTemplate/assets/PLAGameFoundation/README.md) — Framework overview
- PlayableParamterTool README — Parameter system details
