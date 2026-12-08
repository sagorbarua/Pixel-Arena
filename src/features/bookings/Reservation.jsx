import React, { useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { hourlyRates, formatMoney, getBangladeshDate } from '../../data.js';
import { PageHeading } from '../../components/UI.jsx';
import { isSlotBlocked } from '../../domain/booking.js';
import TimeSlotPicker from './TimeSlotPicker.jsx';

const durations = [1, 2, 3, 4, 5];
export default function Reservation({ stations, bookings, now, onCheckout }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const station = stations.find(item => item.id === Number(id));
    const [date, setDate] = useState(getBangladeshDate());
    const [hours, setHours] = useState(1);
    const [players, setPlayers] = useState(2);
    const [time, setTime] = useState('');
    const totalPrice = hourlyRates[players - 1] * hours;

    function blocked(hour) {
        return isSlotBlocked({ station: Number(id), date, hours, hour }, bookings, now);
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
        onCheckout({ station, date, time, hours, players });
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
                <TimeSlotPicker station={station} date={date} hours={hours} bookings={bookings} time={time} now={now} onSelect={setTime} />
                <div className="row total">
                    <div><small>TOTAL BOOKING PRICE</small><h1>{formatMoney(totalPrice)}</h1></div>
                    <button className="primary" disabled={!time || blocked(parseInt(time))} onClick={checkout}>Pay with bKash →</button>
                </div>
            </div>
        </>
    );
}
