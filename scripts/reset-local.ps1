# MentorMatch Phase 8.3 - destructive LOCAL-ONLY reset + seed.
# Execute in project root with Windows PowerShell:
# powershell -ExecutionPolicy Bypass -File .\scripts\reset-local.ps1
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if (-not (Test-Path '.\prisma\schema.prisma')) { throw 'Hay mo Terminal tai thu muc goc MentorMatch.' }
if (-not (Test-Path '.\.env')) { throw 'Khong tim thay .env trong thu muc project.' }
if (-not (Test-Path '.\scripts\check-local-db.cjs')) { throw 'Thieu scripts/check-local-db.cjs' }
if (-not (Test-Path '.\scripts\seed-phase8-3.ts')) { throw 'Thieu scripts/seed-phase8-3.ts' }

# No node -e here: avoids Windows PowerShell quoting/escaping pitfalls.
# Capture only the validated connection URL from the helper's stdout.
$dbUrl = & node '.\scripts\check-local-db.cjs'
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($dbUrl)) {
  throw 'DATABASE_URL khong an toan hoac khong hop le. KHONG reset.'
}
# Force Prisma and checker to use the exact same validated local URL,
# even when other env-loading mechanisms or prisma.config.ts are present.
$env:DATABASE_URL = $dbUrl

Write-Host ''
Write-Host 'CANH BAO: Se XOA TOAN BO du lieu trong PostgreSQL LOCAL theo DATABASE_URL.' -ForegroundColor Yellow
Write-Host 'Bao gom Admin, Mentor, Mentee, Booking, PaymentOrder va lich hoc.' -ForegroundColor Yellow
Write-Host 'Chi tiep tuc neu da sao luu du lieu can giu.' -ForegroundColor Yellow
$confirmation = Read-Host 'Nhap chinh xac RESET LOCAL MENTORMATCH de xac nhan'
if ($confirmation -cne 'RESET LOCAL MENTORMATCH') {
  Write-Host 'Da huy; khong xoa du lieu.' -ForegroundColor Green
  exit 0
}

Write-Host 'Dang reset local database...' -ForegroundColor Yellow
& npx prisma migrate reset --force
if ($LASTEXITCODE -ne 0) { throw 'Prisma migrate reset that bai. Dung tai day.' }
& npx prisma generate
if ($LASTEXITCODE -ne 0) { throw 'Prisma generate that bai. Dung tai day.' }
& npx tsx scripts/seed-phase8-3.ts
if ($LASTEXITCODE -ne 0) { throw 'Seed that bai. Kiem tra log; KHONG reset lai cho den khi sua loi.' }
Write-Host 'HOAN THANH: Da reset local database va seed du lieu Phase 8.3.' -ForegroundColor Green
