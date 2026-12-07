# Pixel Arena — frontend refactor

One responsive React/Vite website. Original pixel artwork, Mario-inspired signup, Pac-Man-inspired login, CSS themes, portal layouts, and eased scroll retained. This is a hardened **demo**, not a production authentication system.

## Windows local setup
1. Install Node.js 22.12+ (or compatible newer LTS) and VS Code.
2. Extract this folder, open the folder containing package.json in VS Code, and open Terminal > New Terminal.
3. Run `npm install`, then `npm test`, then `npm audit --audit-level=high`. Review audit results; do not blindly run force fixes.
4. Run `npm run dev` and open the localhost URL printed by Vite.
5. Customer: player@example.com / Pixel123!; admin: admin@example.com / Admin123!. These are public fictional demo credentials. Use only fictional details in registration. Newly registered users can use the current session but cannot log in again after logout. All demo accounts, bookings and station changes reset on refresh. Theme preference persists.
6. Run `npm run build` to verify the production bundle. To preview demo production build, copy `.env.example` to `.env.local` before building, then run `npm run preview`.

## Modules
- `src/App.jsx`: demo session/state orchestration and portal routes.
- `src/Auth.jsx`, `src/AuthArt.jsx`, `src/Art.jsx`: authentication screens and original artwork.
- `src/features/`: lobby, booking, payments, profile and admin page components.
- `src/components/`: shared UI and modal.
- `src/domain/`: pure booking rules and profile/console validation.
- `src/services/demoAuth.js`, `demoInvoice.js`: isolated simulation and demo PDF generation.
- `src/services/apiClient.js`: future HTTPS JSON transport, tested with mocked fetch; not yet connected to UI or any server.
- `src/config/runtime.js`: explicit demo gate; unsupported live mode fails closed.
- `src/hooks/useTheme.js`: theme-only persistence.
- `src/utils/`: CSV serialization and animated scrolling.
- `tests/`: Node built-in unit tests, including mocked transport tests.

## Security and integration boundary
All frontend data and role checks are untrusted. Server must enforce every ownership check, booking overlap constraint, reservation expiry, price, payment, refund and invoice operation. Do not deploy demo with actual users or payments. No database, Google, JWT or payment secrets in VITE_ variables. The proposed API transport uses cookies and CSRF tokens; the server contract, token lifecycle, cross-origin cookie policy and CORS must be finalized together. No real API calls currently occur. Future API integration must replace demo state, not silently fall back to it. The client is JSON-only, and intentionally does not yet cover binary invoice download, query parameters or auth flows. Production defaults to a disabled screen; set VITE_APP_MODE=demo explicitly only for a public fictional demonstration. Netlify config includes SPA redirects and demo CSP. Adjust connect-src and auth policy for actual integration. HTTPS is required outside loopback. Existing previous-version browser storage is not read; clear old site data in DevTools if desired.

## Deployment and verification
Netlify: build `npm run build`, publish `dist`; set `VITE_APP_MODE=demo` only for a demo. GitHub workflow runs tests, dependency install, audit and build. Commit the generated package-lock.json after successful dependency installation and change CI to npm ci for reproducibility. Do not commit .env files or node_modules.

Executed: 21/21 dependency-free unit tests, and TypeScript parser checks for 25 JavaScript/JSX source modules. No npm dependencies were installed in the execution environment; full Vite build, npm audit, browser UI tests, PDF rendering/download, accessibility and deployment tests remain unverified. jsPDF minimum raised to 4.2.1 (GHSA-wfv2-pwc8-crg5); this is not a complete dependency audit. See TEST-RESULTS.txt. The visual assets and existing CSS were retained, with a demo indicator added. No real security certification is implied.

Browser acceptance checklist: login/logout both roles; signup and profile validation; direct admin URL as customer; light/dark; 320/390/768/1440px layouts; reduced motion; Find a Station scroll; booking overlap and expired checkout; admin station changes; CSV formula-like content; PDF; reload resets demo; production gate and Netlify headers. Before live deployment, complete all checks against the ASP.NET backend and Azure SQL.
