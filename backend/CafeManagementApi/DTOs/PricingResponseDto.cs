namespace CafeManagementApi.DTOs;

public sealed record PricingResponseDto(
    int NumberOfPlayers,
    decimal HourlyRate
);