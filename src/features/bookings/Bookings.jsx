import React, { useState } from 'react';
import { formatMoney, getBookingStartTime } from '../../data.js';
import { PageHeading, Filter, renderStatusTag } from '../../components/UI.jsx';
import { formatHour } from '../../domain/booking.js';
export default function Bookings({ bookings, admin = false, customer, now, cancel, end }) {
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const filteredBookings = bookings.filter(booking => (filter === 'All' || booking.status === filter) && (!admin || `${customer(booking).name} ${booking.name} ${booking.id}`.toLowerCase().includes(search.toLowerCase())));
    return <>
        <PageHeading title={admin ? 'Booking management' : 'My bookings'} sub="Upcoming and past gaming sessions.">
            <Filter
                value={filter}
                set={setFilter}
                options={['Confirmed', 'Completed', 'Cancelled', 'Pending', 'Expired']}
            />
        </PageHeading>
        {admin && <input placeholder="Search bookings" value={search} onChange={event => setSearch(event.target.value)} />}
        <div className={admin ? 'record-grid' : ''}>
            {filteredBookings.map(booking => {
                const sessionActive = booking.status === 'Confirmed' && now >= getBookingStartTime(booking);
                const remainingMs = Math.max(0, getBookingStartTime(booking) + booking.hours * 3600000 - now);
                const remainingSeconds = Math.floor(remainingMs / 1000);
                const clock = [Math.floor(remainingSeconds / 3600), Math.floor(remainingSeconds % 3600 / 60), remainingSeconds % 60].map(part => String(part).padStart(2, '0')).join(':');
                return <article key={booking.id} className="panel">
                    <div className="row">
                        <div>
                            <h3>
                                {booking.name}
                            </h3>
                            <p className="muted">{admin ? customer(booking).name + ' · ' : ''}BK-{booking.id}</p>
                        </div>
                        {renderStatusTag(booking.status)}
                    </div>
                    <div className="details">
                        {[['Date', booking.date], ['Time', booking.time + ' – ' + formatHour(parseInt(booking.time) + booking.hours)], ['Players', booking.players], ['Duration', booking.hours + 'h']].map(([label, value]) => <div key={label}>
                            <small>
                                {label}
                            </small>
                            <b>
                                {value}
                            </b>
                        </div>)}
                    </div>
                    {sessionActive && <>
                        <div className="eye">SESSION TIME REMAINING</div>
                        <h1 className="timer">
                            {clock}
                        </h1>
                        <div className="hp">
                            {Array.from({ length: 10 }, (_, index) => <i key={index} className={index < Math.ceil(10 * remainingMs / (booking.hours * 3600000)) ? 'filled' : ''} />)}
                        </div>
                    </>}
                    <div className="row total">
                        <b>
                            {formatMoney(booking.amount)}
                        </b>
                        {renderStatusTag(booking.payment)}
                    </div>
                    <p className="muted spaced">Refund: {booking.refund}</p>
                    {admin && booking.status === 'Confirmed' && <div className="actions">
                        {!sessionActive && <button className="danger" onClick={() => cancel(booking)}>Cancel booking</button>}
                        {sessionActive && <button className="outline" onClick={() => end(booking)}>End session</button>}
                    </div>}
                </article>;
            })}
        </div>
        {!filteredBookings.length && <p className="panel muted">No matching bookings.</p>}
    </>;
}
