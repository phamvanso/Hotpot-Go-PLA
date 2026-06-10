# Plan Organization — Playable Ad Phase Templates

## Standard Phase Sequence

```
phase-01-research.md             (always)
phase-02-architecture.md         (always)
phase-03-implement-core.md       (always)
phase-04-parameter-design.md     (conditional — PlayableConfig changes)
phase-05-sdk-compatibility.md    (conditional — SDK/CTA changes)
phase-06-size-audit.md           (conditional — assets or imports added)
phase-07-review-finalize.md      (always)
```

## Conditional Phase Templates

### phase-XX-parameter-design.md
Include when: new parameters added to `PlayableConfig.ts`.

```markdown
## Parameter Design Phase
- Define parameter names (camelCase, no spaces)
- Add to PlayableConfig.ts with correct type + @range decorators
- Wire onUpdate callbacks to scene nodes
- Verify ConfigWatcher regenerates playable-config.json
- Test: Dashboard sliders/toggles update scene in real time
Owner: cocos-developer
```

### phase-XX-sdk-compatibility.md
Include when: CTA behavior, postMessage format, or adapter logic changes.

```markdown
## SDK Compatibility Phase
- Test with MockAdapter in dev (console log CTA)
- Verify postMessage payload format per target network
- Check STORE_LINK is set and non-empty
- Confirm all registered adapters handle new behavior
Owner: cocos-developer
```

### phase-XX-size-audit.md
Include when: new sprite atlas, audio clips, or significant new imports.

```markdown
## Size Audit Phase
- Measure bundle before and after change
- Target: stay within 2-5 MB total
- Compress sprites: use WebP or compressed PNG atlases
- Remove unused assets from resources/
- Check: no large debug assets included in build
Owner: cocos-developer
```

## Plan File Header Template

```markdown
# Phase XX — [Name]

**Owner:** [agent name]
**Priority:** P0/P1/P2
**Status:** Todo / In Progress / Done
**Depends on:** Phase XX

## File Ownership
- Modify: [list files]
- Create: [list files]

## Implementation Steps
1. ...

## Success Criteria
- [ ] Cocos Editor: 0 console errors
- [ ] Parameter updates work in Dashboard
- [ ] ...

## Gotchas
- [known risks from research]
```

## Naming Convention

```
plans/{YYMMDD}-{HHMM}-{slug}/
  plan.md
  phase-01-*.md
  ...
  reports/
    scout-report.md
    researcher-*.md
```
