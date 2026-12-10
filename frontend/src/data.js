// Public, fictional demo fixtures. These are not accounts or transactions from a server.
export const hourlyRates = [130, 150, 180, 200];
export const colors = ['#a99af8', '#7ce3ba', '#ffab76', '#e88db6'];

const DAY_MS = 24 * 60 * 60 * 1000;
const BANGLADESH_OFFSET_MS = 6 * 60 * 60 * 1000;

export function formatMoney(amount) {
    return '৳' + Number(amount).toLocaleString('en-US');
}

export function formatBangladeshDate(timestamp) {
    return new Date(timestamp + BANGLADESH_OFFSET_MS).toISOString().slice(0, 10);
}

export function getBangladeshDate(offsetDays = 0) {
    return formatBangladeshDate(Date.now() + offsetDays * DAY_MS);
}

export function getBookingStartTime(booking) {
    return Date.parse(`${booking.date}T${booking.time}:00+06:00`);
}

export const seedUser = {
    id: 1,
    name: 'Demo Player',
    username: 'pixelplayer',
    email: 'player@example.com',
    phone: '01700000000',
    age: 21,
    gender: 'Prefer not to say',
    avatar: 0,
    role: 'customer',
};

export const seedAdmin = {
    id: 2,
    name: 'Arena Admin',
    username: 'admin',
    email: 'admin@example.com',
    role: 'admin',
};

export const seedStations = [
    { id: 1, name: 'Station 01', type: 'PlayStation 5', status: 'Available', reason: '', color: '#b3a7ff' },
    { id: 2, name: 'Station 02', type: 'PlayStation 5', status: 'Available', reason: '', color: '#7ce3ba' },
    { id: 3, name: 'Station 03', type: 'Xbox Series X', status: 'Available', reason: '', color: '#c6ec78' },
    { id: 4, name: 'Station 04', type: 'Xbox Series X', status: 'Unavailable', reason: '', color: '#9ea9bb' },
    { id: 5, name: 'Station 05', type: 'Nintendo Switch', status: 'Available', reason: '', color: '#ff917e' },
    { id: 6, name: 'Station 06', type: 'PlayStation 4', status: 'Under Maintenance', reason: 'Controller servicing', color: '#e0bb79' },
];

export const seedBookings = [
    {
        id: 101,
        userId: 1,
        station: 1,
        name: 'Station 01',
        type: 'PlayStation 5',
        date: getBangladeshDate(-2),
        time: '15:00',
        hours: 2,
        players: 2,
        amount: 300,
        status: 'Completed',
        payment: 'Success',
        refund: 'None',
        trx: 'DEMO101',
        paid: getBangladeshDate(-2),
    },
    {
        id: 102,
        userId: 1,
        station: 5,
        name: 'Station 05',
        type: 'Nintendo Switch',
        date: getBangladeshDate(1),
        time: '16:00',
        hours: 2,
        players: 3,
        amount: 360,
        status: 'Confirmed',
        payment: 'Success',
        refund: 'None',
        trx: 'DEMO102',
        paid: getBangladeshDate(),
    },
    {
        id: 103,
        userId: 1,
        station: 2,
        name: 'Station 02',
        type: 'PlayStation 5',
        date: getBangladeshDate(),
        time: '18:00',
        hours: 1,
        players: 1,
        amount: 130,
        status: 'Cancelled',
        payment: 'Cancelled',
        refund: 'None',
        trx: '',
    },
];
