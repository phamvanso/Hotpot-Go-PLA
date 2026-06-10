import { spawn, exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { InstalledPackage, AuthStatus, OperationResult } from '../types';

const CPM_REGISTRY = 'https://cpm.playablelabs.studio';

export class NpmService {
    private projectPath: string;

    constructor(projectPath: string) {
        this.projectPath = projectPath;
    }

    private execNpm(args: string[]): Promise<string> {
        return new Promise((resolve, reject) => {
            const isWindows = process.platform === 'win32';
            const npmCmd = isWindows ? 'npm.cmd' : 'npm';

            console.log(`[NpmService] Running: npm ${args.join(' ')} in ${this.projectPath}`);

            const child = spawn(npmCmd, args, {
                cwd: this.projectPath,
                shell: true,
                env: { ...process.env }
            });

            let stdout = '';
            let stderr = '';

            child.stdout.on('data', (data) => stdout += data.toString());
            child.stderr.on('data', (data) => stderr += data.toString());

            child.on('close', (code) => {
                if (code === 0) {
                    console.log(`[NpmService] Success: ${stdout}`);
                    resolve(stdout);
                } else {
                    console.error(`[NpmService] Error: ${stderr}`);
                    reject(new Error(stderr || `npm exited with code ${code}`));
                }
            });

            child.on('error', reject);
        });
    }

    async install(packageName: string): Promise<void> {
        await this.execNpm(['install', packageName, '--no-save']);
    }

    async uninstall(packageName: string): Promise<void> {
        await this.execNpm(['uninstall', packageName, '--no-save']);
    }

    async getInstalledPackages(): Promise<InstalledPackage[]> {
        try {
            const output = await this.execNpm(['list', '--json', '--depth=0']);
            const json = JSON.parse(output);

            return Object.entries(json.dependencies || {})
                .map(([name, info]: [string, any]) => ({
                    name,
                    version: info.version
                }));
        } catch {
            return [];
        }
    }

    async login(registry: string = CPM_REGISTRY): Promise<OperationResult> {
        return new Promise((resolve) => {
            const isWindows = process.platform === 'win32';
            const terminalCmd = isWindows
                ? `start cmd /k "npm login --registry=${registry} --scope=@playablelabs"`
                : `x-terminal-emulator -e "npm login --registry=${registry} --scope=@playablelabs"`;

            exec(terminalCmd, (error) => {
                if (error) {
                    resolve({ success: false, message: 'Failed to open terminal for login' });
                } else {
                    resolve({ success: true, message: 'Login terminal opened. Please complete login in the terminal.' });
                }
            });
        });
    }

    async logout(registry: string = CPM_REGISTRY): Promise<OperationResult> {
        try {
            await this.execNpm(['logout', '--registry', registry, '--scope=@playablelabs']);
            return { success: true, message: 'Logged out successfully' };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }

    async checkAuthStatus(registry: string = CPM_REGISTRY): Promise<AuthStatus> {
        try {
            const output = await this.execNpm(['whoami', '--registry', registry]);
            return {
                isLoggedIn: true,
                username: output.trim(),
                registry
            };
        } catch {
            return {
                isLoggedIn: false,
                registry
            };
        }
    }
}
