using CafeManagementApi.Data;
using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Security;
using CafeManagementApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CafeManagementApi.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly ApplicationDbContext _context;

    public AuthController(
        AuthService authService,
        ApplicationDbContext context)
    {
        _authService = authService;
        _context = context;
    }

    // Authenticate a Google account.
    [HttpPost("google")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponseDto>> GoogleLogin(
        [FromBody] GoogleLoginDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            var response = await _authService.GoogleLoginAsync(
                request,
                cancellationToken);

            return Ok(response);
        }
        catch (AuthException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // Complete a newly registered user's profile.
    [HttpPost("complete-profile")]
    [Authorize(Policy = AuthConstants.CompleteProfilePolicy)]
    public async Task<ActionResult<AuthResponseDto>> CompleteProfile(
        [FromBody] CompleteProfileDto request,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        try
        {
            var response =
                await _authService.CompleteProfileAsync(
                    userId,
                    request,
                    cancellationToken);

            return Ok(response);
        }
        catch (AuthException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // Retrieve the currently authenticated user.
    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserResponseDto>> GetCurrentUser(
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        var user = await _context.Users
            .AsNoTracking()
            .Where(u => u.Id == userId && u.IsProfileComplete)
            .Select(u => new UserResponseDto(
                u.Id,
                u.Email,
                u.FullName,
                u.Username,
                u.Role,
                u.IsProfileComplete))
            .SingleOrDefaultAsync(cancellationToken);

        if (user is null)
        {
            return Unauthorized();
        }

        return Ok(user);
    }

    // Verify Admin authorization.
    [HttpGet("admin-test")]
    [Authorize]
    [Authorize(Roles = AuthConstants.AdminRole)]
    public IActionResult AdminTest()
    {
        return Ok(new
        {
            Message = "Admin access granted."
        });
    }

    // Verify Customer authorization.
    [HttpGet("customer-test")]
    [Authorize]
    [Authorize(Roles = AuthConstants.CustomerRole)]
    public IActionResult CustomerTest()
    {
        return Ok(new
        {
            Message = "Customer access granted."
        });
    }

    // Extract the user ID from the validated JWT.
    private bool TryGetUserId(out int userId)
    {
        return int.TryParse(
            User.FindFirst("sub")?.Value,
            out userId) && userId > 0;
    }
}