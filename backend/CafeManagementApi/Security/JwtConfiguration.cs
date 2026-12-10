using CafeManagementApi.Settings;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;

namespace CafeManagementApi.Security;

public static class JwtConfiguration
{
    public static IServiceCollection AddJwtAuthentication(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var jwtSettings = configuration
            .GetRequiredSection(JwtSettings.SectionName)
            .Get<JwtSettings>()
            ?? throw new InvalidOperationException(
                "JWT configuration is missing.");

        var signingKey = ValidateSettings(jwtSettings);

        services.Configure<JwtSettings>(
            configuration.GetSection(JwtSettings.SectionName));

        services.AddAuthentication(
            JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.MapInboundClaims = false;
                options.IncludeErrorDetails = false;
                options.SaveToken = false;

                options.TokenValidationParameters =
                    new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = jwtSettings.Issuer,

                        ValidateAudience = true,
                        ValidAudience = jwtSettings.Audience,

                        ValidateLifetime = true,
                        RequireExpirationTime = true,

                        RequireSignedTokens = true,
                        ValidateIssuerSigningKey = true,

                        IssuerSigningKey =
                            new SymmetricSecurityKey(signingKey),

                        ValidAlgorithms = new[]
                        {
                            SecurityAlgorithms.HmacSha256
                        },

                        ClockSkew = TimeSpan.FromSeconds(30),

                        NameClaimType = "sub",
                        RoleClaimType = "role"
                    };
            });

        services.AddAuthorization(options =>
        {
            var accessPolicy = new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .RequireClaim(
                    AuthConstants.TokenPurposeClaim,
                    AuthConstants.AccessTokenPurpose)
                .RequireRole(
                    AuthConstants.AdminRole,
                    AuthConstants.CustomerRole)
                .Build();

            options.DefaultPolicy = accessPolicy;
            options.FallbackPolicy = accessPolicy;

            options.AddPolicy(
                AuthConstants.CompleteProfilePolicy,
                policy =>
                {
                    policy.RequireAuthenticatedUser();

                    policy.RequireClaim(
                        AuthConstants.TokenPurposeClaim,
                        AuthConstants.ProfileTokenPurpose);
                });
        });

        return services;
    }

    private static byte[] ValidateSettings(JwtSettings settings)
    {
        if (string.IsNullOrWhiteSpace(settings.Issuer) ||
            string.IsNullOrWhiteSpace(settings.Audience))
        {
            throw new InvalidOperationException(
                "JWT issuer and audience are required.");
        }

        if (settings.ExpiryMinutes is < 1 or > 120 ||
            settings.ProfileTokenExpiryMinutes is < 1 or > 15)
        {
            throw new InvalidOperationException(
                "Invalid JWT expiration configuration.");
        }

        if (string.IsNullOrWhiteSpace(settings.Key))
        {
            throw new InvalidOperationException(
                "JWT signing key is missing.");
        }

        byte[] key;

        try
        {
            key = Convert.FromBase64String(settings.Key);
        }
        catch (FormatException)
        {
            throw new InvalidOperationException(
                "JWT signing key must be valid Base64.");
        }

        if (key.Length < 32)
        {
            throw new InvalidOperationException(
                "JWT signing key must contain at least 32 bytes.");
        }

        return key;
    }
}
