# @playablelabs/warning

Warning overlay package for Cocos Creator 3.8.7.

## Contents

- `Warning.ts`: runtime component
- `warning.prefab`: ready-to-use full-screen overlay
- `DangerScreen.png`: default sprite frame

## Features

- Full-screen pulse warning effect
- Configurable `warningColor`, `maxAlpha`, `fadeDuration`
- Safe config clamp:
  - `maxAlpha`: `1..255`
  - `fadeDuration`: `>= 0.05`
- Handles force stop and smooth fade-out stop
- Reduced per-frame allocations (reused color object)

## Usage

1. Add `warning.prefab` into Canvas/UI root.
2. Get component:

```ts
import { Warning } from "./Warning";

const warning = Warning.getInstance();
warning?.startWarningAnimation();
// ...
warning?.stopWarningAnimation();
```

## API

- `startWarningAnimation(): void`
- `stopWarningAnimation(force?: boolean): void`
- `setWarningColor(color: Color): void`
- `isAnimating: boolean`
- `Warning.getInstance(): Warning | null`

## Why both "Warning Color" and Sprite "Color" can look red?

This is expected with this prefab.

- `Warning Color` is the source color for the effect.
- Sprite `Color` is the actual rendered tint.
- The script keeps them aligned by setting sprite color from warning color (with animated alpha).
- Default prefab uses red (`#FF0000`) for warning, so both inspector fields show red.
- Sprite alpha starts at `0`, so the overlay is transparent until animation starts.

If you want another warning color, change `Warning Color`. The script will sync sprite tint accordingly.
