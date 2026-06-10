# Docs Init Workflow — Create Initial Doc Structure

## When to Use

New playable ad project with no `docs/` directory, or docs structure is missing key files.

## Step 1: Create Directory Structure

```
docs/
├── code-standards.md
├── system-architecture.md
├── project-changelog.md
├── development-roadmap.md
├── codebase-summary.md
└── wiki/
    ├── parameter-system.md
    ├── sdk-integration.md
    └── game-flow.md
```

## Step 2: Populate Each File

### code-standards.md
- TypeScript conventions (strict: false, ES2017 target)
- Naming: camelCase params, PascalCase classes, kebab-case files
- Import rules: `db://` for cross-submodule, relative for same-module
- No hardcoded values — use PlayableConfig parameters

### system-architecture.md
- Single scene: `scene/MainScene.scene`
- Key singletons: GameView, AudioService, CTAService, SignalBus, ParameterController
- Submodule structure: PLAGameFoundation, PlayableParamterTool
- Parameter flow diagram: PlayableConfig → ConfigWatcher → JSON → onUpdate → scene

### project-changelog.md
- Header: `# Changelog` + project name
- Initial entry: `## [Unreleased]` section
- Format: conventional changelog (Added / Changed / Fixed / Removed)

### development-roadmap.md
- Phase 1: Core game loop
- Phase 2: Parameter system wiring
- Phase 3: SDK integration
- Phase 4: Polish + size audit

### codebase-summary.md
- Project: name, Cocos version (3.8.7), design resolution (1080×1920)
- SDK targets: list ad networks
- Key entry points: MainScene components, GameView

### wiki/parameter-system.md
- List all PlayableConfig parameters with type, purpose, default
- Document onUpdate wiring per parameter

### wiki/sdk-integration.md
- Adapter list (TheOne, Voodoo, etc.)
- CTA flow, postMessage format
- STORE_LINK setup

### wiki/game-flow.md
- State machine: Loading → FTUE → Gameplay → Win/Lose → EndCard
- Signal flow between states
- View lifecycle

## Step 3: Verify

- All files created and non-empty
- `codebase-summary.md` reflects actual project (not template placeholders)
