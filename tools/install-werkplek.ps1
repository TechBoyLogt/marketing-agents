# Installs the marketing agents workspace on a new Windows PC. Safe to run again (skips what is already there).
# Started by the one-line command in README.md ("Installeren op een nieuwe pc"), after this repo is cloned.
#
#   powershell -ExecutionPolicy Bypass -File tools\install-werkplek.ps1
#
# Does: Node.js LTS (winget), Claude Code, clone the website repo next to this repo, an empty ../blogs folder if missing,
# npm install, .claude/settings.local.json with the extra folders. Signing in to Claude is the last, manual step.
$ErrorActionPreference = 'Stop'
$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$Root = Split-Path $Repo -Parent
function Update-PathEnv {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ";$HOME\.local\bin"
}
function Step($t) { Write-Host "`n== $t" -ForegroundColor Cyan }

Step 'Node.js'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  Update-PathEnv
}
node --version

Step 'Claude Code'
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
  Invoke-RestMethod https://claude.ai/install.ps1 | Invoke-Expression
  Update-PathEnv
}
if (Get-Command claude -ErrorAction SilentlyContinue) { claude --version } else { Write-Host 'Claude Code staat erop, maar open een nieuw PowerShell-venster om hem te vinden.' }

Step 'website (naast deze repo)'
$WebsiteRepo = 'https://github.com/<your-org>/<your-repo>.git'  # vul je website-repo in
$web = Join-Path $Root 'website'
if (Test-Path $web) { Write-Host 'Staat er al.' }
elseif ($WebsiteRepo -match '<') { Write-Host 'Geen website-repo ingevuld (zie $WebsiteRepo in dit script); overgeslagen.' }
else { git clone $WebsiteRepo $web }

Step 'blogs (map met voorbeeldblogs)'
$blogs = Join-Path $Root 'blogs'
if (-not (Test-Path $blogs)) {
  New-Item -ItemType Directory -Force $blogs | Out-Null
  Write-Host 'Lege map gemaakt. De maintainer zet de voorbeeldblogs er later in (geen git-repo); de werkplek werkt ook zonder.'
} else { Write-Host 'Staat er al.' }

Step 'npm install'
Push-Location $Repo
npm install
Pop-Location

Step 'Lokale instellingen'
$local = Join-Path $Repo '.claude\settings.local.json'
if (-not (Test-Path $local)) {
  @{
    permissions           = @{ additionalDirectories = @($web, $blogs) }
  } | ConvertTo-Json -Depth 5 | Out-File -Encoding utf8 $local
  Write-Host "Geschreven: $local"
} else { Write-Host 'Staat er al; niet aangepast.' }

Write-Host "`nKlaar. Laatste stap, eenmalig: inloggen bij Claude." -ForegroundColor Green
Write-Host "  cd `"$Repo`""
Write-Host '  claude            (log in in de browser; zet in claude.ai ook de Docs-connector aan)'
Write-Host 'Daarna elke week:  npm run weekrun'
