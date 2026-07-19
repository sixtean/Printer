@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo ============================================
echo  Instalando o servidor de impressao
echo ============================================
echo.

call :progress 0 "Iniciando instalacao..."

where node >nul 2>nul
if errorlevel 1 (
    echo.
    echo Node.js nao foi encontrado neste computador. Tentando instalar automaticamente...
    echo.

    where winget >nul 2>nul
    if not errorlevel 1 (
        echo Instalando Node.js LTS via winget, aguarde...
        echo Se aparecer uma janela do Windows pedindo confirmacao ^(UAC^), clique em "Sim".
        winget install --id OpenJS.NodeJS.LTS -e --silent --accept-source-agreements --accept-package-agreements
    ) else (
        echo winget nao encontrado neste computador. Baixando o instalador oficial do Node.js...
        powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install-node.ps1"
    )

    rem Atualiza o PATH desta sessao para enxergar o Node recem-instalado sem reiniciar o terminal
    set "PATH=%PATH%;%ProgramFiles%\nodejs"

    where node >nul 2>nul
    if errorlevel 1 (
        echo.
        echo [ERRO] Nao foi possivel instalar o Node.js automaticamente.
        echo Abrindo a pagina de download oficial. Instale manualmente e rode este arquivo novamente.
        start "" "https://nodejs.org/"
        pause
        exit /b 1
    )

    echo.
    echo Node.js instalado com sucesso:
    node -v
)

call :progress 10 "Node.js encontrado"

if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo Arquivo .env criado a partir do .env.example.
        echo IMPORTANTE: edite o .env e ajuste PRINTER_INTERFACE para a impressora deste computador.
    )
)

call :progress 20 "Ambiente (.env) preparado"

echo.
echo Instalando dependencias (npm install)...
call npm install
if errorlevel 1 (
    echo [ERRO] Falha ao instalar dependencias.
    pause
    exit /b 1
)

call :progress 60 "Dependencias instaladas"

echo.
echo Verificando TypeScript (instalado como dependencia do projeto)...
call npx --no-install tsc -v

echo.
echo Compilando o servidor (npm run build)...
call npm run build
if errorlevel 1 (
    echo [ERRO] Falha ao compilar o servidor.
    pause
    exit /b 1
)

call :progress 85 "Servidor compilado"

echo.
echo Registrando inicio automatico com o Windows...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install-autostart.ps1"

call :progress 100 "Instalacao concluida"

echo.
echo ============================================
echo  Instalacao concluida!
echo  Edite o .env (PRINTER_INTERFACE) se necessario.
echo  O servidor vai iniciar automaticamente no
echo  proximo login do Windows.
echo ============================================
echo.
echo Iniciando o servidor de impressao agora...
call "%~dp0start-server.bat"

pause
exit /b 0

:progress
setlocal
set "pct=%~1"
set "label=%~2"
set /a filled=(pct*30)/100
set /a empty=30-filled
set "bar="
for /l %%i in (1,1,%filled%) do set "bar=!bar!#"
for /l %%i in (1,1,%empty%) do set "bar=!bar!-"
echo [!bar!] %pct%%%  - %label%
endlocal
goto :eof
