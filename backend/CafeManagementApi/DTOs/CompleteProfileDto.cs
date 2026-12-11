using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.DTOs;

public sealed class CompleteProfileDto
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [StringLength(50, MinimumLength = 3)]
    [RegularExpression(
        @"^[a-zA-Z0-9_]+$",
        ErrorMessage = "Username can contain only letters, numbers and underscores.")]
    public string Username { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 12)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [RegularExpression(
        "^(Male|Female|Other|PreferNotToSay)$",
        ErrorMessage = "Please select a valid gender.")]
    public string Gender { get; set; } = string.Empty;

    [Required]
    [Range(10, 120)]
    public int? Age { get; set; }

    [Required]
    [RegularExpression(
        @"^(?:\+8801|01)[3-9][0-9]{8}$",
        ErrorMessage = "Enter a valid Bangladesh mobile number.")]
    public string PhoneNumber { get; set; } = string.Empty;
}