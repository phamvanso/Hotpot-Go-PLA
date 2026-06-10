# Composite Parameter Systems in Playable Ads & Game Development
## Industry Standards & Best Practices Research

**Research Date:** 2026-03-16
**Researcher:** Agent (claude-haiku-4-5)
**Scope:** Playable ad platforms, composite parameters, animation presets, type-safe configs, validation patterns

---

## Executive Summary

Configurable parameter systems are critical infrastructure in playable ads and game development. Industry analysis reveals three converging approaches:

1. **Playable Ad Platforms** (Luna, Mintegral, Facebook, Google) support flat parameter structures with basic types (color, bool, int, float, string, enum) in JSON configurations
2. **Game Engines** (Unity, Unreal, Godot) use hierarchical parameter grouping with editor UI exposure via metadata decorators
3. **Modern Configuration Libraries** (Zod, typescript-json-schema) enable bidirectional type-safety between TypeScript code and JSON schemas

**Key Finding:** The PlayableAdsTemplate's **composite parameter pattern** (bundling related fields like position, color, text into reusable parameter types) aligns with industry best practices but goes beyond typical ad platform limitations. This positions the template as an advanced configuration system suitable for complex playable ads.

---

## 1. Playable Ad Platforms: Parameter System Architecture

### 1.1 Luna Playgrounds (Most Detailed Spec)

Luna uses a **playground.json** configuration file with structured field metadata:

```json
{
  "title": "Game Name",
  "icon": null,
  "fields": {
    "ControllerName": {
      "parameterName": {
        "title": "Display Name",
        "type": "color|enum|boolean|int32|vector3|string",
        "defaultValue": [value],
        "section": "Category",
        "order": 1,
        "localization": 0,
        "options": {}
      }
    }
  },
  "assets": {},
  "sections": []
}
```

**Supported Types:**
- **color** - RGBA arrays (e.g., `[1.0, 0.5, 0.0, 1.0]`)
- **enum** - Predefined option selection (stored in `options` object)
- **boolean** - True/false toggle
- **int32** - Integer range values
- **vector3** - 3D coordinates (position, scale, rotation)
- **string** - Plain text

**Key Features:**
- **Hierarchical organization** - Fields grouped by `ControllerName` (domain/concern)
- **Sections support** - Parameters can be grouped into collapsible UI sections
- **Metadata-driven** - `order`, `section`, `localization` enable dashboard rendering
- **Quick editing** - Playground interface auto-generates UI from JSON schema

**Constraint Patterns:** Not explicitly specified in Luna docs, but `options` object likely supports constraints (min/max for numeric, regex for string).

### 1.2 Mintegral & Meta (Facebook)

Limited parameter system documentation; emphasis on **file format & API compliance** over configuration schemas:

**Mintegral Requirements:**
- Single HTML file or ZIP archive (max 5MB)
- Must implement two APIs: `GameEnded()` callback + store click handler
- No explicit parameter dashboard system documented
- Testing via preview tool validates: file size, format, API presence

**Meta (Facebook) Requirements:**
- Single HTML file (max 2MB, portrait)
- All assets inline (JS, CSS, images as data URIs)
- Must call `FbPlayableAd.onCTAClick()` on CTA interaction
- No configurable parameter system; hardcoded values only

**Key Insight:** Ad networks beyond Luna offer **minimal parameter exposure** to dashboard users. Most require hardcoding or SDK postMessage for parameter updates.

### 1.3 Google Interactive Ads

Search results indicate **flexible layout support** but **no published parameter schema**. Configuration likely handled via:
- Direct HTML/JS editing
- Proprietary builder tools
- SDK postMessage protocol

---

## 2. Composite Parameter Patterns in Game Development

### 2.1 Component Pattern (Composition Over Inheritance)

**Industry Best Practice:** Use composition to bundle related fields rather than deep inheritance hierarchies.

**Game Engine Implementations:**

**Unity Component System:**
- Components are composable objects with data
- Each component has discrete responsibility
- Related fields (e.g., position, rotation, scale) grouped in Transform component
- Drawback: Limited reusability across component types; each component is monolithic

**Godot Resource System:**
- Resources inherit from base `Resource` class
- Properties exposed via `@export` decorators to Inspector
- Inspector automatically groups related properties (built-in grouping UI)
- Type-safe with GDScript's type hints

**Unreal Blueprint System:**
- Variables expose to editor via `Instance Editable` flag
- Can set `Category` metadata to group related variables in Details panel
- Support for nested structures (custom USTRUCT with grouped fields)
- Highly flexible: `EditAnywhere`, `Expose to Cinematics`, `Expose on Spawn` flags

### 2.2 Composite Design Pattern for Configuration

**Problem:** How to handle complex objects like "ButtonParameter" that bundles position, color, label text, and label formatting?

**Solution Pattern (Recursive Composite):**
```
Parameter (base interface)
├── PrimitiveParameter (color, int, bool, string, enum)
├── VectorParameter (vector3, etc.)
└── CompositeParameter (contains other Parameters)
    ├── NodeParameter (position, rotation, scale)
    ├── UINodeParameter extends NodeParameter (+ enable, size)
    ├── SpriteParameter extends UINodeParameter (+ spriteFrame, color)
    ├── ButtonParameter extends SpriteParameter (+ label fields)
    └── LabelParameter (+ text, color, fontSize, outline, shadow)
```

**Benefits:**
1. **Reusability** - ButtonParameter reuses UINodeParameter, SpriteParameter logic
2. **Single Responsibility** - Each parameter type handles one concern
3. **Hierarchical Dashboard** - Composite parameters render as nested UI sections
4. **Type Safety** - Compiler enforces correct field access per parameter type

**PlayableAdsTemplate Alignment:** The template's parameter system (NodeParameter → UINodeParameter → SpriteParameter → ButtonParameter hierarchy) **follows this best practice exactly**.

### 2.3 Parameter Grouping & Organization

**Game Maker Best Practice:**
- Prepare "Default" configuration with all assets categorized upfront
- Use texture groups, sprite groups, tileset groups to organize assets
- Group parameters by functional concern: camera, UI, gameplay, audio

**Unity Remote Config:**
- Plan Remote Config settings early during game design
- Group settings by: gameplay balance, monetization, content, features
- Use hierarchical naming: `gameplay.difficulty.scaling`, `ui.button.size`

**Key Pattern:** **Flat namespace with hierarchical naming convention** (dot notation) > deep nesting.

---

## 3. Animation Preset Systems

### 3.1 Industry Standard Animation Easing Curves

Most game engines + animation libraries support these **presets**:

**Basic Easing Modes:**
- **EaseIn** - Slow start, fast end (object accelerating)
- **EaseOut** - Fast start, slow end (object decelerating)
- **EaseInOut** - Slow start, fast middle, slow end (smooth curve)
- **Linear** - Constant speed (no easing)

**Advanced Presets:**
- **Spring** - Physics-based bounce (elastic overshoot)
- **Bounce** - Ball bounce effect (elastic with decay)
- **Elastic** - Rubber band snap
- **Pulse/Oscillate** - Repeating back-and-forth
- **Bezier Curves** - Custom control point curves

**Implementation in Game Engines:**

**GameMaker Animation Curve Library:**
- Pre-built Bezier curves in Curve Library
- Animators (Pulse, Oscillate, Bounce) with preset parameters
- Numeric animators with preset curve types

**GSAP (JavaScript):**
- 70+ built-in easing functions
- Custom bezier support
- Spring physics animators with configurable bounciness, stiffness

**Motion.dev (Modern Web):**
- 40+ easing presets
- Spring, velocity, damping configuration
- Curve visualization

### 3.2 Animation Preset Configuration Pattern

**Dashboard Exposure:**
```typescript
interface AnimationPreset {
  name: string;           // "slideIn", "popScale", "bounce"
  easingType: "linear" | "easeIn" | "easeOut" | "easeInOut" | "spring" | "custom";
  duration: number;       // milliseconds
  delay: number;          // milliseconds
  iterations: number;     // repeat count

  // Spring parameters (if easingType === "spring")
  springStiffness?: number;
  springDamping?: number;

  // Bezier control points (if easingType === "custom")
  controlPoint1?: [number, number];
  controlPoint2?: [number, number];
}
```

**Key Finding:** Animation presets require **composite parameter exposure** with conditional visibility:
- Show `springStiffness` only if `easingType === "spring"`
- Show `controlPoint1/2` only if `easingType === "custom"`
- Duration/delay always visible

---

## 4. Type-Safe Configuration Systems: TypeScript ↔ JSON Schema

### 4.1 Bidirectional Generation (Two Approaches)

**Approach A: TypeScript → JSON Schema**
- Use `typescript-json-schema` or `ts-json-schema-generator`
- Define types in TypeScript; auto-generate dashboard JSON schema
- Export to ad network platform as playground.json

**Approach B: Runtime Validation (Zod Pattern)**
```typescript
import { z } from 'zod';

const ColorParameterSchema = z.object({
  r: z.number().min(0).max(1),
  g: z.number().min(0).max(1),
  b: z.number().min(0).max(1),
  a: z.number().min(0).max(1),
});

const ButtonParameterSchema = z.object({
  position: z.object({ x: z.number(), y: z.number() }),
  color: ColorParameterSchema,
  labelText: z.string(),
  labelFontSize: z.number().min(8).max(128),
});

// At runtime: buttonParam gets validated + typed as ButtonParameter
const validated = ButtonParameterSchema.parse(dashboardData);
```

**Advantages of Zod over typescript-json-schema:**
1. **Runtime validation** - Detects invalid configs at runtime, not just compile time
2. **Custom error messages** - Can provide user-friendly validation feedback
3. **No build step** - Schema is executable code, not generated artifact
4. **Smaller payload** - Zod validators are typically smaller than generated schemas

**Disadvantages:**
1. **Boilerplate** - Must define schema alongside types
2. **Learning curve** - Zod API different from TypeScript type syntax

### 4.2 Tools in the Ecosystem

| Tool | Direction | Use Case |
|------|-----------|----------|
| `typescript-json-schema` | TS → JSON | Lightweight schema generation for dashboard |
| `ts-json-schema-generator` | TS → JSON | More feature-complete TS type support |
| `json-schema-to-typescript` | JSON → TS | Generate types from ad platform JSON schemas |
| `Zod` | Bidirectional | Runtime validation + type inference |
| `quicktype.io` | JSON → TS | Quick JSON schema → TypeScript conversion |

### 4.3 Best Practice: Single Source of Truth

**Recommended Pattern:**
```
TypeScript Source
    ↓
1. Auto-generate playground.json schema
2. Dashboard renders UI from schema
3. Dashboard exports parameter values as JSON
4. TypeScript loads JSON + validates with Zod/schema
5. Type-checked runtime access to parameters
```

**Ensures:** Consistency between dashboard UI and code; no schema drift.

---

## 5. Parameter Validation & Constraints

### 5.1 Constraint Types

**Numeric Constraints:**
- Min/max values (e.g., fontSize: 8–128)
- Step/precision (e.g., opacity: 0.1 increments)
- Integer vs. float

**String Constraints:**
- Regex pattern (e.g., email, phone)
- Length min/max
- Allowed characters (alphanumeric only)

**Enum Constraints:**
- Predefined option list
- Display labels vs. internal values

**Array Constraints:**
- Min/max length
- Element type constraints
- Duplicate behavior (allow/disallow)

**Cross-Parameter Constraints:**
- Conditional visibility (show B if A is enabled)
- Dependent validation (B must be > A)
- Mutual exclusivity (only one of A, B, C can be set)

### 5.2 Conditional Visibility Pattern

**Industry Implementation (FME, Foundry VTT, SpringBoot):**

```typescript
interface ParameterWithCondition {
  name: string;
  type: "bool" | "int" | "color" | "string";
  condition?: {
    dependsOn: string;        // parameter name
    operator: "===" | "!==" | ">" | "<" | "includes";
    value: any;
  };
}

// Example:
const animationParamaters = [
  { name: "easingType", type: "enum", options: ["linear", "spring", "custom"] },
  {
    name: "springStiffness",
    type: "float",
    condition: { dependsOn: "easingType", operator: "===", value: "spring" }
  },
  {
    name: "customBezierPoints",
    type: "json",
    condition: { dependsOn: "easingType", operator: "===", value: "custom" }
  }
];
```

**Dashboard Rendering:** Conditionally show/hide parameter UI fields based on condition evaluation.

**Cross-Parameter Validation:**
```typescript
// After all parameters loaded
validate(config) {
  if (config.endValue < config.startValue) {
    throw new ValidationError("endValue must be >= startValue");
  }
  if (config.duration < 100 && config.easingType === "spring") {
    console.warn("Short duration with spring easing may look jerky");
  }
}
```

### 5.3 Constraint Storage in JSON Schema

**JSON Schema with validation:**
```json
{
  "type": "object",
  "properties": {
    "fontSize": {
      "type": "integer",
      "minimum": 8,
      "maximum": 128,
      "default": 24,
      "title": "Font Size"
    },
    "easingType": {
      "enum": ["linear", "easeIn", "easeOut", "spring"],
      "default": "easeOut",
      "title": "Animation Easing"
    },
    "springStiffness": {
      "type": "number",
      "minimum": 0,
      "maximum": 500,
      "default": 170,
      "title": "Spring Stiffness",
      "condition": {
        "if": { "properties": { "easingType": { "const": "spring" } } },
        "then": { "required": ["springStiffness"] },
        "else": { "not": { "required": ["springStiffness"] } }
      }
    }
  }
}
```

---

## 6. Comparative Analysis: Platform Support Matrix

| Feature | Luna | Mintegral | Facebook | GameMaker | Unity | Unreal | Godot |
|---------|------|-----------|----------|-----------|-------|--------|-------|
| **Basic Types** | ✓ (6 types) | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ |
| **Composite Params** | ✗ (flat) | N/A | N/A | Limited | ✓ | ✓ | ✓ |
| **Groups/Categories** | ✓ (sections) | N/A | N/A | ✓ | ✓ | ✓ (category metadata) | ✓ |
| **Conditional Visibility** | ✗ | N/A | N/A | Limited | Limited | Via blueprints | Via custom inspector |
| **Type Safety** | ✗ (JSON only) | N/A | N/A | Limited | ✓ (via editor) | ✓ (via blueprints) | ✓ (GDScript types) |
| **Animation Presets** | ✗ | N/A | N/A | ✓ (curve library) | Partial (AnimationCurve) | ✓ (numeric animators) | ✓ (via tweens) |
| **Runtime Validation** | ✗ | N/A | N/A | Limited | ✓ (editor validation) | ✓ (blueprint validation) | ✓ (GDScript runtime) |

---

## 7. PlayableAdsTemplate Positioning

### 7.1 Architecture Assessment

The template's composite parameter system **exceeds typical playable ad platform capabilities**:

**Strengths:**
1. ✓ **Hierarchical parameter types** (NodeParameter → ButtonParameter) - not common in ad platforms
2. ✓ **Type-safe OnUpdate callbacks** - runtime validation via TypeScript
3. ✓ **Multi-SDK support** (TheOne, Voodoo) - abstraction layer handles platform differences
4. ✓ **Auto-generated playground.json** - ConfigWatcher keeps dashboard in sync
5. ✓ **Reusable parameter composition** - SpriteParameter, ButtonParameter share base implementations

**Limitations (vs. best practices):**
1. ✗ **No conditional visibility** - cannot show animation preset options only if animationType is set
2. ✗ **Limited constraint validation** - no min/max enforcement in PlayableConfig.ts
3. ✗ **No cross-parameter validation** - endValue must be > startValue not enforced
4. ✗ **No runtime error reporting** - invalid dashboard JSON not reported back to dashboard
5. ✗ **No animation preset system** - animationType is enum, but preset curve data not parameterized

### 7.2 Alignment with Industry Standards

| Pattern | Template Status | Industry Standard | Gap |
|---------|-----------------|-------------------|-----|
| **Composite parameters** | ✓ Implemented | ✓ Best practice | None |
| **Parameter grouping** | ✓ (Categories const) | ✓ Standard | None |
| **Type safety** | ✓ TypeScript types | ✓ Recommended | None |
| **Schema generation** | ✓ ConfigWatcher | ✓ Recommended | None |
| **Constraint validation** | ✗ | ✓ Best practice | Implement Zod/schema validation |
| **Conditional visibility** | ✗ | ✓ Emerging pattern | Implement condition metadata |
| **Animation presets** | ✗ Hardcoded enums | ✓ Standard in engines | Implement preset catalog |

---

## 8. Actionable Recommendations

### 8.1 Priority 1: Parameter Validation (High Impact)

**Action:** Integrate Zod for runtime validation of parameter values.

```typescript
// Add to PlayableConfig.ts
import { z } from 'zod';

const CameraParameterSchema = z.object({
  position: z.object({
    x: z.number().min(-1000).max(1000),
    y: z.number().min(-1000).max(1000),
    z: z.number().min(-1000).max(1000),
  }),
  fov: z.number().min(1).max(180),
});

// Validate at initialization
const cameraConfig = CameraParameterSchema.parse(playableConfig.camera);
```

**Benefit:** Catch invalid dashboard configs early, provide user feedback to dashboard, prevent runtime crashes.

**Effort:** 2-3 hours (schema definition + validation points).

---

### 8.2 Priority 2: Animation Preset System (Medium Impact)

**Action:** Extract animation parameters from hardcoded enums into a preset catalog.

```typescript
interface AnimationPreset {
  id: string;
  name: string;
  easingType: "linear" | "easeIn" | "easeOut" | "easeInOut" | "spring";
  duration: number;
  delay?: number;

  // Spring parameters
  springStiffness?: number;
  springDamping?: number;
}

const ANIMATION_PRESETS: Record<string, AnimationPreset> = {
  "slideIn": { id: "slideIn", name: "Slide In", easingType: "easeOut", duration: 300 },
  "popScale": { id: "popScale", name: "Pop Scale", easingType: "spring", duration: 500, springStiffness: 170 },
  "bounce": { id: "bounce", name: "Bounce", easingType: "easeInOut", duration: 400 },
};
```

**Benefit:** Non-developers can select presets from dashboard; easier to customize via parameters.

**Effort:** 4-5 hours (preset definitions + animation system integration).

---

### 8.3 Priority 3: Conditional Visibility Metadata (Medium Impact)

**Action:** Add condition metadata to parameter definitions; update dashboard rendering.

```typescript
interface ParameterCondition {
  dependsOn: string;
  operator: "===" | "!==" | ">" | "<" | "in";
  value: any;
}

interface ParameterConfig {
  // ... existing fields
  condition?: ParameterCondition;
}

// In AnimationParameter
{
  name: "springStiffness",
  type: "int32",
  defaultValue: 170,
  condition: {
    dependsOn: "easingType",
    operator: "===",
    value: "spring"
  }
}
```

**Benefit:** Cleaner dashboard UI; non-developers see only relevant parameters.

**Effort:** 3-4 hours (metadata + dashboard rendering logic).

---

### 8.4 Priority 4: Cross-Parameter Validation (Lower Impact)

**Action:** Implement validation hooks after all parameters initialized.

```typescript
function validateParameterDependencies(config: PlayableConfig): ValidationError[] {
  const errors: ValidationError[] = [];

  if (config.animationEndValue < config.animationStartValue) {
    errors.push({
      field: "animationEndValue",
      message: "Must be greater than or equal to startValue"
    });
  }

  if (config.buttonCTA.redirectCount > 0 && !config.buttonCTA.redirectURL) {
    errors.push({
      field: "redirectURL",
      message: "Required when redirectCount > 0"
    });
  }

  return errors;
}
```

**Benefit:** Prevent nonsensical parameter combinations.

**Effort:** 2-3 hours (validation logic).

---

### 8.5 Documentation & Skill Updates

**Action:** Update project skills to document composite parameter best practices.

Files to update/create:
- `.claude/skills/cocos-playable-parameter/SKILL.md` - Add sections on validation, animation presets, conditional visibility
- `docs/architecture/parameter-system.md` - Document the composite parameter hierarchy + industry alignment

---

## 9. Industry Best Practices Summary

### Design Principles

1. **Composition over Inheritance** - Use parameter hierarchies (NodeParameter → ButtonParameter) rather than deep class trees
2. **Single Responsibility** - Each parameter type has one concern; reuse via composition
3. **Type Safety at Compile & Runtime** - TypeScript for static types; Zod/schema for runtime validation
4. **Flat Namespace with Hierarchical Naming** - Use dot notation (`camera.position.x`) rather than deep nesting
5. **Metadata-Driven Dashboard Rendering** - JSON schema describes UI; dashboard auto-generates editor

### Validation Patterns

1. **Constraint Metadata** - min/max, regex, enum options stored in parameter definition
2. **Conditional Visibility** - Parameter appears only if dependency condition is met
3. **Cross-Parameter Constraints** - Validation runs after all parameters initialized
4. **Error Propagation** - Validation errors reported back to dashboard for correction

### Animation Presets

1. **Standard Easing Curves** - Linear, EaseIn/Out, Spring, Bounce, Custom
2. **Preset Catalog** - Named presets (slideIn, popScale, bounce) with baked parameters
3. **Curve Visualization** - Dashboard shows curve preview (if supported)
4. **Customization** - Allow override of duration, easing, delay per preset instance

---

## 10. Unresolved Questions

1. **Dashboard JSON Schema Versioning** - How to handle breaking changes in parameter structure (rename, type change) without breaking existing playables?
   - Recommended: Add `version` field to playground.json; implement migration logic
   - Industry practice: Semantic versioning + deprecation warnings

2. **Cross-Network Parameter Portability** - Parameters designed for Luna may not work on Facebook (no parameter system). How to handle network-specific overrides?
   - Recommend: Platform-specific parameter subsets with fallback defaults
   - Current template: Single PlayableConfig.ts; multi-SDK SDKAdapter masks differences

3. **Animation Curve Interpolation** - If exposing custom Bezier curves to dashboard, how to serialize/deserialize (JSON doesn't support functions)?
   - Recommend: Store control points as [number, number][] arrays; interpret at runtime
   - Alternative: String format like `cubic-bezier(0.25, 0.1, 0.25, 1.0)` (CSS standard)

4. **Parameter Access Control** - Should all parameters be exposed to all ad networks, or are some network-specific?
   - Current: Single config shared; SDKAdapter applies network logic
   - Recommend: Add `networks: ["theone", "voodoo"]` filter per parameter

5. **Real-Time Parameter Updates** - Can parameters be updated after game start (e.g., A/B test during playtest)?
   - Luna: postMessage protocol likely supports this
   - Recommend: Implement parameter change listeners + hot-reload pattern

---

## References

### Playable Ad Platforms
- [Luna Playgrounds Documentation](https://github.com/LunaCommunity/Playable-Examples) - playground.json specification
- [Mintegral Playable Ads Guide](https://adv-new.mintegral.com/doc/en/creatives/playable.html) - Mintegral specs
- [Meta (Facebook) Playable Ads Specs](https://www.facebook.com/business/help/412951382532338) - Facebook requirements

### Game Engine Parameter Systems
- [Unity Presets & Settings](https://docs.unity3d.com/Manual/Presets.html) - Parameter assets
- [Unreal Engine Blueprint Variables](https://docs.unrealengine.com/en-US/ProgrammingAndScripting/Blueprints/UserGuide/Variables/) - Expose to editor
- [Godot Inspector & Resources](https://docs.godotengine.org/en/stable/tutorials/editor/inspector_dock.html) - Type-safe properties

### Configuration & Validation
- [Zod Documentation](https://zod.dev/) - Runtime schema validation
- [TypeScript JSON Schema Generator](https://github.com/vega/ts-json-schema-generator) - Auto-generate schemas
- [JSON Schema Conditional Constraints](https://json-schema.org/draft/2020-12/json-schema-validation.html#rfc.section.6.3) - if/then/else validation

### Animation Systems
- [GSAP Easing Functions](https://gsap.com/docs/v3/Eases/) - 70+ presets
- [Easings.net](https://easings.net/) - Visual easing guide
- [GameMaker Animation Curves](https://manual.gamemaker.io/monthly/en/The_Asset_Editors/Animation_Curve_Properties/Animation_Curve_Library.htm) - Curve presets

### Design Patterns
- [Game Programming Patterns: Component](https://gameprogrammingpatterns.com/component.html) - Composition pattern
- [Composite Design Pattern in Game Development](https://medium.com/design-patterns-in-unity/composite-pattern-in-unity-5b023afd19cb) - Game design patterns

---

## Appendix: PlayableAdsTemplate Parameter Hierarchy (Current)

```
Parameter (interface)
├── ColorParameter
│   └── RangeParameter extends ColorParameter (HSV range controls)
├── ObjectParameter<T> (generic composite)
│   ├── CameraParameter (position, rotation, fov)
│   ├── NodeParameter (position, rotation, scale)
│   │   └── UINodeParameter (+ enable, contentSize)
│   │       ├── SpriteParameter (+ spriteFrame, color)
│   │       │   └── ButtonParameter (+ label text, label color, label fontSize)
│   │       └── LabelParameter (+ text, color, fontSize, outline, shadow)
│   └── RedirectParameter (active, count, URLs)
└── TweenableParameter (used for animation values)
```

**Assessment:** This hierarchy follows composite pattern best practices. Reuse is maximized; SpriteParameter reuses NodeParameter position/rotation/scale without duplication.

