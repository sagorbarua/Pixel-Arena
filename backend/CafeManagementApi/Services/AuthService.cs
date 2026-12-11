using CafeManagementApi.Data;
using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Models;
using CafeManagementApi.Security;
using CafeManagementApi.Settings;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CafeManagementApi.Services;

public sealed class AuthService
{
    private readonly ApplicationDbContext _context;
    private readonly GoogleSettings _googleSettings;
    private readonly JwtService _jwtService;
    private readonly IPasswordHasher<User> _passwordHasher;

    public AuthService(
        ApplicationDbContext context,
        IOptions<GoogleSettings> googleSettings,
        JwtService jwtService,
        IPasswordHasher<User> passwordHasher)
    {
        _context = context;
        _googleSettings = googleSettings.Value;
        _jwtService = jwtService;
        _passwordHasher = passwordHasher;
    }

    // Verify Google identity.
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
                    validationSettings);

            if (!payload.EmailVerified ||
                string.IsNullOrWhiteSpace(payload.Subject) ||
                string.IsNullOrWhiteSpace(payload.Email))
            {
                return null;
            }

            return new GoogleUserIdentity(
                payload.Subject,
                payload.Email,
                payload.Name);
        }
        catch (InvalidJwtException)
        {
            return null;
        }
    }

    // Login or create a new Google account.
    public async Task<AuthResponseDto> GoogleLoginAsync(
        GoogleLoginDto request,
        CancellationToken cancellationToken = default)
    {
        var identity = await VerifyGoogleTokenAsync(
            request.IdToken);

        if (identity is null)
        {
            throw new AuthException(
                "Invalid Google credentials.",
                StatusCodes.Status401Unauthorized);
        }

        var email = identity.Email.Trim().ToLowerInvariant();

        if (email.Length > 150 ||
            identity.GoogleId.Length > 100)
        {
            throw new AuthException(
                "Unsupported Google account information.",
                StatusCodes.Status400BadRequest);
        }

        var user = await _context.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                u => u.GoogleId == identity.GoogleId,
                cancellationToken);

        if (user is not null)
        {
            return CreateAuthResponse(user);
        }

        var emailExists = await _context.Users
            .AnyAsync(
                u => u.Email == email,
                cancellationToken);

        if (emailExists)
        {
            throw new AuthException(
                "This Google account cannot be linked automatically.",
                StatusCodes.Status409Conflict);
        }

        user = new User
        {
            GoogleId = identity.GoogleId,
            Email = email,
            Role = AuthConstants.CustomerRole,
            IsProfileComplete = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);

        try
        {
            await _context.SaveChangesAsync(
                cancellationToken);
        }
        catch (DbUpdateException exception)
            when (IsUniqueConstraintViolation(exception))
        {
            _context.Entry(user).State = EntityState.Detached;

            // Another simultaneous login may have created
            // the same Google account.
            var existingUser = await _context.Users
                .AsNoTracking()
                .SingleOrDefaultAsync(
                    u => u.GoogleId == identity.GoogleId,
                    cancellationToken);

            if (existingUser is not null)
            {
                return CreateAuthResponse(existingUser);
            }

            throw new AuthException(
                "The account conflicts with an existing account.",
                StatusCodes.Status409Conflict);
        }

        return CreateAuthResponse(user);
    }

    // Complete the mandatory customer profile.
    public async Task<AuthResponseDto> CompleteProfileAsync(
        int userId,
        CompleteProfileDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                u => u.Id == userId,
                cancellationToken);

        if (user is null)
        {
            throw new AuthException(
                "User account not found.",
                StatusCodes.Status404NotFound);
        }

        if (user.IsProfileComplete)
        {
            throw new AuthException(
                "Profile is already complete.",
                StatusCodes.Status409Conflict);
        }

        var username = request.Username
            .Trim()
            .ToLowerInvariant();

        var fullName = request.FullName.Trim();

        if (fullName.Length < 2)
        {
            throw new AuthException(
                "Enter a valid full name.",
                StatusCodes.Status400BadRequest);
        }

        var usernameExists = await _context.Users
            .AnyAsync(
                u => u.Username == username &&
                     u.Id != userId,
                cancellationToken);

        if (usernameExists)
        {
            throw new AuthException(
                "Username is already taken.",
                StatusCodes.Status409Conflict);
        }

        var phoneNumber = request.PhoneNumber.Trim();

        if (phoneNumber.StartsWith("+880"))
        {
            phoneNumber = "0" + phoneNumber[4..];
        }

        var passwordHash = _passwordHasher.HashPassword(
            user,
            request.Password);

        try
        {
            // Atomic update prevents concurrent requests
            // from completing the same profile twice.
            var affectedRows = await _context.Users
                .Where(u =>
                    u.Id == userId &&
                    !u.IsProfileComplete)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(u => u.FullName, fullName)
                    .SetProperty(u => u.Username, username)
                    .SetProperty(u => u.PasswordHash, passwordHash)
                    .SetProperty(u => u.Gender, request.Gender)
                    .SetProperty(u => u.Age, request.Age)
                    .SetProperty(u => u.PhoneNumber, phoneNumber)
                    .SetProperty(u => u.IsProfileComplete, true),
                    cancellationToken);

            if (affectedRows == 0)
            {
                throw new AuthException(
                    "Profile has already been completed.",
                    StatusCodes.Status409Conflict);
            }
        }
        catch (SqlException exception)
            when (exception.Number is 2601 or 2627)
        {
            throw new AuthException(
                "Username is already taken.",
                StatusCodes.Status409Conflict);
        }

        var completedUser = await _context.Users
            .AsNoTracking()
            .SingleAsync(
                u => u.Id == userId,
                cancellationToken);

        return CreateAuthResponse(completedUser);
    }

    // Create a safe authentication response.
    private AuthResponseDto CreateAuthResponse(User user)
    {
        var requiresProfile = !user.IsProfileComplete;

        var token = requiresProfile
            ? _jwtService.GenerateProfileToken(user)
            : _jwtService.GenerateAccessToken(user);

        var userResponse = new UserResponseDto(
            user.Id,
            user.Email,
            user.FullName,
            user.Username,
            requiresProfile ? null : user.Role,
            user.IsProfileComplete);

        return new AuthResponseDto(
            token,
            "Bearer",
            requiresProfile,
            userResponse);
    }

    private static bool IsUniqueConstraintViolation(
        DbUpdateException exception)
    {
        return exception.InnerException is SqlException
        {
            Number: 2601 or 2627
        };
    }
}