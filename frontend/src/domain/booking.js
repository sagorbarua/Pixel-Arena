import { validateGuest } from './validation.js';
import { hourlyRates, getBookingStartTime, formatBangladeshDate } from '../data.js';

// Shared operating hours for customer and counter bookings.
export const OPENING_HOUR = 10;
export const CLOSING_HOUR = 22;
const HOUR_MS = 60 * 60 * 1000;
const HOLD_MS = 10 * 60 * 1000;
export const CANCELLATION_FEE = 50;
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

    const endsAt = beginsAt + hours * HOUR_MS;

    return bookings.some(booking => {
        if (booking.station !== station) return false;

        const status = getSessionStatus(booking, now);
        const blocksSlot = ['Reserved', 'In use', 'Pending'].includes(status);
        const overlaps = beginsAt < getBookingEndTime(booking) &&
            endsAt > getBookingStartTime(booking);

        return blocksSlot && overlaps;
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

// Payment confirmation is stored separately from the clock-driven session state.
export function getSessionStatus(booking, now = Date.now()) {
    const startTime = getBookingStartTime(booking);

    if (booking.status === 'Pending') {
        return now >= booking.expires || now >= startTime ? 'Expired' : 'Pending';
    }

    if (booking.status !== 'Confirmed') return booking.status;
    if (booking.payment !== 'Success') return 'Unpaid';
    if (now < startTime) return 'Reserved';
    if (now >= getBookingEndTime(booking)) return 'Completed';
    return 'In use';
}

export function advanceBooking(booking, now = Date.now()) {
    const status = getSessionStatus(booking, now);

    if (booking.status === 'Confirmed' && status === 'Completed') {
        return { ...booking, status: 'Completed', played: booking.hours };
    }
    if (booking.status === 'Pending' && status === 'Expired') {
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

// Quote only paid, upcoming bookings. Café cancellations waive the fee.
export function getCancellationQuote(booking, now = Date.now(), reason = 'customer') {
    if (getSessionStatus(booking, now) !== 'Reserved' ||
        booking.refund === 'Refunded' || !['customer', 'cafe'].includes(reason)) {
        return null;
    }

    const eligible = now <= getBookingStartTime(booking) - REFUND_WINDOW_MS;
    const cancellationFee = reason === 'customer' && eligible
        ? Math.min(CANCELLATION_FEE, booking.amount) : 0;
    const refundAmount = reason === 'cafe' || eligible
        ? booking.amount - cancellationFee : 0;
    return { cancellationFee, refundAmount, retainedAmount: booking.amount - refundAmount };
}

// Demo only: confirmation represents simulated refund success, not money movement.
export function cancelBooking(booking, isAdmin, now = Date.now(), reason = 'customer', adminId = null) {
    if (!isAdmin) return booking;
    const quote = getCancellationQuote(booking, now, reason);
    if (!quote) return booking;

    return {
        ...booking,
        status: 'Cancelled',
        refund: quote.refundAmount > 0 ? 'Refunded' : 'None',
        refundAmount: quote.refundAmount,
        cancellationFee: quote.cancellationFee,
        cancellationReason: reason,
        cancelledByUserId: adminId,
        cancelledAt: now,
        refunded: quote.refundAmount > 0 ? formatBangladeshDate(now) : null,
    };
}

// Older demo records without an amount represent full refunds.
export function getRefundAmount(booking) {
    return booking.refund === 'Refunded' ? (booking.refundAmount ?? booking.amount) : 0;
}

export function getRefundDetails(booking) {
    const refundAmount = getRefundAmount(booking);
    return {
        refundAmount,
        cancellationFee: booking.cancellationFee ?? 0,
        netPayment: booking.amount - refundAmount,
        refundLabel: refundAmount > 0 ? 'Yes' : 'No',
        refundStatus: refundAmount > 0
            ? (refundAmount === booking.amount ? 'Fully refunded' : 'Partially refunded')
            : 'Not refunded',
    };
}

export function endBooking(booking, isAdmin, now = Date.now()) {
    if (!isAdmin || getSessionStatus(booking, now) !== 'In use') {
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

export function getLiveStation(station, bookings, now = Date.now()) {
    const reservations = bookings.filter(booking => booking.station === station.id);
    const active = reservations.find(booking => getSessionStatus(booking, now) === 'In use');
    const next = reservations
        .filter(booking => getSessionStatus(booking, now) === 'Reserved')
        .sort((first, second) => getBookingStartTime(first) - getBookingStartTime(second))[0];
    const pending = reservations.find(booking => getSessionStatus(booking, now) === 'Pending');

    // A paid session is visible even if the station is marked unavailable.
    if (active) {
        const remaining = getBookingEndTime(active) - now;
        return {
            status: 'In use',
            booking: active,
            remaining,
            percent: remaining / (active.hours * HOUR_MS) * 100,
        };
    }
    if (station.status !== 'Available') return { status: station.status };
    if (next) return { status: 'Reserved', booking: next };
    if (pending) return { status: 'Pending', booking: pending };
    return { status: 'Available' };
}
