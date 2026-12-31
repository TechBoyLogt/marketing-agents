# Registers (or removes) a weekly Windows scheduled task that runs the /leads pipeline unattended.
#
#   powershell -ExecutionPolicy Bypass -File tools\schedule-leads.ps1                 # Monday 07:00
#   powershell -ExecutionPolicy Bypass -File tools\schedule-leads.ps1 -Day Tuesday -Time 06:30
#   powershell -ExecutionPolicy Bypass -File tools\schedule-leads.ps1 -RunNow         # one test run, now
#   powershell -ExecutionPolicy Bypass -File tools\schedule-leads.ps1 -Remove
#
# Runs as the logged-in user, only when that user is logged in (uses their Claude Code sign-in).
# The run only gets the tools it needs: no mail, no browser, no push. Log: logs\leads-<date>.log
param(
  [string]$Day = 'Monday',
  [string]$Time = '07:00',
  [switch]$RunNow,
  [switch]$Remove
)
$ErrorActionPreference = 'Stop'
$TaskName = 'Marketing leads (wekelijks)'
$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

if ($Remove) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
  Write-Host "Taak '$TaskName' verwijderd."
  return
}

$claude = (Get-Command claude -ErrorAction SilentlyContinue).Source
if (-not $claude) { throw 'claude niet gevonden in PATH. Installeer Claude Code en log in.' }

$allowed = @(
  'Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'Agent', 'Skill',
  'Bash(node tools/leads.js:*)', 'Bash(npm run leads:*)', 'Bash(npm run word:*)',
  'Bash(git add:*)', 'Bash(git commit:*)', 'Bash(git status:*)'
) -join ','

$runner = Join-Path $Repo 'tools\run-leads.ps1'
@"
`$ErrorActionPreference = 'Continue'
Set-Location '$Repo'
New-Item -ItemType Directory -Force logs | Out-Null
`$log = "logs\leads-`$(Get-Date -Format yyyy-MM-dd).log"
& '$claude' -p '/leads' --allowedTools '$allowed' *>&1 | Out-File -Encoding utf8 `$log
"@ | Out-File -Encoding utf8 $runner

if ($RunNow) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File $runner
  Write-Host "Klaar. Zie logs\ voor het verslag."
  return
}

$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$runner`"" -WorkingDirectory $Repo
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek $Day -At $Time
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 2) `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings `
  -Description 'Maakt elke week een conceptlijst leads voor sales (drafts/sales). Neemt nooit contact op.' -Force | Out-Null
Write-Host "Taak '$TaskName' staat op elke $Day om $Time. Verwijderen: tools\schedule-leads.ps1 -Remove"
