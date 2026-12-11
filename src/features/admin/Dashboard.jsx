
// Admin Dashboard Component

import React, { useState } from 'react';

import { formatMoney, getBangladeshDate } from '../../data.js';
import { getNetIncome } from '../../domain/statistics.js';
import { Stat, PageHeading, renderStatusTag } from '../../components/UI.jsx';

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer
} from 'recharts';


// Generates date keys based on the selected time period.
function getPeriodKeys(period) {

    // Returns the last 7 days for the Daily filter.
    if (period === 'Daily') {
        return Array.from(
            { length: 7 },
            (_, index) => getBangladeshDate(index - 6)
        );
    }

    // Returns the last 6 months for the Monthly filter.
    if (period === 'Monthly') {
        return Array.from({ length: 6 }, (_, index) => {

            // Creates a date object using the Bangladesh date.
            const monthDate = new Date(
                getBangladeshDate() + 'T12:00:00Z'
            );

            // Sets the date to the first day of the month.
            monthDate.setUTCDate(1);

            // Calculates the required month.
            monthDate.setUTCMonth(monthDate.getUTCMonth() + index - 5);

            // Returns the year and month.
            return monthDate.toISOString().slice(0, 7);
        });
    }

    // Gets the current year for the Yearly filter.
    const year = Number(getBangladeshDate().slice(0, 4));

    // Returns the previous, current, and next year.
    return Array.from(
        { length: 3 },
        (_, index) => String(year + index - 2)
    );
}


// Main Admin Dashboard Component.
export default function Dashboard({ bookings, stations, users, customer }) {

    // Stores the selected chart period.
    const [period, setPeriod] = useState('Daily');

    // Generates chart data according to the selected period.
    const chartData = getPeriodKeys(period).map(periodKey => ({
        label: period === 'Daily' ? periodKey.slice(5) : periodKey,
        income: getNetIncome(bookings, periodKey),
    }));

    // Calculates the total net income from all bookings.
    const totalIncome = getNetIncome(bookings);

    // Calculates the total income displayed for the selected period.
    const periodIncome = chartData.reduce(
        (total, point) => total + point.income,
        0
    );

    return <>

        {/* Dashboard page heading */}
        <PageHeading
            title="Business overview"
            sub="Monitor your café operations."
        />

        {/* Dashboard statistics cards */}
        <div className="stats four">

            {/* Displays total net income */}
            <Stat
                label="NET INCOME"
                value={formatMoney(totalIncome)}
                sub="Net of refunds"
            />

            {/* Displays the total number of customer accounts */}
            <Stat
                label="TOTAL CUSTOMERS"
                value={users.filter(user => user.role === 'customer').length}
                sub="Demo accounts"
            />

            {/* Displays the total number of bookings */}
            <Stat
                label="TOTAL BOOKINGS"
                value={bookings.length}
                sub="All reservations"
            />

            {/* Displays the number of available gaming stations */}
            <Stat
                label="AVAILABLE STATIONS"
                value={
                    stations.filter(station => station.status === 'Available').length
                    + '/' + stations.length
                }
                sub="Gaming spaces"
            />

        </div>


        {/* Net income chart panel */}
        <div className="panel">

            {/* Chart heading and time-period selection buttons */}
            <div className="row">

                <div>
                    <h2>Net income overview</h2>

                    <p className="muted">
                        Successful payments minus refunds · BDT
                    </p>
                </div>

                {/* Changes the chart between Daily, Monthly, and Yearly */}
                <div className="actions">

                    {['Daily', 'Monthly', 'Yearly'].map(option => (
                        <button
                            key={option}
                            className={period === option ? 'primary' : 'outline'}
                            onClick={() => setPeriod(option)}
                        >
                            {option}
                        </button>
                    ))}

                </div>

            </div>

            {/* Displays income for the selected period */}
            <h1 className="spaced">
                {formatMoney(periodIncome)}
            </h1>

            {/* Income area chart */}
            <div className="chart">

                <ResponsiveContainer width="100%" height="100%">

                    <AreaChart
                        data={chartData}
                        margin={{
                            top: 12,
                            right: 10,
                            left: 0,
                            bottom: 5
                        }}
                    >

                        {/* Background grid lines */}
                        <CartesianGrid
                            stroke="var(--line)"
                            strokeDasharray="3 4"
                        />

                        {/* Horizontal axis displaying dates */}
                        <XAxis
                            dataKey="label"
                            tick={{
                                fill: 'var(--muted)',
                                fontSize: 11
                            }}
                        />

                        {/* Vertical axis displaying income values */}
                        <YAxis
                            tick={{
                                fill: 'var(--muted)',
                                fontSize: 11
                            }}
                            width={55}
                            tickFormatter={value => '৳' + value}
                        />

                        {/* Displays income details when hovering over chart points */}
                        <Tooltip
                            formatter={value => [
                                formatMoney(value),
                                'Net income'
                            ]}
                            contentStyle={{
                                background: 'var(--card)',
                                color: 'var(--ink)',
                                border: '1px solid var(--line)'
                            }}
                        />

                        {/* Area representing net income */}
                        <Area
                            type="monotone"
                            dataKey="income"
                            stroke="var(--accent)"
                            fill="var(--accent)"
                            fillOpacity={.14}
                            strokeWidth={2}
                            dot
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

            {/* Information about the displayed income data */}
            <small>
                Calculated from demo transactions, not real revenue.
            </small>

        </div>


        {/* Recent bookings panel */}
        <div className="panel">

            <h2>Recent bookings</h2>

            {/* Displays the five most recent bookings */}
            {bookings.slice(0, 5).map(booking => (

                <div
                    key={booking.id}
                    className="row recent"
                >

                    {/* Customer and booking information */}
                    <div>

                        <b>
                            {customer(booking).name}
                        </b>

                        <small>
                            {booking.name} · {booking.date}
                        </small>

                    </div>

                    {/* Displays the current booking status */}
                    {renderStatusTag(booking.status)}

                    {/* Displays the booking amount */}
                    <b>
                        {formatMoney(booking.amount)}
                    </b>

                </div>

            ))}

        </div>

    </>;
}
