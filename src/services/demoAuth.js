import { validateProfile } from '../domain/validation.js';
// Public fixture credentials, never real authentication. Registered passwords are discarded.
export function authenticateDemo(identity, password, users) {
    const normalizedIdentity = String(identity).trim().toLowerCase();
    const account = users.find(user => [1, 2].includes(user.id) && [user.email, user.username].includes(normalizedIdentity));
    return account && password === (account.id === 1 ? 'Pixel123!' : 'Admin123!') ? account : null;
}
export function registerDemo(fields, email, users) {
    const profile = validateProfile(fields);
    const username = String(fields.username ?? '').trim().toLowerCase();
    if (!profile || !/^[a-z0-9_]{3,24}$/.test(username)) {
        return { ok: false, error: 'Enter valid profile details.' };
    }
    if (typeof fields.password !== 'string' || fields.password.length < 8 || fields.password.length > 128 || fields.password !== fields.confirm) {
        return { ok: false, error: 'Passwords must match and contain 8–128 characters.' };
    }
    if (!/^newplayer\d+@example\.com$/.test(email) || users.some(user => user.username.toLowerCase() === username || user.email === email)) {
        return { ok: false, error: 'Username or email already exists or is invalid.' };
    }
    return { ok: true, user: { ...profile, id: Math.max(Date.now(), ...users.map(user => user.id + 1)), username, email, role: 'customer' } };
}
