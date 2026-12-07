export const rates = [130, 150, 180, 200];
export const money = n => '৳' + Number(n).toLocaleString('en-US');
export const day = (n = 0) => new Date(Date.now() + 21600000 + n * 86400000).toISOString().slice(0, 10);
export const start = b => Date.parse(`${b.date}T${b.time}:00+06:00`);
export const seedUser = { id: 1, name: 'Demo Player', username: 'pixelplayer', email: 'player@example.com', phone: '01700000000', age: 21, gender: 'Prefer not to say', avatar: 0, role: 'customer' };
export const seedAdmin = { id: 2, name: 'Arena Admin', username: 'admin', email: 'admin@example.com', role: 'admin' };
export const colors = ['#a99af8', '#7ce3ba', '#ffab76', '#e88db6'];
export const seedStations = ['PlayStation 5', 'PlayStation 5', 'Xbox Series X', 'Xbox Series X', 'Nintendo Switch', 'PlayStation 4'].map((type, i) => ({ id: i + 1, name: `Station 0${i + 1}`, type, status: i === 3 ? 'Unavailable' : i === 5 ? 'Under Maintenance' : 'Available', reason: i === 5 ? 'Controller servicing' : '', color: ['#b3a7ff', '#7ce3ba', '#c6ec78', '#9ea9bb', '#ff917e', '#e0bb79'][i] }));
export const seedBookings = [{ id: 101, userId: 1, station: 1, name: 'Station 01', type: 'PlayStation 5', date: day(-2), time: '15:00', hours: 2, players: 2, amount: 300, status: 'Completed', payment: 'Success', refund: 'None', trx: 'DEMO101', paid: day(-2) }, { id: 102, userId: 1, station: 5, name: 'Station 05', type: 'Nintendo Switch', date: day(1), time: '16:00', hours: 2, players: 3, amount: 360, status: 'Confirmed', payment: 'Success', refund: 'None', trx: 'DEMO102', paid: day() }, { id: 103, userId: 1, station: 2, name: 'Station 02', type: 'PlayStation 5', date: day(), time: '18:00', hours: 1, players: 1, amount: 130, status: 'Cancelled', payment: 'Cancelled', refund: 'None', trx: '' }];
