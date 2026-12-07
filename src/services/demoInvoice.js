import { rates } from '../data.js';
import { fmt } from '../domain/booking.js';
export async function downloadInvoice(b, u) {
    const { jsPDF } = await import('jspdf');
    const d = new jsPDF();
    d.setFillColor(25, 35, 48);
    d.rect(0, 0, 210, 42, 'F');
    d.setTextColor(255);
    d.setFontSize(24);
    d.text('PIXEL ARENA', 18, 20);
    d.setFontSize(10);
    d.text('Gaming Cafe | Dhaka, Bangladesh', 18, 30);
    d.setTextColor(30, 40, 55);
    d.setFontSize(22);
    d.text('INVOICE', 18, 58);
    d.setFontSize(11);
    const lines = [`INV-${(b.paid || b.date).slice(0, 4)}-${b.id}`, `Issued: ${b.paid}`, `Bill to: ${u.name}`, u.email, u.phone, `Station: ${b.name} - ${b.type}`, `Date: ${b.date}  ${b.time} - ${fmt(parseInt(b.time) + b.hours)}`, `Players: ${b.players} | Hours: ${b.hours}`, `Hourly rate: BDT ${rates[b.players - 1]}`, `Total paid: BDT ${b.amount}`, `Method: bKash Sandbox | TrxID: ${b.trx}`, `Payment: ${b.payment} | Booking: ${b.status}`, `Refund: ${b.refund}${b.refund === 'Refunded' ? ' (BDT ' + b.amount + ')' : ''}`];
    let y = 72;
    for (const line of lines) {
        const text = d.splitTextToSize(String(line || ''), 174);
        d.text(text, 18, y);
        y += text.length * 6 + 2;
    }
    d.setFontSize(10);
    d.text('Sandbox demo - not a real transaction.', 18, 275);
    d.save(`INV-${b.id}.pdf`);
}
