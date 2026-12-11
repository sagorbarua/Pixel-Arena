using CafeManagementApi.Enums;

namespace CafeManagementApi.DTOs;

public class BookingResponseDto
{
    // Booking identification
    public int BookingId { get; set; }

    public int ConsoleId { get; set; }

    public int UserId { get; set; }

    // Session schedule
    public DateTime StartTime { get; set; }

    public DateTime EndTime { get; set; }

    // Booking details
    public int NumberOfPlayers { get; set; }

    public int DurationHours { get; set; }

    // Pricing details
    public decimal HourlyRate { get; set; }

    public decimal TotalAmount { get; set; }

    // Current booking status
    public BookingStatus Status { get; set; }

    // Booking lifecycle timestamps
    public DateTime CreatedAt { get; set; }

    public DateTime ExpiresAt { get; set; }

    public DateTime? CancelledAt { get; set; }

    public DateTime? CompletedAt { get; set; }

    // Refund processing indicator
    public bool RefundRequired { get; set; }
}