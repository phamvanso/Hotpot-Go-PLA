# Workflow: PlayableConfig / onUpdate Issues

## Symptom: Parameter Change Has No Effect in Scene

### Quick Diagnosis

```
1. Is onUpdate defined in PlayableConfig.ts?
2. Is ConfigWatcher regenerating playable-config.json?
3. Is ParameterController initialized in scene?
4. Does onUpdate actually modify the target node?
```

## Fix Steps

**Step 1: Verify onUpdate wiring**
```typescript
// In PlayableConfig.ts — each parameter needs this
someParam: {
  value: 1.0,
  onUpdate: (val) => {
    // must reference actual scene node/component
    GameView.instance.someComponent.someProperty = val;
  }
}
```

**Step 2: Force ConfigWatcher regeneration**
- Open Cocos Editor
- Save `PlayableConfig.ts` (Ctrl+S triggers ConfigWatcher)
- Check `ParameterToolBuild/playable-config.json` — value should update

**Step 3: Verify ParameterController in scene**
- Open `MainScene.scene` in editor
- Find node with `ParameterController` component
- Confirm component is enabled and not null

**Step 4: Apply value on load**

`onUpdate` only fires when value changes. For initial state:
```typescript
onLoad() {
  // Apply current parameter value immediately
  this.onSomeParamUpdate(PlayableConfig.someParam.value);
}
```

## Symptom: Dashboard Slider Does Not Appear

- Parameter must be exported with correct decorator
- Check `PlayableConfig.ts` — parameter annotated with `@property`?
- Type must be one of: `boolean`, `number`, `string`, `Color`
- Rebuild: save file → ConfigWatcher auto-regenerates JSON

## Symptom: onUpdate Fires But Scene Does Not Change

- `GameView.instance` may be null at update time — add null guard
- Node may be inactive — check `node.active` before setting properties
- Component may be destroyed — check `isValid(component)`
