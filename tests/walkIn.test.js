import test from 'node:test';
import assert from 'node:assert/strict';
import { createWalkInBooking, createHold, settleHold, getLiveStation, formatCountdown, advanceBooking, canAccessInvoice, cancelBooking } from '../src/domain/booking.js';
import { getNetIncome } from '../src/domain/statistics.js';
import { seedAdmin, seedUser, seedStations } from '../src/data.js';

const now = Date.parse('2027-01-02T09:00:00+06:00');
const start = Date.parse('2027-01-02T10:00:00+06:00');
const station = seedStations[0];
const input = { station, date: '2027-01-02', time: '10:00', hours: 2, players: 2, guestName: 'Guest Player', guestPhone: '', paymentMethod: 'Cash', cashReceived: true };
const cashBooking = () => createWalkInBooking(input, [], seedAdmin, now);

test('only admin can record cash; confirmation and valid guest details required', () => {
    assert.equal(createWalkInBooking(input, [], seedUser, now), null);
    for (const patch of [{ cashReceived: false }, { guestName: ' ' }, { guestPhone: '123' }, { paymentMethod: 'Other' }]) {
        assert.equal(createWalkInBooking({ ...input, ...patch }, [], seedAdmin, now), null);
    }
});

test('cash booking records admin, timestamp, guest, calculated price and method', () => {
    const booking = cashBooking();
    assert.equal(booking.userId, null);
    assert.equal(booking.bookingSource, 'Walk-in');
    assert.equal(booking.guestName, 'Guest Player');
    assert.equal(booking.createdByUserId, seedAdmin.id);
    assert.equal(booking.receivedByUserId, seedAdmin.id);
    assert.equal(booking.paidAt, now);
    assert.equal(booking.amount, 300);
    assert.equal(booking.payment, 'Success');
    assert.equal(booking.status, 'Confirmed');
    assert.equal(booking.paymentMethod, 'Cash');
    assert.match(booking.trx, /^CASH-DEMO-/);
});

test('online and walk-in reservations block each other in both directions', () => {
    const online = createHold({ ...input, userId: seedUser.id }, [], now);
    assert.equal(createWalkInBooking(input, [online], seedAdmin, now), null);
    assert.equal(createHold({ ...input, userId: seedUser.id }, [cashBooking()], now), null);
    assert.ok(createWalkInBooking({ ...input, time: '12:00' }, [online], seedAdmin, now));
});

test('walk-in uses same closing hours and station status restrictions', () => {
    assert.equal(createWalkInBooking({ ...input, time: '20:00', hours: 3 }, [], seedAdmin, now), null);
    assert.ok(createWalkInBooking({ ...input, time: '19:00', hours: 3 }, [], seedAdmin, now));
    assert.equal(createWalkInBooking({ ...input, station: seedStations[5] }, [], seedAdmin, now), null);
});

test('bKash walk-in requires settlement and expires; guest never owns customer account', () => {
    const hold = createWalkInBooking({ ...input, paymentMethod: 'bKash', cashReceived: false }, [], seedAdmin, now);
    assert.equal(hold.payment, 'Pending');
    assert.equal(canAccessInvoice(seedAdmin, hold), false);
    const paid = settleHold(hold, true, now + 1000);
    assert.equal(paid.payment, 'Success');
    assert.equal(paid.paymentMethod, 'bKash');
    assert.equal(canAccessInvoice(seedAdmin, paid), true);
    assert.equal(canAccessInvoice(seedUser, paid), false);
    assert.equal(settleHold(hold, true, hold.expires).status, 'Expired');
});

test('payment cannot be settled after the session begins even before hold expiry', () => {
    const hold = createHold({ ...input, userId: seedUser.id }, [], start - 1000);
    assert.equal(settleHold(hold, true, start).status, 'Expired');
    assert.equal(advanceBooking(hold, start).status, 'Expired');
});

test('live station shows upcoming, active, ending and available states', () => {
    const booking = cashBooking();
    assert.equal(getLiveStation(station, [booking], now).status, 'Reserved');
    assert.equal(getLiveStation(station, [booking], start).percent, 100);
    const active = getLiveStation(station, [booking], start + 3600000);
    assert.equal(active.status, 'In use');
    assert.equal(active.percent, 50);
    assert.equal(formatCountdown(active.remaining), '01:00:00');
    assert.equal(getLiveStation(station, [booking], start + 7200000).status, 'Available');
    assert.equal(advanceBooking(booking, start + 7200000).status, 'Completed');
    assert.equal(formatCountdown(-1), '00:00:00');
});

test('live station monitors pending hold and maintenance; active paid session remains visible', () => {
    const hold = createHold({ ...input, userId: seedUser.id }, [], now);
    assert.equal(getLiveStation(station, [hold], now).status, 'Pending');
    assert.equal(getLiveStation(station, [hold], hold.expires).status, 'Available');
    assert.equal(getLiveStation(seedStations[5], [], now).status, 'Under Maintenance');
    assert.equal(getLiveStation({ ...station, status: 'Unavailable' }, [cashBooking()], start).status, 'In use');
});

test('cash appears in existing net income; demo refund deducts amount', () => {
    const booking = cashBooking();
    assert.equal(getNetIncome([booking]), 300);
    assert.equal(getNetIncome([cancelBooking(booking, true, now)]), 50);
});
