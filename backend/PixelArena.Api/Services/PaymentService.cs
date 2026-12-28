using System.Data;
using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Contracts;
using PixelArena.Api.Data;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
namespace PixelArena.Api.Services;
public class PaymentService(ApplicationDbContext db,BookingService bookings,IPaymentGateway gateway,EmailService email,IConfiguration c,ILogger<PaymentService> log) {
    public IQueryable<Payment> Query()=>db.Payments.Include(x=>x.Booking).ThenInclude(x=>x.User).Include(x=>x.Booking).ThenInclude(x=>x.Console).Include(x=>x.Invoice);
    public async Task<Payment> Find(int id)=>await Query().SingleOrDefaultAsync(x=>x.PaymentId==id)??throw new ApiException(404,"Payment not found.");
    public async Task<PaymentDto> Create(int bookingId,int userId) {
        await BookingService.Gate.WaitAsync();
        try {
            var b=await bookings.Find(bookingId);
            if(b.UserId!=userId)throw new ApiException(404,"Booking not found.");
            if(b.Status!=BookingStatus.Pending||b.ExpiresAt<=DateTime.UtcNow||b.StartTime<=DateTime.UtcNow)throw new ApiException(409,"Booking is no longer payable.");
            var p=await Query().SingleOrDefaultAsync(x=>x.BookingId==bookingId);
            if(p is not null && p.GatewayPaymentId is not null) {
                if(p.Status!=PaymentStatus.Pending)throw new ApiException(409,"Payment already finalized; make a new booking if necessary.");
                return p.Map();
            }
            if(p is null){p=new Payment{Booking=b,Amount=b.TotalAmount,CreatedAt=DateTime.UtcNow};db.Payments.Add(p);await db.SaveChangesAsync();}
            var result=await gateway.Create(p);p.GatewayPaymentId=result.PaymentId;p.CheckoutUrl=result.Url;await db.SaveChangesAsync();return p.Map();
        } finally {BookingService.Gate.Release();}
    }
    public async Task<PaymentDto> Callback(string paymentId,string status) {
        await BookingService.Gate.WaitAsync();
        try {
            await using var transaction=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            var p=await Query().SingleOrDefaultAsync(x=>x.GatewayPaymentId==paymentId)??throw new ApiException(404,"Payment not found.");
            if(p.Status==PaymentStatus.Success){await transaction.CommitAsync();return p.Map();}
            var result=await gateway.Verify(p,status.Equals("success",StringComparison.OrdinalIgnoreCase));
            if(result.Success) {
                if(result.Amount!=p.Amount||result.MerchantInvoice!="PA-"+p.PaymentId||string.IsNullOrWhiteSpace(result.TrxId))throw new ApiException(409,"Payment verification mismatch.");
                p.Status=PaymentStatus.Success;p.TrxId=result.TrxId;p.PaidAt=DateTime.UtcNow;p.Invoice=new Invoice{IssuedAt=p.PaidAt.Value,Number=$"INV-{p.PaidAt.Value.Year}-{p.PaymentId:D6}"};
                var late=p.Booking.Status!=BookingStatus.Pending||p.Booking.ExpiresAt<=p.PaidAt||p.Booking.StartTime<=p.PaidAt;
                if(!late)p.Booking.Status=BookingStatus.Confirmed;
                else {if(p.Booking.Status==BookingStatus.Pending)p.Booking.Status=BookingStatus.Expired;p.RefundStatus=RefundStatus.Requested;}
                await db.SaveChangesAsync();await transaction.CommitAsync();
                if(late)await Refund(p);
                await Notify(p,late?"Payment received after expiry; refund processed or requires review":"Booking confirmed");
            } else {
                // Real gateway truth controls the state. Mock checkout can explicitly simulate failure/cancel.
                var mock=c["Bkash:Mode"]=="Mock";
                if(result.Status.Equals("Cancelled",StringComparison.OrdinalIgnoreCase)||mock&&status=="cancel")p.Status=PaymentStatus.Cancelled;
                else if(result.Status.Equals("Failed",StringComparison.OrdinalIgnoreCase)||mock&&status=="failure")p.Status=PaymentStatus.Failed;
                if((p.Status is PaymentStatus.Cancelled or PaymentStatus.Failed) && p.Booking.Status==BookingStatus.Pending)p.Booking.Status=BookingStatus.Cancelled;
                await db.SaveChangesAsync();await transaction.CommitAsync();
            }
            return p.Map();
        } finally {BookingService.Gate.Release();}
    }
    public async Task<BookingDto> Cancel(int id,int userId,bool admin) {
        await BookingService.Gate.WaitAsync();
        try {
            await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            var b=await bookings.Find(id);
            if(!admin&&b.UserId!=userId)throw new ApiException(404,"Booking not found.");
            var now=DateTime.UtcNow;
            if(b.Status!=BookingStatus.Confirmed && !(admin&&b.Status==BookingStatus.Pending))throw new ApiException(409,"Booking cannot be cancelled in its current status.");
            if(b.StartTime<=now)throw new ApiException(409,"Session has already started.");
            b.Status=BookingStatus.Cancelled;
            var p=await Query().SingleOrDefaultAsync(x=>x.BookingId==id);
            if(p?.Status==PaymentStatus.Success && b.StartTime>=now.AddMinutes(c.GetValue<int>("Cafe:RefundCutoffMinutes")))p.RefundStatus=RefundStatus.Requested;
            await db.SaveChangesAsync();await tx.CommitAsync();
            if(p?.RefundStatus==RefundStatus.Requested)await Refund(p);
            if(p is not null)await Notify(p,"Booking cancelled");
            return b.Map();
        } finally {BookingService.Gate.Release();}
    }
    private async Task Refund(Payment p) {
        try {p.RefundReference=await gateway.Refund(p);p.RefundStatus=RefundStatus.Refunded;}
        catch(Exception ex){log.LogError(ex,"Refund requires reconciliation for payment {Id}",p.PaymentId);p.RefundStatus=RefundStatus.Failed;}
        await db.SaveChangesAsync();
    }
    private async Task Notify(Payment p,string subject) {
        try {await email.Send(p,subject);}catch(Exception ex){log.LogError(ex,"Email failed for payment {Id}",p.PaymentId);}
    }
}
