🎮 Gaming Café Management System
A full-stack web application designed to simplify gaming café operations in Bangladesh. Customers can reserve console gaming stations by the hour, select the number of players, pay through bKash Sandbox, and download payment invoices. Administrators can manage gaming stations, reservations, customers, payments, and revenue from a centralized dashboard.
Project scope: This README documents the supplied system specification. The complete source repository was not available for inspection, so implementation status, exact folder names, configuration keys, and integration test results have not been verified.

Table of Contents
- Project Overview
- Key Features
- Technology Stack
- Pricing and Booking Rules
- System Architecture
- Database Design
- Application Workflows
- Getting Started
- Security and Reliability
- Testing Checklist
- Development Roadmap
Project Overview
Traditional gaming cafés often rely on manual reservations, handwritten payment records, and manual session tracking. These processes can lead to double bookings, inaccurate billing, and difficulties monitoring revenue.

The Gaming Café Management System aims to digitize the entire process, from customer registration and station selection to payment verification, session completion, and financial reporting.
Objectives
- Provide a convenient online console reservation experience.
- Prevent overlapping reservations and maintain accurate station availability.
- Automate player-based pricing, payment verification, and invoice generation.
- Help administrators monitor café operations and income.
- Maintain secure, role-based access to customer and administrative information.
Key Features
Customer Module
Feature	Description
Authentication	Sign in or sign up with Google and receive an application-issued JWT.
Profile completion	New users provide their name, unique username, password, gender, age, and phone number before accessing the dashboard. Google email remains read-only.
Gaming station dashboard	Browse six initially seeded console and TV stations with availability indicators.
Online reservations	Select a station, booking date, available start time, number of players, and duration.
Dynamic pricing	Preview the booking cost before checkout. The backend calculates the authoritative amount.
Online payments	Complete demo transactions using bKash Tokenized Checkout Sandbox.
Booking cancellation	Cancel confirmed reservations before their start time, subject to refund rules.
Live session timer	View the remaining session time based on the server-provided end time.
Payment history	Review booking details, amounts, transaction IDs, payment statuses, and refund statuses.
Downloadable invoices	Download a PDF invoice for each successful payment.
Email notifications	Receive booking confirmations with invoices and cancellation/refund updates.
Profile management	View and update permitted personal information.


Admin Module
Feature	Description
Dashboard	View total income, users, bookings, and gaming stations by status.
Console management	Add, edit, delete, and update station availability or maintenance information.
Booking management	Filter bookings by status, station, date range, or user; cancel bookings or end running sessions.
Customer management	Search, sort, and paginate customer records, including contact information, total hours played, and total spending.
Revenue analytics	Visualize daily, monthly, and yearly income using interactive charts.
Payment management	Review all customer payments and download invoices.
CSV reports	Export customer, payment, and income data for reporting.


Technology Stack
Layer	Technology
Frontend	React, Vite, React Router, Axios
Styling	Tailwind CSS
Data visualization	Recharts
Backend	ASP.NET Core Web API, .NET 10 LTS, C# 14
ORM	Entity Framework Core 10, Code-First migrations
Database	Microsoft SQL Server
Authentication	Google Identity / OAuth, JWT, role-based authorization
Payment gateway	bKash Tokenized Checkout Sandbox
PDF generation	QuestPDF
Email	MailKit, SMTP; log-only sender for development
API documentation	Built-in OpenAPI with Scalar or Swagger UI
Background processing	ASP.NET Core BackgroundService / IHostedService
Real-time updates (optional)	SignalR


Pricing and Booking Rules
Hourly pricing
Number of players	Hourly rate (BDT)
1	৳130
2	৳150
3	৳180
4	৳200


Total amount = hourly rate for selected player count × duration in hours

For example, a three-player reservation for two hours costs 180 × 2 = 360 BDT.

Rates are stored in the PricingRules table. The server must calculate the final amount rather than trusting a client-supplied price.
Reservation policies
Rule	Policy
Default opening hours	10:00 AM–11:00 PM, Bangladesh time (configurable)
Session duration	1–5 whole hours
Players per booking	1–4
Pending reservation hold	10 minutes
Full refund	Cancellation at least 30 minutes before the scheduled start
No refund	Cancellation less than 30 minutes before the scheduled start
Cancellation eligibility	Confirmed bookings before their start time
Double booking	Overlapping confirmed or unexpired pending reservations are rejected


The refund policy is configurable. The sandbox refund mechanism may use the gateway refund API or a recorded simulation, depending on availability; the actual implementation has not been verified.
Gaming station statuses
Status	Meaning
🟢 Available	Open for reservations, subject to time-slot availability.
🟡 Maintenance	Temporarily unavailable because of maintenance.
🔴 Unavailable	Not open for reservations.


System Architecture
The system follows a layered client-server architecture, separating the user interface, business logic, and database operations.
```mermaid
flowchart TD
    A[Customer] --> C[React Web Application]
    B[Administrator] --> C
    C -->|HTTPS / REST / JWT| D[ASP.NET Core Web API]
    D --> E[Controllers and DTOs]
    E --> F[Business Services]
    F --> G[EF Core / DbContext]
    G --> H[(SQL Server)]
    F --> I[Google Identity]
    F --> J[bKash Sandbox]
    F --> K[QuestPDF Invoice Service]
    F --> L[MailKit Email Service]
    M[Background Services] --> G
```
- Presentation layer: React pages, reusable components, protected routes, forms, charts, and API communication.
- API layer: Controllers receive requests, enforce authorization, and exchange data using DTOs.
- Business layer: Authentication, booking validation, pricing, payments, refunds, invoices, and reports.
- Data layer: EF Core entities, DbContext, migrations, and SQL Server persistence.
- Background services: Automatically expire unpaid reservations and complete finished sessions.
Suggested project structure
The following is a conceptual layout, not a verified repository tree. Adjust paths to match the actual project.
GamingCafeManagementSystem/
├── backend/
│   ├── Controllers/
│   ├── Services/
│   ├── Data/
│   ├── Models/
│   ├── DTOs/
│   ├── BackgroundServices/
│   ├── Migrations/
│   ├── Program.cs
│   └── appsettings.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── domain/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
└── README.md
Database Design
Main entities
Entity	Purpose
Users	Customer and administrator accounts, profiles, and roles.
Consoles	Gaming station information, availability, and maintenance reason.
Bookings	User, station, start/end times, players, duration, and reservation status.
Payments	Payment amount, gateway identifiers, payment and refund statuses.
Invoices	Unique sequential invoice number linked to a successful payment.
PricingRules	Hourly rates based on player count.


Entity relationship diagram
```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    CONSOLES ||--o{ BOOKINGS : receives
    BOOKINGS ||--o{ PAYMENTS : has
    PAYMENTS ||--o| INVOICES : generates
    PRICING_RULES {
        int PlayerCount
        decimal HourlyRate
    }
```
This is a conceptual ER summary. Actual column names, keys, and constraints should be checked against the EF Core models and migrations. Each verified successful payment receives exactly one invoice; other payments do not receive an invoice. Pricing rules are used to calculate booking charges.
Application Workflows
1. Authentication and profile completion
```mermaid
flowchart TD
    A[Login or Sign Up] --> B[Google Sign-In]
    B --> C{Profile complete?}
    C -->|No| D[Complete required profile fields]
    D --> E[Validate and save profile]
    E --> F[Issue JWT with role]
    C -->|Yes| F
    F --> G{User role}
    G -->|Customer| H[Customer Dashboard]
    G -->|Admin| I[Admin Dashboard]
```
Both client and server validate profile information, including a unique username, valid Bangladesh phone number, and numeric age of at least 10. Users with incomplete profiles cannot access dashboards or make bookings.
2. Reservation and payment
```mermaid
flowchart TD
    A[Select available gaming station] --> B[Choose date, time, players and duration]
    B --> C[Server checks availability and calculates price]
    C --> D{Valid booking?}
    D -->|No| E[Reject request / choose another slot]
    D -->|Yes| F[Create Pending booking with 10-minute hold]
    F --> G[bKash Sandbox checkout]
    G --> H{Verified payment success?}
    H -->|Yes| I[Confirm eligible booking]
    I --> J[Generate invoice and send confirmation email]
    H -->|No| K[Do not confirm booking]
    K --> L[Release hold when expired if still pending]
```
Booking creation must handle concurrent requests safely so that two customers cannot reserve the same station during overlapping periods. Payment verification must also check booking eligibility and handle expired holds safely; the precise late-payment handling requires implementation verification.
3. bKash Sandbox integration
The intended server-side payment sequence is:
1. Grant Token.
2. Create Payment.
3. Redirect the customer to the bKash checkout URL.
4. Receive the payment callback.
5. Execute Payment.
6. Query Payment to verify the result before confirming the booking.
7. Record the verified transaction and generate its invoice without duplicates.
Repeated callbacks must be idempotent. The React application must never receive gateway credentials.
Sandbox only: No real money is transferred. Obtain sandbox credentials and approved test wallet details from the bKash merchant/developer onboarding process. Do not use real customer wallet credentials for testing.

4. Booking lifecycle
```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Confirmed: Verified payment
    Pending --> Expired: Hold expires
    Confirmed --> Cancelled: Eligible cancellation
    Confirmed --> Completed: Session ends or admin ends session
```
Type	Supported statuses
Booking	Pending, Confirmed, Cancelled, Expired, Completed
Payment	Pending, Success, Failed, Cancelled
Refund	None, Requested, Refunded, Failed


A confirmed session becomes active during its scheduled time window. The session countdown uses the server-provided end time; completion is recorded by a background service. Only completed sessions contribute to total hours played.
5. Invoice generation and email
Each successful payment receives a unique sequential invoice number, for example INV-2026-000123.

The PDF invoice includes café details, customer contact information, booking date and time, console, player count, duration, hourly rate, total amount, bKash transaction ID, payment status, and applicable refund status.

The specified download endpoint is:
GET /api/invoices/{paymentId}/download
Customers may download only their own invoices; administrators may download any invoice. Invoice buttons are displayed for successful payments only. Refunded payments must have their refund status reflected on the invoice.

All invoices include the disclaimer Sandbox demo - not a real transaction. Confirmation emails include the invoice PDF; cancellation and refund events also trigger notifications.
6. Administrative analytics
Revenue reports count successful payments net of refunds and support daily, monthly, and yearly views. Customer statistics include total spending and hours played from completed sessions. CSV exports support offline reporting and record keeping.
Getting Started
Prerequisites
- .NET 10 SDK
- Node.js and npm (a version compatible with the project's Vite dependency)
- Microsoft SQL Server and a valid connection string
- Google OAuth client ID
- bKash Sandbox credentials
- SMTP credentials if real email delivery is enabled
- Git
1. Clone the repository
git clone <your-repository-url>
cd <your-repository-folder>
2. Configure and run the backend
Navigate to the folder containing the API .csproj file. The following commands assume that the project already contains its EF Core migrations and required packages.
dotnet restore
dotnet tool restore
# If there is no local EF tool manifest, install a compatible EF Core 10 tool:
# dotnet tool install --global dotnet-ef --version "10.*"
dotnet user-secrets init
dotnet ef database update
dotnet run
Before running the database update, configure the SQL Server connection string and any required startup secrets. If the solution separates its startup and migration projects, supply the appropriate --project and --startup-project options.
3. Environment configuration
The table lists required configuration concepts. Use the exact keys defined in the application's configuration classes or appsettings.json.
Configuration	Required value
Database	SQL Server connection string
JWT	Secure signing key, issuer, audience, token lifetime
Google	OAuth client ID and any server-required credentials
bKash	Sandbox base URL, app key, app secret, username, password, callback URL
SMTP	Host, port, username, password, sender address; or development log-only mode
Café	Name, address, opening and closing times, hold duration, refund policy
CORS	Allowed frontend origin
Seed admin	Secure initial administrator configuration, as required by the actual seed implementation


For example, if the backend uses the conventional DefaultConnection connection string key:
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "<your-sql-server-connection-string>"
Never commit real credentials, JWT secrets, or database passwords to Git. Configure the remaining values according to the actual application settings.
4. Run the frontend
Open a separate terminal in the folder containing the frontend package.json.
npm install
npm run dev
Configure the frontend API base URL and Google client ID according to the project's environment variable names. Open the URL printed by Vite and ensure the backend permits that origin through CORS.
5. Explore the API
Open the OpenAPI documentation URL configured by the backend. The specific Scalar or Swagger UI route depends on the application's implementation.
6. Demo data
The specification calls for initial seed data containing one administrator, six gaming stations with mixed statuses, and sample customers, reservations, payments, and invoices for dashboard demonstrations. Actual seed credentials and records must be obtained from the project's configuration or seed code.
Security and Reliability
- Role-based backend authorization and frontend protected routes for Admin and Customer accounts.
- JWT authentication and secure password hashing using ASP.NET Core Identity PasswordHasher.
- Client and server input validation, with DTOs separating API contracts from database entities.
- Transaction-safe overlap prevention and server-side price calculation.
- Verified payment callbacks and protection against duplicate invoices.
- Invoice ownership checks and restricted administrative access.
- Secrets stored outside source control; payment gateway calls executed only by the backend.
- Global exception handling using ProblemDetails and configured CORS.
- UTC timestamps in the database, displayed in the Asia/Dhaka timezone.
- Background processing for reservation expiry and session completion.
Testing Checklist
Use the following acceptance tests to verify the implemented system. These are proposed checks, not recorded test results.
- [ ] New Google users must complete their profiles before accessing protected pages.
- [ ] Customers cannot access administrator APIs or other customers' invoices.
- [ ] Maintenance and unavailable stations cannot be booked.
- [ ] Previously booked slots are disabled, and simultaneous overlapping requests cannot both succeed.
- [ ] Three players booking two hours are charged 360 BDT.
- [ ] Unpaid pending bookings expire after ten minutes and release the station.
- [ ] Successful sandbox payment confirms an eligible reservation and generates one invoice.
- [ ] Failed or cancelled payments do not confirm a booking.
- [ ] Repeated payment callbacks do not create duplicate invoices.
- [ ] Refund eligibility follows the configured 30-minute policy.
- [ ] Session countdown and automatic completion use server-based timestamps.
- [ ] Revenue reports subtract completed refunds and CSV exports contain the expected records.
- [ ] Confirmation and cancellation emails work with the configured sender.
Development Roadmap
The original specification divides development into the following phases. Completion status is not asserted.
Phase	Scope
1	Solution structure, entities, DbContext, migrations, seed data
2	Google authentication, profile completion, JWT, roles
3	Console and booking APIs, pricing, overlap prevention, cancellation
4	Booking expiry and session completion background jobs
5	bKash Sandbox payment and refund integration
6	QuestPDF invoices and email notifications
7	Admin APIs, analytics, payment history, CSV exports
8	React customer interface, authentication, reservations, timer
9	React admin dashboard, charts, booking management
10	Optional SignalR real-time station status updates
11	Setup documentation and end-to-end testing


Project Purpose
The Gaming Café Management System demonstrates how modern web technologies can be combined to solve a practical business management problem. It brings together reservation scheduling, secure authentication, database management, sandbox payment processing, automated invoice generation, and administrative reporting in one platform.

Payment disclaimer: This project is designed as a demonstration using bKash Sandbox, not as a live financial transaction system.