# Workflow: TypeScript Compile Errors

## Step 1: Read the Error

Open Cocos Editor → check console for TS error. Note:
- Error code (TS2xxx)
- File path and line number
- Exact message

## Step 2: Common Fixes by Code

| Code | Meaning | Fix |
|------|---------|-----|
| TS2304 | Cannot find name | Add import or fix typo |
| TS2307 | Module not found | Fix `db://` path or relative path |
| TS2339 | Property does not exist | Check class definition, add property or fix name |
| TS2345 | Argument type mismatch | Cast or fix type at call site |
| TS2551 | Typo in property name | Fix to exact property name |
| TS7006 | Parameter implicitly `any` | Add type annotation |

## Step 3: db:// Import Fixes

Cross-submodule imports must use `db://` protocol:

```typescript
// Wrong — relative path across submodule boundary
import { SignalBus } from '../../PLAGameFoundation/SignalBus/SignalBus';

// Correct — db:// protocol
import { SignalBus } from 'db://assets/PLAGameFoundation/SignalBus/SignalBus';
```

Rule: any import crossing into `PLAGameFoundation/` or `PlayableParamterTool/` from `scripts/` must use `db://assets/...`.

## Step 4: Verify Fix

- Save file in editor
- Watch console — TS errors should clear within 2-3 seconds
- If errors persist: Assets menu → Reimport All (clears compiler cache)

## Common Gotchas

- `strict: false` — no strict null checks, but type mismatches still error
- Cocos decorators (`@ccclass`, `@property`) require correct import from `cc`
- ES2017 target — `async/await` supported, but no `Array.at()` or newer APIs
