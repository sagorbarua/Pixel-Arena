namespace CafeManagementApi.DTOs;

public class AdminBookingResponseDto
{
    public BookingResponseDto Booking { get; set; } = new();

    public string CustomerName { get; set; } = string.Empty;

    public string ConsoleName { get; set; } = string.Empty;
}