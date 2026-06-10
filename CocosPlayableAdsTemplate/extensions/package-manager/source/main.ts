// @ts-ignore
import packageJSON from '../package.json';
import { CpmApiService } from './services/CpmApiService';
import { NpmService } from './services/NpmService';
import { SyncService } from './services/SyncService';
import { PackageViewModel, PackageStatus, AuthStatus, OperationResult } from './types';

const CPM_REGISTRY = 'https://cpm.playablelabs.studio';

let cpmApi: CpmApiService;
let npmService: NpmService;
let syncService: SyncService;

export const methods: { [key: string]: (...any: any) => any } = {
    openPanel() {
        Editor.Panel.open(packageJSON.name);
    },

    async listPackages(): Promise<PackageViewModel[]> {
        console.log('[Main] listPackages() called');
        try {
            const registryPackages = await cpmApi.listPackages();
            const syncedPackages = syncService.getSyncedPackages();
            const installedPackages = await npmService.getInstalledPackages();

            console.log('[Main] Registry packages:', registryPackages.length);
            console.log('[Main] Synced packages:', syncedPackages);

            const result = registryPackages.map(pkg => {
                const npmPkg = installedPackages.find(p => p.name === pkg.name);
                const isInstalled = !!npmPkg;
                const currentVersion = npmPkg?.version;
                const isSynced = syncedPackages.includes(pkg.name);

                let status: PackageStatus = PackageStatus.NOT_INSTALLED;
                if (isInstalled) {
                    status = currentVersion === pkg.version
                        ? PackageStatus.INSTALLED
                        : PackageStatus.UPDATE_AVAILABLE;
                }

                return {
                    name: pkg.name,
                    currentVersion,
                    latestVersion: pkg.version,
                    description: pkg.description,
                    status,
                    isSynced
                };
            });

            console.log('[Main] Returning packages:', result.length);
            return result;
        } catch (error: any) {
            console.error('[Main] Failed to list packages:', error);
            return [];
        }
    },

    async installPackage(packageName: string): Promise<OperationResult> {
        try {
            console.log(`[Main] Installing ${packageName}...`);

            // npm install handles scoped registry from .npmrc
            await npmService.install(packageName);
            console.log(`[Main] npm install completed`);

            // Sync to assets/packages
            const result = await syncService.syncPackage(packageName);
            console.log(`[Main] Sync completed`);

            return result;
        } catch (error: any) {
            console.error(`[Main] Failed to install ${packageName}:`, error);
            return { success: false, message: error.message };
        }
    },

    async updatePackage(packageName: string): Promise<OperationResult> {
        try {
            console.log(`[Main] Updating ${packageName}...`);

            // npm install will update to latest
            await npmService.install(packageName);

            // Re-sync to assets/packages
            const result = await syncService.syncPackage(packageName);

            return { success: true, message: `${packageName} updated` };
        } catch (error: any) {
            console.error(`[Main] Failed to update ${packageName}:`, error);
            return { success: false, message: error.message };
        }
    },

    async removePackage(packageName: string): Promise<OperationResult> {
        try {
            console.log(`[Main] Removing ${packageName}...`);

            // Remove from assets/packages first
            await syncService.removePackage(packageName);
            console.log(`[Main] Removed from assets`);

            // npm uninstall handles dependency cleanup automatically
            await npmService.uninstall(packageName);
            console.log(`[Main] npm uninstall completed`);

            return { success: true, message: `${packageName} removed` };
        } catch (error: any) {
            console.error(`[Main] Failed to remove ${packageName}:`, error);
            return { success: false, message: error.message };
        }
    },

    async npmLogin(): Promise<OperationResult> {
        return npmService.login(CPM_REGISTRY);
    },

    async npmLogout(): Promise<OperationResult> {
        return npmService.logout(CPM_REGISTRY);
    },

    async checkAuthStatus(): Promise<AuthStatus> {
        return npmService.checkAuthStatus(CPM_REGISTRY);
    },

    async syncPackage(packageName: string): Promise<OperationResult> {
        return syncService.syncPackage(packageName);
    },

    async syncAll(): Promise<OperationResult> {
        return syncService.syncAll();
    },

    async installMissingPackages(): Promise<OperationResult> {
        try {
            const syncedNames = syncService.getSyncedPackages();
            const installedPackages = await npmService.getInstalledPackages();
            const installedNames = installedPackages.map(p => p.name);

            const missingPackages = syncedNames.filter(name => !installedNames.includes(name));

            if (missingPackages.length === 0) {
                return { success: true, message: 'All packages already installed' };
            }

            for (const packageName of missingPackages) {
                await npmService.install(packageName);
                await syncService.syncPackage(packageName);
            }

            return { success: true, message: `Installed ${missingPackages.length} packages: ${missingPackages.join(', ')}` };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    },

    async getInstalledPackages() {
        console.log('[Main] getInstalledPackages() called');
        try {
            const syncedNames = syncService.getSyncedPackages();
            const npmPackages = await npmService.getInstalledPackages();

            const packages = syncedNames.map(name => {
                const npmPkg = npmPackages.find(p => p.name === name);
                return {
                    name,
                    version: npmPkg?.version || 'unknown'
                };
            });

            console.log('[Main] Installed packages:', packages);
            return packages;
        } catch (e) {
            console.error('[Main] Error getting installed packages:', e);
            return [];
        }
    },

    getAuthToken(): string | null {
        console.log('[Main] getAuthToken() called');
        try {
            const fs = require('fs');
            const path = require('path');
            const os = require('os');
            const npmrcPath = path.join(os.homedir(), '.npmrc');

            if (!fs.existsSync(npmrcPath)) {
                console.log('[Main] .npmrc not found');
                return null;
            }

            const npmrc = fs.readFileSync(npmrcPath, 'utf-8');
            const lines = npmrc.split('\n');

            for (const line of lines) {
                if (line.includes('cpm.playablelabs.studio') && line.includes('_authToken')) {
                    const match = line.match(/_authToken=(.+)/);
                    if (match) {
                        console.log('[Main] Token found');
                        return match[1].trim();
                    }
                }
            }
            console.log('[Main] Token not found');
            return null;
        } catch (e) {
            console.error('[Main] Error reading token:', e);
            return null;
        }
    }
};

export function load() {
    console.log('[Main] ========== EXTENSION LOADING ==========');
    try {
        const projectPath = Editor.Project.path;
        console.log('[Main] Project path:', projectPath);

        cpmApi = new CpmApiService(CPM_REGISTRY);
        console.log('[Main] CpmApiService created');

        // npm operations run in project directory
        npmService = new NpmService(projectPath);
        console.log('[Main] NpmService created');

        // Sync from project's node_modules to assets/packages
        syncService = new SyncService(projectPath);
        console.log('[Main] SyncService created');

        console.log('[Main] Extension loaded successfully');
    } catch (e) {
        console.error('[Main] Error during load:', e);
    }
}

export function unload() {
    console.log('[package-manager] Extension unloaded');
}
