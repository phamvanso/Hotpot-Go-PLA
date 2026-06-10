# [Game Name] - Playable Ad

[One-sentence: Player does X to achieve Y]. Built on [CocosPlayableAdsTemplate](CocosPlayableAdsTemplate/).

---

## Setup

```bash
# Windows only - run as Administrator
SetupProject.bat
```

Then open `CocosPlayableAdsTemplate/` in Cocos Creator 3.8.7. No CLI build - use the Editor GUI.

After building, analyze bundle size:
```bash
cd CocosPlayableAdsTemplate/tools/optimize-size && npm start
# http://localhost:3456
```

---

## Code Structure Rules (Mandatory)

These rules apply to ALL playable ads regardless of game mechanics.

### SOLID Principles

| Principle | Application in Playable Ads |
|-----------|----------------------------|
| **Single Responsibility** | One module = one concern. `VFXController` handles visuals only. `SlotManager` handles slots only. Never mix game logic with presentation. |
| **Open/Closed** | Extend behavior via new Signal handlers, not by modifying existing modules. Add new signals instead of adding conditionals. |
| **Liskov Substitution** | All `EndCardView` subclasses (`WinView`, `LoseView`) are interchangeable. All SDK adapters extend `BaseSdkAdapter` with same interface. |
| **Interface Segregation** | Use specific interfaces: `ITickable` for per-frame, `ILateTickable` for post-physics, `IFixedTickable` for fixed timestep. Don't force unused methods. |
| **Dependency Inversion** | Depend on abstractions: `SignalBus` (not direct calls), `BaseSdkAdapter` (not concrete SDK), `ObjectPoolManager` (not direct instantiation). |

### Module Boundaries

```
┌─────────────────────────────────────────────────────────────────────┐
│                         GameplayController                          │
│                    (ONLY orchestrator allowed)                      │
│         Can call: GameView, CTAService, module init methods         │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ owns references to
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
   ┌─────────┐           ┌─────────┐           ┌─────────┐
   │Module A │           │Module B │           │Module C │
   └────┬────┘           └────┬────┘           └────┬────┘
        │                     │                     │
        └─────────► SignalBus ◄─────────────────────┘
                   (ONLY cross-module communication)
```

**Rules:**
- Modules NEVER import or call each other directly
- Modules communicate ONLY via `SignalBus.fire()` and `SignalBus.on()`
- Only `GameplayController` holds references to all modules
- Only `GameplayController` can call `GameView` and `CTAService`

### Mandatory Class Roles

| Class | Role | Rules |
|-------|------|-------|
| `GameplayController` | Orchestrator | Only class that calls `GameView`/`CTAService`. Initializes all modules. Subscribes to win/lose signals. |
| `VFXController` | Visual feedback | Zero game logic. Only subscribes to signals and plays effects. Never fires signals that affect game state. |
| `[Domain]Controller` | Domain logic | Owns its domain data. Fires signals on state changes. Never calls other modules directly. |
| `[Entity]` | Game object | Owns its own state. Fires signals on interactions. Managed by its Controller. |

### Codebase Flow (All Playables)

```
1. LOAD PHASE
   LoadingView.onLoad()
     └─> wait for ParametersReadySignal + AllAsyncParametersReadySignal
     └─> GameView.startGame()

2. INIT PHASE
   GameplayController.startLevel()
     └─> Initialize modules in dependency order
     └─> Subscribe to all gameplay signals

3. PLAY PHASE
   InputService fires TapSignal/SwipeSignal/DragSignal
     └─> Entity handles input, fires domain signal
     └─> Module processes, updates state, fires result signal
     └─> VFXController plays effects
     └─> Loop until win/lose condition

4. END PHASE
   Win/Lose signal fired
     └─> GameplayController.onWin() or onLose()
     └─> GameView.instance.onWin() or onLose()
     └─> EndCardView shown
     └─> CTA click -> CTAService.handleCTAClick()
```

### Anti-Patterns (Never Do)

| Anti-Pattern | Why It's Wrong | Correct Approach |
|--------------|----------------|------------------|
| Module A imports Module B | Creates tight coupling | Fire signal from A, subscribe in B |
| Game logic in VFXController | Violates SRP | VFX only reacts to signals, never decides |
| Entity calls CTAService | Bypasses orchestrator | Fire signal, let GameplayController handle |
| Instantiate with `new Node()` | Bypasses pooling | Use `ObjectPoolManager.spawn()` |
| Direct `cc.find()` across modules | Hidden dependency | Pass references via GameplayController or signals |
| Conditionals for different SDKs | Violates OCP | Use `BaseSdkAdapter` polymorphism |

---

## Gameplay

**Define the core loop by answering:**
1. What does the player see on screen? (list all visual elements)
2. What is the ONE primary interaction? (tap / swipe / drag / hold)
3. What happens each time the player interacts?
4. What is the win condition?
5. What is the lose/stuck condition? (if any)
6. When does the ad redirect to store?

**Visual elements:**
- [Element 1]
- [Element 2]

**Primary interaction:** [tap/swipe/drag] on [target]

**Core loop:**
- Player [action] -> [immediate result] -> [state change]

**Win condition:** [describe] -> **Win**

**Lose/stuck condition:** [describe or N/A]

**Redirect triggers:**
- Player taps CTA button
- [Win condition met]
- [Lose/stuck condition, if any]

---

## Module Architecture

**Group entities by domain. Each module has ONE responsibility.**

For each module, answer:
1. What single question does this module answer? (e.g., "where are the shooters?")
2. What entities belong here?
3. Can you describe it in ONE sentence?

```
assets/scripts/gameplay/
├── [module-1]/              # [One-sentence purpose]
│   ├── [Controller].ts      # Manages [domain] state and logic
│   └── [Entity].ts          # Single [object] with its own state
├── [module-2]/              # [One-sentence purpose]
│   └── [Controller].ts
├── [module-3]/              # [One-sentence purpose]
│   └── [Controller].ts
├── vfx/                     # All visual feedback, zero game logic
│   └── VFXController.ts
└── GameplayController.ts    # Orchestrator: wires signals -> GameView/CTA
```

**Module responsibility summary:**

| Module | Answers the question | Contains |
|--------|---------------------|----------|
| `[module-1]` | [What question?] | [Controller], [Entity] |
| `[module-2]` | [What question?] | [Controller] |
| `vfx` | How do events look visually? | VFXController |

---

## Communication Flow

**Trace the complete data/event path for each phase.**

For each phase, answer:
1. STARTUP: What initializes in what order? (dependencies determine order)
2. INPUT: Player acts -> what signal -> what handlers -> what effects?
3. LOOP: What runs per-frame? What conditions trigger signals?
4. END: How does win/lose propagate to GameView?

```
-- STARTUP -------------------------------------------------------------
  GameplayController.startLevel()
    ├─> [Module1].init()           # [Why first? What does it provide?]
    ├─> [Module2].init()           # [Depends on Module1 because...]
    └─> [Module3].init()           # [Depends on Module2 because...]

-- PLAYER INPUT --------------------------------------------------------
  [Entity].onTouchEnd()
    └─> SignalBus.fire([InputSignal])
          ├─> [Controller].on[Signal]()
          │     ├─ [update state]
          │     └─> SignalBus.fire([ResultSignal])
          │           └─> [NextHandler] -> [effect]
          └─> VFXController.on[Signal]()
                └─ [play visual feedback]

-- GAME LOOP (per frame) -----------------------------------------------
  [TickableController].tick(dt)
    ├─ [Per-frame logic step 1]
    ├─ [Per-frame logic step 2]
    │     └─ if [condition]:
    │           └─> SignalBus.fire([EventSignal])
    │                 └─> [Handler] -> [effect]
    └─ [Per-frame logic step 3]

-- WIN -----------------------------------------------------------------
  [WinSignal]
    └─> GameplayController.onWin()
          └─> GameView.instance.onWin()
                └─> WinView shown -> CTA click -> CTAService

-- LOSE (if applicable) ------------------------------------------------
  [LoseSignal]
    └─> GameplayController.onLose()
          └─> CTAService.handleCTAClick()  # or GameView.instance.onLose()
```

---

## Class Summary

**Identify all classes from Gameplay and Module Architecture:**
1. What objects does the player interact with directly?
2. What objects react to player actions but aren't touched?
3. What objects are spawned/destroyed during gameplay?
4. What controllers manage each domain?

| Class | Module | Key Properties | Key Methods |
|-------|--------|----------------|-------------|
| `[ClassName]` | `[module]` | `[prop1]`, `[prop2]` | `[method1]()`, `[method2]()` |
| `[ClassName]` | `[module]` | `[prop1]` | `[method1]()`, `[method2]()` |
| `[ClassName]` | `[module]` | — (static) | `[method1]()`, `[method2]()` |
| `VFXController` | `vfx` | `[particleRefs]` | `on[Signal]()` methods |
| `GameplayController` | root | all module refs | `startLevel()`, `onWin()`, `onLose()` |

See [Class Reference](#class-reference) for full property types and method signatures.

---

## Signal Contracts

**For every cross-module communication, define a signal.**

For each signal, answer:
1. What event in Module A does Module B need to know about?
2. What data does Module B need to react? -> that's the payload
3. Who fires it? Who subscribes?

Verify: No module imports another module directly. All communication via signals.

| Signal | Payload | Fired by | Consumed by | Trigger |
|--------|---------|----------|-------------|---------|
| `[InputSignal]` | `[entity ref]` | `[Entity]` | `[Controller]`, `VFXController` | Player [action] |
| `[StateChangeSignal]` | `[data]` | `[Controller]` | `[OtherController]`, `VFXController` | [State changed] |
| `[WinSignal]` | — | `[WinDetector]` | `GameplayController` | [Win condition] |
| `[LoseSignal]` | — | `[LoseDetector]` | `GameplayController` | [Lose condition] |

---

## Level Data (PlayableConfig JSON param)

**What should be configurable from ad dashboard without code changes?**

Consider these categories:
1. **Difficulty params:** speed, count, timing, thresholds
2. **Visual params:** colors, sizes, positions (if not in node parameters)
3. **Level structure:** grid layout, spawn queue, entity configurations

```json
{
  "[difficultyParam]": "[number] // [what it affects]",
  "[countParam]": "[number] // [what it limits]",
  "[structureArray]": [
    { "[entityConfig]": "[type]" }
  ]
}
```

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `[param1]` | `number` | `[value]` | [What it controls, how it affects gameplay] |
| `[param2]` | `number` | `[value]` | [What it controls, how it affects gameplay] |
| `[array]` | `[Type][]` | — | [What each element represents] |

---

## Class Reference

**For each class from Class Summary, detail:**
1. Component type: Static / Cocos Component / Cocos Component + ITickable
2. Properties it owns (state it manages)
3. Methods it exposes (actions it performs)
4. Signals it fires / subscribes to

---

### `[EntityName]` - `[module]/[EntityName].ts`

Cocos Component. [One-sentence: what this entity represents].

| Type | Name | Description |
|------|------|-------------|
| prop | `[stateVar]: [Type]` | [What state it tracks] |
| prop | `[nodeRef]: Node` | Editor-assigned [what node] |
| fn | `init([params])` | [Setup logic, called by Controller] |
| fn | `[action]()` | [What it does, what signal it fires] |
| fn | `recycle()` | Reset state, return to ObjectPoolManager |
| signal | fires `[SignalName]` | When [trigger condition] |

---

### `[ControllerName]` - `[module]/[ControllerName].ts`

Cocos Component [+ ITickable if per-frame]. [One-sentence: what domain it manages].

| Type | Name | Description |
|------|------|-------------|
| prop | `[collection]: [Entity][]` | [What it tracks/manages] |
| prop | `[prefab]: Prefab` | Editor-assigned prefab for spawning |
| fn | `init()` | Called by GameplayController on startup |
| fn | `on[Signal](signal)` | SignalBus subscriber; [what it does] |
| fn | `tick(dt)` | (if ITickable) [per-frame logic] |
| signal | fires `[SignalName]` | When [condition met] |

---

### `VFXController` - `vfx/VFXController.ts`

Cocos Component. Pure visual reactions - zero game logic.

| Type | Name | Description |
|------|------|-------------|
| prop | `[particleRef]: ParticleSystem` | Editor-assigned particle for [effect] |
| fn | `on[Signal](signal)` | [Visual effect: tween/particle/flash] |

---

### `GameplayController` - `gameplay/GameplayController.ts`

Cocos Component. Orchestrator - only class allowed to call `GameView` and `CTAService`.

| Type | Name | Description |
|------|------|-------------|
| prop | `[moduleRef]: [ModuleClass]` | Editor-assigned reference |
| fn | `onLoad()` | Cocos lifecycle; calls `startLevel()` |
| fn | `startLevel()` | Initialize all modules in dependency order |
| fn | `onWin(signal)` | SignalBus subscriber; `GameView.instance.onWin()` |
| fn | `onLose(signal)` | SignalBus subscriber; `CTAService.handleCTAClick()` |

---

## Store Links & Constants

Edit `assets/scripts/constant/constant.ts`:

```typescript
static STORE_LINK = {
    ANDROID_LINK: 'https://play.google.com/store/apps/details?id=[YOUR_ID]',
    IOS_LINK: 'https://apps.apple.com/app/[YOUR_ID]',
}

// Game-specific constants
static [CONSTANT_GROUP] = {
    [CONSTANT_NAME]: [value],
}
```

---

## Key Cocos Import Patterns

```typescript
// Cross-submodule -> use db:// protocol
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
import { AudioService } from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService";

// Same package -> use relative paths
import { [Class] } from "../[module]/[Class]";
```

---

## Scope Boundaries

**IN SCOPE (game-specific - must define in this document):**
- Gameplay loop and win/lose conditions
- Entities and their states
- Modules and their responsibilities
- Signals and payloads
- Communication flow
- Level config schema

**OUT OF SCOPE (use existing framework - don't redefine):**
- SignalBus, ObjectPoolManager implementations
- AudioService, InputService, CTAService
- LoadingView, WinView, LoseView base behavior
- Parameter system (PlayableConfig, ConfigWatcher)
- SDK abstraction (BaseSdkAdapter)

---

## Further Reading

- [CLAUDE.md](CLAUDE.md) - AI development guidance
- [Code Structure Rules](#code-structure-rules-mandatory) - SOLID principles and anti-patterns
