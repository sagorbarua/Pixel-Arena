// Integration boundary for the future ASP.NET API. Not used by the demo.
// Cookie auth is the proposed transport; confirm CSRF contract with the server.
export function createApiClient(baseUrl, { fetchImpl = globalThis.fetch, csrfToken = () => null } = {}) {
    const base = new URL(baseUrl);
    const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
    const secureProtocol = base.protocol === 'https:' || (base.protocol === 'http:' && isLoopback);
    const hasExtraUrlParts = base.username || base.password || base.search || base.hash || base.pathname !== '/';
    if (hasExtraUrlParts || !secureProtocol) {
        throw new Error('Use an HTTPS API URL (HTTP localhost allowed).');
    }
    return async function request(path, { method = 'GET', body, signal, query } = {}) {
        if (typeof path !== 'string' || !/^\/api\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(path) || /[\s\x00-\x1f\x7f]/.test(path)) {
            throw new Error('Invalid API path');
        }
        const url = new URL(path, base.origin);
        if (url.origin !== base.origin || !url.pathname.startsWith('/api/')) {
            throw new Error('Invalid API destination');
        }
        // Query parameters are encoded separately; never pass secrets in a URL.
        if (query !== undefined) {
            for (const [key, value] of Object.entries(query)) {
                if (!['string', 'number', 'boolean'].includes(typeof value)) {
                    throw new Error('Invalid query parameter');
                }
                url.searchParams.set(key, String(value));
            }
        }
        method = method.toUpperCase();
        if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            throw new Error('Unsupported method');
        }
        const headers = { Accept: 'application/json' };
        if (method !== 'GET') {
            const token = csrfToken();
            if (!token) {
                throw new Error('CSRF token required');
            }
            headers['X-CSRF-Token'] = token;
        }
        if (body !== undefined) {
            if (method === 'GET') {
                throw new Error('GET cannot have a body');
            }
            headers['Content-Type'] = 'application/json';
        }
        const response = await fetchImpl(url, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            credentials: 'include',
            redirect: 'error',
            cache: 'no-store',
            signal,
        });
        if (!response.ok) {
            throw new Error(`API request failed (${response.status})`);
        }
        if (response.status === 204) {
            return null;
        }
        if (!response.headers.get('content-type')?.includes('application/json')) {
            throw new Error('Unexpected API response');
        }
        try {
            return await response.json();
        }
        catch {
            throw new Error('Invalid API response');
        }
    };
}
