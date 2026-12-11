using System.Globalization;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using CafeManagementApi.Models;
using CafeManagementApi.Security;
using CafeManagementApi.Settings;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace CafeManagementApi.Services;

public sealed class JwtService
{
    private readonly JwtSettings _settings;
    private readonly SigningCredentials _signingCredentials;

    public JwtService(IOptions<JwtSettings> options)
    {
        _settings = options.Value;

        var signingKey = new SymmetricSecurityKey(
            Convert.FromBase64String(_settings.Key));

        _signingCredentials = new SigningCredentials(
            signingKey,
            SecurityAlgorithms.HmacSha256);
    }

    public string GenerateAccessToken(User user)
    {
        if (!user.IsProfileComplete)
        {
            throw new InvalidOperationException(
                "Profile completion is required.");
        }

        if (user.Role != AuthConstants.AdminRole &&
            user.Role != AuthConstants.CustomerRole)
        {
            throw new InvalidOperationException(
                "Invalid user role.");
        }

        var claims = CreateBaseClaims(
            user,
            AuthConstants.AccessTokenPurpose);

        claims.Add(new Claim("role", user.Role));

        return GenerateToken(
            claims,
            _settings.ExpiryMinutes);
    }

    public string GenerateProfileToken(User user)
    {
        if (user.IsProfileComplete)
        {
            throw new InvalidOperationException(
                "The user profile is already complete.");
        }

        var claims = CreateBaseClaims(
            user,
            AuthConstants.ProfileTokenPurpose);

        return GenerateToken(
            claims,
            _settings.ProfileTokenExpiryMinutes);
    }

    private static List<Claim> CreateBaseClaims(
        User user,
        string purpose)
    {
        return new List<Claim>
        {
            new(
                JwtRegisteredClaimNames.Sub,
                user.Id.ToString(CultureInfo.InvariantCulture)),

            new(
                JwtRegisteredClaimNames.Jti,
                Guid.NewGuid().ToString()),

            new(
                AuthConstants.TokenPurposeClaim,
                purpose)
        };
    }

    private string GenerateToken(
        IEnumerable<Claim> claims,
        int expiryMinutes)
    {
        var now = DateTime.UtcNow;

        var token = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            notBefore: now,
            expires: now.AddMinutes(expiryMinutes),
            signingCredentials: _signingCredentials);

        return new JwtSecurityTokenHandler()
            .WriteToken(token);
    }
}
