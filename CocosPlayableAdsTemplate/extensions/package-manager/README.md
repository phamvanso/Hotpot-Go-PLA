# CPM Package Manager

A Cocos Creator extension for managing packages from CPM (Cocos Package Manager) - a private npm registry for @playablelabs scoped packages.

## Table of Contents

- [For Package Consumers](#for-package-consumers)
- [For Package Authors](#for-package-authors)

---

## For Package Consumers

### Prerequisites

1. Cocos Creator 3.x installed
2. Node.js and npm installed
3. CPM registry account (contact admin for access)

### Initial Setup

1. **Login to CPM registry** (one-time setup):
   ```bash
   npm login --registry=https://cpm.playablelabs.studio --scope=@playablelabs
   ```
   Enter your username, password, and email when prompted.

2. **Verify login**:
   ```bash
   npm whoami --registry=https://cpm.playablelabs.studio
   ```

### Using the Extension

1. Open your Cocos Creator project
2. Go to **Extension > Package Manager** (or use the menu registered by the extension)
3. The panel shows all available packages from CPM

#### Installing a Package

1. Find the package in the list
2. Click **Install**
3. The extension will:
   - Run `npm install @playablelabs/package-name --save`
   - Copy the package to `assets/packages/@playablelabs/package-name`
   - Add to `playableSync` array in `package.json`

#### Updating a Package

1. If a newer version is available, the **Update** button appears
2. Click **Update** to get the latest version

#### Removing a Package

1. Click **Remove** on an installed package
2. The extension will:
   - Remove from `assets/packages`
   - Run `npm uninstall`
   - Remove from `playableSync` array

### Manual Installation (without extension)

If you prefer using the command line:

```bash
# Ensure .npmrc exists in project root with:
# @playablelabs:registry=https://cpm.playablelabs.studio

# Install a package
npm install @playablelabs/cocos-utils --save

# The package is now in node_modules/@playablelabs/cocos-utils
# Copy to assets/packages if needed for Cocos imports
```

### Team Collaboration

Packages are tracked in `package.json`:
- **dependencies**: npm packages (installed via `npm install`)
- **playableSync**: packages synced to `assets/packages`

When a team member clones the project:

```bash
# Install all dependencies
npm install

# Use the extension's "Sync All" to copy to assets/packages
# Or manually copy from node_modules to assets/packages
```

---

## For Package Authors

### Creating a New Package

1. **Create package directory**:
   ```bash
   mkdir my-package
   cd my-package
   ```

2. **Initialize package.json**:
   ```bash
   npm init --scope=@playablelabs
   ```

   Example `package.json`:
   ```json
   {
     "name": "@playablelabs/cocos-utils",
     "version": "1.0.0",
     "description": "Utility functions for Cocos Creator",
     "main": "index.ts",
     "scripts": {},
     "keywords": ["cocos", "playable", "utils"],
     "author": "Your Name",
     "license": "UNLICENSED",
     "publishConfig": {
       "registry": "https://cpm.playablelabs.studio"
     }
   }
   ```

3. **Add your code**:
   ```
   my-package/
   ├── package.json
   ├── index.ts           # Main entry point
   ├── src/
   │   ├── Utils.ts
   │   └── Helpers.ts
   └── README.md
   ```

### Package Structure Best Practices

For Cocos Creator packages:

```
@playablelabs/my-package/
├── package.json
├── index.ts                 # Re-exports for easy imports
├── components/              # Cocos components
│   └── MyComponent.ts
├── utils/                   # Utility functions
│   └── helpers.ts
├── prefabs/                 # Prefab assets (optional)
│   └── MyPrefab.prefab
└── README.md
```

### Publishing to CPM

1. **Login to CPM** (if not already):
   ```bash
   npm login --registry=https://cpm.playablelabs.studio --scope=@playablelabs
   ```

2. **Verify package.json** has correct scope and publishConfig:
   ```json
   {
     "name": "@playablelabs/your-package",
     "publishConfig": {
       "registry": "https://cpm.playablelabs.studio"
     }
   }
   ```

3. **Publish**:
   ```bash
   npm publish
   ```

   Or explicitly specify registry:
   ```bash
   npm publish --registry=https://cpm.playablelabs.studio
   ```

### Updating a Package

1. **Update version** in `package.json`:
   ```bash
   npm version patch   # 1.0.0 -> 1.0.1
   npm version minor   # 1.0.0 -> 1.1.0
   npm version major   # 1.0.0 -> 2.0.0
   ```

2. **Publish the update**:
   ```bash
   npm publish
   ```

### Unpublishing (Use with Caution)

```bash
npm unpublish @playablelabs/package-name@1.0.0 --registry=https://cpm.playablelabs.studio
```

### Viewing Package Info

```bash
npm view @playablelabs/package-name --registry=https://cpm.playablelabs.studio
```

---

## Configuration Files

### Project .npmrc

Located at `CocosPlayableAdsTemplate/.npmrc`:

```ini
# CPM scoped registry - @playablelabs packages come from CPM
@playablelabs:registry=https://cpm.playablelabs.studio

# All other packages come from default npm registry (npmjs.com)
```

This ensures:
- `@playablelabs/*` packages → CPM registry
- All other packages → npmjs.com

### User .npmrc (Authentication)

Located at `~/.npmrc` (home directory):

```ini
//cpm.playablelabs.studio/:_authToken=your-auth-token-here
```

This is created automatically when you run `npm login`.

---

## Troubleshooting

### "404 Not Found" when installing

- Verify you're logged in: `npm whoami --registry=https://cpm.playablelabs.studio`
- Check package name is correct (must be `@playablelabs/` scoped)
- Ensure `.npmrc` exists in project root

### "Unable to authenticate"

```bash
# Re-login
npm logout --registry=https://cpm.playablelabs.studio --scope=@playablelabs
npm login --registry=https://cpm.playablelabs.studio --scope=@playablelabs
```

### Extension not showing latest code

1. Rebuild the extension: `npm run build` in `extensions/package-manager`
2. Reload in Cocos: **Extension > Extension Manager > Reload**

### Package not appearing in assets

After `npm install`, use the extension's **Sync** button or manually copy:
```bash
cp -r node_modules/@playablelabs/package-name assets/packages/@playablelabs/
```

### Dependencies installing to wrong location

Ensure npm commands run in project root (where `package.json` is), not in the extension folder.

---

## Architecture

```
CocosPlayableAdsTemplate/
├── .npmrc                      # Scoped registry config
├── package.json                # Project dependencies + playableSync
├── node_modules/               # npm packages (git-ignored)
│   └── @playablelabs/
│       └── package-name/
├── assets/
│   └── packages/               # Synced packages for Cocos imports
│       └── @playablelabs/
│           └── package-name/
└── extensions/
    └── package-manager/        # This extension
        ├── source/             # TypeScript source
        ├── dist/               # Compiled JavaScript
        └── package.json        # Extension config
```

### How It Works

1. **Install**: `npm install` fetches from CPM (via `.npmrc` scoped registry)
2. **Sync**: Copies from `node_modules` to `assets/packages`
3. **Track**: Adds package name to `playableSync` array in `package.json`
4. **Import**: Use in Cocos scripts via `db://assets/packages/@playablelabs/...`

---

## Support

For issues or access requests, contact the CPM administrator.
