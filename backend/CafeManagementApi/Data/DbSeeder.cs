using System.Data;
using CafeManagementApi.Security;
using CafeManagementApi.Settings;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CafeManagementApi.Data;

public sealed class DbSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly AdminSettings _settings;
    private readonly ILogger<DbSeeder> _logger;

    public DbSeeder(
        ApplicationDbContext context,
        IOptions<AdminSettings> options,
        ILogger<DbSeeder> logger)
    {
        _context = context;
        _settings = options.Value;
        _logger = logger;
    }

    public async Task SeedAdminAsync(
        CancellationToken cancellationToken = default)
    {
        if (!_settings.EnableBootstrap)
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(_settings.GoogleId) ||
            string.IsNullOrWhiteSpace(_settings.Email))
        {
            throw new InvalidOperationException(
                "Admin bootstrap configuration is incomplete.");
        }

        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                IsolationLevel.Serializable,
                cancellationToken);

        // Do not create another administrator.
        var adminExists = await _context.Users
            .AnyAsync(
                u => u.Role == AuthConstants.AdminRole,
                cancellationToken);

        if (adminExists)
        {
            await transaction.CommitAsync(cancellationToken);
            return;
        }

        var googleId = _settings.GoogleId.Trim();
        var email = _settings.Email.Trim().ToLowerInvariant();

        // Find an already verified and completed account.
        var user = await _context.Users
            .SingleOrDefaultAsync(
                u => u.GoogleId == googleId &&
                     u.Email == email &&
                     u.IsProfileComplete &&
                     u.Role == AuthConstants.CustomerRole,
                cancellationToken);

        if (user is null)
        {
            throw new InvalidOperationException(
                "The configured admin account was not found " +
                "or its profile is incomplete.");
        }

        user.Role = AuthConstants.AdminRole;

        await _context.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        _logger.LogInformation(
            "Initial administrator account configured successfully.");
    }
}