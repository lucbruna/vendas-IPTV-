@echo off
chcp 65001 >nul
title ============================================
title   TESTAR APP RAPIDAMENTE - IPTV
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        TESTAR APP RAPIDAMENTE COM EXPO GO                ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Este script inicia o app para teste rápido com Expo Go.
echo.

:: Verificar se está no diretório correto
if not exist "app\App.js" (
    echo ❌ ERRO: Execute este script na pasta raiz do projeto!
    echo    Localização esperada: E:\iptv-sales-system
    pause
    exit /b 1
)

:: Verificar Node.js
echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRO: Node.js não encontrado!
    echo    Baixe em: https://nodejs.org
    pause
    exit /b 1
)
echo ✅ Node.js encontrado!
echo.

:: Instalar dependências se necessário
if not exist "app\node_modules" (
    echo Instalando dependências...
    cd /d "%~dp0app"
    call npm install
    echo.
)

:: Configurar IP
echo ╔════════════════════════════════════════════════════════════╗
echo ║  CONFIGURAR IP DO SERVIDOR                                ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo IP atual no app:
findstr "API_URL" app\App.js
echo.
set /p SERVER_IP="Digite o IP do servidor (ou Enter para manter atual): "

if not "%SERVER_IP%"=="" (
    echo Atualizando IP...
    powershell -Command "(Get-Content 'app\App.js') -replace 'http://[^:]+:3000', '%SERVER_IP%' | Set-Content 'app\App.js'"
    echo ✅ IP atualizado para: %SERVER_IP%
)

:: Iniciar Expo
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  INICIANDO APP                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Certifique-se de ter o Expo Go instalado no celular!
echo.
echo Iniciando Expo...
echo.

cd /d "%~dp0app"
npx expo start

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  APP INICIADO!                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Para usar:
echo 1. Abra o Expo Go no celular
echo 2. Escaneie o QR Code que aparecer
echo 3. O app vai carregar automaticamente
echo.
echo Para parar: Pressione Ctrl+C
echo.
pause
