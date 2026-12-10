namespace CafeManagementApi.Settings;

public sealed class AdminSettings
{
    public const string SectionName = "Admin";

    public bool EnableBootstrap { get; set; }

    public string GoogleId { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;
}