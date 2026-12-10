import test from 'node:test';
import assert from 'node:assert/strict';
import { createApiClient } from '../src/services/apiClient.js';
const mockFetch = async (url, options) => new Response(JSON.stringify({ url: String(url), method: options.method, credentials: options.credentials, headers: options.headers }), { headers: { 'content-type': 'application/json' } });
test('HTTPS only outside localhost', () => {
    assert.throws(() => createApiClient('http://example.com'));
    assert.throws(() => createApiClient('https://user:pass@example.com'));
    assert.doesNotThrow(() => createApiClient('http://localhost:5000'));
});
test('requests restricted to configured origin and API paths', async () => {
    const api = createApiClient('https://api.example.com', { fetchImpl: mockFetch });
    assert.equal((await api('/api/consoles')).url, 'https://api.example.com/api/consoles');
    for (const path of ['https://evil.com/api/x', '//evil.com/api/x', '/api/../login', '/api/%2e%2e/login', '/api/\\evil', '/api/x?secret=1'])
        await assert.rejects(api(path));
});
test('mutations require CSRF token', async () => {
    const api = createApiClient('https://api.example.com', { fetchImpl: mockFetch });
    await assert.rejects(api('/api/bookings', { method: 'POST', body: {} }), /CSRF/);
    const safe = createApiClient('https://api.example.com', { fetchImpl: mockFetch, csrfToken: () => 'test-token' });
    const result = await safe('/api/bookings', { method: 'POST', body: {} });
    assert.equal(result.headers['X-CSRF-Token'], 'test-token');
    assert.equal(result.credentials, 'include');
});
test('errors hide raw server response; non-JSON rejected', async () => {
    let api = createApiClient('https://api.example.com', { fetchImpl: async () => new Response('secret error', { status: 500 }) });
    await assert.rejects(api('/api/x'), /^Error: API request failed \(500\)$/);
    api = createApiClient('https://api.example.com', { fetchImpl: async () => new Response('<html>bad</html>') });
    await assert.rejects(api('/api/x'), /Unexpected API response/);
});
test('rejects base paths and ambiguous request paths before fetching', async () => {
    assert.throws(() => createApiClient('https://api.example.com/prefix'));
    let calls = 0;
    const api = createApiClient('https://api.example.com', {
        fetchImpl: async () => {
            calls++;
        }
    });
    for (const path of ['/api/x\n', '/api/x\t', '/api//x', '/api/x;param', '/api/x y', '/api/x/'])
        await assert.rejects(api(path));
    assert.equal(calls, 0);
});
test('query values encoded without changing destination', async () => {
    const api = createApiClient('https://api.example.com', { fetchImpl: mockFetch });
    const result = await api('/api/admin/customers', { query: { search: 'a&role=admin', page: 2 } });
    const url = new URL(result.url);
    assert.equal(url.origin, 'https://api.example.com');
    assert.equal(url.searchParams.get('search'), 'a&role=admin');
    assert.equal(url.searchParams.get('role'), null);
    assert.equal(url.searchParams.get('page'), '2');
    await assert.rejects(api('/api/x', { query: { bad: {} } }));
});
test('no redirect following or HTTP caching; malformed JSON sanitized', async () => {
    const api = createApiClient('https://api.example.com', {
        fetchImpl: async (_, options) => {
            assert.equal(options.redirect, 'error');
            assert.equal(options.cache, 'no-store');
            return new Response('private invalid JSON', { headers: { 'content-type': 'application/json' } });
        }
    });
    await assert.rejects(api('/api/x'), /^Error: Invalid API response$/);
});
