using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.DTOs;

public class CreateBookingDto
{
    [Range(1, int.MaxValue)]
    public int ConsoleId { get; set; }

    [Required]
    public DateTimeOffset? StartTime { get; set; }

    [Range(1, 4)]
    public int NumberOfPlayers { get; set; }

    [Range(1, 5)]
    public int DurationHours { get; set; }
}
