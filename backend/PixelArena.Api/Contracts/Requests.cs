using System.ComponentModel.DataAnnotations;
using PixelArena.Api.Models;
namespace PixelArena.Api.Contracts;
public record GoogleRequest([Required] string IdToken);
public record LoginRequest([Required] string Username, [Required] string Password);
public record ProfileRequest([Required, MaxLength(100)] string FullName,
    [Required, RegularExpression(@"^(?:\+880|880|0)1[3-9][0-9]{8}$")] string Phone,
    [Range(10,120)] int Age, [Required, MaxLength(30)] string Gender);
public record CompleteProfileRequest([Required, MaxLength(100)] string FullName,
    [Required, RegularExpression(@"^[a-zA-Z0-9_.-]{3,50}$")] string Username,
    [Required, MinLength(8), MaxLength(128)] string Password,
    [Required, RegularExpression(@"^(?:\+880|880|0)1[3-9][0-9]{8}$")] string Phone,
    [Range(10,120)] int Age, [Required, MaxLength(30)] string Gender);
public record ConsoleRequest([Required, MaxLength(80)] string Name, [Required, MaxLength(80)] string ConsoleType,
    ConsoleStatus Status = ConsoleStatus.Available, [MaxLength(300)] string? MaintenanceReason = null);
public record CreateBookingRequest([Range(1,int.MaxValue)] int ConsoleId, [Required] DateTimeOffset? StartTime,
    [Range(1,5)] int DurationHours, [Range(1,4)] int NumberOfPlayers);
public record PriceRequest([Range(1,4)] int NumberOfPlayers, [Range(1,5)] int DurationHours);
public record RateRequest([Range(typeof(decimal),"1","100000")] decimal HourlyRate);
