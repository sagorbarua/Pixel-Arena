namespace CafeManagementApi.DTOs;

public sealed record TimeSlotDto(
    TimeOnly StartTime,
    TimeOnly EndTime,
    bool IsAvailable
);