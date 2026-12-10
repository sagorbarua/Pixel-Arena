import test from 'node:test';
import assert from 'node:assert/strict';
import {
    createHold, createWalkInBooking, settleHold, getSessionStatus,
    getLiveStation, advanceBooking, isSlotBlocked, formatCountdown,
    cancelBooking,
} from '../src/domain/booking.js';
import { seedStations, seedAdmin, seedUser } from '../src/data.js';

const station = seedStations[0];
const paidAt = Date.parse('2026-12-08T19:00:00+06:00');
const start = Date.parse('2026-12-09T21:00:00+06:00');
const end = Date.parse('2026-12-09T22:00:00+06:00');
const input = { station, date: '2026-12-09', time: '21:00', hours: 1, players: 2, userId: seedUser.id };
const paidBooking = () => settleHold(createHold(input, [], paidAt), true, paidAt);
const blocked = (booking, fields = {}, now = paidAt) => isSlotBlocked({
    station: station.id, date: input.date, hour: 21, hours: 1, ...fields,
}, [booking], now);

test('paying a day early reserves the slot but does not start a gaming timer', () => {
    const booking = paidBooking();
    for (const now of [paidAt, start - 1]) {
        assert.equal(getSessionStatus(booking, now), 'Reserved');
        const live = getLiveStation(station, [booking], now);
        assert.equal(live.status, 'Reserved');
        assert.equal(live.remaining, undefined);
        assert.equal(live.percent, undefined);
        assert.equal(advanceBooking(booking, now), booking);
    }
});

test('only the same station and overlapping date/time are reserved', () => {
    const booking = paidBooking();
    assert.equal(blocked(booking), true);
    assert.equal(blocked(booking, { hour: 19, hours: 3 }), true);
    assert.equal(blocked(booking, { hour: 20 }), false);
    assert.equal(blocked(booking, { hour: 18, hours: 3 }), false);
    assert.equal(blocked(booking, { date: '2026-12-10' }), false);
    assert.equal(blocked(booking, { station: seedStations[1].id }), false);
});

test('countdown starts exactly at 21:00 and derives remaining time from scheduled end', () => {
    const booking = paidBooking();
    const atStart = getLiveStation(station, [booking], start);
    assert.equal(atStart.status, 'In use');
    assert.equal(formatCountdown(atStart.remaining), '01:00:00');
    assert.equal(atStart.percent, 100);
    const halfway = getLiveStation(station, [booking], start + 1800000);
    assert.equal(formatCountdown(halfway.remaining), '00:30:00');
    assert.equal(halfway.percent, 50);
    assert.equal(formatCountdown(getLiveStation(station, [booking], end - 1000).remaining), '00:00:01');
});

test('session completes exactly at 22:00 even before the state update runs', () => {
    const booking = paidBooking();
    assert.equal(getSessionStatus(booking, end), 'Completed');
    assert.equal(getLiveStation(station, [booking], end).status, 'Available');
    assert.equal(advanceBooking(booking, end).status, 'Completed');
    assert.equal(advanceBooking(booking, end).played, 1);
});

test('cash and online bookings use the same reservation and countdown rules', () => {
    const cashInput = { ...input, guestName: 'Walk-in Guest', guestPhone: '', paymentMethod: 'Cash', cashReceived: true };
    assert.equal(createWalkInBooking(cashInput, [paidBooking()], seedAdmin, paidAt), null);
    const cash = createWalkInBooking(cashInput, [], seedAdmin, paidAt);
    assert.equal(blocked(cash), true);
    assert.equal(getLiveStation(station, [cash], paidAt).remaining, undefined);
    assert.equal(formatCountdown(getLiveStation(station, [cash], start).remaining), '01:00:00');
    assert.equal(createHold(input, [cash], paidAt), null);
});

test('pending, expired, cancelled and unpaid bookings never start a gaming countdown', () => {
    const hold = createHold(input, [], paidAt);
    assert.equal(getLiveStation(station, [hold], paidAt).remaining, undefined);
    assert.equal(blocked(hold), true);
    assert.equal(blocked(hold, {}, hold.expires), false);
    assert.equal(getLiveStation(station, [hold], start).status, 'Available');
    const cancelled = cancelBooking(paidBooking(), true, paidAt);
    assert.equal(blocked(cancelled), false);
    assert.equal(getLiveStation(station, [cancelled], start).status, 'Available');
    assert.equal(getLiveStation(station, [{ ...paidBooking(), payment: 'Pending' }], start).status, 'Available');
});

test('back-to-back paid sessions switch to the next customer at the shared boundary', () => {
    const earlierInput = { ...input, time: '20:00' };
    const earlier = settleHold(createHold(earlierInput, [], paidAt), true, paidAt);
    const later = settleHold(createHold(input, [earlier], paidAt + 1), true, paidAt + 1);
    assert.equal(getLiveStation(station, [earlier, later], start - 1).booking.id, earlier.id);
    assert.equal(getLiveStation(station, [earlier, later], start).booking.id, later.id);
    assert.equal(advanceBooking(earlier, start).status, 'Completed');
});
