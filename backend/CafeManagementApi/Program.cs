using System.Text.Json.Serialization;
using CafeManagementApi.Models;
using CafeManagementApi.Enums;
using Microsoft.AspNetCore.Identity;
using CafeManagementApi.Security;
using CafeManagementApi.Services;
using CafeManagementApi.Settings;
using CafeManagementApi.Data;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Google authentication configuration
builder.Services
    .AddOptions<GoogleSettings>()
    .Bind(builder.Configuration.GetSection(
        GoogleSettings.SectionName))
    .Validate(
        settings => !string.IsNullOrWhiteSpace(settings.ClientId),
        "Google Client ID is required.")
    .ValidateOnStart();

// Authentication services
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<ConsoleService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<PricingService>();

builder.Services.AddScoped<IBookingService, BookingService>();

// JWT authentication and authorization
builder.Services.AddJwtAuthentication(
    builder.Configuration);

// Admin account initialization
builder.Services.Configure<AdminSettings>(
    builder.Configuration.GetSection(
        AdminSettings.SectionName));

builder.Services.AddScoped<DbSeeder>();

builder.Services.AddScoped<
    IPasswordHasher<User>,
    PasswordHasher<User>>();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured.");
}

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter<ConsoleStatus>(
                namingPolicy: null,
                allowIntegerValues: false));

        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter<BookingStatus>(
                namingPolicy: null,
                allowIntegerValues: false));
    });

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddAuthorization();

builder.Services.AddDbContext<ApplicationDbContext>(
    options => options.UseSqlServer(
        builder.Configuration.GetConnectionString(
            "DefaultConnection")));

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactClient", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services
    .AddOptions<BookingSettings>()
    .Bind(builder.Configuration.GetSection(
        BookingSettings.SectionName))
    .Validate(
        settings =>
            settings.OpeningHour >= 0 &&
            settings.ClosingHour <= 23 &&
            settings.OpeningHour < settings.ClosingHour &&
            settings.PendingExpiryMinutes > 0 &&
            settings.RefundCutoffMinutes >= 0,
        "Invalid booking configuration.")
    .ValidateOnStart();

var app = builder.Build();

app.UseExceptionHandler();
app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();

    app.MapScalarApiReference().AllowAnonymous();
}

// Authentication is intentionally not registered until its implementation exists.
app.UseAuthentication();

app.UseAuthorization();
app.MapControllers();

// Initialize the administrator when explicitly enabled.
await using (var scope = app.Services.CreateAsyncScope())
{
    var seeder = scope.ServiceProvider
        .GetRequiredService<DbSeeder>();

    await seeder.SeedAdminAsync();
}

app.Run();
