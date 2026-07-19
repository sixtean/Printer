$ErrorActionPreference = "Stop"

Write-Host "Consultando a versao LTS mais recente do Node.js..."
$index = Invoke-RestMethod -Uri "https://nodejs.org/dist/index.json"
$lts = $index | Where-Object { $_.lts } | Select-Object -First 1

if (-not $lts) {
    Write-Host "Nao foi possivel encontrar uma versao LTS do Node.js no indice oficial."
    exit 1
}

$version = $lts.version
$arch = if ([Environment]::Is64BitOperatingSystem) { "x64" } else { "x86" }
$fileName = "node-$version-$arch.msi"
$url = "https://nodejs.org/dist/$version/$fileName"
$installerPath = Join-Path $env:TEMP $fileName

Write-Host "Baixando Node.js $version ($arch)..."
Invoke-WebRequest -Uri $url -OutFile $installerPath

Write-Host "Instalando Node.js (uma janela do Windows pode pedir confirmacao/UAC, clique em Sim)..."
$proc = Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$installerPath`" /qn /norestart" -Wait -PassThru

Remove-Item $installerPath -ErrorAction SilentlyContinue

if ($proc.ExitCode -ne 0) {
    Write-Host "Instalacao do Node.js falhou (codigo de saida $($proc.ExitCode))."
    exit 1
}

Write-Host "Node.js instalado com sucesso."
exit 0
