# Pixel Arena — Gaming Café Management System
Complete standalone ASP.NET Core backend for the supplied Gaming Café Management System brief. No frontend is included yet.

## Quick start (Windows / PowerShell)
Install the .NET 10 SDK and Visual Studio with the ASP.NET and web development workload, or use VS Code. Extract the ZIP, open `backend/PixelArena.sln`, or run:

```powershell
cd backend
dotnet restore
dotnet build
dotnet run --project PixelArena.Api
```

The Development launch profile listens at http://localhost:5050. Open http://localhost:5050/scalar/v1 to explore the API or http://localhost:5050/openapi/v1.json for its schema. `GET /health` shows server UTC time.
By default Development uses a local SQLite database (automatically created) and an explicitly fake bKash checkout, with development-only seeded demo accounts. No money, Google credentials, SMTP or SQL Server installation is required to try the API.

| Demo account | Username | Password |
|---|---|---|
| Admin | admin | PixelAdminDemo!2026 |
| Customer | demo | PixelCustomerDemo!2026 |

POST /api/auth/login with `{"username":"admin","password":"PixelAdminDemo!2026"}` and use the returned `accessToken` as `Authorization: Bearer <token>`. For customer use the second account. Never reuse demo credentials on a non-local server.

## SQL Server / Azure SQL
A provider-specific EF migration and idempotent SQL script are included under Data/Migrations. The design-time factory always uses SQL Server. Do not apply SQLite EnsureCreated databases to SQL Server, and do not apply these fresh-schema migrations to an existing Pixel Arena database without reviewing the old schema and migration history. Back up first.

For a fresh local SQL Server database, use PowerShell:
```powershell
cd backend/PixelArena.Api
dotnet tool restore
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost;Database=PixelArena;Trusted_Connection=True;TrustServerCertificate=True"
$env:ConnectionStrings__DefaultConnection = "Server=localhost;Database=PixelArena;Trusted_Connection=True;TrustServerCertificate=True"
$env:Database__Provider = "SqlServer"
$env:Database__Initialize = "true"
dotnet ef database update
dotnet run
```
The design-time factory reads the connection string environment variable; the runtime reads normal configuration. Initialization runs migrations and idempotent seed logic. Use your actual SQL Server instance name (such as .\SQLEXPRESS) or Azure SQL connection string. For Azure SQL use encrypted connections and a protected secret store. Set Database__Initialize=true once to migrate/seed, then false if migrations are deployed separately.

Production configuration should be supplied through environment variables or a protected secret store; never commit credentials:
- ASPNETCORE_ENVIRONMENT=Production (do not deploy with Development enabled)
- Database__Provider=SqlServer
- ConnectionStrings__DefaultConnection
- Database__Initialize=true for initial migration/seed
- Jwt__Key: independently generated secure random secret at least 32 bytes
- Seed__AdminEmail and Seed__AdminPassword: unique strong password, at least 12 characters
- Seed__AdminGoogleSubject (optional verified Google subject belonging to the intended admin, set before initial seeding; or use password login)
- Seed__DemoData=false
- Google__ClientId
- Bkash__Mode=Sandbox
- Bkash__AppKey, Bkash__AppSecret, Bkash__Username, Bkash__Password
- Bkash__PublicApiUrl: publicly reachable HTTPS API origin, no trailing /api
- Bkash__FrontendResultUrl: trusted frontend results URL
- Cors__Origins__0: your frontend origin (no trailing slash)
- Email__Mode=Log (or Smtp), Email__Host, Email__Port, Email__From, Email__Username, Email__Password

Use HTTPS on deployment, a trusted TLS terminator, rate limiting at the gateway, a protected database backup, and secret rotation. Development mock checkout, fake Google identity and known credentials are not for a public server. This is a single-instance educational demo, not a hardened production payment service.

## Google Identity
Create a Web OAuth client in Google Cloud, allow the frontend origin, and set the public client ID in frontend and backend configuration. Frontend sends the Google Identity ID token (credential) to POST /api/auth/google as `{"idToken":"..."}`. The backend validates audience, signature and verified email via Google.Apis.Auth. New accounts receive a short-lived profile token (no dashboard access); send it to complete-profile. The response returns a full access token. Existing accounts are never automatically linked based only on email. Existing seeded admin accounts can use password login or have verified subject assigned securely at seeding. No Google client secret belongs in React.

Local tests use POST /api/auth/dev-google (Development + explicit flag only), with fake subject starting test- and an @example.test email. It does not test real Google sign-in.

## bKash sandbox
Default Development uses Mock mode. Checkout URLs open a simple local test page where you select Success, Failure, Cancel. No wallet or funds involved. To use Sandbox mode instead:
1. Obtain authorized tokenized sandbox credentials and current test wallet details from bKash merchant integration support/documentation. The values are not included in the ZIP; obtain the current official sandbox wallet/PIN/OTP instructions directly from them.
2. Configure all Bkash settings listed above using environment variables or dotnet user-secrets for development. Set Bkash:Mode=Sandbox and expose the callback URL through your own HTTPS API host.
3. Create a booking, call POST /api/payments/create, redirect the browser to checkoutUrl, complete the sandbox payment, and let the gateway call /api/payments/callback.
4. The backend performs grant token, create, execute (if necessary), query and verification. Only a verified completed transaction with matching merchant invoice, amount, transaction and payment ID can confirm a booking. Replay does not create another invoice. A late payment after expiry is recorded and marked for refund rather than reviving the slot.

Refund policy: full refund if confirmed booking is cancelled at least 30 minutes before its start; otherwise no refund. Mock refunds are simulated. Sandbox adapter invokes the refund endpoint; failure is retained for review. There is no automatic retry after an ambiguous provider response (avoid duplicate refunds). The external sandbox flow has not been live-tested without merchant credentials; verify field names, status codes and endpoint behavior with your assigned merchant documentation before deploying.

## Invoice/email
Every successful payment gets a unique invoice number derived from the monotonically increasing payment ID (gaps possible after failed payments). PDF is generated from stored booking/payment data using QuestPDF, including refund status on each download. Demo seed invoices use a separate DEMO suffix. Use the appropriate QuestPDF license for your organization. Development email sender logs the event instead of sending. Set SMTP config to send via MailKit with STARTTLS; real delivery was not tested.

## Architecture
Controllers -> Services -> ApplicationDbContext -> EF Core -> SQL Server.
DTOs separate request and response schemas. JWT roles (Customer/Admin) and profile completion policy protect APIs. DateTime fields are UTC; slot hours use Asia/Dhaka (10–23 by default). Booking overlap checks use serializable transactions and an in-process gate for local concurrency. Background worker checks every 15 seconds for expiry and completion. All reporting is net of confirmed refunds and hours are based on completed sessions. Admin may manually end a currently running session. Console removal is restricted if it has history.

Entities and relationships:
- User (1) -> (many) Booking
- ConsoleStation (1) -> (many) Booking
- Booking (1) -> (0..1) Payment for this demo; create a fresh booking after a failed payment.
- Payment (1) -> (0..1) Invoice
- PricingRule keyed by player count; booking snapshots the applied hourly rate.
- All amounts decimal BDT; rooms are seeded with 6 stations. The rate table starts 130, 150, 180, 200 per hour for 1–4 players.

## API contract / integration
See API_CONTRACT.md for endpoints and sample requests. The frontend is not changed; use provided paths in Axios integration next. The supplied brief is authoritative here: customer cancellation and 30-minute refund policy, invoices and bKash sandbox, income reporting and customer timer data. If your existing React project implements different rules (e.g. guest bookings, offline payment, fixed cancellation fee), we will reconcile them in the integration phase.

## Automated test rerun
The tests mutate a disposable development SQLite DB and must never target production data.
On Windows open two terminals in backend:
```powershell
# terminal 1
$env:ASPNETCORE_ENVIRONMENT="Development"
$env:ASPNETCORE_URLS="http://localhost:5050"
$env:ConnectionStrings__DefaultConnection="Data Source=C:/Temp/pixelarena-test.db"
dotnet run --project PixelArena.Api --no-launch-profile
```
```powershell
# terminal 2, after API starts (install Python 3)
$env:TEST_DB="C:/Temp/pixelarena-test.db"
python tests/api_smoke.py
```
Use a **new blank test database** each run, distinct from your everyday DB. Ensure C:/Temp exists. The script uses actual HTTP calls, checks status codes and assertions, simulates time passage with direct SQL updates, tests PDF bytes, duplicate callback and overlapping concurrency.

## Known limits
External OAuth, actual SQL Server runtime, live bKash sandbox and SMTP require connected services and are not claimed as tested. Migration generation is not a SQL Server execution. The app is designed for a single backend instance; payment reconciliation/outbox, durable retries, horizontal concurrency testing, production hardening, and load/security testing remain deployment work. SignalR is optional and not included. This implementation is a fresh backend, not a migration of an existing repository.
