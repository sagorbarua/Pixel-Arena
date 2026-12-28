using System.Data;
using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Contracts;
using PixelArena.Api.Data;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
namespace PixelArena.Api.Services;
public class BookingService(ApplicationDbContext db,IConfiguration c) {
    // Serializes state transitions in a single server process. Serializable DB transactions
    // also protect overlap checks across multiple server instances.
    internal static readonly SemaphoreSlim Gate=new(1,1);
    public IQueryable<Booking> Query()=>db.Bookings.Include(x=>x.User).Include(x=>x.Console);
    public IQueryable<Booking> Blocking(int consoleId,DateTime now)=>db.Bookings.Where(x=>x.ConsoleId==consoleId && (x.Status==BookingStatus.Confirmed || x.Status==BookingStatus.Pending && x.ExpiresAt>now));
    public async Task<Booking> Find(int id)=>await Query().SingleOrDefaultAsync(x=>x.BookingId==id)??throw new ApiException(404,"Booking not found.");
    public async Task<object> Quote(PriceRequest r) {
        var rate=await Rate(r.NumberOfPlayers);return new { r.NumberOfPlayers,r.DurationHours,hourlyRate=rate,totalAmount=rate*r.DurationHours,currency="BDT" };
    }
    private async Task<decimal> Rate(int players)=>(await db.PricingRules.FindAsync(players))?.HourlyRate??throw new ApiException(400,"Pricing not available.");
    public async Task<object> Slots(int consoleId,DateOnly date,int hours) {
        if(hours is <1 or >5) throw new ApiException(400,"Duration must be 1 to 5 hours.");
        var console=await db.Consoles.FindAsync(consoleId)??throw new ApiException(404,"Console not found.");
        var now=DateTime.UtcNow;
        var day=date.ToDateTime(TimeOnly.MinValue);
        var opening=c.GetValue<int>("Cafe:OpeningHour");var closing=c.GetValue<int>("Cafe:ClosingHour");
        var from=DhakaTime.Utc(day.AddHours(opening));var to=DhakaTime.Utc(day.AddHours(closing));
        var bookings=await Blocking(consoleId,now).Where(x=>x.StartTime<to&&x.EndTime>from).ToListAsync();
        return new { consoleId,date,serverTime=now,slots=Enumerable.Range(opening,closing-opening).Select(h=>{
            var start=DhakaTime.Utc(day.AddHours(h));var end=start.AddHours(hours);
            return new { hour=h,startTime=start,endTime=end,available=console.Status==ConsoleStatus.Available&&start>now&&end<=to&&!bookings.Any(b=>b.StartTime<end&&b.EndTime>start) };
        }) };
    }
    public async Task<BookingDto> Create(int userId,CreateBookingRequest r) {
        var start=r.StartTime!.Value.UtcDateTime;var end=start.AddHours(r.DurationHours);var now=DateTime.UtcNow;
        var local=DhakaTime.Local(start);var open=c.GetValue<int>("Cafe:OpeningHour");var close=c.GetValue<int>("Cafe:ClosingHour");
        if(start<=now||local.TimeOfDay.Ticks%TimeSpan.TicksPerHour!=0||local.TimeOfDay<TimeSpan.FromHours(open)||DhakaTime.Local(end)>local.Date.AddHours(close)) throw new ApiException(400,"Choose a future whole-hour slot within Dhaka opening hours.");
        await Gate.WaitAsync();
        try {
            await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            var station=await db.Consoles.FindAsync(r.ConsoleId)??throw new ApiException(404,"Console not found.");
            if(station.Status!=ConsoleStatus.Available) throw new ApiException(409,"Console not available.");
            now=DateTime.UtcNow;
            if(start<=now) throw new ApiException(400,"The slot has already started.");
            if(await Blocking(station.ConsoleId,now).AnyAsync(x=>x.StartTime<end&&x.EndTime>start)) throw new ApiException(409,"This time overlaps an existing booking.");
            var rate=await Rate(r.NumberOfPlayers);
            var user=await db.Users.FindAsync(userId)??throw new ApiException(404,"User not found.");
            var b=new Booking { User=user,Console=station,StartTime=start,EndTime=end,NumberOfPlayers=r.NumberOfPlayers,DurationHours=r.DurationHours,HourlyRate=rate,TotalAmount=rate*r.DurationHours,CreatedAt=now,ExpiresAt=now.AddMinutes(10) };
            db.Bookings.Add(b);await db.SaveChangesAsync();await tx.CommitAsync();return b.Map();
        } finally {Gate.Release();}
    }
    public async Task<int> Sweep() {
        await Gate.WaitAsync();
        try {
            var now=DateTime.UtcNow;
            var expired=await db.Bookings.Where(x=>x.Status==BookingStatus.Pending&&x.ExpiresAt<=now).ToListAsync();
            var completed=await db.Bookings.Where(x=>x.Status==BookingStatus.Confirmed&&x.EndTime<=now).ToListAsync();
            foreach(var b in expired)b.Status=BookingStatus.Expired;
            foreach(var b in completed){b.Status=BookingStatus.Completed;b.CompletedAt=b.EndTime;}
            await db.SaveChangesAsync();return expired.Count+completed.Count;
        } finally {Gate.Release();}
    }
    public async Task<BookingDto> End(int id) {
        await Gate.WaitAsync();
        try {
            var b=await Find(id);var now=DateTime.UtcNow;
            if(b.Status!=BookingStatus.Confirmed||b.StartTime>now||b.EndTime<=now) throw new ApiException(409,"Only a running session can be ended.");
            b.EndTime=now;b.CompletedAt=now;b.Status=BookingStatus.Completed;await db.SaveChangesAsync();return b.Map();
        } finally {Gate.Release();}
    }
}
public class BookingWorker(IServiceScopeFactory scopes,ILogger<BookingWorker> log):BackgroundService {
    protected override async Task ExecuteAsync(CancellationToken ct) {
        while(!ct.IsCancellationRequested) {
            try { using var scope=scopes.CreateScope();await scope.ServiceProvider.GetRequiredService<BookingService>().Sweep(); }
            catch(Exception ex) { log.LogError(ex,"Booking maintenance failed"); }
            await Task.Delay(TimeSpan.FromSeconds(15),ct);
        }
    }
}
