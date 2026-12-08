import { validateGuest } from './validation.js';
import { hourlyRates, getBookingStartTime, formatBangladeshDate } from '../data.js';

// Shared operating hours for customer and counter bookings.
export const OPENING_HOUR = 10;
export const CLOSING_HOUR = 22;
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
        bookingSource: 'Online',
        paymentMethod: 'bKash',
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
    if (booking.status === 'Pending' && (now >= booking.expires || now >= getBookingStartTime(booking))) {
        return { ...booking, status: 'Expired', payment: 'Failed' };
    }
    return booking;
}

export function settleHold(booking, succeeded, now = Date.now()) {
    if (booking.status !== 'Pending') {
        return booking;
    }
    if (now >= booking.expires || now >= getBookingStartTime(booking)) {
        return { ...booking, status: 'Expired', payment: 'Failed' };
    }
    return {
        ...booking,
        status: succeeded ? 'Confirmed' : 'Cancelled',
        payment: succeeded ? 'Success' : 'Cancelled',
        trx: succeeded ? 'DEMO' + booking.id : '',
        paidAt: succeeded ? now : null,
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
        (user.role === 'admin' || (booking.userId != null && booking.userId === user.id));
}

// Walk-in guests do not need a registered customer account.
export function createWalkInBooking(input, bookings, admin, now = Date.now()) {
    if (admin?.role !== 'admin' || !['Cash', 'bKash'].includes(input.paymentMethod)) {
        return null;
    }
    const guest = validateGuest(input);
    if (!guest || (input.paymentMethod === 'Cash' && input.cashReceived !== true)) {
        return null;
    }
    const hold = createHold({ ...input, userId: null }, bookings, now);
    if (!hold) return null;

    const booking = {
        ...hold,
        bookingSource: 'Walk-in',
        paymentMethod: input.paymentMethod,
        guestName: guest.name,
        guestPhone: guest.phone,
        createdByUserId: admin.id,
    };
    if (input.paymentMethod === 'bKash') return booking;

    return {
        ...settleHold(booking, true, now),
        trx: `CASH-DEMO-${booking.id}`,
        receivedByUserId: admin.id,
    };
}

export function getBookingEndTime(booking) {
    return getBookingStartTime(booking) + booking.hours * HOUR_MS;
}

export function formatCountdown(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    return [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60]
        .map(part => String(part).padStart(2, '0'))
        .join(':');
}

export function getLiveStation(station, bookings, now) {
    const reservations = bookings.filter(booking => booking.station === station.id);
    const confirmed = reservations
        .filter(booking => booking.status === 'Confirmed' && booking.payment === 'Success' && getBookingEndTime(booking) > now)
        .sort((first, second) => getBookingStartTime(first) - getBookingStartTime(second));
    const active = confirmed.find(booking => getBookingStartTime(booking) <= now);
    const next = confirmed[0];
    const pending = reservations.find(booking => booking.status === 'Pending' && booking.expires > now && getBookingStartTime(booking) > now);

    // An existing paid session remains visible even if the station is marked unavailable.
    if (active) {
        const remaining = getBookingEndTime(active) - now;
        return { status: 'In use', booking: active, remaining, percent: remaining / (active.hours * HOUR_MS) * 100 };
    }
    if (station.status !== 'Available') return { status: station.status };
    if (next) return { status: 'Reserved', booking: next, remaining: getBookingStartTime(next) - now };
    if (pending) return { status: 'Pending', booking: pending, remaining: pending.expires - now };
    return { status: 'Available' };
}
