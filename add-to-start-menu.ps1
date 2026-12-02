# Creates a "Glass Todo" shortcut in your Start Menu.
# The shortcut runs Electron directly on this folder, so no terminal window is needed.

$appDir   = $PSScriptRoot
$electron = Join-Path $appDir 'node_modules\electron\dist\electron.exe'

if (-not (Test-Path $electron)) {
    Write-Host "Electron not found. Run 'npm install' in this folder first." -ForegroundColor Red
    Read-Host 'Press Enter to close'
    exit 1
}

$startMenu = [Environment]::GetFolderPath('Programs')   # %APPDATA%\Microsoft\Windows\Start Menu\Programs
$lnkPath   = Join-Path $startMenu 'Glass Todo.lnk'

$shell    = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($lnkPath)
$shortcut.TargetPath       = $electron
$shortcut.Arguments        = '"' + $appDir + '"'
$shortcut.WorkingDirectory = $appDir
$shortcut.IconLocation     = "$electron,0"
$shortcut.Description      = 'Glass Todo'
$shortcut.Save()

Write-Host "Added 'Glass Todo' to your Start Menu." -ForegroundColor Green
Write-Host $lnkPath
Start-Sleep -Seconds 2
