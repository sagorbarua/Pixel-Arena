# PIXEL ARENA

React frontend and ASP.NET Core API in one repository. Existing application code is unchanged.

## Local setup

Keep your existing Pixel-Arena .git directory. Back up the original repository and private settings before relocating files. Do not simply overlay the archive and leave the old root frontend files in place. Move tracked root frontend files to frontend/ as shown in docs/MIGRATION-REPORT.md; then copy the archive contents into the repository root. Preserve Git history.

Restore your original frontend/.env.local (formerly root .env.local). Restore the original backend development SQL connection privately (environment variable ConnectionStrings__DefaultConnection or original appsettings.Development.json; do not commit machine-specific credentials). Existing JWT/Google configuration must also remain available locally.

Open CafeManagementApi.slnx in Microsoft Visual Studio. Retain existing launch profiles and ports. Run backend with its existing profile.

In PowerShell from repository root:

```powershell
cd frontend
npm ci
npm test
npm run build
npm run dev
```

Frontend and backend are not newly integrated by this migration. Existing routes, API implementation and frontend behavior are preserved. Azure deployment is not configured by this change.

See docs/MIGRATION-REPORT.md, docs/SOURCE-INTEGRITY-REPORT.txt and docs/TEST-RESULTS.txt.
