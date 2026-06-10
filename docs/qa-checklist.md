# Playable Ad QA Checklist

Pre-delivery checklist for every playable ad. All items must pass before client delivery.

## Hook & First Impression
- [ ] Hook appears within first 2 seconds
- [ ] Interaction is immediately clear without text explanation
- [ ] Visual style matches client brand/game art

## Gameplay & Interaction
- [ ] Core interaction works on first touch (no dead zones)
- [ ] Tutorial/finger hint guides user to first action
- [ ] Gameplay loop completes in 15-30 seconds
- [ ] Difficulty feels achievable — user should "almost win"
- [ ] No softlocks or dead-end states

## Animation & Juice
- [ ] Tap/interaction has immediate visual feedback (scale punch, particle, etc.)
- [ ] Score/reward collection has satisfying animation
- [ ] Transitions between states are smooth (no hard cuts)
- [ ] Win/lose sequence has clear emotional payoff
- [ ] No animation lag or frame drops on mid-range devices

## Audio
- [ ] BGM plays after first interaction (not before)
- [ ] SFX matches interactions (tap, collect, win, fail)
- [ ] Audio doesn't overlap or clip
- [ ] Volume levels balanced (SFX not drowning BGM)

## End Card & CTA
- [ ] End card displays correctly
- [ ] CTA button is clearly visible and tappable
- [ ] CTA redirects to correct store (iOS → App Store, Android → Play Store)
- [ ] Redirect works on all target ad networks

## Parameters & SDK
- [ ] All configurable values exposed in `PlayableConfig.ts`
- [ ] Parameter updates via dashboard reflect in real-time
- [ ] Correct SDK adapter selected (`CURRENT_SDK` in PlayableConfig)
- [ ] `playable-config.json` auto-generated and up to date

## Performance
- [ ] Build size within 5MB budget (check with `optimize-size` tool)
- [ ] Loads within 3 seconds on 4G connection
- [ ] Smooth 60fps on iPhone 8 / Samsung Galaxy S8 equivalent
- [ ] No memory leaks (ObjectPool recycles correctly)
- [ ] No console errors or warnings in browser dev tools

## Device Compatibility
- [ ] Portrait mode (1080x1920) renders correctly
- [ ] Works on narrow screens (19.5:9 — iPhone X+)
- [ ] Works on standard screens (16:9)
- [ ] Works on tablets (4:3) if required by client
- [ ] Safe area respected (no content under notch/home indicator)

## Final Checks
- [ ] Tested in target ad network's preview tool
- [ ] Tested on physical iOS device
- [ ] Tested on physical Android device
- [ ] No placeholder assets or debug text remaining
- [ ] Loading screen shows and dismisses correctly
