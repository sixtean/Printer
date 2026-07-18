@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo  Instalando o servidor de impressao
echo ============================================

where node >nul 2>nul
if errorlevel 1 (
    echo.
    echo [ERRO] Node.js nao foi encontrado neste computador.
    echo Instale o Node.js (https://nodejs.org/) e rode este arquivo novamente.
    pause
    exit /b 1
)

if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo Arquivo .env criado a partir do .env.example.
        echo IMPORTANTE: edite o .env e ajuste PRINTER_INTERFACE para a impressora deste computador.
    )
)

echo.
echo Instalando dependencias (npm install)...
call npm install
if errorlevel 1 (
    echo [ERRO] Falha ao instalar dependencias.
    pause
    exit /b 1
)

echo.
echo Compilando o servidor (npm run build)...
call npm run build
if errorlevel 1 (
    echo [ERRO] Falha ao compilar o servidor.
    pause
    exit /b 1
)

echo.
echo Registrando inicio automatico com o Windows...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install-autostart.ps1"

echo.
echo ============================================
echo  Instalacao concluida!
echo  Edite o .env (PRINTER_INTERFACE) se necessario.
echo  O servidor vai iniciar automaticamente no
echo  proximo login do Windows.
echo ============================================
pause
