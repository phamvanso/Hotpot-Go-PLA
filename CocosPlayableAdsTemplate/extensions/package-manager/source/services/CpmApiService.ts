import https from 'https';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { CpmPackage } from '../types';

const CPM_REGISTRY = 'https://cpm.playablelabs.studio';

export class CpmApiService {
    private baseUrl: string;

    constructor(registryUrl: string = CPM_REGISTRY) {
        this.baseUrl = registryUrl;
    }

    private getAuthToken(): string | null {
        try {
            // Read token directly from ~/.npmrc
            const npmrcPath = path.join(os.homedir(), '.npmrc');
            if (!fs.existsSync(npmrcPath)) {
                console.log('[CpmApiService] .npmrc not found');
                return null;
            }

            const npmrc = fs.readFileSync(npmrcPath, 'utf-8');
            const lines = npmrc.split('\n');

            for (const line of lines) {
                if (line.includes('cpm.playablelabs.studio') && line.includes('_authToken')) {
                    const match = line.match(/_authToken=(.+)/);
                    if (match) {
                        const token = match[1].trim();
                        console.log('[CpmApiService] Token found');
                        return token;
                    }
                }
            }

            console.log('[CpmApiService] Token not found in .npmrc');
            return null;
        } catch (e) {
            console.error('[CpmApiService] Error reading token:', e);
            return null;
        }
    }

    async listPackages(): Promise<CpmPackage[]> {
        return new Promise((resolve, reject) => {
            const url = new URL('/-/verdaccio/data/packages', this.baseUrl);
            const token = this.getAuthToken();

            console.log('[CpmApiService] Fetching packages from:', url.href);
            console.log('[CpmApiService] Has token:', !!token);

            const headers: Record<string, string> = {
                'Accept': 'application/json',
                'x-client': 'verdaccio-ui'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const options: https.RequestOptions = {
                hostname: url.hostname,
                path: url.pathname,
                method: 'GET',
                headers,
                timeout: 30000
            };

            const req = https.request(options, (res) => {
                console.log('[CpmApiService] Response status:', res.statusCode);
                console.log('[CpmApiService] Response headers:', JSON.stringify(res.headers, null, 2));

                let data = '';
                res.on('data', chunk => {
                    data += chunk;
                    console.log('[CpmApiService] Received chunk, total size:', data.length);
                });
                res.on('end', () => {
                    console.log('[CpmApiService] Response complete, total size:', data.length);
                    console.log('[CpmApiService] Raw response (first 1000 chars):', data.substring(0, 1000));

                    try {
                        if (res.statusCode === 401) {
                            console.error('[CpmApiService] Unauthorized - please login first');
                            resolve([]);
                            return;
                        }

                        if (res.statusCode !== 200) {
                            console.error('[CpmApiService] HTTP error:', res.statusCode, data);
                            resolve([]);
                            return;
                        }

                        const json = JSON.parse(data);
                        console.log('[CpmApiService] Parsed JSON type:', typeof json, Array.isArray(json) ? 'array' : 'object');

                        let packages: CpmPackage[] = [];

                        if (Array.isArray(json)) {
                            console.log('[CpmApiService] Array response, count:', json.length);
                            if (json.length > 0) {
                                console.log('[CpmApiService] First item:', JSON.stringify(json[0], null, 2));
                            }
                            packages = json.map((pkg: any) => ({
                                name: pkg.name,
                                version: pkg.version || pkg['dist-tags']?.latest || '0.0.0',
                                description: pkg.description || ''
                            }));
                        } else if (typeof json === 'object') {
                            const keys = Object.keys(json).filter(k => k !== '_updated');
                            console.log('[CpmApiService] Object response, keys:', keys);
                            if (keys.length > 0) {
                                console.log('[CpmApiService] First value:', JSON.stringify(json[keys[0]], null, 2));
                            }
                            packages = keys.map(name => {
                                const info = json[name];
                                return {
                                    name,
                                    version: info['dist-tags']?.latest || info.version || '0.0.0',
                                    description: info.description || ''
                                };
                            });
                        }

                        console.log('[CpmApiService] Final packages:', packages.length);
                        resolve(packages);
                    } catch (e) {
                        console.error('[CpmApiService] Parse error:', e);
                        console.error('[CpmApiService] Raw data:', data);
                        reject(e);
                    }
                });
            });

            req.on('timeout', () => {
                console.error('[CpmApiService] Request timeout');
                req.destroy();
                resolve([]);
            });

            req.on('error', (e) => {
                console.error('[CpmApiService] Request error:', e);
                reject(e);
            });

            req.end();
        });
    }

    async getPackageInfo(packageName: string): Promise<CpmPackage | null> {
        return new Promise((resolve, reject) => {
            const url = new URL(`/-/verdaccio/data/sidebar/${encodeURIComponent(packageName)}`, this.baseUrl);
            const token = this.getAuthToken();

            const headers: Record<string, string> = {
                'Accept': 'application/json',
                'x-client': 'verdaccio-ui'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const options: https.RequestOptions = {
                hostname: url.hostname,
                path: url.pathname,
                method: 'GET',
                headers,
                timeout: 10000
            };

            const req = https.request(options, (res) => {
                if (res.statusCode === 404) {
                    resolve(null);
                    return;
                }

                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        resolve({
                            name: json.latest?.name || json.name || packageName,
                            version: json['dist-tags']?.latest || json.latest?.version || '0.0.0',
                            description: json.latest?.description || json.description || ''
                        });
                    } catch (e) {
                        reject(e);
                    }
                });
            });

            req.on('timeout', () => {
                req.destroy();
                resolve(null);
            });

            req.on('error', reject);
            req.end();
        });
    }
}
