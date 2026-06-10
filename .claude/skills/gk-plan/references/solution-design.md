# Solution Design — Cocos Playable Ad Considerations

## Parameter Design

Every user-facing value must be a PlayableConfig parameter (SSOT):
- Name: camelCase, no spaces, descriptive (`buttonColor` not `color1`)
- Type: match dashboard control (`boolean` = toggle, `number` = slider, `string` = text, `Color` = picker)
- Add `@range(min, max)` for sliders; `@step(n)` for integer steps
- Each parameter needs an `onUpdate` callback that modifies the scene immediately

```typescript
buttonScale: {
  value: 1.0,
  onUpdate: (val) => { GameView.instance.ctaButton.node.setScale(val, val, val); }
}
```

## SDK Compatibility

Any feature touching CTA or postMessage:
- Must work with all registered adapters (TheOne, Voodoo, etc.)
- Test in mock adapter (dev) and verify postMessage format for each target network
- Never hardcode ad-network-specific behavior — use adapter abstraction

## Single-Scene Constraint

No scene loading — all views live in `MainScene.scene`:
- New views: add as child nodes, show/hide via `node.active`
- Use `GameView` to coordinate view transitions
- SignalBus for decoupled communication between views

## PLAGameFoundation-First Rule

For each new component, ask: "Does PLAGameFoundation already do this?"
- Object pooling → `ObjectPoolManager` (never `cc.instantiate` in loops)
- Delayed execution → `AsyncTask` (never `setTimeout`)
- State tracking → `StateManager` (never ad-hoc boolean flags)
- Events → `SignalBus` (never direct callbacks between unrelated components)

## Size Budget Per Feature

Document in plan:
```
New assets:   +XX KB (sprites/audio)
New scripts:  ~negligible
Total delta:  +XX KB
Budget used:  XX / 5000 KB
```

If feature pushes over budget: plan size-audit phase.

## Import Path Rules

| Import Type | Use |
|---|---|
| Within `assets/scripts/` | Relative path |
| From `PLAGameFoundation/` | `db://assets/PLAGameFoundation/...` |
| From `PlayableParamterTool/` | `db://assets/PlayableParamterTool/...` |
| Between top-level `assets/` dirs | `db://assets/...` |
