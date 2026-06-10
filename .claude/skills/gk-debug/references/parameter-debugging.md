# Parameter Debugging — PlayableConfig Trace

## Symptom: Parameter Not Updating in Scene

### Trace Chain (check in order)

```
PlayableConfig.ts → ConfigWatcher → playable-config.json → onUpdate callback → scene node
```

**Step 1: PlayableConfig.ts**
- Parameter defined with correct type?
- `onUpdate` callback wired?
- Callback actually modifies the target node/component?

**Step 2: ConfigWatcher / JSON**
- Open `ParameterToolBuild/playable-config.json` — does it contain the parameter?
- If not: open Cocos Editor with `ConfigWatcher` active, save `PlayableConfig.ts` to trigger regeneration

**Step 3: Dashboard**
- Open Dashboard in Editor simulator — does the parameter control appear?
- Toggle/slider visible = wiring is correct up to JSON
- No control = parameter not exported or wrong type annotation

**Step 4: onUpdate not firing**
- Add `console.log` at top of `onUpdate` to confirm it fires
- Common cause: `ParameterController.instance` not initialized before first update
- Check: `ParameterController` registered in scene? Component enabled?

## Symptom: Parameter Resets on Scene Reload

- `onUpdate` must re-apply current value — not just respond to changes
- Call `onUpdate(this.currentValue)` in `onLoad` / `start`

## Symptom: Wrong Type in Dashboard

| TypeScript Type | Dashboard Control |
|---|---|
| `boolean` | Toggle |
| `number` | Slider (add min/max) |
| `string` | Text input |
| `Color` | Color picker |

Mismatch = add `@range(min, max)` or `@step(n)` decorator to fix slider range.

## Common Gotchas

- Parameter name must be camelCase, no spaces, unique across PlayableConfig
- `db://` import required for cross-submodule references to ParameterController
- Never edit `playable-config.json` manually — it is auto-generated
