
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';


// ==================== Authentication and Demo Data ====================

import Auth from './Auth.jsx';

import {
    formatMoney,
    seedUser,
    seedAdmin,
    seedStations,
    seedBookings
} from './data.js';


// ==================== Shared Components and Hooks ====================

import Modal from './components/Modal.jsx';
import PortalLayout from './components/PortalLayout.jsx';

import { useTheme } from './hooks/useTheme.js';


// ==================== Booking Business Logic ====================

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


// ==================== Validation and Invoice Services ====================

import {
    validateStation,
    validateProfile,
    stationStatuses
} from './domain/validation.js';

import { downloadInvoice } from './services/demoInvoice.js';


// ==================== Customer Components ====================

import Lobby from './features/lobby/Lobby.jsx';
import Reservation from './features/bookings/Reservation.jsx';
import Bookings from './features/bookings/Bookings.jsx';


// Payment and invoice components
import Payments from './features/payments/Payments.jsx';
import InvoicePreview from './features/payments/InvoicePreview.jsx';


// Customer profile components
import Profile from './features/profile/Profile.jsx';
import ProfileEditor from './features/profile/ProfileEditor.jsx';


// ==================== Admin Components ====================

import Consoles from './features/admin/Consoles.jsx';
import StationEditor from './features/admin/StationEditor.jsx';
import Customers from './features/admin/Customers.jsx';
import Dashboard from './features/admin/Dashboard.jsx';
import WalkInBooking from './features/admin/WalkInBooking.jsx';
import LiveStations from './features/admin/LiveStations.jsx';


// Main application component
// The application owns temporary demo state.
// Real permissions must come from the API.

export default function App() {

    // ==================== Application State ====================

    // Navigation hook for moving between application pages
    const navigate = useNavigate();


    // Store registered users and the currently logged-in user ID
    const [users, setUsers] = useState([seedUser, seedAdmin]);
    const [userId, setUserId] = useState(null);


    // Store gaming stations and booking information
    const [stations, setStations] = useState(seedStations);
    const [bookings, setBookings] = useState(seedBookings);


    // Theme settings for customer and admin panels
    const [theme, setTheme] = useTheme('pa-theme-v2', 'dark');
    const [adminTheme, setAdminTheme] = useTheme('pa-admin-theme-v2', 'light');


    // State for modal windows and notification messages
    const [modal, setModal] = useState(null);
    const [toast, setToast] = useState('');


    // Store the current time for booking and availability checks
    const [now, setNow] = useState(Date.now());



    // ==================== User and Booking Information ====================

    // Find the currently logged-in user
    const user = users.find(account => account.id === userId);


    // Check whether the current user has the admin role
    const isAdmin = user?.role === 'admin';


    // Get only the bookings belonging to the current customer
    const ownBookings = bookings.filter(
        booking => booking.userId === userId
    );



    // ==================== Lifecycle Effects ====================

    // Update the current time every second
    useEffect(() => {

        const timer = setInterval(() => setNow(Date.now()), 1000);

        // Clear the timer when the component is unmounted
        return () => clearInterval(timer);

    }, []);


    // Automatically update booking statuses based on time
    useEffect(() => {

        if (bookings.some(booking => advanceBooking(booking, now) !== booking)) {

            setBookings(previous =>
                previous.map(booking => advanceBooking(booking, now))
            );

        }

    }, [now, bookings]);


    // Automatically hide toast notifications after 4 seconds
    useEffect(() => {

        if (!toast) return;

        const timer = setTimeout(() => setToast(''), 4000);

        // Clear the notification timer when necessary
        return () => clearTimeout(timer);

    }, [toast]);



    // ==================== Authentication Functions ====================

    // Handle user login and redirect according to the user's role
    function login(account) {

        setUserId(account.id);

        navigate(account.role === 'admin' ? '/admin' : '/lobby');

    }


    // Handle user logout and return to the login page
    function logout() {

        setUserId(null);
        setModal(null);

        navigate('/login');

    }


    // Register a new user and automatically log them in
    function register(account) {

        setUsers(previous => [...previous, account]);

        login(account);

    }



    // ==================== Modal and Theme Controls ====================

    // Close the currently open modal window
    function closeModal() {

        setModal(null);

    }


    // Switch the customer theme between light and dark modes
    function toggleCustomerTheme() {

        setTheme(previous => previous === 'light' ? 'dark' : 'light');

    }


    // Change the active theme according to the user's role
    function toggleActiveTheme() {

        if (isAdmin) {

            setAdminTheme(previous => previous === 'light' ? 'dark' : 'light');

        } else {

            toggleCustomerTheme();

        }

    }



    // ==================== Customer Information ====================

    // Get customer information associated with a booking
    function getCustomer(booking) {

        // Walk-in bookings use directly provided guest information
        if (booking.bookingSource === 'Walk-in') {

            return {
                name: booking.guestName,
                phone: booking.guestPhone,
                email: ''
            };

        }


        // Registered bookings use the matching user account
        return users.find(account => account.id === booking.userId) || {
            name: 'Demo customer',
            email: '',
            phone: '',
        };

    }



    // ==================== Booking Checkout ====================

    // Handle booking checkout for both customers and admins
    function checkout(input) {

        // Find the latest station information
        const currentStation = stations.find(
            station => station.id === input.station?.id
        );


        // Combine booking input with the current station information
        const fields = { ...input, station: currentStation };


        // Create a walk-in booking for admins
        // Create a temporary booking hold for customers
        const booking = isAdmin
            ? createWalkInBooking(fields, bookings, user)
            : createHold({ ...fields, userId: user.id }, bookings);


        // Stop checkout if booking creation fails
        if (!booking) {

            setToast('Booking rejected. Check customer details and slot availability.');

            return;

        }


        // Add the new booking to the booking list
        setBookings(previous => [booking, ...previous]);


        // Determine the destination page according to the user's role
        const destination = isAdmin ? '/admin/bookings' : '/bookings';



        // ==================== Cash Payment ====================

        // Handle cash payments directly
        if (booking.paymentMethod === 'Cash') {

            navigate(destination);

            setToast('Demo cash booking recorded. Invoice available in Payments.');

            return;

        }



        // ==================== Demo Payment Processing ====================

        // Handle successful or cancelled demo payments
        function finishPayment(succeeded) {

            // Determine the payment result
            const settled = settleHold(booking, succeeded);


            // Update the selected booking's payment status
            setBookings(previous =>
                previous.map(item =>
                    item.id === booking.id
                        ? settleHold(item, succeeded)
                        : item
                )
            );


            // Close the payment modal and redirect the user
            closeModal();

            navigate(destination);


            // Display the appropriate payment result notification
            setToast(
                settled.status === 'Expired'
                    ? 'Booking expired.'
                    : succeeded
                        ? 'Demo booking confirmed.'
                        : 'Payment cancelled.'
            );

        }



        // ==================== bKash Payment Modal ====================

        // Display the simulated bKash sandbox payment modal
        setModal({

            title: 'bKash · Sandbox',

            onClose: () => finishPayment(false),

            body: (
                <>
                    {/* Display booking details and total payment amount */}
                    <p className="panel">
                        {booking.name} · {booking.date} · {booking.time}
                        <br />
                        <b>{formatMoney(booking.amount)}</b>
                    </p>


                    {/* Simulate a successful payment */}
                    <button
                        className="primary full bkash"
                        onClick={() => finishPayment(true)}
                    >
                        Simulate successful payment
                    </button>


                    {/* Cancel the demo payment */}
                    <button
                        className="outline full"
                        onClick={() => finishPayment(false)}
                    >
                        Cancel payment
                    </button>


                    {/* Display the sandbox payment notice */}
                    <p className="muted spaced">
                        Demo only. No real money. Slot held for up to 10 minutes.
                    </p>

                </>
            ),

        });

    }



    // ==================== Invoice Management ====================

    // Download an invoice after checking access permissions
    async function saveInvoice(booking) {

        // Prevent unauthorized invoice access
        if (!canAccessInvoice(user, booking)) return;


        try {

            // Generate and download the invoice
            await downloadInvoice(booking, getCustomer(booking));

        } catch {

            // Display an error if the invoice download fails
            setToast('Invoice download failed. Please try again.');

        }

    }


    // Display the invoice preview modal
    function showInvoice(booking) {

        // Check whether the current user can access the invoice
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



    // ==================== Booking Cancellation ====================

    // Handle admin booking cancellation requests
    function confirmCancellation(booking) {

        // Only admins can cancel bookings with a valid cancellation quote
        if (!isAdmin || !getCancellationQuote(booking)) return;



        // Display cancellation details and calculate refund information
        function showQuote(reason = 'customer') {

            const quote = getCancellationQuote(
                booking,
                Date.now(),
                reason
            );


            // Stop cancellation if the booking is no longer eligible
            if (!quote) {

                closeModal();

                setToast('Booking can no longer be cancelled.');

                return;

            }



            // Confirm cancellation after checking the latest refund amount
            function confirm() {

                const cancellationTime = Date.now();


                // Calculate the current cancellation quote
                const currentQuote = getCancellationQuote(
                    booking,
                    cancellationTime,
                    reason
                );


                // Refresh the quote if the refund amount has changed
                if (!currentQuote || currentQuote.refundAmount !== quote.refundAmount) {

                    showQuote(reason);

                    return;

                }


                // Update the selected booking with cancellation information
                setBookings(previous =>
                    previous.map(item =>
                        item.id === booking.id
                            ? cancelBooking(item, isAdmin, cancellationTime, reason, user.id)
                            : item
                    )
                );


                // Close the cancellation modal
                closeModal();


                // Notify the admin about the cancellation
                setToast('Demo cancellation recorded. See Payments for refund details.');

            }



            // ==================== Cancellation Modal ====================

            setModal({

                title: 'Cancel booking?',

                body: (
                    <>
                        {/* Display booking information */}
                        <p>
                            {booking.name} · {booking.date} · {booking.time}
                        </p>


                        {/* Select the reason for cancellation */}
                        <label htmlFor="cancellation-reason">
                            Cancellation reason
                        </label>

                        <select
                            id="cancellation-reason"
                            value={reason}
                            onChange={event => showQuote(event.target.value)}
                        >
                            <option value="customer">
                                Customer request
                            </option>

                            <option value="cafe">
                                Café or console issue
                            </option>
                        </select>


                        {/* Display payment and refund calculations */}
                        <div className="panel">

                            <p>Original payment: {formatMoney(booking.amount)}</p>

                            <p>Cancellation fee: {formatMoney(quote.cancellationFee)}</p>

                            <p>Refund amount: {formatMoney(quote.refundAmount)}</p>

                            <p>Net payment: {formatMoney(quote.retainedAmount)}</p>

                        </div>


                        {/* Explain the applicable refund condition */}
                        <p className="muted spaced">
                            {quote.refundAmount === 0
                                ? 'No refund applies within 30 minutes of the scheduled start.'
                                : booking.paymentMethod === 'Cash'
                                    ? 'Demo: confirm cash has been returned.'
                                    : 'Demo: simulate a successful bKash refund.'}
                        </p>


                        {/* Confirm cancellation or refund */}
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


                        {/* Close the cancellation modal without cancelling */}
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


        // Open the initial cancellation quote
        showQuote();

    }



    // ==================== Session Management ====================

    // End an active gaming session
    function finishSession(booking) {

        // Update the selected booking using the session-ending function
        setBookings(previous =>
            previous.map(item =>
                item.id === booking.id
                    ? endBooking(item, isAdmin)
                    : item
            )
        );

    }



    // ==================== Station Management ====================

    // Open the station editor for adding or editing gaming stations
    function editStation(station) {

        // Only admins can manage gaming stations
        if (!isAdmin) return;



        // Validate and save station information
        function save(fields) {

            const data = validateStation(fields);


            // Check whether the station details are valid
            if (!data) {

                setToast('Enter a valid station name, type and status.');

                return;

            }


            // Prevent duplicate station names
            const duplicate = stations.some(
                item =>
                    item.id !== station?.id &&
                    item.name.toLowerCase() === data.name.toLowerCase()
            );


            // Display an error if the station name already exists
            if (duplicate) {

                setToast('Station name already exists.');

                return;

            }


            // Update an existing station or add a new station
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



        // Generate a default name for a new gaming station
        const defaultName = `Station ${String(stations.length + 1).padStart(2, '0')}`;


        // Display the station editor modal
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



    // ==================== Station Management Menu ====================

    // Display the admin menu for managing a gaming station
    function stationMenu(station) {

        // Only admins can access station management options
        if (!isAdmin) return;



        // ==================== Station Status Update ====================

        // Change the status of the selected station
        function changeStatus(status) {

            // Open the station editor when maintenance details are needed
            if (status === 'Under Maintenance') {

                editStation({ ...station, status });

                return;

            }


            // Update station status and clear the maintenance reason
            setStations(previous =>
                previous.map(item =>
                    item.id === station.id
                        ? { ...item, status, reason: '' }
                        : item
                )
            );


            closeModal();

        }



        // ==================== Station Deletion ====================

        // Handle station deletion requests
        function requestDeletion() {

            // Prevent deletion when the station has booking history
            if (bookings.some(booking => booking.station === station.id)) {

                setToast('Station has booking history; mark unavailable instead.');

                return;

            }


            // Remove the selected station after confirmation
            function remove() {

                setStations(previous =>
                    previous.filter(item => item.id !== station.id)
                );

                closeModal();

            }


            // Display the station deletion confirmation modal
            setModal({

                title: 'Delete console?',

                body: (
                    <button
                        className="danger"
                        onClick={remove}
                    >
                        Confirm deletion
                    </button>
                ),

            });

        }



        // ==================== Station Options Modal ====================

        // Display station management options
        setModal({

            title: station.name,

            body: (
                <div className="menu">

                    {/* Open the station editor */}
                    <button onClick={() => editStation(station)}>
                        ✎ Edit console
                    </button>


                    {/* Display available station statuses */}
                    {stationStatuses.map(status => (
                        <button
                            key={status}
                            onClick={() => changeStatus(status)}
                        >
                            {status}
                        </button>
                    ))}


                    {/* Open the station deletion process */}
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



    // ==================== Profile Management ====================

    // Open the profile editor for the current user
    function editProfile() {


        // Validate and save updated profile information
        function save(fields) {

            const validated = validateProfile(fields);


            // Display an error if profile information is invalid
            if (!validated) {

                setToast('Invalid profile details.');

                return;

            }


            // Update the current user's information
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



        // Display the profile editor modal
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



    // ==================== Authentication Screen ====================

    // Display the authentication page when no user is logged in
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



    // ==================== Modal and Notification Overlay ====================

    const overlay = (
        <>
            {/* Display the active modal window */}
            {modal && (
                <Modal
                    title={modal.title}
                    close={modal.onClose || closeModal}
                >
                    {modal.body}
                </Modal>
            )}


            {/* Display toast notification messages */}
            {toast && (
                <div
                    className="toast"
                    role="status"
                >
                    {toast}
                </div>
            )}

        </>
    );



    // ==================== Main Application Layout ====================

    return (
        <PortalLayout
            isAdmin={isAdmin}
            theme={isAdmin ? adminTheme : theme}
            toggleTheme={toggleActiveTheme}
            logout={logout}
            overlay={overlay}
        >

            {/* Define application routes according to the user's role */}
            <Routes>

                {/* ==================== Admin Panel Routes ==================== */}

                {isAdmin ? (
                    <>

                        {/* Admin Dashboard */}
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


                        {/* Live Gaming Stations */}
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


                        {/* Walk-in Booking Page */}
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


                        {/* Console Management Page */}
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


                        {/* Booking Management Page */}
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


                        {/* Customer Management Page */}
                        <Route
                            path="/admin/customers"
                            element={
                                <Customers
                                    users={users}
                                    bookings={bookings}
                                />
                            }
                        />


                        {/* Admin Payment History Page */}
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

                    /* ==================== Customer Panel Routes ==================== */

                    <>

                        {/* Customer Lobby Page */}
                        <Route
                            path="/lobby"
                            element={
                                <Lobby stations={stations} />
                            }
                        />


                        {/* Station Reservation Page */}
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


                        {/* Customer Booking History */}
                        <Route
                            path="/bookings"
                            element={
                                <Bookings
                                    bookings={ownBookings}
                                    now={now}
                                />
                            }
                        />


                        {/* Customer Payment History */}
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


                        {/* Customer Profile Page */}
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



                {/* ==================== Default Route ==================== */}

                {/* Redirect unknown routes to the appropriate home page */}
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
