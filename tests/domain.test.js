import test from 'node:test';
import assert from 'node:assert/strict';
import { createHold, isSlotBlocked, settleHold, advanceBooking, cancelBooking, endBooking, canAccessInvoice } from '../src/domain/booking.js';
import { validateProfile, validateStation } from '../src/domain/validation.js';
import { authenticateDemo, registerDemo } from '../src/services/demoAuth.js';
import { csvCell, serializeCsv } from '../src/utils/csv.js';
import { resolveMode } from '../src/config/runtime.js';
import { seedUser, seedAdmin } from '../src/data.js';
const now = Date.parse('2027-01-01T00:00:00Z');
const station = { id: 1, name: 'Station 01', type: 'PS5', status: 'Available' };
const date = '2027-01-02';
const input = { station, date, time: '10:00', hours: 2, players: 3, userId: 1 };
const hold = () => createHold(input, [], now);
const begin = Date.parse(date + 'T10:00:00+06:00');
const profile = { name: 'Test Player', phone: '01700000000', age: '21', gender: 'Other', avatar: '0' };
test('price calculated from player count and duration; 10 minute hold', () => {
    assert.equal(hold().amount, 360);
    assert.equal(hold().expires - now, 600000);
});
test('invalid players, hours, dates and opening hours rejected', () => {
    for (const patch of [{ players: 0 }, { players: 5 }, { hours: 0 }, { hours: 6 }, { hours: 1.5 }, { date: '2027-02-30' }, { time: '09:00' }, { time: '22:00' }, { time: '10:30' }, { date: '2026-12-31' }])
        assert.equal(createHold({ ...input, ...patch }, [], now), null);
});
test('unavailable console rejected', () => assert.equal(createHold({ ...input, station: { ...station, status: 'Unavailable' } }, [], now), null));
test('overlap blocked, adjacent slot allowed', () => {
    assert.equal(createHold(input, [hold()], now), null);
    assert.equal(isSlotBlocked({ station: 1, date, hours: 1, hour: 12 }, [hold()], now), false);
});
test('expired hold frees slot and cannot be paid', () => {
    const booking = hold();
    assert.equal(isSlotBlocked({ station: 1, date, hours: 2, hour: 10 }, [booking], booking.expires), false);
    assert.equal(settleHold(booking, true, booking.expires).status, 'Expired');
    assert.equal(advanceBooking(booking, booking.expires).payment, 'Failed');
});
test('successful payment and repeated settlement', () => {
    const booking = settleHold(hold(), true, now + 1000);
    assert.equal(booking.payment, 'Success');
    assert.equal(booking.status, 'Confirmed');
    assert.equal(settleHold(booking, false, now + 2000), booking);
});
test('cancelled payment releases slot', () => {
    const booking = settleHold(hold(), false, now + 1000);
    assert.equal(booking.payment, 'Cancelled');
    assert.equal(isSlotBlocked({ station: 1, date, hours: 2, hour: 10 }, [booking], now + 2000), false);
});
test('only admin cancels, refunds at 30-minute boundary', () => {
    const booking = settleHold(hold(), true, now);
    assert.equal(cancelBooking(booking, false, now), booking);
    assert.equal(cancelBooking(booking, true, begin - 1800000).refund, 'Refunded');
    assert.equal(cancelBooking(booking, true, begin - 1799999).refund, 'None');
    assert.equal(cancelBooking(booking, true, begin), booking);
});
test('admin cannot end early; completed hours preserved', () => {
    const booking = settleHold(hold(), true, now);
    assert.equal(endBooking(booking, true, begin - 1), booking);
    assert.equal(endBooking(booking, false, begin + 1000), booking);
    assert.equal(endBooking(booking, true, begin + 3600000).played, 1);
    assert.equal(advanceBooking(booking, begin + 7200000).status, 'Completed');
});
test('invoice ownership and successful payment checks', () => {
    const booking = settleHold(hold(), true, now);
    assert.equal(canAccessInvoice(seedUser, booking), true);
    assert.equal(canAccessInvoice(seedAdmin, booking), true);
    assert.equal(canAccessInvoice({ id: 3, role: 'customer' }, booking), false);
    assert.equal(canAccessInvoice(seedAdmin, hold()), false);
    assert.equal(canAccessInvoice(null, booking), false);
});
test('profile validation and field allowlist', () => {
    assert.deepEqual(validateProfile({ ...profile, role: 'admin' }), { name: 'Test Player', phone: '01700000000', age: 21, gender: 'Other', avatar: 0 });
    for (const patch of [{ name: ' ' }, { age: 9 }, { age: 10.2 }, { phone: '123' }, { avatar: 4 }, { gender: 'invalid' }])
        assert.equal(validateProfile({ ...profile, ...patch }), null);
});
test('international Bangladesh phone accepted', () => assert.ok(validateProfile({ ...profile, phone: '+8801700000000' })));
test('station validation and allowlist', () => {
    assert.deepEqual(validateStation({ name: ' Test ', type: 'PS5', status: 'Available', reason: 'ignored', role: 'admin' }), { name: 'Test', type: 'PS5', status: 'Available', reason: '' });
    assert.equal(validateStation({ name: ' ', type: 'PS5', status: 'Available' }), null);
    assert.equal(validateStation({ name: 'Test', type: 'PS5', status: 'invalid' }), null);
});
test('demo login accepts fixture credentials only', () => {
    assert.equal(authenticateDemo('PLAYER@example.com', 'Pixel123!', [seedUser, seedAdmin]).id, 1);
    assert.equal(authenticateDemo('admin', 'wrong', [seedAdmin]), null);
    assert.equal(authenticateDemo('new', 'password', [{ id: 3, username: 'new', demoPassword: 'password' }]), null);
});
test('registration discards password and role injection', () => {
    const fields = { ...profile, username: 'fresh', password: 'Password123!', confirm: 'Password123!', role: 'admin' };
    const result = registerDemo(fields, 'newplayer123@example.com', [seedUser]);
    assert.equal(result.ok, true);
    assert.equal(result.user.role, 'customer');
    assert.equal('password' in result.user, false);
    assert.equal('demoPassword' in result.user, false);
    assert.equal(registerDemo({ ...fields, username: 'pixelplayer' }, 'newplayer123@example.com', [seedUser]).ok, false);
});
test('CSV formula injection and quotes neutralized', () => {
    for (const value of ['=1+1', ' +SUM(A1)', '-2', '@cmd', '\t=1'])
        assert.ok(csvCell(value).startsWith('"\''));
    assert.equal(csvCell('a"b'), '"a""b"');
    assert.ok(serializeCsv([['a', 'b']]).startsWith('\uFEFF'));
});
test('demo requires explicit production opt-in; unsupported live mode fails closed', () => {
    assert.equal(resolveMode({ DEV: true }), 'demo');
    assert.equal(resolveMode({ DEV: false }), 'disabled');
    assert.equal(resolveMode({ DEV: false, VITE_APP_MODE: 'demo' }), 'demo');
    assert.equal(resolveMode({ DEV: false, VITE_APP_MODE: 'live' }), 'disabled');
});

test('current closing-time boundary uses the configured closing hour', () => {
    const slot = { station: station.id, date, hours: 3 };
    assert.equal(isSlotBlocked({ ...slot, hour: 19 }, [], now), false);
    assert.equal(isSlotBlocked({ ...slot, hour: 20 }, [], now), true);
});
