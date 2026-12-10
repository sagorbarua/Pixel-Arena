using CafeManagementApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CafeManagementApi.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        var users = modelBuilder.Entity<User>();

        users.HasIndex(user => user.Email).IsUnique();
        users.HasIndex(user => user.GoogleId).IsUnique();

        // Users may not have a username until profile completion.
        users.HasIndex(user => user.Username)
            .IsUnique()
            .HasFilter("[Username] IS NOT NULL");
    }
}
