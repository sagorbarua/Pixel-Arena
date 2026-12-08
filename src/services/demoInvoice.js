import { hourlyRates } from '../data.js';
import { formatHour, getRefundDetails } from '../domain/booking.js';
export async function downloadInvoice(booking, customer) {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF();
    pdf.setFillColor(25, 35, 48);
    pdf.rect(0, 0, 210, 42, 'F');
    pdf.setTextColor(255);
    pdf.setFontSize(24);
    pdf.text('PIXEL ARENA', 18, 20);
    pdf.setFontSize(10);
    pdf.text('Gaming Cafe | Dhaka, Bangladesh', 18, 30);
    pdf.setTextColor(30, 40, 55);
    pdf.setFontSize(22);
    pdf.text('INVOICE', 18, 58);
    pdf.setFontSize(11);
    const refund = getRefundDetails(booking);
    const lines = [
        `INV-${(booking.paid || booking.date).slice(0, 4)}-${booking.id}`,
        `Issued: ${booking.paid}`,
        `Bill to: ${customer.name}`,
        customer.email,
        customer.phone,
        `Station: ${booking.name} - ${booking.type}`,
        `Date: ${booking.date}  ${booking.time} - ${formatHour(parseInt(booking.time) + booking.hours)}`,
        `Players: ${booking.players} | Hours: ${booking.hours}`,
        `Hourly rate: BDT ${hourlyRates[booking.players - 1]}`,
        `Total paid: BDT ${booking.amount}`,
        `Method: ${booking.paymentMethod || 'bKash'} (demo) | TrxID: ${booking.trx}`,
        `Payment: ${booking.payment} | Booking: ${booking.status}`,
        `Refund: ${refund.refundLabel}`,
        `Refund status: ${refund.refundStatus}`,
        `Cancellation fee: BDT ${refund.cancellationFee}`,
        `Refunded amount: BDT ${refund.refundAmount}`,
        `Net payment: BDT ${refund.netPayment}`,
    ];
    let verticalPosition = 72;
    for (const line of lines) {
        const text = pdf.splitTextToSize(String(line || ''), 174);
        if (verticalPosition + text.length * 6 > 260) {
            pdf.addPage();
            verticalPosition = 20;
        }
        pdf.text(text, 18, verticalPosition);
        verticalPosition += text.length * 6 + 2;
    }
    pdf.setFontSize(10);
    pdf.text('Sandbox demo - not a real transaction.', 18, 275);
    pdf.save(`INV-${booking.id}.pdf`);
}
