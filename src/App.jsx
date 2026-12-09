
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import Auth from './Auth.jsx';

import {
    formatMoney,
    seedUser,
    seedAdmin,
    seedStations,
    seedBookings
} from './data.js';

import Modal from './components/Modal.jsx';
import PortalLayout from './components/PortalLayout.jsx';

import { useTheme } from './hooks/useTheme.js';

import {
    advanceBooking,
    cancelBooking,
    getCancellationQuote,
    endBooking,
    canAccessInvoice,
    createHold,
    createWalkInBooking,
    settleHold
} from './domain/booking.js';

import {
    validateStation,
    validateProfile,
    stationStatuses
} from './domain/validation.js';

import { downloadInvoice } from './services/demoInvoice.js';

// Customer and booking feature components.
import Lobby from './features/lobby/Lobby.jsx';
import Reservation from './features/bookings/Reservation.jsx';
import Bookings from './features/bookings/Bookings.jsx';

// Payment and invoice components.
import Payments from './features/payments/Payments.jsx';
import InvoicePreview from './features/payments/InvoicePreview.jsx';

// Customer profile components.
import Profile from './features/profile/Profile.jsx';
import ProfileEditor from './features/profile/ProfileEditor.jsx';

// Admin panel components.
import Consoles from './features/admin/Consoles.jsx';
import StationEditor from './features/admin/StationEditor.jsx';
import Customers from './features/admin/Customers.jsx';
import Dashboard from './features/admin/Dashboard.jsx';
import WalkInBooking from './features/admin/WalkInBooking.jsx';
import LiveStations from './features/admin/LiveStations.jsx';


// The application owns temporary demo state.
// Real permissions must come from the API.
export default function App() {

    // Navigation hook for moving between application pages.
    const navigate = useNavigate();


    // Main application state.
    const [users, setUsers] = useState([seedUser, seedAdmin]);
    const [userId, setUserId] = useState(null);

    const [stations, setStations] = useState(seedStations);
    const [bookings, setBookings] = useState(seedBookings);


    // Theme settings for customer and admin panels.
    const [theme, setTheme] = useTheme('pa-theme-v2', 'dark');
    const [adminTheme, setAdminTheme] = useTheme('pa-admin-theme-v2', 'light');


    // State for modal windows and notification messages.
    const [modal, setModal] = useState(null);
    const [toast, setToast] = useState('');


    // Stores the current time for booking and availability checks.
    const [now, setNow] = useState(Date.now());


    // Finds the currently logged-in user.
    const user = users.find(account => account.id === userId);

    // Checks whether the current user has admin access.
    const isAdmin = user?.role === 'admin';

    // Gets only the bookings belonging to the current customer.
    const ownBookings = bookings.filter(booking => booking.userId === userId);


    // Updates the current time every second.
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);

        // Clears the timer when the component is unmounted.
        return () => clearInterval(timer);
    }, []);


    // Automatically updates booking statuses when their time changes.
    useEffect(() => {
        if (bookings.some(booking => advanceBooking(booking, now) !== booking)) {
            setBookings(previous =>
                previous.map(booking => advanceBooking(booking, now))
            );
        }
    }, [now, bookings]);


    // Automatically hides toast notifications after 4 seconds.
    useEffect(() => {
        if (!toast) return;

        const timer = setTimeout(() => setToast(''), 4000);

        // Clears the notification timer when necessary.
        return () => clearTimeout(timer);
    }, [toast]);


    // Handles user login and redirects according to their role.
    function login(account) {
        setUserId(account.id);

        navigate(account.role === 'admin' ? '/admin' : '/lobby');
    }


    // Handles logout and returns the user to the login page.
    function logout() {
        setUserId(null);
        setModal(null);

        navigate('/login');
    }


    // Registers a new user and automatically logs them in.
    function register(account) {
        setUsers(previous => [...previous, account]);

        login(account);
    }


    // Closes the currently open modal window.
    function closeModal() {
        setModal(null);
    }


    // Switches the customer theme between light and dark modes.
    function toggleCustomerTheme() {
        setTheme(previous => previous === 'light' ? 'dark' : 'light');
    }


    // Changes the active theme according to the user's role.
    function toggleActiveTheme() {
        if (isAdmin) {
            setAdminTheme(previous => previous === 'light' ? 'dark' : 'light');
        } else {
            toggleCustomerTheme();
        }
    }


    // Gets customer information associated with a booking.
    function getCustomer(booking) {

        // Walk-in bookings use directly provided guest information.
        if (booking.bookingSource === 'Walk-in') {
            return {
                name: booking.guestName,
                phone: booking.guestPhone,
                email: ''
            };
        }

        // Registered bookings use the matching user account.
        return users.find(account => account.id === booking.userId) || {
            name: 'Demo customer',
            email: '',
            phone: '',
        };
    }


    // Handles booking checkout for both customers and admins.
    function checkout(input) {

        // Finds the latest station information.
        const currentStation = stations.find(
            station => station.id === input.station?.id
        );

        const fields = { ...input, station: currentStation };

        // Creates a walk-in booking for admins or a temporary hold for customers.
        const booking = isAdmin
            ? createWalkInBooking(fields, bookings, user)
            : createHold({ ...fields, userId: user.id }, bookings);


        // Stops checkout if booking creation fails.
        if (!booking) {
            setToast('Booking rejected. Check customer details and slot availability.');
            return;
        }

        // Adds the new booking to the booking list.
        setBookings(previous => [booking, ...previous]);

        // Determines the destination page according to the user's role.
        const destination = isAdmin ? '/admin/bookings' : '/bookings';


        // Handles cash payments directly.
        if (booking.paymentMethod === 'Cash') {
            navigate(destination);

            setToast('Demo cash booking recorded. Invoice available in Payments.');
            return;
        }


        // Handles successful or cancelled demo payments.
        function finishPayment(succeeded) {

            // Updates the booking payment status.
            const settled = settleHold(booking, succeeded);

            setBookings(previous =>
                previous.map(item =>
                    item.id === booking.id
                        ? settleHold(item, succeeded)
                        : item
                )
            );

            // Closes the payment modal and redirects the user.
            closeModal();
            navigate(destination);

            // Displays the payment result.
            setToast(
                settled.status === 'Expired'
                    ? 'Booking expired.'
                    : succeeded
                        ? 'Demo booking confirmed.'
                        : 'Payment cancelled.'
            );
        }


        // Displays the bKash sandbox payment modal.
        setModal({
            title: 'bKash · Sandbox',

            onClose: () => finishPayment(false),

            body: (
                <>
                    <p className="panel">
                        {booking.name} · {booking.date} · {booking.time}
                        <br />
                        <b>{formatMoney(booking.amount)}</b>
                    </p>

                    {/* Simulates a successful payment */}
                    <button
                        className="primary full bkash"
                        onClick={() => finishPayment(true)}
                    >
                        Simulate successful payment
                    </button>

                    {/* Cancels the demo payment */}
                    <button
                        className="outline full"
                        onClick={() => finishPayment(false)}
                    >
                        Cancel payment
                    </button>

                    <p className="muted spaced">
                        Demo only. No real money. Slot held for up to 10 minutes.
                    </p>
                </>
            ),
        });
    }


    // Downloads an invoice after checking access permissions.
    async function saveInvoice(booking) {

        // Prevents unauthorized invoice access.
        if (!canAccessInvoice(user, booking)) return;

        try {
            await downloadInvoice(booking, getCustomer(booking));
        } catch {
            setToast('Invoice download failed. Please try again.');
        }
    }


    // Displays the invoice preview modal.
    function showInvoice(booking) {

        // Checks whether the current user can access this invoice.
        if (!canAccessInvoice(user, booking)) return;

        setModal({
            title: 'Invoice preview',

            body: (
                <InvoicePreview
                    booking={booking}
                    customer={getCustomer(booking)}
                    onDownload={() => saveInvoice(booking)}
                />
            ),
        });
    }


    // Handles admin booking cancellation requests.
    function confirmCancellation(booking) {

        // Only admins can cancel bookings with a valid cancellation quote.
        if (!isAdmin || !getCancellationQuote(booking)) return;


        // Displays cancellation details and calculates refund information.
        function showQuote(reason = 'customer') {

            const quote = getCancellationQuote(booking, Date.now(), reason);

            // Stops cancellation if the booking is no longer eligible.
            if (!quote) {
                closeModal();
                setToast('Booking can no longer be cancelled.');
                return;
            }


            // Confirms cancellation after checking the latest refund amount.
            function confirm() {

                const cancellationTime = Date.now();

                const currentQuote = getCancellationQuote(
                    booking,
                    cancellationTime,
                    reason
                );

                // Refreshes the quote if the refund amount has changed.
                if (!currentQuote || currentQuote.refundAmount !== quote.refundAmount) {
                    showQuote(reason);
                    return;
                }

                // Updates the selected booking with cancellation information.
                setBookings(previous =>
                    previous.map(item =>
                        item.id === booking.id
                            ? cancelBooking(item, isAdmin, cancellationTime, reason, user.id)
                            : item
                    )
                );

                closeModal();

                setToast('Demo cancellation recorded. See Payments for refund details.');
            }


            // Displays the cancellation confirmation modal.
            setModal({
                title: 'Cancel booking?',

                body: (
                    <>
                        <p>
                            {booking.name} · {booking.date} · {booking.time}
                        </p>

                        {/* Selects the reason for cancellation */}
                        <label htmlFor="cancellation-reason">
                            Cancellation reason
                        </label>

                        <select
                            id="cancellation-reason"
                            value={reason}
                            onChange={event => showQuote(event.target.value)}
                        >
                            <option value="customer">Customer request</option>
                            <option value="cafe">Café or console issue</option>
                        </select>


                        {/* Displays payment and refund calculations */}
                        <div className="panel">
                            <p>Original payment: {formatMoney(booking.amount)}</p>
                            <p>Cancellation fee: {formatMoney(quote.cancellationFee)}</p>
                            <p>Refund amount: {formatMoney(quote.refundAmount)}</p>
                            <p>Net payment: {formatMoney(quote.retainedAmount)}</p>
                        </div>


                        {/* Explains the applicable refund condition */}
                        <p className="muted spaced">
                            {quote.refundAmount === 0
                                ? 'No refund applies within 30 minutes of the scheduled start.'
                                : booking.paymentMethod === 'Cash'
                                    ? 'Demo: confirm cash has been returned.'
                                    : 'Demo: simulate a successful bKash refund.'}
                        </p>


                        {/* Confirms cancellation or refund */}
                        <button
                            className="danger full"
                            onClick={confirm}
                        >
                            {quote.refundAmount === 0
                                ? 'Confirm cancellation'
                                : booking.paymentMethod === 'Cash'
                                    ? 'Confirm cash returned and cancel (demo)'
                                    : 'Simulate refund and cancel'}
                        </button>

                        {/* Closes the cancellation modal */}
                        <button
                            className="outline full"
                            onClick={closeModal}
                        >
                            Go back
                        </button>
                    </>
                ),
            });
        }

        // Opens the initial cancellation quote.
        showQuote();
    }


    // Ends an active booking session.
    function finishSession(booking) {
        setBookings(previous =>
            previous.map(item =>
                item.id === booking.id
                    ? endBooking(item, isAdmin)
                    : item
            )
        );
    }


    // Opens the station editor for adding or editing gaming stations.
    function editStation(station) {

        // Only admins can manage gaming stations.
        if (!isAdmin) return;


        // Validates and saves station information.
        function save(fields) {

            const data = validateStation(fields);

            // Checks whether the station details are valid.
            if (!data) {
                setToast('Enter a valid station name, type and status.');
                return;
            }

            // Prevents duplicate station names.
            const duplicate = stations.some(
                item =>
                    item.id !== station?.id &&
                    item.name.toLowerCase() === data.name.toLowerCase()
            );

            if (duplicate) {
                setToast('Station name already exists.');
                return;
            }


            // Updates an existing station or adds a new station.
            setStations(previous =>
                station
                    ? previous.map(item =>
                        item.id === station.id
                            ? { ...item, ...data }
                            : item
                    )
                    : [...previous, { id: Date.now(), color: '#b3a7ff', ...data }]
            );

            closeModal();
            setToast('Console saved.');
        }


        // Generates a default name for a new station.
        const defaultName = `Station ${String(stations.length + 1).padStart(2, '0')}`;


        // Displays the station editor modal.
        setModal({
            title: station ? 'Edit console' : 'Add gaming station',

            body: (
                <StationEditor
                    station={station}
                    defaultName={defaultName}
                    onSave={save}
                />
            ),
        });
    }


    // Displays the admin menu for managing a gaming station.
    function stationMenu(station) {

        // Only admins can access station management options.
        if (!isAdmin) return;


        // Changes the status of the selected station.
        function changeStatus(status) {

            // Opens the editor when maintenance details are needed.
            if (status === 'Under Maintenance') {
                editStation({ ...station, status });
                return;
            }

            // Updates station status and clears its maintenance reason.
            setStations(previous =>
                previous.map(item =>
                    item.id === station.id
                        ? { ...item, status, reason: '' }
                        : item
                )
            );

            closeModal();
        }


        // Handles station deletion requests.
        function requestDeletion() {

            // Prevents deletion when the station has booking history.
            if (bookings.some(booking => booking.station === station.id)) {
                setToast('Station has booking history; mark unavailable instead.');
                return;
            }


            // Removes the selected station after confirmation.
            function remove() {
                setStations(previous =>
                    previous.filter(item => item.id !== station.id)
                );

                closeModal();
            }

            // Displays the station deletion confirmation.
            setModal({
                title: 'Delete console?',

                body: (
                    <button className="danger" onClick={remove}>
                        Confirm deletion
                    </button>
                ),
            });
        }


        // Displays station management options.
        setModal({
            title: station.name,

            body: (
                <div className="menu">

                    {/* Opens the station editor */}
                    <button onClick={() => editStation(station)}>
                        ✎ Edit console
                    </button>

                    {/* Displays available station statuses */}
                    {stationStatuses.map(status => (
                        <button
                            key={status}
                            onClick={() => changeStatus(status)}
                        >
                            {status}
                        </button>
                    ))}

                    {/* Opens the station deletion process */}
                    <button
                        className="danger"
                        onClick={requestDeletion}
                    >
                        Delete console
                    </button>

                </div>
            ),
        });
    }


    // Opens the profile editor for the current user.
    function editProfile() {

        // Validates and saves updated profile information.
        function save(fields) {

            const validated = validateProfile(fields);

            // Displays an error if profile information is invalid.
            if (!validated) {
                setToast('Invalid profile details.');
                return;
            }

            // Updates the current user's information.
            setUsers(previous =>
                previous.map(account =>
                    account.id === userId
                        ? { ...account, ...validated }
                        : account
                )
            );

            closeModal();
            setToast('Profile updated.');
        }


        // Displays the profile editor modal.
        setModal({
            title: 'Edit profile',

            body: (
                <ProfileEditor
                    user={user}
                    onSave={save}
                />
            ),
        });
    }


    // Displays the authentication page when no user is logged in.
    if (!user) {
        return (
            <Auth
                users={users}
                onLogin={login}
                onRegister={register}
                theme={theme}
                toggle={toggleCustomerTheme}
            />
        );
    }


    // Modal and toast notification overlay.
    const overlay = (
        <>
            {/* Displays the active modal window */}
            {modal && (
                <Modal
                    title={modal.title}
                    close={modal.onClose || closeModal}
                >
                    {modal.body}
                </Modal>
            )}

            {/* Displays notification messages */}
            {toast && (
                <div className="toast" role="status">
                    {toast}
                </div>
            )}
        </>
    );


    // Main application layout and page routing.
    return (
        <PortalLayout
            isAdmin={isAdmin}
            theme={isAdmin ? adminTheme : theme}
            toggleTheme={toggleActiveTheme}
            logout={logout}
            overlay={overlay}
        >

            {/* Defines the application routes according to user role */}
            <Routes>

                {/* Admin panel routes */}
                {isAdmin ? (
                    <>
                        <Route
                            path="/admin"
                            element={
                                <Dashboard
                                    bookings={bookings}
                                    stations={stations}
                                    users={users}
                                    customer={getCustomer}
                                />
                            }
                        />

                        <Route
                            path="/admin/live-stations"
                            element={
                                <LiveStations
                                    stations={stations}
                                    bookings={bookings}
                                    now={now}
                                    customer={getCustomer}
                                />
                            }
                        />

                        <Route
                            path="/admin/walk-in"
                            element={
                                <WalkInBooking
                                    stations={stations}
                                    bookings={bookings}
                                    now={now}
                                    onCheckout={checkout}
                                />
                            }
                        />

                        <Route
                            path="/admin/consoles"
                            element={
                                <Consoles
                                    stations={stations}
                                    add={() => editStation()}
                                    menu={stationMenu}
                                />
                            }
                        />

                        <Route
                            path="/admin/bookings"
                            element={
                                <Bookings
                                    bookings={bookings}
                                    admin
                                    customer={getCustomer}
                                    now={now}
                                    cancel={confirmCancellation}
                                    end={finishSession}
                                />
                            }
                        />

                        <Route
                            path="/admin/customers"
                            element={
                                <Customers
                                    users={users}
                                    bookings={bookings}
                                />
                            }
                        />

                        <Route
                            path="/admin/payments"
                            element={
                                <Payments
                                    bookings={bookings}
                                    admin
                                    customer={getCustomer}
                                    view={showInvoice}
                                    pdf={saveInvoice}
                                />
                            }
                        />
                    </>
                ) : (

                    /* Customer panel routes */
                    <>
                        <Route
                            path="/lobby"
                            element={<Lobby stations={stations} />}
                        />

                        <Route
                            path="/book/:id"
                            element={
                                <Reservation
                                    stations={stations}
                                    bookings={bookings}
                                    now={now}
                                    onCheckout={checkout}
                                />
                            }
                        />

                        <Route
                            path="/bookings"
                            element={<Bookings bookings={ownBookings} now={now} />}
                        />

                        <Route
                            path="/payments"
                            element={
                                <Payments
                                    bookings={ownBookings}
                                    view={showInvoice}
                                    pdf={saveInvoice}
                                />
                            }
                        />

                        <Route
                            path="/profile"
                            element={
                                <Profile
                                    user={user}
                                    bookings={ownBookings}
                                    edit={editProfile}
                                />
                            }
                        />
                    </>
                )}

                {/* Redirects unknown routes to the appropriate home page */}
                <Route
                    path="*"
                    element={
                        <Navigate
                            to={isAdmin ? '/admin' : '/lobby'}
                            replace
                        />
                    }
                />

            </Routes>

        </PortalLayout>
    );
}
