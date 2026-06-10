# PlayableAdsTemplate — Project Overview & PDR

## Project Definition

**PlayableAdsTemplate** is a production-ready Cocos Creator 3.8.7 template for building **playable ads** (HTML5 interactive ads) that:
- Run inside iframes on ad networks (TheOne, Voodoo, custom networks)
- Receive configurable parameters from ad dashboards via `postMessage`
- Redirect to app store on CTA (Call-to-Action) click
- Load in under 5 seconds on 3G with bundle under 10MB

**Target Users**: Game studios, indie developers, ad agencies building fast, configurable playable ads.

---

## Functional Requirements

### FR-1: Dashboard Parameter System
- **Requirement**: All gameplay/UI parameters must be configurable from ad dashboard without code changes
- **Implementation**: TypeScript-first parameter definition in `PlayableConfig.ts` → auto-generated JSON schema → SDK injects values at runtime
- **Categories**: Audio, UI positioning/colors, CTA buttons, loading screen, tutorial settings, end card content, volumes
- **Acceptance Criteria**:
  - Parameter types: number ranges, colors, sprites, labels, buttons, audio, camera, redirects
  - Changes in `PlayableConfig.ts` auto-generate `playable-config.json` (via ConfigWatcher)
  - Dashboard ingests JSON, sends parameter updates via `postMessage`
  - Game applies parameter values to scene nodes without restart

### FR-2: Multi-Network SDK Support
- **Requirement**: Support multiple ad networks with single game codebase (no SDK-specific branching)
- **Current SDKs**: TheOne Studio, Voodoo
- **Implementation**: `BaseSdkAdapter` interface + `SdkFactory` pattern + `CURRENT_SDK` constant
- **Acceptance Criteria**:
  - Game code has zero SDK-specific conditionals (all via `BaseSdkAdapter`)
  - Switching SDKs = change one constant, rebuild
  - All adapters implement: parameter updates, CTA redirect, analytics hooks

### FR-3: Game Flow States
- **Requirement**: Manage ad lifecycle from load to CTA click
- **States**: Loading → FTUE (optional tutorial) → Gameplay → Win/Lose → CTA
- **Transitions**: Automatic or triggered by game logic
- **Loading Phase**:
  - Show progress bar
  - Wait for all parameters ready (sync + async)
  - Fade out smoothly
- **End Phase**: Show win/lose view with audio, then CTA button
- **Acceptance Criteria**:
  - `LoadingView` waits for `AllAsyncParametersReadySignal` before proceeding
  - `GameView` manages state transitions via `onWin()`, `onLose()`, `startGame()`
  - CTA click detects platform (iOS/Android) and redirects to store link

### FR-4: Input Handling
- **Requirement**: Capture and route touch events to gameplay
- **Gestures**: Tap, swipe, drag (configurable thresholds)
- **First Interaction**: Detect first touch to unlock audio on iOS
- **Acceptance Criteria**:
  - `InputService` fires `TapSignal`, `SwipeSignal`, `DragSignal`, `FirstInteractionSignal` via SignalBus
  - All gestures configurable (swipe distance, tap duration, velocity thresholds)
  - Audio plays only after first interaction on mobile

### FR-5: Audio Management
- **Requirement**: Background music + sound effects with pooling, debouncing, volume control
- **Features**:
  - Music queuing (multiple tracks play sequentially)
  - SFX debouncing (same sound won't play twice within 100ms)
  - Object pooling of AudioEmitter nodes
  - Per-category volume control (music vs SFX)
- **Acceptance Criteria**:
  - `AudioService.playMusic()` and `playSfx()` work across all SDKs
  - SFX pool pre-warmed during loading
  - Volume/mute state persists during gameplay

### FR-6: UI Management
- **Requirement**: Manage screens (full-page views) and popups (overlays) with lifecycle
- **Components**:
  - Loading screen with progress bar
  - End card views (win/lose) with CTA button
  - Optional FTUE screen
  - Toast notifications (debug, info messages)
- **Acceptance Criteria**:
  - Views show/hide with fade transitions
  - Parameters wired to UI labels, buttons, sprites
  - CTA button click routes through `CTAService`

### FR-7: Object Pooling
- **Requirement**: Avoid GC spikes from frequent instantiation/destruction
- **Usage**: Projectiles, particles, UI popups, audio emitters
- **Features**: Pool pre-loading during load phase, categorized pools, recycling
- **Acceptance Criteria**:
  - `ObjectPoolManager.spawn()` returns pre-allocated object or creates new if pool empty
  - `ObjectPoolManager.recycle()` resets object state and returns to pool
  - No `new Node()` or `instantiate()` during gameplay (only during load)

### FR-8: Asset Management
- **Requirement**: Load and cache game assets (prefabs, sprites, audio) efficiently
- **Features**: Promise-based loading, caching, reference counting, preloading
- **Directory Structure**:
  - `resources/` — Runtime-loaded (audio, prefabs)
  - `game-assets/` — Static scene references (sprites, effects, materials)
- **Acceptance Criteria**:
  - `AssetsManager.loadPrefab()`, `loadSprite()`, `loadAudio()` work with caching
  - Preload multiple assets in parallel during loading phase
  - No redundant loads (cached)

### FR-9: Game Signals (SignalBus)
- **Requirement**: Decouple components via type-safe event bus
- **Features**: Constructor-based signal types, `subscribe()`, `fire()`, `waitFor()` async
- **Acceptance Criteria**:
  - All cross-module communication via `SignalBus.fire(signal)` (never direct calls)
  - Signals are plain TypeScript classes with typed properties
  - Subscribers automatically unsubscribe on `onDestroy()`
  - `waitFor()` works for sequential async flows

### FR-10: Build & Size Optimization
- **Requirement**: Playable ad bundle < 10MB, loads < 5 seconds on 3G
- **Tools**: Express-based analyzer at `tools/optimize-size/` shows breakdown
- **Best Practices**:
  - Use `resources/` for async-loaded assets
  - Compress sprites/audio (WebP, MP3)
  - Tree-shake unused framework modules
  - Pre-warm pools during load (not during gameplay)
- **Acceptance Criteria**:
  - Bundle size tracked post-build
  - Analysis tool shows top contributors (prefabs, audio, textures)

---

## Non-Functional Requirements

### NFR-1: Performance
- **Target**: 60 FPS on mid-range Android devices (Snapdragon 630+)
- **Constraints**:
  - Max 2000 active nodes per frame
  - Object pool size limits to prevent memory bloat
  - Audio emitter pool: 8 concurrent sounds
- **Metrics**: Monitor via Cocos profiler; alert if FPS drops below 45

### NFR-2: Memory
- **Target**: < 100MB peak usage on mobile
- **Constraints**:
  - 50MB loaded assets + 50MB runtime structures
  - Object pools pre-warm at load, no growth during gameplay
- **Metrics**: Measure via DevTools memory profiler

### NFR-3: Compatibility
- **Browsers**: Safari 13+ (iOS), Chrome 80+ (Android)
- **Devices**: iPhone 8+, Android 8.0+ (API 26)
- **Networks**: Works on 3G (1Mbps), tested on WiFi
- **Orientation**: Portrait only (1080x1920 fixed)

### NFR-4: Maintainability
- **Code Standards**:
  - Max 200 lines per file (split into modules)
  - SOLID principles: SRP, OCP, LSP, ISP, DIP
  - No SDK-specific conditionals (use polymorphism)
  - Type-safe TypeScript (no `any`, no untyped signals)
- **Documentation**: System design + per-feature README + inline comments for complex logic

### NFR-5: Security
- **No Secrets**: API keys, store links, credentials in `constant.ts` → environment variables at build time
- **Input Validation**: SDK parameter payloads validated before applying
- **XSS Protection**: Parameter values sanitized before rendering in UI
- **HTTPS**: All network calls over HTTPS

### NFR-6: Testability
- **Unit Tests**: Framework modules (SignalBus, AsyncTask, ObjectPool) have 80%+ coverage
- **Integration**: Game flow tests via Playwright (browser automation)
- **Accessibility**: Load times measured; bundle size tracked

---

## Architecture Decisions

### AD-1: Parameter-Driven Configuration
**Decision**: All dashboard params in single TypeScript file → auto-generated JSON schema

**Rationale**:
- Single source of truth (no sync issues between TS and JSON)
- IDE autocomplete for developers
- Type-safe parameter access
- Auto-generation prevents manual errors

**Trade-off**: ConfigWatcher runs in editor only (slower initial setup, but zero runtime overhead)

### AD-2: SDK Abstraction via Polymorphism
**Decision**: `BaseSdkAdapter` interface with per-network implementations, no conditionals in game code

**Rationale**:
- Zero SDK knowledge required in gameplay code
- Adding new SDKs = new adapter class (Open/Closed principle)
- Easier to test (mock adapter)
- Reduces coupling between game logic and ad networks

**Trade-off**: Slight performance overhead from dynamic dispatch (negligible)

### AD-3: Signal Bus for All Cross-Module Communication
**Decision**: Use SignalBus exclusively (never direct imports between modules)

**Rationale**:
- Decoupling enables parallel development
- Easier to test individual modules
- Signals are documentation (what events does system emit?)
- `waitFor()` enables sequential async flows

**Trade-off**: Slightly more verbose than direct calls, but prevents circular dependencies

### AD-4: Object Pooling Mandatory for All Dynamic Objects
**Decision**: Pre-allocate pools during load, spawn/recycle during gameplay (never `new Node()`)

**Rationale**:
- Eliminates GC spikes during gameplay
- Predictable memory footprint
- Faster spawn (reuse instead of allocate)

**Trade-off**: Requires pool size estimation; under-allocation causes performance hit

### AD-5: Single Scene Architecture
**Decision**: One `MainScene.scene` with dynamic node creation (no scene changes)

**Rationale**:
- Playable ads are self-contained; no multi-scene flows
- Faster transitions (no scene unload/load)
- Simpler lifecycle management

**Trade-off**: All UI hierarchy managed programmatically (no scene file organization)

### AD-6: No Linting, No Test CLI
**Decision**: Compilation happens inside Cocos Editor; no CLI build/test commands

**Rationale**:
- Cocos Editor is source of truth for asset references
- TypeScript errors caught by editor
- No extra tooling to maintain

**Trade-off**: Developers must open Editor for development (can't use pure CLI)

---

## Dependencies

### External Libraries
- `bytebrew-web-sdk` — Analytics integration (optional)
- `@types/node` — Type definitions

### Framework (PLAGameFoundation Submodule)
- SignalBus, AsyncTask, ObjectPool, GameLifecycle
- AudioService, InputService, UIManager, AssetsManager
- StateManager, FlyingAnimation, ToastController, Utilities

### Ad Network SDKs (Pluggable)
- TheOne Studio SDK (default)
- Voodoo SDK (example)

---

## Acceptance Criteria (Sprint Demo)

### Baseline (Always Present)
- [ ] Game loads in under 5 seconds on 3G simulator
- [ ] Bundle size < 10MB (after minification)
- [ ] All parameters configurable without code changes
- [ ] CTA click redirects to correct app store link (iOS/Android)
- [ ] No console errors or warnings

### Feature-Specific (Per Playable)
- [ ] Win/lose conditions correctly detected
- [ ] Input handling responds to all gestures (tap, swipe, drag)
- [ ] Audio plays correctly (BGM + SFX) on first touch
- [ ] UI updates reflect parameter changes (colors, positions, text)
- [ ] 60 FPS sustained during main gameplay loop

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Bundle Size | < 10MB | Post-build file size |
| Load Time | < 5 seconds (3G) | Network throttle test |
| Frame Rate | 60 FPS sustained | Cocos profiler (main loop) |
| Memory Peak | < 100MB | DevTools memory tab |
| Parameter Flexibility | 95%+ of dashboard configs | Test coverage |
| CTA Success Rate | 100% | Manual testing across SDKs |
| Code Coverage | 80%+ (framework) | Jest/NUnit reports |

---

## Timeline & Milestones

### Phase 1: Foundation (Complete)
- [x] Base Cocos template setup
- [x] Parameter system (PlayableConfig + ConfigWatcher)
- [x] SDK abstraction (BaseSdkAdapter + SdkFactory)
- [x] GameView state machine
- [x] PLAGameFoundation framework
- [x] LoadingView + EndCardView

### Phase 2: Polish & Optimization
- [ ] Minification + tree-shaking optimization
- [ ] Bundle size reduction (< 10MB target)
- [ ] Performance profiling + bottleneck fixes
- [ ] Cross-browser testing (Safari, Chrome)
- [ ] Cross-device testing (iOS, Android)

### Phase 3: Documentation & Training
- [ ] System architecture docs (this document)
- [ ] Per-feature guides (parameter system, SDK abstraction, signals)
- [ ] Playable ad template examples (2-3 game genres)
- [ ] Team onboarding video

### Phase 4: Maintenance
- [ ] Community feedback integration
- [ ] Bug fixes + performance monitoring
- [ ] SDK updates (new ad networks)
- [ ] Framework enhancements (UX improvements)

---

## Known Limitations & Future Work

### Current Limitations
1. **Single Scene Only**: No multi-scene flows (by design for playable ads)
2. **Portrait Orientation Only**: 1080x1920 fixed (landscape not supported)
3. **No Offline Support**: Requires network for parameter updates + redirects
4. **Editor-Only ConfigWatcher**: Can't update params at runtime from code
5. **iOS Audio Unlock**: Requires user interaction before audio plays (browser limitation)

### Future Enhancements
1. **More SDKs**: Integration with IronSource, AppLovin, other ad networks
2. **A/B Testing**: Built-in parameter variants for split testing
3. **Analytics Events**: Pre-built events (start, win, lose, click) to dashboard
4. **Video Ads**: Support for video playable ads (MRAID integration)
5. **CLI Tools**: Standalone build + optimization scripts (no Editor required)
6. **Monetization SDK**: In-app purchase support for playable ads that convert to purchases

---

## Stakeholders & Responsibilities

| Role | Responsibilities |
|------|------------------|
| **Game Developer** | Implement game-specific logic, add signals, integrate with GameView |
| **Framework Maintainer** | Update PLAGameFoundation, ensure backward compatibility |
| **SDK Integrator** | Add new `BaseSdkAdapter` implementations for new ad networks |
| **QA** | Cross-device/browser testing, performance profiling |
| **DevOps** | Jenkins build pipeline, artifact storage, deployment |

---

## References

- [CLAUDE.md](../CLAUDE.md) — Development patterns, skills, agents
- [system-design.md](./system-design.md) — Architecture deep dive
- [system-design-template.md](./system-design-template.md) — Template for game-specific docs
- [system-design-example.md](./system-design-example.md) — Full example (HexaPixel Smash)
- PLAGameFoundation README — Framework module guide
- PlayableParamterTool README — Parameter system details
