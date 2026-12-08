import React, { useState } from 'react';
import { formatMoney } from '../../data.js';
import { getHoursPlayed, getTotalSpent } from '../../domain/statistics.js';
import { PageHeading } from '../../components/UI.jsx';
import { csv } from '../../utils/csv.js';
export default function Customers({ users, bookings }) {
    const [search, setSearch] = useState('');
    const rows = users.filter(user => user.role === 'customer' && (user.name + user.email).toLowerCase().includes(search.toLowerCase())).map(user => {
        const customerBookings = bookings.filter(booking => booking.userId === user.id);
        return {
            name: user.name,
            email: user.email,
            phone: user.phone,
            hours: getHoursPlayed(customerBookings),
            spent: getTotalSpent(customerBookings),
        };
    });
    return <>
        <PageHeading title="Customers" sub="Customer accounts and gaming activity.">
            <button className="outline" onClick={() => csv('customers', [['Name', 'Email', 'Phone', 'Hours', 'BDT spent'], ...rows.map(row => [row.name, row.email, row.phone, row.hours, row.spent])])}>↓ Export CSV</button>
        </PageHeading>
        <input placeholder="Search customers" value={search} onChange={event => setSearch(event.target.value)} />
        <div className="panel desktop-table">
            <table>
                <thead>
                    <tr>
                        {['Name', 'Email', 'Phone', 'Hours', 'Total spent'].map(value => <th key={value}>
                            {value}
                        </th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(row => <tr key={row.email}>
                        <td>{row.name}</td>
                        <td>{row.email}</td>
                        <td>{row.phone}</td>
                        <td>{row.hours}</td>
                        <td>{formatMoney(row.spent)}</td>
                    </tr>)}
                </tbody>
            </table>
        </div>
        <div className="mobile-records">
            {rows.map(row => <div className="panel" key={row.email}>
                <h3>
                    {row.name}
                </h3>
                <p>
                    {row.email}
                </p>
                <p>
                    {row.phone}
                </p>
                <div className="row spaced">
                    <span>{row.hours}h played</span>
                    <b>
                        {formatMoney(row.spent)}
                    </b>
                </div>
            </div>)}
        </div>
    </>;
}
