---
name: cocos-playable-editor-tools
description: "ConfigWatcher, parameter JSON generation, NPM Package Manager extension, and Cocos MCP Server tools for Cocos Creator playable ads editor tooling"
globs: ["CocosPlayableAdsTemplate/assets/PlayableParamterTool/**/*.ts", "CocosPlayableAdsTemplate/extensions/**/*.ts"]
alwaysApply: false
version: 1.0.0
---

## Security

- Do not execute arbitrary shell commands from parameter values
- Validate all file paths before read/write operations
- Never expose API keys or secrets in generated code

# Editor Tools — ConfigWatcher & Package Manager Extension

Two distinct editor tools: **ConfigWatcher** (auto-generates dashboard JSON) and **package-manager** extension (CPM registry UI). See also: `cocos-playable-parameter` (PlayableConfig that ConfigWatcher reads), `cocos-playable-sdk` (SDK adapter involved in asset tracking).

## ConfigWatcher

File: `assets/PlayableParamterTool/json-generate/ConfigWatcher.ts`

### How It Works

```
@executeInEditMode decorator → runs in Cocos Editor only (EDITOR env check guards runtime)
    ↓
start() → generateJSON()
    ↓
serializePlayableConfig(PlayableConfigProvider.config)   ← serializes all parameters
    ↓
Writes: assets/ParameterToolBuild/playable-config.json   ← dashboard reads this
    ↓ (if includeAssetRemoved = true)
waitForAssetsReady() → getAssetsRemoveInBuild()
    ↓
Deduplicates RefObject[] by (assetPath + parameterPath)
    ↓
Writes: assets/ParameterToolBuild/parameter-assets.json  ← asset removal manifest
```

### Setup

1. Add `ConfigWatcher` component to any scene node
2. Inspector: `includeAssetRemoved` (default true) — set false to skip `parameter-assets.json`
3. Runs automatically on scene open (`start()`); triggers only in Editor mode

### Hash-Based Change Detection

```typescript
// Internal — not exposed publicly
private getConfigHash(): string {
    return JSON.stringify(PlayableConfigProvider.config);
}
// checkAndGenerate() compares against lastConfigHash — only regenerates on change
```

### File Writing Pattern (Editor API + Node.js fs)

```typescript
// Only works inside Editor — uses Node.js require() not ES imports
const fs = require('fs');
const path = require('path');
const projectPath = Editor.Project.path;  // absolute path to .cocos project
const outputPath = path.join(projectPath, 'assets/ParameterToolBuild/playable-config.json');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
```

### Asset Removal Tracking

- `ParameterToolBuild/assetRemove/` folder — place assets here to force-remove from build regardless of parameters
- Sub-assets (e.g., `BgFill.png/spriteFrame`) are skipped — only top-level assets tracked
- `deduplicateAssets()` uses `assetPath + '|' + JSON.stringify(parameterPath)` as key
- `Editor.Message.request('asset-db', 'query-assets', { pattern })` used to list folder contents

### CRITICAL: ParameterToolBuild/ is Auto-Generated

**Never edit files inside `ParameterToolBuild/` manually.** They are overwritten on every ConfigWatcher run. Edit `PlayableConfig.ts` instead.

### JsonSerializerUtils

`serializeParameter(param)` — recursive, handles all parameter types automatically:
- Skips functions, `undefined`, `null`
- `parameters` nested key → recurses into sub-parameters
- Plain objects → `JSON.parse(JSON.stringify(...))` deep copy
- Special case: `param.type === 'table'` → `serializeTableParameter`

## Package Manager Extension

Location: `extensions/package-manager/`
Registry: `https://cpm.playablelabs.studio` (CPM — Cocos Package Manager by PlayableLabs)
Panel: opened via `Editor.Panel.open('package-manager')`

### Architecture

```
main.ts (extension entry)
├── CpmApiService  — fetches package list from CPM registry REST API
├── NpmService     — spawns npm CLI as child_process (install/uninstall/login/whoami)
└── SyncService    — copies node_modules/{pkg} → assets/packages/{pkg}
                     tracks synced packages in package.json["playableSync"]
```

### NpmService Key Operations

```typescript
// All run npm in CWD = Editor.Project.path
npmService.install(packageName)       // npm install {name} --no-save
npmService.uninstall(packageName)     // npm uninstall {name} --no-save
npmService.getInstalledPackages()     // npm list --json --depth=0
npmService.checkAuthStatus()          // npm whoami --registry {CPM_REGISTRY}
npmService.login()                    // opens terminal for interactive npm login
npmService.logout()                   // npm logout --scope=@playablelabs
```

### SyncService — node_modules → assets/packages

```typescript
// Copies package into assets so Cocos db:// can reference it
syncService.syncPackage('@playablelabs/my-pkg')
// → copies node_modules/@playablelabs/my-pkg → assets/packages/@playablelabs/my-pkg
// → adds to package.json["playableSync"] array
// → sends Editor.Message 'asset-db' 'refresh-asset'

syncService.removePackage(name)       // removes from assets/packages + playableSync
syncService.syncAll()                 // re-syncs all entries in playableSync
syncService.getSyncedPackages()       // reads package.json["playableSync"]
```

### Auth Token Location

Token stored in `~/.npmrc` under key:
```
//cpm.playablelabs.studio/:_authToken={token}
```
`getAuthToken()` in main.ts reads this file directly.

## Cocos MCP Server Tools (extensions/cocos-mcp-server)

23 action-based MCP tools for AI-assisted editor control. Key tools for build/asset optimization:

### manage_settings (7 actions)
| Action | Purpose |
|--------|---------|
| `get` | Read any settings file by name (engine, builder, project) |
| `set` | Deep-merge data into settings file |
| `list` | List all settings files in `settings/v2/packages/` |
| `get_engine_modules` | Get module enabled/disabled states from engine.json |
| `set_engine_modules` | Toggle modules (syncs both `cache` and `includeModules`) |
| `get_texture_config` | Read builder.json texture compression config |
| `set_texture_config` | Update texture settings (genMipmaps, presets, quality) |

### manage_code_analysis (4 actions)
| Action | Purpose |
|--------|---------|
| `scan_imports` | Regex scan on import lines across .ts/.js files |
| `scan_patterns` | General regex scan with extension/directory filtering |
| `get_file_stats` | File counts and sizes by extension |
| `find_references` | Find all files referencing a class/module name |

### manage_asset (enhanced — 3 new + 1 fixed)
| Action | Purpose |
|--------|---------|
| `get_audio_stats` | List audio files with sizes sorted by size |
| `get_texture_stats` | List textures with compression status from .meta |
| `update_meta` | Deep-merge properties into .meta file + reimport |
| `compress_textures` | Apply compression preset to texture .meta files (was stub, now works) |

## Common Mistakes

- Editing files in `ParameterToolBuild/` — they are overwritten by ConfigWatcher.
- Calling `require('fs')` in non-editor scripts — crashes at runtime; always guard with `if (!EDITOR) return`.
- Forgetting `@executeInEditMode(true)` on a component that needs editor-only behavior.
- Package Manager extension source is TypeScript in `source/` — compiled output is in `dist/`. Edit source, not dist.
- `SyncService` uses `fs-extra` (not native `fs`) for `ensureDir`, `copy`, `remove` — ensure `fs-extra` is in the extension's `node_modules`.
- `Editor.Message.request` is async — always `await` it inside an `async` function.
