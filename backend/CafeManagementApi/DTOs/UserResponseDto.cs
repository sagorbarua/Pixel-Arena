namespace CafeManagementApi.DTOs;

public sealed record UserResponseDto(
    int Id,
    string Email,
    string? FullName,
    string? Username,
    string? Role,
    bool IsProfileComplete
);