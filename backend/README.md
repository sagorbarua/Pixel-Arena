# CafeManagementApi — corrected authentication foundation

This is a targeted repair of the uploaded project, not a completed authentication implementation.
The original .NET 10 target, NuGet versions, solution structure and User properties are preserved.

## Confirmed defects in the original

- `Data/ApplicationDbContext.cs` contained a second copy of the startup code rather than a DbContext. This caused CS8802 and CS0246.
- `Models/User.cs` mixed a file-scoped namespace with an extra namespace block, causing CS1022.
- `Controllers/AuthContoller.cs` was misspelled. Renamed the placeholder to AuthController.
- The HTTP sample requested a nonexistent WeatherForecast endpoint. It now requests the development OpenAPI document.

## Local setup (Visual Studio, Windows)

1. Extract into a NEW directory. Close the old solution and open `CafeManagementApi.slnx` from this directory.
2. Restore NuGet packages and rebuild. The installed .NET 10 SDK must support the existing package versions.
3. Start LocalDB in PowerShell: `sqllocaldb start MSSQLLocalDB`.
4. In Visual Studio set CafeManagementApi as Startup Project and Package Manager Console Default project.
5. In Package Manager Console run:

   ```powershell
   $env:ASPNETCORE_ENVIRONMENT = "Development"
   $env:DOTNET_ENVIRONMENT = "Development"
   Add-Migration InitialAuthMigration -Context ApplicationDbContext
   Update-Database -Context ApplicationDbContext
   ```

   The uploaded source did not contain any migration files. If you already have migrations or an existing database outside the ZIP, inspect its migration history before applying a new initial migration. Do not delete existing data.
6. Open View > SQL Server Object Explorer > (localdb)\MSSQLLocalDB > Databases > GamingCafeDB > Tables. Verify dbo.Users and dbo.__EFMigrationsHistory.
7. Select the https launch profile and run. Open https://localhost:7263/scalar/v1 or https://localhost:7263/openapi/v1.json. An empty API specification is expected because no endpoints have been implemented.

## Security and scope

- LocalDB and TrustServerCertificate=True are confined to development configuration. Non-development startup requires a connection string through external configuration, for example ConnectionStrings__DefaultConnection. Configure a valid SQL Server certificate in deployment.
- React localhost CORS and API documentation are enabled only in Development.
- No database passwords, signing keys, Google secrets, sample passwords, or authentication bypasses are introduced.
- No database entities are exposed through controllers. The User model is a persistence entity, not an API contract.
- Password hashing, Google ID token verification, JWT validation/issuance, profile completion validation, roles, authorization policies and admin seeding remain unimplemented. Do not deploy or treat this as an authentication-ready system. The placeholder files are intentionally preserved for the next phase.
- No migrations are fabricated or executed here; generate them locally using EF tools.

## Verification limits

All source files and project configuration were inspected. Static checks verify one startup entry point, one ApplicationDbContext declaration, consistent namespaces, parseable JSON/XML and a clean archive. No .NET SDK or Windows LocalDB is available in the review environment, so compilation, package restore, migration execution and runtime tests have not been performed. Package versions are preserved as supplied rather than independently verified.
