# PIXEL ARENA — React frontend

One responsive retro-gaming café interface. This project currently runs with fictional demo data, not real authentication, payments or a database. The ASP.NET Core API is planned; the existing API client is an integration boundary and is not called by the demo.

## Run locally (Microsoft Visual Studio)

1. Install a compatible Node.js LTS version (Node 22.12+ is a suitable baseline).
2. In Visual Studio, select **File > Open > Folder** and open the folder containing `package.json`.
3. Select **View > Terminal**. Run `npm install` if dependencies need installing, or `npm ci` when you have a synchronized, committed `package-lock.json`.
4. Run `npm test` and review `npm audit`. Run `npm run lint` if the existing local project has ESLint configured. Do not skip failed checks when preparing a release.
5. Run `npm run build`, then `npm run dev`. Open the localhost address printed by Vite.

Development mode enables the demo by default. A production build is disabled unless `VITE_APP_MODE=demo` is set explicitly. To enable the fictional demo locally, create `.env.local` beside `package.json` with that setting. Restart Vite after changing environment variables.

| Demo role | Email | Password |
| --- | --- | --- |
| Customer | player@example.com | Pixel123! |
| Administrator | admin@example.com | Admin123! |

These are public fixture credentials. Do not use real credentials or personal information. Demo accounts, reservations, and console changes reset on refresh; newly registered demo accounts cannot sign in again after logout. Only theme preferences are stored in browser storage.

## Where to edit code

| File | Responsibility |
| --- | --- |
| `src/main.jsx` | Application entry, runtime mode and error boundary. |
| `src/App.jsx` | Shared demo state, authentication routing, booking and admin actions. |
| `src/Auth.jsx` | Login, Google simulation, sign-up and profile-completion forms. |
| `src/AuthArt.jsx` | Original platformer and arcade-maze illustrations. |
| `src/Art.jsx` | Lobby world, console artwork and avatars. |
| `src/data.js` | Fictional seed records, hourly rates, currency and Bangladesh time helpers. |
| `src/components/PortalLayout.jsx` | Header, sidebar and responsive navigation. |
| `src/components/UI.jsx` | Shared page heading, statistics, status tags, filters and avatar picker. |
| `src/components/Modal.jsx` | Shared modal UI and Escape-key handling. |
| `src/domain/booking.js` | Availability, pricing, booking holds, payments, refunds and session rules. |
| `src/domain/validation.js` | Allowed profile/station fields and input rules. |
| `src/domain/statistics.js` | Customer hours, spending and net revenue calculations. |
| `src/features/lobby/Lobby.jsx` | Station cards, filtering and Find a Station. |
| `src/features/bookings/Reservation.jsx` | Date, duration, squad, time slots and demo checkout. |
| `src/features/admin/LiveStations.jsx` | Admin-only station monitoring and remaining session time. |
| `src/features/admin/WalkInBooking.jsx` | Guest reservation, cash confirmation and bKash demo checkout. |
| `src/features/bookings/TimeSlotPicker.jsx` | Shared time-slot selection for both booking flows. |
| `src/features/bookings/Bookings.jsx` | Reservation history and admin cancellation/end actions. |
| `src/features/payments/Payments.jsx` | Payment history, invoice actions and CSV export. |
| `src/features/payments/InvoicePreview.jsx` | Invoice dialog presentation. |
| `src/features/profile/Profile.jsx` | Player information and summary statistics. |
| `src/features/profile/ProfileEditor.jsx` | Editable player fields. |
| `src/features/profile/ProfileCover.jsx` | Static profile artwork (local SVG and CSS). |
| `src/features/admin/Dashboard.jsx` | Admin metrics and revenue chart. |
| `src/features/admin/Consoles.jsx` | Console management list. |
| `src/features/admin/StationEditor.jsx` | Add/edit console form. |
| `src/features/admin/Customers.jsx` | Customer list and CSV export. |
| `src/services/demoAuth.js` | Fictional authentication and registration. |
| `src/services/demoInvoice.js` | Client-generated demo PDF. |
| `src/services/apiClient.js` | Future HTTPS JSON request boundary, CSRF preparation, validation and error handling. |
| `src/config/runtime.js` | Explicit demo-mode gate. |
| `src/hooks/useTheme.js` | Theme preference only. |
| `src/utils/csv.js` | CSV serialization and spreadsheet formula-injection protection. |
| `src/utils/scroll.js` | Eased scrolling and cancellation. |
| `src/styles.css` | Global colors, component styles, animations and responsive rules. |
| `tests/` | Node unit tests, including mocked API transport. |

## Debugging a feature

Use **Ctrl+Shift+F** in Visual Studio to find a visible label, function name or CSS class. Start with the feature component in the table above, follow imports to the domain/service file, and change the smallest responsible function. Add or update a regression test before committing. Use browser developer tools for layout, console errors and network inspection.

### Booking-hour example (not changed by this refactor)

`OPENING_HOUR = 10` and `CLOSING_HOUR = 22` are in `src/domain/booking.js`. `TimeSlotPicker.jsx` and `PortalLayout.jsx` use the same constants. The final allowed start is `CLOSING_HOUR - duration`. A three-hour session can start at 19:00, but not 20:00.

### Coding conventions

- Use descriptive names, one statement per line, and consistent indentation.
- Keep UI, domain rules and API communication separate. Extract shared logic when it is actually reused; avoid wrapper layers that add no value.
- Explain reasons for non-obvious rules, not every line of code.
- Keep pricing and role checks on the server when real integration is available. Frontend checks are only UX and defense in depth.
- Commit meaningful changes and tests together. Do not commit `node_modules`, local `.env` files, `.vs`, keys, certificates or build output.

## Security and integration boundaries

No private values in React or `VITE_` configuration. The future backend must enforce authentication, authorization, ownership, booking overlap constraints, expiry, pricing, payment verification, refunds and invoice generation. The frontend demo does not provide production security. The proposed API client uses cookies with CSRF protection; finalize that contract with the .NET backend, including CORS and session lifecycle. The client supports JSON and encoded query parameters, not real OAuth or binary invoice downloads. The CSP in `netlify.toml` is intentionally restricted to the demo; review it with the actual backend and Google integration.

## Verification and deployment

Run `npm test`, lint (when configured), `npm audit` and `npm run build` before deployment. The supplied reference package has no lockfile or ESLint dependency configuration; retain your local synchronized lockfile and existing ESLint setup when integrating this refactor. The included GitHub workflow still uses `npm install`; once your lockfile is synchronized and committed, use `npm ci` for reproducible CI and add the existing lint command. Netlify publishes `dist` with SPA redirects and security headers. Use demo mode only for fictional testing.

See `TEST-RESULTS.txt` for checks actually executed. Full browser and production build verification is still required. Test login/logout, both roles, registration, profile updates, PDF download, console management, payments, responsive screens, reduced motion, and booking conflicts before merging.

## Admin counter booking and live monitoring

Sign in as the existing admin, open Walk-in Booking, select a guest, console, date, duration, players and available hourly start. For cash, confirm receipt and submit. For bKash, use the simulated checkout. Both flows share the same in-memory booking list and pricing/overlap rules. Successful payments appear in existing revenue totals, payment history and PDF invoices. No staff account or new revenue chart is needed.

Live Stations shows the next paid reservation, active countdown, pending hold, available or unavailable station. It uses the existing application-wide one-second clock. Countdown is removed from customer booking history.

**Limitations:** hourly starting slots only (not immediate minute-level counter starts); all bookings, payments and guest data are temporary demo state and reset on refresh. Browser tabs do not share state. Payment and refund confirmations are simulated, not actual money movement. The recorded actor and timestamp are demo metadata, not a durable audit log. Real deployment requires server authorization, atomic database reservations, provider verification, durable audit history and server time.

## Scheduled session lifecycle

Successful demo payment stores a Confirmed reservation. `getSessionStatus` derives Reserved, In use, or Completed from its scheduled Bangladesh start/end timestamps. Only an active session shows a gaming countdown in Admin → Live Stations. A future reservation does not occupy the station outside its reserved interval. Both customer and walk-in bookings use `isSlotBlocked` for overlap protection. Adjacent sessions are allowed. Pending payment holds expire after ten minutes or at the scheduled start, whichever comes first.

Demo state is in memory, so a page refresh loses newly created bookings. Real persistence, authoritative clock, concurrent reservation enforcement and payment verification require the backend.

### Cancellation and refund demo

Only administrators can cancel paid upcoming reservations. Customer-requested cancellations at least 30 minutes before the start retain BDT 50; later cancellations receive no refund. Café-related cancellations before the start waive the fee and refund the full payment. The confirmation dialog rechecks the time-based quote. Cash confirmation and bKash refund success are simulations. Original payment amounts remain intact; refund amounts and fees appear in payment history, invoice preview, PDF and CSV, and net revenue deducts only the refunded amount. Active sessions retain the existing end-session action, not cancellation. Production requires server-side refund verification and idempotency.
