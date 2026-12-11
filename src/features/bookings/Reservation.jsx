import React, { useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { hourlyRates, formatMoney, getBangladeshDate } from '../../data.js';
import { PageHeading } from '../../components/UI.jsx';
import { isSlotBlocked } from '../../domain/booking.js';
import TimeSlotPicker from './TimeSlotPicker.jsx';


// Available booking durations in hours
const durations = [1, 2, 3, 4, 5];


// Reservation component for booking gaming stations
export default function Reservation({ stations, bookings, now, onCheckout }) {

    // Get the station ID from the URL
    const { id } = useParams();

    // Navigation between pages
    const navigate = useNavigate();

    // Find the selected gaming station
    const station = stations.find(item => item.id === Number(id));


    // State variables for reservation information
    const [date, setDate] = useState(getBangladeshDate());
    const [hours, setHours] = useState(1);
    const [players, setPlayers] = useState(2);
    const [time, setTime] = useState('');


    // Calculate the total booking price based on players and duration
    const totalPrice = hourlyRates[players - 1] * hours;


    // Check whether the selected time slot is unavailable
    function blocked(hour) {

        return isSlotBlocked(
            { station: Number(id), date, hours, hour },
            bookings,
            now
        );
    }


    // Update the booking date and reset the selected time
    function changeDate(event) {

        setDate(event.target.value);
        setTime('');
    }


    // Update the booking duration and reset the selected time
    function changeDuration(event) {

        setHours(Number(event.target.value));
        setTime('');
    }


    // Validate the selected time before proceeding to checkout
    function checkout() {

        if (!time || blocked(parseInt(time))) {
            return;
        }

        onCheckout({ station, date, time, hours, players });
    }


    // Redirect to the lobby if the station is unavailable or does not exist
    if (!station || station.status !== 'Available') {

        return <Navigate to="/lobby" />;
    }


    return (
        <>
            {/* Back to lobby navigation button */}
            <button
                className="outline"
                onClick={() => navigate('/lobby')}
            >
                ← Back to lobby
            </button>


            {/* Display the selected gaming station information */}
            <div className="section">

                <PageHeading
                    title={station.name}
                    sub={station.type}
                />

            </div>


            {/* Main reservation form */}
            <div className="panel booking-form">

                {/* Booking date and duration selection */}
                <div className="fields">

                    {/* Select reservation date */}
                    <label>
                        Date
                        <input
                            type="date"
                            min={getBangladeshDate()}
                            value={date}
                            onChange={changeDate}
                        />
                    </label>


                    {/* Select reservation duration */}
                    <label>
                        Duration

                        <select
                            value={hours}
                            onChange={changeDuration}
                        >

                            {/* Generate available duration options */}
                            {durations.map(duration => (

                                <option
                                    key={duration}
                                    value={duration}
                                >
                                    {duration} hour(s)
                                </option>

                            ))}

                        </select>
                    </label>

                </div>


                {/* Player selection section */}
                <label>Choose your squad</label>

                <div className="squad">

                    {/* Display player options and their hourly rates */}
                    {hourlyRates.map((rate, index) => (

                        <button
                            key={rate}
                            className={players === index + 1 ? 'selected' : ''}
                            onClick={() => setPlayers(index + 1)}
                        >
                            ♟<br />{index + 1}P<br />
                            <small>{formatMoney(rate)}/h</small>
                        </button>

                    ))}

                </div>


                {/* Time slot selection component */}
                <TimeSlotPicker
                    station={station}
                    date={date}
                    hours={hours}
                    bookings={bookings}
                    time={time}
                    now={now}
                    onSelect={setTime}
                />


                {/* Total booking price and payment section */}
                <div className="row total">

                    {/* Display the calculated booking price */}
                    <div>

                        <small>TOTAL BOOKING PRICE</small>

                        <h1>{formatMoney(totalPrice)}</h1>

                    </div>


                    {/* Payment button disabled for invalid or blocked time slots */}
                    <button
                        className="primary"
                        disabled={!time || blocked(parseInt(time))}
                        onClick={checkout}
                    >
                        Pay with bKash →
                    </button>

                </div>

            </div>
        </>
    );
}