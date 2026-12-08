# Installs into an isolated managed folder; never removes unrecognised installations.
$ErrorActionPreference = 'Stop'
$source = $PSScriptRoot
$root = Join-Path $env:LOCALAPPDATA 'OctonionSpaceflight'
$current = Join-Path $root 'current'
$marker = '.octonion-managed'
$stage = Join-Path $root ('stage-' + [guid]::NewGuid().ToString('N'))
$backup = Join-Path $root ('previous-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '-' + [guid]::NewGuid().ToString('N').Substring(0,8))
if (!(Test-Path -LiteralPath (Join-Path $source 'game\PLAY.html')) -or !(Test-Path -LiteralPath (Join-Path $source 'manifest.json'))) { throw 'Extract the entire game ZIP before installing.' }
if ($source.StartsWith($root + '\', [StringComparison]::OrdinalIgnoreCase) -or $source -eq $root) { throw 'Run this installer from a newly extracted folder outside the managed installation directory.' }
if ((Test-Path -LiteralPath $current) -and !(Test-Path -LiteralPath (Join-Path $current $marker))) { throw 'Existing folder is not a managed installation. Nothing changed.' }
Write-Host 'Close the previous game and Node launcher first. Export story journals and back up dedicated saves. No personal files will be deleted.'
Write-Host "Install location: $current"
if ((Read-Host 'Type INSTALL to replace the managed current version and keep a rollback copy') -cne 'INSTALL') { Write-Host 'Cancelled.'; exit 0 }
New-Item -ItemType Directory -Path $root -Force | Out-Null
New-Item -ItemType Directory -Path $stage | Out-Null
try {
  Get-ChildItem -LiteralPath $source -Force | Where-Object { $_.Name -notin @('.git','node_modules','.octonion-managed') } | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $stage -Recurse -Force }
  $manifest = Get-Content -LiteralPath (Join-Path $stage 'manifest.json') -Raw | ConvertFrom-Json
  if ($manifest.game -ne 'octonion-spaceflight' -or $manifest.version -ne '0.13.0') { throw 'Unexpected game or version.' }
  foreach ($entry in $manifest.files) {
    if ($entry.path -notmatch '^[-\w.]+(/[-\w.]+)*$' -or $entry.path.Split('/') -contains '..' -or $entry.path.Split('/') -contains '.') { throw 'Invalid manifest path.' }
    $file = Join-Path $stage $entry.path
    if (!(Test-Path -LiteralPath $file -PathType Leaf) -or (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.sha256) { throw "Checksum failed: $($entry.path)" }
  }
  Set-Content -LiteralPath (Join-Path $stage $marker) -Value '0.13.0'
  if (Test-Path -LiteralPath $current) { Move-Item -LiteralPath $current -Destination $backup }
  try { Move-Item -LiteralPath $stage -Destination $current } catch { if ((Test-Path -LiteralPath $backup) -and !(Test-Path -LiteralPath $current)) { Move-Item -LiteralPath $backup -Destination $current }; throw }
  Write-Host "Installed: $current"
  if (Test-Path -LiteralPath $backup) { Write-Host "Previous version preserved: $backup" }
  Start-Process explorer.exe -ArgumentList ('"' + $current + '"')
} catch { Write-Warning "Installation did not finish. Inspect any staging folder: $stage"; throw }
