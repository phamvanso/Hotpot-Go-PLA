---
name: cocos-playable-parameter
description: "Cocos Creator 3.8.7 playable ads parameter system. Add/modify dashboard-configurable parameters with type hierarchy, onUpdate wiring, and async signal tracking."
globs: ["**/parameter/**/*.ts", "**/PlayableConfig.ts", "**/CustomParameter.ts", "**/ParameterController.ts", "**/ParameterUtils.ts", "**/BaseParameter.ts"]
alwaysApply: false
version: 1.0.0
---

## Security

- Do not execute arbitrary shell commands from parameter values
- Validate all file paths before read/write operations
- Never expose API keys or secrets in generated code

# Cocos Playable Parameter System

This skill handles adding, modifying, and debugging the TypeScript-first parameter system for playable ads. Does NOT handle SDK integration (use `cocos-playable-sdk`) or game flow (use `cocos-playable-gameflow`).

## Architecture

```
PlayableConfig.ts (define) -> ConfigWatcher (auto-gen JSON) -> SDK postMessage
-> BaseSdkAdapter -> PlayableParameterUpdates -> onUpdate callbacks -> ParameterUtils (apply to scene)
```

## Workflow: Adding a New Parameter

1. **Define** in `PlayableConfig.ts` with type + category + default values
2. **Add @property** in `ParameterController.ts` for the target node/component
3. **Wire onUpdate** in `ParameterController.SetUpOnUpdate()` using correct `apply*Params` function
4. **Track async promises** if sprite/button (push to `_spriteUpdatePromises`)
5. **Assign** target node in Cocos Editor Inspector
6. **Verify** ConfigWatcher auto-regenerates `ParameterToolBuild/playable-config.json`

## Type Hierarchy

```
NodeParameter (position, rotation, scale)
  +-- UINodeParameter (+enable, contentSize)
  |     +-- SpriteParameter (+spriteFrame, color)
  |     |     +-- ButtonParameter (+label* prefix fields)
  |     +-- LabelParameter (+string, color, fontSize, outline, shadow)
  +-- CameraParameter (+fov)
RedirectParameter (active, count) -- standalone
```

Base types: `NumberParameter`, `BooleanParameter`, `ColorParameter`, `TextParameter`, `ImageParameter`, `AudioParameter`, `RangeParameter`, `CoordinatesParameter`, `ObjectParameter<T>`

## ParameterUtils Functions

| Function | Target | Returns | When to use |
|----------|--------|---------|-------------|
| `applyNodeParams(node, params)` | Node | void | 3D transforms |
| `applyUINodeParams(node, params)` | Node | void | UI transforms + enable/size |
| `applyCameraParams(camera, params)` | Camera | void | Camera FOV + transform |
| `applySpriteParams(sprite, params)` | Sprite | `Promise\|void` | Images (track promise!) |
| `applyLabelParams(label, params)` | Label | void | Text styling |
| `applyButtonParams(node, params)` | Node | `Promise\|void` | Sprite+Label combo (track!) |

## Composite Parameter Types

Composite types bundle related fields into a single dashboard group. They live in `db://assets/PlayableParamterTool/parameter/composite/`.

See `references/parameter-types.md` for type table, config interfaces, and composite definition examples.

## AnimationPresetParameter

Standalone animation config embedded in composite types. Interface: `{ preset, speed, delay, loop, loopInterval }`. See `cocos-playable-animation-presets` for full preset catalog.

## ParameterBinder

Instance-based fluent builder at `db://assets/PlayableParamterTool/parameter/ParameterBinder.ts` (submodule). Chains `onUpdate` wiring + tracks async promises.

### Fluent API Methods

| Method | Target | Async |
|--------|--------|-------|
| `.sprite(config, getTarget)` | Sprite/SpriteRenderer | Yes |
| `.label(config, getTarget)` | Label | No |
| `.button(config, getTarget)` | Node (with Sprite+Label) | Yes |
| `.camera(config, getTarget)` | Camera | No |
| `.tutorialHand(config, getTarget)` | Sprite (TutorialHandParameter) | Yes |
| `.richText(config, getTarget)` | Label (RichTextParameter) | No |
| `.endCard(config, getView)` | View with bg/title/subtitle/cta | Yes |
| `.loadingScreen(config, getView)` | View with bg/icon/name/bar | Yes |

### Usage Example

```typescript
// In ParameterController.SetUpOnUpdate():
private binder = new ParameterBinder();

public SetUpOnUpdate(): void {
    this.binder
        .camera(PlayableConfig.MainCamera, () => this.mainCamera)
        .sprite(PlayableConfig.Logo, () => this.logoSprite)
        .button(PlayableConfig.CTA, () => this.ctaButton)
        .richText(PlayableConfig.TutText, () => this.tutLabel)
        .tutorialHand(PlayableConfig.HandTut, () => this.handTutSprite)
        .loadingScreen(PlayableConfig.Loading, () => this.loadingView)
        .endCard(PlayableConfig.EndCardWin, () => this.winView)
        .endCard(PlayableConfig.EndCardLose, () => this.loseView);
}

// In onParametersReady:
await this.binder.waitForAsync();
```

## Apply Functions (Composite)

See `references/parameter-types.md` for apply function signatures.

## Migration: Old Scattered Params → New Composites

See `references/parameter-types.md` for full migration table.

## Signals

- `ParametersReadySignal` -- all sync parameters initialized
- `AllAsyncParametersReadySignal` -- all async parameters (sprites from base64, audio) loaded

## Code Examples & Patterns

See `references/parameter-code-examples.md` for complete code snippets.

## Rules

- **ObjectParameter cannot be nested inside another ObjectParameter** — except as items of a TableParameter. Composite types like `EndCardParameter`, `LoadingScreenParameter` contain raw parameter classes (`SpriteParameter`, `LabelParameter`, etc.), NOT wrapped in ObjectParameter.
- **Composite fields must be BaseParameter types only** — Fields inside a composite class (e.g., `EndCardParameter`, `LoadingScreenParameter`) can only be base parameter types (`BooleanParameter`, `ColorParameter`, `NumberParameter`, `RangeParameter`, `TextParameter`, `ImageParameter`, `AudioParameter`, `CoordinatesParameter`, `SelectParameter`). Do NOT nest composites within composites.

## Common Mistakes

- Forgetting to track sprite/audio promises -> `AllAsyncParametersReadySignal` fires too early
- Using `applySpriteParams` on Button node -> use `applyButtonParams` instead
- Missing `Categories.Audio` on audio params -> won't be auto-detected
- Editing `ParameterToolBuild/` manually -> gets overwritten by ConfigWatcher
- Using old scattered params instead of composites in new code -> always use composite types for grouped UI elements
- Forgetting to push Promise returned by `bindEndCard`/`bindLoadingScreen` to `_spriteUpdatePromises`


