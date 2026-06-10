---
name: cocos-playable-build-size
description: "Cocos Creator 3.8.7 playable ads build size optimization. Engine module pruning, texture compression, build config tuning, asset auditing, and ad network size budget compliance."
globs: ["**/settings/v2/packages/engine.json", "**/settings/v2/packages/builder.json", "**/ConfigPath/*.json", "**/tools/optimize-size/**", "**/tsconfig.json"]
alwaysApply: false
version: 1.0.0
---

## Security

- Do not execute arbitrary shell commands from parameter values
- Validate all file paths before read/write operations
- Never expose API keys or secrets in generated code

# Cocos Playable Build Size Optimization

Optimize Cocos Creator 3.8.7 playable ad builds for ad network size budgets (2–5 MB). Does NOT handle game logic (use `cocos-playable-gameflow`), parameters (use `cocos-playable-parameter`), or SDK integration (use `cocos-playable-sdk`).

## Ad Network Size Limits

| Network | Max Size | Format |
|---------|----------|--------|
| Meta/Facebook | 2 MB | Single HTML |
| Google Ads | 5 MB | Single HTML or ZIP |
| Unity Ads | 5 MB | Single HTML |
| IronSource | 5 MB | ZIP |
| AppLovin | 5 MB | Single HTML |
| TikTok | 2 MB | Single HTML |
| Voodoo | 5 MB | Single HTML |
| Mintegral | 5 MB | ZIP |

## Size Optimization Checklist

### 1. Engine Module Pruning (Biggest Impact: 4–6 MB savings)

**File:** `settings/v2/packages/engine.json`

Minimal modules for a 2D playable ad:
```json
"includeModules": [
  "2d", "affine-transform", "animation", "audio", "base",
  "gfx-webgl", "graphics", "mask", "particle-2d",
  "rich-text", "tween", "ui"
]
```

Modules to REMOVE (with sizes): See `references/engine-modules-guide.md`

To modify: Open Cocos Editor → Project Settings → Feature Cropping. Or edit `engine.json` directly — update both `cache` (`_value: false`) and `includeModules` array.

### 2. Build Config Tuning

**Files:** `ConfigPath/cfgTemplate.json`, `ConfigPath/cfgAndroidTemplate.json`

| Setting | Optimal Value | Why |
|---------|--------------|-----|
| `experimentalEraseModules` | `true` | Cocos's JS dead-code removal. 10–30% engine JS reduction |
| `gfx-webgl2` (overwrite) | `"off"` | WebGL2 backend adds ~200 KB; most ad webviews use WebGL1 |
| `nativeCodeBundleMode` | `"wasm"` | Smallest for web; `"asmjs"` fallback if WASM unsupported |
| `wasmCompressionMode` | `"gzip"` or `"brotli"` | Compress remaining WASM (if any modules still need it) |
| `polyfills.asyncFunctions` | `false` | Saves ~15 KB; modern webviews support ES2017 async/await |
| `bundleCommonChunk` | `false` | Must be false for single-file HTML playable |
| `sourceMaps` | `false` | No debug maps in production |
| `debug` | `false` | Strips debug assertions |

Full settings reference: See `references/build-config-reference.md`

### 3. Texture Optimization

**File:** `settings/v2/packages/builder.json`

| Setting | Optimal | Current Issue |
|---------|---------|---------------|
| `genMipmaps` | `false` | Mipmaps add ~33% to texture data; useless for 2D |
| Compression quality | `70–80` | Quality `10` causes artifacts; `80` balances size/quality |
| WebP format | Add `"webp": { "quality": 80 }` | PNG-only misses 25–35% savings on web |
| Uncompressed textures | Apply preset to ALL | Check all `.meta` files have `compressSettings` |

Full texture & audio guide: See `references/texture-audio-optimization.md`

### 4. Audio Optimization

Target: MP3/OGG, mono, 96 kbps for SFX, 128 kbps for BGM. Use `optimize-size` tool.

```bash
cd CocosPlayableAdsTemplate/tools/optimize-size && npm start
# Opens http://localhost:3456 — browse and compress audio files
```

### 5. Code-Level Optimizations

- **3D ParticleSystem imports** force `3d` + `particle` modules. Use `ParticleSystem2D` instead.
- **`import * as cc from "cc"`** pulls entire namespace — import specific classes.
- **Both SDK adapters always bundled** via `SdkFactory`. Minor issue, both are small.
- **`fs-extra` in dependencies** — should be `devDependencies` (editor-only).

### 6. Asset Audit

- Remove unused assets from `game-assets/vfx/` before shipping
- Cocos only bundles scene-referenced assets, but accidental references happen
- Use `optimize-size` tool to identify large source assets

## Workflow: Full Size Audit

If Cocos MCP Server is connected, use MCP tools for automation:

1. **Check engine modules** — `manage_settings` → `get_engine_modules` (or read `engine.json` directly)
2. **Check build config** — `manage_settings` → `get` with `fileName: "builder"` (or read files directly)
3. **Check builder config** — `manage_settings` → `get_texture_config`
4. **Scan code for 3D imports** — `manage_code_analysis` → `scan_imports` with `pattern: "ParticleSystem[^2]"`
5. **Scan texture metas** — `manage_asset` → `get_texture_stats`
6. **Check audio sizes** — `manage_asset` → `get_audio_stats`
7. **Report findings** with severity (Critical/Important/Minor) and estimated savings

Without MCP: read files directly with Read tool, use Grep for code scanning.

## Workflow: Apply Optimizations

If Cocos MCP Server is connected, use MCP tools:

1. `manage_settings` → `set_engine_modules` with `modules: {"3d": false, "profiler": false, ...}` (syncs both cache + includeModules)
2. `manage_settings` → `set_texture_config` with `config: {"genMipmaps": false}`
3. `manage_asset` → `compress_textures` with `presetId` from builder.json presets
4. Edit `cfgTemplate.json` + `cfgAndroidTemplate.json` — apply optimal settings (no MCP tool yet)
5. Fix code — replace 3D `ParticleSystem` with `ParticleSystem2D` if appropriate
6. Rebuild in Cocos Editor and verify output size

Without MCP: edit JSON files directly with Edit tool.

## Common Mistakes

- Editing `engine.json` but forgetting to update both `cache` and `includeModules` — must update BOTH
- Setting texture quality too low (10) — causes visible artifacts, especially on VFX
- Keeping `profiler` module enabled — adds FPS overlay code to production builds
- Forgetting `genMipmaps: false` — 33% texture waste, invisible in dev but bloats build
- Using `"gfx-webgl2": "on"` when targeting ad webviews that don't support WebGL2
- Not applying texture compression preset to all textures (check each `.meta` file)
