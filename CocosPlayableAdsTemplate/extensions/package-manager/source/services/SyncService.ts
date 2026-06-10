import fs from 'fs-extra';
import path from 'path';
import { OperationResult } from '../types';

export class SyncService {
    private projectPath: string;
    private packageJsonPath: string;
    private assetsPackagesPath: string;
    private nodeModulesPath: string;

    constructor(projectPath: string) {
        this.projectPath = projectPath;
        this.packageJsonPath = path.join(projectPath, 'package.json');
        this.assetsPackagesPath = path.join(projectPath, 'assets', 'packages');
        this.nodeModulesPath = path.join(projectPath, 'node_modules');
    }

    private readPackageJson(): any {
        return JSON.parse(fs.readFileSync(this.packageJsonPath, 'utf-8'));
    }

    private writePackageJson(pkg: any): void {
        fs.writeFileSync(this.packageJsonPath, JSON.stringify(pkg, null, 2));
    }

    getSyncedPackages(): string[] {
        const pkg = this.readPackageJson();
        return pkg.playableSync || [];
    }

    async syncPackage(packageName: string): Promise<OperationResult> {
        try {
            const sourcePath = path.join(this.nodeModulesPath, packageName);
            const targetPath = path.join(this.assetsPackagesPath, packageName);

            if (!fs.existsSync(sourcePath)) {
                return { success: false, message: `${packageName} not found in node_modules` };
            }

            // Ensure target directory exists
            await fs.ensureDir(this.assetsPackagesPath);

            // Remove old version and copy new
            await fs.remove(targetPath);
            await fs.copy(sourcePath, targetPath);

            // Add to playableSync
            const pkg = this.readPackageJson();
            pkg.playableSync = pkg.playableSync || [];
            if (!pkg.playableSync.includes(packageName)) {
                pkg.playableSync.push(packageName);
                this.writePackageJson(pkg);
            }

            Editor.Message.send('asset-db', 'refresh-asset', `db://assets/packages/${packageName}`);

            return { success: true, message: `${packageName} synced to assets/packages` };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }

    async removePackage(packageName: string): Promise<OperationResult> {
        try {
            const targetPath = path.join(this.assetsPackagesPath, packageName);

            // Remove from assets/packages
            if (fs.existsSync(targetPath)) {
                await fs.remove(targetPath);
            }

            // Remove .meta file
            const metaPath = `${targetPath}.meta`;
            if (fs.existsSync(metaPath)) {
                await fs.remove(metaPath);
            }

            // Remove from playableSync
            const pkg = this.readPackageJson();
            pkg.playableSync = (pkg.playableSync || []).filter((n: string) => n !== packageName);
            this.writePackageJson(pkg);

            Editor.Message.send('asset-db', 'refresh-asset', 'db://assets/packages');

            return { success: true, message: `${packageName} removed from assets/packages` };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }

    async syncAll(): Promise<OperationResult> {
        try {
            const packages = this.getSyncedPackages();
            for (const packageName of packages) {
                await this.syncPackage(packageName);
            }
            Editor.Message.send('asset-db', 'refresh-asset', 'db://assets/packages');
            return { success: true, message: 'All packages synced' };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }
}
