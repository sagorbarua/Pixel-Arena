using PixelArena.Api.Models;
namespace PixelArena.Api.Contracts;
public record UserDto(int UserId,string Email,string? Username,string FullName,string Phone,string Gender,int Age,string Role,bool ProfileComplete);
public record ConsoleDto(int ConsoleId,string Name,string ConsoleType,ConsoleStatus Status,string? MaintenanceReason);
public record BookingDto(int BookingId,int UserId,string CustomerName,int ConsoleId,string ConsoleName,DateTime StartTime,DateTime EndTime,int NumberOfPlayers,int DurationHours,decimal HourlyRate,decimal TotalAmount,BookingStatus Status,DateTime ExpiresAt,DateTime ServerTime);
public record PaymentDto(int PaymentId,int BookingId,string CustomerName,string ConsoleName,int NumberOfPlayers,int DurationHours,decimal Amount,string? TrxId,PaymentStatus Status,RefundStatus RefundStatus,DateTime CreatedAt,DateTime? PaidAt,string? InvoiceNumber,string? CheckoutUrl);
public static class Dto {
    public static UserDto Map(this User x) => new(x.UserId,x.Email,x.Username,x.FullName,x.Phone,x.Gender,x.Age,x.Role,x.ProfileComplete);
    public static ConsoleDto Map(this ConsoleStation x) => new(x.ConsoleId,x.Name,x.ConsoleType,x.Status,x.MaintenanceReason);
    public static BookingDto Map(this Booking x) => new(x.BookingId,x.UserId,x.User.FullName,x.ConsoleId,x.Console.Name,x.StartTime,x.EndTime,x.NumberOfPlayers,x.DurationHours,x.HourlyRate,x.TotalAmount,x.Status,x.ExpiresAt,DateTime.UtcNow);
    public static PaymentDto Map(this Payment x) => new(x.PaymentId,x.BookingId,x.Booking.User.FullName,x.Booking.Console.Name,x.Booking.NumberOfPlayers,x.Booking.DurationHours,x.Amount,x.TrxId,x.Status,x.RefundStatus,x.CreatedAt,x.PaidAt,x.Invoice?.Number,x.CheckoutUrl);
}
