import { hourlyRates, getBookingStartTime, formatBangladeshDate } from '../data.js';

// Keep the existing business hours until the separate booking-hours fix.
export const OPENING_HOUR = 10;
export const CLOSING_HOUR = 23;
const HOUR_MS = 60 * 60 * 1000;
const HOLD_MS = 10 * 60 * 1000;
const REFUND_WINDOW_MS = 30 * 60 * 1000;

export function formatHour(hour) {
    return String(hour).padStart(2, '0') + ':00';
}

export function isSlotBlocked({ station, date, hours, hour }, bookings, now = Date.now()) {
    const validDuration = Number.isInteger(hours) && hours >= 1 && hours <= 5;
    const withinBusinessHours = Number.isInteger(hour) && hour >= OPENING_HOUR && hour + hours <= CLOSING_HOUR;
    if (!validDuration || !withinBusinessHours || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return true;
    }

    const beginsAt = getBookingStartTime({ date, time: formatHour(hour) });
    if (!Number.isFinite(beginsAt) || beginsAt <= now || formatBangladeshDate(beginsAt) !== date) {
        return true;
    }

    // Adjacent sessions are allowed; overlapping active reservations are not.
    return bookings.some(booking => {
        const sameStationAndDate = booking.station === station && booking.date === date;
        const active = booking.status === 'Confirmed' ||
            (booking.status === 'Pending' && booking.expires > now);
        const existingStart = parseInt(booking.time);
        const overlaps = hour < existingStart + booking.hours && hour + hours > existingStart;
        return sameStationAndDate && active && overlaps;
    });
}

export function createHold({ station, date, time, hours, players, userId }, bookings, now = Date.now()) {
    const validPlayers = Number.isInteger(players) && players >= 1 && players <= 4;
    if (station?.status !== 'Available' || !validPlayers || !/^\d{2}:00$/.test(time)) {
        return null;
    }
    if (isSlotBlocked({ station: station.id, date, hours, hour: parseInt(time) }, bookings, now)) {
        return null;
    }
    return {
        id: Math.max(now, ...bookings.map(booking => booking.id + 1)),
        userId,
        station: station.id,
        name: station.name,
        type: station.type,
        date,
        time,
        hours,
        players,
        amount: hourlyRates[players - 1] * hours,
        status: 'Pending',
        payment: 'Pending',
        refund: 'None',
        trx: '',
        expires: now + HOLD_MS,
    };
}

export function advanceBooking(booking, now = Date.now()) {
    if (booking.status === 'Confirmed' && now >= getBookingStartTime(booking) + booking.hours * HOUR_MS) {
        return { ...booking, status: 'Completed', played: booking.hours };
    }
    if (booking.status === 'Pending' && now >= booking.expires) {
        return { ...booking, status: 'Expired', payment: 'Failed' };
    }
    return booking;
}

export function settleHold(booking, succeeded, now = Date.now()) {
    if (booking.status !== 'Pending') {
        return booking;
    }
    if (now >= booking.expires) {
        return advanceBooking(booking, now);
    }
    return {
        ...booking,
        status: succeeded ? 'Confirmed' : 'Cancelled',
        payment: succeeded ? 'Success' : 'Cancelled',
        trx: succeeded ? 'DEMO' + booking.id : '',
        paid: succeeded ? formatBangladeshDate(now) : null,
    };
}

export function cancelBooking(booking, isAdmin, now = Date.now()) {
    if (!isAdmin || booking.status !== 'Confirmed' || now >= getBookingStartTime(booking)) {
        return booking;
    }
    const eligibleForRefund = booking.payment === 'Success' && now <= getBookingStartTime(booking) - REFUND_WINDOW_MS;
    return {
        ...booking,
        status: 'Cancelled',
        refund: eligibleForRefund ? 'Refunded' : 'None',
        refunded: eligibleForRefund ? formatBangladeshDate(now) : null,
    };
}

export function endBooking(booking, isAdmin, now = Date.now()) {
    if (!isAdmin || booking.status !== 'Confirmed' || now < getBookingStartTime(booking)) {
        return booking;
    }
    const playedHours = Math.min(booking.hours, (now - getBookingStartTime(booking)) / HOUR_MS);
    return { ...booking, status: 'Completed', played: playedHours };
}

export function canAccessInvoice(user, booking) {
    return !!user && booking?.payment === 'Success' &&
        (user.role === 'admin' || booking.userId === user.id);
}
