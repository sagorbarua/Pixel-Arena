# Gaming Café Management System

![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white) ![C%23](https://img.shields.io/badge/C%23-14-239120) ![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black) ![SQL Server](https://img.shields.io/badge/Database-SQL%20Server-CC2927) ![Payments](https://img.shields.io/badge/bKash-Sandbox-E2136E) ![Architecture](https://img.shields.io/badge/Architecture-Layered-blue)

A full-stack web application designed to simplify gaming café operations through hourly console reservations, secure authentication, sandbox payments, automated invoicing, and administrative reporting. Customers can reserve a console-and-TV gaming station, while administrators manage availability, sessions, customers, and revenue from a centralized dashboard.

> **Project status:** This README documents the specified system design and target functionality. Implementation completeness has not been verified against the source repository. All bKash transactions are sandbox demonstrations; no real money is processed.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [Booking and Pricing](#booking-and-pricing)
- [Payment and Invoice Workflow](#payment-and-invoice-workflow)
- [Security and Reliability](#security-and-reliability)
- [Getting Started](#getting-started)
- [End-to-End Testing](#end-to-end-testing)
- [Development Roadmap](#development-roadmap)

## Features

### Authentication and User Management

- Google sign-in on both login and registration pages.
- Mandatory profile completion for new users: full name, unique username, password, gender, age, and phone number. Google email is read-only.
- Client-side and server-side validation, including minimum age of 10 and Bangladesh phone-number validation.
- Application-issued JWT authentication with Admin and Customer role claims.
- Role-based dashboard redirection and protected routes; incomplete profiles cannot access booking or dashboards.
- Editable customer profile (name, phone, age, and gender).

### Customer Portal

- Dashboard displaying six initially seeded gaming stations with name, console type, and availability status.
- Color-coded availability and booking controls for available stations only.
- Date selection and time-slot calendar with occupied slots disabled.
- Booking for 1–4 players and 1–5 whole hours, with a live price preview and authoritative server-side pricing.
- Ten-minute temporary reservation hold during checkout.
- bKash sandbox checkout and verified payment confirmation.
- Booking cancellation before the session starts, with policy-based refund handling.
- Live session countdown based on the server-provided session end time.
- Payment history showing console, date, players, hours, amount, transaction ID, payment status, and refund status.
- Downloadable PDF invoices for successful payments.
- Email confirmation with invoice attachment and cancellation/refund notifications.

### Admin Portal

| Module | Functionality |
| --- | --- |
| Dashboard | Total income, users, bookings, and console counts by status |
| Console management | Add, edit, delete stations; update availability and maintenance reason |
| Booking management | Filter by status, console, date range, or user; cancel bookings or manually end running sessions |
| Customer management | Search, sort, and paginate customers; view contact details, lifetime hours played, and total spending |
| Revenue analytics | Daily, monthly, and yearly income charts using Recharts; successful payments net of refunds |
| Payment management | View all customers' transactions, filter by date or user, and download eligible invoices |
| CSV export | Export users, payments, and income reports |

### Automated Operations

- Background worker releases expired unpaid reservations.
- Background worker marks sessions completed when their scheduled end time is reached.
- Verified successful payments generate one invoice per payment.
- Repeated payment callbacks must not create duplicate invoices or confirmations.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Styling and visualization | Tailwind CSS, Recharts |
| Backend | ASP.NET Core Web API, .NET 10 LTS, C# 14 |
| Data access | Entity Framework Core 10, Code First, migrations |
| Database | Microsoft SQL Server |
| Authentication | Google Identity / OAuth, JWT, ASP.NET Core Identity PasswordHasher |
| Payments | bKash Tokenized Checkout (sandbox only) |
| PDF generation | QuestPDF |
| Email | MailKit, configurable SMTP, development log-only sender |
| Background processing | BackgroundService / IHostedService |
| API documentation | Built-in OpenAPI with Scalar or Swagger UI |
| Optional real-time updates | SignalR |

## System Architecture

The system follows a **layered client–server architecture**. The React single-page application communicates with an ASP.NET Core REST API. Controllers handle HTTP requests, services enforce business rules, and repositories or EF Core DbContext handle persistence. External payment, identity, and email integrations are isolated from the UI; sensitive payment credentials stay on the backend.

```mermaid
flowchart TD
    U[Customer / Admin] --> UI[React SPA]
    UI -->|HTTPS REST / JWT| API[ASP.NET Core API Controllers]
    UI -->|Google sign-in| G[Google Identity]
    G -. Identity token .-> UI
    API --> S[Business Services]
    S -->|Validate Google identity| G
    S --> D[Repositories / EF Core DbContext]
    D --> DB[(SQL Server)]
    S --> P[bKash Sandbox]
    P -->|Payment callback| API
    S --> PDF[QuestPDF Invoice Generator]
    S --> E[MailKit / SMTP]
    PDF --> E
    W[Background Workers] --> S
```

| Layer | Responsibility |
| --- | --- |
| Presentation | Customer/admin pages, navigation, forms, charts, slot picker, and countdown |
| API | Routing, authorization, DTO validation, HTTP responses, OpenAPI contracts |
| Business logic | Authentication, booking rules, pricing, payment verification, refunds, invoices, reporting |
| Persistence | EF Core entities, queries, transactions, migrations, and SQL Server storage |
| Infrastructure | Google identity verification, bKash integration, PDF rendering, email, and scheduled workers |

### Suggested Repository Organization

The following is a logical folder layout, not a verified listing of the repository.

```text
GamingCafeManagementSystem/
├── backend/
│   ├── Controllers/
│   ├── Services/
│   ├── Repositories/
│   ├── Data/
│   ├── Entities/
│   ├── DTOs/
│   ├── BackgroundServices/
│   ├── Migrations/
│   ├── Program.cs
│   └── appsettings.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── customer/
│   │   │   └── admin/
│   │   ├── context/
│   │   └── routes/
│   └── package.json
├── .gitignore
└── README.md
```

## Database Design

The relational database uses EF Core Code First migrations. The core entities are shown below; fields are a conceptual summary rather than a verified schema.

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : creates
    CONSOLES ||--o{ BOOKINGS : hosts
    BOOKINGS ||--o{ PAYMENTS : receives
    PAYMENTS ||--o| INVOICES : generates
    USERS {
        int id PK
        string email
        string username
        string passwordHash
        string role
    }
    CONSOLES {
        int id PK
        string name
        string consoleType
        string status
    }
    BOOKINGS {
        int id PK
        int userId FK
        int consoleId FK
        datetime startTimeUtc
        datetime endTimeUtc
        int players
        decimal totalAmount
        string status
    }
    PAYMENTS {
        int id PK
        int bookingId FK
        decimal amount
        string transactionId
        string status
        string refundStatus
    }
    INVOICES {
        int id PK
        int paymentId FK
        string invoiceNumber
        datetime issuedAtUtc
    }
    PRICING_RULES {
        int id PK
        int players
        decimal hourlyRate
    }
```

Pricing rules provide the server-side rate lookup by player count. The payment-to-invoice relationship is optional until payment succeeds and then must be one-to-one. The design permits multiple payments per booking to accommodate future purchases such as extra hours.

## Booking and Pricing

| Players | Hourly rate (BDT) |
| :---: | ---: |
| 1 | 130 |
| 2 | 150 |
| 3 | 180 |
| 4 | 200 |

**Total = hourly rate × duration in hours.** For example, three players booking two hours pay BDT 360. Rates are stored in the `PricingRules` table rather than trusted from the client.

- Default operating hours: 10:00–23:00, configurable, displayed in Asia/Dhaka time.
- Only available stations can be reserved.
- Overlapping confirmed bookings and unexpired pending reservations are rejected, including concurrent requests.
- New pending reservations hold the slot for ten minutes.
- Confirmed bookings may be cancelled before the start time. The default configurable policy provides a full refund when cancelled at least 30 minutes before the session, and no refund otherwise.
- Lifetime hours played are derived from completed sessions only.

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Confirmed: Verified successful payment
    Pending --> Expired: Reservation hold expires
    Pending --> Cancelled: Cancellation
    Confirmed --> Cancelled: Booking cancelled
    Confirmed --> Completed: Session ends
```

| Record | Supported statuses |
| --- | --- |
| Console | Available, Maintenance, Unavailable |
| Booking | Pending, Confirmed, Cancelled, Expired, Completed |
| Payment | Pending, Success, Failed, Cancelled |
| Refund | None, Requested, Refunded, Failed |

An active session is derived from a confirmed booking's time window, rather than requiring a separate booking status.

## Payment and Invoice Workflow

```mermaid
sequenceDiagram
    actor C as Customer
    participant R as React App
    participant A as ASP.NET API
    participant B as bKash Sandbox
    participant D as SQL Server
    C->>R: Select station, time and players
    R->>A: Request booking and checkout
    A->>D: Validate slot and create pending booking
    A->>B: Grant Token and Create Payment
    B-->>A: Checkout URL
    A-->>R: Checkout URL
    R->>B: Redirect to sandbox checkout
    B->>A: Payment callback
    A->>B: Execute Payment and Query Payment
    B-->>A: Verified payment result
    alt Successful and eligible booking
        A->>D: Confirm booking and create invoice idempotently
        A-->>C: Confirmation email with PDF invoice
    else Failed, cancelled or unresolved
        A->>D: Record payment outcome and reconcile reservation
    end
```

The server verifies payment before confirming the booking. Refunds use the sandbox refund API where available; otherwise the specification allows a clearly identified simulated refund. A late successful payment after reservation expiry requires explicit reconciliation so an occupied slot is not double-booked; the exact implementation should be verified before deployment.

### Invoice Generation

Each successful payment receives one uniquely numbered, sequential invoice (for example, `INV-2026-000123`). The invoice includes café name/address, issue date, customer contact information, station and session details, player count, hourly rate, total, bKash transaction ID, payment and applicable refund status, and a sandbox disclaimer.

The specified download endpoint is:

```http
GET /api/invoices/{paymentId}/download
Authorization: Bearer <JWT>
```

Customers may download only their own successful-payment invoices; admins may download any eligible invoice. Refund status should be reflected on regenerated or updated invoices. Other endpoint names can be discovered in the application's OpenAPI documentation once implemented.

## Security and Reliability

- Server-side role enforcement and resource ownership checks; frontend protected routes supplement, not replace, API authorization.
- Hashed passwords using ASP.NET Core Identity PasswordHasher; no plaintext password storage.
- Validate input on both client and server; expose DTOs instead of raw database entities.
- Protect booking consistency through transactional or equivalent concurrency control.
- Verify payment status on the backend and make callbacks idempotent.
- Keep Google, JWT, database, SMTP, and bKash secrets outside source control.
- Use global exception handling with ProblemDetails and restricted development CORS.
- Store timestamps in UTC and convert to Asia/Dhaka for presentation.
- Seed one admin, six consoles with mixed statuses, and sample customers, bookings, payments, and invoices for demonstrations.

## Getting Started

### Prerequisites

- .NET 10 SDK and compatible EF Core CLI tooling
- Microsoft SQL Server (local or accessible development instance)
- Node.js and npm compatible with the repository's Vite version
- Google OAuth client configuration
- bKash sandbox merchant credentials and test wallet details
- SMTP credentials if real development email delivery is desired

### Local Setup

These commands assume the suggested `backend/` and `frontend/` directories and a single startup API project. Adjust them to match the actual solution structure and configuration keys.

1. Clone your GitHub repository and open its root directory.
2. Configure the backend using .NET user secrets or environment variables. If user secrets have not been initialized, run `dotnet user-secrets init` inside the API project directory.
3. Restore the backend, apply existing migrations, and start the API:

   ```bash
   cd backend
   dotnet restore
   dotnet ef database update
   dotnet run
   ```

   Install or update the `dotnet-ef` CLI to a compatible 10.x version if necessary. In a multi-project solution, specify the migration and startup projects explicitly.

4. In a second terminal, install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Open the URL printed by Vite, configure the frontend API base URL to match the API startup URL, and use the configured OpenAPI UI to inspect available endpoints.

### Configuration Checklist

Exact configuration key names depend on the implementation.

| Configuration | Required values |
| --- | --- |
| Database | SQL Server connection string |
| Google Identity | OAuth client ID and any required server-side credentials; allowed origins/redirect URLs |
| JWT | Signing key, issuer, audience, expiration |
| bKash sandbox | Base URL, app key, app secret, username, password, reachable callback URL |
| Email | SMTP host, port, sender, credentials; log-only development option |
| Café | Name, address, opening hours, refund policy, reservation hold duration |
| Frontend | API base URL, public Google client ID, allowed CORS origin |

Obtain sandbox credentials and current test wallet numbers through the [bKash Developer Portal](https://developer.bka.sh/). Never use real wallet credentials for testing or commit secrets to GitHub.

## End-to-End Testing

The following is a suggested acceptance-test checklist, not a claim of completed tests.

- [ ] Sign in with Google, complete a new profile, and verify role-based access.
- [ ] Reserve an available station and verify pricing for different player counts and durations.
- [ ] Attempt an overlapping reservation from a second account and verify rejection.
- [ ] Leave a pending booking unpaid and verify that the slot is released after ten minutes.
- [ ] Complete a sandbox payment and verify booking confirmation, payment history, and a single invoice.
- [ ] Repeat the payment callback and verify no duplicate invoice is created.
- [ ] Verify invoice ownership checks and email confirmation.
- [ ] Test cancellation inside and outside the refund window.
- [ ] Verify live session countdown and automatic completion.
- [ ] Verify admin console management, booking filters, user statistics, net revenue charts, and CSV exports.

## Development Roadmap

The specified development sequence is:

1. Solution structure, entities, DbContext, migrations, and seed data
2. Google authentication, profile completion, JWT, and roles
3. Console and booking APIs, pricing, overlap prevention, cancellation
4. Background workers for booking expiry and session completion
5. bKash sandbox checkout and refunds
6. PDF invoices and email notifications
7. Admin APIs, statistics, and CSV reports
8. React customer portal and authentication routes
9. React admin dashboard and charts
10. Optional SignalR real-time console status
11. Setup documentation and end-to-end testing

---

**Gaming Café Management System** — an integrated approach to console reservations, customer experience, and café operations.
