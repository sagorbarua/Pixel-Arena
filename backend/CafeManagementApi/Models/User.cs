using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string GoogleId { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? FullName { get; set; }

    [MaxLength(50)]
    public string? Username { get; set; }

    public string? PasswordHash { get; set; }

    [MaxLength(30)]
    public string? Gender { get; set; }

    public int? Age { get; set; }

    [MaxLength(15)]
    public string? PhoneNumber { get; set; }

    public string Role { get; set; } = "Customer";

    public bool IsProfileComplete { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
