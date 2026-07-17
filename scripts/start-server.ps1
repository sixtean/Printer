param(
    [int]$Port = 3333,
    [int]$TimeoutSeconds = 30
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectDir = Split-Path -Parent $scriptDir
$notify = Join-Path $scriptDir "notify-toast.ps1"

Set-Location $projectDir

function Test-PortOpen {
    param([int]$Port)
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        $ok = $iar.AsyncWaitHandle.WaitOne(300)
        if ($ok -and $client.Connected) {
            $client.EndConnect($iar)
            $client.Close()
            return $true
        }
        $client.Close()
        return $false
    } catch {
        return $false
    }
}

if (Test-PortOpen -Port $Port) {
    & $notify -Title "Servidor de Impressão" -Message "O servidor já estava em execução na porta $Port."
    exit 0
}

if (-not (Test-Path (Join-Path $projectDir "dist\server.js"))) {
    & $notify -Title "Servidor de Impressão" -Message "Compilando servidor pela primeira vez, aguarde..."
    Push-Location $projectDir
    npm run build
    Pop-Location
}

Start-Process -FilePath "node" -ArgumentList "dist\server.js" -WorkingDirectory $projectDir -WindowStyle Hidden

$deadline = (Get-Date).AddSeconds($TimeoutSeconds)
$up = $false
while ((Get-Date) -lt $deadline) {
    if (Test-PortOpen -Port $Port) {
        $up = $true
        break
    }
    Start-Sleep -Milliseconds 500
}

if ($up) {
    & $notify -Title "Servidor de Impressão" -Message "Servidor iniciado com sucesso em http://localhost:$Port"
} else {
    & $notify -Title "Servidor de Impressão" -Message "Falha ao iniciar o servidor (tempo esgotado apos $TimeoutSeconds s). Verifique o log."
}
