import React from 'react';
import { formatMoney, hourlyRates } from '../../data.js';

export default function InvoicePreview({ booking, customer, onDownload }) {
    return (
        <>
            <div className="invoice">
                <h2>PIXEL ARENA</h2>
                <p>Gaming Café · Dhaka, Bangladesh</p>
                <hr />
                <h2>INVOICE</h2>
                <p>INV-{booking.id} · {booking.paid}</p>
                <p>{customer.name}</p>
                <p>{booking.name} · {booking.type}</p>
                <p>{booking.date} · {booking.time} · {booking.hours}h</p>
                <p>{booking.players} players · {formatMoney(hourlyRates[booking.players - 1])}/h</p>
                <hr />
                <div className="row"><b>Total paid</b><h2>{formatMoney(booking.amount)}</h2></div>
                <p>{booking.paymentMethod || 'bKash'} · {booking.trx}</p>
                <p>Payment: {booking.payment} · Refund: {booking.refund}</p>
                <small>Sandbox demo — not a real transaction.</small>
            </div>
            <button className="primary full" onClick={onDownload}>↓ Download PDF invoice</button>
        </>
    );
}
