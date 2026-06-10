# Cocos Creator 3.x Comprehensive API & Systems Research

**Date:** 2026-03-12 | **Scope:** Cocos Creator 3.8 LTS | **Focus:** Playable Ads Development

---

## Executive Summary

Cocos Creator 3.8 LTS (current project version: 3.8.7) is a comprehensive cross-platform game engine with **50+ major systems** covering 2D/3D rendering, physics, animation, audio, UI, asset management, networking, and editor extensions. For playable ads development, the most critical systems are: **Parameter system (via postMessage), Audio (Web Audio), Event system, Tween, Particle effects, Component lifecycle, and Asset bundles**. This research catalogs all systems with prioritization for playable ads use cases.

---

## 1. CORE ENGINE & LIFECYCLE SYSTEMS

### 1.1 Component System & Lifecycle
**Status:** Core foundation | **Playable Relevance:** Critical

- **Lifecycle Callbacks:**
  - `onLoad()` - Called once when node first activates
  - `onEnable()` - When component/node enabled (can fire multiple times)
  - `start()` - First frame after onLoad
  - `update(dt)` - Every frame before other systems update
  - `lateUpdate(dt)` - Every frame after animations/physics/particles
  - `onDisable()` - When component/node disabled
  - `onDestroy()` - When component/node destroyed (recycled at frame end)

- **Execution Order:**
  - Execution order setting valid for: onLoad, onEnable, start, update, lateUpdate (NOT onDisable/onDestroy)
  - Order specified via `@executeInEditMode`, `@disallowMultiple`, `@menu`, `@requireComponent` decorators
  - Component order matters for initialization & update sequence

**Playable Ads Impact:** Load parameters in onLoad, init UI in start, apply parameter updates in update, cleanup in onDestroy

---

### 1.2 Node & Component Tree Hierarchy
**Status:** Core | **Playable Relevance:** Critical

- **Parent-Child Relationships:**
  - Children inherit position/rotation/scale from parent transforms
  - Any node can create child nodes with relative coordinates
  - Drag/drop in Hierarchy panel to reorder or reparent nodes
  - Access via `this.node.parent`, `this.node.children`, `this.node.getChildByName()`

- **Transform System:**
  - Position, rotation (Euler), scale, skewX/skewY
  - World vs local coordinate conversion via `getWorldPosition()`, `getWorldRotation()`
  - z-order controls 2D render sorting

**Playable Ads Impact:** Parameter system uses node hierarchy to apply transforms (camera, buttons, UI elements). Parent grouping used for "Views" (LoadingView, GameplayView, etc.)

---

### 1.3 Scheduler & Game Loop
**Status:** Core | **Playable Relevance:** Critical

- **Scheduler System:**
  - `scheduleOnce(callback, delay)` - Run callback once after delay
  - `schedule(callback, interval, repeat, delay)` - Repeated execution
  - `scheduleUpdate(target)` - Add target to update loop
  - Can schedule custom functions with granular control
  - Default delta time management built-in

- **Game Loop Timing:**
  - Game runs at target frame rate (60/30 FPS)
  - Frame delta time available in update(dt) callbacks
  - lateUpdate runs AFTER all update callbacks (for post-processing logic)

**Playable Ads Impact:** Critical for animation timing, parameter polling, and frame-based updates. AsyncTask utilities wrap scheduling for Promise-based workflows

---

### 1.4 Event System
**Status:** Core | **Playable Relevance:** Critical

- **EventTarget & Custom Events:**
  - `new EventTarget()` creates typed event emitter
  - `on(type, func, target?)` register listener (fires once = `once()`)
  - `off(type, func, target?)` unregister listener (must match on parameters exactly)
  - `emit(type, ...args)` dispatch event (max 5 args for performance)
  - Listeners auto-removed when target destroyed

- **Node Event System:**
  - Nodes inherit EventTarget interface
  - Node-specific system events: touch, input, transform changed, etc.

- **Input Event System:**
  - Global input object provides `on()`, `off()`, `emit()` for keyboard/mouse/touch
  - EventType enum: TOUCH_START, TOUCH_MOVE, TOUCH_END, MOUSE_DOWN, KEY_DOWN, etc.
  - Input events bubble through UI hierarchy (respecting hit tests)

**Playable Ads Impact:** SignalBus in project is wrapper around EventTarget for type-safe pub/sub. Parameter updates dispatch via events. UI button clicks use touch events

---

## 2. RENDERING & GRAPHICS SYSTEMS

### 2.1 2D Rendering Components
**Status:** Stable | **Playable Relevance:** Critical

- **Sprite Component:**
  - Display 2D texture with position/rotation/scale/color
  - SpriteFrame asset (texture + UV region from atlas)
  - Color modulation via RGBA
  - Simple mode (single draw) vs. Sliced mode (9-slice for UI)
  - Tiling mode for repetition

- **Label Component:**
  - Render text with font (bitmap or TTF)
  - Properties: string, fontSize, color, outline, shadow, bold, italic, underline
  - WordWrap, Overflow modes (CLAMP, SHRINK, RESIZE_HEIGHT, RESIZE_HEIGHT_EXPAND)
  - RichText for styled text (BBCode: `[b]`, `[i]`, `[color=#ff0000]`, etc.)

- **Graphics Component:**
  - Draw primitive shapes (rect, circle, polygon, arc, polyline)
  - Useful for debug rendering, visual effects, custom shapes

**Playable Ads Impact:** Parameter system uses Sprite parameters to change button textures, Label parameters to change text. Critical for CTA button customization

---

### 2.2 Render Pipeline & Materials
**Status:** Modern | **Playable Relevance:** Moderate (playables mostly 2D)

- **Built-in Render Pipeline:**
  - Forward rendering with deferred shading support
  - Supports both 2D and 3D rendering in same scene
  - Material system: shader + properties bound to components
  - Standard materials for sprites, models, particles, UI

- **Custom Render Pipeline (CRP) - NEW in 3.8.4:**
  - RenderGraph-based customizable pipeline
  - Developers can create custom rendering flow
  - Compute shader support (new in 3.8)
  - Experimental feature (not required for basic playables)

- **Post-Processing Pipeline - NEW in 3.8:**
  - Built-in effects: TAA, FXAA (anti-aliasing), FSR (super-resolution), BLOOM, HBAO, LUT
  - Custom post-process shaders via CRP
  - Depth of Field, Blur, and other effects possible with Gaussian blur shaders

- **Materials & Shaders:**
  - Effect files (.effect) define shader behavior
  - PBR (Physically Based Rendering) materials standard
  - Surface shaders for quick material creation
  - Material cache prevents redundant compilations
  - GPU skinning for skeletal animations

**Playable Ads Impact:** Rarely needed for basic playables. Post-processing useful for special effects (blur on loading screen, bloom on CTA button). Most playables use standard sprite materials

---

### 2.3 Canvas & Resolution Adaptation
**Status:** Stable | **Playable Relevance:** Critical

- **Canvas Component:**
  - Root UI container that scales with screen resolution
  - DesignResolution: 1080x1920 (project standard)
  - FitHeight mode: scale to fit height, maintain aspect ratio
  - ResolutionPolicy controls scaling behavior

- **SafeArea Component:**
  - Constrains UI to safe area (notch/rounded corners on mobile)
  - Always use for ad compatibility across devices

- **Widget Component:**
  - Anchor node to screen edges/center
  - Stretch mode fills parent
  - Margin-based positioning relative to parent

**Playable Ads Impact:** Canvas FitHeight essential for consistent ad display across devices. SafeArea prevents clipping on notched devices. Widget used for responsive button/text placement

---

### 2.4 Camera System
**Status:** Stable | **Playable Relevance:** Important

- **Camera Component:**
  - Render target selection (canvas texture or screen)
  - Viewport (portion of screen rendered)
  - Depth (layering multiple cameras)
  - Culling mask (which nodes to render)
  - Orthographic (2D) vs. Perspective (3D) projection

- **CameraParameter (Project-specific):**
  - Extends NodeParameter with field-of-view control
  - Used to zoom/adjust camera in playable ads

- **Raycasting:**
  - `screenPointToRay()` convert screen coords to ray
  - `raycast()` detect 3D object hits
  - Essential for touch input on 3D objects

**Playable Ads Impact:** CameraParameter system allows dashboards to adjust ad zoom/framing. Raycasting used for 3D object touch detection

---

## 3. ANIMATION SYSTEMS

### 3.1 Tween System
**Status:** Stable | **Playable Relevance:** Critical

- **Core API:**
  - `tween(node).to(duration, targetProps, options)` animate to target values
  - `tween(node).by(duration, deltaProps)` animate by delta
  - Chainable: `tween(node).to(...).delay(1).to(...).start()`
  - `tween(node).stop()`, `tween(node).pause()`, `tween(node).resume()`

- **Easing Functions:**
  - Built-in: backIn, backOut, backInOut, bounceIn/Out, circIn/Out, elasticIn/Out, cubicIn/Out, quadIn/Out, quintIn/Out, sineIn/Out, expoIn/Out
  - Custom easing: provide function `(k) => number` where k ∈ [0,1]

- **Tween Options:**
  - `easing` - Easing function name or custom
  - `delay` - Start delay in seconds
  - `repeat` - Repeat count (-1 = infinite)
  - `yoyo` - Reverse on repeat
  - `onStart`, `onUpdate(ratio)`, `onComplete` callbacks

**Playable Ads Impact:** Core animation system used for button animations, parameter-based animations, game state transitions. More efficient than manual update loops

---

### 3.2 Animation Clips & Animation Component
**Status:** Stable | **Playable Relevance:** Important (for character animation)

- **Animation System:**
  - Animation clips contain keyframe data (position, rotation, scale, color, sprite frame, custom properties)
  - Animation component plays clips with state machine (new Marionette system)
  - Multiple clips per component
  - Blending between animations
  - Event triggering at specific keyframes

- **Marionette Animation System (v3.4+):**
  - State machine-based animation control
  - Layer system for blended animations
  - Pose graphs for procedural animation (v3.8+)
  - Auxiliary curves for custom animation data (v3.8+)

**Playable Ads Impact:** Used for character animations, idle loops, win/lose animations. Playables typically use Tween instead for simpler animations

---

### 3.3 Skeletal Animation (Spine & DragonBones)
**Status:** Stable | **Playable Relevance:** Optional (for character-heavy playables)

- **Spine Support:**
  - sp.Skeleton component for spine animations
  - Load JSON or binary skeleton files (.json or .skel)
  - Atlas texture files required
  - Vertex effects in REALTIME cache mode
  - Attachments allow attaching nodes to skeleton parts (e.g., sword on hand)

- **DragonBones Support:**
  - ArmatureDisplay component for DragonBones animations
  - Similar attachment/collision detection as Spine
  - Supports v5.6.3 and below

**Playable Ads Impact:** Optional feature. Used when playable includes complex character animations. Project doesn't currently use skeletal animation

---

## 4. PARTICLE & EFFECT SYSTEMS

### 4.1 Particle System (2D & 3D)
**Status:** Stable | **Playable Relevance:** Important (for visual effects)

- **2D Particle System (ParticleSystem2D):**
  - Emission shape (point, circle, box, polygon, ring)
  - Particle properties: lifetime, velocity, gravity, rotation, scale, color
  - Texture/SpriteFrame for particle graphics
  - Simulation space: World vs. Local
  - Blend mode: Additive, Multiply, Alpha
  - Draw as: Texture or Mesh

- **3D Particle System:**
  - More complex 3D-specific systems
  - Module-based configuration
  - Curves for property variation

- **Capacity Management:**
  - Max particles controlled via capacity property
  - Exceeding capacity causes silent culling (particles vanish)
  - Must estimate or dynamically adjust

**Playable Ads Impact:** Used for visual feedback (explosion on CTA click, particle burst on game win, button hover effects). Efficient GPU rendering for many particles

---

### 4.2 Spine & DragonBones Effects
**Status:** Stable | **Playable Relevance:** Optional

- Same as section 3.3 (skeletal animation doubles as effect system)

---

## 5. AUDIO SYSTEM

### 5.1 AudioSource Component
**Status:** Stable | **Playable Relevance:** Critical

- **Core API:**
  - `clip` property: AudioClip asset to play
  - `play()`, `pause()`, `stop()` control playback
  - `playOneShot(clip)` play sound effect without interrupting music
  - `currentTime`, `duration` for timing control
  - Loop enabled/disabled
  - Volume control (0-1)

- **Web Audio API Integration:**
  - Cocos Creator 3.x uses Web Audio internally (no AudioEngine from v2.x)
  - iOS limitation: Web Audio doesn't advance timeline until user touches screen
  - Android/web have full Web Audio support

- **Audio Manager Pattern (Project):**
  - AudioService singleton wraps multiple AudioSource components
  - ObjectPool of AudioEmitter prefabs for efficiency
  - Load clips from `resources/audio/` by name
  - Play music vs. SFX with volume management

**Playable Ads Impact:** Critical for playable ads. Background music, button click SFX, win/lose audio. Project has AudioService abstraction for easy audio control

---

### 5.2 Audio Assets
**Status:** Stable | **Playable Relevance:** Critical

- **Supported Formats:**
  - Web: mp3, ogg, wav, m4a
  - Native: platform-specific (iOS: aac, Android: ogg)
  - Project standard: mp3 for web playables

- **Import Settings:**
  - Compression options
  - Sample rate control
  - Preload vs. streaming

**Playable Ads Impact:** All audio must be imported as AudioClip assets. Use mp3 for web compatibility. Keep audio files small (<100KB each for playable size budget)

---

## 6. UI SYSTEM

### 6.1 UI Components
**Status:** Stable | **Playable Relevance:** Critical

- **Button Component:**
  - Click event handling with `node.on('click', ...)`
  - Disabled state (greyed out)
  - Transition effects on hover (scale, color, sprite frame)
  - ClickEvents callback array

- **ScrollView:**
  - Scrollable container with clipping mask
  - Pair with ScrollBar for visual feedback
  - Content node holds scrolled items
  - Elastic scrolling, inertial scrolling options
  - Touch/scroll event callbacks

- **EditBox:**
  - Text input from user
  - Placeholder text support
  - Input type (numeric, password, email, etc.)
  - MaxLength constraint

- **RichText:**
  - BBCode formatting: `[b]bold[/b]`, `[i]italic[/i]`, `[color=#ff0000]red[/color]`
  - Image tags for inline images
  - Font/size/color control per segment

- **Layout & Widget:**
  - Layout component (HBox, VBox, Grid) for automatic child positioning
  - Widget component for responsive scaling
  - SafeArea for notch-safe UI

- **ProgressBar:**
  - Visual bar fill
  - Used for loading screen progress

- **Toggle/Checkbox:**
  - Binary state with visual feedback
  - OnToggle event

**Playable Ads Impact:** Buttons for CTA, play, pause, UI containers for layouts. Project uses parameter system to customize button text/sprites. ScrollView for inventory/level select if needed

---

### 6.2 UITransform & Layout System
**Status:** Stable | **Playable Relevance:** Important

- **UITransform Component:**
  - Size (width, height) for hit testing
  - AnchorPoint (pivot) for rotation/scaling center
  - Different from Node Transform (which is for 3D world coordinates)

- **Layout Hierarchy:**
  - Canvas (root UI)
  - → Widget-constrained nodes
  - → Children auto-positioned by Layout/Widget rules
  - FitHeight resolution policy ensures consistent sizing

**Playable Ads Impact:** Essential for responsive UI. Parameter system uses UINodeParameter to control button/text sizes and positions

---

## 7. PHYSICS SYSTEMS

### 7.1 2D Physics (Box2D)
**Status:** Stable | **Playable Relevance:** Optional (for physics-based gameplay)

- **Rigidbody Types:**
  - Static: immovable (walls, ground)
  - Dynamic: affected by gravity & forces (player, moving objects)
  - Kinematic: moved by scripts, not physics (platforms, conveyors)
  - Animated: derived from Kinematic for animated bodies

- **Collider Components:**
  - BoxCollider2D, CircleCollider2D, PolygonCollider2D
  - Sensor flag (trigger, no collision response)
  - Physics material: friction, restitution (bounciness)
  - Multiple colliders per body allowed (polygon may split internally)

- **Contact Events:**
  - Enable "Enable contact listener" on Rigidbody
  - onBeginContact, onEndContact, preSolve, postSolve callbacks
  - Collision detection for game logic

- **Physics Engines:**
  - Builtin lightweight engine (no external physics)
  - Box2D powerful engine (recommended for complex physics)
  - Selection via project settings

**Playable Ads Impact:** Optional. Used only for physics-based playables (physics puzzles, ball rolling, gravity-based gameplay). Most playables don't need physics

---

### 7.2 3D Physics
**Status:** Stable | **Playable Relevance:** Rare (playables rarely 3D)

- **Rigidbody & Colliders:**
  - Similar to 2D physics
  - More complex shapes (capsule, mesh collider)
  - Raycasting for hit detection
  - Character controller for humanoid movement

**Playable Ads Impact:** Rarely used. Included for completeness

---

## 8. ASSET MANAGEMENT

### 8.1 Asset Manager & Loading
**Status:** Stable | **Playable Relevance:** Critical

- **Dynamic Loading:**
  - `resources.load(path, callback)` load asset from resources/ folder
  - `resources.loadDir(dir, callback)` load folder contents
  - `assetManager.loadAny(assets, callback)` load mixed asset types
  - Promise-based: `.then().catch().finally()` syntax supported

- **Release & Memory:**
  - `resources.release(asset)` release cached asset
  - `resources.releaseAll()` clear all cache
  - Manual resource management essential for playable size budget
  - Unreleased assets persist in memory

- **Asset Caching:**
  - Loaded assets cached automatically
  - Reload same asset multiple times uses cache (zero cost)
  - Must explicitly release to free memory

**Playable Ads Impact:** Critical for loading audio, fonts, prefabs at runtime. Project uses `resources.load()` for AudioService clip loading. Manual release needed to keep playable under 5MB limit

---

### 8.2 Asset Bundles
**Status:** Stable | **Playable Relevance:** Moderate (useful for large playables)

- **Bundle System:**
  - Group assets into named bundles
  - Load entire bundle: `assetManager.loadBundle(name, callback)`
  - Partial asset loading within bundle
  - 20 configurable priority levels (higher = built first)
  - Build specific bundle (v3.8): `Build Bundle` feature

- **Use Cases:**
  - Split playable into core + optional bundles
  - Load additional content after initial load
  - Manage multiple small assets as single unit

**Playable Ads Impact:** Useful for large playables (>2MB) that want to load assets progressively. Project uses single scene, bundles rarely needed

---

### 8.3 Asset Database & Import
**Status:** Stable | **Playable Relevance:** Important (editor-only)

- **Asset Database URLs:**
  - `db://assets/path/to/asset` project assets
  - `db://internal/path` engine built-ins
  - Used in cross-submodule imports (project standard)

- **Built-in Assets:**
  - Default fonts, materials, shaders
  - Engine resources stored in `db://internal`

**Playable Ads Impact:** Project uses db:// imports for submodule asset references. Essential for modular architecture

---

## 9. SCENES & PREFABS

### 9.1 Scene Management
**Status:** Stable | **Playable Relevance:** Important

- **Scene Loading:**
  - `director.loadScene(name, onLoaded)` load scene by name
  - Scenes listed in build settings
  - Scene transition with fade/delay options
  - Only one scene active at a time

- **Scene Lifecycle:**
  - onLoad fires for all nodes when scene loads
  - Scene graph serialized in .scene files

- **Project Structure:**
  - Single scene: `MainScene.scene` (project standard)
  - All game states managed via Views within single scene

**Playable Ads Impact:** Project uses single-scene architecture (MainScene.scene). No scene switching. All state changes via View activation/deactivation

---

### 9.2 Prefabs
**Status:** Stable | **Playable Relevance:** Important

- **Prefab Creation:**
  - Drag node to Assets folder → creates .prefab file
  - Prefab instances link to source (editing source updates all instances)
  - Override properties on instances without affecting prefab

- **Instantiation:**
  - `instantiate(prefabAsset)` create instance from prefab
  - `node.addChild(instance)` add to scene
  - Instances have unique component data (not shared with prefab)

- **Nested Prefabs:**
  - Prefabs can contain other prefab instances
  - Useful for complex hierarchies

**Playable Ads Impact:** Used for buttons, UI containers, particle emitters. Project uses AudioEmitter prefab for audio pooling. Prefabs enable reusable components

---

## 10. INPUT HANDLING

### 10.1 Touch Input
**Status:** Stable | **Playable Relevance:** Critical

- **Touch Events:**
  - `input.on(Input.EventType.TOUCH_START, onTouchStart)`
  - `input.on(Input.EventType.TOUCH_MOVE, onTouchMove)`
  - `input.on(Input.EventType.TOUCH_END, onTouchEnd)`
  - Callback signature: `(touch, event) => {}`

- **Touch Detection:**
  - 2D: UITransform size + position → hit test
  - 3D: Raycast from camera through screen coords
  - TouchEvent.getUILocation() get UI coordinates

- **Node Touch Listeners:**
  - `node.on('touchstart', ...)` listen on specific node
  - Automatically respects node size/hierarchy
  - Recommended over global input for UI

**Playable Ads Impact:** Critical for button clicks (CTA, play, pause). Project's InputService fires TapSignal on touch. PlayableHelper tracks first interaction

---

### 10.2 Mouse & Keyboard
**Status:** Stable | **Playable Relevance:** Low (playables web-only, mostly touch)

- **Mouse Events:**
  - MOUSE_DOWN, MOUSE_MOVE, MOUSE_UP
  - Similar to touch (for web testing)

- **Keyboard Events:**
  - KEY_DOWN, KEY_UP
  - Key codes available
  - Rarely used in playable ads

**Playable Ads Impact:** Used only for web testing. Actual ads support touch only

---

## 11. EDITOR EXTENSIONS & CUSTOMIZATION

### 11.1 Custom Build Plugins
**Status:** Stable | **Playable Relevance:** Important (for multi-network builds)

- **Build Plugin System:**
  - Extend build process with custom steps
  - Hook into build lifecycle: preBuild, postBuild, onBeforeBuild, onAfterBuild
  - Add custom build options to Build panel
  - Platform-specific handling (web, iOS, Android)

- **Custom Build Templates:**
  - Add `build-templates/[platform]` folder to project
  - Files copied to build output after build
  - .ejs template support for dynamic file generation
  - .json file support

**Playable Ads Impact:** Project uses ConfigPath templates with placeholder tokens for multi-network ad network builds. Build plugins could automate template substitution

---

### 11.2 Scene Scripts & Decorators
**Status:** Stable | **Playable Relevance:** Moderate

- **Decorators:**
  - `@executeInEditMode` run script in editor
  - `@disallowMultiple` prevent multiple instances on node
  - `@menu(path)` show in Add Component menu
  - `@requireComponent(ComponentType)` auto-add dependency
  - `@serializable` expose property in inspector
  - `@observable` trigger callback on property change

- **Scene Scripts:**
  - Scripts run in editor context (for tools, previews)
  - Access node data without playing scene

**Playable Ads Impact:** ConfigWatcher uses scene scripts to auto-generate playable-config.json on save (editor-only). Decorators used sparingly in project

---

## 12. NETWORKING & postMessage COMMUNICATION

### 12.1 HTTP Requests
**Status:** Stable | **Playable Relevance:** Moderate (analytics)

- **Fetch API (Recommended):**
  - `fetch(url).then(r => r.json())` modern standard
  - Supports GET, POST, PUT, DELETE, etc.
  - CORS-aware (browser enforces same-origin)

- **XMLHttpRequest:**
  - Legacy standard also supported
  - Similar capability to fetch

**Playable Ads Impact:** Used for analytics (ByteBrew SDK). Playables send events to ad network via postMessage, not HTTP (browser sandbox)

---

### 12.2 WebSocket
**Status:** Stable | **Playable Relevance:** Low (disabled by default)

- **WebSocket Protocol:**
  - Real-time bidirectional communication
  - Disabled by default (requires enabling in Project Settings)
  - Useful for multiplayer or live data

**Playable Ads Impact:** Not used in playables. Disabled in projects for file size

---

### 12.3 postMessage Communication (Project-Specific)
**Status:** Core for playables | **Playable Relevance:** Critical

- **Not a built-in Cocos system** but essential for playable ads:
  - Game runs inside iframe
  - Ad dashboard sends parameter updates via `window.parent.postMessage()`
  - Cocos game listens: `window.addEventListener('message', ...)`
  - SDK adapter receives messages and routes to parameter system
  - Game can send events back: `window.parent.postMessage(event, ...)`

**Playable Ads Impact:** Critical. Parameter system relies on postMessage for parameter delivery. Project's BaseSdkAdapter.onParameterUpdated handles messages

---

## 13. PERFORMANCE & PROFILING

### 13.1 Performance Profiler
**Status:** Stable | **Playable Relevance:** Important (for optimization)

- **Native Profiler (for native builds):**
  - Frame rate monitoring
  - Render time per frame
  - GFX backend info
  - Object counts (draw calls, instantiations, triangles)
  - Custom stats via CC_USE_PROFILER macro

- **Runtime Profiling:**
  - No built-in web profiler
  - Use browser DevTools (Chrome: Performance tab)
  - Monitor DrawCall count, memory heap, FPS

**Playable Ads Impact:** Playables target web (not native), so use browser DevTools. Monitor: <5MB bundle, <10 DrawCalls, stable 60 FPS, low memory churn

---

### 13.2 Memory Management & GC
**Status:** Critical | **Playable Relevance:** Critical

- **Zero-Allocation Goal:**
  - Avoid new Array/Object allocations in update loops
  - Reuse object pools for bullets, particles, enemies
  - Pre-allocate collections at init time

- **Asset Release:**
  - Manually release unused assets
  - Unreleased assets persist in memory
  - Project uses ObjectPool for reusable prefabs

- **GC Pressure:**
  - Frequent GC pauses cause frame drops
  - Monitor with browser DevTools Memory tab

**Playable Ads Impact:** Critical for playable budget (<5MB). Every asset, string, Array allocated counts. Project's ObjectPool, AsyncTask reuse patterns mitigate GC

---

## 14. SPECIAL SYSTEMS FOR PLAYABLE ADS

### 14.1 Parameter System (Project-Specific, Not Built-In)
**Status:** Custom | **Playable Relevance:** Critical

- **Architecture:**
  - PlayableConfig.ts defines all parameters (single source of truth)
  - Parameter types: NodeParameter, SpriteParameter, ButtonParameter, LabelParameter, ColorParameter, RangeParameter, etc.
  - ConfigWatcher (editor-only) auto-generates playable-config.json
  - BaseSdkAdapter receives parameter values via postMessage
  - PlayableParameterUpdates applies values to scene nodes via parameter.onUpdate() callbacks

- **Parameter Update Flow:**
  1. Dashboard sends JSON: `{ paramName: value }`
  2. SDK adapter receives via postMessage
  3. PlayableParameterUpdates looks up parameter definition
  4. Calls parameter.onUpdate(value) callback
  5. Callback applies value to scene (e.g., button.sprite.spriteFrame = value)

- **Categories:**
  - Camera parameters (FOV, position)
  - CTA button parameters (text, sprite, position, size)
  - Loading screen parameters (color, duration)
  - Game parameters (difficulty, duration)
  - Audio parameters (BGM volume, SFX volume)

**Playable Ads Impact:** Core innovation of this project. Parameters allow non-technical marketers to customize ads without coding

---

### 14.2 SDK Abstraction (Project-Specific)
**Status:** Custom | **Playable Relevance:** Critical

- **SdkFactory Pattern:**
  - `CURRENT_SDK` constant in PlayableConfig.ts selects implementation
  - SdkType.THE_ONE (TheOne Studio platform, default)
  - SdkType.VOODOO (Voodoo ad network)

- **BaseSdkAdapter Interface:**
  - `onParameterUpdated(params)` receive parameter updates
  - `onCTAClick()` report CTA click
  - `onGameEvent(event)` report game events
  - Actual implementations hide network-specific details

**Playable Ads Impact:** Multi-network support. Same playable code compiles to different ad networks by switching SDK constant

---

## 15. SYSTEMS NOT CRITICAL FOR PLAYABLE ADS

- **3D Models & Mesh Rendering** - Playables rarely 3D
- **Advanced Lighting & Shadows** - Post-processing not needed for simple ads
- **Terrain System** - Not used in playables
- **Tiled Maps** - Grid-based level design not common in ads
- **XR/VR** - Mobile ads don't support VR
- **Custom Render Pipeline** - Playables use standard rendering
- **Compute Shaders** - Advanced GPU not needed
- **Localization (i18n)** - Single-language ads typically
- **AI/Pathfinding** - Not built-in, rarely needed

---

## 16. PROJECT-SPECIFIC SYSTEMS (IN USE)

### Actively Used:
✅ **SignalBus** - Event system wrapper (PLAGameFoundation)
✅ **AudioService** - Audio management with pooling
✅ **InputService** - Touch input abstraction
✅ **GameLifecycleManager** - Lifecycle decorator pattern
✅ **StateManager** - FSM for game states
✅ **ObjectPoolManager** - Prefab pooling (AudioEmitter, particles)
✅ **AsyncTask** - Promise utilities (Delay, WaitUntil, Retry)
✅ **PlayableConfig** - Parameter definition (single source of truth)
✅ **ParameterController** - Parameter update routing
✅ **BaseSdkAdapter** - postMessage communication layer

### Not Used:
❌ 3D physics, skeletal animation, multiplayer networking, terrain, localization

---

## 17. COMPATIBILITY & VERSIONING

- **Current Project:** Cocos Creator 3.8.7 (LTS)
- **Compatibility:** v3.8+ supports all systems listed
- **Breaking Changes in 3.8:**
  - Audio: v2.x AudioEngine removed, use AudioSource component
  - Build: v3.0 build plugins reintroduced with new API
  - Rendering: Custom render pipeline introduced (optional)
  - Animation: Marionette system with pose graphs
- **Web Support:** All systems run on web (HTML5 Canvas/WebGL2)

---

## 18. QUICK REFERENCE BY PLAYABLE ADS TASK

| Task | Primary Systems | Secondary Systems |
|------|-----------------|-------------------|
| Add button to scene | UI Button, InputService, Tween | UITransform, Layout |
| Customize button via dashboard | Parameter system, SpriteParameter, ButtonParameter | Node hierarchy, UI components |
| Play button click sound | AudioService, AudioSource | ObjectPool, AsyncTask |
| Animate button on hover | Tween, Event system | Animation clips |
| Load CTA redirect | Parameter system, RedirectParameter, CTAService | DetectPlatform utility |
| Fade loading screen | Tween, Canvas | RenderPipeline (optional) |
| Particle burst on win | Particle system, ObjectPool | Audio for feedback |
| Track first touch | InputService, FirstInteractionSignal | GameLifecycleManager |
| Store game state | StateManager, component properties | Scheduler |
| Handle multi-network builds | SDK abstraction, SdkFactory | Build plugins, ConfigPath |

---

## 19. UNRESOLVED QUESTIONS

1. **Custom render pipeline adoption:** Should project explore CRP for advanced post-processing (bloom, blur)? Current standard rendering sufficient?
2. **Bundle splitting for large playables:** When should asset bundles be used instead of single bundle? Size threshold?
3. **Memory profiling tooling:** How to integrate browser DevTools profiler into CI/CD for playable validation?
4. **TypeScript strict mode:** Project uses `strict: false`. Should move to strict mode for type safety?
5. **Test coverage:** No test suite currently. What testing strategy for playable parameter system?
6. **Editor extension automation:** ConfigWatcher is manual scene script. Could be built as full editor plugin?
7. **SDK abstraction completeness:** Current adapter covers parameters. Should it also abstract analytics (ByteBrew)?

---

## 20. SOURCES & DOCUMENTATION

### Official Cocos Creator 3.8 Documentation
- [Cocos Creator 3.8 User Manual](https://docs.cocos.com/creator/3.8/manual/en/)
- [Cocos Creator 3.8 API Reference](https://docs.cocos.com/creator/3.8/api/en/)

### Core Systems
- [Animation System](https://docs.cocos.com/creator/3.8/manual/en/animation/)
- [Physics System (2D & 3D)](https://docs.cocos.com/creator/3.8/manual/en/physics/)
- [Particle System](https://docs.cocos.com/creator/3.8/manual/en/particle-system/index.html)
- [Audio System](https://docs.cocos.com/creator/3.8/manual/en/audio-system/overview.html)
- [Life Cycle Callbacks](https://docs.cocos.com/creator/3.8/manual/en/scripting/life-cycle-callbacks.html)
- [Event System](https://docs.cocos.com/creator/3.8/manual/en/engine/event/)
- [Scheduler](https://docs.cocos.com/creator/3.8/manual/en/scripting/scheduler.html)
- [Tween System](https://docs.cocos.com/creator/3.8/manual/en/tween/index.html)

### UI & Rendering
- [UI System Overview](https://docs.cocos.com/creator/3.8/manual/en/ui-system/components/editor/safearea.html)
- [ScrollView Component](https://docs.cocos.com/creator/3.8/manual/en/ui-system/components/editor/scrollview.html)
- [EditBox Component](https://docs.cocos.com/creator/3.8/manual/en/ui-system/components/editor/editbox.html)
- [RichText Component](https://docs.cocos.com/creator/3.8/manual/en/ui-system/components/editor/richtext.html)
- [SafeArea Component](https://docs.cocos.com/creator/3.8/manual/en/ui-system/components/editor/safearea.html)
- [Render Pipeline Overview](https://docs.cocos.com/creator/3.8/manual/en/render-pipeline/overview.html)
- [Custom Render Pipeline (CRP)](https://docs.cocos.com/creator/3.8/manual/en/render-pipeline/custom-pipeline.html)

### Asset Management
- [Asset Manager](https://docs.cocos.com/creator/3.8/manual/en/asset/asset-manager.html)
- [Asset Bundles](https://docs.cocos.com/creator/3.8/manual/en/asset/bundle.html)
- [Dynamic Asset Loading](https://docs.cocos.com/creator/3.8/manual/en/asset/dynamic-load-resources.html)

### Build & Networking
- [Custom Build Plugins](https://docs.cocos.com/creator/3.8/manual/en/editor/publish/custom-build-plugin.html)
- [Custom Build Templates](https://docs.cocos.com/creator/3.8/manual/en/editor/publish/custom-project-build-template.html)
- [HTTP Requests](https://docs.cocos.com/creator/3.8/manual/en/advanced-topics/http.html)
- [WebSocket](https://docs.cocos.com/creator/3.8/manual/en/advanced-topics/websocket-introduction.html)

### Skeletal Animation
- [Spine Animation](https://docs.cocos.com/creator/3.8/manual/en/asset/spine.html)
- [DragonBones Animation](https://docs.cocos.com/creator/3.8/manual/en/asset/dragonbones.html)

### Performance & Profiling
- [Performance Profiler](https://docs.cocos.com/creator/3.8/manual/en/advanced-topics/profiler.html)
- [Memory Leak Detection](https://docs.cocos.com/creator/3.8/manual/en/advanced-topics/memory-leak-detector.html)

### Playable Ads Resources
- [Cocos Playable Ads Forum](https://forum.cocosengine.org/t/create-playeable-ads-with-cocos/56859)
- [Multi-Network Playable Ads Tool](https://smartad.pro/en/cocos_playable)
- [Guide to Building Playable Ads with Cocos Creator](https://playbuild.pro/guide-to-building-playable-ads-using-cocos-creator/)

---

**Document Status:** Complete research compilation | **Reviewed:** 2026-03-12 14:37 UTC
