import React, { useState } from 'react';
import { formatMoney } from '../../data.js';
import { PageHeading, Filter, renderStatusTag } from '../../components/UI.jsx';
import { formatHour, getSessionStatus, getRefundDetails } from '../../domain/booking.js';
export default function Bookings({ bookings, admin = false, customer, now, cancel, end }) {
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const filteredBookings = bookings.filter(booking => (filter === 'All' || getSessionStatus(booking, now) === filter) && (!admin || `${customer(booking).name} ${booking.name} ${booking.id}`.toLowerCase().includes(search.toLowerCase())));
    return <>
        <PageHeading title={admin ? 'Booking management' : 'My bookings'} sub="Upcoming and past gaming sessions.">
            <Filter
                value={filter}
                set={setFilter}
                options={['Reserved', 'In use', 'Completed', 'Cancelled', 'Pending', 'Expired']}
            />
        </PageHeading>
        {admin && <input placeholder="Search bookings" value={search} onChange={event => setSearch(event.target.value)} />}
        <div className={admin ? 'record-grid' : ''}>
            {filteredBookings.map(booking => {
                const status = getSessionStatus(booking, now);
                return <article key={booking.id} className="panel">
                    <div className="row">
                        <div>
                            <h3>
                                {booking.name}
                            </h3>
                            <p className="muted">{admin ? customer(booking).name + ' · ' : ''}BK-{booking.id}</p>
                        </div>
                        {renderStatusTag(status)}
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
                    <div className="row total">
                        <b>
                            {formatMoney(booking.amount)}
                        </b>
                        {renderStatusTag(booking.payment)}
                    </div>
                    <p className="muted spaced">Refund: {getRefundDetails(booking).refundLabel} · {formatMoney(getRefundDetails(booking).refundAmount)}</p>
                    {admin && ['Reserved', 'In use'].includes(status) && <div className="actions">
                        {status === 'Reserved' && <button className="danger" onClick={() => cancel(booking)}>Cancel booking</button>}
                        {status === 'In use' && <button className="outline" onClick={() => end(booking)}>End session</button>}
                    </div>}
                </article>;
            })}
        </div>
        {!filteredBookings.length && <p className="panel muted">No matching bookings.</p>}
    </>;
}
