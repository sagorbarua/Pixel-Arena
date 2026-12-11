using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.Models;

public sealed class ConsoleStation
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string ConsoleType { get; set; } = string.Empty;

    public ConsoleStatus Status { get; set; }
        = ConsoleStatus.Available;

    [MaxLength(250)]
    public string? MaintenanceReason { get; set; }

    public bool IsDeleted { get; set; }

    public DateTime CreatedAt { get; set; }
        = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    [Timestamp]
    public byte[] RowVersion { get; set; } = [];
}