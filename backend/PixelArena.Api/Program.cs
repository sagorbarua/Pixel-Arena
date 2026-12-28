using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.OpenApi;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PixelArena.Api.Data;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
using PixelArena.Api.Services;
using Scalar.AspNetCore;
var builder = WebApplication.CreateBuilder(args);
var c = builder.Configuration;
var dev = builder.Environment.IsDevelopment();
var opening = c.GetValue<int>("Cafe:OpeningHour");
var closing = c.GetValue<int>("Cafe:ClosingHour");
if (opening < 0 || closing > 24 || opening >= closing || c.GetValue<int>("Cafe:RefundCutoffMinutes") < 0)
    throw new InvalidOperationException("Invalid café operating hours/refund configuration.");
var key = c["Jwt:Key"] ?? "";
if (Encoding.UTF8.GetByteCount(key) < 32 || (!dev && key.StartsWith("development-only"))) throw new InvalidOperationException("Configure a unique Jwt:Key (32+ bytes).");
if (!dev && c["Bkash:Mode"] == "Mock") throw new InvalidOperationException("Mock payments are development-only.");
builder.Services.AddDbContext<ApplicationDbContext>(o => {
    var cs = c.GetConnectionString("DefaultConnection")!;
    if (c["Database:Provider"] == "Sqlite") o.UseSqlite(cs); else o.UseSqlServer(cs);
});
builder.Services.AddControllers().AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues:false)));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddOpenApi(options => {
    options.AddDocumentTransformer((document, context, ct) => {
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string,IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme { Type=SecuritySchemeType.Http, Scheme="bearer", BearerFormat="JWT", Description="Paste the access token returned by /api/auth/login or /api/auth/google." };
        document.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference("Bearer",document)] = [] }];
        return Task.CompletedTask;
    });
    options.AddOperationTransformer((operation, context, ct) => {
        var metadata=context.Description.ActionDescriptor.EndpointMetadata;
        if(metadata.OfType<IAllowAnonymous>().Any() || !metadata.OfType<IAuthorizeData>().Any()) operation.Security=[];
        return Task.CompletedTask;
    });
});
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => {
    o.TokenValidationParameters = new TokenValidationParameters {
        ValidateIssuer = true, ValidIssuer = c["Jwt:Issuer"], ValidateAudience = true, ValidAudience = c["Jwt:Audience"],
        ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
        ValidateLifetime = true, ClockSkew = TimeSpan.FromSeconds(15)
    };
});
builder.Services.AddAuthorization(o => {
    o.AddPolicy("Complete", p => p.RequireAuthenticatedUser().RequireClaim("profile_complete","true"));
    o.AddPolicy("Admin", p => p.RequireAuthenticatedUser().RequireRole("Admin").RequireClaim("profile_complete","true"));
    o.AddPolicy("Customer", p => p.RequireAuthenticatedUser().RequireRole("Customer").RequireClaim("profile_complete","true"));
});
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(c.GetSection("Cors:Origins").Get<string[]>() ?? []).AllowAnyHeader().AllowAnyMethod()));
builder.Services.AddScoped<IPasswordHasher<User>,PasswordHasher<User>>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<AdminService>();
builder.Services.AddScoped<PaymentService>();
builder.Services.AddScoped<InvoiceService>();
builder.Services.AddScoped<EmailService>();
builder.Services.AddHttpClient<BkashGateway>();
builder.Services.AddScoped<IPaymentGateway>(s => c["Bkash:Mode"] == "Mock" ? new MockGateway(c) : s.GetRequiredService<BkashGateway>());
builder.Services.AddHostedService<BookingWorker>();
QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;
var app = builder.Build();
app.UseExceptionHandler();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
if (dev) { app.MapOpenApi(); app.MapScalarApiReference(); }
app.MapGet("/health", () => Results.Ok(new { status = "ok", serverTime = DateTime.UtcNow }));
app.MapControllers();
if (c.GetValue<bool>("Database:Initialize")) {
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    if (db.Database.IsSqlite()) await db.Database.EnsureCreatedAsync(); else await db.Database.MigrateAsync();
    await SeedData.Run(scope.ServiceProvider, c);
}
app.Run();
public partial class Program { }
