# gk:plan — Pre-Planning Codebase Understanding

## Before Writing Any Plan

1. **Check `.claude/skills/`** — read relevant skill files for existing patterns
2. **Check `PLAGameFoundation/`** — scan for existing modules that solve the problem
3. **Check `PlayableParamterTool/`** — understand current parameter definitions
4. **Check `docs/`** — read system-architecture.md and codebase-summary.md
5. **Run `/gk:scout`** — locate any existing code related to the feature

## PLAGameFoundation-First Assessment

Before planning any new system, check if PLAGameFoundation already provides:
- SignalBus for events → don't create custom event emitters
- ObjectPoolManager for recycling → don't create custom pools
- StateManager for FSM → don't create custom state machines
- AsyncTask for async → don't create custom promise wrappers
- ResponsiveLayoutService for layout → don't create custom layout code

## Size Budget Assessment

Before planning features with assets:
- Current bundle size (check `ParameterToolBuild/` or build output)
- Estimate new asset additions
- Flag if feature risks exceeding 5MB limit

## Parameter System Assessment

If feature requires configurable values:
- Can it be a PlayableConfig parameter?
- Does it need a new parameter type (number/string/boolean/color/array)?
- Will it appear in the Dashboard?
