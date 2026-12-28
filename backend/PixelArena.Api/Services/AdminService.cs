using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Contracts;
using PixelArena.Api.Data;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
namespace PixelArena.Api.Services;
public record CustomerStats(int UserId,string FullName,string Email,string? Username,string Phone,double TotalHoursPlayed,decimal TotalAmountSpent);
public record IncomePoint(string Period,decimal Income);
public class AdminService(ApplicationDbContext db,BookingService bookings,PaymentService payments) {
    public async Task<object> Dashboard() {
        var paid=await db.Payments.Where(x=>x.Status==PaymentStatus.Success).ToListAsync();
        var consoles=await db.Consoles.ToListAsync();
        var now=DateTime.UtcNow;
        var sessions=await bookings.Query().Where(x=>x.Status==BookingStatus.Confirmed&&x.StartTime<=now&&x.EndTime>now).ToListAsync();
        return new {totalIncome=paid.Sum(Net),totalUsers=await db.Users.CountAsync(x=>x.Role=="Customer"),totalBookings=await db.Bookings.CountAsync(),consolesByStatus=Enum.GetValues<ConsoleStatus>().ToDictionary(x=>x.ToString(),x=>consoles.Count(y=>y.Status==x)),serverTime=now,liveConsoles=sessions.Select(x=>x.Map())};
    }
    public async Task<List<BookingDto>> Bookings(BookingStatus? status,int? consoleId,int? userId,DateTimeOffset? from,DateTimeOffset? to) {
        var q=bookings.Query().AsQueryable();
        if(status.HasValue)q=q.Where(x=>x.Status==status.Value);
        if(consoleId.HasValue)q=q.Where(x=>x.ConsoleId==consoleId.Value);
        if(userId.HasValue)q=q.Where(x=>x.UserId==userId.Value);
        if(from.HasValue)q=q.Where(x=>x.StartTime>=from.Value.UtcDateTime);
        if(to.HasValue)q=q.Where(x=>x.StartTime<to.Value.UtcDateTime);
        return (await q.OrderByDescending(x=>x.StartTime).ToListAsync()).Select(x=>x.Map()).ToList();
    }
    public async Task<List<PaymentDto>> Payments(int? userId,DateTimeOffset? from,DateTimeOffset? to) {
        var q=payments.Query().AsQueryable();
        if(userId.HasValue)q=q.Where(x=>x.Booking.UserId==userId.Value);
        if(from.HasValue)q=q.Where(x=>x.CreatedAt>=from.Value.UtcDateTime);
        if(to.HasValue)q=q.Where(x=>x.CreatedAt<to.Value.UtcDateTime);
        return (await q.OrderByDescending(x=>x.CreatedAt).ToListAsync()).Select(x=>x.Map()).ToList();
    }
    public async Task<List<CustomerStats>> Users(string? search,string sort) {
        var q=db.Users.Where(x=>x.Role=="Customer");
        if(!string.IsNullOrWhiteSpace(search))q=q.Where(x=>x.FullName.Contains(search)||x.Email.Contains(search)||x.Phone.Contains(search)||x.Username!=null&&x.Username.Contains(search));
        var customers=await q.ToListAsync();
        var completed=await db.Bookings.Where(x=>x.Status==BookingStatus.Completed).ToListAsync();
        var paid=await db.Payments.Include(x=>x.Booking).Where(x=>x.Status==PaymentStatus.Success).ToListAsync();
        var hours=completed.GroupBy(x=>x.UserId).ToDictionary(g=>g.Key,g=>g.Sum(x=>Math.Max(0,(x.EndTime-x.StartTime).TotalHours)));
        var spent=paid.GroupBy(x=>x.Booking.UserId).ToDictionary(g=>g.Key,g=>g.Sum(Net));
        var list=customers.Select(x=>new CustomerStats(x.UserId,x.FullName,x.Email,x.Username,x.Phone,Math.Round(hours.GetValueOrDefault(x.UserId),2),spent.GetValueOrDefault(x.UserId)));
        return (sort.ToLowerInvariant() switch {"spent"=>list.OrderByDescending(x=>x.TotalAmountSpent),"hours"=>list.OrderByDescending(x=>x.TotalHoursPlayed),"email"=>list.OrderBy(x=>x.Email),_=>list.OrderBy(x=>x.FullName)}).ToList();
    }
    public async Task<List<IncomePoint>> Income(string group,DateTimeOffset? from,DateTimeOffset? to) {
        var format=group.ToLowerInvariant() switch {"daily"=>"yyyy-MM-dd","monthly"=>"yyyy-MM","yearly"=>"yyyy",_=>throw new ApiException(400,"Use daily, monthly or yearly.")};
        var q=db.Payments.Where(x=>x.Status==PaymentStatus.Success&&x.PaidAt!=null);
        if(from.HasValue)q=q.Where(x=>x.PaidAt>=from.Value.UtcDateTime);
        if(to.HasValue)q=q.Where(x=>x.PaidAt<to.Value.UtcDateTime);
        return (await q.ToListAsync()).GroupBy(x=>DhakaTime.Local(x.PaidAt!.Value).ToString(format)).OrderBy(x=>x.Key).Select(g=>new IncomePoint(g.Key,g.Sum(Net))).ToList();
    }
    private static decimal Net(Payment p)=>p.RefundStatus==RefundStatus.Refunded?0:p.Amount;
}
