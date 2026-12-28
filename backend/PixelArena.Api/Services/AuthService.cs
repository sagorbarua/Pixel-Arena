using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PixelArena.Api.Contracts;
using PixelArena.Api.Data;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
namespace PixelArena.Api.Services;
public class AuthService(ApplicationDbContext db, IConfiguration c, IPasswordHasher<User> hasher) {
    public object Token(User u) {
        var minutes=c.GetValue<int>(u.ProfileComplete?"Jwt:ExpiryMinutes":"Jwt:ProfileTokenExpiryMinutes");
        var expiration=DateTime.UtcNow.AddMinutes(minutes);
        var claims=new[] { new Claim(ClaimTypes.NameIdentifier,u.UserId.ToString()), new Claim(ClaimTypes.Role,u.Role), new Claim(ClaimTypes.Email,u.Email), new Claim("profile_complete",u.ProfileComplete?"true":"false") };
        var token=new JwtSecurityToken(c["Jwt:Issuer"],c["Jwt:Audience"],claims,expires:expiration,signingCredentials:new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(c["Jwt:Key"]!)),SecurityAlgorithms.HmacSha256));
        return new { accessToken=new JwtSecurityTokenHandler().WriteToken(token), expiresAt=expiration, requiresProfileCompletion=!u.ProfileComplete,user=u.Map() };
    }
    public async Task<object> Google(string idToken) {
        if (string.IsNullOrWhiteSpace(c["Google:ClientId"])) throw new ApiException(503,"Google Client ID is not configured.");
        GoogleJsonWebSignature.Payload p;
        try { p=await GoogleJsonWebSignature.ValidateAsync(idToken,new GoogleJsonWebSignature.ValidationSettings { Audience=[c["Google:ClientId"]!] }); }
        catch(InvalidJwtException) { throw new ApiException(401,"Invalid Google identity token."); }
        if(!p.EmailVerified || string.IsNullOrWhiteSpace(p.Email)) throw new ApiException(401,"Google email is unverified.");
        return await External(p.Subject,p.Email,p.Name??"");
    }
    public async Task<object> External(string subject,string email,string name) {
        email=email.Trim().ToLowerInvariant();
        var u=await db.Users.SingleOrDefaultAsync(x=>x.GoogleId==subject);
        if(u is null) {
            // Never implicitly attach an external identity to a pre-existing local admin/customer.
            if(await db.Users.AnyAsync(x=>x.Email==email)) throw new ApiException(409,"An account with this email already exists; contact the administrator to link it.");
            u=new User { GoogleId=subject,Email=email,FullName=name,Role="Customer" };
            db.Users.Add(u); await db.SaveChangesAsync();
        }
        return Token(u);
    }
    public async Task<object> Login(LoginRequest r) {
        var id=r.Username.Trim().ToLowerInvariant();
        var u=await db.Users.FirstOrDefaultAsync(x=>x.Username==id||x.Email==id);
        if(u is null || !u.ProfileComplete || hasher.VerifyHashedPassword(u,u.PasswordHash,r.Password)==PasswordVerificationResult.Failed)
            throw new ApiException(401,"Invalid login.");
        return Token(u);
    }
    public async Task<object> Complete(int id, CompleteProfileRequest r) {
        var u=await Find(id);
        if(u.ProfileComplete) throw new ApiException(409,"Profile already complete.");
        var username=r.Username.Trim().ToLowerInvariant();
        if(await db.Users.AnyAsync(x=>x.Username==username)) throw new ApiException(409,"Username already taken.");
        u.Username=username; u.FullName=r.FullName.Trim(); u.Phone=r.Phone; u.Age=r.Age; u.Gender=r.Gender.Trim();
        u.PasswordHash=hasher.HashPassword(u,r.Password); u.ProfileComplete=true;
        await db.SaveChangesAsync(); return Token(u);
    }
    public async Task<User> Find(int id) => await db.Users.FindAsync(id) ?? throw new ApiException(404,"User not found.");
    public async Task<UserDto> Edit(int id,ProfileRequest r) {
        var u=await Find(id); u.FullName=r.FullName.Trim();u.Phone=r.Phone;u.Age=r.Age;u.Gender=r.Gender.Trim();await db.SaveChangesAsync();return u.Map();
    }
}
