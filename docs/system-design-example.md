# HexaPixel Smash — Playable Ad

A Cocos Creator 3.8.7 playable ad. Players tap elephants on a conveyor belt to shoot colored pixels into a matching pixel art grid. Built on the [CocosPlayableAdsTemplate](CocosPlayableAdsTemplate/).

---

## Setup

```bash
# Windows only — run as Administrator
SetupProject.bat
```

Then open `CocosPlayableAdsTemplate/` in Cocos Creator 3.8.7. No CLI build — use the Editor GUI.

After building, analyze bundle size:
```bash
cd CocosPlayableAdsTemplate/tools/optimize-size && npm start
# http://localhost:3456
```

---

## Gameplay

- A **5×5 pixel art grid** (the "map") is displayed in the center
- **Elephants** with colors wait in 5 bottom display slots
- Tap an elephant → it moves to a **staging slot**, then enters the **conveyor belt** when space is available (capped by `maxShootersOnConveyor`)
- While on the belt, elephant auto-shoots at a matching-color block **in its own column**
- Elephant completes a full lap without shooting → **falls off** (recycled)
- Destroy all blocks → **Win**
- **Redirect to store** when any of these occur:
  - Player taps "Play Now" / CTA button
  - All blocks destroyed (win)
  - All 5 bottom slots are filled but level is not cleared

---

## Module Architecture

```
assets/scripts/gameplay/
├── level-data/              # Parse & expose level JSON
│   └── LevelDataProvider.ts
├── pixel-map/               # 5×5 grid of color blocks
│   ├── PixelMapGenerator.ts
│   └── PixelBlock.ts
├── conveyor/                # Belt movement & lap tracking
│   ├── ConveyorController.ts
│   └── ConveyorPath.ts
├── elephant/                # Shooter units, slots, queue
│   ├── ElephantSpawner.ts
│   ├── ElephantController.ts
│   └── SlotManager.ts
├── fire-mechanic/           # Shoot logic: column targeting + hit
│   └── FireMechanicController.ts
├── vfx/                     # All visual feedback, zero game logic
│   └── VFXController.ts
└── GameplayController.ts    # Orchestrator: wires signals → GameView/CTA
```

---

## Communication Flow

```
── STARTUP ─────────────────────────────────────────────────────────────────
  GameplayController.startLevel()
    ├─► LevelDataProvider.init()
    ├─► PixelMapGenerator.buildMap()          → spawns PixelBlock[5][5]
    ├─► ElephantSpawner.spawnQueue()          → fills SlotManager.displaySlots[]
    └─► ConveyorController.init(path)

── PLAYER INPUT ─────────────────────────────────────────────────────────────
  ElephantController.onNodeTouchEnd()
    └─► SignalBus.fire(ElephantTappedSignal)
          ├─► SlotManager.onElephantTapped()
          │     ├─ moves elephant: displaySlot → stagingSlot (state=Queued)
          │     ├─ refills displaySlot from spawn queue
          │     ├─► SignalBus.fire(ElephantQueuedSignal)
          │     │     └─► ConveyorController.onElephantQueued()
          │     │               └─ pushes to stagingQueue[]
          │     └─ (if queue empty & all slots full)
          │           └─► SignalBus.fire(AllSlotsFillSignal)
          │                 └─► GameplayController.onAllSlotsFilled()
          │                       └─► CTAService.handleCTAClick()
          └─► VFXController → tap pulse on elephant node

── CONVEYOR TICK (per frame) ────────────────────────────────────────────────
  ConveyorController.tick()
    ├─ if onBelt.length < maxOnConveyor && stagingQueue.length > 0
    │     └─ dequeue → elephant.setState(OnConveyor) → place at belt entry
    ├─ lerp each OnConveyor elephant along ConveyorPath.waypoints[]
    ├─ if elephant.worldX ≈ columnX[elephant.column]  (±10px threshold)
    │     └─► FireMechanicController.tryShoot(elephant)
    │               ├─► PixelMapGenerator.findTargetBlock(col, color)
    │               │     └─ returns topmost PixelBlock with matching color
    │               ├─► SignalBus.fire(ProjectileFiredSignal)
    │               │     └─► VFXController → tween projectile node from→to
    │               └─ (after tween delay)
    │                     ├─► PixelBlock.hit()
    │                     │     ├─ hitCount--
    │                     │     ├─► SignalBus.fire(PixelBlockHitSignal)
    │                     │     │     └─► VFXController → flash block
    │                     │     └─ (if hitCount === 0)
    │                     │           ├─► SignalBus.fire(PixelBlockDestroyedSignal)
    │                     │           │     └─► VFXController → particle burst
    │                     │           └─► PixelMapGenerator.onBlockDestroyed()
    │                     │                 └─ (if all blocks gone)
    │                     │                       └─► SignalBus.fire(AllBlocksClearedSignal)
    │                     │                             └─► GameplayController.onWin()
    │                     │                                   └─► GameView.onWin()
    │                     └─ elephant.hitCount--
    │                           └─ (if hitCount === 0) → elephant.recycle()
    └─ if elephant completes full lap without shooting
          ├─► SignalBus.fire(ElephantLapCompleteSignal)
          │     ├─► ElephantController → elephant.recycle()
          │     └─► VFXController → fall-off animation
          └─ SlotManager.onElephantRecycled() → refill slot if queue has items
```

---

## Class Summary

| Class | Module | Key Properties | Key Methods |
|---|---|---|---|
| `LevelDataProvider` | `level-data` | — (static) | `init()`, `getPixelMatrix()`, `getShooterQueue()`, `getWaitingSlotCount()`, `getMaxOnConveyor()`, `getConveyorSpeed()` |
| `PixelMapGenerator` | `pixel-map` | `blocks: PixelBlock[][]`, `blockPrefab` | `buildMap()`, `findTargetBlock(col, color)`, `onBlockDestroyed()` |
| `PixelBlock` | `pixel-map` | `color`, `hitCount`, `sprite` | `hit()` |
| `ConveyorController` | `conveyor` | `columnPositions[]`, `onBelt[]`, `stagingQueue[]` | `init(path)`, `tick(dt)`, `onElephantQueued(signal)`, `checkColumnAlignment(elephant)`, `onLapComplete(elephant)` |
| `ConveyorPath` | `conveyor` | `waypoints: Vec2[]` | — |
| `ElephantController` | `elephant` | `column`, `color`, `hitCount`, `state`, `hitCountLabel`, `bodySprite` | `init(data, column)`, `recycle()` |
| `ElephantSpawner` | `elephant` | `elephantPrefab` | `spawnQueue()` |
| `SlotManager` | `elephant` | `displaySlotNodes[]`, `stagingSlotNodes[]`, `spawnQueue[]` | `onElephantTapped(signal)`, `refillSlot(index)` |
| `FireMechanicController` | `fire-mechanic` | `projectileNode`, `pixelMap`, `shotThisPass` | `tryShoot(elephant)`, `onElephantNewLap(elephant)` |
| `VFXController` | `vfx` | `blockDestroyParticle` | `onProjectileFired()`, `onBlockHit()`, `onBlockDestroyed()`, `onElephantLapComplete()`, `onElephantTapped()` |
| `GameplayController` | root | `pixelMap`, `elephantSpawner`, `conveyorController`, `conveyorPath` | `startLevel()`, `onAllBlocksCleared()`, `onAllSlotsFilled()` |

See [docs/system-architecture.md](docs/system-architecture.md) for full property types and method signatures.

---

## Signal Contracts

All cross-module async communication uses `SignalBus`. See [docs/system-architecture.md](docs/system-architecture.md) for full contract spec.

| Signal | Fired by | Consumed by |
|---|---|---|
| `ElephantTappedSignal(elephant)` | `ElephantController` | `SlotManager`, `VFXController` |
| `ElephantQueuedSignal(elephant)` | `SlotManager` | `ConveyorController` (staging queue) |
| `ElephantLapCompleteSignal(elephant)` | `ConveyorController` | `ElephantController` (recycle), `VFXController` |
| `AllSlotsFillSignal` | `SlotManager` | `GameplayController` → redirect |
| `ProjectileFiredSignal(from, to, color)` | `FireMechanicController` | `VFXController` |
| `PixelBlockHitSignal(block, pos)` | `PixelBlock` | `VFXController` |
| `PixelBlockDestroyedSignal(block, pos)` | `PixelBlock` | `VFXController`, `FireMechanicController` |
| `AllBlocksClearedSignal` | `PixelMapGenerator` | `GameplayController` → win |

---

## Level Data (PlayableConfig JSON param)

```json
{
  "pixelMatrix": [
    ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF"],
    ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF"],
    ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF"],
    ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF"],
    ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF"]
  ],
  "shooters": [
    { "color": "#FF0000", "hitCount": 20 },
    { "color": "#00FF00", "hitCount": 30 }
  ],
  "waitingSlotCount": 3,
  "maxShootersOnConveyor": 3,
  "shooterSpeed": 150
}
```

`pixelMatrix[row][col]` — row 0 = top. `shooters[]` is the spawn queue; slots auto-refill as elephants are tapped onto the belt.

---

## Class Reference

### `LevelDataProvider` — `level-data/LevelDataProvider.ts`
Static class. No Cocos Component. Parses `PlayableConfig.Level` JSON once.

| | Name | Description |
|---|---|---|
| fn | `init()` | Parse level JSON from PlayableConfig; call once before anything else |
| fn | `getPixelMatrix(): string[][]` | 2D hex color array — `[row][col]`, row 0 = top |
| fn | `getShooterQueue(): ShooterData[]` | Ordered elephant spawn queue `{ color, hitCount }[]` |
| fn | `getWaitingSlotCount(): number` | Number of staging slots between display and conveyor |
| fn | `getMaxOnConveyor(): number` | Max elephants on belt simultaneously |
| fn | `getConveyorSpeed(): number` | Belt speed in px/sec |

---

### `PixelMapGenerator` — `pixel-map/PixelMapGenerator.ts`
Cocos Component. Builds and manages the 5×5 color block grid.

| | Name | Description |
|---|---|---|
| prop | `blocks: PixelBlock[][]` | Live 2D grid of spawned blocks indexed `[row][col]` |
| prop | `blockPrefab: Prefab` | Editor-assigned prefab for spawning blocks |
| fn | `buildMap()` | Reads `LevelDataProvider.getPixelMatrix()`, spawns all `PixelBlock` nodes |
| fn | `findTargetBlock(col, color): PixelBlock\|null` | Top-down scan of column for first color-matching block |
| fn | `onBlockDestroyed()` | Called by `PixelBlock.hit()`; fires `AllBlocksClearedSignal` when grid empty |

---

### `PixelBlock` — `pixel-map/PixelBlock.ts`
Cocos Component. One cell in the pixel grid.

| | Name | Description |
|---|---|---|
| prop | `color: string` | Readonly hex color set at spawn |
| prop | `hitCount: number` | Remaining HP; decremented by `FireMechanicController` |
| prop | `sprite: Sprite` | Editor-assigned sprite renderer |
| fn | `hit()` | Decrement `hitCount`; fire `PixelBlockHitSignal`; at 0 fire `PixelBlockDestroyedSignal` + recycle |

---

### `ConveyorController` — `conveyor/ConveyorController.ts`
Cocos Component + `ITickable`. Moves elephants along belt path.

| | Name | Description |
|---|---|---|
| prop | `columnPositions: number[]` | Editor-assigned world X for each column 0–4 |
| prop | `conveyorPath: ConveyorPath` | Editor-assigned path reference |
| prop | `onBelt: ElephantController[]` | Elephants currently on the belt |
| prop | `stagingQueue: ElephantController[]` | Elephants waiting to enter belt (FIFO) |
| fn | `init(path)` | Called by `GameplayController` on level start |
| fn | `onElephantQueued(signal)` | SignalBus subscriber; pushes elephant into `stagingQueue` |
| fn | `tick(dt)` | Per-frame: dequeue staged, lerp belt elephants, check alignment, detect laps |
| fn | `checkColumnAlignment(elephant)` | Fires `FireMechanicController.tryShoot()` when within ±10px of column X |
| fn | `onLapComplete(elephant)` | Fires `ElephantLapCompleteSignal` |

---

### `ConveyorPath` — `conveyor/ConveyorPath.ts`
Plain Cocos Component. Holds path waypoints.

| | Name | Description |
|---|---|---|
| prop | `waypoints: Vec2[]` | Ordered 4-corner rectangle around pixel map |

---

### `ElephantController` — `elephant/ElephantController.ts`
Cocos Component. One shooter unit.

| | Name | Description |
|---|---|---|
| prop | `column: number` | Readonly; slot index 0–4; determines which pixel column to target |
| prop | `color: string` | Readonly hex color; must match `PixelBlock.color` to shoot |
| prop | `hitCount: number` | Remaining shots; decremented after each hit lands |
| prop | `state: ElephantState` | `'Waiting' \| 'Queued' \| 'OnConveyor' \| 'Dead'` |
| prop | `hitCountLabel: Label` | Editor-assigned label showing remaining hitCount |
| prop | `bodySprite: Sprite` | Editor-assigned sprite colorized to match `color` |
| fn | `init(data, column)` | Set color/hitCount/column; register `TOUCH_END` handler |
| fn | `onNodeTouchEnd()` | Private; fires `ElephantTappedSignal`; removes touch listener |
| fn | `recycle()` | Return node to `ObjectPoolManager`; reset state |

---

### `ElephantSpawner` — `elephant/ElephantSpawner.ts`
Cocos Component. Creates elephant units from level data.

| | Name | Description |
|---|---|---|
| prop | `elephantPrefab: Prefab` | Editor-assigned prefab |
| fn | `spawnQueue()` | Read `LevelDataProvider.getShooterQueue()`; spawn elephants into `SlotManager.displaySlots` |

---

### `SlotManager` — `elephant/SlotManager.ts`
Cocos Component. Manages display slots and staging slots.

| | Name | Description |
|---|---|---|
| prop | `displaySlotNodes: Node[]` | Editor-assigned; 5 visible tap-able slot positions |
| prop | `stagingSlotNodes: Node[]` | Editor-assigned; n staging positions before belt |
| prop | `spawnQueue: ShooterData[]` | Private; remaining unspawned elephants |
| fn | `onElephantTapped(signal)` | Move elephant display→staging; fire `ElephantQueuedSignal`; refill display slot; fire `AllSlotsFillSignal` if blocked |
| fn | `refillSlot(index)` | Private; spawn next elephant into display slot at index |

---

### `FireMechanicController` — `fire-mechanic/FireMechanicController.ts`
Cocos Component. Handles shoot logic.

| | Name | Description |
|---|---|---|
| prop | `projectileNode: Node` | Editor-assigned; reused for tween animation |
| prop | `pixelMap: PixelMapGenerator` | Editor-assigned; queried for target blocks |
| prop | `shotThisPass: Set` | Private; tracks elephants that already shot this lap |
| fn | `tryShoot(elephant)` | Find target block → fire `ProjectileFiredSignal` → after tween: `block.hit()` + `elephant.hitCount--` + recycle if 0 |
| fn | `onElephantNewLap(elephant)` | Clear elephant from `shotThisPass` so it can shoot again |

---

### `VFXController` — `vfx/VFXController.ts`
Cocos Component. Pure visual reactions — no game logic.

| | Name | Description |
|---|---|---|
| prop | `blockDestroyParticle: ParticleSystem` | Editor-assigned particle for block destruction |
| fn | `onProjectileFired(signal)` | Tween `projectileNode` from elephant pos to block pos |
| fn | `onBlockHit(signal)` | Brief color flash on block sprite |
| fn | `onBlockDestroyed(signal)` | Particle burst at block world position |
| fn | `onElephantLapComplete(signal)` | Fall-off animation before elephant recycles |
| fn | `onElephantTapped(signal)` | Scale pulse on tapped elephant node |

---

### `GameplayController` — `gameplay/GameplayController.ts`
Cocos Component. Orchestrator — only class allowed to call `GameView` and `CTAService`.

| | Name | Description |
|---|---|---|
| prop | `pixelMap: PixelMapGenerator` | Editor-assigned |
| prop | `elephantSpawner: ElephantSpawner` | Editor-assigned |
| prop | `conveyorController: ConveyorController` | Editor-assigned |
| prop | `conveyorPath: ConveyorPath` | Editor-assigned |
| fn | `onLoad()` | Cocos lifecycle; calls `startLevel()` |
| fn | `startLevel()` | Private; initializes all modules in order: `LevelDataProvider` → `buildMap` → `spawnQueue` → `init(path)` |
| fn | `onAllBlocksCleared(signal)` | SignalBus subscriber; calls `GameView.instance.onWin()` |
| fn | `onAllSlotsFilled(signal)` | SignalBus subscriber; calls `CTAService.instance.handleCTAClick()` |

---

## Store Links & Constants

Edit `assets/scripts/constant/constant.ts`:

```typescript
static STORE_LINK = {
    ANDROID_LINK: 'https://play.google.com/store/apps/details?id=YOUR_ID',
    IOS_LINK: 'https://apps.apple.com/app/YOUR_ID',
}
```

---

## Key Cocos Import Patterns

```typescript
// Cross-submodule → use db:// protocol
import { SignalBus } from "db://assets/PLAGameFoundation/signalBus/SignalBus";
import { AudioService } from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService";

// Same package → use relative paths
import { LevelDataProvider } from "../level-data/LevelDataProvider";
```

---

## Further Reading

- [docs/system-architecture.md](docs/system-architecture.md) — full module contracts, signal inventory, dependency rules
- [CLAUDE.md](CLAUDE.md) — AI development guidance for this repo
- [plans/reports/brainstorm-260306-1538-module-architecture.md](plans/reports/brainstorm-260306-1538-module-architecture.md) — architecture decision record