# Workflow: SDK postMessage and CTA Redirect Failures

## Symptom: CTA Tap Does Not Redirect

### Quick Diagnosis

```
1. Is CTAService.redirectToStore() called on tap?
2. Is STORE_LINK set to a non-empty value?
3. Does SdkFactory return the correct adapter?
4. Is postMessage reaching window.parent?
```

## Fix Steps

**Step 1: Confirm tap handler fires**
```typescript
onTap() {
  console.log('[CTA] tap received'); // add temporarily
  CTAService.instance.redirectToStore();
}
```
If log missing: input handler not wired. Check `InputService` or `cc.input.on`.

**Step 2: Verify STORE_LINK**
```typescript
// In PlayableConfig.ts or game constants
export const STORE_LINK = 'https://play.google.com/store/apps/details?id=com.example.game';
```
Empty string or placeholder = no redirect. Must be a real URL.

**Step 3: Check adapter selection**
```typescript
const adapter = SdkFactory.getAdapter();
console.log('[SDK] adapter:', adapter.constructor.name);
```
Expected: `TheOneAdapter` or `VoodooAdapter` (not `MockAdapter` in production).

**Step 4: Verify postMessage in DevTools**
- Open browser DevTools → Console
- Tap CTA — look for postMessage log or Network activity
- If `MockAdapter`: logs redirect to console instead of postMessage (dev-only behavior)

## Symptom: Parameter Updates Not Received from Dashboard

**Step 1: Verify message listener**
```typescript
// BaseSdkAdapter should register this
window.addEventListener('message', this.onMessage.bind(this));
```

**Step 2: Check payload format**
Dashboard sends: `{ type: 'parameterUpdate', key: 'paramName', value: newValue }`
Adapter must parse this format in `onParameterUpdated`.

**Step 3: Add diagnostic log**
```typescript
onParameterUpdated(key: string, value: unknown) {
  console.log('[SDK] param update:', key, value); // add temporarily
  PlayableParameterUpdates.apply(key, value);
}
```

## Common Gotchas

- `window.parent.postMessage` required inside iframe context — not `window.postMessage`
- Multiple `addEventListener('message')` registrations = duplicate handling
- `MockAdapter` is for development only — never ship with it as default
