using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
namespace PixelArena.Api.Services;
public class InvoiceService(IConfiguration c) {
    public byte[] Render(Payment p) {
        if(p.Invoice is null||p.Status!=PaymentStatus.Success)throw new ApiException(404,"Invoice not found.");
        var b=p.Booking;
        return Document.Create(doc=>doc.Page(page=>{
            page.Size(PageSizes.A4);page.Margin(40);page.DefaultTextStyle(s=>s.FontSize(12));
            page.Header().Column(col=>{col.Item().Text(c["Cafe:Name"]??"Pixel Arena").FontSize(24).Bold();col.Item().Text(c["Cafe:Address"]??"");col.Item().PaddingTop(20).Text("PAYMENT INVOICE").FontSize(18).Bold();});
            page.Content().PaddingVertical(20).Column(col=>{
                col.Spacing(12);
                col.Item().Text($"Invoice: {p.Invoice.Number} | Issued: {DhakaTime.Local(p.Invoice.IssuedAt):yyyy-MM-dd HH:mm} (Dhaka)");
                col.Item().Text($"Customer: {b.User.FullName}\nEmail: {b.User.Email}\nPhone: {b.User.Phone}");
                col.Item().Text($"Booking #{b.BookingId} | {b.Console.Name}\n{DhakaTime.Local(b.StartTime):yyyy-MM-dd HH:mm} – {DhakaTime.Local(b.EndTime):yyyy-MM-dd HH:mm} (Dhaka)");
                col.Item().Table(t=>{t.ColumnsDefinition(d=>{d.RelativeColumn();d.RelativeColumn();});
                    foreach(var line in new[]{("Players",b.NumberOfPlayers.ToString()),("Booked hours",b.DurationHours.ToString()),("Hourly rate",$"BDT {b.HourlyRate:F2}"),("Total",$"BDT {p.Amount:F2}"),("Payment method","bKash sandbox"),("Transaction ID",p.TrxId??""),("Payment status",p.Status.ToString()),("Refund status",p.RefundStatus.ToString())}){
                        t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(6).Text(line.Item1);t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(6).Text(line.Item2);
                    }
                });
            });
            page.Footer().AlignCenter().Text("Sandbox demo - not a real transaction").FontColor(Colors.Grey.Darken1);
        })).GeneratePdf();
    }
}
public class EmailService(IConfiguration c,InvoiceService invoice,ILogger<EmailService> log) {
    public async Task Send(Payment p,string subject) {
        if(c["Email:Mode"]!="Smtp"){log.LogInformation("Demo email queued for payment {PaymentId}: {Subject}",p.PaymentId,subject);return;}
        var msg=new MimeMessage();msg.From.Add(MailboxAddress.Parse(c["Email:From"]!));msg.To.Add(MailboxAddress.Parse(p.Booking.User.Email));msg.Subject=subject;
        var body=new BodyBuilder {TextBody=$"{subject}\nBooking #{p.BookingId}\nAmount: BDT {p.Amount:F2}\nRefund: {p.RefundStatus}\nSandbox demo."};
        if(p.Invoice is not null)body.Attachments.Add(p.Invoice.Number+".pdf",invoice.Render(p),new ContentType("application","pdf"));
        msg.Body=body.ToMessageBody();
        using var smtp=new SmtpClient();await smtp.ConnectAsync(c["Email:Host"]??throw new InvalidOperationException("SMTP host missing"),c.GetValue<int>("Email:Port"),SecureSocketOptions.StartTls);
        if(!string.IsNullOrWhiteSpace(c["Email:Username"]))await smtp.AuthenticateAsync(c["Email:Username"]!,c["Email:Password"]??throw new InvalidOperationException("SMTP password missing"));
        await smtp.SendAsync(msg);await smtp.DisconnectAsync(true);
    }
}
