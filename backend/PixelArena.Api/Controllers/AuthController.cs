using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PixelArena.Api.Contracts;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Services;
namespace PixelArena.Api.Controllers;
[ApiController,Route("api/auth")]
public class AuthController(AuthService auth,IWebHostEnvironment env,IConfiguration config) : ControllerBase {
    [AllowAnonymous,HttpPost("google")] public Task<object> Google(GoogleRequest r)=>auth.Google(r.IdToken);
    [AllowAnonymous,HttpPost("login")] public Task<object> Login(LoginRequest r)=>auth.Login(r);
    [Authorize,HttpPost("complete-profile")] public Task<object> Complete(CompleteProfileRequest r)=>auth.Complete(User.UserId(),r);
    [Authorize(Policy="Complete"),HttpGet("me")] public async Task<UserDto> Me()=>(await auth.Find(User.UserId())).Map();
    [Authorize(Policy="Complete"),HttpPut("profile")] public Task<UserDto> Profile(ProfileRequest r)=>auth.Edit(User.UserId(),r);
    // Local integration-test identity. Never enabled outside Development.
    [AllowAnonymous,HttpPost("dev-google")] public Task<object> DevGoogle([FromBody] DevGoogleRequest r) {
        if(!env.IsDevelopment()|| !config.GetValue<bool>("Auth:EnableDevelopmentLogin")) throw new ApiException(404,"Not found.");
        if(!r.Subject.StartsWith("test-") || !r.Email.EndsWith("@example.test",StringComparison.OrdinalIgnoreCase)) throw new ApiException(400,"Use test-* and @example.test.");
        return auth.External("dev-"+r.Subject,r.Email,r.Name);
    }
    public record DevGoogleRequest(string Subject,string Email,string Name);
}
