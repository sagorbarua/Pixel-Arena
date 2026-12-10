namespace CafeManagementApi.Models;

public sealed record GoogleUserIdentity(
    string GoogleId,
    string Email,
    string? FullName
);
