# gk:cook — Workflow Step Definitions

## Step 1: Intent Detection
- Read task description or plan path
- Identify: new feature / parameter change / SDK work / UI work / bug fix
- Select mode (interactive / fast / auto / parallel)

## Step 2: Scout (optional in fast)
- Spawn `Explore` agent
- Check `PLAGameFoundation/` for existing systems
- Check `PlayableParamterTool/` for parameter patterns
- Report: "reuse X" or "create new"

## Step 3: Plan (optional in fast/code)
- Spawn `planner` agent
- Include parameter design phase if PlayableConfig changes
- Include SDK phase if CTA/adapter work needed
- Include size audit if new assets added

## Step 4: Implement
- Spawn `cocos-developer` agent
- Follow PLAGameFoundation-first rule
- Use `db://` for cross-submodule imports
- No hardcoded values — all via PlayableConfig

## Step 5: Parameter Wiring (conditional)
- Triggered when PlayableConfig.ts modified
- Verify ConfigWatcher regenerates JSON
- Test in Simulator tab

## Step 6: Review (MANDATORY)
- Spawn `cocos-reviewer` agent
- Apply all critical fixes before proceeding

## Step 7: Finalize
- `project-manager`: mark tasks complete
- `docs-manager`: update docs/ if needed
- `git-manager`: conventional commit
