# Layout Debugging — Responsive Layout and Safe Area

## Symptom: UI Breaks on Specific Aspect Ratios

### Trace Chain

```
Device resolution → ResponsiveLayoutService → Canvas → node positions/sizes
```

**Step 1: Reproduce in Simulator**
- Cocos Editor → Simulator → switch to target resolution (e.g., 9:16, 19.5:9, iPad 4:3)
- Note which nodes overflow, overlap, or disappear

**Step 2: Check ResponsiveLayoutService wiring**
- Is `ResponsiveLayoutService` component on a root node in `MainScene.scene`?
- Does it listen to `cc.view.on("canvas-resize", ...)` for rotation/resize events?

**Step 3: Check Widget components**
- Nodes using `cc.Widget` — verify alignment anchors are correct
- `Align Left + Right` stretches width — check if intentional
- `Align Top + Bottom` stretches height — verify content doesn't clip

**Step 4: Safe area insets**
- iOS notch / Android punch-hole: use safe area padding on UI panels
- Check: safe area node exists and `cc.sys.getSafeAreaRect()` applied

## Symptom: Content Clipped or Off-Screen on Tall Phones

- Design resolution: 1080×1920 (fitHeight mode)
- Tall phones (e.g., 9:21) have extra width — anchor content to vertical center
- Short phones (e.g., 4:3) crop sides — critical UI must stay within 1080px horizontal

## Symptom: Layout Correct in Editor But Wrong at Runtime

- Editor preview uses fixed canvas — runtime uses actual device viewport
- Check: `cc.view.getVisibleSize()` vs design resolution at runtime
- Fix: use percentage-based positions via Widget, not hardcoded `x`/`y`

## Common Gotchas

- `fitHeight` mode: width varies per device — never hardcode `x` positions near edges
- After node pool recycle, Widget components may retain stale positions — call `updateAlignment()`
- Safe area query returns zeros in Editor simulator — test on real device or use mock values
