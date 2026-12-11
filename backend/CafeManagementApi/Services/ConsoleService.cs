using CafeManagementApi.Data;
using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace CafeManagementApi.Services;

public sealed class ConsoleService
{
    private readonly ApplicationDbContext _context;

    public ConsoleService(ApplicationDbContext context)
    {
        _context = context;
    }

    // READ: Retrieve all active consoles.
    public async Task<IReadOnlyList<ConsoleResponseDto>>
        GetAllAsync(
            CancellationToken cancellationToken = default)
    {
        var consoles = await _context.Consoles
            .AsNoTracking()
            .OrderBy(c => c.Id)
            .ToListAsync(cancellationToken);

        return consoles
            .Select(MapToResponse)
            .ToList();
    }

    // READ: Retrieve a single console.
    public async Task<ConsoleResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var console = await _context.Consoles
            .AsNoTracking()
            .SingleOrDefaultAsync(
                c => c.Id == id,
                cancellationToken);

        if (console is null)
        {
            throw new ConsoleException(
                "Console not found.",
                StatusCodes.Status404NotFound);
        }

        return MapToResponse(console);
    }

    // CREATE: Add a new gaming station.
    public async Task<ConsoleResponseDto> CreateAsync(
        CreateConsoleDto request,
        CancellationToken cancellationToken = default)
    {
        var name = request.Name.Trim();
        var consoleType = request.ConsoleType.Trim();

        var status = ValidateConsole(
            name,
            consoleType,
            request.Status);

        var nameExists = await _context.Consoles
            .AnyAsync(
                c => c.Name == name,
                cancellationToken);

        if (nameExists)
        {
            throw new ConsoleException(
                "A console with this name already exists.",
                StatusCodes.Status409Conflict);
        }

        var console = new ConsoleStation
        {
            Name = name,
            ConsoleType = consoleType,
            Status = status,

            MaintenanceReason = NormalizeMaintenanceReason(
                status,
                request.MaintenanceReason),

            IsDeleted = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Consoles.Add(console);

        await SaveChangesAsync(cancellationToken);

        return MapToResponse(console);
    }

    // UPDATE: Modify an existing gaming station.
    public async Task<ConsoleResponseDto> UpdateAsync(
        int id,
        UpdateConsoleDto request,
        CancellationToken cancellationToken = default)
    {
        var console = await _context.Consoles
            .SingleOrDefaultAsync(
                c => c.Id == id,
                cancellationToken);

        if (console is null)
        {
            throw new ConsoleException(
                "Console not found.",
                StatusCodes.Status404NotFound);
        }

        var name = request.Name.Trim();
        var consoleType = request.ConsoleType.Trim();

        var status = ValidateConsole(
            name,
            consoleType,
            request.Status);

        // Reject updates based on outdated console data.
        if (!console.RowVersion.SequenceEqual(
                request.RowVersion))
        {
            throw new ConsoleException(
                "The console has been modified. " +
                "Refresh the data and try again.",
                StatusCodes.Status409Conflict);
        }

        var nameExists = await _context.Consoles
            .AnyAsync(
                c => c.Name == name && c.Id != id,
                cancellationToken);

        if (nameExists)
        {
            throw new ConsoleException(
                "A console with this name already exists.",
                StatusCodes.Status409Conflict);
        }

        console.Name = name;
        console.ConsoleType = consoleType;
        console.Status = status;

        console.MaintenanceReason =
            NormalizeMaintenanceReason(
                status,
                request.MaintenanceReason);

        console.UpdatedAt = DateTime.UtcNow;

        await SaveChangesAsync(cancellationToken);

        return MapToResponse(console);
    }

    // DELETE: Soft-delete a gaming station.
    public async Task DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var console = await _context.Consoles
            .SingleOrDefaultAsync(
                c => c.Id == id,
                cancellationToken);

        if (console is null)
        {
            throw new ConsoleException(
                "Console not found.",
                StatusCodes.Status404NotFound);
        }

        console.IsDeleted = true;

        console.Status = ConsoleStatus.Unavailable;

        console.MaintenanceReason = null;

        console.UpdatedAt = DateTime.UtcNow;

        await SaveChangesAsync(cancellationToken);
    }

    // Shared business validation.
    private static ConsoleStatus ValidateConsole(
        string name,
        string consoleType,
        ConsoleStatus? status)
    {
        if (name.Length is < 2 or > 100)
        {
            throw new ConsoleException(
                "Console name must contain 2–100 characters.",
                StatusCodes.Status400BadRequest);
        }

        if (consoleType.Length is < 2 or > 50)
        {
            throw new ConsoleException(
                "Console type must contain 2–50 characters.",
                StatusCodes.Status400BadRequest);
        }

        if (status is null ||
            !Enum.IsDefined(status.Value))
        {
            throw new ConsoleException(
                "Invalid console status.",
                StatusCodes.Status400BadRequest);
        }

        return status.Value;
    }

    // Retain maintenance notes only for maintenance status.
    private static string? NormalizeMaintenanceReason(
        ConsoleStatus status,
        string? reason)
    {
        if (status != ConsoleStatus.Maintenance ||
            string.IsNullOrWhiteSpace(reason))
        {
            return null;
        }

        var normalizedReason = reason.Trim();

        if (normalizedReason.Length > 250)
        {
            throw new ConsoleException(
                "Maintenance reason cannot exceed 250 characters.",
                StatusCodes.Status400BadRequest);
        }

        return normalizedReason;
    }

    // Handle expected database conflicts.
    private async Task SaveChangesAsync(
        CancellationToken cancellationToken)
    {
        try
        {
            await _context.SaveChangesAsync(
                cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ConsoleException(
                "The console has been modified by another " +
                "request. Refresh and try again.",
                StatusCodes.Status409Conflict);
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is SqlException
            {
                Number: 2601 or 2627
            })
        {
            throw new ConsoleException(
                "A console with this name already exists.",
                StatusCodes.Status409Conflict);
        }
    }

    // Convert a database entity into a safe API response.
    private static ConsoleResponseDto MapToResponse(
        ConsoleStation console)
    {
        return new ConsoleResponseDto(
            console.Id,
            console.Name,
            console.ConsoleType,
            console.Status,
            console.MaintenanceReason,

            !console.IsDeleted &&
            console.Status == ConsoleStatus.Available,

            console.CreatedAt,
            console.UpdatedAt,
            console.RowVersion);
    }
}