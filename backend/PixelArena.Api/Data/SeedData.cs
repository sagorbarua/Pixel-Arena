using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Models;
namespace PixelArena.Api.Data;
public static class SeedData {
    public static async Task Run(IServiceProvider services, IConfiguration c) {
        var db = services.GetRequiredService<ApplicationDbContext>();
        var hasher = services.GetRequiredService<IPasswordHasher<User>>();
        var email = c["Seed:AdminEmail"];
        var password = c["Seed:AdminPassword"];
        if (!string.IsNullOrWhiteSpace(email) && !await db.Users.AnyAsync(x => x.Email == email.ToLower())) {
            if (string.IsNullOrWhiteSpace(password) || password.Length < 12) throw new InvalidOperationException("Seed admin password must have at least 12 characters.");
            var admin = new User { Email=email.ToLower(), GoogleId=string.IsNullOrWhiteSpace(c["Seed:AdminGoogleSubject"])?null:c["Seed:AdminGoogleSubject"], Username="admin", FullName="Pixel Arena Admin", Role="Admin", ProfileComplete=true, Phone="01700000000", Gender="Not specified", Age=25 };
            admin.PasswordHash = hasher.HashPassword(admin,password);
            db.Users.Add(admin);
        }
        if (!await db.Consoles.AnyAsync()) {
            for (var i=1;i<=6;i++) db.Consoles.Add(new ConsoleStation { Name=$"Station {i}", ConsoleType=i<=3?"PlayStation 5":i<=5?"Xbox Series X":"Nintendo Switch", Status=i<5?ConsoleStatus.Available:i==5?ConsoleStatus.Maintenance:ConsoleStatus.Unavailable, MaintenanceReason=i==5?"Scheduled servicing":null });
        }
        if (!await db.PricingRules.AnyAsync()) {
            decimal[] rates=[130,150,180,200];
            for (var i=0;i<4;i++) db.PricingRules.Add(new PricingRule { NumberOfPlayers=i+1, HourlyRate=rates[i] });
        }
        await db.SaveChangesAsync();
        if (!c.GetValue<bool>("Seed:DemoData") || await db.Users.AnyAsync(x=>x.Username=="demo")) return;
        var user=new User { Email="demo@example.test", Username="demo", FullName="Demo Customer", Role="Customer", ProfileComplete=true, Phone="01800000000", Age=22, Gender="Not specified" };
        user.PasswordHash=hasher.HashPassword(user,"PixelCustomerDemo!2026");
        db.Users.Add(user);
        var station=await db.Consoles.OrderBy(x=>x.ConsoleId).FirstAsync();
        var now=DateTime.UtcNow;
        for(int i=1;i<=3;i++) {
            var start=now.Date.AddDays(-i).AddHours(6);
            var booking=new Booking { User=user,Console=station,StartTime=start,EndTime=start.AddHours(2),DurationHours=2,NumberOfPlayers=2,HourlyRate=150,TotalAmount=300,Status=BookingStatus.Completed,CreatedAt=start.AddHours(-1),ExpiresAt=start.AddMinutes(-50),CompletedAt=start.AddHours(2) };
            var p=new Payment { Booking=booking,Amount=300,Status=PaymentStatus.Success,TrxId="DEMO-"+i,CreatedAt=start.AddHours(-1),PaidAt=start.AddHours(-1) };
            p.Invoice=new Invoice { IssuedAt=start.AddHours(-1),Number=$"INV-{start.Year}-DEMO{i:D3}" };
            db.Payments.Add(p);
        }
        await db.SaveChangesAsync();
    }
}
