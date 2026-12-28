using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Security;
using CafeManagementApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CafeManagementApi.Controllers;

[ApiController]
[Route("api/bookings")]
[Authorize]
public sealed class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;

    // Dependency injection
    public BookingsController(
        IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    // ==========================================
    // GET AVAILABLE TIME SLOTS
    // ==========================================

    [HttpGet("slots")]
    public async Task<ActionResult<IReadOnlyList<TimeSlotDto>>>
        GetTimeSlots(
            [FromQuery] int consoleId,
            [FromQuery] DateOnly? date,
            [FromQuery] int durationHours,
            CancellationToken cancellationToken)
    {
        if (consoleId <= 0 || date is null)
        {
            return BadRequest(
                "Console ID and date are required.");
        }

        try
        {
            var slots = await _bookingService
                .GetTimeSlotsAsync(
                    consoleId,
                    date.Value,
                    durationHours,
                    cancellationToken);

            return Ok(slots);
        }
        catch (BookingException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // ==========================================
    // CREATE BOOKING
    // ==========================================

    [HttpPost]
    [Authorize(Roles = AuthConstants.CustomerRole)]
    public async Task<ActionResult<BookingResponseDto>>
        Create(
            [FromBody] CreateBookingDto request,
            CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        try
        {
            var booking = await _bookingService
                .CreateAsync(
                    userId,
                    request,
                    cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = booking.BookingId },
                booking);
        }
        catch (BookingException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // ==========================================
    // GET CUSTOMER BOOKING HISTORY
    // ==========================================

    [HttpGet("my")]
    [Authorize(Roles = AuthConstants.CustomerRole)]
    public async Task<ActionResult<IReadOnlyList<BookingResponseDto>>>
        GetMyBookings(
            CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        var bookings = await _bookingService
            .GetMyBookingsAsync(
                userId,
                cancellationToken);

        return Ok(bookings);
    }

    // ==========================================
    // GET SINGLE BOOKING
    // ==========================================

    [HttpGet("{id:int:min(1)}")]
    [Authorize(Roles = AuthConstants.CustomerRole)]
    public async Task<ActionResult<BookingResponseDto>>
        GetById(
            int id,
            CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        try
        {
            var booking = await _bookingService
                .GetByIdAsync(
                    userId,
                    id,
                    cancellationToken);

            return Ok(booking);
        }
        catch (BookingException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // ==========================================
    // CANCEL BOOKING
    // ==========================================

    [HttpPost("{id:int:min(1)}/cancel")]
    [Authorize(Roles = AuthConstants.CustomerRole)]
    public async Task<ActionResult<BookingResponseDto>>
        Cancel(
            int id,
            CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        try
        {
            var booking = await _bookingService
                .CancelAsync(
                    userId,
                    id,
                    cancellationToken);

            return Ok(booking);
        }
        catch (BookingException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    [HttpGet("admin")]
    [Authorize(Roles = AuthConstants.AdminRole)]
    public async Task<ActionResult<IReadOnlyList<AdminBookingResponseDto>>>
    GetAdminBookings(
        CancellationToken cancellationToken)
{
    var bookings = await _bookingService
        .GetAdminBookingsAsync(cancellationToken);

    return Ok(bookings);
}



    // ==========================================
    // EXTRACT USER ID FROM JWT TOKEN
    // ==========================================

    private bool TryGetUserId(out int userId)
    {
        return int.TryParse(
            User.FindFirst("sub")?.Value,
            out userId) && userId > 0;
    }
}