# =============================================================================
# Project : Enoclave - private, end-to-end encrypted web chat
# File    : server/scripts/setup-local-db.ps1
# Purpose : One-command setup of a LOCAL PostgreSQL database for development
#           on Windows (Windows PowerShell 5.1 or newer). Run it from an
#           ADMINISTRATOR PowerShell (installing or starting a Windows service
#           needs administrator rights):
#             powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-local-db.ps1
#           What it does, in order: (1) if something already listens on the
#           PostgreSQL port it reuses it; (2) otherwise, if a PostgreSQL Windows
#           service exists it starts it; (3) otherwise it installs PostgreSQL 16
#           with winget in unattended mode (superuser password and port from
#           the parameters below) and waits for it to start; (4) creates the
#           database if it does not exist; (5) saves your current .env to
#           .env.neon (only if that copy does not exist yet and the current
#           DATABASE_URL is not already local) and sets DATABASE_URL in .env to
#           the local database. Parameters: -Password (default devpass; a
#           DEVELOPMENT password for this computer only), -Database (default
#           enoclave) and -Port (default 5432). The password is URL-encoded
#           before it is written into .env. Safe to run again: every step checks
#           the current state first. It never touches Neon.
# =============================================================================
param(
  [string]$Password = 'devpass',
  [string]$Database = 'enoclave',
  [int]$Port = 5432
)

if ($Database -notmatch '^[a-z][a-z0-9_]{0,30}$') {
  Write-Host 'The database name may only contain lowercase letters, digits and underscores.' -ForegroundColor Red
  exit 1
}

$ServerDir = Split-Path -Parent $PSScriptRoot
$EnvFile = Join-Path $ServerDir '.env'
$NeonCopy = Join-Path $ServerDir '.env.neon'

function Fail([string]$text) {
  Write-Host ''
  Write-Host $text -ForegroundColor Red
  exit 1
}

function Test-PortOpen {
  return [bool](Test-NetConnection -ComputerName 127.0.0.1 -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue)
}

function Wait-ForPort([int]$seconds) {
  for ($i = 0; $i -lt $seconds; $i++) {
    if (Test-PortOpen) { return $true }
    Start-Sleep -Seconds 1
  }
  return $false
}

function Test-IsAdmin {
  $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($identity)
  return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Find-Psql {
  $root = 'C:\Program Files\PostgreSQL'
  if (-not (Test-Path $root)) { return $null }
  $dir = Get-ChildItem $root -Directory | Sort-Object { [int]($_.Name -replace '\D', '0') } -Descending | Select-Object -First 1
  if (-not $dir) { return $null }
  $exe = Join-Path $dir.FullName 'bin\psql.exe'
  if (Test-Path $exe) { return $exe }
  return $null
}

$adminHelp = @"
Open PowerShell AS ADMINISTRATOR (Start menu, type PowerShell, right-click, Run as administrator), then run:
  cd "$ServerDir"
  powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-local-db.ps1
"@

Write-Host "Local database setup (port $Port, database '$Database')"

# 1-3. Make sure PostgreSQL is running.
if (Test-PortOpen) {
  Write-Host 'PostgreSQL is already listening on this port; using it.'
} else {
  $service = Get-Service | Where-Object { $_.Name -like 'postgresql*' } | Select-Object -First 1
  if ($service) {
    if (-not (Test-IsAdmin)) { Fail "A PostgreSQL service exists ($($service.Name)) but is not running, and starting it needs administrator rights.`n$adminHelp" }
    Write-Host "Starting the service $($service.Name)..."
    Start-Service -Name $service.Name -ErrorAction Stop
  } else {
    if (-not (Test-IsAdmin)) { Fail "Installing PostgreSQL needs administrator rights.`n$adminHelp" }
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
      Fail "winget is not available on this computer. Install PostgreSQL 16 manually from postgresql.org (port $Port, password '$Password'), then run this script again."
    }
    Write-Host 'Installing PostgreSQL 16 with winget (a few minutes; please wait)...'
    winget install --id PostgreSQL.PostgreSQL.16 --exact --source winget --accept-package-agreements --accept-source-agreements --override "--mode unattended --unattendedmodeui none --superpassword $Password --serverport $Port"
    if ($LASTEXITCODE -ne 0) { Fail 'The installation failed (see the messages above). You can install PostgreSQL manually from postgresql.org and run this script again.' }
  }
  Write-Host 'Waiting for PostgreSQL to accept connections...'
  if (-not (Wait-ForPort 90)) { Fail "PostgreSQL did not start listening on port $Port within 90 seconds. Check the service: Get-Service postgresql*" }
}

# 4. Create the database if it is missing.
$psql = Find-Psql
if (-not $psql) {
  Fail "PostgreSQL is running but psql.exe was not found under C:\Program Files\PostgreSQL. Create the database '$Database' yourself, then set DATABASE_URL in server\.env (see docs\LOCAL-DB.md)."
}
$env:PGPASSWORD = $Password
$exists = & $psql -h 127.0.0.1 -p $Port -U postgres -w -tAc "SELECT 1 FROM pg_database WHERE datname = '$Database'" 2>$null
if ($LASTEXITCODE -ne 0) {
  Fail "Could not log in as the 'postgres' user with the password '$Password'. If PostgreSQL was installed earlier with another password, run this script again with:  -Password YourPassword"
}
if (-not ("$exists".Trim() -eq '1')) {
  Write-Host "Creating the database '$Database'..."
  & $psql -h 127.0.0.1 -p $Port -U postgres -w -c "CREATE DATABASE $Database" 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail "Could not create the database '$Database'." }
} else {
  Write-Host "The database '$Database' already exists."
}
Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue

# 5. Point server\.env at the local database (keeping a copy of the Neon settings).
$url = "postgresql://postgres:$([uri]::EscapeDataString($Password))@127.0.0.1:$Port/$Database"
$lines = @()
if (Test-Path $EnvFile) { $lines = @(Get-Content $EnvFile) }

if ((-not (Test-Path $NeonCopy)) -and (Test-Path $EnvFile)) {
  $current = $lines | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
  if ($current -and ($current -notmatch '127\.0\.0\.1|localhost')) {
    Copy-Item $EnvFile $NeonCopy
    Write-Host 'Saved your previous settings to .env.neon (to go back: Copy-Item .env.neon .env -Force).'
  }
}

$found = $false
$out = @(foreach ($line in $lines) {
  if ($line -match '^DATABASE_URL=') { $found = $true; "DATABASE_URL=$url" } else { $line }
})
if (-not $found) { $out += "DATABASE_URL=$url" }
Set-Content -Path $EnvFile -Value $out
Write-Host 'server\.env now uses the local database.'

Write-Host ''
Write-Host 'Done. Next, in a normal terminal:' -ForegroundColor Green
Write-Host '  cd server'
Write-Host '  npm test -- day14.mjs'

# File: server/scripts/setup-local-db.ps1
# End of file