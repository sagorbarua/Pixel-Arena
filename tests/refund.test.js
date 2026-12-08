import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelBooking, getCancellationQuote, getRefundDetails, isSlotBlocked } from '../src/domain/booking.js';
import { getNetIncome, getTotalSpent } from '../src/domain/statistics.js';
import { getBookingStartTime } from '../src/data.js';

const booking = { id: 1, station: 1, date: '2027-01-02', time: '19:00', hours: 3,
    amount: 450, status: 'Confirmed', payment: 'Success', refund: 'None', paid: '2027-01-01' };
const start = getBookingStartTime(booking);
const early = start - 1800000;

test('regular cancellation retains exactly 50 BDT at the boundary', () => {
    const cancelled = cancelBooking(booking, true, early, 'customer', 7);
    assert.equal(cancelled.refundAmount, 400);
    assert.equal(cancelled.cancellationFee, 50);
    assert.equal(cancelled.cancelledByUserId, 7);
    assert.equal(cancelled.amount, 450);
    assert.equal(getRefundDetails(cancelled).refundLabel, 'Yes');
    assert.equal(getRefundDetails(cancelled).refundStatus, 'Partially refunded');
    assert.equal(getNetIncome([cancelled]), 50);
    assert.equal(getTotalSpent([cancelled]), 50);
});

test('late cancellation retains payment without a separate fee', () => {
    const cancelled = cancelBooking(booking, true, early + 1);
    assert.equal(cancelled.refundAmount, 0);
    assert.equal(cancelled.cancellationFee, 0);
    assert.equal(getRefundDetails(cancelled).refundLabel, 'No');
});

test('café cancellation returns full payment even within 30 minutes', () => {
    const cancelled = cancelBooking(booking, true, start - 1, 'cafe');
    assert.equal(cancelled.refundAmount, 450);
    assert.equal(getNetIncome([cancelled]), 0);
});

test('non-admin, active, unpaid and already cancelled bookings cannot be refunded', () => {
    assert.equal(cancelBooking(booking, false, early), booking);
    assert.equal(cancelBooking(booking, true, start, 'cafe'), booking);
    const unpaid = { ...booking, payment: 'Pending' };
    assert.equal(cancelBooking(unpaid, true, early), unpaid);
    const cancelled = cancelBooking(booking, true, early);
    assert.equal(cancelBooking(cancelled, true, early), cancelled);
    assert.equal(getCancellationQuote(booking, early, 'invalid'), null);
});

test('cash and bKash have identical fee and release reserved slots', () => {
    for (const paymentMethod of ['Cash', 'bKash']) {
        const cancelled = cancelBooking({ ...booking, paymentMethod }, true, early);
        assert.equal(cancelled.refundAmount, 400);
        assert.equal(isSlotBlocked({ station: 1, date: booking.date, hours: 3, hour: 19 }, [cancelled], early), false);
    }
});

test('partial refund is deducted on refund date, not payment date', () => {
    const cancelled = cancelBooking(booking, true, early);
    assert.equal(getNetIncome([cancelled], '2027-01-01'), 450);
    assert.equal(getNetIncome([cancelled], '2027-01-02'), -400);
});
