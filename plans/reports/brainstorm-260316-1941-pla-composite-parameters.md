# Brainstorm: PLA Composite Parameter System

**Date:** 2026-03-16
**Status:** Agreed
**Branch:** develop

---

## Problem Statement

Current parameter system has powerful primitives (16 types in submodule) but project-level composites are limited to basic node/sprite/label wrappers. Every new PLA re-declares the same boilerplate (logo, CTA, tutorial, loading, endcard). UA team can't control animations, must ask devs to add parameters. `onUpdate` wiring is repetitive (~70 lines of copy-paste promise tracking).

**Goal:** Create PLA-specific composite parameter types that UA can configure from the dashboard without developer involvement for common patterns.

---

## Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Scope | Submodule (PlayableParamterTool) | All PLA projects benefit automatically |
| Animation control | Presets + tuning (speed, delay, loop) | UA flexibility without code complexity |
| Composites | All 4: TutorialHand, EndCard, LoadingScreen, RichText | Full coverage of common PLA patterns |
| Auto-wiring | Both helper functions + fluent registry | Helpers as building blocks, registry as sugar |
| Animation runtime | PLAGameFoundation | Clean separation: config (ParamterTool) vs execution (Foundation) |
| EndCard design | Single EndCardParameter, instantiate twice | DRY — same structure, different defaults |
| Migration | Move ALL existing composites to submodule | Single source of truth for all parameter types |

---

## Architecture Design

### Layer Separation

```
PlayableParamterTool (config data)     PLAGameFoundation (runtime execution)
┌─────────────────────────────┐       ┌──────────────────────────────┐
│ BaseParameter.ts (primitives)│       │ AnimationPresetPlayer.ts     │
│ NodeComposites.ts (existing) │       │   ├── TapPreset              │
│ PLAComposites.ts (NEW)       │──────>│   ├── BouncePreset           │
│ ParameterApply.ts (MOVED)    │       │   ├── FadePreset             │
│ ParameterBinder.ts (NEW)     │       │   ├── SlidePreset            │
└─────────────────────────────┘       │   ├── TypewriterPreset       │
                                       │   └── SwipePreset            │
Project (values only)                  └──────────────────────────────┘
┌─────────────────────────────┐
│ PlayableConfig.ts (defaults) │
│ ParameterController.ts (wire)│
└─────────────────────────────┘
```

### File Organization (Submodule)

```
PlayableParamterTool/parameter/
├── BaseParameter.ts           # KEEP — 16 primitive types
├── ParameterCustomType.ts     # KEEP — RangeParameterType, FormattedTextParameterType
├── NodeComposites.ts          # MOVED from project — Node, UINode, Sprite, Label, Button, Camera, Redirect
├── NodeCompositeConfigs.ts    # MOVED from project — NodeConfig, UINodeConfig, SpriteConfig, etc.
├── PLAComposites.ts           # NEW — AnimationPreset, TutorialHand, RichText, EndCard, LoadingScreen
├── PLACompositeConfigs.ts     # NEW — config interfaces for PLA composites
├── ParameterApply.ts          # MOVED from project — applyNodeParams, applySpriteParams, etc. + NEW apply functions
├── ParameterBinder.ts         # NEW — helper functions + fluent ParameterBinder class
└── index.ts                   # Barrel export
```

---

## New Composite Types

### 1. AnimationPresetParameter (foundation for all animated composites)

```
AnimationPresetParameter
├── preset: SelectParameter     # dropdown: 'none', 'bounce', 'pulse', 'fadeIn', 'slideUp', 'tap', 'swipe', 'typewriter'
├── speed: RangeParameter       # 0.1 — 5.0, step 0.1 (multiplier)
├── delay: RangeParameter       # 0 — 10s, step 0.1
├── loop: BooleanParameter      # repeat animation?
└── loopInterval: RangeParameter # 0 — 10s between loops
```

Config interface:
```typescript
interface AnimationPresetConfig {
    preset?: string;        // defaults to 'none'
    speed?: number;         // defaults to 1.0
    delay?: number;         // defaults to 0
    loop?: boolean;         // defaults to false
    loopInterval?: number;  // defaults to 0
}
```

Available presets per context:
- **Tutorial hand:** none, tap, swipe-left, swipe-right, swipe-up, swipe-down, hold, drag, bounce, pulse
- **Text entrance:** none, fadeIn, slideUp, slideDown, typewriter, scaleIn
- **Text exit:** none, fadeOut, slideUp, scaleOut
- **EndCard:** none, fadeIn, slideUp, scaleIn, bounceIn

### 2. TutorialHandParameter

```
TutorialHandParameter extends SpriteParameter
├── [inherited] enable, position, rotation, scale, contentSize, spriteFrame, color
└── animation: AnimationPresetParameter    # tap, swipe, bounce, etc.
```

Config:
```typescript
interface TutorialHandConfig extends SpriteConfig {
    animation?: AnimationPresetConfig;
}
```

Dashboard UX — collapsible group:
```
▼ Hand Tutorial
  ☑ Enable
  Position: (0, 0)
  Content Size: (200, 200)
  Sprite Frame: [upload]
  Color: #FFFFFF
  ▼ Animation
    Preset: [tap ▾]
    Speed: ━━━━━●━━━ 1.0
    Delay: ━●━━━━━━━ 0.3s
    ☑ Loop
    Loop Interval: ━━●━━━━ 1.5s
```

### 3. RichTextParameter

```
RichTextParameter extends LabelParameter
├── [inherited] enable, position, rotation, scale, contentSize, string, color, fontSize, lineHeight, bold, italic, underline, outline, shadow
├── entranceAnimation: AnimationPresetParameter    # fadeIn, slideUp, typewriter
├── exitAnimation: AnimationPresetParameter        # fadeOut, slideUp
└── autoHideDelay: RangeParameter                  # 0 = don't hide, >0 = seconds
```

Config:
```typescript
interface RichTextConfig extends LabelConfig {
    entranceAnimation?: AnimationPresetConfig;
    exitAnimation?: AnimationPresetConfig;
    autoHideDelay?: number;    // 0 = no auto-hide
}
```

Use cases: tutorial text, floating tips, countdown text, achievement popups.

### 4. EndCardParameter (grouped)

```
EndCardParameter
├── background: SpriteParameter          # full-screen bg image + color
├── title: RichTextParameter             # "You Win!" with entrance anim
├── subtitle: RichTextParameter          # optional secondary text
├── ctaButton: ButtonParameter           # "Install Now" / "Retry"
└── entranceAnimation: AnimationPresetParameter  # overall card entrance
```

Config:
```typescript
interface EndCardConfig {
    background?: SpriteConfig;
    title?: RichTextConfig;
    subtitle?: RichTextConfig;
    ctaButton?: ButtonConfig;
    entranceAnimation?: AnimationPresetConfig;
}
```

Replaces: current `EndCardWinCTA` / `EndCardLoseCTA` (bare ButtonParameter).

### 5. LoadingScreenParameter (grouped)

```
LoadingScreenParameter
├── backgroundColor: ColorParameter
├── icon: SpriteParameter                # app icon / game logo
├── gameName: LabelParameter             # game title text
├── progressBarColor: ColorParameter     # fill color
└── progressBarBgColor: ColorParameter   # track color
```

Config:
```typescript
interface LoadingScreenConfig {
    backgroundColor?: string;
    icon?: SpriteConfig;
    gameName?: LabelConfig;
    progressBarColor?: string;
    progressBarBgColor?: string;
}
```

Replaces: current `LoadingBackgroundColor` + `LoadingIcon` + `LoadingGameName` (3 separate params).

---

## Auto-Wiring System

### Helper Functions (building blocks)

```typescript
// ParameterBinder.ts — individual helpers
export function bindSprite(
    config: ObjectParameter<SpriteParameter>,
    getTarget: () => Sprite | SpriteRenderer | null,
    promises: Promise<void>[]
): void {
    config.onUpdate = (data) => {
        const target = getTarget();
        if (!target) return;
        const p = applySpriteParams(target, data.parameters);
        if (p) promises.push(p);
    };
}

export function bindLabel(
    config: ObjectParameter<LabelParameter>,
    getTarget: () => Label | null
): void {
    config.onUpdate = (data) => {
        const target = getTarget();
        if (!target) return;
        applyLabelParams(target, data.parameters);
    };
}

export function bindButton(
    config: ObjectParameter<ButtonParameter>,
    getTarget: () => Node | null,
    promises: Promise<void>[]
): void { ... }

export function bindCamera(
    config: ObjectParameter<CameraParameter>,
    getTarget: () => Camera | null
): void { ... }
```

### Fluent Registry (sugar)

```typescript
export class ParameterBinder {
    private _asyncPromises: Promise<void>[] = [];

    sprite(config, getTarget): this { bindSprite(config, getTarget, this._asyncPromises); return this; }
    label(config, getTarget): this { bindLabel(config, getTarget); return this; }
    button(config, getTarget): this { bindButton(config, getTarget, this._asyncPromises); return this; }
    camera(config, getTarget): this { bindCamera(config, getTarget); return this; }

    // NEW composite binders
    endCard(config, getView): this { ... }
    loadingScreen(config, getView): this { ... }
    tutorialHand(config, getSprite): this { ... }
    richText(config, getLabel): this { ... }

    async waitForAsync(): Promise<void> {
        await Promise.all([...this._asyncPromises]);
        this._asyncPromises = [];
    }
}
```

### Before vs After (ParameterController)

**BEFORE** (~70 lines):
```typescript
SetUpOnUpdate(): void {
    PlayableConfig.Logo.onUpdate = (data) => {
        const promise = applySpriteParams(this.logoSprite, data.parameters);
        if (promise) this._spriteUpdatePromises.push(promise);
    };
    PlayableConfig.CTA.onUpdate = (data) => {
        const promise = applyButtonParams(this.ctaButton, data.parameters);
        if (promise) this._spriteUpdatePromises.push(promise);
    };
    PlayableConfig.Tut.onUpdate = (data) => {
        applyLabelParams(this.tutLabel, data.parameters);
    };
    // ... 50 more lines of identical patterns ...
}
```

**AFTER** (~15 lines):
```typescript
private binder = new ParameterBinder();

SetUpOnUpdate(): void {
    this.binder
        .camera(PlayableConfig.MainCamera, () => this.mainCamera)
        .sprite(PlayableConfig.Logo, () => this.logoSprite)
        .button(PlayableConfig.CTA, () => this.ctaButton)
        .label(PlayableConfig.Tut, () => this.tutLabel)
        .tutorialHand(PlayableConfig.HandTut, () => this.handTutSprite)
        .loadingScreen(PlayableConfig.Loading, () => this.loadingView)
        .endCard(PlayableConfig.EndCardWin, () => this.winView)
        .endCard(PlayableConfig.EndCardLose, () => this.loseView);

    this.setupAudioParamUpdates();
}

private async onParametersReady() {
    await this.binder.waitForAsync();
    SignalBus.instance.fire(new AllAsyncParametersReadySignal());
}
```

---

## PlayableConfig Before vs After

**BEFORE** (scattered):
```typescript
LoadingBackgroundColor: new ColorParameter("...", "#4A9FF8", Categories.Loading),
LoadingIcon: new ObjectParameter<SpriteParameter>("...", new SpriteParameter({...}), Categories.Loading),
LoadingGameName: new ObjectParameter<LabelParameter>("...", new LabelParameter({...}), Categories.Loading),
EndCardWinCTA: new ObjectParameter<ButtonParameter>("...", new ButtonParameter({...}), Categories.EndCardWin),
EndCardLoseCTA: new ObjectParameter<ButtonParameter>("...", new ButtonParameter({...}), Categories.EndCardLose),
HandTut: new ObjectParameter<SpriteParameter>("...", new SpriteParameter({...}), Categories.Tutorial),
Tut: new ObjectParameter<LabelParameter>("...", new LabelParameter({...}), Categories.Tutorial),
```

**AFTER** (grouped composites):
```typescript
Loading: new ObjectParameter<LoadingScreenParameter>("Loading Screen",
    new LoadingScreenParameter({
        backgroundColor: "#4A9FF8",
        icon: { position: {x:0, y:120}, contentSize: {x:200, y:200}, spriteFrame: "" },
        gameName: { position: {x:0, y:319}, string: "Game", labelColor: "#FFFFFF", fontSize: 60 },
        progressBarColor: "#FFFFFF",
        progressBarBgColor: "#333333",
    }), Categories.Loading),

EndCardWin: new ObjectParameter<EndCardParameter>("Win EndCard",
    new EndCardParameter({
        background: { spriteFrame: "", spriteColor: "#000000CC" },
        title: { string: "You Win!", labelColor: "#FFD700", fontSize: 48, entranceAnimation: { preset: 'scaleIn' } },
        ctaButton: { string: "Continue", labelColor: "#FFFFFF", spriteColor: "#FF5500", fontSize: 40 },
        entranceAnimation: { preset: 'slideUp', speed: 1.2 },
    }), Categories.EndCardWin),

EndCardLose: new ObjectParameter<EndCardParameter>("Lose EndCard",
    new EndCardParameter({
        background: { spriteFrame: "", spriteColor: "#000000CC" },
        title: { string: "Try Again!", labelColor: "#FF4444", fontSize: 48 },
        ctaButton: { string: "Retry", labelColor: "#FFFFFF", fontSize: 40 },
        entranceAnimation: { preset: 'fadeIn' },
    }), Categories.EndCardLose),

HandTut: new ObjectParameter<TutorialHandParameter>("Hand Tutorial",
    new TutorialHandParameter({
        position: {x:0, y:0}, contentSize: {x:200, y:200}, spriteFrame: "",
        animation: { preset: 'tap', speed: 1.0, loop: true, loopInterval: 1.5 },
    }), Categories.Tutorial),

TutText: new ObjectParameter<RichTextParameter>("Tutorial Text",
    new RichTextParameter({
        position: {x:0, y:200}, string: "Tap to play!", labelColor: "#FFFFFF", fontSize: 32,
        entranceAnimation: { preset: 'fadeIn', delay: 0.5 },
        autoHideDelay: 3,
    }), Categories.Tutorial),
```

---

## Animation Runtime (PLAGameFoundation)

```
PLAGameFoundation/animations/
├── AnimationPresetPlayer.ts    # static: play(node, presetConfig) → Tween
└── presets/
    ├── PresetRegistry.ts       # maps preset name → play function
    ├── TapPreset.ts            # hand press down/up tween
    ├── SwipePreset.ts          # hand move in direction
    ├── BouncePreset.ts         # scale punch
    ├── PulsePreset.ts          # opacity pulse
    ├── FadePreset.ts           # fadeIn/fadeOut
    ├── SlidePreset.ts          # slideUp/slideDown
    ├── ScalePreset.ts          # scaleIn/scaleOut
    └── TypewriterPreset.ts     # character-by-character reveal
```

Each preset is a pure function: `(node: Node, config: AnimationPresetConfig) → Tween<Node>`.

`AnimationPresetPlayer.play()` looks up preset by name, applies speed/delay/loop config, returns the Tween for external control.

Integrates with existing `JuiceKit` tweens where possible (scalePunch, shake already exist).

---

## Migration Plan (High Level)

### Phase 1: Move existing composites to submodule
- Move `CustomParameter.ts` → `PlayableParamterTool/parameter/NodeComposites.ts`
- Move `ParameterConfig.ts` → `PlayableParamterTool/parameter/NodeCompositeConfigs.ts`
- Move `ParameterUtils.ts` → `PlayableParamterTool/parameter/ParameterApply.ts`
- Update imports in project (use `db://assets/PlayableParamterTool/...` paths)
- No logic changes — pure move

### Phase 2: Add AnimationPresetParameter + ParameterBinder
- Create `AnimationPresetParameter` in submodule
- Create `ParameterBinder` (helpers + fluent registry)
- Refactor `ParameterController` to use binder (reduce boilerplate)

### Phase 3: Add PLA composites
- `TutorialHandParameter` = SpriteParameter + AnimationPresetParameter
- `RichTextParameter` = LabelParameter + entrance/exit animation + autoHideDelay
- `EndCardParameter` = background + title + subtitle + ctaButton + entrance animation
- `LoadingScreenParameter` = backgroundColor + icon + gameName + progressBar colors

### Phase 4: Animation runtime in Foundation
- Create `AnimationPresetPlayer` + individual preset implementations
- Wire animation playback into `applyTutorialHandParams`, `applyRichTextParams`, `applyEndCardParams`

### Phase 5: Update PlayableConfig + ParameterController
- Replace scattered params with grouped composites
- Update ConfigWatcher JSON generation if needed

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Submodule versioning | Breaking change for existing PLAs | Phase 1 is pure refactor, no logic change. Existing PLAs update imports only. |
| Dashboard nesting depth | Deep nesting (EndCard > title > entranceAnimation > preset) may confuse UA | Test with actual dashboard. Keep max 3 levels. |
| Animation preset naming | Preset names become API — can't rename easily | Define preset enum in submodule, not magic strings. |
| ConfigWatcher JSON generation | New composite types need JSON schema support | ConfigWatcher already handles ObjectParameter nesting. Test with new types. |
| Over-engineering | 4 new composites + binder + animation system is a lot | Phased rollout. Phase 1-2 are low risk. Phase 3-4 can be scoped per-PLA. |

---

## Success Metrics

1. **UA autonomy**: UA can configure tutorial hand animation, endcard layout, loading screen, text animations from dashboard — no dev tickets needed
2. **Boilerplate reduction**: ParameterController wiring goes from ~70 lines to ~15 lines
3. **Consistency**: All PLAs use same composite types → consistent dashboard UX across games
4. **Speed**: New PLA setup time for parameters reduced (copy PlayableConfig template, tweak defaults)

---

## Unresolved Questions

1. **ConfigWatcher**: Does the JSON generator in editor handle nested `ObjectParameter<EndCardParameter>` where EndCardParameter itself contains `ObjectParameter<RichTextParameter>`? Need to verify 3-level nesting.
2. **Voodoo SDK compatibility**: Do Voodoo's dashboard parameter types support the nesting depth we're proposing? TheOne's does, but need to verify Voodoo.
3. **Animation preset extensibility**: Should game-specific presets be addable at project level, or only submodule presets? (e.g., a game-specific "wobble" animation)
4. **ProgressBar implementation**: LoadingScreenParameter includes progressBar colors, but the actual ProgressBar node/component structure varies per PLA. How tightly should we couple this?
