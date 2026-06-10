# SDK Debugging — SdkFactory, CTA, postMessage

## Symptom: CTA Tap Does Nothing

### Trace Chain

```
User tap → CTAService.redirectToStore() → SdkAdapter.onCTA() → postMessage → ad network
```

**Step 1: Verify CTAService is wired**
```typescript
// Must be called on tap — check tap handler
CTAService.instance.redirectToStore();
```
Add `console.log("CTA tapped")` before call to confirm tap fires.

**Step 2: Verify STORE_LINK is set**
- `STORE_LINK` constant in game config — empty string = no redirect
- Check `PlayableConfig.ts` for store link parameter

**Step 3: Verify SdkFactory returns correct adapter**
```typescript
const adapter = SdkFactory.getAdapter();
console.log("Adapter:", adapter.constructor.name);
```
Expected: `TheOneAdapter`, `VoodooAdapter`, or platform-specific adapter.

**Step 4: Check postMessage in browser console**
- Open DevTools → Network or Console
- Filter: `postMessage` — should appear on CTA tap
- If missing: adapter's `onCTA()` not reaching `window.parent.postMessage()`

## Symptom: Parameter Updates Not Received from Dashboard

```
Dashboard postMessage → BaseSdkAdapter.onParameterUpdated() → PlayableParameterUpdates → onUpdate
```

- Check: `BaseSdkAdapter` listening to `message` event on `window`?
- Add console.log in `onParameterUpdated` to confirm message arrives
- Verify message payload format matches what Dashboard sends

## Symptom: Wrong Adapter in Production vs Dev

- `SdkFactory` uses URL params or build flags to select adapter
- Dev: may default to `MockAdapter` — CTA logs to console instead of postMessage
- Production: check build config sets correct SDK target

## Common Gotchas

- Multiple `window.addEventListener("message", ...)` = duplicate handling
- `postMessage` in iframe context requires `window.parent`, not `window`
- Ad network SDKs wrap postMessage — check network-specific docs for payload format
