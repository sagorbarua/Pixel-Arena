using System.ComponentModel.DataAnnotations;
using CafeManagementApi.Enums;

namespace CafeManagementApi.Models;

public class Booking
{
    [Key]
    public int BookingId { get; set; }

    // Foreign keys
    public int UserId { get; set; }

    public int ConsoleId { get; set; }

    // Session schedule in UTC
    public DateTime StartTime { get; set; }

    public DateTime EndTime { get; set; }

    // Booking details
    [Range(1, 4)]
    public int NumberOfPlayers { get; set; }

    [Range(1, 5)]
    public int DurationHours { get; set; }

    // Pricing calculated by the backend
    public decimal HourlyRate { get; set; }

    public decimal TotalAmount { get; set; }

    // Current booking status
    public BookingStatus Status { get; set; }
        = BookingStatus.Pending;

    // Booking creation and expiration
    public DateTime CreatedAt { get; set; }
        = DateTime.UtcNow;

    public DateTime ExpiresAt { get; set; }

    // Booking lifecycle timestamps
    public DateTime? CancelledAt { get; set; }

    public DateTime? CompletedAt { get; set; }

    // Indicates whether refund processing is required
    public bool RefundRequired { get; set; }

    // Protects against concurrent database updates
    [Timestamp]
    public byte[] RowVersion { get; set; } = [];
}