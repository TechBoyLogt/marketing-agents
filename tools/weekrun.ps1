# One command for the whole week: runs /weekrun unattended with Claude Code and writes a log.
#
#   npm run weekrun                 # next week
#   npm run weekrun -- 51           # a specific week
#   powershell -ExecutionPolicy Bypass -File tools\weekrun.ps1 51
#
# Uses the logged-in user's Claude Code sign-in. Only the tools the run needs: no mail, no browser, no push,
# no publishing.
param([string]$Week = '')
$ErrorActionPreference = 'Continue'
$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $Repo

$claude = (Get-Command claude -ErrorAction SilentlyContinue).Source
if (-not $claude) { Write-Host 'claude niet gevonden in PATH. Installeer Claude Code en log in.'; exit 1 }

$allowed = @(
  'Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'Agent', 'Skill',
  'Bash(node tools/*:*)', 'Bash(npm run:*)', 'Bash(git add:*)', 'Bash(git commit:*)', 'Bash(git status:*)',
  'mcp__claude_ai_Claude_Docs__batch', 'mcp__claude_ai_Claude_Docs__update', 'mcp__claude_ai_Claude_Docs__read',
  'mcp__claude_ai_Claude_Docs__create', 'mcp__claude_ai_Claude_Docs__query', 'mcp__claude_ai_Claude_Docs__export',
  'mcp__claude_ai_Claude_Docs__guide', 'mcp__claude-artifacts__upload_asset'
) -join ','

New-Item -ItemType Directory -Force logs | Out-Null
$log = "logs\weekrun-$(Get-Date -Format yyyy-MM-dd-HHmm).log"
Write-Host "Weekrun gestart$(if ($Week) { " voor week $Week" }). Dit duurt even; verslag in $log"
$prompt = ("/weekrun " + $Week).Trim()
& $claude -p $prompt --allowedTools $allowed *>&1 | Tee-Object -FilePath $log
Write-Host "Klaar. De link naar het weekdocument staat hierboven en in drafts\ops\weekoverzicht\."
