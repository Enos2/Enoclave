# =============================================================================
# Project : Enoclave - private, end-to-end encrypted web chat
# File    : tools/ship.ps1
# Purpose : The safe way to send changes to GitHub. Run it from anywhere:
#             powershell -ExecutionPolicy Bypass -File tools\ship.ps1 "what you changed"
#           It does three things and STOPS at the first problem, so a broken
#           change never reaches the repository: (1) runs the file check - no
#           empty, cut-off or misplaced file, every import resolves; (2) runs the
#           web app unit tests; (3) only then commits everything with your message
#           and pushes. The continuous checks on GitHub still run afterwards (the
#           server suites and the browser tests are too slow to run before every
#           push), and their results appear in the ci-results branch a few minutes
#           later. If there is nothing to commit it says so and does nothing.
# =============================================================================
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [string]$Message
)

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Stop-Here([string]$text) {
  Write-Host ''
  Write-Host $text -ForegroundColor Red
  exit 1
}

Write-Host '1/3 Checking that every file is complete and every import resolves...'
node tools/check-files.mjs client server/src server/tests server/scripts docs tools .github README.md SECURITY.md
if ($LASTEXITCODE -ne 0) { Stop-Here 'NOT pushed. Fix the problems listed above (an empty or cut-off file is the usual cause), then run this again.' }

Write-Host ''
Write-Host '2/3 Running the web app unit tests...'
Push-Location client
npm test
$testCode = $LASTEXITCODE
Pop-Location
if ($testCode -ne 0) { Stop-Here 'NOT pushed. A unit test failed (see above).' }

Write-Host ''
Write-Host '3/3 Committing and pushing...'
git add -A
$pending = git status --porcelain
if (-not $pending) {
  Write-Host 'Nothing to commit.'
  exit 0
}
git commit -m $Message
if ($LASTEXITCODE -ne 0) { Stop-Here 'The commit failed.' }
git push
if ($LASTEXITCODE -ne 0) { Stop-Here 'The push failed.' }
Write-Host 'Pushed. GitHub is checking it now; results appear in the ci-results branch in a few minutes.' -ForegroundColor Green

# File: tools/ship.ps1
# End of file