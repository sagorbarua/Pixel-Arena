
import React, { useState } from 'react';

import { formatMoney, getBangladeshDate, hourlyRates } from '../../data.js';
import { PageHeading } from '../../components/UI.jsx';
import { isSlotBlocked } from '../../domain/booking.js';
import { validateGuest } from '../../domain/validation.js';

import TimeSlotPicker from '../bookings/TimeSlotPicker.jsx';


// WalkInBooking component handles booking a gaming station for walk-in customers.
export default function WalkInBooking({ stations, bookings, now, onCheckout }) {

    // State variables for storing booking and customer information.
    const [stationId, setStationId] = useState('');
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');

    // State variables for booking date, duration, players, and selected time.
    const [date, setDate] = useState(getBangladeshDate());
    const [hours, setHours] = useState(1);
    const [players, setPlayers] = useState(2);
    const [time, setTime] = useState('');

    // State variables for payment method and cash confirmation.
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [cashReceived, setCashReceived] = useState(false);


    // Finds the selected gaming station using its ID.
    const station = stations.find(item => item.id === Number(stationId));

    // Checks whether the selected station and time slot are available.
    const validSlot = station?.status === 'Available' && time &&
        !isSlotBlocked(
            { station: station.id, date, hours, hour: parseInt(time) },
            bookings,
            now
        );

    // Validates customer information.
    const validGuest = validateGuest({ guestName, guestPhone });

    // Allows submission only when customer, slot, and payment conditions are valid.
    const canSubmit = validGuest && validSlot &&
        (paymentMethod !== 'Cash' || cashReceived);


    // Resets the selected time slot and cash confirmation.
    function resetSlot() {
        setTime('');
        setCashReceived(false);
    }


    // Handles booking form submission.
    function submit(event) {
        event.preventDefault();

        // Stops submission if the booking information is invalid.
        if (!canSubmit) return;

        // Sends the booking information to the checkout process.
        onCheckout({
            station,
            date,
            hours,
            players,
            time,
            guestName,
            guestPhone,
            paymentMethod,
            cashReceived
        });

        // Resets cash confirmation after checkout.
        setCashReceived(false);
    }


    return (
        <>
            {/* Page title and description */}
            <PageHeading
                title="Walk-in booking"
                sub="Book a gaming station for a visiting customer."
            />

            {/* Main walk-in booking form */}
            <form className="panel booking-form" onSubmit={submit}>

                {/* Customer information fields */}
                <div className="fields">

                    <label>
                        Customer name
                        <input
                            required
                            maxLength={60}
                            value={guestName}
                            onChange={event => {
                                setGuestName(event.target.value);
                                setCashReceived(false);
                            }}
                        />
                    </label>

                    <label>
                        Phone (optional)
                        <input
                            type="tel"
                            maxLength={14}
                            value={guestPhone}
                            onChange={event => {
                                setGuestPhone(event.target.value);
                                setCashReceived(false);
                            }}
                        />
                    </label>

                </div>


                {/* Gaming station selection */}
                <label>
                    Gaming station
                    <select
                        required
                        value={stationId}
                        onChange={event => {
                            setStationId(event.target.value);
                            resetSlot();
                        }}
                    >
                        <option value="">Choose a station</option>

                        {stations.map(item => (
                            <option
                                key={item.id}
                                value={item.id}
                                disabled={item.status !== 'Available'}
                            >
                                {item.name} · {item.type} ({item.status})
                            </option>
                        ))}

                    </select>
                </label>


                {/* Booking date and duration selection */}
                <div className="fields spaced">

                    <label>
                        Date
                        <input
                            required
                            type="date"
                            min={getBangladeshDate()}
                            value={date}
                            onChange={event => {
                                setDate(event.target.value);
                                resetSlot();
                            }}
                        />
                    </label>

                    <label>
                        Duration
                        <select
                            value={hours}
                            onChange={event => {
                                setHours(Number(event.target.value));
                                resetSlot();
                            }}
                        >
                            {[1, 2, 3, 4, 5].map(duration => (
                                <option key={duration} value={duration}>
                                    {duration} hour(s)
                                </option>
                            ))}
                        </select>
                    </label>

                </div>


                {/* Number of players selection */}
                <label>Number of players</label>

                <div className="squad">

                    {hourlyRates.map((rate, index) => (
                        <button
                            type="button"
                            key={rate}
                            className={players === index + 1 ? 'selected' : ''}
                            onClick={() => {
                                setPlayers(index + 1);
                                setCashReceived(false);
                            }}
                        >
                            {index + 1}P
                            <br />
                            <small>{formatMoney(rate)}/h</small>
                        </button>
                    ))}

                </div>


                {/* TimeSlotPicker displays available booking time slots */}
                <TimeSlotPicker
                    station={station}
                    date={date}
                    hours={hours}
                    bookings={bookings}
                    time={time}
                    now={now}
                    onSelect={value => {
                        setTime(value);
                        setCashReceived(false);
                    }}
                />


                {/* Payment method selection */}
                <label>
                    Payment method
                    <select
                        value={paymentMethod}
                        onChange={event => {
                            setPaymentMethod(event.target.value);
                            setCashReceived(false);
                        }}
                    >
                        <option value="Cash">Cash at counter</option>
                        <option value="bKash">bKash (demo checkout)</option>
                    </select>
                </label>


                {/* Cash confirmation checkbox (only shown for cash payments) */}
                {paymentMethod === 'Cash' && (
                    <label className="cash-confirm spaced">
                        <input
                            type="checkbox"
                            checked={cashReceived}
                            onChange={event => setCashReceived(event.target.checked)}
                        />

                        I confirm the full cash amount has been received (demo).
                    </label>
                )}


                {/* Displays the total payable amount and checkout button */}
                <div className="row total">

                    <div>
                        <small>TOTAL PAYABLE</small>
                        <h1>
                            {formatMoney(hourlyRates[players - 1] * hours)}
                        </h1>
                    </div>

                    <button
                        className="primary"
                        disabled={!canSubmit}
                        type="submit"
                    >
                        {paymentMethod === 'Cash'
                            ? 'Confirm cash booking'
                            : 'Proceed to bKash'}
                    </button>

                </div>


                {/* Displays a notice that this is a demo payment system */}
                <p className="muted spaced">
                    Demo only. No real money is collected or verified.
                </p>

            </form>
        </>
    );
}
