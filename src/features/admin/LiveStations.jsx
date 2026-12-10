
import React, { useState } from 'react';

import {
    PageHeading,
    Filter,
    renderStatusTag
} from '../../components/UI.jsx';

import {
    formatCountdown,
    formatHour,
    getLiveStation
} from '../../domain/booking.js';


// Individual card displaying live station information.
function LiveStationCard({ station, session, customer }) {

    // Extracts session information.
    const { status, booking, remaining, percent } = session;

    // Checks whether the station is currently being used.
    const active = status === 'In use';

    // Checks whether the session will end within 15 minutes.
    const endingSoon = active && remaining <= 15 * 60 * 1000;

    return (
        <article className="panel live-station">

            {/* Station name, console type, and current status */}
            <div className="row">

                <div>
                    <h3>
                        {station.name}
                    </h3>

                    <p className="muted">
                        {station.type}
                    </p>
                </div>

                {renderStatusTag(status)}

            </div>


            {/* Displays booking information if a booking exists */}
            {booking ? (
                <>

                    {/* Customer information */}
                    <div className="spaced">

                        <small>
                            Customer
                        </small>

                        <h3>
                            {customer(booking).name}
                        </h3>

                        <p className="muted">
                            {booking.players} player(s) · {booking.bookingSource || 'Online'}
                        </p>

                    </div>


                    {/* Displays the live countdown for active sessions */}
                    {active ? (

                        <div className="live-clock">

                            <small>
                                Time remaining
                            </small>

                            <strong className={endingSoon ? 'ending-soon' : ''}>
                                {formatCountdown(remaining)}
                            </strong>

                            {/* Progress bar showing remaining session time */}
                            <progress
                                className={endingSoon ? 'ending-soon' : ''}
                                max={100}
                                value={percent}
                                aria-label="Session time remaining"
                            />

                        </div>

                    ) : (

                        // Displays a message when the session is not active.
                        <p className="muted spaced">
                            {status === 'Reserved'
                                ? 'Not in use now. Countdown starts at the scheduled time.'
                                : 'Awaiting payment. Gaming countdown has not started.'}
                        </p>

                    )}


                    {/* Booking date and session duration */}
                    <div className="details">

                        <div>
                            <small>Date</small>
                            <b>{booking.date}</b>
                        </div>

                        <div>
                            <small>Session</small>

                            <b>
                                {booking.time}–{formatHour(parseInt(booking.time) + booking.hours)}
                            </b>
                        </div>

                    </div>


                    {/* Payment method and payment status */}
                    <p className="muted">
                        {booking.paymentMethod || 'bKash'} · {booking.payment === 'Success' ? 'Paid' : 'Pending'}
                    </p>


                    {/* Displays station maintenance or availability information */}
                    {station.status !== 'Available' && (
                        <p className="muted">
                            Station marked {station.status.toLowerCase()}.
                        </p>
                    )}

                </>

            ) : (

                // Displays information when no booking exists.
                <div className="live-empty">

                    <h3>
                        {status === 'Available' ? 'Ready to play' : status}
                    </h3>

                    <p className="muted">
                        {status === 'Available'
                            ? 'No current or upcoming reservation'
                            : station.reason || 'Not accepting bookings'}
                    </p>

                </div>

            )}

        </article>
    );
}


// Main Live Stations page component.
export default function LiveStations({ stations, bookings, now, customer }) {

    // Stores the currently selected station filter.
    const [filter, setFilter] = useState('All');

    // Generates live session information for every station.
    const sessions = stations.map(station => ({
        station,
        session: getLiveStation(station, bookings, now)
    }));

    // Filters stations according to their current session status.
    const visible = sessions.filter(
        ({ session }) => filter === 'All' || session.status === filter
    );

    return (
        <>

            {/* Page heading and station status filter */}
            <PageHeading
                title="Live stations"
                sub="Monitor console availability and session time in Bangladesh."
            >

                <Filter
                    value={filter}
                    set={setFilter}
                    options={[
                        'In use',
                        'Available',
                        'Reserved',
                        'Pending',
                        'Under Maintenance',
                        'Unavailable'
                    ]}
                />

            </PageHeading>


            {/* Summary displaying the number of stations in each status */}
            <div className="live-summary">

                {[
                    'In use',
                    'Available',
                    'Reserved',
                    'Pending',
                    'Under Maintenance',
                    'Unavailable'
                ].map(status => (

                    <span key={status}>
                        {status}:

                        <b>
                            {sessions.filter(item => item.session.status === status).length}
                        </b>
                    </span>

                ))}

            </div>


            {/* Displays filtered stations using individual station cards */}
            <div className="live-grid">

                {visible.map(({ station, session }) => (

                    <LiveStationCard
                        key={station.id}
                        station={station}
                        session={session}
                        customer={customer}
                    />

                ))}

            </div>


            {/* Displays a message when no stations match the selected filter */}
            {!visible.length && (
                <p className="panel muted">
                    No stations match this filter.
                </p>
            )}

        </>
    );
}
