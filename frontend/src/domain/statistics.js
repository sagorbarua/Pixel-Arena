import { getRefundAmount } from './booking.js';

// Shared calculations for customer history and profile summaries.
export function getHoursPlayed(bookings) {
    const hours = bookings
        .filter(booking => booking.status === 'Completed')
        .reduce((total, booking) => total + (booking.played ?? booking.hours), 0);
    return Math.round(hours * 10) / 10;
}

export function getTotalSpent(bookings) {
    return bookings
        .filter(booking => booking.payment === 'Success')
        .reduce((total, booking) => total + booking.amount - getRefundAmount(booking), 0);
}

// Revenue records the refund on its own date, which can differ from payment date.
export function getNetIncome(bookings, periodKey = '') {
    return bookings.reduce((total, booking) => {
        const paymentMatches = !periodKey || booking.paid?.startsWith(periodKey);
        const refundMatches = !periodKey || booking.refunded?.startsWith(periodKey);
        const paid = booking.payment === 'Success' && paymentMatches ? booking.amount : 0;
        const refunded = refundMatches ? getRefundAmount(booking) : 0;
        return total + paid - refunded;
    }, 0);
}
