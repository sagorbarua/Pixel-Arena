namespace PixelArena.Api.Models;
public enum ConsoleStatus { Available, Maintenance, Unavailable }
public enum BookingStatus { Pending, Confirmed, Cancelled, Expired, Completed }
public enum PaymentStatus { Pending, Success, Failed, Cancelled }
public enum RefundStatus { None, Requested, Refunded, Failed }
public class User {
    public int UserId { get; set; }
    public string Email { get; set; } = "";
    public string? GoogleId { get; set; }
    public string? Username { get; set; }
    public string FullName { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Gender { get; set; } = "";
    public int Age { get; set; }
    public string Role { get; set; } = "Customer";
    public bool ProfileComplete { get; set; }
}
public class ConsoleStation {
    public int ConsoleId { get; set; }
    public string Name { get; set; } = "";
    public string ConsoleType { get; set; } = "";
    public ConsoleStatus Status { get; set; }
    public string? MaintenanceReason { get; set; }
}
public class PricingRule {
    public int NumberOfPlayers { get; set; }
    public decimal HourlyRate { get; set; }
}
public class Booking {
    public int BookingId { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public int ConsoleId { get; set; }
    public ConsoleStation Console { get; set; } = null!;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public int NumberOfPlayers { get; set; }
    public int DurationHours { get; set; }
    public decimal HourlyRate { get; set; }
    public decimal TotalAmount { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.Pending;
    public DateTime CreatedAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}
public class Payment {
    public int PaymentId { get; set; }
    public int BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public decimal Amount { get; set; }
    public string? GatewayPaymentId { get; set; }
    public string? TrxId { get; set; }
    public string? CheckoutUrl { get; set; }
    public PaymentStatus Status { get; set; }
    public RefundStatus RefundStatus { get; set; }
    public string? RefundReference { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public Invoice? Invoice { get; set; }
}
public class Invoice {
    public int InvoiceId { get; set; }
    public int PaymentId { get; set; }
    public Payment Payment { get; set; } = null!;
    public DateTime IssuedAt { get; set; }
    public string Number { get; set; } = "";
}
