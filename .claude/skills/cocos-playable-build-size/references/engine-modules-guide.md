# Engine Modules Guide — Cocos Creator 3.8.7

## Module Removal Priority (by size impact)

### Must Remove for Playable Ads

| Module | Est. Size | What It Does | Why Remove |
|--------|-----------|--------------|------------|
| `physics-ammo` | ~3 MB | Ammo.js WASM (Bullet physics 3D) | No 3D physics in playable ads |
| `spine-3.8` | ~900 KB | Spine animation runtime WASM | Only if no `sp.Skeleton` usage |
| `physics-2d-box2d` | ~400 KB | Box2D WASM (2D physics) | Only if no `RigidBody2D`/colliders |
| `dragon-bones` | ~300 KB | DragonBones animation runtime | Only if no `dragonBones` usage |
| `marionette` | ~200 KB | Animation state machine graph | Only if no Marionette controller |
| `3d` | ~150 KB | 3D rendering core | Remove if pure 2D (check ParticleSystem usage) |
| `terrain` | ~100 KB | 3D terrain system | Never needed for playable ads |
| `meshopt` | ~100 KB | 3D mesh optimizer | Never needed for 2D |
| `particle` | ~100 KB | 3D particle system | Remove if using `ParticleSystem2D` only |
| `tiled-map` | ~80 KB | Tiled map renderer | Only if no tiled maps |
| `light-probe` | ~50 KB | 3D light probes | Never needed for 2D |
| `profiler` | ~50 KB | FPS/draw call overlay | Must remove for production |
| `skeletal-animation` | ~80 KB | 3D skinned mesh animation | Remove if no 3D skinned meshes |
| `primitive` | ~30 KB | Primitive 3D shapes (cube, sphere) | Remove if no MeshRenderer primitives |
| `intersection-2d` | ~20 KB | 2D intersection queries | Remove if no manual 2D intersection checks |

### Conditional — Add Back Per-Project

| Module | When to Keep |
|--------|-------------|
| `spine-3.8` | Project uses Spine animations (`sp.Skeleton` component) |
| `3d` + `particle` | Project uses 3D `ParticleSystem` (not `ParticleSystem2D`) |
| `physics-2d-box2d` | Project uses 2D physics (`RigidBody2D`, `BoxCollider2D`) |
| `skeletal-animation` | Project uses skinned mesh animations |

### Always Keep for Playable Ads

| Module | Why |
|--------|-----|
| `base` | Core engine runtime — required |
| `gfx-webgl` | WebGL1 renderer — required for web |
| `2d` | 2D rendering — required |
| `ui` | UI system (Label, Sprite, Button) — required |
| `animation` | Animation clips — required |
| `tween` | Tween system — required for juice/transitions |
| `audio` | Audio playback — required |
| `graphics` | Graphics drawing API — required for masks |
| `mask` | UI masking — required for loading bars, etc. |
| `rich-text` | Rich text labels — required by RichTextParameter |
| `affine-transform` | 2D transform math — required |
| `particle-2d` | 2D particle effects — commonly used |

## How to Edit engine.json

Two sections must be synchronized:

### 1. `cache` block — controls Editor UI checkboxes
```json
"physics-ammo": { "_value": false }
```

### 2. `includeModules` array — controls what's actually built
```json
"includeModules": ["2d", "animation", "audio", ...]
```

Both must agree. If `cache` says `true` but `includeModules` omits the module, behavior is undefined.

### Alternative: Use Cocos Editor GUI
Project Settings → Feature Cropping → uncheck modules. This updates both sections automatically.

## Verification

After changing modules, grep the codebase to confirm nothing references removed modules:

```bash
# Check for 3D particle usage (forces particle + 3d modules)
grep -rn "ParticleSystem[^2]" --include="*.ts" assets/

# Check for physics usage
grep -rn "RigidBody\|Collider\|PhysicsSystem" --include="*.ts" assets/

# Check for Spine usage
grep -rn "sp\.\|Skeleton\|SkeletonData" --include="*.ts" assets/

# Check for DragonBones
grep -rn "dragonBones\|ArmatureDisplay" --include="*.ts" assets/

# Check for terrain
grep -rn "Terrain" --include="*.ts" assets/

# Check for tiled map
grep -rn "TiledMap\|TiledLayer" --include="*.ts" assets/
```

## Size Impact Estimates

| Config | Approximate Engine JS Size |
|--------|---------------------------|
| All modules (default) | ~8–12 MB uncompressed |
| Minimal 2D (recommended) | ~2–3 MB uncompressed |
| Minimal 2D + experimentalEraseModules | ~1.5–2 MB uncompressed |
| After gzip/brotli | ~400–600 KB compressed |
