# Monorepo migration

Original uploads: pixel-arena.zip and CafeManagementApi (1).zip.

83 retained files byte-identical; 5 configuration files changed. All source files, assets, tests, package manifests and project files preserved.

## Changed configuration
- CafeManagementApi.slnx
- .github/workflows/frontend.yml
- netlify.toml
- .gitignore
- backend/CafeManagementApi/appsettings.Development.json

Development SQL connection string cleared for portability/privacy; restore your original local appsettings.Development.json or set ConnectionStrings__DefaultConnection locally. No API or React routes changed. Backend README retained.

## Excluded
Generated dependencies and builds, Git metadata (both archives), backend GitHub configuration, IDE caches, machine-specific user settings, frontend .env.local and Visual Studio templates. Restore .env.local privately.

## File relocation manifest
- frontend: `.editorconfig` → `.editorconfig`
- frontend: `.env.example` → `frontend/.env.example`
- frontend: `.gitattributes` → `.gitattributes`
- frontend: `.github/workflows/frontend.yml` → `.github/workflows/frontend.yml`
- frontend: `.gitignore` → `.gitignore`
- frontend: `eslint.config.js` → `frontend/eslint.config.js`
- frontend: `index.html` → `frontend/index.html`
- frontend: `netlify.toml` → `netlify.toml`
- frontend: `package-lock.json` → `frontend/package-lock.json`
- frontend: `package.json` → `frontend/package.json`
- frontend: `postcss.config.js` → `frontend/postcss.config.js`
- frontend: `public/favicon.svg` → `frontend/public/favicon.svg`
- frontend: `public/icons.svg` → `frontend/public/icons.svg`
- frontend: `README.md` → `frontend/README.md`
- frontend: `src/App.css` → `frontend/src/App.css`
- frontend: `src/App.jsx` → `frontend/src/App.jsx`
- frontend: `src/Art.jsx` → `frontend/src/Art.jsx`
- frontend: `src/assets/hero.png` → `frontend/src/assets/hero.png`
- frontend: `src/assets/react.svg` → `frontend/src/assets/react.svg`
- frontend: `src/assets/vite.svg` → `frontend/src/assets/vite.svg`
- frontend: `src/Auth.jsx` → `frontend/src/Auth.jsx`
- frontend: `src/AuthArt.jsx` → `frontend/src/AuthArt.jsx`
- frontend: `src/components/Modal.jsx` → `frontend/src/components/Modal.jsx`
- frontend: `src/components/PortalLayout.jsx` → `frontend/src/components/PortalLayout.jsx`
- frontend: `src/components/UI.jsx` → `frontend/src/components/UI.jsx`
- frontend: `src/config/runtime.js` → `frontend/src/config/runtime.js`
- frontend: `src/data.js` → `frontend/src/data.js`
- frontend: `src/domain/booking.js` → `frontend/src/domain/booking.js`
- frontend: `src/domain/statistics.js` → `frontend/src/domain/statistics.js`
- frontend: `src/domain/validation.js` → `frontend/src/domain/validation.js`
- frontend: `src/features/admin/Consoles.jsx` → `frontend/src/features/admin/Consoles.jsx`
- frontend: `src/features/admin/Customers.jsx` → `frontend/src/features/admin/Customers.jsx`
- frontend: `src/features/admin/Dashboard.jsx` → `frontend/src/features/admin/Dashboard.jsx`
- frontend: `src/features/admin/LiveStations.jsx` → `frontend/src/features/admin/LiveStations.jsx`
- frontend: `src/features/admin/StationEditor.jsx` → `frontend/src/features/admin/StationEditor.jsx`
- frontend: `src/features/admin/WalkInBooking.jsx` → `frontend/src/features/admin/WalkInBooking.jsx`
- frontend: `src/features/bookings/Bookings.jsx` → `frontend/src/features/bookings/Bookings.jsx`
- frontend: `src/features/bookings/Reservation.jsx` → `frontend/src/features/bookings/Reservation.jsx`
- frontend: `src/features/bookings/TimeSlotPicker.jsx` → `frontend/src/features/bookings/TimeSlotPicker.jsx`
- frontend: `src/features/lobby/arena-banner-mobile.webp` → `frontend/src/features/lobby/arena-banner-mobile.webp`
- frontend: `src/features/lobby/arena-banner.webp` → `frontend/src/features/lobby/arena-banner.webp`
- frontend: `src/features/lobby/lobby-banner.css` → `frontend/src/features/lobby/lobby-banner.css`
- frontend: `src/features/lobby/Lobby.jsx` → `frontend/src/features/lobby/Lobby.jsx`
- frontend: `src/features/payments/InvoicePreview.jsx` → `frontend/src/features/payments/InvoicePreview.jsx`
- frontend: `src/features/payments/Payments.jsx` → `frontend/src/features/payments/Payments.jsx`
- frontend: `src/features/profile/profile-cover.css` → `frontend/src/features/profile/profile-cover.css`
- frontend: `src/features/profile/profile-cover.svg` → `frontend/src/features/profile/profile-cover.svg`
- frontend: `src/features/profile/Profile.jsx` → `frontend/src/features/profile/Profile.jsx`
- frontend: `src/features/profile/ProfileCover.jsx` → `frontend/src/features/profile/ProfileCover.jsx`
- frontend: `src/features/profile/ProfileEditor.jsx` → `frontend/src/features/profile/ProfileEditor.jsx`
- frontend: `src/hooks/useTheme.js` → `frontend/src/hooks/useTheme.js`
- frontend: `src/index.css` → `frontend/src/index.css`
- frontend: `src/main.jsx` → `frontend/src/main.jsx`
- frontend: `src/services/apiClient.js` → `frontend/src/services/apiClient.js`
- frontend: `src/services/demoAuth.js` → `frontend/src/services/demoAuth.js`
- frontend: `src/services/demoInvoice.js` → `frontend/src/services/demoInvoice.js`
- frontend: `src/styles.css` → `frontend/src/styles.css`
- frontend: `src/utils/csv.js` → `frontend/src/utils/csv.js`
- frontend: `src/utils/scroll.js` → `frontend/src/utils/scroll.js`
- frontend: `tailwind.config.js` → `frontend/tailwind.config.js`
- frontend: `TEST-RESULTS.txt` → `frontend/TEST-RESULTS.txt`
- frontend: `tests/apiClient.test.js` → `frontend/tests/apiClient.test.js`
- frontend: `tests/domain.test.js` → `frontend/tests/domain.test.js`
- frontend: `tests/refund.test.js` → `frontend/tests/refund.test.js`
- frontend: `tests/sessionLifecycle.test.js` → `frontend/tests/sessionLifecycle.test.js`
- frontend: `tests/statistics.test.js` → `frontend/tests/statistics.test.js`
- frontend: `tests/walkIn.test.js` → `frontend/tests/walkIn.test.js`
- frontend: `vite.config.js` → `frontend/vite.config.js`
- backend: `CafeManagementApi/appsettings.Development.json` → `backend/CafeManagementApi/appsettings.Development.json`
- backend: `CafeManagementApi/appsettings.json` → `backend/CafeManagementApi/appsettings.json`
- backend: `CafeManagementApi/CafeManagementApi.csproj` → `backend/CafeManagementApi/CafeManagementApi.csproj`
- backend: `CafeManagementApi/CafeManagementApi.http` → `backend/CafeManagementApi/CafeManagementApi.http`
- backend: `CafeManagementApi/Controllers/AuthContoller.cs` → `backend/CafeManagementApi/Controllers/AuthContoller.cs`
- backend: `CafeManagementApi/Controllers/AuthController.cs` → `backend/CafeManagementApi/Controllers/AuthController.cs`
- backend: `CafeManagementApi/Data/ApplicationDbContext.cs` → `backend/CafeManagementApi/Data/ApplicationDbContext.cs`
- backend: `CafeManagementApi/Data/DbSeeder.cs` → `backend/CafeManagementApi/Data/DbSeeder.cs`
- backend: `CafeManagementApi/DTOs/AuthResponseDto.cs` → `backend/CafeManagementApi/DTOs/AuthResponseDto.cs`
- backend: `CafeManagementApi/DTOs/CompleteProfileDto.cs` → `backend/CafeManagementApi/DTOs/CompleteProfileDto.cs`
- backend: `CafeManagementApi/DTOs/GoogleLoginDto.cs` → `backend/CafeManagementApi/DTOs/GoogleLoginDto.cs`
- backend: `CafeManagementApi/Models/User.cs` → `backend/CafeManagementApi/Models/User.cs`
- backend: `CafeManagementApi/Program.cs` → `backend/CafeManagementApi/Program.cs`
- backend: `CafeManagementApi/Properties/launchSettings.json` → `backend/CafeManagementApi/Properties/launchSettings.json`
- backend: `CafeManagementApi/Services/AuthService.cs` → `backend/CafeManagementApi/Services/AuthService.cs`
- backend: `CafeManagementApi/Services/JwtService.cs` → `backend/CafeManagementApi/Services/JwtService.cs`
- backend: `CafeManagementApi/Settings/GoogleSettings.cs` → `backend/CafeManagementApi/Settings/GoogleSettings.cs`
- backend: `CafeManagementApi/Settings/JwtSettings.cs` → `backend/CafeManagementApi/Settings/JwtSettings.cs`
- backend: `CafeManagementApi.slnx` → `CafeManagementApi.slnx`
- backend: `README.md` → `backend/README.md`
