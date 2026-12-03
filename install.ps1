# Copies the cat cafe layout into herdr-app. Existing files are backed up first.
$ErrorActionPreference = 'Stop'
$zh = (Get-Culture).Name -like 'zh*'
function Get-Message($chinese, $english) { if ($zh) { $chinese } else { $english } }
$target = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { Join-Path $HOME '.config/herdr-app' }
if (-not (Test-Path $target)) { throw (Get-Message "找不到 $target，請先安裝並開啟一次 herdr-app。" "$target not found. Install herdr-app and open it once first.") }
$backup = Join-Path $target ("cat-cafe-backup-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$items = 'layouts/cat-cafe.json', 'layouts/cat-cafe.svg', 'themes/cat-cafe.json', 'themes/cat-cafe-tokyo.json', 'mods/cat-cafe', 'mods/cat-cafe-toast'
foreach ($item in $items) {
    $dest = Join-Path $target $item
    if (Test-Path $dest) {
        $saved = Join-Path $backup $item
        New-Item -ItemType Directory -Force (Split-Path $saved) | Out-Null
        Move-Item $dest $saved
    }
    New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
    Copy-Item -Recurse (Join-Path $PSScriptRoot $item) $dest
}
if (Test-Path $backup) { Write-Host (Get-Message "原有檔案已備份到 $backup" "Existing files backed up to $backup") }
Write-Host (Get-Message '安裝完成。在 herdr-app 按 Ctrl+Shift+L 切換到 cat-cafe 版面。' 'Installed. Press Ctrl+Shift+L in herdr-app to switch to the cat-cafe layout.')
