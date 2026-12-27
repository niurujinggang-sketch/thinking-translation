# Installs (or updates, or with -Uninstall removes) thinking-translation for this Windows user.
param([switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$name = 'thinking-translation'
$config = $env:CLAUDE_CONFIG_DIR
if (-not $config) { $config = Join-Path $env:USERPROFILE '.claude' }
$target = Join-Path $config $name

# The desktop app carries its own copy of Claude Code, so look there too. Newest first.
$found = @()
$onPath = Get-Command claude.exe -ErrorAction SilentlyContinue
if ($onPath) { $found += Get-Item $onPath.Source }
$found += @(Get-ChildItem -ErrorAction SilentlyContinue -Path @(
  "$env:USERPROFILE\.local\bin\claude.exe",
  "$env:LOCALAPPDATA\Claude-Data\claude_*\claude-code\*\*\claude.exe",
  "$env:APPDATA\Claude\claude-code\*\claude.exe",
  "$env:APPDATA\Claude\claude-code\*\*\claude.exe",
  "$env:LOCALAPPDATA\Packages\Claude_*\LocalCache\Roaming\Claude\claude-code\*\claude.exe"
))
$claude = $found | Sort-Object { try { [version]$_.VersionInfo.FileVersion } catch { [version]'0.0' } }, LastWriteTime -Descending | Select-Object -First 1
if (-not $claude) { Write-Host 'Claude Code was not found. Install it, open its Code tab once, then run this again.'; exit 1 }
$claude = $claude.FullName
Write-Host "Using $claude"

if ($Uninstall) {
  & $claude plugin uninstall "$name@$name"
  & $claude plugin marketplace remove $name
  if (Test-Path $target) { Remove-Item -Recurse -Force $target }
  Write-Host 'Removed.'
  exit 0
}

# Keep a copy that stays put: Claude Code reads the mod from this folder.
if ($PSScriptRoot -ne $target) {
  if (Test-Path $target) { Remove-Item -Recurse -Force $target }
  New-Item -ItemType Directory -Force $target | Out-Null
  foreach ($item in '.claude-plugin', 'plugin', 'README.md', 'LICENSE') {
    Copy-Item -Recurse -Force (Join-Path $PSScriptRoot $item) $target
  }
}
& $claude plugin marketplace add $target
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not add it.'; exit 1 }
& $claude plugin install "$name@$name" --scope user
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not install it.'; exit 1 }
Write-Host ''
Write-Host 'Done. Start a new session, or type /reload-plugins in an open one.'
