using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.DTOs;

public class CreateBookingDto
{
    // Selected gaming station
    [Range(1, int.MaxValue)]
    public int ConsoleId { get; set; }

    // Booking date, time and timezone offset
    [Required]
    public DateTimeOffset? StartTime { get; set; }

    // Minimum 1 and maximum 4 players
    [Range(1, 4)]
    public int NumberOfPlayers { get; set; }

    // Minimum 1 and maximum 5 hours
    [Range(1, 5)]
    public int DurationHours { get; set; }
}