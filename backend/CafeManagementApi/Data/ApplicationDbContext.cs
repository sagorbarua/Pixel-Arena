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

    // Database tables
    public DbSet<User> Users => Set<User>();

    public DbSet<ConsoleStation> Consoles => Set<ConsoleStation>();

    public DbSet<Booking> Bookings => Set<Booking>();

    public DbSet<PricingRule> PricingRules => Set<PricingRule>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure each entity separately
        ConfigureUsers(modelBuilder);
        ConfigureConsoles(modelBuilder);
        ConfigureBookings(modelBuilder);
        ConfigurePricingRules(modelBuilder);
    }

    // ==========================================
    // USER CONFIGURATION
    // ==========================================

    private static void ConfigureUsers(ModelBuilder modelBuilder)
    {
        var users = modelBuilder.Entity<User>();

        users.HasIndex(u => u.Email)
            .IsUnique();

        users.HasIndex(u => u.GoogleId)
            .IsUnique();

        users.HasIndex(u => u.Username)
            .IsUnique()
            .HasFilter("[Username] IS NOT NULL");
    }

    // ==========================================
    // CONSOLE CONFIGURATION
    // ==========================================

    private static void ConfigureConsoles(ModelBuilder modelBuilder)
    {
        var consoles = modelBuilder.Entity<ConsoleStation>();

        consoles.ToTable("Consoles");

        // Prevent duplicate active console names
        consoles.HasIndex(c => c.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        // Exclude soft-deleted consoles from normal queries
        consoles.HasQueryFilter(c => !c.IsDeleted);

        // Store console statuses as readable strings
        consoles.Property(c => c.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        // Protect against concurrent updates
        consoles.Property(c => c.RowVersion)
            .IsRowVersion();

        // Restrict allowed console statuses
        consoles.ToTable(table =>
            table.HasCheckConstraint(
                "CK_Consoles_Status",
                "[Status] IN ('Available', 'Maintenance', 'Unavailable')"
            ));

        SeedConsoles(modelBuilder);
    }

    // ==========================================
    // BOOKING CONFIGURATION
    // ==========================================

    private static void ConfigureBookings(
    ModelBuilder modelBuilder)
{
    var bookings = modelBuilder.Entity<Booking>();

    bookings.ToTable("Bookings");

    bookings.Property(b => b.HourlyRate)
        .HasPrecision(18, 2);

    bookings.Property(b => b.TotalAmount)
        .HasPrecision(18, 2);

    bookings.Property(b => b.Status)
        .HasConversion<string>()
        .HasMaxLength(20)
        .IsRequired();

    bookings.Property(b => b.RowVersion)
        .IsRowVersion();

    // Booking belongs to a customer.
    bookings.HasOne<User>()
        .WithMany()
        .HasForeignKey(b => b.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    // Booking belongs to a gaming station.
    bookings.HasOne<ConsoleStation>()
        .WithMany()
        .HasForeignKey(b => b.ConsoleId)
        .OnDelete(DeleteBehavior.Restrict);

    // Optimize availability queries.
    bookings.HasIndex(b => new
    {
        b.ConsoleId,
        b.StartTime,
        b.EndTime
    });

    // Optimize customer booking history.
    bookings.HasIndex(b => new
    {
        b.UserId,
        b.CreatedAt
    });

    // Optimize background processing.
    bookings.HasIndex(b => new
    {
        b.Status,
        b.ExpiresAt
    });

    bookings.HasIndex(b => new
    {
        b.Status,
        b.EndTime
    });

    // Database-level validation.
    bookings.ToTable(table =>
    {
        table.HasCheckConstraint(
            "CK_Bookings_Players",
            "[NumberOfPlayers] BETWEEN 1 AND 4");

        table.HasCheckConstraint(
            "CK_Bookings_Duration",
            "[DurationHours] BETWEEN 1 AND 5");

        table.HasCheckConstraint(
            "CK_Bookings_TimeRange",
            "[EndTime] > [StartTime]");

        table.HasCheckConstraint(
            "CK_Bookings_Amount",
            "[HourlyRate] > 0 AND " +
            "[TotalAmount] = [HourlyRate] * [DurationHours]");

        table.HasCheckConstraint(
            "CK_Bookings_Status",
            "[Status] IN ('Pending', 'Confirmed', " +
            "'Cancelled', 'Expired', 'Completed')");
    });
}

    // ==========================================
    // PRICING RULE CONFIGURATION
    // ==========================================

    private static void ConfigurePricingRules(
    ModelBuilder modelBuilder)
{
    var pricingRules = modelBuilder.Entity<PricingRule>();

    pricingRules.HasIndex(p => p.NumberOfPlayers)
        .IsUnique();

    pricingRules.Property(p => p.HourlyRate)
        .HasPrecision(18, 2);

    pricingRules.ToTable(table =>
    {
        table.HasCheckConstraint(
            "CK_PricingRules_Players",
            "[NumberOfPlayers] BETWEEN 1 AND 4");

        table.HasCheckConstraint(
            "CK_PricingRules_Rate",
            "[HourlyRate] > 0");
    });

    SeedPricingRules(modelBuilder);
}

    // ==========================================
    // DEFAULT CONSOLE SEED DATA
    // ==========================================

    private static void SeedConsoles(ModelBuilder modelBuilder)
    {
        // Fixed date prevents unnecessary migration changes
        var createdAt = new DateTime(
            2026, 12, 1,
            0, 0, 0,
            DateTimeKind.Utc);

        modelBuilder.Entity<ConsoleStation>().HasData(
            new
            {
                Id = 1,
                Name = "Station 01",
                ConsoleType = "PlayStation 5",
                Status = ConsoleStatus.Available,
                IsDeleted = false,
                CreatedAt = createdAt
            },
            new
            {
                Id = 2,
                Name = "Station 02",
                ConsoleType = "PlayStation 5",
                Status = ConsoleStatus.Available,
                IsDeleted = false,
                CreatedAt = createdAt
            },
            new
            {
                Id = 3,
                Name = "Station 03",
                ConsoleType = "Xbox Series X",
                Status = ConsoleStatus.Available,
                IsDeleted = false,
                CreatedAt = createdAt
            },
            new
            {
                Id = 4,
                Name = "Station 04",
                ConsoleType = "Xbox Series S",
                Status = ConsoleStatus.Maintenance,
                MaintenanceReason = "Controller servicing",
                IsDeleted = false,
                CreatedAt = createdAt
            },
            new
            {
                Id = 5,
                Name = "Station 05",
                ConsoleType = "Nintendo Switch",
                Status = ConsoleStatus.Available,
                IsDeleted = false,
                CreatedAt = createdAt
            },
            new
            {
                Id = 6,
                Name = "Station 06",
                ConsoleType = "PlayStation 4",
                Status = ConsoleStatus.Unavailable,
                IsDeleted = false,
                CreatedAt = createdAt
            }
        );
    }

    // ==========================================
    // DEFAULT PRICING SEED DATA
    // ==========================================

    private static void SeedPricingRules(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PricingRule>().HasData(
            new
            {
                Id = 1,
                NumberOfPlayers = 1,
                HourlyRate = 130m
            },
            new
            {
                Id = 2,
                NumberOfPlayers = 2,
                HourlyRate = 150m
            },
            new
            {
                Id = 3,
                NumberOfPlayers = 3,
                HourlyRate = 180m
            },
            new
            {
                Id = 4,
                NumberOfPlayers = 4,
                HourlyRate = 200m
            }
        );
    }
}