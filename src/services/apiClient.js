// Integration boundary for the future ASP.NET API. Not used by the demo.
// Cookie auth is the proposed transport; confirm CSRF contract with the server.
export function createApiClient(baseUrl, { fetchImpl = globalThis.fetch, csrfToken = () => null } = {}) {
    const base = new URL(baseUrl);
    if (base.username || base.password || base.search || base.hash || !(base.protocol === 'https:' || base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)))
        throw new Error('Use an HTTPS API URL (HTTP localhost allowed).');
    return async function request(path, { method = 'GET', body, signal } = {}) {
        if (typeof path !== 'string' || !path.startsWith('/api/') || /[\\#?]/.test(path) || path.split('/').some(s => s === '..' || s === '.' || /%/i.test(s)))
            throw new Error('Invalid API path');
        const url = new URL(path, base.origin);
        if (url.origin !== base.origin || !url.pathname.startsWith('/api/'))
            throw new Error('Invalid API destination');
        method = method.toUpperCase();
        if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method))
            throw new Error('Unsupported method');
        const headers = { Accept: 'application/json' };
        if (!['GET'].includes(method)) {
            const token = csrfToken();
            if (!token)
                throw new Error('CSRF token required');
            headers['X-CSRF-Token'] = token;
        }
        if (body !== undefined) {
            if (method === 'GET')
                throw new Error('GET cannot have a body');
            headers['Content-Type'] = 'application/json';
        }
        const response = await fetchImpl(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), credentials: 'include', redirect: 'error', cache: 'no-store', signal });
        if (!response.ok)
            throw new Error(`API request failed (${response.status})`);
        if (response.status === 204)
            return null;
        if (!response.headers.get('content-type')?.includes('application/json'))
            throw new Error('Unexpected API response');
        return response.json();
    };
}
