using System.ComponentModel.DataAnnotations;
using CafeManagementApi.Models;

namespace CafeManagementApi.DTOs;

public sealed class CreateConsoleDto
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(50, MinimumLength = 2)]
    public string ConsoleType { get; set; } = string.Empty;

    [Required]
    [EnumDataType(typeof(ConsoleStatus))]
    public ConsoleStatus? Status { get; set; }

    [StringLength(250)]
    public string? MaintenanceReason { get; set; }
}