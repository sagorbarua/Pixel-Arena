import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Auth from './Auth.jsx';
import { formatMoney, seedUser, seedAdmin, seedStations, seedBookings } from './data.js';
import Modal from './components/Modal.jsx';
import PortalLayout from './components/PortalLayout.jsx';
import { useTheme } from './hooks/useTheme.js';
import { advanceBooking, cancelBooking, getCancellationQuote, endBooking, canAccessInvoice, createHold, createWalkInBooking, settleHold } from './domain/booking.js';
import { validateStation, validateProfile, stationStatuses } from './domain/validation.js';
import { downloadInvoice } from './services/demoInvoice.js';
import Lobby from './features/lobby/Lobby.jsx';
import Reservation from './features/bookings/Reservation.jsx';
import Bookings from './features/bookings/Bookings.jsx';
import Payments from './features/payments/Payments.jsx';
import InvoicePreview from './features/payments/InvoicePreview.jsx';
import Profile from './features/profile/Profile.jsx';
import ProfileEditor from './features/profile/ProfileEditor.jsx';
import Consoles from './features/admin/Consoles.jsx';
import StationEditor from './features/admin/StationEditor.jsx';
import Customers from './features/admin/Customers.jsx';
import Dashboard from './features/admin/Dashboard.jsx';
import WalkInBooking from './features/admin/WalkInBooking.jsx';
import LiveStations from './features/admin/LiveStations.jsx';

// The application owns temporary demo state. Real permissions must come from the API.
export default function App() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([seedUser, seedAdmin]);
    const [userId, setUserId] = useState(null);
    const [stations, setStations] = useState(seedStations);
    const [bookings, setBookings] = useState(seedBookings);
    const [theme, setTheme] = useTheme('pa-theme-v2', 'dark');
    const [adminTheme, setAdminTheme] = useTheme('pa-admin-theme-v2', 'light');
    const [modal, setModal] = useState(null);
    const [toast, setToast] = useState('');
    const [now, setNow] = useState(Date.now());

    const user = users.find(account => account.id === userId);
    const isAdmin = user?.role === 'admin';
    const ownBookings = bookings.filter(booking => booking.userId === userId);

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (bookings.some(booking => advanceBooking(booking, now) !== booking)) {
            setBookings(previous => previous.map(booking => advanceBooking(booking, now)));
        }
    }, [now, bookings]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(''), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    function login(account) {
        setUserId(account.id);
        navigate(account.role === 'admin' ? '/admin' : '/lobby');
    }

    function logout() {
        setUserId(null);
        setModal(null);
        navigate('/login');
    }

    function register(account) {
        setUsers(previous => [...previous, account]);
        login(account);
    }

    function closeModal() {
        setModal(null);
    }

    function toggleCustomerTheme() {
        setTheme(previous => previous === 'light' ? 'dark' : 'light');
    }

    function toggleActiveTheme() {
        if (isAdmin) {
            setAdminTheme(previous => previous === 'light' ? 'dark' : 'light');
        } else {
            toggleCustomerTheme();
        }
    }

    function getCustomer(booking) {
        if (booking.bookingSource === 'Walk-in') {
            return { name: booking.guestName, phone: booking.guestPhone, email: '' };
        }
        return users.find(account => account.id === booking.userId) || {
            name: 'Demo customer', email: '', phone: '',
        };
    }

    function checkout(input) {
        const currentStation = stations.find(station => station.id === input.station?.id);
        const fields = { ...input, station: currentStation };
        const booking = isAdmin
            ? createWalkInBooking(fields, bookings, user)
            : createHold({ ...fields, userId: user.id }, bookings);
        if (!booking) {
            setToast('Booking rejected. Check customer details and slot availability.');
            return;
        }
        setBookings(previous => [booking, ...previous]);
        const destination = isAdmin ? '/admin/bookings' : '/bookings';
        if (booking.paymentMethod === 'Cash') {
            navigate(destination);
            setToast('Demo cash booking recorded. Invoice available in Payments.');
            return;
        }

        function finishPayment(succeeded) {
            const settled = settleHold(booking, succeeded);
            setBookings(previous => previous.map(item =>
                item.id === booking.id ? settleHold(item, succeeded) : item
            ));
            closeModal();
            navigate(destination);
            setToast(settled.status === 'Expired' ? 'Booking expired.' : succeeded ? 'Demo booking confirmed.' : 'Payment cancelled.');
        }

        setModal({
            title: 'bKash · Sandbox',
            onClose: () => finishPayment(false),
            body: (
                <>
                    <p className="panel">{booking.name} · {booking.date} · {booking.time}<br /><b>{formatMoney(booking.amount)}</b></p>
                    <button className="primary full bkash" onClick={() => finishPayment(true)}>Simulate successful payment</button>
                    <button className="outline full" onClick={() => finishPayment(false)}>Cancel payment</button>
                    <p className="muted spaced">Demo only. No real money. Slot held for up to 10 minutes.</p>
                </>
            ),
        });
    }

    async function saveInvoice(booking) {
        if (!canAccessInvoice(user, booking)) return;
        try {
            await downloadInvoice(booking, getCustomer(booking));
        } catch {
            setToast('Invoice download failed. Please try again.');
        }
    }

    function showInvoice(booking) {
        if (!canAccessInvoice(user, booking)) return;
        setModal({
            title: 'Invoice preview',
            body: <InvoicePreview booking={booking} customer={getCustomer(booking)} onDownload={() => saveInvoice(booking)} />,
        });
    }

    function confirmCancellation(booking) {
        if (!isAdmin || !getCancellationQuote(booking)) return;

        function showQuote(reason = 'customer') {
            const quote = getCancellationQuote(booking, Date.now(), reason);
            if (!quote) {
                closeModal();
                setToast('Booking can no longer be cancelled.');
                return;
            }

            function confirm() {
                const cancellationTime = Date.now();
                const currentQuote = getCancellationQuote(booking, cancellationTime, reason);
                if (!currentQuote || currentQuote.refundAmount !== quote.refundAmount) {
                    showQuote(reason);
                    return;
                }
                setBookings(previous => previous.map(item => item.id === booking.id
                    ? cancelBooking(item, isAdmin, cancellationTime, reason, user.id) : item));
                closeModal();
                setToast('Demo cancellation recorded. See Payments for refund details.');
            }

            setModal({
                title: 'Cancel booking?',
                body: (
                    <>
                        <p>{booking.name} · {booking.date} · {booking.time}</p>
                        <label htmlFor="cancellation-reason">Cancellation reason</label>
                        <select id="cancellation-reason" value={reason} onChange={event => showQuote(event.target.value)}>
                            <option value="customer">Customer request</option>
                            <option value="cafe">Café or console issue</option>
                        </select>
                        <div className="panel">
                            <p>Original payment: {formatMoney(booking.amount)}</p>
                            <p>Cancellation fee: {formatMoney(quote.cancellationFee)}</p>
                            <p>Refund amount: {formatMoney(quote.refundAmount)}</p>
                            <p>Net payment: {formatMoney(quote.retainedAmount)}</p>
                        </div>
                        <p className="muted spaced">{quote.refundAmount === 0
                            ? 'No refund applies within 30 minutes of the scheduled start.'
                            : booking.paymentMethod === 'Cash'
                                ? 'Demo: confirm cash has been returned.'
                                : 'Demo: simulate a successful bKash refund.'}</p>
                        <button className="danger full" onClick={confirm}>
                            {quote.refundAmount === 0 ? 'Confirm cancellation' : booking.paymentMethod === 'Cash'
                                ? 'Confirm cash returned and cancel (demo)' : 'Simulate refund and cancel'}
                        </button>
                        <button className="outline full" onClick={closeModal}>Go back</button>
                    </>
                ),
            });
        }

        showQuote();
    }

    function finishSession(booking) {
        setBookings(previous => previous.map(item => item.id === booking.id ? endBooking(item, isAdmin) : item));
    }

    function editStation(station) {
        if (!isAdmin) return;

        function save(fields) {
            const data = validateStation(fields);
            if (!data) {
                setToast('Enter a valid station name, type and status.');
                return;
            }
            const duplicate = stations.some(item => item.id !== station?.id && item.name.toLowerCase() === data.name.toLowerCase());
            if (duplicate) {
                setToast('Station name already exists.');
                return;
            }
            setStations(previous => station
                ? previous.map(item => item.id === station.id ? { ...item, ...data } : item)
                : [...previous, { id: Date.now(), color: '#b3a7ff', ...data }]
            );
            closeModal();
            setToast('Console saved.');
        }

        const defaultName = `Station ${String(stations.length + 1).padStart(2, '0')}`;
        setModal({
            title: station ? 'Edit console' : 'Add gaming station',
            body: <StationEditor station={station} defaultName={defaultName} onSave={save} />,
        });
    }

    function stationMenu(station) {
        if (!isAdmin) return;

        function changeStatus(status) {
            if (status === 'Under Maintenance') {
                editStation({ ...station, status });
                return;
            }
            setStations(previous => previous.map(item => item.id === station.id ? { ...item, status, reason: '' } : item));
            closeModal();
        }

        function requestDeletion() {
            if (bookings.some(booking => booking.station === station.id)) {
                setToast('Station has booking history; mark unavailable instead.');
                return;
            }
            function remove() {
                setStations(previous => previous.filter(item => item.id !== station.id));
                closeModal();
            }
            setModal({ title: 'Delete console?', body: <button className="danger" onClick={remove}>Confirm deletion</button> });
        }

        setModal({
            title: station.name,
            body: (
                <div className="menu">
                    <button onClick={() => editStation(station)}>✎ Edit console</button>
                    {stationStatuses.map(status => <button key={status} onClick={() => changeStatus(status)}>{status}</button>)}
                    <button className="danger" onClick={requestDeletion}>Delete console</button>
                </div>
            ),
        });
    }

    function editProfile() {
        function save(fields) {
            const validated = validateProfile(fields);
            if (!validated) {
                setToast('Invalid profile details.');
                return;
            }
            setUsers(previous => previous.map(account => account.id === userId ? { ...account, ...validated } : account));
            closeModal();
            setToast('Profile updated.');
        }
        setModal({ title: 'Edit profile', body: <ProfileEditor user={user} onSave={save} /> });
    }

    if (!user) {
        return <Auth users={users} onLogin={login} onRegister={register} theme={theme} toggle={toggleCustomerTheme} />;
    }

    const overlay = (
        <>
            {modal && <Modal title={modal.title} close={modal.onClose || closeModal}>{modal.body}</Modal>}
            {toast && <div className="toast" role="status">{toast}</div>}
        </>
    );

    return (
        <PortalLayout isAdmin={isAdmin} theme={isAdmin ? adminTheme : theme} toggleTheme={toggleActiveTheme} logout={logout} overlay={overlay}>
            <Routes>
                {isAdmin ? (
                    <>
                        <Route path="/admin" element={<Dashboard bookings={bookings} stations={stations} users={users} customer={getCustomer} />} />
                        <Route path="/admin/live-stations" element={<LiveStations stations={stations} bookings={bookings} now={now} customer={getCustomer} />} />
                        <Route path="/admin/walk-in" element={<WalkInBooking stations={stations} bookings={bookings} now={now} onCheckout={checkout} />} />
                        <Route path="/admin/consoles" element={<Consoles stations={stations} add={() => editStation()} menu={stationMenu} />} />
                        <Route path="/admin/bookings" element={<Bookings bookings={bookings} admin customer={getCustomer} now={now} cancel={confirmCancellation} end={finishSession} />} />
                        <Route path="/admin/customers" element={<Customers users={users} bookings={bookings} />} />
                        <Route path="/admin/payments" element={<Payments bookings={bookings} admin customer={getCustomer} view={showInvoice} pdf={saveInvoice} />} />
                    </>
                ) : (
                    <>
                        <Route path="/lobby" element={<Lobby stations={stations} />} />
                        <Route path="/book/:id" element={<Reservation stations={stations} bookings={bookings} now={now} onCheckout={checkout} />} />
                        <Route path="/bookings" element={<Bookings bookings={ownBookings} now={now} />} />
                        <Route path="/payments" element={<Payments bookings={ownBookings} view={showInvoice} pdf={saveInvoice} />} />
                        <Route path="/profile" element={<Profile user={user} bookings={ownBookings} edit={editProfile} />} />
                    </>
                )}
                <Route path="*" element={<Navigate to={isAdmin ? '/admin' : '/lobby'} replace />} />
            </Routes>
        </PortalLayout>
    );
}
