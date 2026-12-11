
import React, { useState } from 'react';

import { formatMoney } from '../../data.js';
import { getHoursPlayed, getTotalSpent } from '../../domain/statistics.js';
import { PageHeading } from '../../components/UI.jsx';
import { csv } from '../../utils/csv.js';

export default function Customers({ users, bookings }) {

    // Stores the customer search input.
    const [search, setSearch] = useState('');

    // Filters customer accounts and calculates their gaming activity.
    const rows = users
        .filter(user =>
            user.role === 'customer' &&
            (user.name + user.email)
                .toLowerCase()
                .includes(search.toLowerCase())
        )
        .map(user => {

            // Gets all bookings belonging to the current customer.
            const customerBookings = bookings.filter(
                booking => booking.userId === user.id
            );

            // Returns customer information and gaming statistics.
            return {
                name: user.name,
                email: user.email,
                phone: user.phone,
                hours: getHoursPlayed(customerBookings),
                spent: getTotalSpent(customerBookings),
            };
        });

    return <>

        {/* Page heading and Export CSV button */}
        <PageHeading
            title="Customers"
            sub="Customer accounts and gaming activity."
        >
            <button
                className="outline"
                onClick={() =>
                    csv(
                        'customers',
                        [
                            ['Name', 'Email', 'Phone', 'Hours', 'BDT spent'],
                            ...rows.map(row => [
                                row.name,
                                row.email,
                                row.phone,
                                row.hours,
                                row.spent
                            ])
                        ]
                    )
                }
            >
                ↓ Export CSV
            </button>
        </PageHeading>

        {/* Search input for finding customers */}
        <input
            placeholder="Search customers"
            value={search}
            onChange={event => setSearch(event.target.value)}
        />

        {/* Desktop customer table */}
        <div className="panel desktop-table">
            <table>

                {/* Table column headings */}
                <thead>
                    <tr>
                        {['Name', 'Email', 'Phone', 'Hours', 'Total spent'].map(value => (
                            <th key={value}>
                                {value}
                            </th>
                        ))}
                    </tr>
                </thead>

                {/* Customer information */}
                <tbody>
                    {rows.map(row => (
                        <tr key={row.email}>

                            <td>{row.name}</td>
                            <td>{row.email}</td>
                            <td>{row.phone}</td>
                            <td>{row.hours}</td>
                            <td>{formatMoney(row.spent)}</td>

                        </tr>
                    ))}
                </tbody>

            </table>
        </div>

        {/* Mobile customer records */}
        <div className="mobile-records">

            {/* Creates a separate card for each customer */}
            {rows.map(row => (
                <div className="panel" key={row.email}>

                    {/* Customer name */}
                    <h3>
                        {row.name}
                    </h3>

                    {/* Customer contact information */}
                    <p>
                        {row.email}
                    </p>

                    <p>
                        {row.phone}
                    </p>

                    {/* Displays gaming hours and total spending */}
                    <div className="row spaced">

                        <span>
                            {row.hours}h played
                        </span>

                        <b>
                            {formatMoney(row.spent)}
                        </b>

                    </div>

                </div>
            ))}

        </div>

    </>;
}
