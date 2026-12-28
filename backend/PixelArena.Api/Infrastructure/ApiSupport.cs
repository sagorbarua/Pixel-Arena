using System.Security.Claims;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace PixelArena.Api.Infrastructure;
public sealed class ApiException(int status, string message) : Exception(message) {
    public int Status { get; } = status;
}
public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> log) : IExceptionHandler {
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct) {
        var status = ex is ApiException a ? a.Status : ex is DbUpdateException || ex is Microsoft.Data.SqlClient.SqlException { Number: 1205 } ? 409 : 500;
        if (status == 500) log.LogError(ex,"Unhandled API error");
        ctx.Response.StatusCode = status;
        await ctx.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = status == 500 ? "Unexpected server error" : status == 409 && ex is not ApiException ? "Conflicting database update" : ex.Message }, ct);
        return true;
    }
}
public static class ClaimsExtensions {
    public static int UserId(this ClaimsPrincipal principal) => int.Parse(principal.FindFirstValue(ClaimTypes.NameIdentifier)!);
    public static bool Admin(this ClaimsPrincipal principal) => principal.IsInRole("Admin");
}
public static class DhakaTime {
    public static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Dhaka");
    public static DateTime Local(DateTime utc) => TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), Zone);
    public static DateTime Utc(DateTime local) => TimeZoneInfo.ConvertTimeToUtc(DateTime.SpecifyKind(local, DateTimeKind.Unspecified), Zone);
}
