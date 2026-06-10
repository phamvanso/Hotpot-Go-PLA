# GameKit Cocos — Error Recovery

## Error Type → Recovery Table

| Error Type | Command | Agent | Action |
|---|---|---|---|
| TypeScript compile error | `/gk:fix` | cocos-debugger | Fix TS, check `db://` imports |
| Parameter not updating | `/gk:fix` | cocos-debugger | Check onUpdate wiring in ParameterController |
| Signal not received | `/gk:debug` | cocos-debugger | Verify SignalBus subscription, check timing |
| SDK postMessage fail | `/gk:debug` | cocos-debugger | Check SdkFactory, adapter registration |
| CTA not redirecting | `/gk:fix` | cocos-debugger | Verify CTAService, STORE_LINK constants |
| Size budget exceeded | `/gk:cook` → cocos-optimizer | cocos-optimizer | Audit imports, remove unused assets |
| Performance regression | `/gk:cook` → cocos-optimizer | cocos-optimizer | Profile draw calls, texture memory, pool sizes |
| Layout broken on resize | `/gk:fix` | cocos-debugger | Check ResponsiveLayoutService, safe area |
| Animation stacking | `/gk:fix` | cocos-debugger | Add Tween.stopAllByTarget() before effects |
| Pool exhaustion | `/gk:fix` | cocos-debugger | Increase pool initial count, check recycle calls |

## Post-Fix Protocol

- Always verify fix works (no CLI test — manual editor check)
- Never suppress errors to ship
- Update relevant skill gotcha if new pattern discovered
