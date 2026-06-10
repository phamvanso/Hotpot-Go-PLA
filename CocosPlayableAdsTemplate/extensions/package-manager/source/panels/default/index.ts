import { readFileSync, existsSync } from 'fs-extra';
import { join } from 'path';
import { homedir } from 'os';
import { PackageViewModel, AuthStatus, OperationResult } from '../../types';

const EXTENSION_NAME = 'package-manager';

function escapeHtml(str: string): string {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function getAuthToken(): string | null {
    try {
        const npmrcPath = join(homedir(), '.npmrc');
        if (!existsSync(npmrcPath)) {
            console.log('[Panel] .npmrc not found');
            return null;
        }

        const npmrc = readFileSync(npmrcPath, 'utf-8');
        const lines = npmrc.split('\n');

        for (const line of lines) {
            if (line.includes('cpm.playablelabs.studio') && line.includes('_authToken')) {
                const match = line.match(/_authToken=(.+)/);
                if (match) {
                    console.log('[Panel] Token found');
                    return match[1].trim();
                }
            }
        }
        console.log('[Panel] Token not found in .npmrc');
        return null;
    } catch (e) {
        console.error('[Panel] Error reading token:', e);
        return null;
    }
}

module.exports = Editor.Panel.define({
    listeners: {
        show() {
            console.log('[package-manager] Panel shown');
        },
        hide() {
            console.log('[package-manager] Panel hidden');
        },
    },

    template: readFileSync(join(__dirname, '../../../static/template/default/index.html'), 'utf-8'),
    style: readFileSync(join(__dirname, '../../../static/style/default/index.css'), 'utf-8'),

    $: {
        'package-list': '#package-list',
        'refresh-btn': '#refresh-btn',
        'login-btn': '#login-btn',
        'logout-btn': '#logout-btn',
        'auth-status': '#auth-status',
        'search-input': '#search-input',
        'loading': '#loading',
        'empty-state': '#empty-state',
        'install-missing-btn': '#install-missing-btn',
    },

    methods: {
        async refresh(this: any) {
            console.log('[Panel] refresh() called');
            this.showLoading(true);
            try {
                // Fetch registry packages and installed packages in parallel
                console.log('[Panel] Fetching packages...');
                const [registryPackages, installedPackages] = await Promise.all([
                    this.fetchPackagesFromRegistry(),
                    Editor.Message.request(EXTENSION_NAME, 'get-installed-packages')
                ]);

                console.log('[Panel] Registry packages:', registryPackages);
                console.log('[Panel] Installed packages:', installedPackages);

                // Merge registry with installed status
                const packages = this.mergePackages(registryPackages, installedPackages || []);

                console.log('[Panel] Final packages:', packages);
                this.allPackages = packages;
                this.renderPackages(packages);
            } catch (error) {
                console.error('[Panel] Failed to load packages:', error);
            }
            this.showLoading(false);
        },

        async fetchPackagesFromRegistry(this: any): Promise<any[]> {
            const token = getAuthToken();
            console.log('[Panel] Got token:', !!token);

            const response = await fetch('https://cpm.playablelabs.studio/-/verdaccio/data/packages', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'x-client': 'verdaccio-ui',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                credentials: 'include'
            });

            console.log('[Panel] Response status:', response.status);

            if (!response.ok) {
                console.error('[Panel] API error:', response.status, response.statusText);
                return [];
            }

            const data = await response.json();
            console.log('[Panel] API response:', data);

            if (Array.isArray(data)) {
                return data.map((pkg: any) => ({
                    name: pkg.name,
                    version: pkg.version || '0.0.0',
                    description: pkg.description || ''
                }));
            }
            return [];
        },

        mergePackages(this: any, registryPackages: any[], installedPackages: any[]): any[] {
            return registryPackages.map(pkg => {
                const installed = installedPackages.find((i: any) => i.name === pkg.name);
                return {
                    name: pkg.name,
                    currentVersion: installed?.version,
                    latestVersion: pkg.version,
                    description: pkg.description,
                    status: installed
                        ? (installed.version === pkg.version ? 'installed' : 'update_available')
                        : 'not_installed',
                    isSynced: !!installed
                };
            });
        },

        async checkAuth(this: any) {
            try {
                const status: AuthStatus = await Editor.Message.request(EXTENSION_NAME, 'check-auth-status');
                this.updateAuthUI(status);
            } catch (error) {
                console.error('[package-manager] Failed to check auth:', error);
            }
        },

        updateAuthUI(this: any, status: AuthStatus) {
            if (status.isLoggedIn) {
                this.$['auth-status'].textContent = `Logged in: ${status.username}`;
                this.$['login-btn'].style.display = 'none';
                this.$['logout-btn'].style.display = 'block';
            } else {
                this.$['auth-status'].textContent = 'Not logged in';
                this.$['login-btn'].style.display = 'block';
                this.$['logout-btn'].style.display = 'none';
            }
        },

        async login(this: any) {
            const result: OperationResult = await Editor.Message.request(EXTENSION_NAME, 'npm-login');
            if (result.success) {
                Editor.Dialog.info('Login', { detail: result.message });
            } else {
                Editor.Dialog.error('Login Failed', { detail: result.message });
            }
            setTimeout(() => this.checkAuth(), 5000);
        },

        async logout(this: any) {
            const result: OperationResult = await Editor.Message.request(EXTENSION_NAME, 'npm-logout');
            if (result.success) {
                Editor.Dialog.info('Logout', { detail: result.message });
            } else {
                Editor.Dialog.error('Logout Failed', { detail: result.message });
            }
            await this.checkAuth();
        },

        renderPackages(this: any, packages: PackageViewModel[]) {
            const list = this.$['package-list'];
            const emptyState = this.$['empty-state'];

            if (packages.length === 0) {
                list.innerHTML = '';
                emptyState.style.display = 'flex';
                return;
            }

            emptyState.style.display = 'none';
            list.innerHTML = packages.map((pkg: PackageViewModel) => this.renderPackageItem(pkg)).join('');

            packages.forEach((pkg: PackageViewModel) => {
                const item = list.querySelector(`[data-package="${pkg.name}"]`);
                if (!item) return;

                const installBtn = item.querySelector('.install-btn');
                const updateBtn = item.querySelector('.update-btn');
                const removeBtn = item.querySelector('.remove-btn');

                if (installBtn) {
                    installBtn.addEventListener('click', () => this.installPackage(pkg.name));
                }
                if (updateBtn) {
                    updateBtn.addEventListener('click', () => this.updatePackage(pkg.name));
                }
                if (removeBtn) {
                    removeBtn.addEventListener('click', () => this.removePackage(pkg.name));
                }
            });
        },

        renderPackageItem(this: any, pkg: PackageViewModel): string {
            // Sanitize all user-controlled content to prevent XSS
            const safeName = escapeHtml(pkg.name);
            const safeDescription = escapeHtml(pkg.description || 'No description');
            const safeLatestVersion = escapeHtml(pkg.latestVersion || '');
            const safeCurrentVersion = escapeHtml(pkg.currentVersion || '');
            const safeStatus = escapeHtml(pkg.status || '');

            let versionText = '';
            let actionButtons = '';

            switch (pkg.status) {
                case 'not_installed':
                    versionText = `Latest: ${safeLatestVersion}`;
                    actionButtons = '<button class="action-btn install-btn">Install</button>';
                    break;
                case 'installed':
                    versionText = `Installed: ${safeCurrentVersion}`;
                    actionButtons = '<button class="action-btn remove-btn">Remove</button>';
                    break;
                case 'update_available':
                    versionText = `${safeCurrentVersion} <span class="update-arrow">→</span> ${safeLatestVersion}`;
                    actionButtons = `
                        <button class="action-btn update-btn">Update</button>
                        <button class="action-btn remove-btn">Remove</button>
                    `;
                    break;
                default:
                    versionText = safeLatestVersion;
                    actionButtons = '<span class="action-loading">Processing...</span>';
            }

            return `
                <div class="package-item status-${safeStatus}" data-package="${safeName}">
                    <div class="package-info">
                        <div class="package-name">${safeName}</div>
                        <div class="package-description">${safeDescription}</div>
                        <div class="package-version">${versionText}</div>
                    </div>
                    <div class="package-actions">
                        ${actionButtons}
                    </div>
                </div>
            `;
        },

        async installPackage(this: any, name: string) {
            this.showLoading(true);
            try {
                const result: OperationResult = await Editor.Message.request(EXTENSION_NAME, 'install-package', name);
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                } else {
                    Editor.Dialog.error('Install Failed', { detail: result.message });
                }
            } catch (error: any) {
                Editor.Dialog.error('Install Failed', { detail: error.message });
            }
            await this.refresh();
        },

        async updatePackage(this: any, name: string) {
            this.showLoading(true);
            try {
                const result: OperationResult = await Editor.Message.request(EXTENSION_NAME, 'update-package', name);
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                } else {
                    Editor.Dialog.error('Update Failed', { detail: result.message });
                }
            } catch (error: any) {
                Editor.Dialog.error('Update Failed', { detail: error.message });
            }
            await this.refresh();
        },

        async removePackage(this: any, name: string) {
            const confirmed = await Editor.Dialog.warn('Confirm Remove', {
                detail: `Are you sure you want to remove ${name}?`,
                buttons: ['Cancel', 'Remove']
            });

            if (confirmed.response !== 1) return;

            this.showLoading(true);
            try {
                const result: OperationResult = await Editor.Message.request(EXTENSION_NAME, 'remove-package', name);
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                } else {
                    Editor.Dialog.error('Remove Failed', { detail: result.message });
                }
            } catch (error: any) {
                Editor.Dialog.error('Remove Failed', { detail: error.message });
            }
            await this.refresh();
        },

        async installMissing(this: any) {
            this.showLoading(true);
            try {
                const result: OperationResult = await Editor.Message.request(EXTENSION_NAME, 'install-missing-packages');
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                } else {
                    Editor.Dialog.error('Install Missing Failed', { detail: result.message });
                }
            } catch (error: any) {
                Editor.Dialog.error('Install Missing Failed', { detail: error.message });
            }
            await this.refresh();
        },

        filterPackages(this: any, query: string) {
            const filtered = this.allPackages.filter((pkg: PackageViewModel) =>
                pkg.name.toLowerCase().includes(query.toLowerCase()) ||
                (pkg.description && pkg.description.toLowerCase().includes(query.toLowerCase()))
            );
            this.renderPackages(filtered);
        },

        showLoading(this: any, show: boolean) {
            this.$['loading'].style.display = show ? 'flex' : 'none';
        },
    },

    ready(this: any) {
        this.allPackages = [];

        this.$['refresh-btn'].addEventListener('click', () => this.refresh());
        this.$['install-missing-btn'].addEventListener('click', () => this.installMissing());
        this.$['login-btn'].addEventListener('click', () => this.login());
        this.$['logout-btn'].addEventListener('click', () => this.logout());
        this.$['search-input'].addEventListener('input', (e: Event) => {
            const target = e.target as HTMLInputElement;
            this.filterPackages(target.value);
        });

        this.refresh();
        this.checkAuth();
    },

    beforeClose() { },
    close() { },
});
