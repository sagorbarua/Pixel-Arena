import React, { useState } from 'react';
import { formatMoney, getBangladeshDate, hourlyRates } from '../../data.js';
import { PageHeading } from '../../components/UI.jsx';
import { isSlotBlocked } from '../../domain/booking.js';
import { validateGuest } from '../../domain/validation.js';
import TimeSlotPicker from '../bookings/TimeSlotPicker.jsx';

export default function WalkInBooking({ stations, bookings, now, onCheckout }) {
    const [stationId, setStationId] = useState('');
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [date, setDate] = useState(getBangladeshDate());
    const [hours, setHours] = useState(1);
    const [players, setPlayers] = useState(2);
    const [time, setTime] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [cashReceived, setCashReceived] = useState(false);

    const station = stations.find(item => item.id === Number(stationId));
    const validSlot = station?.status === 'Available' && time &&
        !isSlotBlocked({ station: station.id, date, hours, hour: parseInt(time) }, bookings, now);
    const validGuest = validateGuest({ guestName, guestPhone });
    const canSubmit = validGuest && validSlot && (paymentMethod !== 'Cash' || cashReceived);

    function resetSlot() {
        setTime('');
        setCashReceived(false);
    }

    function submit(event) {
        event.preventDefault();
        if (!canSubmit) return;
        onCheckout({ station, date, hours, players, time, guestName, guestPhone, paymentMethod, cashReceived });
        setCashReceived(false);
    }

    return (
        <>
            <PageHeading title="Walk-in booking" sub="Book a gaming station for a visiting customer." />
            <form className="panel booking-form" onSubmit={submit}>
                <div className="fields">
                    <label>Customer name
                        <input required maxLength={60} value={guestName} onChange={event => { setGuestName(event.target.value); setCashReceived(false); }} />
                    </label>
                    <label>Phone (optional)
                        <input type="tel" maxLength={14} value={guestPhone} onChange={event => { setGuestPhone(event.target.value); setCashReceived(false); }} />
                    </label>
                </div>
                <label>Gaming station
                    <select required value={stationId} onChange={event => { setStationId(event.target.value); resetSlot(); }}>
                        <option value="">Choose a station</option>
                        {stations.map(item => (
                            <option key={item.id} value={item.id} disabled={item.status !== 'Available'}>
                                {item.name} · {item.type} ({item.status})
                            </option>
                        ))}
                    </select>
                </label>
                <div className="fields spaced">
                    <label>Date
                        <input required type="date" min={getBangladeshDate()} value={date} onChange={event => { setDate(event.target.value); resetSlot(); }} />
                    </label>
                    <label>Duration
                        <select value={hours} onChange={event => { setHours(Number(event.target.value)); resetSlot(); }}>
                            {[1, 2, 3, 4, 5].map(duration => <option key={duration} value={duration}>{duration} hour(s)</option>)}
                        </select>
                    </label>
                </div>
                <label>Number of players</label>
                <div className="squad">
                    {hourlyRates.map((rate, index) => (
                        <button type="button" key={rate} className={players === index + 1 ? 'selected' : ''} onClick={() => { setPlayers(index + 1); setCashReceived(false); }}>
                            {index + 1}P<br /><small>{formatMoney(rate)}/h</small>
                        </button>
                    ))}
                </div>
                <TimeSlotPicker station={station} date={date} hours={hours} bookings={bookings} time={time} now={now} onSelect={value => { setTime(value); setCashReceived(false); }} />
                <label>Payment method
                    <select value={paymentMethod} onChange={event => { setPaymentMethod(event.target.value); setCashReceived(false); }}>
                        <option value="Cash">Cash at counter</option>
                        <option value="bKash">bKash (demo checkout)</option>
                    </select>
                </label>
                {paymentMethod === 'Cash' && (
                    <label className="cash-confirm spaced">
                        <input type="checkbox" checked={cashReceived} onChange={event => setCashReceived(event.target.checked)} />
                        I confirm the full cash amount has been received (demo).
                    </label>
                )}
                <div className="row total">
                    <div><small>TOTAL PAYABLE</small><h1>{formatMoney(hourlyRates[players - 1] * hours)}</h1></div>
                    <button className="primary" disabled={!canSubmit} type="submit">
                        {paymentMethod === 'Cash' ? 'Confirm cash booking' : 'Proceed to bKash'}
                    </button>
                </div>
                <p className="muted spaced">Demo only. No real money is collected or verified.</p>
            </form>
        </>
    );
}
