using CafeManagementApi.DTOs;

namespace CafeManagementApi.Services;

public interface IBookingService
{
    // Create a new booking
    Task<BookingResponseDto> CreateAsync(
        int userId,
        CreateBookingDto request,
        CancellationToken cancellationToken = default);

    // Retrieve available time slots
    Task<IReadOnlyList<TimeSlotDto>> GetTimeSlotsAsync(
        int consoleId,
        DateOnly date,
        int durationHours,
        CancellationToken cancellationToken = default);

    // Retrieve customer's booking history
    Task<IReadOnlyList<BookingResponseDto>> GetMyBookingsAsync(
        int userId,
        CancellationToken cancellationToken = default);

    // Retrieve a specific booking
    Task<BookingResponseDto> GetByIdAsync(
        int userId,
        int bookingId,
        CancellationToken cancellationToken = default);

    // Cancel an existing booking
    Task<BookingResponseDto> CancelAsync(
        int userId,
        int bookingId,
        CancellationToken cancellationToken = default);

        Task<IReadOnlyList<AdminBookingResponseDto>>
    GetAdminBookingsAsync(
        CancellationToken cancellationToken = default);
}