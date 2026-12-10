import React, { useState } from 'react';
import { PageHeading, Filter, renderStatusTag } from '../../components/UI.jsx';
import { formatCountdown, formatHour, getLiveStation } from '../../domain/booking.js';

function LiveStationCard({ station, session, customer }) {
    const { status, booking, remaining, percent } = session;
    const active = status === 'In use';
    const endingSoon = active && remaining <= 15 * 60 * 1000;

    return (
        <article className="panel live-station">
            <div className="row">
                <div><h3>{station.name}</h3><p className="muted">{station.type}</p></div>
                {renderStatusTag(status)}
            </div>
            {booking ? (
                <>
                    <div className="spaced">
                        <small>Customer</small>
                        <h3>{customer(booking).name}</h3>
                        <p className="muted">{booking.players} player(s) · {booking.bookingSource || 'Online'}</p>
                    </div>
                    {active ? (
                        <div className="live-clock">
                            <small>Time remaining</small>
                            <strong className={endingSoon ? 'ending-soon' : ''}>{formatCountdown(remaining)}</strong>
                            <progress className={endingSoon ? 'ending-soon' : ''} max={100} value={percent} aria-label="Session time remaining" />
                        </div>
                    ) : (
                        <p className="muted spaced">
                            {status === 'Reserved'
                                ? 'Not in use now. Countdown starts at the scheduled time.'
                                : 'Awaiting payment. Gaming countdown has not started.'}
                        </p>
                    )}
                    <div className="details">
                        <div><small>Date</small><b>{booking.date}</b></div>
                        <div><small>Session</small><b>{booking.time}–{formatHour(parseInt(booking.time) + booking.hours)}</b></div>
                    </div>
                    <p className="muted">{booking.paymentMethod || 'bKash'} · {booking.payment === 'Success' ? 'Paid' : 'Pending'}</p>
                    {station.status !== 'Available' && <p className="muted">Station marked {station.status.toLowerCase()}.</p>}
                </>
            ) : (
                <div className="live-empty">
                    <h3>{status === 'Available' ? 'Ready to play' : status}</h3>
                    <p className="muted">{status === 'Available' ? 'No current or upcoming reservation' : station.reason || 'Not accepting bookings'}</p>
                </div>
            )}
        </article>
    );
}

export default function LiveStations({ stations, bookings, now, customer }) {
    const [filter, setFilter] = useState('All');
    const sessions = stations.map(station => ({ station, session: getLiveStation(station, bookings, now) }));
    const visible = sessions.filter(({ session }) => filter === 'All' || session.status === filter);

    return (
        <>
            <PageHeading title="Live stations" sub="Monitor console availability and session time in Bangladesh.">
                <Filter value={filter} set={setFilter} options={['In use', 'Available', 'Reserved', 'Pending', 'Under Maintenance', 'Unavailable']} />
            </PageHeading>
            <div className="live-summary">
                {['In use', 'Available', 'Reserved', 'Pending', 'Under Maintenance', 'Unavailable'].map(status => (
                    <span key={status}>{status}: <b>{sessions.filter(item => item.session.status === status).length}</b></span>
                ))}
            </div>
            <div className="live-grid">
                {visible.map(({ station, session }) => <LiveStationCard key={station.id} station={station} session={session} customer={customer} />)}
            </div>
            {!visible.length && <p className="panel muted">No stations match this filter.</p>}
        </>
    );
}
