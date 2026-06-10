# Workflow: SignalBus Subscription Failures

## Symptom: Signal Fired But Handler Never Called

### Quick Diagnosis

```
1. Is subscribe() called before fire()?
2. Does signal class match exactly (same import path)?
3. Is thisArg correct (third argument to subscribe)?
4. Was unsubscribe() called too early?
```

## Fix Steps

**Step 1: Check subscription timing**
```typescript
// Wrong — subscribing after signal may already have fired
start() {
  doSomethingThatFiresSignal();
  SignalBus.instance.subscribe(MySignal, this.handler, this); // too late
}

// Correct — subscribe in onLoad before anything fires
onLoad() {
  SignalBus.instance.subscribe(MySignal, this.handler, this);
}
```

**Step 2: Verify signal class identity**
```typescript
// Both subscriber and firer must import from identical path
import { GameStartSignal } from 'db://assets/scripts/signals/GameStartSignal';
```
Mixed `db://` and relative imports resolve to different class objects → subscriber never matches.

**Step 3: Verify thisArg**
```typescript
// Missing thisArg — 'this' is undefined in handler
SignalBus.instance.subscribe(MySignal, this.handler);       // wrong

// Correct
SignalBus.instance.subscribe(MySignal, this.handler, this); // correct
```

**Step 4: Check premature unsubscribe**
```typescript
// Wrong — unsubscribing on disable misses signals while inactive
onDisable() { SignalBus.instance.unsubscribe(MySignal, this.handler, this); }

// Correct — unsubscribe only on destroy (unless intentional)
onDestroy() { SignalBus.instance.unsubscribe(MySignal, this.handler, this); }
```

## Symptom: Handler Called Multiple Times

Subscribe in `onLoad`/`onEnable` without balancing unsubscribe:
```typescript
onEnable()  { SignalBus.instance.subscribe(MySignal, this.handler, this); }
onDisable() { SignalBus.instance.unsubscribe(MySignal, this.handler, this); }
```

## Symptom: waitFor Never Resolves

- Signal may fire before `waitFor` is called
- Check: is CancellationToken already cancelled?
- Add timeout: `await SignalBus.instance.waitFor(MySignal, token)` with token that has a deadline
