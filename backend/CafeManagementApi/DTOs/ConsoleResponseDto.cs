using CafeManagementApi.Models;

namespace CafeManagementApi.DTOs;

public sealed record ConsoleResponseDto(
    int Id,
    string Name,
    string ConsoleType,
    ConsoleStatus Status,
    string? MaintenanceReason,
    bool IsBookable,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    byte[] RowVersion
);