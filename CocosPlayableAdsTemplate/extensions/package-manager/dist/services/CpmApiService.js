"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CpmApiService = void 0;
const https_1 = __importDefault(require("https"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
const CPM_REGISTRY = 'https://cpm.playablelabs.studio';
class CpmApiService {
    constructor(registryUrl = CPM_REGISTRY) {
        this.baseUrl = registryUrl;
    }
    getAuthToken() {
        try {
            // Read token directly from ~/.npmrc
            const npmrcPath = path_1.default.join(os_1.default.homedir(), '.npmrc');
            if (!fs_1.default.existsSync(npmrcPath)) {
                console.log('[CpmApiService] .npmrc not found');
                return null;
            }
            const npmrc = fs_1.default.readFileSync(npmrcPath, 'utf-8');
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
        }
        catch (e) {
            console.error('[CpmApiService] Error reading token:', e);
            return null;
        }
    }
    async listPackages() {
        return new Promise((resolve, reject) => {
            const url = new URL('/-/verdaccio/data/packages', this.baseUrl);
            const token = this.getAuthToken();
            console.log('[CpmApiService] Fetching packages from:', url.href);
            console.log('[CpmApiService] Has token:', !!token);
            const headers = {
                'Accept': 'application/json',
                'x-client': 'verdaccio-ui'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            const options = {
                hostname: url.hostname,
                path: url.pathname,
                method: 'GET',
                headers,
                timeout: 30000
            };
            const req = https_1.default.request(options, (res) => {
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
                        let packages = [];
                        if (Array.isArray(json)) {
                            console.log('[CpmApiService] Array response, count:', json.length);
                            if (json.length > 0) {
                                console.log('[CpmApiService] First item:', JSON.stringify(json[0], null, 2));
                            }
                            packages = json.map((pkg) => {
                                var _a;
                                return ({
                                    name: pkg.name,
                                    version: pkg.version || ((_a = pkg['dist-tags']) === null || _a === void 0 ? void 0 : _a.latest) || '0.0.0',
                                    description: pkg.description || ''
                                });
                            });
                        }
                        else if (typeof json === 'object') {
                            const keys = Object.keys(json).filter(k => k !== '_updated');
                            console.log('[CpmApiService] Object response, keys:', keys);
                            if (keys.length > 0) {
                                console.log('[CpmApiService] First value:', JSON.stringify(json[keys[0]], null, 2));
                            }
                            packages = keys.map(name => {
                                var _a;
                                const info = json[name];
                                return {
                                    name,
                                    version: ((_a = info['dist-tags']) === null || _a === void 0 ? void 0 : _a.latest) || info.version || '0.0.0',
                                    description: info.description || ''
                                };
                            });
                        }
                        console.log('[CpmApiService] Final packages:', packages.length);
                        resolve(packages);
                    }
                    catch (e) {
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
    async getPackageInfo(packageName) {
        return new Promise((resolve, reject) => {
            const url = new URL(`/-/verdaccio/data/sidebar/${encodeURIComponent(packageName)}`, this.baseUrl);
            const token = this.getAuthToken();
            const headers = {
                'Accept': 'application/json',
                'x-client': 'verdaccio-ui'
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            const options = {
                hostname: url.hostname,
                path: url.pathname,
                method: 'GET',
                headers,
                timeout: 10000
            };
            const req = https_1.default.request(options, (res) => {
                if (res.statusCode === 404) {
                    resolve(null);
                    return;
                }
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    var _a, _b, _c, _d;
                    try {
                        const json = JSON.parse(data);
                        resolve({
                            name: ((_a = json.latest) === null || _a === void 0 ? void 0 : _a.name) || json.name || packageName,
                            version: ((_b = json['dist-tags']) === null || _b === void 0 ? void 0 : _b.latest) || ((_c = json.latest) === null || _c === void 0 ? void 0 : _c.version) || '0.0.0',
                            description: ((_d = json.latest) === null || _d === void 0 ? void 0 : _d.description) || json.description || ''
                        });
                    }
                    catch (e) {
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
exports.CpmApiService = CpmApiService;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiQ3BtQXBpU2VydmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NvdXJjZS9zZXJ2aWNlcy9DcG1BcGlTZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBLGtEQUEwQjtBQUMxQiw0Q0FBb0I7QUFDcEIsZ0RBQXdCO0FBQ3hCLDRDQUFvQjtBQUdwQixNQUFNLFlBQVksR0FBRyxpQ0FBaUMsQ0FBQztBQUV2RCxNQUFhLGFBQWE7SUFHdEIsWUFBWSxjQUFzQixZQUFZO1FBQzFDLElBQUksQ0FBQyxPQUFPLEdBQUcsV0FBVyxDQUFDO0lBQy9CLENBQUM7SUFFTyxZQUFZO1FBQ2hCLElBQUksQ0FBQztZQUNELG9DQUFvQztZQUNwQyxNQUFNLFNBQVMsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFlBQUUsQ0FBQyxPQUFPLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztZQUNwRCxJQUFJLENBQUMsWUFBRSxDQUFDLFVBQVUsQ0FBQyxTQUFTLENBQUMsRUFBRSxDQUFDO2dCQUM1QixPQUFPLENBQUMsR0FBRyxDQUFDLGtDQUFrQyxDQUFDLENBQUM7Z0JBQ2hELE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7WUFFRCxNQUFNLEtBQUssR0FBRyxZQUFFLENBQUMsWUFBWSxDQUFDLFNBQVMsRUFBRSxPQUFPLENBQUMsQ0FBQztZQUNsRCxNQUFNLEtBQUssR0FBRyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDO1lBRWhDLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxFQUFFLENBQUM7Z0JBQ3ZCLElBQUksSUFBSSxDQUFDLFFBQVEsQ0FBQyx5QkFBeUIsQ0FBQyxJQUFJLElBQUksQ0FBQyxRQUFRLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQztvQkFDMUUsTUFBTSxLQUFLLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO29CQUM1QyxJQUFJLEtBQUssRUFBRSxDQUFDO3dCQUNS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bEUsQ0FBQyxDQUFDO29CQUNQLENBQUM7b0JBQUMsT0FBTyxDQUFDLEVBQUUsQ0FBQzt3QkFDVCxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQ2QsQ0FBQztnQkFDTCxDQUFDLENBQUMsQ0FBQztZQUNQLENBQUMsQ0FBQyxDQUFDO1lBRUgsR0FBRyxDQUFDLEVBQUUsQ0FBQyxTQUFTLEVBQUUsR0FBRyxFQUFFO2dCQUNuQixHQUFHLENBQUMsT0FBTyxFQUFFLENBQUM7Z0JBQ2QsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ2xCLENBQUMsQ0FBQyxDQUFDO1lBRUgsR0FBRyxDQUFDLEVBQUUsQ0FBQyxPQUFPLEVBQUUsTUFBTSxDQUFDLENBQUM7WUFDeEIsR0FBRyxDQUFDLEdBQUcsRUFBRSxDQUFDO1FBQ2QsQ0FBQyxDQUFDLENBQUM7SUFDUCxDQUFDO0NBQ0o7QUFwTUQsc0NBb01DIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IGh0dHBzIGZyb20gJ2h0dHBzJztcclxuaW1wb3J0IGZzIGZyb20gJ2ZzJztcclxuaW1wb3J0IHBhdGggZnJvbSAncGF0aCc7XHJcbmltcG9ydCBvcyBmcm9tICdvcyc7XHJcbmltcG9ydCB7IENwbVBhY2thZ2UgfSBmcm9tICcuLi90eXBlcyc7XHJcblxyXG5jb25zdCBDUE1fUkVHSVNUUlkgPSAnaHR0cHM6Ly9jcG0ucGxheWFibGVsYWJzLnN0dWRpbyc7XHJcblxyXG5leHBvcnQgY2xhc3MgQ3BtQXBpU2VydmljZSB7XHJcbiAgICBwcml2YXRlIGJhc2VVcmw6IHN0cmluZztcclxuXHJcbiAgICBjb25zdHJ1Y3RvcihyZWdpc3RyeVVybDogc3RyaW5nID0gQ1BNX1JFR0lTVFJZKSB7XHJcbiAgICAgICAgdGhpcy5iYXNlVXJsID0gcmVnaXN0cnlVcmw7XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSBnZXRBdXRoVG9rZW4oKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgLy8gUmVhZCB0b2tlbiBkaXJlY3RseSBmcm9tIH4vLm5wbXJjXHJcbiAgICAgICAgICAgIGNvbnN0IG5wbXJjUGF0aCA9IHBhdGguam9pbihvcy5ob21lZGlyKCksICcubnBtcmMnKTtcclxuICAgICAgICAgICAgaWYgKCFmcy5leGlzdHNTeW5jKG5wbXJjUGF0aCkpIHtcclxuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbQ3BtQXBpU2VydmljZV0gLm5wbXJjIG5vdCBmb3VuZCcpO1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIGNvbnN0IG5wbXJjID0gZnMucmVhZEZpbGVTeW5jKG5wbXJjUGF0aCwgJ3V0Zi04Jyk7XHJcbiAgICAgICAgICAgIGNvbnN0IGxpbmVzID0gbnBtcmMuc3BsaXQoJ1xcbicpO1xyXG5cclxuICAgICAgICAgICAgZm9yIChjb25zdCBsaW5lIG9mIGxpbmVzKSB7XHJcbiAgICAgICAgICAgICAgICBpZiAobGluZS5pbmNsdWRlcygnY3BtLnBsYXlhYmxlbGFicy5zdHVkaW8nKSAmJiBsaW5lLmluY2x1ZGVzKCdfYXV0aFRva2VuJykpIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBtYXRjaCA9IGxpbmUubWF0Y2goL19hdXRoVG9rZW49KC4rKS8pO1xyXG4gICAgICAgICAgICAgICAgICAgIGlmIChtYXRjaCkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zdCB0b2tlbiA9IG1hdGNoWzFdLnRyaW0oKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBUb2tlbiBmb3VuZCcpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICByZXR1cm4gdG9rZW47XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBjb25zb2xlLmxvZygnW0NwbUFwaVNlcnZpY2VdIFRva2VuIG5vdCBmb3VuZCBpbiAubnBtcmMnKTtcclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfSBjYXRjaCAoZSkge1xyXG4gICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbQ3BtQXBpU2VydmljZV0gRXJyb3IgcmVhZGluZyB0b2tlbjonLCBlKTtcclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIGFzeW5jIGxpc3RQYWNrYWdlcygpOiBQcm9taXNlPENwbVBhY2thZ2VbXT4ge1xyXG4gICAgICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IHVybCA9IG5ldyBVUkwoJy8tL3ZlcmRhY2Npby9kYXRhL3BhY2thZ2VzJywgdGhpcy5iYXNlVXJsKTtcclxuICAgICAgICAgICAgY29uc3QgdG9rZW4gPSB0aGlzLmdldEF1dGhUb2tlbigpO1xyXG5cclxuICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBGZXRjaGluZyBwYWNrYWdlcyBmcm9tOicsIHVybC5ocmVmKTtcclxuICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBIYXMgdG9rZW46JywgISF0b2tlbik7XHJcblxyXG4gICAgICAgICAgICBjb25zdCBoZWFkZXJzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG4gICAgICAgICAgICAgICAgJ0FjY2VwdCc6ICdhcHBsaWNhdGlvbi9qc29uJyxcclxuICAgICAgICAgICAgICAgICd4LWNsaWVudCc6ICd2ZXJkYWNjaW8tdWknXHJcbiAgICAgICAgICAgIH07XHJcbiAgICAgICAgICAgIGlmICh0b2tlbikge1xyXG4gICAgICAgICAgICAgICAgaGVhZGVyc1snQXV0aG9yaXphdGlvbiddID0gYEJlYXJlciAke3Rva2VufWA7XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIGNvbnN0IG9wdGlvbnM6IGh0dHBzLlJlcXVlc3RPcHRpb25zID0ge1xyXG4gICAgICAgICAgICAgICAgaG9zdG5hbWU6IHVybC5ob3N0bmFtZSxcclxuICAgICAgICAgICAgICAgIHBhdGg6IHVybC5wYXRobmFtZSxcclxuICAgICAgICAgICAgICAgIG1ldGhvZDogJ0dFVCcsXHJcbiAgICAgICAgICAgICAgICBoZWFkZXJzLFxyXG4gICAgICAgICAgICAgICAgdGltZW91dDogMzAwMDBcclxuICAgICAgICAgICAgfTtcclxuXHJcbiAgICAgICAgICAgIGNvbnN0IHJlcSA9IGh0dHBzLnJlcXVlc3Qob3B0aW9ucywgKHJlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBSZXNwb25zZSBzdGF0dXM6JywgcmVzLnN0YXR1c0NvZGUpO1xyXG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBSZXNwb25zZSBoZWFkZXJzOicsIEpTT04uc3RyaW5naWZ5KHJlcy5oZWFkZXJzLCBudWxsLCAyKSk7XHJcblxyXG4gICAgICAgICAgICAgICAgbGV0IGRhdGEgPSAnJztcclxuICAgICAgICAgICAgICAgIHJlcy5vbignZGF0YScsIGNodW5rID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBkYXRhICs9IGNodW5rO1xyXG4gICAgICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbQ3BtQXBpU2VydmljZV0gUmVjZWl2ZWQgY2h1bmssIHRvdGFsIHNpemU6JywgZGF0YS5sZW5ndGgpO1xyXG4gICAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgICAgICByZXMub24oJ2VuZCcsICgpID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW0NwbUFwaVNlcnZpY2VdIFJlc3BvbnNlIGNvbXBsZXRlLCB0b3RhbCBzaXplOicsIGRhdGEubGVuZ3RoKTtcclxuICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW0NwbUFwaVNlcnZpY2VdIFJhdyByZXNwb25zZSAoZmlyc3QgMTAwMCBjaGFycyk6JywgZGF0YS5zdWJzdHJpbmcoMCwgMTAwMCkpO1xyXG5cclxuICAgICAgICAgICAgICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBpZiAocmVzLnN0YXR1c0NvZGUgPT09IDQwMSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5lcnJvcignW0NwbUFwaVNlcnZpY2VdIFVuYXV0aG9yaXplZCAtIHBsZWFzZSBsb2dpbiBmaXJzdCcpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZShbXSk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICByZXR1cm47XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChyZXMuc3RhdHVzQ29kZSAhPT0gMjAwKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbQ3BtQXBpU2VydmljZV0gSFRUUCBlcnJvcjonLCByZXMuc3RhdHVzQ29kZSwgZGF0YSk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICByZXNvbHZlKFtdKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QganNvbiA9IEpTT04ucGFyc2UoZGF0YSk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbQ3BtQXBpU2VydmljZV0gUGFyc2VkIEpTT04gdHlwZTonLCB0eXBlb2YganNvbiwgQXJyYXkuaXNBcnJheShqc29uKSA/ICdhcnJheScgOiAnb2JqZWN0Jyk7XHJcblxyXG4gICAgICAgICAgICAgICAgICAgICAgICBsZXQgcGFja2FnZXM6IENwbVBhY2thZ2VbXSA9IFtdO1xyXG5cclxuICAgICAgICAgICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkoanNvbikpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKCdbQ3BtQXBpU2VydmljZV0gQXJyYXkgcmVzcG9uc2UsIGNvdW50OicsIGpzb24ubGVuZ3RoKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGlmIChqc29uLmxlbmd0aCA+IDApIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW0NwbUFwaVNlcnZpY2VdIEZpcnN0IGl0ZW06JywgSlNPTi5zdHJpbmdpZnkoanNvblswXSwgbnVsbCwgMikpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcGFja2FnZXMgPSBqc29uLm1hcCgocGtnOiBhbnkpID0+ICh7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgbmFtZTogcGtnLm5hbWUsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdmVyc2lvbjogcGtnLnZlcnNpb24gfHwgcGtnWydkaXN0LXRhZ3MnXT8ubGF0ZXN0IHx8ICcwLjAuMCcsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgZGVzY3JpcHRpb246IHBrZy5kZXNjcmlwdGlvbiB8fCAnJ1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfSkpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKHR5cGVvZiBqc29uID09PSAnb2JqZWN0Jykge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3Qga2V5cyA9IE9iamVjdC5rZXlzKGpzb24pLmZpbHRlcihrID0+IGsgIT09ICdfdXBkYXRlZCcpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBPYmplY3QgcmVzcG9uc2UsIGtleXM6Jywga2V5cyk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBpZiAoa2V5cy5sZW5ndGggPiAwKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ1tDcG1BcGlTZXJ2aWNlXSBGaXJzdCB2YWx1ZTonLCBKU09OLnN0cmluZ2lmeShqc29uW2tleXNbMF1dLCBudWxsLCAyKSk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBwYWNrYWdlcyA9IGtleXMubWFwKG5hbWUgPT4ge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGluZm8gPSBqc29uW25hbWVdO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG5hbWUsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZlcnNpb246IGluZm9bJ2Rpc3QtdGFncyddPy5sYXRlc3QgfHwgaW5mby52ZXJzaW9uIHx8ICcwLjAuMCcsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGRlc2NyaXB0aW9uOiBpbmZvLmRlc2NyaXB0aW9uIHx8ICcnXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygnW0NwbUFwaVNlcnZpY2VdIEZpbmFsIHBhY2thZ2VzOicsIHBhY2thZ2VzLmxlbmd0aCk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHJlc29sdmUocGFja2FnZXMpO1xyXG4gICAgICAgICAgICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5lcnJvcignW0NwbUFwaVNlcnZpY2VdIFBhcnNlIGVycm9yOicsIGUpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbQ3BtQXBpU2VydmljZV0gUmF3IGRhdGE6JywgZGF0YSk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHJlamVjdChlKTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgfSk7XHJcblxyXG4gICAgICAgICAgICByZXEub24oJ3RpbWVvdXQnLCAoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbQ3BtQXBpU2VydmljZV0gUmVxdWVzdCB0aW1lb3V0Jyk7XHJcbiAgICAgICAgICAgICAgICByZXEuZGVzdHJveSgpO1xyXG4gICAgICAgICAgICAgICAgcmVzb2x2ZShbXSk7XHJcbiAgICAgICAgICAgIH0pO1xyXG5cclxuICAgICAgICAgICAgcmVxLm9uKCdlcnJvcicsIChlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdbQ3BtQXBpU2VydmljZV0gUmVxdWVzdCBlcnJvcjonLCBlKTtcclxuICAgICAgICAgICAgICAgIHJlamVjdChlKTtcclxuICAgICAgICAgICAgfSk7XHJcblxyXG4gICAgICAgICAgICByZXEuZW5kKCk7XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgYXN5bmMgZ2V0UGFja2FnZUluZm8ocGFja2FnZU5hbWU6IHN0cmluZyk6IFByb21pc2U8Q3BtUGFja2FnZSB8IG51bGw+IHtcclxuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUsIHJlamVjdCkgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCB1cmwgPSBuZXcgVVJMKGAvLS92ZXJkYWNjaW8vZGF0YS9zaWRlYmFyLyR7ZW5jb2RlVVJJQ29tcG9uZW50KHBhY2thZ2VOYW1lKX1gLCB0aGlzLmJhc2VVcmwpO1xyXG4gICAgICAgICAgICBjb25zdCB0b2tlbiA9IHRoaXMuZ2V0QXV0aFRva2VuKCk7XHJcblxyXG4gICAgICAgICAgICBjb25zdCBoZWFkZXJzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG4gICAgICAgICAgICAgICAgJ0FjY2VwdCc6ICdhcHBsaWNhdGlvbi9qc29uJyxcclxuICAgICAgICAgICAgICAgICd4LWNsaWVudCc6ICd2ZXJkYWNjaW8tdWknXHJcbiAgICAgICAgICAgIH07XHJcbiAgICAgICAgICAgIGlmICh0b2tlbikge1xyXG4gICAgICAgICAgICAgICAgaGVhZGVyc1snQXV0aG9yaXphdGlvbiddID0gYEJlYXJlciAke3Rva2VufWA7XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIGNvbnN0IG9wdGlvbnM6IGh0dHBzLlJlcXVlc3RPcHRpb25zID0ge1xyXG4gICAgICAgICAgICAgICAgaG9zdG5hbWU6IHVybC5ob3N0bmFtZSxcclxuICAgICAgICAgICAgICAgIHBhdGg6IHVybC5wYXRobmFtZSxcclxuICAgICAgICAgICAgICAgIG1ldGhvZDogJ0dFVCcsXHJcbiAgICAgICAgICAgICAgICBoZWFkZXJzLFxyXG4gICAgICAgICAgICAgICAgdGltZW91dDogMTAwMDBcclxuICAgICAgICAgICAgfTtcclxuXHJcbiAgICAgICAgICAgIGNvbnN0IHJlcSA9IGh0dHBzLnJlcXVlc3Qob3B0aW9ucywgKHJlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgaWYgKHJlcy5zdGF0dXNDb2RlID09PSA0MDQpIHtcclxuICAgICAgICAgICAgICAgICAgICByZXNvbHZlKG51bGwpO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgICAgICBsZXQgZGF0YSA9ICcnO1xyXG4gICAgICAgICAgICAgICAgcmVzLm9uKCdkYXRhJywgY2h1bmsgPT4gZGF0YSArPSBjaHVuayk7XHJcbiAgICAgICAgICAgICAgICByZXMub24oJ2VuZCcsICgpID0+IHtcclxuICAgICAgICAgICAgICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBqc29uID0gSlNPTi5wYXJzZShkYXRhKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZSh7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBuYW1lOiBqc29uLmxhdGVzdD8ubmFtZSB8fCBqc29uLm5hbWUgfHwgcGFja2FnZU5hbWUsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2ZXJzaW9uOiBqc29uWydkaXN0LXRhZ3MnXT8ubGF0ZXN0IHx8IGpzb24ubGF0ZXN0Py52ZXJzaW9uIHx8ICcwLjAuMCcsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBkZXNjcmlwdGlvbjoganNvbi5sYXRlc3Q/LmRlc2NyaXB0aW9uIHx8IGpzb24uZGVzY3JpcHRpb24gfHwgJydcclxuICAgICAgICAgICAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgICAgICAgICAgfSBjYXRjaCAoZSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICByZWplY3QoZSk7XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgIH0pO1xyXG5cclxuICAgICAgICAgICAgcmVxLm9uKCd0aW1lb3V0JywgKCkgPT4ge1xyXG4gICAgICAgICAgICAgICAgcmVxLmRlc3Ryb3koKTtcclxuICAgICAgICAgICAgICAgIHJlc29sdmUobnVsbCk7XHJcbiAgICAgICAgICAgIH0pO1xyXG5cclxuICAgICAgICAgICAgcmVxLm9uKCdlcnJvcicsIHJlamVjdCk7XHJcbiAgICAgICAgICAgIHJlcS5lbmQoKTtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxufVxyXG4iXX0=