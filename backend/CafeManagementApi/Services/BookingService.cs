using System.Data;
using CafeManagementApi.Data;
using CafeManagementApi.DTOs;
using CafeManagementApi.Enums;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Models;
using CafeManagementApi.Settings;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CafeManagementApi.Services;

public sealed class BookingService : IBookingService
{
    private readonly ApplicationDbContext _context;
    private readonly PricingService _pricingService;
    private readonly BookingSettings _settings;

    private static readonly TimeZoneInfo BangladeshTimeZone =
        TimeZoneInfo.FindSystemTimeZoneById("Asia/Dhaka");

    public BookingService(
        ApplicationDbContext context,
        PricingService pricingService,
        IOptions<BookingSettings> options)
    {
        _context = context;
        _pricingService = pricingService;
        _settings = options.Value;
    }

    // ==========================================
    // CREATE BOOKING
    // ==========================================

    public async Task<BookingResponseDto> CreateAsync(
        int userId,
        CreateBookingDto request,
        CancellationToken cancellationToken = default)
    {
        // Validate the requested start time
        if (request.StartTime is null)
        {
            throw new BookingException(
                "Booking start time is required.",
                StatusCodes.Status400BadRequest);
        }

        // Validate duration and player count
        if (request.DurationHours is < 1 or > 5 ||
            request.NumberOfPlayers is < 1 or > 4)
        {
            throw new BookingException(
                "Invalid booking duration or player count.",
                StatusCodes.Status400BadRequest);
        }

        // Validate console ID
        if (request.ConsoleId <= 0)
        {
            throw new BookingException(
                "Invalid console ID.",
                StatusCodes.Status400BadRequest);
        }

        // Convert requested start time to UTC
        var startTime = request.StartTime.Value.UtcDateTime;

        var endTime = startTime.AddHours(
            request.DurationHours);

        // Convert UTC to Bangladesh local time
        var localStart = TimeZoneInfo.ConvertTimeFromUtc(
            startTime,
            BangladeshTimeZone);

        var localEnd = TimeZoneInfo.ConvertTimeFromUtc(
            endTime,
            BangladeshTimeZone);

        // Validate cafÃ© operating hours
        ValidateOpeningHours(localStart, localEnd);

        try
        {
            // Prevent simultaneous overlapping reservations
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable,
                    cancellationToken);

            // Retrieve selected gaming station
            var console = await _context.Consoles
                .AsNoTracking()
                .SingleOrDefaultAsync(
                    c => c.Id == request.ConsoleId,
                    cancellationToken);

            if (console is null)
            {
                throw new BookingException(
                    "Gaming station not found.",
                    StatusCodes.Status404NotFound);
            }

            // Check console availability
            if (console.Status != ConsoleStatus.Available)
            {
                throw new BookingException(
                    "This gaming station is unavailable.",
                    StatusCodes.Status409Conflict);
            }

            var now = DateTime.UtcNow;

            // Prevent bookings in the past
            if (startTime <= now)
            {
                throw new BookingException(
                    "Booking must start in the future.",
                    StatusCodes.Status400BadRequest);
            }

            // Check overlapping bookings
            var hasOverlap = await GetBlockingBookings(
                    request.ConsoleId,
                    now)
                .AnyAsync(
                    b => startTime < b.EndTime &&
                         endTime > b.StartTime,
                    cancellationToken);

            if (hasOverlap)
            {
                throw new BookingException(
                    "The selected time is already reserved.",
                    StatusCodes.Status409Conflict);
            }

            // Retrieve the hourly rate from the database
            var hourlyRate =
                await _pricingService.GetHourlyRateAsync(
                    request.NumberOfPlayers,
                    cancellationToken);

            // Calculate payment expiration time
            var expiresAt = now.AddMinutes(
                _settings.PendingExpiryMinutes);

            // Payment deadline cannot exceed session start
            if (expiresAt > startTime)
            {
                expiresAt = startTime;
            }

            // Create the booking
            var booking = new Booking
            {
                UserId = userId,

                ConsoleId = request.ConsoleId,

                StartTime = startTime,

                EndTime = endTime,

                NumberOfPlayers = request.NumberOfPlayers,

                DurationHours = request.DurationHours,

                HourlyRate = hourlyRate,

                TotalAmount =
                    hourlyRate * request.DurationHours,

                Status = BookingStatus.Pending,

                CreatedAt = now,

                ExpiresAt = expiresAt,

                RefundRequired = false
            };

            _context.Bookings.Add(booking);

            await _context.SaveChangesAsync(
                cancellationToken);

            await transaction.CommitAsync(
                cancellationToken);

            return MapToResponse(booking);
        }
        catch (SqlException exception)
            when (exception.Number == 1205)
        {
            throw CreateConcurrencyException();
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is SqlException
            {
                Number: 1205
            })
        {
            throw CreateConcurrencyException();
        }
    }

    // ==========================================
    // GET AVAILABLE TIME SLOTS
    // ==========================================

    public async Task<IReadOnlyList<TimeSlotDto>>
        GetTimeSlotsAsync(
            int consoleId,
            DateOnly date,
            int durationHours,
            CancellationToken cancellationToken = default)
    {
        // Validate console ID
        if (consoleId <= 0)
        {
            throw new BookingException(
                "Invalid console ID.",
                StatusCodes.Status400BadRequest);
        }

        // Validate booking duration
        if (durationHours is < 1 or > 5)
        {
            throw new BookingException(
                "Duration must be between 1 and 5 hours.",
                StatusCodes.Status400BadRequest);
        }

        var now = DateTime.UtcNow;

        // Get today's date in Bangladesh
        var today = DateOnly.FromDateTime(
            TimeZoneInfo.ConvertTimeFromUtc(
                now,
                BangladeshTimeZone));

        if (date < today)
        {
            throw new BookingException(
                "Cannot retrieve slots for past dates.",
                StatusCodes.Status400BadRequest);
        }

        // Retrieve the selected console
        var console = await _context.Consoles
            .AsNoTracking()
            .SingleOrDefaultAsync(
                c => c.Id == consoleId,
                cancellationToken);

        if (console is null)
        {
            throw new BookingException(
                "Gaming station not found.",
                StatusCodes.Status404NotFound);
        }

        // Calculate opening and closing times
        var localOpening = date.ToDateTime(
            new TimeOnly(_settings.OpeningHour, 0));

        var localClosing = date.ToDateTime(
            new TimeOnly(_settings.ClosingHour, 0));

        var openingUtc = TimeZoneInfo.ConvertTimeToUtc(
            localOpening,
            BangladeshTimeZone);

        var closingUtc = TimeZoneInfo.ConvertTimeToUtc(
            localClosing,
            BangladeshTimeZone);

        // Retrieve reservations for the selected date
        var reservations = await GetBlockingBookings(
                consoleId,
                now)
            .Where(b =>
                b.StartTime < closingUtc &&
                b.EndTime > openingUtc)
            .Select(b => new
            {
                b.StartTime,
                b.EndTime
            })
            .ToListAsync(cancellationToken);

        var slots = new List<TimeSlotDto>();

        // Generate hourly booking slots
        for (var hour = _settings.OpeningHour;
             hour + durationHours <= _settings.ClosingHour;
             hour++)
        {
            var localStart = date.ToDateTime(
                new TimeOnly(hour, 0));

            var localEnd = localStart.AddHours(
                durationHours);

            var startUtc = TimeZoneInfo.ConvertTimeToUtc(
                localStart,
                BangladeshTimeZone);

            var endUtc = TimeZoneInfo.ConvertTimeToUtc(
                localEnd,
                BangladeshTimeZone);

            // Check whether the slot overlaps
            var overlaps = reservations.Any(b =>
                startUtc < b.EndTime &&
                endUtc > b.StartTime);

            // Determine slot availability
            var available =
                console.Status == ConsoleStatus.Available &&
                startUtc > now &&
                !overlaps;

            slots.Add(new TimeSlotDto(
                TimeOnly.FromDateTime(localStart),
                TimeOnly.FromDateTime(localEnd),
                available));
        }

        return slots;
    }

    // ==========================================
    // GET CUSTOMER BOOKING HISTORY
    // ==========================================

    public async Task<IReadOnlyList<BookingResponseDto>>
        GetMyBookingsAsync(
            int userId,
            CancellationToken cancellationToken = default)
    {
        var bookings = await _context.Bookings
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync(cancellationToken);

        return bookings
            .Select(MapToResponse)
            .ToList();
    }

    // ==========================================
    // GET ALL BOOKINGS (ADMIN)
    // ==========================================

    public async Task<IReadOnlyList<AdminBookingResponseDto>>
        GetAdminBookingsAsync(
            CancellationToken cancellationToken = default)
    {
        var bookings = await (
            from booking in _context.Bookings.AsNoTracking()

            join user in _context.Users
                on booking.UserId equals user.Id

            join console in _context.Consoles.IgnoreQueryFilters()
                on booking.ConsoleId equals console.Id

            orderby booking.CreatedAt descending

            select new
            {
                Booking = booking,
                CustomerName = user.FullName
                    ?? user.Username
                    ?? "Unknown",
                ConsoleName = console.Name
            }
        ).ToListAsync(cancellationToken);

        return bookings.Select(item =>
            new AdminBookingResponseDto
            {
                Booking = MapToResponse(item.Booking),
                CustomerName = item.CustomerName,
                ConsoleName = item.ConsoleName
            }
        ).ToList();
    }

    // ==========================================
    // GET SINGLE BOOKING
    // ==========================================

    public async Task<BookingResponseDto> GetByIdAsync(
        int userId,
        int bookingId,
        CancellationToken cancellationToken = default)
    {
        var booking = await _context.Bookings
            .AsNoTracking()
            .SingleOrDefaultAsync(
                b => b.BookingId == bookingId &&
                     b.UserId == userId,
                cancellationToken);

        if (booking is null)
        {
            throw new BookingException(
                "Booking not found.",
                StatusCodes.Status404NotFound);
        }

        return MapToResponse(booking);
    }

    // ==========================================
    // CANCEL BOOKING
    // ==========================================

    public async Task<BookingResponseDto> CancelAsync(
        int userId,
        int bookingId,
        CancellationToken cancellationToken = default)
    {
        // Only retrieve bookings belonging to the customer
        var booking = await _context.Bookings
            .SingleOrDefaultAsync(
                b => b.BookingId == bookingId &&
                     b.UserId == userId,
                cancellationToken);

        if (booking is null)
        {
            throw new BookingException(
                "Booking not found.",
                StatusCodes.Status404NotFound);
        }

        var now = DateTime.UtcNow;

        // Prevent cancellation of expired reservations
        if (booking.Status == BookingStatus.Pending &&
            booking.ExpiresAt <= now)
        {
            throw new BookingException(
                "This booking has expired.",
                StatusCodes.Status409Conflict);
        }

        // Only pending and confirmed bookings can be cancelled
        if (booking.Status != BookingStatus.Pending &&
            booking.Status != BookingStatus.Confirmed)
        {
            throw new BookingException(
                "This booking cannot be cancelled.",
                StatusCodes.Status409Conflict);
        }

        // Prevent cancellation after the session starts
        if (booking.StartTime <= now)
        {
            throw new BookingException(
                "A booking cannot be cancelled after it starts.",
                StatusCodes.Status409Conflict);
        }

        // Calculate refund eligibility
        var minutesBeforeStart =
            (booking.StartTime - now).TotalMinutes;

        booking.RefundRequired =
            booking.Status == BookingStatus.Confirmed &&
            minutesBeforeStart >=
                _settings.RefundCutoffMinutes;

        // Update booking status
        booking.Status = BookingStatus.Cancelled;

        booking.CancelledAt = now;

        try
        {
            await _context.SaveChangesAsync(
                cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw CreateConcurrencyException();
        }

        return MapToResponse(booking);
    }

    // ==========================================
    // GET BLOCKING RESERVATIONS
    // ==========================================

    private IQueryable<Booking> GetBlockingBookings(
        int consoleId,
        DateTime now)
    {
        return _context.Bookings
            .AsNoTracking()
            .Where(b =>
                b.ConsoleId == consoleId &&
                (
                    b.Status == BookingStatus.Confirmed ||
                    (
                        b.Status == BookingStatus.Pending &&
                        b.ExpiresAt > now
                    )
                ));
    }

    // ==========================================
    // VALIDATE OPENING HOURS
    // ==========================================

    private void ValidateOpeningHours(
        DateTime localStart,
        DateTime localEnd)
    {
        var opening = localStart.Date.AddHours(
            _settings.OpeningHour);

        var closing = localStart.Date.AddHours(
            _settings.ClosingHour);

        // Ensure the session stays within opening hours
        if (localStart < opening ||
            localEnd > closing)
        {
            throw new BookingException(
                "Booking must be within cafÃ© opening hours.",
                StatusCodes.Status400BadRequest);
        }

        // Only allow whole-hour booking slots
        if (localStart.TimeOfDay.Ticks %
            TimeSpan.TicksPerHour != 0)
        {
            throw new BookingException(
                "Bookings must start on a whole hour.",
                StatusCodes.Status400BadRequest);
        }
    }

    // ==========================================
    // HANDLE CONCURRENT BOOKING REQUESTS
    // ==========================================

    private static BookingException
        CreateConcurrencyException()
    {
        return new BookingException(
            "Booking availability has changed. " +
            "Refresh and try again.",
            StatusCodes.Status409Conflict);
    }

    // ==========================================
    // MAP BOOKING ENTITY TO RESPONSE DTO
    // ==========================================

    private static BookingResponseDto MapToResponse(Booking booking)
    {
        var status = booking.Status;

        // Display expired status for unpaid bookings.
        if (status == BookingStatus.Pending &&
            booking.ExpiresAt <= DateTime.UtcNow)
        {
            status = BookingStatus.Expired;
        }

        return new BookingResponseDto
        {
            BookingId = booking.BookingId,
            ConsoleId = booking.ConsoleId,
            UserId = booking.UserId,
            StartTime = AsUtc(booking.StartTime),
            EndTime = AsUtc(booking.EndTime),
            NumberOfPlayers = booking.NumberOfPlayers,
            DurationHours = booking.DurationHours,
            HourlyRate = booking.HourlyRate,
            TotalAmount = booking.TotalAmount,
            Status = status,
            CreatedAt = AsUtc(booking.CreatedAt),
            ExpiresAt = AsUtc(booking.ExpiresAt),
            CancelledAt = booking.CancelledAt.HasValue
                ? AsUtc(booking.CancelledAt.Value)
                : null,
            CompletedAt = booking.CompletedAt.HasValue
                ? AsUtc(booking.CompletedAt.Value)
                : null,
            RefundRequired = booking.RefundRequired
        };
    }

    private static DateTime AsUtc(DateTime value)
    {
        return DateTime.SpecifyKind(value, DateTimeKind.Utc);
    }
}