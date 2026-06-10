# GameKit Cocos — Skill Activation

## Algorithm

1. **Step 1**: File path → agent routing (see orchestration rules)
2. **Step 2**: Request keywords → skill activation (table below)
3. **Step 3**: Always activate (no exception):
   - `cocos-playable-parameter` (SSOT for all config)
   - `cocos-playable-gameflow` (state machine context)
4. **Step 4**: Context extras:
   - SDK code detected → also `cocos-playable-sdk`
   - Animation code → also `cocos-playable-juice`, `cocos-playable-animations`
   - UI code → also `cocos-playable-layout`

## Keyword → Skill Mapping

| Keyword | Activate |
|---------|----------|
| parameter, config, dashboard, playableConfig | `cocos-playable-parameter`, `cocos-playable-editor-tools` |
| SDK, CTA, ad network, postMessage, redirect | `cocos-playable-sdk` |
| loading, endcard, win, lose, FTUE, view | `cocos-playable-gameflow` |
| signal, event, fire, subscribe, waitFor | `cocos-playable-signalbus` |
| async, delay, promise, cancel, retry | `cocos-playable-async-utilities` |
| lifecycle, tick, update, fixedUpdate | `cocos-playable-lifecycle` |
| animation, tween, fly, flying | `cocos-playable-animations` |
| juice, punch, shake, bounce, squash, pop, flash | `cocos-playable-juice` |
| transition, fade, slide, curtain | `cocos-playable-transitions` |
| input, touch, swipe, drag, tap, raycast | `cocos-playable-input-service` |
| pool, spawn, recycle, prefab | `cocos-playable-object-pool` |
| state, FSM, changeState | `cocos-playable-fsm` |
| asset, load, resources, preload, cache | `cocos-playable-asset-management` |
| font, TTF, label font | `cocos-playable-font-service` |
| toast, notification | `cocos-playable-toast` |
| tutorial, finger, hint, arrow, sequence | `cocos-playable-tutorials` |
| score, combo, multiplier, reward, currency | `cocos-playable-score` |
| level, difficulty, progression | `cocos-playable-progression` |
| layout, responsive, safe area, aspect ratio | `cocos-playable-layout` |
| preset, animation preset | `cocos-playable-animation-presets` |
| editor, configWatcher, JSON generate | `cocos-playable-editor-tools` |
| skillmark, validate skill, skill governance, gk-issue | activate `skills-manager` agent |
| gk-issue, gk-sync-back, skill report | activate `skills-manager` agent |
| triage, issues, PRs, review PRs, open issues | activate `gk-triage` skill |
