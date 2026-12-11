namespace CafeManagementApi.Settings;

public sealed class BookingSettings
{
    public const string SectionName = "Booking";

    public int OpeningHour { get; set; } = 10;

    public int ClosingHour { get; set; } = 23;

    public int PendingExpiryMinutes { get; set; } = 10;

    public int RefundCutoffMinutes { get; set; } = 30;
}