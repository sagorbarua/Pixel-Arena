using System.ComponentModel.DataAnnotations;

namespace CafeManagementApi.DTOs;

public sealed class GoogleLoginDto
{
    [Required(ErrorMessage = "Google ID token is required.")]
    [StringLength(8192)]
    public string IdToken { get; set; } = string.Empty;
}
