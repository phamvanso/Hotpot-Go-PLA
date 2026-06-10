# Signal Debugging — SignalBus Subscription and Fire Order

## Symptom: Signal Fired But Handler Not Called

### Trace Chain

```
SignalBus.instance.fire(signal) → subscriber callbacks → handler logic
```

**Step 1: Verify subscription exists**
```typescript
// Check: is subscribe() called before fire()?
SignalBus.instance.subscribe(MySignal, this.onMySignal, this);
```
Subscription must happen in `onLoad` or `start` — before any signal fires.

**Step 2: Verify signal type matches exactly**
- Subscriber and firer must use the same signal class
- Common mistake: importing signal from different path (relative vs `db://`)

**Step 3: Verify `this` context**
- Third arg to `subscribe()` is the `thisArg` — must be the component instance
- Missing `thisArg` = `this` is undefined in handler

**Step 4: Check unsubscribe timing**
- If `unsubscribe()` called too early (e.g., in `onDisable`), signals after disable are lost
- Move unsubscribe to `onDestroy` unless intentional

## Symptom: Signal Handler Called Multiple Times

- Component subscribing in `onEnable` without unsubscribing in `onDisable`
- Fix: symmetric subscribe/unsubscribe pairs

```typescript
onEnable() { SignalBus.instance.subscribe(MySignal, this.handler, this); }
onDisable() { SignalBus.instance.unsubscribe(MySignal, this.handler, this); }
```

## Symptom: Signal Not Received Across Submodules

- `db://` import required when SignalBus or signal classes are in PLAGameFoundation
- Check: both files import SignalBus from the same resolved path
- Wrong: mixing `db://assets/PLAGameFoundation/...` with relative `../../PLAGameFoundation/...`

## Async Signal Patterns

- `await SignalBus.instance.waitFor(MySignal)` — resolves on next fire
- If using CancellationToken, check token is not already cancelled before await
