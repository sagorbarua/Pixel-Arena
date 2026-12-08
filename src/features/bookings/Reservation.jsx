import React, { useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { hourlyRates, formatMoney, getBangladeshDate } from '../../data.js';
import { PageHeading } from '../../components/UI.jsx';
import { formatHour, isSlotBlocked, createHold, settleHold, OPENING_HOUR, CLOSING_HOUR } from '../../domain/booking.js';

const durations = [1, 2, 3, 4, 5];
const startingHours = Array.from(
    { length: CLOSING_HOUR - OPENING_HOUR },
    (_, index) => OPENING_HOUR + index
);

export default function Reservation({ stations, bookings, user, setBookings, setModal, close, notify }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const station = stations.find(item => item.id === Number(id));
    const [date, setDate] = useState(getBangladeshDate(1));
    const [hours, setHours] = useState(1);
    const [players, setPlayers] = useState(2);
    const [time, setTime] = useState('');
    const totalPrice = hourlyRates[players - 1] * hours;

    function blocked(hour) {
        return isSlotBlocked({ station: Number(id), date, hours, hour }, bookings);
    }

    function changeDate(event) {
        setDate(event.target.value);
        setTime('');
    }

    function changeDuration(event) {
        setHours(Number(event.target.value));
        setTime('');
    }

    function checkout() {
        if (!time || blocked(parseInt(time))) {
            return;
        }
        const hold = createHold({ station, date, time, hours, players, userId: user.id }, bookings);
        if (!hold) {
            notify('Slot unavailable.');
            return;
        }
        setBookings(previous => [hold, ...previous]);

        function finishPayment(succeeded) {
            setBookings(previous => previous.map(booking =>
                booking.id === hold.id ? settleHold(booking, succeeded) : booking
            ));
            close();
            navigate('/bookings');
            if (Date.now() >= hold.expires) {
                notify('Booking expired.');
            } else {
                notify(succeeded ? 'Booking confirmed!' : 'Payment cancelled.');
            }
        }

        setModal({
            title: 'bKash · Sandbox',
            body: (
                <>
                    <p className="panel">{station.name} · {date} · {time}<br /><b>{formatMoney(hold.amount)}</b></p>
                    <button className="primary full bkash" onClick={() => finishPayment(true)}>Simulate successful payment</button>
                    <button className="outline full" onClick={() => finishPayment(false)}>Cancel payment</button>
                    <p className="muted spaced">Demo only. No real money. Slot held for 10 minutes.</p>
                </>
            ),
        });
    }

    if (!station || station.status !== 'Available') {
        return <Navigate to="/lobby" />;
    }

    return (
        <>
            <button className="outline" onClick={() => navigate('/lobby')}>← Back to lobby</button>
            <div className="section">
                <PageHeading title={station.name} sub={station.type} />
            </div>
            <div className="panel booking-form">
                <div className="fields">
                    <label>Date<input type="date" min={getBangladeshDate()} value={date} onChange={changeDate} /></label>
                    <label>Duration<select value={hours} onChange={changeDuration}>
                        {durations.map(duration => <option key={duration} value={duration}>{duration} hour(s)</option>)}
                    </select></label>
                </div>
                <label>Choose your squad</label>
                <div className="squad">
                    {hourlyRates.map((rate, index) => (
                        <button key={rate} className={players === index + 1 ? 'selected' : ''} onClick={() => setPlayers(index + 1)}>
                            ♟<br />{index + 1}P<br /><small>{formatMoney(rate)}/h</small>
                        </button>
                    ))}
                </div>
                <label>Time slots · Bangladesh time</label>
                <div className="slots">
                    {startingHours.map(hour => (
                        <button key={hour} disabled={blocked(hour)} className={time === formatHour(hour) ? 'selected' : ''} onClick={() => setTime(formatHour(hour))}>
                            {formatHour(hour)}
                        </button>
                    ))}
                </div>
                <div className="row total">
                    <div><small>TOTAL BOOKING PRICE</small><h1>{formatMoney(totalPrice)}</h1></div>
                    <button className="primary" disabled={!time || blocked(parseInt(time))} onClick={checkout}>Pay with bKash →</button>
                </div>
            </div>
        </>
    );
}
