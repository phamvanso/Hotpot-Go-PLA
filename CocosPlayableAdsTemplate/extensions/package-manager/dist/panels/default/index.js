"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs_extra_1 = require("fs-extra");
const path_1 = require("path");
const os_1 = require("os");
const EXTENSION_NAME = 'package-manager';
function escapeHtml(str) {
    if (!str)
        return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
function getAuthToken() {
    try {
        const npmrcPath = (0, path_1.join)((0, os_1.homedir)(), '.npmrc');
        if (!(0, fs_extra_1.existsSync)(npmrcPath)) {
            console.log('[Panel] .npmrc not found');
            return null;
        }
        const npmrc = (0, fs_extra_1.readFileSync)(npmrcPath, 'utf-8');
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
    }
    catch (e) {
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
    template: (0, fs_extra_1.readFileSync)((0, path_1.join)(__dirname, '../../../static/template/default/index.html'), 'utf-8'),
    style: (0, fs_extra_1.readFileSync)((0, path_1.join)(__dirname, '../../../static/style/default/index.css'), 'utf-8'),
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
        async refresh() {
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
            }
            catch (error) {
                console.error('[Panel] Failed to load packages:', error);
            }
            this.showLoading(false);
        },
        async fetchPackagesFromRegistry() {
            const token = getAuthToken();
            console.log('[Panel] Got token:', !!token);
            const response = await fetch('https://cpm.playablelabs.studio/-/verdaccio/data/packages', {
                method: 'GET',
                headers: Object.assign({ 'Accept': 'application/json', 'x-client': 'verdaccio-ui' }, (token ? { 'Authorization': `Bearer ${token}` } : {})),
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
                return data.map((pkg) => ({
                    name: pkg.name,
                    version: pkg.version || '0.0.0',
                    description: pkg.description || ''
                }));
            }
            return [];
        },
        mergePackages(registryPackages, installedPackages) {
            return registryPackages.map(pkg => {
                const installed = installedPackages.find((i) => i.name === pkg.name);
                return {
                    name: pkg.name,
                    currentVersion: installed === null || installed === void 0 ? void 0 : installed.version,
                    latestVersion: pkg.version,
                    description: pkg.description,
                    status: installed
                        ? (installed.version === pkg.version ? 'installed' : 'update_available')
                        : 'not_installed',
                    isSynced: !!installed
                };
            });
        },
        async checkAuth() {
            try {
                const status = await Editor.Message.request(EXTENSION_NAME, 'check-auth-status');
                this.updateAuthUI(status);
            }
            catch (error) {
                console.error('[package-manager] Failed to check auth:', error);
            }
        },
        updateAuthUI(status) {
            if (status.isLoggedIn) {
                this.$['auth-status'].textContent = `Logged in: ${status.username}`;
                this.$['login-btn'].style.display = 'none';
                this.$['logout-btn'].style.display = 'block';
            }
            else {
                this.$['auth-status'].textContent = 'Not logged in';
                this.$['login-btn'].style.display = 'block';
                this.$['logout-btn'].style.display = 'none';
            }
        },
        async login() {
            const result = await Editor.Message.request(EXTENSION_NAME, 'npm-login');
            if (result.success) {
                Editor.Dialog.info('Login', { detail: result.message });
            }
            else {
                Editor.Dialog.error('Login Failed', { detail: result.message });
            }
            setTimeout(() => this.checkAuth(), 5000);
        },
        async logout() {
            const result = await Editor.Message.request(EXTENSION_NAME, 'npm-logout');
            if (result.success) {
                Editor.Dialog.info('Logout', { detail: result.message });
            }
            else {
                Editor.Dialog.error('Logout Failed', { detail: result.message });
            }
            await this.checkAuth();
        },
        renderPackages(packages) {
            const list = this.$['package-list'];
            const emptyState = this.$['empty-state'];
            if (packages.length === 0) {
                list.innerHTML = '';
                emptyState.style.display = 'flex';
                return;
            }
            emptyState.style.display = 'none';
            list.innerHTML = packages.map((pkg) => this.renderPackageItem(pkg)).join('');
            packages.forEach((pkg) => {
                const item = list.querySelector(`[data-package="${pkg.name}"]`);
                if (!item)
                    return;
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
        renderPackageItem(pkg) {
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
        async installPackage(name) {
            this.showLoading(true);
            try {
                const result = await Editor.Message.request(EXTENSION_NAME, 'install-package', name);
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                }
                else {
                    Editor.Dialog.error('Install Failed', { detail: result.message });
                }
            }
            catch (error) {
                Editor.Dialog.error('Install Failed', { detail: error.message });
            }
            await this.refresh();
        },
        async updatePackage(name) {
            this.showLoading(true);
            try {
                const result = await Editor.Message.request(EXTENSION_NAME, 'update-package', name);
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                }
                else {
                    Editor.Dialog.error('Update Failed', { detail: result.message });
                }
            }
            catch (error) {
                Editor.Dialog.error('Update Failed', { detail: error.message });
            }
            await this.refresh();
        },
        async removePackage(name) {
            const confirmed = await Editor.Dialog.warn('Confirm Remove', {
                detail: `Are you sure you want to remove ${name}?`,
                buttons: ['Cancel', 'Remove']
            });
            if (confirmed.response !== 1)
                return;
            this.showLoading(true);
            try {
                const result = await Editor.Message.request(EXTENSION_NAME, 'remove-package', name);
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                }
                else {
                    Editor.Dialog.error('Remove Failed', { detail: result.message });
                }
            }
            catch (error) {
                Editor.Dialog.error('Remove Failed', { detail: error.message });
            }
            await this.refresh();
        },
        async installMissing() {
            this.showLoading(true);
            try {
                const result = await Editor.Message.request(EXTENSION_NAME, 'install-missing-packages');
                if (result.success) {
                    Editor.Dialog.info('Success', { detail: result.message });
                }
                else {
                    Editor.Dialog.error('Install Missing Failed', { detail: result.message });
                }
            }
            catch (error) {
                Editor.Dialog.error('Install Missing Failed', { detail: error.message });
            }
            await this.refresh();
        },
        filterPackages(query) {
            const filtered = this.allPackages.filter((pkg) => pkg.name.toLowerCase().includes(query.toLowerCase()) ||
                (pkg.description && pkg.description.toLowerCase().includes(query.toLowerCase())));
            this.renderPackages(filtered);
        },
        showLoading(show) {
            this.$['loading'].style.display = show ? 'flex' : 'none';
        },
    },
    ready() {
        this.allPackages = [];
        this.$['refresh-btn'].addEventListener('click', () => this.refresh());
        this.$['install-missing-btn'].addEventListener('click', () => this.installMissing());
        this.$['login-btn'].addEventListener('click', () => this.login());
        this.$['logout-btn'].addEventListener('click', () => this.logout());
        this.$['search-input'].addEventListener('input', (e) => {
            const target = e.target;
            this.filterPackages(target.value);
        });
        this.refresh();
        this.checkAuth();
    },
    beforeClose() { },
    close() { },
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zb3VyY2UvcGFuZWxzL2RlZmF1bHQvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBb0Q7QUFDcEQsK0JBQTRCO0FBQzVCLDJCQUE2QjtBQUc3QixNQUFNLGNBQWMsR0FBRyxpQkFBaUIsQ0FBQztBQUV6QyxTQUFTLFVBQVUsQ0FBQyxHQUFXO0lBQzNCLElBQUksQ0FBQyxHQUFHO1FBQUUsT0FBTyxFQUFFLENBQUM7SUFDcEIsT0FBTyxHQUFHO1NBQ0wsT0FBTyxDQUFDLElBQUksRUFBRSxPQUFPLENBQUM7U0FDdEIsT0FBTyxDQUFDLElBQUksRUFBRSxNQUFNLENBQUM7U0FDckIsT0FBTyxDQUFDLElBQUksRUFBRSxNQUFNLENBQUM7U0FDckIsT0FBTyxDQUFDLElBQUksRUFBRSxRQUFRLENBQUM7U0FDdkIsT0FBTyxDQUFDLElBQUksRUFBRSxRQUFRLENBQUMsQ0FBQztBQUNqQyxDQUFDO0FBRUQsU0FBUyxZQUFZO0lBQ2pCLElBQUksQ0FBQztRQUNELE1BQU0sU0FBUyxHQUFHLElBQUEsV0FBSSxFQUFDLElBQUEsWUFBTyxHQUFFLEVBQUUsUUFBUSxDQUFDLENBQUM7UUFDNUMsSUFBSSxDQUFDLElBQUEscUJBQVUsRUFBQyxTQUFTLENBQUMsRUFBRSxDQUFDO1lBQ3pCLE9BQU8sQ0FBQyxHQUFHLENBQUMsMEJBQTBCLENBQUMsQ0FBQztZQUN4QyxPQUFPLElBQUksQ0FBQztRQUNoQixDQUFDO1FBRUQsTUFBTSxLQUFLLEdBQUcsSUFBQSx1QkFBWSxFQUFDLFNBQVMsRUFBRSxPQUFPLENBQUMsQ0FBQztRQUMvQyxNQUFNLEtBQUssR0FBRyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDO1FBRWhDLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxFQUFFLENBQUM7WUFDdkIsSUFBSSxJQUFJLENBQUMsUUFBUSxDQUFDLHlCQUF5QixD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QUMsS0FBSyxFQUFFLENBQUMsQ0FBQztRQUNsRSxJQUFJLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxDQUFDLGdCQUFnQixDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQztRQUNwRSxJQUFJLENBQUMsQ0FBQyxDQUFDLGNBQWMsQ0FBQyxDQUFDLGdCQUFnQixDQUFDLE9BQU8sRUFBRSxDQUFDLENBQVEsRUFBRSxFQUFFO1lBQzFELE1BQU0sTUFBTSxHQUFHLENBQUMsQ0FBQyxNQUEwQixDQUFDO1lBQzVDLElBQUksQ0FBQyxjQUFjLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3RDLENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2YsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDO0lBQ3JCLENBQUM7SUFFRCxXQUFXLEtBQUssQ0FBQztJQUNqQixLQUFLLEtBQUssQ0FBQztDQUNkLENBQUMsQ0FBQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHJlYWRGaWxlU3luYywgZXhpc3RzU3luYyB9IGZyb20gJ2ZzLWV4dHJhJztcclxuaW1wb3J0IHsgam9pbiB9IGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgeyBob21lZGlyIH0gZnJvbSAnb3MnO1xyXG5pbXBvcnQgeyBQYWNrYWdlVmlld01vZGVsLCBBdXRoU3RhdHVzLCBPcGVyYXRpb25SZXN1bHQgfSBmcm9tICcuLi8uLi90eXBlcyc7XHJcblxyXG5jb25zdCBFWFRFTlNJT05fTkFNRSA9ICdwYWNrYWdlLW1hbmFnZXInO1xyXG5cclxuZnVuY3Rpb24gZXNjYXBlSHRtbChzdHI6IHN0cmluZyk6IHN0cmluZyB7XHJcbiAgICBpZiAoIXN0cikgcmV0dXJuICcnO1xyXG4gICAgcmV0dXJuIHN0clxyXG4gICAgICAgIC5yZXBsYWNlKC8mL2csICcmYW1wOycpXHJcbiAgICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxyXG4gICAgICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcclxuICAgICAgICAucmVwbGFjZSgvXCIvZywgJyZxdW90OycpXHJcbiAgICAgICAgLnJlcGxhY2UoLycvZywgJyYjMDM5OycpO1xyXG59XHJcblxyXG5mdW5jdGlvbiBnZXRBdXRoVG9rZW4oKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICB0cnkge1xyXG4gICAgICAgIGNvbnN0IG5wbXJjUGF0aCA9IGpvaW4oaG9tZWRpcigpLCAnLm5wbXJjJyk7XHJcbiAgICAgICAgaWYgKCFleGlzdHNTeW5jKG5wbXJjUGF0aCkpIHtcclxuICAgICAgICAgICAgY29uc29sZS5sb2coJ1tQYW5lbF0gLm5wbXJjIG5vdCBmb3VuZCcpO1xyXG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGNvbnN0IG5wbXJjID0gcmVhZEZpbGVTeW5jKG5wbXJjUGF0aCwgJ3V0Zi04Jyk7XHJcbiAgICAgICAgY29uc3QgbGluZXMgPSBucG1yYy5zcGxpdCgnXFxuJyk7XHJcblxyXG4gICAgICAgIGZvciAoY29uc3QgbGluZSBvZiBsaW5lcykge1xyXG4gICAgICAgICAgICBpZiAobGluZS5pbmNsdWRlcygnY3BtLnBsYXlhYmxlbGFicy5zdHVkaW8nKSAmJiBsaW5lLmluY2x1ZGVzKCdfYXV0aFRva2VuJykpIHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IG1hdGNoID0gbGluZS5tYXRjaCgvX2F1dGhUb2tlbj0oLispLyk7XHJcbiAgICAgICAgICAgICAgICBpZiAobWF0Y2gpIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW1BhbmVsXSBUb2tlbiBmb3VuZCcpO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBtYXRjaFsxXS50cmltKCk7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9XHJcbiAgICAgICAgY29uc29sZS5sb2coJ1tQYW5lbF0gVG9rZW4gbm90IGZvdW5kIGluIC5ucG1yYycpO1xyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfSBjYXRjaCAoZSkge1xyXG4gICAgICAgIGNvbnNvbGUuZXJyb3IoJ1tQYW5lbF0gRXJyb3IgcmVhZGluZyB0b2tlbjonLCBlKTtcclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxufVxyXG5cclxubW9kdWxlLmV4cG9ydHMgPSBFZGl0b3IuUGFuZWwuZGVmaW5lKHtcclxuICAgIGxpc3RlbmVyczoge1xyXG4gICAgICAgIHNob3coKSB7XHJcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbcGFja2FnZS1tYW5hZ2VyXSBQYW5lbCBzaG93bicpO1xyXG4gICAgICAgIH0sXHJcbiAgICAgICAgaGlkZSgpIHtcclxuICAgICAgICAgICAgY29uc29sZS5sb2coJ1twYWNrYWdlLW1hbmFnZXJdIFBhbmVsIGhpZGRlbicpO1xyXG4gICAgICAgIH0sXHJcbiAgICB9LFxyXG5cclxuICAgIHRlbXBsYXRlOiByZWFkRmlsZVN5bmMoam9pbihfX2Rpcm5hbWUsICcuLi8uLi8uLi9zdGF0aWMvdGVtcGxhdGUvZGVmYXVsdC9pbmRleC5odG1sJyksICd1dGYtOCcpLFxyXG4gICAgc3R5bGU6IHJlYWRGaWxlU3luYyhqb2luKF9fZGlybmFtZSwgJy4uLy4uLy4uL3N0YXRpYy9zdHlsZS9kZWZhdWx0L2luZGV4LmNzcycpLCAndXRmLTgnKSxcclxuXHJcbiAgICAkOiB7XHJcbiAgICAgICAgJ3BhY2thZ2UtbGlzdCc6ICcjcGFja2FnZS1saXN0JyxcclxuICAgICAgICAncmVmcmVzaC1idG4nOiAnI3JlZnJlc2gtYnRuJyxcclxuICAgICAgICAnbG9naW4tYnRuJzogJyNsb2dpbi1idG4nLFxyXG4gICAgICAgICdsb2dvdXQtYnRuJzogJyNsb2dvdXQtYnRuJyxcclxuICAgICAgICAnYXV0aC1zdGF0dXMnOiAnI2F1dGgtc3RhdHVzJyxcclxuICAgICAgICAnc2VhcmNoLWlucHV0JzogJyNzZWFyY2gtaW5wdXQnLFxyXG4gICAgICAgICdsb2FkaW5nJzogJyNsb2FkaW5nJyxcclxuICAgICAgICAnZW1wdHktc3RhdGUnOiAnI2VtcHR5LXN0YXRlJyxcclxuICAgICAgICAnaW5zdGFsbC1taXNzaW5nLWJ0bic6ICcjaW5zdGFsbC1taXNzaW5nLWJ0bicsXHJcbiAgICB9LFxyXG5cclxuICAgIG1ldGhvZHM6IHtcclxuICAgICAgICBhc3luYyByZWZyZXNoKHRoaXM6IGFueSkge1xyXG4gICAgICAgICAgICBjb25zb2xlLmxvZygnW1BhbmVsXSByZWZyZXNoKCkgY2FsbGVkJyk7XHJcbiAgICAgICAgICAgIHRoaXMuc2hvd0xvYWRpbmcodHJ1ZSk7XHJcbiAgICAgICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgICAgICAvLyBGZXRjaCByZWdpc3RyeSBwYWNrYWdlcyBhbmQgaW5zdGFsbGVkIHBhY2thZ2VzIGluIHBhcmFsbGVsXHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW1BhbmVsXSBGZXRjaGluZyBwYWNrYWdlcy4uLicpO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgW3JlZ2lzdHJ5UGFja2FnZXMsIGluc3RhbGxlZFBhY2thZ2VzXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcclxuICAgICAgICAgICAgICAgICAgICB0aGlzLmZldGNoUGFja2FnZXNGcm9tUmVnaXN0cnkoKSxcclxuICAgICAgICAgICAgICAgICAgICBFZGl0b3IuTWVzc2FnZS5yZXF1ZXN0KEVYVEVOU0lPTl9OQU1FLCAnZ2V0LWluc3RhbGxlZC1wYWNrYWdlcycpXHJcbiAgICAgICAgICAgICAgICBdKTtcclxuXHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW1BhbmVsXSBSZWdpc3RyeSBwYWNrYWdlczonLCByZWdpc3RyeVBhY2thZ2VzKTtcclxuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbUGFuZWxdIEluc3RhbGxlZCBwYWNrYWdlczonLCBpbnN0YWxsZWRQYWNrYWdlcyk7XHJcblxyXG4gICAgICAgICAgICAgICAgLy8gTWVyZ2UgcmVnaXN0cnkgd2l0aCBpbnN0YWxsZWQgc3RhdHVzXHJcbiAgICAgICAgICAgICAgICBjb25zdCBwYWNrYWdlcyA9IHRoaXMubWVyZ2VQYWNrYWdlcyhyZWdpc3RyeVBhY2thZ2VzLCBpbnN0YWxsZWRQYWNrYWdlcyB8fCBbXSk7XHJcblxyXG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ1tQYW5lbF0gRmluYWwgcGFja2FnZXM6JywgcGFja2FnZXMpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5hbGxQYWNrYWdlcyA9IHBhY2thZ2VzO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5yZW5kZXJQYWNrYWdlcyhwYWNrYWdlcyk7XHJcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbUGFuZWxdIEZhaWxlZCB0byBsb2FkIHBhY2thZ2VzOicsIGVycm9yKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB0aGlzLnNob3dMb2FkaW5nKGZhbHNlKTtcclxuICAgICAgICB9LFxyXG5cclxuICAgICAgICBhc3luYyBmZXRjaFBhY2thZ2VzRnJvbVJlZ2lzdHJ5KHRoaXM6IGFueSk6IFByb21pc2U8YW55W10+IHtcclxuICAgICAgICAgICAgY29uc3QgdG9rZW4gPSBnZXRBdXRoVG9rZW4oKTtcclxuICAgICAgICAgICAgY29uc29sZS5sb2coJ1tQYW5lbF0gR290IHRva2VuOicsICEhdG9rZW4pO1xyXG5cclxuICAgICAgICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaCgnaHR0cHM6Ly9jcG0ucGxheWFibGVsYWJzLnN0dWRpby8tL3ZlcmRhY2Npby9kYXRhL3BhY2thZ2VzJywge1xyXG4gICAgICAgICAgICAgICAgbWV0aG9kOiAnR0VUJyxcclxuICAgICAgICAgICAgICAgIGhlYWRlcnM6IHtcclxuICAgICAgICAgICAgICAgICAgICAnQWNjZXB0JzogJ2FwcGxpY2F0aW9uL2pzb24nLFxyXG4gICAgICAgICAgICAgICAgICAgICd4LWNsaWVudCc6ICd2ZXJkYWNjaW8tdWknLFxyXG4gICAgICAgICAgICAgICAgICAgIC4uLih0b2tlbiA/IHsgJ0F1dGhvcml6YXRpb24nOiBgQmVhcmVyICR7dG9rZW59YCB9IDoge30pXHJcbiAgICAgICAgICAgICAgICB9LFxyXG4gICAgICAgICAgICAgICAgY3JlZGVudGlhbHM6ICdpbmNsdWRlJ1xyXG4gICAgICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbUGFuZWxdIFJlc3BvbnNlIHN0YXR1czonLCByZXNwb25zZS5zdGF0dXMpO1xyXG5cclxuICAgICAgICAgICAgaWYgKCFyZXNwb25zZS5vaykge1xyXG4gICAgICAgICAgICAgICAgY29uc29sZS5lcnJvcignW1BhbmVsXSBBUEkgZXJyb3I6JywgcmVzcG9uc2Uuc3RhdHVzLCByZXNwb25zZS5zdGF0dXNUZXh0KTtcclxuICAgICAgICAgICAgICAgIHJldHVybiBbXTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlc3BvbnNlLmpzb24oKTtcclxuICAgICAgICAgICAgY29uc29sZS5sb2coJ1tQYW5lbF0gQVBJIHJlc3BvbnNlOicsIGRhdGEpO1xyXG5cclxuICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkoZGF0YSkpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiBkYXRhLm1hcCgocGtnOiBhbnkpID0+ICh7XHJcbiAgICAgICAgICAgICAgICAgICAgbmFtZTogcGtnLm5hbWUsXHJcbiAgICAgICAgICAgICAgICAgICAgdmVyc2lvbjogcGtnLnZlcnNpb24gfHwgJzAuMC4wJyxcclxuICAgICAgICAgICAgICAgICAgICBkZXNjcmlwdGlvbjogcGtnLmRlc2NyaXB0aW9uIHx8ICcnXHJcbiAgICAgICAgICAgICAgICB9KSk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIFtdO1xyXG4gICAgICAgIH0sXHJcblxyXG4gICAgICAgIG1lcmdlUGFja2FnZXModGhpczogYW55LCByZWdpc3RyeVBhY2thZ2VzOiBhbnlbXSwgaW5zdGFsbGVkUGFja2FnZXM6IGFueVtdKTogYW55W10ge1xyXG4gICAgICAgICAgICByZXR1cm4gcmVnaXN0cnlQYWNrYWdlcy5tYXAocGtnID0+IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGluc3RhbGxlZCA9IGluc3RhbGxlZFBhY2thZ2VzLmZpbmQoKGk6IGFueSkgPT4gaS5uYW1lID09PSBwa2cubmFtZSk7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4ge1xyXG4gICAgICAgICAgICAgICAgICAgIG5hbWU6IHBrZy5uYW1lLFxyXG4gICAgICAgICAgICAgICAgICAgIGN1cnJlbnRWZXJzaW9uOiBpbnN0YWxsZWQ/LnZlcnNpb24sXHJcbiAgICAgICAgICAgICAgICAgICAgbGF0ZXN0VmVyc2lvbjogcGtnLnZlcnNpb24sXHJcbiAgICAgICAgICAgICAgICAgICAgZGVzY3JpcHRpb246IHBrZy5kZXNjcmlwdGlvbixcclxuICAgICAgICAgICAgICAgICAgICBzdGF0dXM6IGluc3RhbGxlZFxyXG4gICAgICAgICAgICAgICAgICAgICAgICA/IChpbnN0YWxsZWQudmVyc2lvbiA9PT0gcGtnLnZlcnNpb24gPyAnaW5zdGFsbGVkJyA6ICd1cGRhdGVfYXZhaWxhYmxlJylcclxuICAgICAgICAgICAgICAgICAgICAgICAgOiAnbm90X2luc3RhbGxlZCcsXHJcbiAgICAgICAgICAgICAgICAgICAgaXNTeW5jZWQ6ICEhaW5zdGFsbGVkXHJcbiAgICAgICAgICAgICAgICB9O1xyXG4gICAgICAgICAgICB9KTtcclxuICAgICAgICB9LFxyXG5cclxuICAgICAgICBhc3luYyBjaGVja0F1dGgodGhpczogYW55KSB7XHJcbiAgICAgICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBzdGF0dXM6IEF1dGhTdGF0dXMgPSBhd2FpdCBFZGl0b3IuTWVzc2FnZS5yZXF1ZXN0KEVYVEVOU0lPTl9OQU1FLCAnY2hlY2stYXV0aC1zdGF0dXMnKTtcclxuICAgICAgICAgICAgICAgIHRoaXMudXBkYXRlQXV0aFVJKHN0YXR1cyk7XHJcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbcGFja2FnZS1tYW5hZ2VyXSBGYWlsZWQgdG8gY2hlY2sgYXV0aDonLCBlcnJvcik7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9LFxyXG5cclxuICAgICAgICB1cGRhdGVBdXRoVUkodGhpczogYW55LCBzdGF0dXM6IEF1dGhTdGF0dXMpIHtcclxuICAgICAgICAgICAgaWYgKHN0YXR1cy5pc0xvZ2dlZEluKSB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLiRbJ2F1dGgtc3RhdHVzJ10udGV4dENvbnRlbnQgPSBgTG9nZ2VkIGluOiAke3N0YXR1cy51c2VybmFtZX1gO1xyXG4gICAgICAgICAgICAgICAgdGhpcy4kWydsb2dpbi1idG4nXS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xyXG4gICAgICAgICAgICAgICAgdGhpcy4kWydsb2dvdXQtYnRuJ10uc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XHJcbiAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICB0aGlzLiRbJ2F1dGgtc3RhdHVzJ10udGV4dENvbnRlbnQgPSAnTm90IGxvZ2dlZCBpbic7XHJcbiAgICAgICAgICAgICAgICB0aGlzLiRbJ2xvZ2luLWJ0biddLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xyXG4gICAgICAgICAgICAgICAgdGhpcy4kWydsb2dvdXQtYnRuJ10uc3R5bGUuZGlzcGxheSA9ICdub25lJztcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH0sXHJcblxyXG4gICAgICAgIGFzeW5jIGxvZ2luKHRoaXM6IGFueSkge1xyXG4gICAgICAgICAgICBjb25zdCByZXN1bHQ6IE9wZXJhdGlvblJlc3VsdCA9IGF3YWl0IEVkaXRvci5NZXNzYWdlLnJlcXVlc3QoRVhURU5TSU9OX05BTUUsICducG0tbG9naW4nKTtcclxuICAgICAgICAgICAgaWYgKHJlc3VsdC5zdWNjZXNzKSB7XHJcbiAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmluZm8oJ0xvZ2luJywgeyBkZXRhaWw6IHJlc3VsdC5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgRWRpdG9yLkRpYWxvZy5lcnJvcignTG9naW4gRmFpbGVkJywgeyBkZXRhaWw6IHJlc3VsdC5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5jaGVja0F1dGgoKSwgNTAwMCk7XHJcbiAgICAgICAgfSxcclxuXHJcbiAgICAgICAgYXN5bmMgbG9nb3V0KHRoaXM6IGFueSkge1xyXG4gICAgICAgICAgICBjb25zdCByZXN1bHQ6IE9wZXJhdGlvblJlc3VsdCA9IGF3YWl0IEVkaXRvci5NZXNzYWdlLnJlcXVlc3QoRVhURU5TSU9OX05BTUUsICducG0tbG9nb3V0Jyk7XHJcbiAgICAgICAgICAgIGlmIChyZXN1bHQuc3VjY2Vzcykge1xyXG4gICAgICAgICAgICAgICAgRWRpdG9yLkRpYWxvZy5pbmZvKCdMb2dvdXQnLCB7IGRldGFpbDogcmVzdWx0Lm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmVycm9yKCdMb2dvdXQgRmFpbGVkJywgeyBkZXRhaWw6IHJlc3VsdC5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIGF3YWl0IHRoaXMuY2hlY2tBdXRoKCk7XHJcbiAgICAgICAgfSxcclxuXHJcbiAgICAgICAgcmVuZGVyUGFja2FnZXModGhpczogYW55LCBwYWNrYWdlczogUGFja2FnZVZpZXdNb2RlbFtdKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGxpc3QgPSB0aGlzLiRbJ3BhY2thZ2UtbGlzdCddO1xyXG4gICAgICAgICAgICBjb25zdCBlbXB0eVN0YXRlID0gdGhpcy4kWydlbXB0eS1zdGF0ZSddO1xyXG5cclxuICAgICAgICAgICAgaWYgKHBhY2thZ2VzLmxlbmd0aCA9PT0gMCkge1xyXG4gICAgICAgICAgICAgICAgbGlzdC5pbm5lckhUTUwgPSAnJztcclxuICAgICAgICAgICAgICAgIGVtcHR5U3RhdGUuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcclxuICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgZW1wdHlTdGF0ZS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xyXG4gICAgICAgICAgICBsaXN0LmlubmVySFRNTCA9IHBhY2thZ2VzLm1hcCgocGtnOiBQYWNrYWdlVmlld01vZGVsKSA9PiB0aGlzLnJlbmRlclBhY2thZ2VJdGVtKHBrZykpLmpvaW4oJycpO1xyXG5cclxuICAgICAgICAgICAgcGFja2FnZXMuZm9yRWFjaCgocGtnOiBQYWNrYWdlVmlld01vZGVsKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBpdGVtID0gbGlzdC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1wYWNrYWdlPVwiJHtwa2cubmFtZX1cIl1gKTtcclxuICAgICAgICAgICAgICAgIGlmICghaXRlbSkgcmV0dXJuO1xyXG5cclxuICAgICAgICAgICAgICAgIGNvbnN0IGluc3RhbGxCdG4gPSBpdGVtLnF1ZXJ5U2VsZWN0b3IoJy5pbnN0YWxsLWJ0bicpO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgdXBkYXRlQnRuID0gaXRlbS5xdWVyeVNlbGVjdG9yKCcudXBkYXRlLWJ0bicpO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgcmVtb3ZlQnRuID0gaXRlbS5xdWVyeVNlbGVjdG9yKCcucmVtb3ZlLWJ0bicpO1xyXG5cclxuICAgICAgICAgICAgICAgIGlmIChpbnN0YWxsQnRuKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgaW5zdGFsbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaW5zdGFsbFBhY2thZ2UocGtnLm5hbWUpKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIGlmICh1cGRhdGVCdG4pIHtcclxuICAgICAgICAgICAgICAgICAgICB1cGRhdGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnVwZGF0ZVBhY2thZ2UocGtnLm5hbWUpKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIGlmIChyZW1vdmVCdG4pIHtcclxuICAgICAgICAgICAgICAgICAgICByZW1vdmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnJlbW92ZVBhY2thZ2UocGtnLm5hbWUpKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgfSxcclxuXHJcbiAgICAgICAgcmVuZGVyUGFja2FnZUl0ZW0odGhpczogYW55LCBwa2c6IFBhY2thZ2VWaWV3TW9kZWwpOiBzdHJpbmcge1xyXG4gICAgICAgICAgICAvLyBTYW5pdGl6ZSBhbGwgdXNlci1jb250cm9sbGVkIGNvbnRlbnQgdG8gcHJldmVudCBYU1NcclxuICAgICAgICAgICAgY29uc3Qgc2FmZU5hbWUgPSBlc2NhcGVIdG1sKHBrZy5uYW1lKTtcclxuICAgICAgICAgICAgY29uc3Qgc2FmZURlc2NyaXB0aW9uID0gZXNjYXBlSHRtbChwa2cuZGVzY3JpcHRpb24gfHwgJ05vIGRlc2NyaXB0aW9uJyk7XHJcbiAgICAgICAgICAgIGNvbnN0IHNhZmVMYXRlc3RWZXJzaW9uID0gZXNjYXBlSHRtbChwa2cubGF0ZXN0VmVyc2lvbiB8fCAnJyk7XHJcbiAgICAgICAgICAgIGNvbnN0IHNhZmVDdXJyZW50VmVyc2lvbiA9IGVzY2FwZUh0bWwocGtnLmN1cnJlbnRWZXJzaW9uIHx8ICcnKTtcclxuICAgICAgICAgICAgY29uc3Qgc2FmZVN0YXR1cyA9IGVzY2FwZUh0bWwocGtnLnN0YXR1cyB8fCAnJyk7XHJcblxyXG4gICAgICAgICAgICBsZXQgdmVyc2lvblRleHQgPSAnJztcclxuICAgICAgICAgICAgbGV0IGFjdGlvbkJ1dHRvbnMgPSAnJztcclxuXHJcbiAgICAgICAgICAgIHN3aXRjaCAocGtnLnN0YXR1cykge1xyXG4gICAgICAgICAgICAgICAgY2FzZSAnbm90X2luc3RhbGxlZCc6XHJcbiAgICAgICAgICAgICAgICAgICAgdmVyc2lvblRleHQgPSBgTGF0ZXN0OiAke3NhZmVMYXRlc3RWZXJzaW9ufWA7XHJcbiAgICAgICAgICAgICAgICAgICAgYWN0aW9uQnV0dG9ucyA9ICc8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBpbnN0YWxsLWJ0blwiPkluc3RhbGw8L2J1dHRvbj4nO1xyXG4gICAgICAgICAgICAgICAgICAgIGJyZWFrO1xyXG4gICAgICAgICAgICAgICAgY2FzZSAnaW5zdGFsbGVkJzpcclxuICAgICAgICAgICAgICAgICAgICB2ZXJzaW9uVGV4dCA9IGBJbnN0YWxsZWQ6ICR7c2FmZUN1cnJlbnRWZXJzaW9ufWA7XHJcbiAgICAgICAgICAgICAgICAgICAgYWN0aW9uQnV0dG9ucyA9ICc8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biByZW1vdmUtYnRuXCI+UmVtb3ZlPC9idXR0b24+JztcclxuICAgICAgICAgICAgICAgICAgICBicmVhaztcclxuICAgICAgICAgICAgICAgIGNhc2UgJ3VwZGF0ZV9hdmFpbGFibGUnOlxyXG4gICAgICAgICAgICAgICAgICAgIHZlcnNpb25UZXh0ID0gYCR7c2FmZUN1cnJlbnRWZXJzaW9ufSA8c3BhbiBjbGFzcz1cInVwZGF0ZS1hcnJvd1wiPuKGkjwvc3Bhbj4gJHtzYWZlTGF0ZXN0VmVyc2lvbn1gO1xyXG4gICAgICAgICAgICAgICAgICAgIGFjdGlvbkJ1dHRvbnMgPSBgXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHVwZGF0ZS1idG5cIj5VcGRhdGU8L2J1dHRvbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG4gcmVtb3ZlLWJ0blwiPlJlbW92ZTwvYnV0dG9uPlxyXG4gICAgICAgICAgICAgICAgICAgIGA7XHJcbiAgICAgICAgICAgICAgICAgICAgYnJlYWs7XHJcbiAgICAgICAgICAgICAgICBkZWZhdWx0OlxyXG4gICAgICAgICAgICAgICAgICAgIHZlcnNpb25UZXh0ID0gc2FmZUxhdGVzdFZlcnNpb247XHJcbiAgICAgICAgICAgICAgICAgICAgYWN0aW9uQnV0dG9ucyA9ICc8c3BhbiBjbGFzcz1cImFjdGlvbi1sb2FkaW5nXCI+UHJvY2Vzc2luZy4uLjwvc3Bhbj4nO1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICByZXR1cm4gYFxyXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhY2thZ2UtaXRlbSBzdGF0dXMtJHtzYWZlU3RhdHVzfVwiIGRhdGEtcGFja2FnZT1cIiR7c2FmZU5hbWV9XCI+XHJcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhY2thZ2UtaW5mb1wiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFja2FnZS1uYW1lXCI+JHtzYWZlTmFtZX08L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhY2thZ2UtZGVzY3JpcHRpb25cIj4ke3NhZmVEZXNjcmlwdGlvbn08L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhY2thZ2UtdmVyc2lvblwiPiR7dmVyc2lvblRleHR9PC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhY2thZ2UtYWN0aW9uc1wiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAke2FjdGlvbkJ1dHRvbnN9XHJcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgYDtcclxuICAgICAgICB9LFxyXG5cclxuICAgICAgICBhc3luYyBpbnN0YWxsUGFja2FnZSh0aGlzOiBhbnksIG5hbWU6IHN0cmluZykge1xyXG4gICAgICAgICAgICB0aGlzLnNob3dMb2FkaW5nKHRydWUpO1xyXG4gICAgICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgcmVzdWx0OiBPcGVyYXRpb25SZXN1bHQgPSBhd2FpdCBFZGl0b3IuTWVzc2FnZS5yZXF1ZXN0KEVYVEVOU0lPTl9OQU1FLCAnaW5zdGFsbC1wYWNrYWdlJywgbmFtZSk7XHJcbiAgICAgICAgICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcclxuICAgICAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmluZm8oJ1N1Y2Nlc3MnLCB7IGRldGFpbDogcmVzdWx0Lm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICAgIEVkaXRvci5EaWFsb2cuZXJyb3IoJ0luc3RhbGwgRmFpbGVkJywgeyBkZXRhaWw6IHJlc3VsdC5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9IGNhdGNoIChlcnJvcjogYW55KSB7XHJcbiAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmVycm9yKCdJbnN0YWxsIEZhaWxlZCcsIHsgZGV0YWlsOiBlcnJvci5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIGF3YWl0IHRoaXMucmVmcmVzaCgpO1xyXG4gICAgICAgIH0sXHJcblxyXG4gICAgICAgIGFzeW5jIHVwZGF0ZVBhY2thZ2UodGhpczogYW55LCBuYW1lOiBzdHJpbmcpIHtcclxuICAgICAgICAgICAgdGhpcy5zaG93TG9hZGluZyh0cnVlKTtcclxuICAgICAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogT3BlcmF0aW9uUmVzdWx0ID0gYXdhaXQgRWRpdG9yLk1lc3NhZ2UucmVxdWVzdChFWFRFTlNJT05fTkFNRSwgJ3VwZGF0ZS1wYWNrYWdlJywgbmFtZSk7XHJcbiAgICAgICAgICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcclxuICAgICAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmluZm8oJ1N1Y2Nlc3MnLCB7IGRldGFpbDogcmVzdWx0Lm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICAgIEVkaXRvci5EaWFsb2cuZXJyb3IoJ1VwZGF0ZSBGYWlsZWQnLCB7IGRldGFpbDogcmVzdWx0Lm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yOiBhbnkpIHtcclxuICAgICAgICAgICAgICAgIEVkaXRvci5EaWFsb2cuZXJyb3IoJ1VwZGF0ZSBGYWlsZWQnLCB7IGRldGFpbDogZXJyb3IubWVzc2FnZSB9KTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBhd2FpdCB0aGlzLnJlZnJlc2goKTtcclxuICAgICAgICB9LFxyXG5cclxuICAgICAgICBhc3luYyByZW1vdmVQYWNrYWdlKHRoaXM6IGFueSwgbmFtZTogc3RyaW5nKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGNvbmZpcm1lZCA9IGF3YWl0IEVkaXRvci5EaWFsb2cud2FybignQ29uZmlybSBSZW1vdmUnLCB7XHJcbiAgICAgICAgICAgICAgICBkZXRhaWw6IGBBcmUgeW91IHN1cmUgeW91IHdhbnQgdG8gcmVtb3ZlICR7bmFtZX0/YCxcclxuICAgICAgICAgICAgICAgIGJ1dHRvbnM6IFsnQ2FuY2VsJywgJ1JlbW92ZSddXHJcbiAgICAgICAgICAgIH0pO1xyXG5cclxuICAgICAgICAgICAgaWYgKGNvbmZpcm1lZC5yZXNwb25zZSAhPT0gMSkgcmV0dXJuO1xyXG5cclxuICAgICAgICAgICAgdGhpcy5zaG93TG9hZGluZyh0cnVlKTtcclxuICAgICAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogT3BlcmF0aW9uUmVzdWx0ID0gYXdhaXQgRWRpdG9yLk1lc3NhZ2UucmVxdWVzdChFWFRFTlNJT05fTkFNRSwgJ3JlbW92ZS1wYWNrYWdlJywgbmFtZSk7XHJcbiAgICAgICAgICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcclxuICAgICAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmluZm8oJ1N1Y2Nlc3MnLCB7IGRldGFpbDogcmVzdWx0Lm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICAgIEVkaXRvci5EaWFsb2cuZXJyb3IoJ1JlbW92ZSBGYWlsZWQnLCB7IGRldGFpbDogcmVzdWx0Lm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yOiBhbnkpIHtcclxuICAgICAgICAgICAgICAgIEVkaXRvci5EaWFsb2cuZXJyb3IoJ1JlbW92ZSBGYWlsZWQnLCB7IGRldGFpbDogZXJyb3IubWVzc2FnZSB9KTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBhd2FpdCB0aGlzLnJlZnJlc2goKTtcclxuICAgICAgICB9LFxyXG5cclxuICAgICAgICBhc3luYyBpbnN0YWxsTWlzc2luZyh0aGlzOiBhbnkpIHtcclxuICAgICAgICAgICAgdGhpcy5zaG93TG9hZGluZyh0cnVlKTtcclxuICAgICAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogT3BlcmF0aW9uUmVzdWx0ID0gYXdhaXQgRWRpdG9yLk1lc3NhZ2UucmVxdWVzdChFWFRFTlNJT05fTkFNRSwgJ2luc3RhbGwtbWlzc2luZy1wYWNrYWdlcycpO1xyXG4gICAgICAgICAgICAgICAgaWYgKHJlc3VsdC5zdWNjZXNzKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgRWRpdG9yLkRpYWxvZy5pbmZvKCdTdWNjZXNzJywgeyBkZXRhaWw6IHJlc3VsdC5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmVycm9yKCdJbnN0YWxsIE1pc3NpbmcgRmFpbGVkJywgeyBkZXRhaWw6IHJlc3VsdC5tZXNzYWdlIH0pO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9IGNhdGNoIChlcnJvcjogYW55KSB7XHJcbiAgICAgICAgICAgICAgICBFZGl0b3IuRGlhbG9nLmVycm9yKCdJbnN0YWxsIE1pc3NpbmcgRmFpbGVkJywgeyBkZXRhaWw6IGVycm9yLm1lc3NhZ2UgfSk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgYXdhaXQgdGhpcy5yZWZyZXNoKCk7XHJcbiAgICAgICAgfSxcclxuXHJcbiAgICAgICAgZmlsdGVyUGFja2FnZXModGhpczogYW55LCBxdWVyeTogc3RyaW5nKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGZpbHRlcmVkID0gdGhpcy5hbGxQYWNrYWdlcy5maWx0ZXIoKHBrZzogUGFja2FnZVZpZXdNb2RlbCkgPT5cclxuICAgICAgICAgICAgICAgIHBrZy5uYW1lLnRvTG93ZXJDYXNlKCkuaW5jbHVkZXMocXVlcnkudG9Mb3dlckNhc2UoKSkgfHxcclxuICAgICAgICAgICAgICAgIChwa2cuZGVzY3JpcHRpb24gJiYgcGtnLmRlc2NyaXB0aW9uLnRvTG93ZXJDYXNlKCkuaW5jbHVkZXMocXVlcnkudG9Mb3dlckNhc2UoKSkpXHJcbiAgICAgICAgICAgICk7XHJcbiAgICAgICAgICAgIHRoaXMucmVuZGVyUGFja2FnZXMoZmlsdGVyZWQpO1xyXG4gICAgICAgIH0sXHJcblxyXG4gICAgICAgIHNob3dMb2FkaW5nKHRoaXM6IGFueSwgc2hvdzogYm9vbGVhbikge1xyXG4gICAgICAgICAgICB0aGlzLiRbJ2xvYWRpbmcnXS5zdHlsZS5kaXNwbGF5ID0gc2hvdyA/ICdmbGV4JyA6ICdub25lJztcclxuICAgICAgICB9LFxyXG4gICAgfSxcclxuXHJcbiAgICByZWFkeSh0aGlzOiBhbnkpIHtcclxuICAgICAgICB0aGlzLmFsbFBhY2thZ2VzID0gW107XHJcblxyXG4gICAgICAgIHRoaXMuJFsncmVmcmVzaC1idG4nXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMucmVmcmVzaCgpKTtcclxuICAgICAgICB0aGlzLiRbJ2luc3RhbGwtbWlzc2luZy1idG4nXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaW5zdGFsbE1pc3NpbmcoKSk7XHJcbiAgICAgICAgdGhpcy4kWydsb2dpbi1idG4nXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMubG9naW4oKSk7XHJcbiAgICAgICAgdGhpcy4kWydsb2dvdXQtYnRuJ10uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmxvZ291dCgpKTtcclxuICAgICAgICB0aGlzLiRbJ3NlYXJjaC1pbnB1dCddLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKGU6IEV2ZW50KSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQ7XHJcbiAgICAgICAgICAgIHRoaXMuZmlsdGVyUGFja2FnZXModGFyZ2V0LnZhbHVlKTtcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgdGhpcy5yZWZyZXNoKCk7XHJcbiAgICAgICAgdGhpcy5jaGVja0F1dGgoKTtcclxuICAgIH0sXHJcblxyXG4gICAgYmVmb3JlQ2xvc2UoKSB7IH0sXHJcbiAgICBjbG9zZSgpIHsgfSxcclxufSk7XHJcbiJdfQ==