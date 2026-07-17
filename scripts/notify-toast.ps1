param(
    [string]$Title = "Printer Server",
    [string]$Message = "",
    [int]$DurationMs = 6000
)

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$notify = New-Object System.Windows.Forms.NotifyIcon
$notify.Icon = [System.Drawing.SystemIcons]::Information
$notify.Visible = $true
$notify.BalloonTipTitle = $Title
$notify.BalloonTipText = $Message
$notify.BalloonTipIcon = [System.Windows.Forms.ToolTipIcon]::Info
$notify.ShowBalloonTip($DurationMs)

Start-Sleep -Milliseconds ($DurationMs + 500)
$notify.Dispose()
