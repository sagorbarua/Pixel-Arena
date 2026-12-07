import { rates, day, start } from '../data.js';
export const fmt = h => String(h).padStart(2, '0') + ':00';
export function isSlotBlocked({ station, date, hours, hour }, bookings, now = Date.now()) {
    if (!Number.isInteger(hours) || hours < 1 || hours > 5 || !Number.isInteger(hour) || hour < 10 || hour + hours > 23 || !/^\d{4}-\d{2}-\d{2}$/.test(date))
        return true;
    const begin = start({ date, time: fmt(hour) });
    if (!Number.isFinite(begin) || begin <= now || new Date(begin + 21600000).toISOString().slice(0, 10) !== date)
        return true;
    return bookings.some(b => b.station === station && b.date === date && (b.status === 'Confirmed' || b.status === 'Pending' && b.expires > now) && hour < parseInt(b.time) + b.hours && hour + hours > parseInt(b.time));
}
export function createHold({ station, date, time, hours, players, userId }, bookings, now = Date.now()) {
    if (station?.status !== 'Available' || !Number.isInteger(players) || players < 1 || players > 4 || !/^\d{2}:00$/.test(time) || isSlotBlocked({ station: station.id, date, hours, hour: parseInt(time) }, bookings, now))
        return null;
    return { id: Math.max(now, ...bookings.map(b => b.id + 1)), userId, station: station.id, name: station.name, type: station.type, date, time, hours, players, amount: rates[players - 1] * hours, status: 'Pending', payment: 'Pending', refund: 'None', trx: '', expires: now + 600000 };
}
export function advanceBooking(b, now = Date.now()) {
    if (b.status === 'Confirmed' && now >= start(b) + b.hours * 3600000)
        return { ...b, status: 'Completed', played: b.hours };
    if (b.status === 'Pending' && now >= b.expires)
        return { ...b, status: 'Expired', payment: 'Failed' };
    return b;
}
export function settleHold(b, ok, now = Date.now()) {
    if (b.status !== 'Pending')
        return b;
    if (now >= b.expires)
        return advanceBooking(b, now);
    return { ...b, status: ok ? 'Confirmed' : 'Cancelled', payment: ok ? 'Success' : 'Cancelled', trx: ok ? 'DEMO' + b.id : '', paid: ok ? new Date(now + 21600000).toISOString().slice(0, 10) : null };
}
export function cancelBooking(b, admin, now = Date.now()) {
    if (!admin || b.status !== 'Confirmed' || now >= start(b))
        return b;
    const refund = b.payment === 'Success' && now <= start(b) - 1800000;
    return { ...b, status: 'Cancelled', refund: refund ? 'Refunded' : 'None', refunded: refund ? new Date(now + 21600000).toISOString().slice(0, 10) : null };
}
export function endBooking(b, admin, now = Date.now()) {
    if (!admin || b.status !== 'Confirmed' || now < start(b))
        return b;
    return { ...b, status: 'Completed', played: Math.min(b.hours, (now - start(b)) / 3600000) };
}
export function canAccessInvoice(user, b) { return !!user && b?.payment === 'Success' && (user.role === 'admin' || b.userId === user.id); }
