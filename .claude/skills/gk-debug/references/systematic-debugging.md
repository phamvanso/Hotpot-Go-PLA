# Systematic Debugging — 4-Phase Protocol

## Phase 1: Root Cause Investigation

**Goal:** Gather facts before forming hypotheses.

- Open Cocos Editor browser console (F12 or DevTools)
- Filter: `Error`, then `Warning` — list all entries
- Note: exact message, file/line, when it first appeared
- Check `PlayableConfig.ts` for recent changes (git diff)

Document: exact error message, source file, first occurrence.

## Phase 2: Pattern Analysis

**Goal:** Match symptoms to known patterns before writing code.

Checklist (check in order):
1. `cocos-playable-parameter` skill — parameter wiring gotchas
2. `cocos-playable-signalbus` skill — subscription timing rules
3. `cocos-playable-sdk` skill — SdkFactory, CTA routing rules
4. `gamekit-error-recovery.md` rules — known error → fix table

If pattern matched → apply known fix, skip phases 3-4.

## Phase 3: Hypothesis Testing

**Goal:** Narrow to one root cause with evidence.

- Spawn Explore agents for multi-system bugs
- Isolate: comment out one system at a time to find culprit
- Add temporary `console.log` in suspect `onUpdate` or signal handler
- Check node paths: `cc.find("NodeName")` — null = path changed

Form hypothesis: "Component Y fails because dependency Z is missing."

## Phase 4: Implementation

**Goal:** Fix with minimal surface area. Verify with evidence.

- Make targeted fix (1 file if possible)
- Reload scene in Editor — browser console must show 0 errors
- Test affected feature path (parameter update, CTA tap, win/lose)

**Iron Law:** Never claim "fixed" without reloading scene and showing 0 console errors.
