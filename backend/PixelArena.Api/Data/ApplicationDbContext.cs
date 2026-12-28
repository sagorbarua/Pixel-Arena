using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Models;
namespace PixelArena.Api.Data;
public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options) {
    public DbSet<User> Users => Set<User>();
    public DbSet<ConsoleStation> Consoles => Set<ConsoleStation>();
    public DbSet<PricingRule> PricingRules => Set<PricingRule>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    protected override void OnModelCreating(ModelBuilder b) {
        b.Entity<ConsoleStation>().HasKey(x => x.ConsoleId);
        b.Entity<User>().HasIndex(x => x.Email).IsUnique();
        b.Entity<User>().HasIndex(x => x.Username).IsUnique();
        b.Entity<User>().HasIndex(x => x.GoogleId).IsUnique();
        b.Entity<User>().Property(x => x.Email).HasMaxLength(254);
        b.Entity<User>().Property(x => x.Username).HasMaxLength(50);
        b.Entity<User>().Property(x => x.GoogleId).HasMaxLength(128);
        b.Entity<PricingRule>().HasKey(x => x.NumberOfPlayers);
        b.Entity<PricingRule>().Property(x => x.NumberOfPlayers).ValueGeneratedNever();
        b.Entity<PricingRule>().Property(x => x.HourlyRate).HasPrecision(12,2);
        b.Entity<Booking>().Property(x => x.HourlyRate).HasPrecision(12,2);
        b.Entity<Booking>().Property(x => x.TotalAmount).HasPrecision(12,2);
        b.Entity<Payment>().Property(x => x.Amount).HasPrecision(12,2);
        b.Entity<Booking>().HasIndex(x => new { x.ConsoleId, x.StartTime, x.EndTime });
        b.Entity<Booking>().HasOne(x => x.Console).WithMany().HasForeignKey(x => x.ConsoleId).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Booking>().HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Payment>().HasIndex(x => x.GatewayPaymentId).IsUnique();
        b.Entity<Payment>().Property(x => x.GatewayPaymentId).HasMaxLength(128);
        b.Entity<Payment>().HasIndex(x => x.BookingId).IsUnique();
        b.Entity<Invoice>().HasOne(x => x.Payment).WithOne(x => x.Invoice).HasForeignKey<Invoice>(x => x.PaymentId);
        b.Entity<Invoice>().HasIndex(x => x.PaymentId).IsUnique();
        b.Entity<Invoice>().Property(x => x.Number).HasMaxLength(50);
        b.Entity<Invoice>().HasIndex(x => x.Number).IsUnique();
        b.Entity<Payment>().Property(x => x.TrxId).HasMaxLength(128);
        b.Entity<Payment>().HasIndex(x => x.TrxId).IsUnique();
        // SQL Server uses datetime2; preserve UTC kind after materialization.
        foreach (var entity in b.Model.GetEntityTypes())
            foreach (var prop in entity.GetProperties())
                if (prop.ClrType == typeof(DateTime))
                    prop.SetValueConverter(new Microsoft.EntityFrameworkCore.Storage.ValueConversion.ValueConverter<DateTime,DateTime>(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc)));
                else if (prop.ClrType == typeof(DateTime?))
                    prop.SetValueConverter(new Microsoft.EntityFrameworkCore.Storage.ValueConversion.ValueConverter<DateTime?,DateTime?>(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : null));
    }
}
