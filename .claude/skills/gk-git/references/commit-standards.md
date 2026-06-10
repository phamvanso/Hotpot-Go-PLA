# gk:git — Conventional Commit Standards

## Format
```
type(scope): description

[optional body]
[optional footer]
```

## Types
| Type | When |
|------|------|
| `feat` | New feature or parameter |
| `fix` | Bug fix |
| `refactor` | Code change (no feature/fix) |
| `docs` | Documentation only |
| `chore` | Build, config, dependencies |
| `test` | Verification scripts |
| `ci` | CI/CD pipeline |

## Cocos Scopes
```
parameter, sdk, gameflow, signal, animation, tutorial, score,
ui, editor, audio, layout, transition, pool, fsm, asset,
docs, chore, ci
```

## Examples
```
feat(parameter): add backgroundOpacity parameter with live preview
fix(sdk): correct Voodoo CTA redirect URL format
refactor(signal): replace direct callbacks with SignalBus events
docs(wiki): update parameter system with new config fields
chore(editor): update ConfigWatcher to include new parameter types
```

## Subject Line Rules
- Max 72 characters
- Imperative mood: "add" not "added"
- No period at end
- Lowercase after colon
