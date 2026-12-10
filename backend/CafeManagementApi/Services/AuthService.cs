using CafeManagementApi.Models;
using CafeManagementApi.Settings;
using Google.Apis.Auth;
using Microsoft.Extensions.Options;

namespace CafeManagementApi.Services;

public sealed class AuthService
{
    private readonly GoogleSettings _googleSettings;

    public AuthService(IOptions<GoogleSettings> googleSettings)
    {
        _googleSettings = googleSettings.Value;
    }

    public async Task<GoogleUserIdentity?> VerifyGoogleTokenAsync(
        string idToken)
    {
        if (string.IsNullOrWhiteSpace(idToken))
        {
            return null;
        }

        var validationSettings =
            new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new[] { _googleSettings.ClientId }
            };

        try
        {
            var payload =
                await GoogleJsonWebSignature.ValidateAsync(
                    idToken,
                    validationSettings
                );

            if (!payload.EmailVerified ||
                string.IsNullOrWhiteSpace(payload.Subject) ||
                string.IsNullOrWhiteSpace(payload.Email))
            {
                return null;
            }

            return new GoogleUserIdentity(
                payload.Subject,
                payload.Email,
                payload.Name
            );
        }
        catch (InvalidJwtException)
        {
            return null;
        }
    }
}
