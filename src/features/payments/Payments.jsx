import React, { useState } from 'react';
import { formatMoney } from '../../data.js';
import { PageHeading, Filter, renderStatusTag } from '../../components/UI.jsx';
import { getRefundDetails } from '../../domain/booking.js';
import { csv } from '../../utils/csv.js';
export default function Payments({ bookings, admin = false, customer, view, pdf }) {
    const [filter, setFilter] = useState('All');
    const filteredPayments = bookings.filter(booking => filter === 'All' || (filter === 'Refunded' ? booking.refund === 'Refunded' : booking.payment === filter));
    const actions = booking => booking.payment === 'Success' ? <div className="actions invoice-actions">
        <button className="outline" onClick={() => view(booking)}>View</button>
        <button className="outline" onClick={() => pdf(booking)}>↓ PDF</button>
    </div> : <small>No invoice</small>;
    return <>
        <PageHeading title="Payment history" sub="Transactions, refunds and downloadable invoices.">
            <Filter value={filter} set={setFilter} options={['Success', 'Cancelled', 'Pending', 'Failed', 'Refunded']} />
        </PageHeading>
        <div className="panel desktop-table">
            <table>
                <thead>
                    <tr>
                        {admin && <th>Customer</th>}
                        <th>Transaction</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Payment</th>
                        <th>Booking</th>
                        <th>Refund</th>
                        <th>Invoice</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredPayments.map(booking => <tr key={booking.id}>
                        {admin && <td>
                            {customer(booking).name}
                        </td>}
                        <td>
                            <b>
                                {booking.name}
                            </b>
                            <small>{booking.trx || 'No transaction'} · {booking.date}</small>
                        </td>
                        <td>
                            {formatMoney(booking.amount)}
                        </td>
                        <td>{booking.paymentMethod || 'bKash'}</td>
                        <td>
                            {renderStatusTag(booking.payment)}
                        </td>
                        <td>
                            {renderStatusTag(booking.status)}
                        </td>
                        <td>
                            {getRefundDetails(booking).refundStatus}
                            <small>{formatMoney(getRefundDetails(booking).refundAmount)}</small>
                        </td>
                        <td>
                            {actions(booking)}
                        </td>
                    </tr>)}
                </tbody>
            </table>
        </div>
        <div className="mobile-records">
            {filteredPayments.map(booking => <article className="panel" key={booking.id}>
                <div className="row">
                    <div>
                        <h3>
                            {booking.name}
                        </h3>
                        <small>
                            {admin ? customer(booking).name + ' · ' : ''}
                            {booking.date}
                        </small>
                    </div>
                    <b>
                        {formatMoney(booking.amount)}
                    </b>
                </div>
                <div className="details">
                    {[['Payment', booking.payment], ['Booking', booking.status], ['Refund', getRefundDetails(booking).refundStatus]].map(([label, value]) => <div key={label}>
                        <small>
                            {label}
                        </small>
                        {renderStatusTag(value)}
                    </div>)}
                    <div>
                        <small>Refunded: {formatMoney(getRefundDetails(booking).refundAmount)}</small>
                        <small>Method: {booking.paymentMethod || 'bKash'}</small>
                        <small>Transaction</small>
                        {booking.trx || '—'}
                    </div>
                </div>
                {actions(booking)}
            </article>)}
        </div>
        {!filteredPayments.length && <p className="muted">No matching transactions.</p>}
        {admin && <button className="outline" onClick={() => csv('payments', [['Customer', 'Station', 'Amount BDT', 'Source', 'Method', 'Payment', 'Booking', 'Refund', 'Refunded BDT', 'Cancellation fee BDT', 'Net BDT', 'TrxID'], ...filteredPayments.map(booking => [customer(booking).name, booking.name, booking.amount, booking.bookingSource || 'Online', booking.paymentMethod || 'bKash', booking.payment, booking.status, booking.refund, getRefundDetails(booking).refundAmount, getRefundDetails(booking).cancellationFee, booking.payment === 'Success' ? getRefundDetails(booking).netPayment : 0, booking.trx])])}>↓ Export CSV</button>}
    </>;
}
