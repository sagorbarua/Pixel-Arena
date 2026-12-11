namespace CafeManagementApi.DTOs;

public sealed record AuthResponseDto(
    string Token,
    string TokenType,
    bool RequiresProfileCompletion,
    UserResponseDto User
);