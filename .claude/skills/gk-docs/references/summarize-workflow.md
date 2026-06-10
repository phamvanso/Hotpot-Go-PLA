# Docs Summarize Workflow — Codebase Summary Generation

## When to Use

- New developer onboarding to the project
- After significant refactor or feature addition
- `codebase-summary.md` is stale or missing

## Step 1: Gather Facts

Read these files in order:
1. `CLAUDE.md` — project overview, engine version, design resolution
2. `assets/scripts/` — list top-level TypeScript files and components
3. `assets/PlayableParamterTool/` — parameter tool structure
4. `assets/PLAGameFoundation/` — framework modules in use
5. `scene/MainScene.scene` — root nodes and component attachments
6. `docs/wiki/` — existing wiki files for context

## Step 2: Write codebase-summary.md

### Required Sections

**Project Identity**
```
Project: [name]
Engine: Cocos Creator 3.8.7
TypeScript: ES2017, strict: false
Design Resolution: 1080×1920, fitHeight
Scene: scene/MainScene.scene (single scene)
```

**SDK Targets**
List all adapters registered in `SdkFactory`.

**Key Entry Points**
- `GameView` — main game controller
- `AudioService` — audio management
- `CTAService` — call-to-action routing
- Any game-specific controllers

**PLAGameFoundation Modules Used**
List only modules actually imported (check `assets/scripts/` imports).

**Parameter System**
- Count of parameters in `PlayableConfig.ts`
- Link to `wiki/parameter-system.md` for full list

**Size Budget**
- Current bundle size (if known)
- Budget: 2–5 MB total

## Step 3: Verify Accuracy

- Cross-check parameter count against actual `PlayableConfig.ts`
- Verify SDK adapter list against `SdkFactory` registration
- Confirm module list against actual `db://` imports in scripts

## Output

Save to `docs/codebase-summary.md`. Keep under 80 lines — it is a quick-reference, not full docs.
