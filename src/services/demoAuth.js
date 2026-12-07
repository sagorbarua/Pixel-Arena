import { validateProfile } from '../domain/validation.js';
// Public fixture credentials, never real authentication. Registered passwords are discarded.
export function authenticateDemo(identity, password, users) {
    const id = String(identity).trim().toLowerCase();
    const match = users.find(u => [1, 2].includes(u.id) && [u.email, u.username].includes(id));
    return match && password === (match.id === 1 ? 'Pixel123!' : 'Admin123!') ? match : null;
}
export function registerDemo(f, email, users) {
    const profile = validateProfile(f), username = String(f.username ?? '').trim().toLowerCase();
    if (!profile || !/^[a-z0-9_]{3,24}$/.test(username))
        return { ok: false, error: 'Enter valid profile details.' };
    if (typeof f.password !== 'string' || f.password.length < 8 || f.password.length > 128 || f.password !== f.confirm)
        return { ok: false, error: 'Passwords must match and contain 8–128 characters.' };
    if (!/^newplayer\d+@example\.com$/.test(email) || users.some(u => u.username.toLowerCase() === username || u.email === email))
        return { ok: false, error: 'Username or email already exists or is invalid.' };
    return { ok: true, user: { ...profile, id: Math.max(Date.now(), ...users.map(u => u.id + 1)), username, email, role: 'customer' } };
}
