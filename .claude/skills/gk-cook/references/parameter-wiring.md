# gk:cook — Parameter Wiring Patterns

## Standard Pattern

```typescript
// PlayableConfig.ts
export class PlayableConfig {
  static myValue: number = 1.0;

  static parameters = {
    myValue: {
      type: 'number',
      default: 1.0,
      onUpdate: (value: number) => {
        PlayableConfig.myValue = value;
        // Apply to scene nodes here
      }
    }
  };
}
```

## Wiring Checklist
- [ ] Parameter defined in `PlayableConfig.ts`
- [ ] `onUpdate` callback applies value to scene nodes
- [ ] `ConfigWatcher` in editor mode regenerates JSON
- [ ] Dashboard reflects new parameter (slider/toggle/color)
- [ ] Test via Simulator: change value → scene updates live

## Common Gotchas
- `onUpdate` not called if JSON not regenerated after adding parameter
- Node references must be cached in `onLoad`, not in `onUpdate`
- Array parameters need spread: `[...value]` to avoid reference sharing
