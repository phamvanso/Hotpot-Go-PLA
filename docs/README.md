# PlayableAdsTemplate Documentation

Complete documentation for the PlayableAdsTemplate project — a production-ready Cocos Creator 3.8.7 template for building playable ads with parameter-driven configuration, multi-network SDK support, and comprehensive game framework.

## Quick Navigation

### For Architecture & Design

Start here to understand how the system works:

1. **[system-design.md](./system-design.md)** — Architecture Overview (402 LOC)
   - 4-layer system architecture diagram
   - Core components: parameter system, SDK abstraction, game flow, framework services
   - Data flow diagrams (startup, gameplay, win/lose)
   - Module boundaries and SOLID principles
   - Development workflow patterns

### For Requirements & Product

Start here to understand project scope and success criteria:

2. **[project-overview-pdr.md](./project-overview-pdr.md)** — Product Development Requirements (355 LOC)
   - Project definition and vision
   - 10 functional requirements (parameter system, SDK support, game flow, etc.)
   - 6 non-functional requirements (performance, memory, security, etc.)
   - 6 architecture decisions with trade-offs
   - Acceptance criteria and success metrics
   - Timeline and stakeholder responsibilities

### For Code Development

Start here when writing code:

3. **[code-standards.md](./code-standards.md)** — Code Standards & Patterns (787 LOC)
   - Complete codebase structure
   - TypeScript configuration and naming conventions
   - File size limits and organization
   - SOLID principles and module communication rules
   - Parameter system standards
   - Signal creation and usage patterns
   - UI, audio, and object pool standards
   - 12-point code review checklist

### For Codebase Understanding

Start here to explore what exists:

4. **[codebase-summary.md](./codebase-summary.md)** — Codebase Analysis (470 LOC)
   - Overview of all 5 submodules
   - PLAGameFoundation (11 framework subsystems)
   - PlayableParamterTool (parameter system & SDK abstraction)
   - Game-specific scripts (19 main files)
   - Asset organization (static vs runtime-loaded)
   - Build and size optimization
   - File statistics and distribution

### Templates & Examples

Reference these when creating game-specific documentation:

5. **[system-design-template.md](./system-design-template.md)** — Architecture Template (411 LOC)
   - Template structure for documenting new playables
   - Sections: Gameplay, Module Architecture, Communication Flow, Class Summary, Signal Contracts, Level Data
   - Copy this template when starting a new playable ad project

6. **[system-design-example.md](./system-design-example.md)** — Full Example (365 LOC)
   - Complete example: HexaPixel Smash playable ad
   - Demonstrates all sections from the template
   - Real gameplay descriptions, module breakdown, signal flows
   - Reference when documenting your own playable

---

## Documentation Map

```
docs/
├── README.md (this file)           ← Start here for navigation
│
├── ARCHITECTURE & DESIGN
│   ├── system-design.md            ← How the system works
│   ├── project-overview-pdr.md     ← What we're building & why
│   └── code-standards.md           ← How to build it
│
├── CODEBASE REFERENCE
│   └── codebase-summary.md         ← What exists in the code
│
└── TEMPLATES & EXAMPLES
    ├── system-design-template.md   ← Template for new playables
    └── system-design-example.md    ← Example: HexaPixel Smash
```

---

## How to Use This Documentation

### Onboarding New Developer

1. Read [system-design.md](./system-design.md) (15 min) — Understand architecture
2. Read [code-standards.md](./code-standards.md) (30 min) — Learn coding rules
3. Read [codebase-summary.md](./codebase-summary.md) (15 min) — Explore what exists
4. Check [CLAUDE.md](../CLAUDE.md) (5 min) — AI development guidance
5. Start coding with 12-point checklist from code-standards.md

### Making Architecture Decisions

1. Reference [system-design.md](./system-design.md) for current patterns
2. Check [project-overview-pdr.md](./project-overview-pdr.md) for architecture decisions (AD-1 through AD-6)
3. Consult SOLID section in [code-standards.md](./code-standards.md)
4. Look at [system-design-example.md](./system-design-example.md) for real-world implementation

### Writing Code

1. Check [code-standards.md](./code-standards.md) for naming, structure, patterns
2. Review anti-patterns section (what NOT to do)
3. Use 12-point code review checklist before pushing
4. Keep file sizes under 200 LOC (hard limit 300)
5. Always communicate via SignalBus (never direct imports)

### Creating a New Playable Ad

1. Copy [system-design-template.md](./system-design-template.md) to `docs/[your-game]-system-design.md`
2. Fill in each section (Gameplay, Modules, Signals, Parameters)
3. Keep it under 800 LOC per file
4. Reference [system-design-example.md](./system-design-example.md) for examples
5. Link from main docs/README.md

### Optimizing Performance/Size

1. Check "Build & Size Optimization" in [system-design.md](./system-design.md)
2. See "Object Pool Standards" in [code-standards.md](./code-standards.md)
3. Run post-build analyzer from [codebase-summary.md](./codebase-summary.md)
4. Review "Common Mistakes" in [code-standards.md](./code-standards.md)

---

## Key Concepts

### Parameter System (Dashboard-Driven Configuration)

Everything configurable from the ad dashboard without code changes.

**Files**: `PlayableConfig.ts` (define) → `playable-config.json` (auto-generate) → Dashboard (configure) → SDK (send) → Game (apply)

See: [system-design.md § Parameter System](./system-design.md#1-parameter-system-core-innovation)

### SDK Abstraction (Multi-Network Support)

Support multiple ad networks (TheOne, Voodoo, etc.) with zero SDK-specific code.

**Pattern**: `BaseSdkAdapter` (interface) ← `TheOneSdkAdapter` (implementation) ← `VoodooSdkAdapter` (implementation)

See: [system-design.md § SDK Abstraction](./system-design.md#2-sdk-abstraction)

### Game Flow (Ad Lifecycle)

**States**: Loading → FTUE → Gameplay → Win/Lose → CTA (redirect to store)

**Managed by**: `GameView` singleton + `LoadingView` + `EndCardView` (WinView/LoseView)

See: [system-design.md § Game Flow](./system-design.md#3-game-flow-ui-lifecycle)

### Framework Services (Reusable Components)

**11 subsystems** in PLAGameFoundation:
- SignalBus (type-safe pub/sub)
- AudioService (music + SFX)
- InputService (touch gestures)
- ObjectPoolManager (spawn/recycle)
- AsyncTask (async utilities)
- StateManager (FSM)
- UIManager (screens/popups)
- And 4 more...

See: [system-design.md § Framework Services](./system-design.md#4-framework-services-plagamefoundation)

### SignalBus (Cross-Module Communication)

**Rule**: All cross-module communication ONLY via SignalBus. Never import modules directly.

**Pattern**:
```typescript
// Define signal
class MySignal { constructor(public data: Type) {} }

// Subscribe
SignalBus.instance.subscribe(MySignal, handler);

// Fire
SignalBus.instance.fire(new MySignal(data));
```

See: [code-standards.md § Signal Definitions](./code-standards.md#signal-definitions)

### Object Pooling (Performance)

**Rule**: All dynamic objects (bullets, particles, UI) spawned from pre-warmed pools.

**Benefits**: No GC spikes, predictable memory, faster spawning

See: [code-standards.md § Object Pool Standards](./code-standards.md#object-pool-standards)

---

## Quick Reference

### Common Tasks

| Task | Document | Section |
|------|----------|---------|
| Add a new parameter | code-standards.md | Parameter System Standards |
| Add audio (music/SFX) | code-standards.md | Audio Standards |
| Create a signal | code-standards.md | Signal Definitions |
| Optimize bundle size | codebase-summary.md | Common Tasks |
| Scale UI for different resolutions | codebase-summary.md | Scene Structure |
| Detect iOS vs Android | system-design.md | CTA Redirect |
| Understand data flow | system-design.md | Data Flow section |

### Critical Rules (Never Violate)

| Rule | Why | Reference |
|------|-----|-----------|
| Keep files under 200 LOC (max 300) | Readability, maintainability | code-standards.md |
| Use SignalBus for all cross-module communication | Eliminates coupling, circular deps | code-standards.md § Module Communication |
| Always unsubscribe from signals in onDestroy() | Prevent memory leaks | code-standards.md |
| Never hardcode store links | Enables configuration | code-standards.md § Constants |
| Use ObjectPoolManager for all dynamic objects | Prevent GC spikes | code-standards.md |
| No SDK-specific conditionals | Violates Open/Closed principle | code-standards.md |
| SOLID principles mandatory | Code quality, maintainability | code-standards.md |
| Keep docs in sync with code | Critical enforcement rule | project-overview-pdr.md |

### Code Review Checklist

Before pushing code:
- [ ] Type annotations on all public methods/properties
- [ ] File size < 200 LOC (hard limit 300)
- [ ] Zero `any` types
- [ ] Signal subscriptions cleaned up in onDestroy()
- [ ] No SDK-specific conditionals
- [ ] No `new Node()` during gameplay (use pool)
- [ ] Parameters wired via ParameterController
- [ ] Constants in constant.ts, not hardcoded
- [ ] Imports organized correctly
- [ ] No console.log() (use structured logging)
- [ ] Documentation for complex logic
- [ ] All tests passing

Full checklist: [code-standards.md § Code Review Checklist](./code-standards.md#code-review-checklist)

---

## Related Documentation

- **[CLAUDE.md](../CLAUDE.md)** — AI development guidance, project skills (playable-developer, playable-reviewer agents), development workflow
- **[PLAGameFoundation README](../CocosPlayableAdsTemplate/assets/PLAGameFoundation/README.md)** — Framework module guide
- **[PlayableParamterTool README](../CocosPlayableAdsTemplate/assets/PlayableParamterTool/README.md)** — Parameter system details
- **[Game Architecture Example](./system-design-example.md)** — Full HexaPixel Smash example

---

## Contributing to Documentation

### When You Update Code

If your code change affects:
- Architecture → Update [system-design.md](./system-design.md)
- Code patterns → Update [code-standards.md](./code-standards.md)
- Requirements → Update [project-overview-pdr.md](./project-overview-pdr.md)
- Codebase structure → Update [codebase-summary.md](./codebase-summary.md)

**Critical Rule**: Documentation is part of the deliverable. A code change is not complete until related docs are updated.

### Documentation Standards

- **Keep files under 800 LOC** — Split if approaching limit
- **Use clear headings** — Use H2-H4 for structure
- **Link between docs** — Use relative paths (`./file.md`)
- **Provide examples** — Code examples for every pattern
- **Explain trade-offs** — Why decisions were made (not just what)
- **Focus on clarity** — Optimize for reader understanding

---

## Version & Status

**Last Updated**: 2026-03-15

**Status**: Complete and production-ready

**Cocos Creator Version**: 3.8.7

**TypeScript Target**: ES2017

**Team**: All developers should review these docs

---

## Quick Links

- [Architecture Overview](./system-design.md)
- [Requirements & PDR](./project-overview-pdr.md)
- [Code Standards](./code-standards.md)
- [Codebase Summary](./codebase-summary.md)
- [New Playable Template](./system-design-template.md)
- [Example Playable](./system-design-example.md)
- [Project CLAUDE.md](../CLAUDE.md)
- [Framework README](../CocosPlayableAdsTemplate/assets/PLAGameFoundation/README.md)

---

## Questions?

- **Architecture questions** → See [system-design.md](./system-design.md)
- **Code style questions** → See [code-standards.md](./code-standards.md)
- **Development workflow** → See [CLAUDE.md](../CLAUDE.md)
- **What exists in code** → See [codebase-summary.md](./codebase-summary.md)
- **Requirements & scope** → See [project-overview-pdr.md](./project-overview-pdr.md)

---

**Happy developing! 🎮**
