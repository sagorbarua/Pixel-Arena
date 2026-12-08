import test from 'node:test';
import assert from 'node:assert/strict';
import { getHoursPlayed, getTotalSpent, getNetIncome } from '../src/domain/statistics.js';

const bookings = [
    { status: 'Completed', hours: 2, played: 1.25, payment: 'Success', amount: 300, paid: '2027-01-01' },
    { status: 'Completed', hours: 2, payment: 'Success', amount: 360, paid: '2027-01-02' },
    { status: 'Cancelled', hours: 2, payment: 'Success', refund: 'Refunded', amount: 300, paid: '2027-01-01', refunded: '2027-01-02' },
    { status: 'Pending', hours: 1, payment: 'Pending', amount: 130 },
];

test('completed hours use actual played time and round to one decimal', () => {
    assert.equal(getHoursPlayed(bookings), 3.3);
    assert.equal(getHoursPlayed([]), 0);
});

test('customer spending excludes refunds and pending payments', () => {
    assert.equal(getTotalSpent(bookings), 660);
    assert.equal(getTotalSpent([]), 0);
});

test('revenue counts payments and refunds on their respective dates', () => {
    assert.equal(getNetIncome(bookings), 660);
    assert.equal(getNetIncome(bookings, '2027-01-01'), 600);
    assert.equal(getNetIncome(bookings, '2027-01-02'), 60);
    assert.equal(getNetIncome(bookings, '2027-01'), 660);
});
