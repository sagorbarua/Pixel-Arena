using CafeManagementApi.Enums;

namespace CafeManagementApi.DTOs;

public class BookingResponseDto
{
    public int BookingId { get; set; }

    public int ConsoleId { get; set; }

    public int UserId { get; set; }

    public DateTime StartTime { get; set; }

    public DateTime EndTime { get; set; }

    public int NumberOfPlayers { get; set; }

    public int DurationHours { get; set; }

    public decimal HourlyRate { get; set; }

    public decimal TotalAmount { get; set; }

    public BookingStatus Status { get; set; }

    public DateTime ExpiresAt { get; set; }
}
