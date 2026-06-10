# GameKit Execution Context

GameKit runs in **two contexts** — detect which one you're in:

| Context | Detection | Can do | Cannot do |
|---------|-----------|--------|-----------|
| **`gamekit-cocos` repo** | No `assets/` folder, no `scene/` | Edit skills/agents/docs, review PRs, triage issues, manage wiki | Compile TS, run Cocos Editor, implement game code |
| **Cocos Creator project** | Has `assets/`, `scene/`, `tsconfig.json` | Everything — full playable ad implementation, parameter wiring, SDK integration | Direct gamekit-cocos repo edits (use `/gk:sync-back` instead) |

## Key Rules

- `/gk:triage` always fetches from both `gamekit-cocos` and `PLAGameFoundation` repos regardless of context
- Skill/agent changes made in a Cocos project must be synced back via `/gk:sync-back`
- Commands like `/gk:cook`, `/gk:test`, `/gk:fix` require Cocos Creator Editor — they will fail without a project
- Before running any Cocos-dependent command, check: `ls assets/ 2>/dev/null` — if it fails, you're in the gamekit-cocos repo
- When in gamekit-cocos repo, focus on: skill authoring, agent definitions, documentation, CI/CD, triage
