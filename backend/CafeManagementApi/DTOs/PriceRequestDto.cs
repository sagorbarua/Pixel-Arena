using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.DTOs;

public class PriceRequestDto
{
    [Range(1, 4)]
    public int NumberOfPlayers { get; set; }

    [Range(1, 5)]
    public int DurationHours { get; set; }
}
