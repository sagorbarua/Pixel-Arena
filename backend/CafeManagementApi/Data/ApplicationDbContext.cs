using CafeManagementApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CafeManagementApi.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    // Booking API tables
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<PricingRule> PricingRules => Set<PricingRule>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Existing user configuration
        var users = modelBuilder.Entity<User>();

        users.HasIndex(user => user.Email).IsUnique();
        users.HasIndex(user => user.GoogleId).IsUnique();

        users.HasIndex(user => user.Username)
            .IsUnique()
            .HasFilter("[Username] IS NOT NULL");

        // Booking configuration
        modelBuilder.Entity<Booking>()
            .Property(b => b.HourlyRate)
            .HasPrecision(18, 2);

        modelBuilder.Entity<Booking>()
            .Property(b => b.TotalAmount)
            .HasPrecision(18, 2);

        modelBuilder.Entity<Booking>()
            .HasIndex(b => new
            {
                b.ConsoleId,
                b.StartTime,
                b.EndTime
            });

        // Pricing configuration
        modelBuilder.Entity<PricingRule>()
            .HasIndex(p => p.NumberOfPlayers)
            .IsUnique();

        modelBuilder.Entity<PricingRule>()
            .Property(p => p.HourlyRate)
            .HasPrecision(18, 2);

        // Default pricing data
        modelBuilder.Entity<PricingRule>().HasData(
            new PricingRule
            {
                Id = 1,
                NumberOfPlayers = 1,
                HourlyRate = 130
            },
            new PricingRule
            {
                Id = 2,
                NumberOfPlayers = 2,
                HourlyRate = 150
            },
            new PricingRule
            {
                Id = 3,
                NumberOfPlayers = 3,
                HourlyRate = 180
            },
            new PricingRule
            {
                Id = 4,
                NumberOfPlayers = 4,
                HourlyRate = 200
            }
        );
    }
}