using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using CafeManagementApi.Models.Enums;

namespace CafeManagementApi.Models.Models
{
    public class Booking
    {
        [Key]
        public int BookingId { get; set; }

        public int UserId { get; set; }

        public int ConsoleId { get; set; }

        public DateTime StartTime { get; set; }

        public DateTime EndTime { get; set; }

        [Range(1, 4)]
        public int NumberOfPlayers { get; set; }

        [Range(1, 5)]
        public int DurationHours { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal HourlyRate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        public BookingStatus Status { get; set; }
            = BookingStatus.Pending;

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public DateTime ExpiresAt { get; set; }
            = DateTime.UtcNow.AddMinutes(10);
    }
}