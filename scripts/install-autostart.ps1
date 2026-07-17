$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectDir = Split-Path -Parent $scriptDir
$batPath = Join-Path $projectDir "start-server.bat"

$startupDir = [Environment]::GetFolderPath("Startup")
$shortcutPath = Join-Path $startupDir "PrinterServer.lnk"

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $batPath
$shortcut.WorkingDirectory = $projectDir
$shortcut.WindowStyle = 7  # minimizado
$shortcut.Description = "Inicia o servidor de impressao da pizzaria"
$shortcut.Save()

Write-Host "Atalho criado em: $shortcutPath"
Write-Host "O servidor de impressao sera iniciado automaticamente no proximo login do Windows."
