//this is the code for admin dashboard
import React, { useState } from 'react';
import { formatMoney, getBangladeshDate } from '../../data.js';
import { getNetIncome } from '../../domain/statistics.js';
import { Stat, PageHeading, renderStatusTag } from '../../components/UI.jsx';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
function getPeriodKeys(period) {
    if (period === 'Daily') {
        return Array.from({ length: 7 }, (_, index) => getBangladeshDate(index - 6));
    }
    if (period === 'Monthly') {
        return Array.from({ length: 6 }, (_, index) => {
            const monthDate = new Date(getBangladeshDate() + 'T12:00:00Z');
            monthDate.setUTCDate(1);
            monthDate.setUTCMonth(monthDate.getUTCMonth() + index - 5);
            return monthDate.toISOString().slice(0, 7);
        });
    }
    const year = Number(getBangladeshDate().slice(0, 4));
    return Array.from({ length: 3 }, (_, index) => String(year + index - 2));
}

export default function Dashboard({ bookings, stations, users, customer }) {
    const [period, setPeriod] = useState('Daily');
    const chartData = getPeriodKeys(period).map(periodKey => ({
        label: period === 'Daily' ? periodKey.slice(5) : periodKey,
        income: getNetIncome(bookings, periodKey),
    }));
    const totalIncome = getNetIncome(bookings);
    const periodIncome = chartData.reduce((total, point) => total + point.income, 0);
    return <>
        <PageHeading title="Business overview" sub="Monitor your café operations." />
        <div className="stats four">
            <Stat
                label="NET INCOME"
                value={formatMoney(totalIncome)}
                sub="Net of refunds"
            />
            <Stat
                label="TOTAL CUSTOMERS"
                value={users.filter(user => user.role === 'customer').length}
                sub="Demo accounts"
            />
            <Stat label="TOTAL BOOKINGS" value={bookings.length} sub="All reservations" />
            <Stat
                label="AVAILABLE STATIONS"
                value={stations.filter(station => station.status === 'Available').length + '/' + stations.length}
                sub="Gaming spaces"
            />
        </div>
        <div className="panel">
            <div className="row">
                <div>
                    <h2>Net income overview</h2>
                    <p className="muted">Successful payments minus refunds · BDT</p>
                </div>
                <div className="actions">
                    {['Daily', 'Monthly', 'Yearly'].map(option => <button
                        key={option}
                        className={period === option ? 'primary' : 'outline'}
                        onClick={() => setPeriod(option)}
                    >
                        {option}
                    </button>)}
                </div>
            </div>
            <h1 className="spaced">
                {formatMoney(periodIncome)}
            </h1>
            <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 12, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid stroke="var(--line)" strokeDasharray="3 4" />
                        <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                        <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} width={55} tickFormatter={value => '৳' + value} />
                        <Tooltip formatter={value => [formatMoney(value), 'Net income']} contentStyle={{ background: 'var(--card)', color: 'var(--ink)', border: '1px solid var(--line)' }} />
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
            <small>Calculated from demo transactions, not real revenue.</small>
        </div>
        <div className="panel">
            <h2>Recent bookings</h2>
            {bookings.slice(0, 5).map(booking => <div key={booking.id} className="row recent">
                <div>
                    <b>
                        {customer(booking).name}
                    </b>
                    <small>{booking.name} · {booking.date}</small>
                </div>
                {renderStatusTag(booking.status)}
                <b>
                    {formatMoney(booking.amount)}
                </b>
            </div>)}
        </div>
    </>;
}
