export interface CpmPackage {
    name: string;
    version: string;
    description: string;
}

export interface InstalledPackage {
    name: string;
    version: string;
}

export interface PackageViewModel {
    name: string;
    currentVersion?: string;
    latestVersion: string;
    description: string;
    status: PackageStatus;
    isSynced: boolean;
}

export enum PackageStatus {
    NOT_INSTALLED = 'not_installed',
    INSTALLED = 'installed',
    UPDATE_AVAILABLE = 'update_available',
    INSTALLING = 'installing',
    UPDATING = 'updating',
    REMOVING = 'removing'
}

export interface AuthStatus {
    isLoggedIn: boolean;
    username?: string;
    registry: string;
}

export interface OperationResult {
    success: boolean;
    message: string;
}
