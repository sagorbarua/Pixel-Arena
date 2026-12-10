import React, { useState } from 'react';
import { formatMoney } from '../../data.js';
import { PageHeading, Filter, renderStatusTag } from '../../components/UI.jsx';
import { formatHour, getSessionStatus, getRefundDetails } from '../../domain/booking.js';


// Bookings component for displaying and managing gaming sessions
export default function Bookings({ bookings, admin = false, customer, now, cancel, end }) {

    // State for filtering bookings by status
    const [filter, setFilter] = useState('All');

    // State for searching bookings
    const [search, setSearch] = useState('');


    // Filter bookings based on session status and admin search input
    const filteredBookings = bookings.filter(booking =>

        (filter === 'All' || getSessionStatus(booking, now) === filter) &&

        (!admin ||
            `${customer(booking).name} ${booking.name} ${booking.id}`
                .toLowerCase()
                .includes(search.toLowerCase()))
    );


    return (
        <>
            {/* Page heading and booking status filter */}
            <PageHeading
                title={admin ? 'Booking management' : 'My bookings'}
                sub="Upcoming and past gaming sessions."
            >
                <Filter
                    value={filter}
                    set={setFilter}
                    options={[
                        'Reserved',
                        'In use',
                        'Completed',
                        'Cancelled',
                        'Pending',
                        'Expired'
                    ]}
                />
            </PageHeading>


            {/* Search input available only for admin users */}
            {admin && (
                <input
                    placeholder="Search bookings"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />
            )}


            {/* Booking list with conditional admin layout */}
            <div className={admin ? 'record-grid' : ''}>

                {filteredBookings.map(booking => {

                    // Determine the current status of the booking
                    const status = getSessionStatus(booking, now);

                    return (
                        <article key={booking.id} className="panel">

                            {/* Booking name, customer information and status */}
                            <div className="row">

                                <div>
                                    <h3>
                                        {booking.name}
                                    </h3>

                                    <p className="muted">
                                        {admin ? customer(booking).name + ' · ' : ''}BK-{booking.id}
                                    </p>
                                </div>

                                {renderStatusTag(status)}

                            </div>


                            {/* Display booking details */}
                            <div className="details">

                                {[
                                    ['Date', booking.date],

                                    [
                                        'Time',
                                        booking.time + ' – ' +
                                        formatHour(parseInt(booking.time) + booking.hours)
                                    ],

                                    ['Players', booking.players],

                                    ['Duration', booking.hours + 'h']

                                ].map(([label, value]) => (

                                    <div key={label}>

                                        <small>
                                            {label}
                                        </small>

                                        <b>
                                            {value}
                                        </b>

                                    </div>

                                ))}

                            </div>


                            {/* Display total booking amount and payment status */}
                            <div className="row total">

                                <b>
                                    {formatMoney(booking.amount)}
                                </b>

                                {renderStatusTag(booking.payment)}

                            </div>


                            {/* Display refund status and refund amount */}
                            <p className="muted spaced">
                                Refund: {getRefundDetails(booking).refundLabel} · {formatMoney(getRefundDetails(booking).refundAmount)}
                            </p>


                            {/* Booking management actions for admin users */}
                            {admin && ['Reserved', 'In use'].includes(status) && (

                                <div className="actions">

                                    {/* Cancel a reserved booking */}
                                    {status === 'Reserved' && (
                                        <button
                                            className="danger"
                                            onClick={() => cancel(booking)}
                                        >
                                            Cancel booking
                                        </button>
                                    )}


                                    {/* End an active gaming session */}
                                    {status === 'In use' && (
                                        <button
                                            className="outline"
                                            onClick={() => end(booking)}
                                        >
                                            End session
                                        </button>
                                    )}

                                </div>

                            )}

                        </article>
                    );

                })}

            </div>


            {/* Display a message when no bookings match the filter */}
            {!filteredBookings.length && (
                <p className="panel muted">
                    No matching bookings.
                </p>
            )}

        </>
    );
}