# PlayableAdsTemplate — Code Standards & Structure

## Codebase Structure

```
CocosPlayableAdsTemplate/
├── assets/
│   ├── PLAGameFoundation/           ← Framework (shared across all playables)
│   │   ├── signalBus/               ← SignalBus singleton
│   │   ├── async/                   ← AsyncTask utilities (Delay, WaitUntil, WhenAll, Retry)
│   │   ├── objectPool/              ← ObjectPoolManager (Spawn/Recycle pattern)
│   │   ├── gameLifecycle/           ← GameLifecycleManager + @RegisterLifecycle decorator
│   │   ├── inputService/            ← InputService (tap, swipe, drag signals)
│   │   ├── gameControl/
│   │   │   ├── AudioSystem/         ← AudioService (music, SFX, pooling, volume)
│   │   │   ├── handler/             ← GameEndHandler, DetectPlatform, SDK utilities
│   │   │   ├── Camera/              ← CameraController
│   │   │   └── utilities/
│   │   ├── animations/              ← FlyingAnimation, TextEffectManager
│   │   ├── assetsManager/           ← AssetsManager (load, cache, preload)
│   │   ├── ui/                      ← UIManager, BaseScreen, BasePopup, ToastController
│   │   ├── utils/                   ← MathUtils, VecUtils, ArrayUtils, TimeUtils
│   │   ├── StateMachine/            ← StateManager, @RegisterState, BaseState
│   │   └── README.md                ← Framework overview
│   │
│   ├── PlayableParamterTool/        ← Parameter system & SDK abstraction (SHARED)
│   │   ├── parameter/
│   │   │   ├── BaseParameter.ts     ← NumberParameter, RangeParameter, ColorParameter, SelectParameter, etc.
│   │   │   ├── NodeComposites.ts    ← Node parameters (NodeParameter, SpriteParameter, ButtonParameter, etc.)
│   │   │   ├── NodeCompositeConfigs.ts
│   │   │   ├── PLAComposites.ts     ← PLA composites (LoadingScreenParameter, EndCardParameter, etc.)
│   │   │   ├── PLACompositeConfigs.ts ← Configuration for PLA composites
│   │   │   ├── ParameterApply.ts    ← Helper functions (applyLoadingScreen, applyEndCard, etc.)
│   │   │   ├── ParameterBinder.ts   ← Fluent API for auto-wiring grouped parameters
│   │   │   ├── ParameterValidation.ts ← Debug-only validation (CC_DEBUG-gated)
│   │   │   ├── AnimationPresetParameter.ts  ← Animation preset selection (20+ presets)
│   │   │   ├── TutorialHandParameter.ts     ← Tutorial hand parameters (extends SpriteParameter)
│   │   │   ├── RichTextParameter.ts         ← Rich text (extends LabelParameter)
│   │   │   ├── ProgressBarParameter.ts      ← Progress bar styling (fillColor, backgroundColor, border, radius)
│   │   │   ├── LoadingScreenParameter.ts    ← Loading screen (nested ProgressBarParameter, backward compat)
│   │   │   ├── EndCardParameter.ts          ← End card (grouped parameters)
│   │   │   └── ... (other parameter types)
│   │   ├── sdk/
│   │   │   ├── BaseSdkAdapter.ts    ← Base class (all SDKs extend)
│   │   │   ├── TheOneSdkAdapter.ts
│   │   │   ├── VoodooSdkAdapter.ts
│   │   │   └── SdkFactory.ts
│   │   ├── ConfigWatcher.ts         ← Editor-only, auto-generates playable-config.json
│   │   ├── PlayableParameterUpdates.ts ← Runtime parameter updates
│   │   ├── GameConfig.ts            ← Shared config (SdkType enum, etc.)
│   │   └── README.md
│   │
│   ├── scripts/                     ← Game-specific code (varies per playable)
│   │   ├── parameter/
│   │   │   ├── config/
│   │   │   │   └── PlayableConfig.ts       ← MAIN: Define all dashboard params (grouped composites)
│   │   │   ├── ParameterController.ts     ← Manage param lifecycle and wiring
│   │   │   ├── ParameterManager.ts        ← Additional lifecycle management
│   │   │   └── ParameterRegister.ts       ← Auto-discovery (decorators)
│   │   │
│   │   ├── UI/
│   │   │   ├── GameView.ts          ← Main: LOADING → FTUE → GAMEPLAY → WIN/LOSE → CTA
│   │   │   ├── LoadingView.ts       ← Progress bar, waits for AllAsyncParametersReadySignal
│   │   │   ├── EndCardView.ts       ← Base class for win/lose screens
│   │   │   ├── WinView.ts           ← Win screen (extends EndCardView)
│   │   │   ├── LoseView.ts          ← Lose screen (extends EndCardView)
│   │   │   ├── HighlightOverlay.ts  ← Tutorial overlay (points to UI elements)
│   │   │   ├── GamViewComponents/
│   │   │   │   ├── ProgressBarComponent.ts ← Progress indicator
│   │   │   │   └── TimerComponent.ts       ← Timer display
│   │   │   └── UIScreenResolution.ts ← Handle multi-resolution (1080x1920 base)
│   │   │
│   │   ├── services/
│   │   │   └── cta/
│   │   │       └── CTAService.ts    ← Handle CTA clicks, route to store link
│   │   │
│   │   ├── constant/
│   │   │   └── constant.ts          ← STORE_LINK, AUDIO_NAME, EFFECT_NAME, game constants
│   │   │
│   │   ├── PlayableHelper.ts        ← First touch → play BGM, redirect-after-N-clicks
│   │   │
│   │   └── [GameplayModule]/        ← Game-specific (varies per playable)
│   │       ├── GameplayController.ts  ← Orchestrator (owns all module refs)
│   │       ├── [Controller].ts        ← Domain logic (e.g., ElephantController)
│   │       ├── [Entity].ts            ← Game objects (e.g., PixelBlock)
│   │       └── vfx/
│   │           └── VFXController.ts   ← Visual feedback ONLY (no game logic)
│   │
│   ├── game-assets/                 ← Static scene references (NOT runtime-loaded)
│   │   ├── images/                  ← Sprites for scene
│   │   ├── effects/                 ← Cocos effects (.effect files)
│   │   ├── materials/               ← Materials (.mtl files)
│   │   ├── prefabs/                 ← Static prefabs (large ones)
│   │   ├── animations/              ← Skeletal/clip animations
│   │   └── vfx/                     ← Particle effects
│   │
│   ├── resources/                   ← Runtime-loaded assets (NOT in scene file)
│   │   ├── audio/                   ← Music & SFX (referenced by key in constant.ts)
│   │   │   ├── bgm_main.mp3
│   │   │   ├── sfx_click.mp3
│   │   │   └── ...
│   │   └── prefabs/                 ← Spawned dynamically (bullets, particles, UI popups)
│   │       ├── AudioEmitter.prefab
│   │       └── ...
│   │
│   └── scene/
│       └── MainScene.scene          ← Single scene (design: 1080x1920, fitHeight mode)
│
├── package.json
├── tsconfig.json
├── README.md
└── docs/
    ├── system-design.md             ← Architecture overview (this repo)
    ├── project-overview-pdr.md      ← Requirements & PDR
    ├── code-standards.md            ← This file
    ├── system-design-template.md    ← Template for game-specific docs
    └── system-design-example.md     ← Full example (HexaPixel Smash)
```

---

## Code Style & Conventions

### TypeScript Configuration

**Target**: ES2017 (no async/await transformation)

**Strict Mode**: `false` (allowed by Cocos ecosystem, but type annotations required)

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "strict": false,
    "module": "commonjs",
    "esModuleInterop": true,
    "declaration": true
  }
}
```

### Naming Conventions

| Category | Style | Example |
|----------|-------|---------|
| File names (TS/JS) | PascalCase | `GameView.ts`, `AudioService.ts` |
| File names (config/utility) | kebab-case | `playable-config.ts`, `parameter-utils.ts` |
| Class names | PascalCase | `GameView`, `SignalBus`, `AudioService` |
| Interface names | PascalCase + `I` prefix | `ITickable`, `IInitializable` |
| Method names | camelCase | `onLoad()`, `playSound()`, `updateParameter()` |
| Property names | camelCase | `currentHealth`, `isAlive`, `nodeRef` |
| Signal classes | PascalCase + `Signal` suffix | `PlayerHealthChangedSignal`, `GameOverSignal` |
| Constants | SCREAMING_SNAKE_CASE | `STORE_LINK`, `AUDIO_NAME`, `MAX_POOL_SIZE` |
| Private properties | camelCase with `_` prefix | `_instance`, `_currentState` |
| Decorator names | camelCase | `@ccclass`, `@property`, `@RegisterLifecycle()` |

### File Size Limits

- **Target**: Max 200 lines per file (hard limit 300 lines)
- **Strategy**: Split large files into focused modules
  - Game logic + state → separate module
  - Visual effects → separate component
  - UI rendering → separate view class
  - Data/constants → separate config file
- **Rationale**: Easier to reason about, test, and maintain; better for diff review

### Import Organization

```typescript
// 1. Cocos imports
import { _decorator, Component, Node, director } from 'cc';

// 2. Framework imports (db:// protocol)
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
import { AudioService } from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService";

// 3. PlayableParamterTool imports
import { PlayableConfig } from "db://assets/scripts/parameter/config/PlayableConfig";
import { BaseSdkAdapter } from "db://assets/PlayableParamterTool/sdk/BaseSdkAdapter";

// 4. Game-specific imports (relative paths)
import { GameView } from "./GameView";
import { CTAService } from "../services/cta/CTAService";

// 5. Constant imports
import { constant } from "../constant/constant";
```

### Spacing & Formatting

```typescript
// Classes: one blank line between methods
class MyComponent extends Component {
    private value: number = 0;

    onLoad() {
        // Implementation
    }

    private updateValue(delta: number) {
        // Implementation
    }
}

// Methods: groups of related lines, blank line between groups
function complexFunction() {
    // Parse input
    const parsed = parseInput();

    // Process
    const result = process(parsed);

    // Return
    return result;
}

// Control flow: one blank line before complex conditions
if (shouldDoSomething()) {
    doIt();
}

// Signal subscriptions: group by signal type
SignalBus.instance.subscribe(SignalA, this.onSignalA);
SignalBus.instance.subscribe(SignalB, this.onSignalB);
```

---

## Module Architecture Rules

### SOLID Principles (Mandatory)

| Principle | Application |
|-----------|-------------|
| **S: Single Responsibility** | `VFXController` handles visuals only; `GameplayController` handles game state |
| **O: Open/Closed** | Extend via new signal handlers, not by modifying existing modules |
| **L: Liskov Substitution** | All `EndCardView` subclasses interchangeable; all `BaseSdkAdapter` implementations work identically |
| **I: Interface Segregation** | `ITickable`, `ILateTickable`, `IFixedTickable` for specific needs (not one `IUpdatable` with unused methods) |
| **D: Dependency Inversion** | Depend on `SignalBus` abstractions, not direct module references |

### Module Communication Contract

**Rule**: All cross-module communication ONLY via `SignalBus`.

```typescript
// ❌ NEVER do this (violates DIP)
import { ElephantController } from "./elephant/ElephantController";
this.elephantController.onTap();

// ✅ DO this (use SignalBus)
SignalBus.instance.fire(new ElephantTappedSignal(elephant));
// Other modules subscribe independently
```

**Why**:
- Eliminates circular dependencies
- Enables parallel development (teams work on different modules)
- Easier to test (mock signals instead of entire objects)
- Clear event documentation

### Class Roles

| Role | Responsibilities | Example |
|------|------------------|---------|
| **[Domain]Controller** | Owns domain state, fires signals on changes | `ElephantController`: manages elephants, fires `ElephantTappedSignal` |
| **[Entity]** | Owns object state, responds to input, fires domain signals | `PixelBlock`: owns color/hitCount, fires `PixelBlockHitSignal` |
| **VFXController** | Reacts to signals, plays visual effects ONLY (zero game logic) | Subscribes to `PixelBlockHitSignal` → plays flash animation |
| **GameplayController** | Orchestrator, owns all module refs, bridges game state to `GameView`/`CTAService` | — |
| **GameView** | State machine for ad lifecycle (Loading → Gameplay → End → CTA) | — |

### Anti-Patterns (Never Do)

| Anti-Pattern | Why | Fix |
|--------------|-----|-----|
| Module A imports Module B directly | Creates tight coupling, circular deps | Fire signal from A, subscribe in B |
| Game logic in VFXController | Violates SRP | VFX only reacts to signals |
| Conditionals for different SDKs | Violates OCP | Use `BaseSdkAdapter` polymorphism |
| Instantiate with `new Node()` during gameplay | Causes GC spikes | Use `ObjectPoolManager.spawn()` |
| Entity calls `CTAService` directly | Bypasses orchestrator | Fire signal, let `GameplayController` handle |
| Global state outside of `GameView` | Hard to debug, test | Centralize game state in `GameplayController` |
| Untyped signals (plain objects) | No IDE autocomplete, hard to debug | Use plain TS classes: `class MySignal { constructor(public data: Type) {} }` |

---

## Parameter System Standards

### Defining Parameters

**File**: `assets/scripts/parameter/config/PlayableConfig.ts`

**Pattern** (with grouped composite parameters):
```typescript
import { ObjectParameter, RangeParameter, ColorParameter } from "db://assets/PlayableParamterTool/parameter/BaseParameter";
import { LoadingScreenParameter, EndCardParameter, TutorialHandParameter } from "db://assets/PlayableParamterTool/parameter/PLAComposites";

const Categories = {
    Default: "Default",
    Audio: "Audio",
    GameplayUI: "GameplayUI",
    CTA: "CTA",
    Loading: "Loading",
    EndCardWin: "EndCard Win",
    EndCardLose: "EndCard Lose",
    TutText: "TutText",
    HandTut: "HandTut",
};

export const PlayableConfig = {
    // Base parameters
    MusicVolume: new RangeParameter("Music Volume", 0.5, { min: 0, max: 1, step: 0.1 }, Categories.Audio),

    // Grouped composite parameters
    Loading: new ObjectParameter<LoadingScreenParameter>(
        "Loading Screen",
        new LoadingScreenParameter({
            fillBarBg: { /* properties */ },
            // ... other grouped properties
        }),
        Categories.Loading
    ),

    // End card composites
    EndCardWin: new ObjectParameter<EndCardParameter>(
        "Win EndCard",
        new EndCardParameter({
            backgroundSprite: { /* properties */ },
            titleLabel: { /* properties */ },
            subtitleLabel: { /* properties */ },
        }),
        Categories.EndCardWin
    ),

    // Tutorial hand animation
    HandTut: new ObjectParameter<TutorialHandParameter>(
        "Hand Tutorial",
        new TutorialHandParameter({
            animationPreset: "tap_pulse",
            position: { x: 0, y: 0, z: 0 },
        }),
        Categories.HandTut
    ),
};
```

### Wiring Parameters to Scene

**File**: `assets/scripts/parameter/ParameterController.ts`

**Pattern** (using `ParameterBinder` and `ParameterApply`):
```typescript
import { ParameterBinder } from "db://assets/PlayableParamterTool/parameter/ParameterBinder";
import { ParameterApply } from "db://assets/PlayableParamterTool/parameter/ParameterApply";
import { validateConfig } from "db://assets/PlayableParamterTool/parameter/ParameterValidation";

export class ParameterController extends Component {
    private loadingView: LoadingView;
    private endCardWinView: WinView;
    private endCardLoseView: LoseView;
    private handTutView: TutorialHandView;

    onLoad() {
        this.SetupOnUpdate();
    }

    private SetupOnUpdate() {
        const binder = new ParameterBinder();

        // Bind grouped composites using fluent API
        binder
            .bind(PlayableConfig.Loading, LoadingScreenParameter, (param) => {
                ParameterApply.applyLoadingScreen(this.loadingView, param);
            })
            .bind(PlayableConfig.EndCardWin, EndCardParameter, (param) => {
                ParameterApply.applyEndCard(this.endCardWinView, param);
            })
            .bind(PlayableConfig.EndCardLose, EndCardParameter, (param) => {
                ParameterApply.applyEndCard(this.endCardLoseView, param);
            })
            .bind(PlayableConfig.HandTut, TutorialHandParameter, (param) => {
                ParameterApply.applyTutorialHand(this.handTutView, param);
            });

        // Wire individual parameters if needed
        PlayableConfig.MusicVolume.onUpdate = (value: number) => {
            AudioService.instance.setMusicVolume(value);
        };
    }
}
```

**Available ParameterApply Helpers**:
- `applyLoadingScreen(view, param)` - Applies LoadingScreenParameter to LoadingView
- `applyEndCard(view, param)` - Applies EndCardParameter to WinView/LoseView
- `applyTutorialHand(view, param)` - Applies TutorialHandParameter to tutorial hand view
- `applyNodeParams(node, param)` - Applies NodeParameter (position, rotation, scale)
- `applySpriteParams(sprite, param)` - Applies SpriteParameter (sprite frame, color)
- `applyLabelParams(label, param)` - Applies LabelParameter (text, color, font)

### Parameter Categories

Use for dashboard organization:

```typescript
const Categories = {
    Default: "Default",              // Camera, game-wide settings
    Audio: "Audio",                  // Music, SFX volumes
    GamePlayUI: "GamePlayUI",        // In-game HUD, timers, progress bars
    CTA: "CTA",                      // Call-to-action button settings
    Logo: "Logo",                    // App logo sprite/position
    Tutorial: "Tutorial",            // FTUE settings, hint overlays
    Loading: "Loading",              // Loading screen, progress bar
    EndCardWin: "EndCard Win",       // Win screen customizations
    EndCardLose: "EndCard Lose",     // Lose screen customizations
};
```

### PLA Composite Parameters

**ProgressBarParameter** - Grouped styling for progress bars:
```typescript
export class ProgressBarParameter {
    fillColor?: ColorParameter;              // Fill color
    backgroundColor?: ColorParameter;        // Background color
    borderColor?: ColorParameter;            // Border color
    borderWidth?: RangeParameter;            // Border thickness (0-10px)
    cornerRadius?: RangeParameter;           // Rounded corners (0-50px)
}
```

**LoadingScreenParameter** - Grouped loading screen parameters:
```typescript
export class LoadingScreenParameter {
    backgroundColor?: ColorParameter;       // Screen background
    icon?: SpriteParameter;                  // Game icon/logo
    gameName?: LabelParameter;               // Game title text
    progressBar?: ProgressBarParameter;      // Nested progress bar config (NEW)
    // Legacy fields (backward compat): progressBarColor, progressBarBgColor
}
```
Backward compatibility note: If legacy `progressBarColor` or `progressBarBgColor` fields are present without `progressBar`, they are automatically converted to `ProgressBarParameter.fillColor` and `backgroundColor`.

**EndCardParameter** - Grouped end card parameters:
```typescript
export class EndCardParameter {
    background?: SpriteParameter;            // End card background
    title?: RichTextParameter;               // Win/Lose title
    subtitle?: RichTextParameter;            // Subtitle text
    ctaButton?: ButtonParameter;             // CTA button configuration
    entranceAnimation?: AnimationPresetParameter;  // End card entrance animation
}
```

**Parameter Validation** - Debug-only validation (CC_DEBUG-gated):
```typescript
import { validateConfig } from "db://assets/PlayableParamterTool/parameter/ParameterValidation";

// Call at end of SetUpOnUpdate() — function self-guards with CC_DEBUG internally
validateConfig(PlayableConfig);
```
Validates:
- RangeParameter values within min/max bounds
- SelectParameter values exist in options list
- ColorParameter values are valid hex colors (#RRGGBB or #RRGGBBAA)
- Recursively validates ObjectParameter.parameters
- Zero bundle cost in production builds

---

## Signal Definitions

### Creating Signals

**Pattern**: Plain TypeScript classes with constructor properties

```typescript
// File: signals/GameplaySignals.ts

export class ElephantTappedSignal {
    constructor(public elephant: ElephantController, public tapPosition: Vec3) {}
}

export class GameWonSignal {
    constructor(public score: number, public timeSeconds: number) {}
}

export class ParametersReadySignal {
    constructor() {} // No data needed
}
```

### Signal Naming Convention

- **Format**: `[Event]Signal` or `[Action]Signal`
- **Past tense for events**: `PlayerHealthChangedSignal`, `EnemyDefeatedSignal`
- **Noun for states**: `ParametersReadySignal`, `LevelCompleteSignal`

### Subscribing & Unsubscribing

**Always use arrow functions or pre-bound methods** for proper cleanup:

```typescript
@ccclass('MyComponent')
export class MyComponent extends Component {
    // Arrow function maintains 'this' context
    private onGameWon = (signal: GameWonSignal) => {
        console.log(`Won with score: ${signal.score}`);
    };

    onLoad() {
        SignalBus.instance.subscribe(GameWonSignal, this.onGameWon);
    }

    onDestroy() {
        SignalBus.instance.unsubscribe(GameWonSignal, this.onGameWon);
    }
}
```

---

## UI Standards

### View Hierarchy

```
MainScene
├── LoadingView (hidden by default)
│   ├── ProgressBar
│   └── FadeOverlay
├── GameplayContainer
│   ├── GameplayElements (sprites, buttons, etc.)
│   ├── UI Layer
│   │   ├── ProgressBar
│   │   └── Timer
│   └── Debug Layer (development only)
├── EndCardView (win/lose, hidden by default)
│   ├── ResultImage
│   ├── ResultText
│   ├── CTAButton
│   └── Effects
└── HighlightOverlay (tutorial, hidden by default)
    ├── HighlightBox
    └── HighlightText
```

### UI Component Pattern

```typescript
@ccclass('MyUIComponent')
export class MyUIComponent extends Component {
    @property(Node)
    contentNode: Node = null;

    @property(Label)
    titleLabel: Label = null;

    private onParameterUpdated = (value: SomeParameter) => {
        this.updateUI(value);
    };

    onLoad() {
        // Subscribe to signals for reactive updates
        SignalBus.instance.subscribe(SomeSignal, this.onParameterUpdated);
    }

    private updateUI(param: SomeParameter) {
        // Apply parameter to UI
        ParameterUtils.applyLabelParams(this.titleLabel, param);
    }

    onDestroy() {
        SignalBus.instance.unsubscribe(SomeSignal, this.onParameterUpdated);
    }
}
```

---

## Audio Standards

### Audio File Organization

**File**: `assets/resources/audio/`

```
audio/
├── bgm_main.mp3              ← Background music (loops)
├── bgm_win.mp3               ← Win theme
├── bgm_lose.mp3              ← Lose theme
├── sfx_click.mp3             ← UI click
├── sfx_success.mp3           ← Success notification
├── sfx_error.mp3             ← Error/failure
└── ... (more audio files)
```

### Audio Naming Convention

- **Music**: `bgm_[name]` (background music)
- **SFX**: `sfx_[name]` (sound effect)
- **Voices**: `vo_[character_name]_[line]`

### Audio Constants

**File**: `assets/scripts/constant/constant.ts`

```typescript
static AUDIO_NAME = {
    // Background music
    BGM_MAIN: 'bgm_main',
    BGM_WIN: 'bgm_win',
    BGM_LOSE: 'bgm_lose',

    // Sound effects
    SFX_CLICK: 'sfx_click',
    SFX_SUCCESS: 'sfx_success',
    SFX_ERROR: 'sfx_error',

    // Voice lines
    VO_TUTORIAL_START: 'vo_narrator_start',
};
```

### Audio Usage Pattern

```typescript
import { AudioService } from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService";
import { constant } from "../constant/constant";

// Play background music (loops)
await AudioService.instance.playMusic(constant.AUDIO_NAME.BGM_MAIN);

// Play sound effect (one-shot)
await AudioService.instance.playSfx(constant.AUDIO_NAME.SFX_CLICK);

// Play looping sound effect (returns ID for stopping later)
const loopId = await AudioService.instance.playSfx(constant.AUDIO_NAME.SFX_ENGINE, true);
AudioService.instance.stopSfx(loopId); // Stop later
```

---

## Object Pool Standards

### Pool Pre-Loading

**File**: During `LoadingView` phase

```typescript
import { ObjectPoolManager } from "db://assets/PLAGameFoundation/objectPool/ObjectPoolManager";

// Pre-warm pools during load
async function preloadPools() {
    // Pre-allocate 50 bullets
    ObjectPoolManager.instance.Load(bulletPrefab, 50);

    // Pre-allocate 20 particles
    ObjectPoolManager.instance.Load(particlePrefab, 20);

    // Pre-allocate 8 audio emitters
    ObjectPoolManager.instance.Load(audioEmitterPrefab, 8);
}
```

### Spawn/Recycle Pattern

```typescript
// Spawn object from pool
const bullet = ObjectPoolManager.instance.Spawn(bulletPrefab, position, rotation);

// Use object...

// Return to pool (reset state)
ObjectPoolManager.instance.Recycle(bullet);
```

---

## Constants Standards

**File**: `assets/scripts/constant/constant.ts`

```typescript
export class constant {
    // Store links for CTA redirect
    static STORE_LINK = {
        ANDROID_LINK: 'https://play.google.com/store/apps/details?id=[APP_ID]',
        IOS_LINK: 'https://apps.apple.com/app/[APP_ID]',
    };

    // Audio keys
    static AUDIO_NAME = {
        BGM_MAIN: 'bgm_main',
        SFX_CLICK: 'sfx_click',
    };

    // Effect names (particles, etc.)
    static EFFECT_NAME = {
        PARTICLE_HIT: 'hit_particle',
        PARTICLE_EXPLOSION: 'explosion_particle',
    };

    // Game-specific constants
    static GAME_CONFIG = {
        MAX_LEVEL: 10,
        DIFFICULTY_MULTIPLIER: 1.2,
        TIMEOUT_SECONDS: 60,
    };
}
```

---

## TypeScript Best Practices

### Type Annotations

**Always annotate** public methods and properties:

```typescript
// ✅ Good
export class GameController extends Component {
    private score: number = 0;
    private players: Player[] = [];

    public addScore(points: number): void {
        this.score += points;
    }

    private getWinner(): Player | null {
        return this.players.length > 0 ? this.players[0] : null;
    }
}

// ❌ Avoid (no type annotations)
export class GameController extends Component {
    private score = 0;           // Type inferred
    private players = [];         // Type is 'never[]', problematic

    public addScore(points) {    // Parameter type missing
        this.score += points;
    }
}
```

### Avoid `any` and `unknown`

Use specific types or generics:

```typescript
// ❌ Avoid
function process(data: any) {}

// ✅ Do
function process<T>(data: T): void {}
function processGameData(data: GameState): void {}
```

### Type Guards

```typescript
// When signal payload might be mixed
function handleSignal(signal: Signal): void {
    if (signal instanceof PlayerHealthChangedSignal) {
        console.log(`Health: ${signal.currentHealth}`);
    } else if (signal instanceof GameOverSignal) {
        console.log(`Game over: ${signal.isWin ? 'Won' : 'Lost'}`);
    }
}
```

---

## Documentation Standards

### Class Documentation

```typescript
/**
 * GameView manages the playable ad lifecycle.
 *
 * States: LOADING → FTUE → GAMEPLAY → WIN/LOSE → CTA
 *
 * Responsibilities:
 * - Show/hide view components based on state
 * - Route win/lose events to EndCardView
 * - Manage CTA button visibility
 *
 * Signals fired:
 * - (none; receives signals from gameplay)
 *
 * Signals subscribed:
 * - WinSignal: Transitions to WIN state
 * - LoseSignal: Transitions to LOSE state
 */
@ccclass('GameView')
export class GameView extends Component {
    // Implementation
}
```

### Method Documentation

```typescript
/**
 * Wire parameter updates to scene nodes.
 * Called once at startup to register all onUpdate callbacks.
 *
 * Example:
 * - PlayableConfig.MainCamera.onUpdate updates camera position
 * - PlayableConfig.CTAButton.onUpdate updates button sprite/label
 */
private SetupOnUpdate(): void {
    // Implementation
}
```

### Signal Documentation

```typescript
/**
 * Fired when player health changes.
 *
 * Fired by: Player.takeDamage(), Player.heal()
 * Consumed by: UIController (update health bar), VFXController (play damage effect)
 *
 * Payload:
 * - currentHealth: Current HP remaining
 * - maxHealth: Max HP capacity
 * - damage: Amount of damage taken (negative for healing)
 */
export class PlayerHealthChangedSignal {
    constructor(
        public currentHealth: number,
        public maxHealth: number,
        public damage: number
    ) {}
}
```

---

## Common Mistakes to Avoid

| Mistake | Impact | Prevention |
|---------|--------|-----------|
| Forgetting to unsubscribe from signals | Memory leak, ghost listeners | Always unsubscribe in `onDestroy()` |
| Using `new Node()` during gameplay | GC spikes, frame drops | Pre-warm pools, use `ObjectPoolManager.spawn()` |
| Direct module imports | Circular deps, tight coupling | Fire signals instead |
| Hardcoding store links | Can't change without rebuild | Use `constant.STORE_LINK` |
| Not awaiting async operations | Race conditions, undefined state | Always `await` audio loads, asset loads |
| Game logic in VFX handlers | Hard to test, violates SRP | VFX only reacts, never decides |
| SDK conditionals in game code | Breaks when adding new SDKs | Use `BaseSdkAdapter` polymorphism |
| File size > 300 lines | Hard to read, test, maintain | Split into modules under 200 lines |

---

## Code Review Checklist

Before pushing to main/develop branch:

- [ ] All public methods/properties have type annotations
- [ ] File size < 200 lines (max 300)
- [ ] Zero `any` types (use specific types or generics)
- [ ] Signal subscriptions unsubscribed in `onDestroy()`
- [ ] No SDK-specific conditionals (use `BaseSdkAdapter`)
- [ ] No `new Node()` during gameplay (use pool)
- [ ] Parameters wired via `ParameterController.SetupOnUpdate()`
- [ ] Constants in `constant.ts`, not hardcoded
- [ ] Imports organized (Cocos → Framework → Game)
- [ ] No console.log() in production code (use structured logging)
- [ ] Documentation for complex logic or non-obvious behavior
- [ ] Tests pass (framework modules have 80%+ coverage)

---

## References

- [CLAUDE.md](../CLAUDE.md) — Development patterns, agents, skills
- [system-design.md](./system-design.md) — Architecture overview
- [project-overview-pdr.md](./project-overview-pdr.md) — Requirements & PDR
