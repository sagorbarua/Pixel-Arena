using CafeManagementApi.Data;
using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace CafeManagementApi.Services;

public sealed class PricingService
{
    private readonly ApplicationDbContext _context;

    public PricingService(ApplicationDbContext context)
    {
        _context = context;
    }

    // Retrieve all configured hourly rates
    public async Task<IReadOnlyList<PricingResponseDto>>
        GetAllAsync(
            CancellationToken cancellationToken = default)
    {
        return await _context.PricingRules
            .AsNoTracking()
            .OrderBy(p => p.NumberOfPlayers)
            .Select(p => new PricingResponseDto(
                p.NumberOfPlayers,
                p.HourlyRate))
            .ToListAsync(cancellationToken);
    }

    // Retrieve the hourly rate for a player count
    public async Task<decimal> GetHourlyRateAsync(
        int numberOfPlayers,
        CancellationToken cancellationToken = default)
    {
        if (numberOfPlayers is < 1 or > 4)
        {
            throw new BookingException(
                "Number of players must be between 1 and 4.",
                StatusCodes.Status400BadRequest);
        }

        var rule = await _context.PricingRules
            .AsNoTracking()
            .SingleOrDefaultAsync(
                p => p.NumberOfPlayers == numberOfPlayers,
                cancellationToken);

        if (rule is null || rule.HourlyRate <= 0)
        {
            throw new BookingException(
                "Pricing is currently unavailable.",
                StatusCodes.Status503ServiceUnavailable);
        }

        return rule.HourlyRate;
    }
}