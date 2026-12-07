import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import Auth from './Auth.jsx';
import { Avatar } from './Art.jsx';
import { rates, money, day, start, seedUser, seedAdmin, seedStations, seedBookings } from './data.js';
import Modal from './components/Modal.jsx';
import { useTheme } from './hooks/useTheme.js';
import { advanceBooking, cancelBooking, endBooking, canAccessInvoice } from './domain/booking.js';
import { validateStation, validateProfile, stationStatuses as statuses } from './domain/validation.js';
import { downloadInvoice } from './services/demoInvoice.js';
import Lobby from './features/lobby/Lobby.jsx';
import Reservation from './features/bookings/Reservation.jsx';
import Bookings from './features/bookings/Bookings.jsx';
import Payments from './features/payments/Payments.jsx';
import Profile from './features/profile/Profile.jsx';
import Consoles from './features/admin/Consoles.jsx';
import Customers from './features/admin/Customers.jsx';
import Dashboard from './features/admin/Dashboard.jsx';
export default function App() {
    const nav = useNavigate();
    const [users, setUsers] = useState([seedUser, seedAdmin]);
    const [uid, setUid] = useState(null);
    const [stations, setStations] = useState(seedStations);
    const [bookings, setBookings] = useState(seedBookings);
    const [theme, setTheme] = useTheme('pa-theme-v2', 'dark');
    const [adminTheme, setAdminTheme] = useTheme('pa-admin-theme-v2', 'light');
    const [modal, setModal] = useState(null);
    const [toast, setToast] = useState('');
    const [now, setNow] = useState(Date.now());
    const user = users.find(u => u.id === uid), admin = user?.role === 'admin';
    const own = bookings.filter(b => b.userId === uid);
    useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
    useEffect(() => { if (bookings.some(b => advanceBooking(b, now) !== b))
        setBookings(bs => bs.map(b => advanceBooking(b, now))); }, [now, bookings, setBookings]);
    useEffect(() => { if (!toast)
        return; const t = setTimeout(() => setToast(''), 4000); return () => clearTimeout(t); }, [toast]);
    function login(u) { setUid(u.id); nav(u.role === 'admin' ? '/admin' : '/lobby'); }
    function logout() { setUid(null); setModal(null); nav('/login'); }
    function register(u) { setUsers(a => [...a, u]); login(u); }
    function close() { setModal(null); }
    function customer(b) { return users.find(u => u.id === b.userId) || { name: 'Demo customer', email: '', phone: '' }; }
    async function invoice(b) { if (!canAccessInvoice(user, b))
        return; try {
        await downloadInvoice(b, customer(b));
    }
    catch {
        setToast('Invoice download failed. Please try again.');
    } }
    function showInvoice(b) { if (!canAccessInvoice(user, b))
        return; setModal({ title: 'Invoice preview', body: <><div className="invoice"><h2>PIXEL ARENA</h2><p>Gaming Café · Dhaka, Bangladesh</p><hr /><h2>INVOICE</h2><p>INV-{b.id} · {b.paid}</p><p>{customer(b).name}</p><p>{b.name} · {b.type}</p><p>{b.date} · {b.time} · {b.hours}h</p><p>{b.players} players · {money(rates[b.players - 1])}/h</p><hr /><div className="row"><b>Total paid</b><h2>{money(b.amount)}</h2></div><p>bKash · {b.trx}</p><p>Payment: {b.payment} · Refund: {b.refund}</p><small>Sandbox demo — not a real transaction.</small></div><button className="primary full" onClick={() => invoice(b)}>↓ Download PDF invoice</button></> }); }
    function cancel(b) { if (!admin || b.status !== 'Confirmed' || Date.now() >= start(b))
        return; setModal({ title: 'Cancel booking?', body: <><p className="spaced">{b.name} · {b.date} · {b.time}</p><p className="panel">{now <= start(b) - 1800000 ? 'Full sandbox refund applies.' : 'No refund applies.'}</p><button className="danger" onClick={() => { setBookings(bs => bs.map(x => x.id === b.id ? cancelBooking(x, admin) : x)); close(); setToast('Booking cancelled.'); }}>Confirm cancellation</button></> }); }
    function editStation(c) { if (!admin)
        return; setModal({ title: c ? 'Edit console' : 'Add gaming station', body: <form onSubmit={e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); if (stations.some(s => s.id !== c?.id && s.name.toLowerCase() === f.name.trim().toLowerCase()))
            return setToast('Station name already exists.'); const data = validateStation(f); if (!data)
            return setToast('Enter a valid station name, type and status.'); setStations(ss => c ? ss.map(s => s.id === c.id ? { ...s, ...data } : s) : [...ss, { id: Date.now(), color: '#b3a7ff', ...data }]); close(); setToast('Console saved.'); }}><label>Station name<input name="name" required defaultValue={c?.name || `Station ${String(stations.length + 1).padStart(2, '0')}`}/></label><label>Console type<input name="type" required defaultValue={c?.type || 'PlayStation 5'}/></label><label>Status<select name="status" defaultValue={c?.status || 'Available'}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label><label>Maintenance reason<input name="reason" defaultValue={c?.reason || ''}/></label><button className="primary full">Save console</button></form> }); }
    function stationMenu(c) { if (!admin)
        return; setModal({ title: c.name, body: <div className="menu"><button onClick={() => editStation(c)}>✎ Edit console</button>{statuses.map(s => <button key={s} onClick={() => { if (s === 'Under Maintenance')
            return editStation({ ...c, status: s }); setStations(ss => ss.map(x => x.id === c.id ? { ...x, status: s, reason: '' } : x)); close(); }}>{s}</button>)}<button className="danger" onClick={() => { if (bookings.some(b => b.station === c.id))
            return setToast('Station has booking history; mark unavailable instead.'); setModal({ title: 'Delete console?', body: <button className="danger" onClick={() => { setStations(ss => ss.filter(s => s.id !== c.id)); close(); }}>Confirm deletion</button> }); }}>Delete console</button></div> }); }
    if (!user)
        return <Auth users={users} onLogin={login} onRegister={register} theme={theme} toggle={() => setTheme(t => t === 'light' ? 'dark' : 'light')}/>;
    const activeTheme = admin ? adminTheme : theme;
    const links = admin ? [['/admin', '▦', 'Overview'], ['/admin/consoles', '▣', 'Consoles'], ['/admin/bookings', '◷', 'Bookings'], ['/admin/customers', '♙', 'Customers'], ['/admin/payments', '▤', 'Payments']] : [['/lobby', '▦', 'Lobby'], ['/bookings', '◷', 'Bookings'], ['/payments', '▤', 'Payments'], ['/profile', '♙', 'Profile']];
    return <div className={`app ${activeTheme} ${admin ? 'admin' : ''}`}><header className="top"><div className="brand"><span>▦</span>{admin ? 'Arena Management' : 'PIXEL ARENA'}</div><div className="actions"><span className="demo-indicator">DEMO · No real payments</span><button className="outline" onClick={() => admin ? setAdminTheme(t => t === 'light' ? 'dark' : 'light') : setTheme(t => t === 'light' ? 'dark' : 'light')}>{activeTheme === 'light' ? '☾ Dark' : '☀ Light'}</button><button className="outline" onClick={logout}>Sign out</button></div></header><div className="shell"><aside><div className="eye">{admin ? 'WORKSPACE' : 'PLAYER MENU'}</div>{links.map(([url, i, label]) => <NavLink key={url} to={url} end><span>{i}</span>{label}</NavLink>)}<div className="sidefoot">● Arena online<br />10 AM — 11 PM</div></aside><main><Routes>{admin ? <><Route path="/admin" element={<Dashboard bookings={bookings} stations={stations} users={users} customer={customer}/>}/><Route path="/admin/consoles" element={<Consoles stations={stations} add={() => editStation()} menu={stationMenu}/>}/><Route path="/admin/bookings" element={<Bookings bookings={bookings} admin customer={customer} now={now} cancel={cancel} end={b => setBookings(bs => bs.map(x => x.id === b.id ? endBooking(x, admin) : x))}/>}/><Route path="/admin/customers" element={<Customers users={users} bookings={bookings}/>}/><Route path="/admin/payments" element={<Payments bookings={bookings} admin customer={customer} view={showInvoice} pdf={invoice}/>}/></> : <><Route path="/lobby" element={<Lobby stations={stations}/>}/><Route path="/book/:id" element={<Reservation stations={stations} bookings={bookings} user={user} setBookings={setBookings} setModal={setModal} close={close} notify={setToast}/>}/><Route path="/bookings" element={<Bookings bookings={own} now={now}/>}/><Route path="/payments" element={<Payments bookings={own} view={showInvoice} pdf={invoice}/>}/><Route path="/profile" element={<Profile user={user} bookings={own} edit={() => setModal({ title: 'Edit profile', body: <form onSubmit={e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); const validated = validateProfile(f); if (!validated)
            return setToast('Invalid profile details.'); setUsers(us => us.map(u => u.id === uid ? { ...u, ...validated } : u)); close(); setToast('Profile updated.'); }}><label>Full name<input name="name" required defaultValue={user.name}/></label><label>Email<input readOnly value={user.email}/></label><label>Phone<input name="phone" required pattern="(01[3-9][0-9]{8}|\+8801[3-9][0-9]{8})" defaultValue={user.phone}/></label><label>Age<input name="age" type="number" min={10} max={120} required defaultValue={user.age}/></label><label>Gender<select name="gender" defaultValue={user.gender}>{['Female', 'Male', 'Other', 'Prefer not to say'].map(g => <option key={g}>{g}</option>)}</select></label><div className="avatars">{[0, 1, 2, 3].map(i => <label key={i}><Avatar color={i}/><input type="radio" name="avatar" value={i} defaultChecked={i === user.avatar}/></label>)}</div><button className="primary full">Save profile</button></form> })}/>}/></>}<Route path="*" element={<Navigate to={admin ? '/admin' : '/lobby'} replace/>}/></Routes></main></div><nav className="bottom">{links.map(([url, i, label]) => <NavLink key={url} to={url} end><span>{i}</span>{label}</NavLink>)}</nav>{modal && <Modal title={modal.title} close={close}>{modal.body}</Modal>}{toast && <div className="toast" role="status">{toast}</div>}</div>;
}
