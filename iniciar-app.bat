@echo off
chcp 65001 >nul
title ============================================
title   INICIAR SISTEMA COMPLETO - IPTV
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        INICIAR SISTEMA COMPLETO - IPTV SALES             ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

:: Verificar se está no diretório correto
if not exist "backend\server.js" (
    echo ❌ ERRO: Execute este script na pasta raiz do projeto!
    echo    Localização esperada: E:\iptv-sales-system
    pause
    exit /b 1
)

:: Menu
echo ╔════════════════════════════════════════════════════════════╗
echo ║  O QUE DESEJA INICIAR?                                   ║
echo ║                                                            ║
echo ║  1. Sistema Completo (Backend + App)                      ║
echo ║  2. Apenas Backend                                        ║
echo ║  3. Apenas App (Expo Go)                                  ║
echo ║  4. Instalar/Configurar App                               ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set /p choice="Escolha uma opção (1-4): "

if "%choice%"=="1" goto :full_system
if "%choice%"=="2" goto :backend_only
if "%choice%"=="3" goto :app_only
if "%choice%"=="4" goto :install_app
echo Opção inválida!
pause
exit /b 1

:full_system
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  INICIANDO SISTEMA COMPLETO                               ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

echo [1/2] Iniciando Backend...
start "IPTV Backend" cmd /k "cd /d E:\iptv-sales-system\backend && node server.js"
echo ✅ Backend iniciado!
echo.

timeout /t 3 /nobreak >nul

echo [2/2] Iniciando App...
start "IPTV App" cmd /k "cd /d E:\iptv-sales-system\app && npx expo start"
echo ✅ App iniciado!
echo.

echo ╔════════════════════════════════════════════════════════════╗
echo ║              SISTEMA INICIADO COM SUCESSO!               ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Próximos passos:
echo 1. Escaneie o QR Code do WhatsApp no terminal do backend
echo 2. Escaneie o QR Code do Expo Go no terminal do app
echo 3. Acesse http://localhost:3000 para o painel admin
echo.
pause
goto :end

:backend_only
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  INICIANDO APENAS BACKEND                                 ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
cd /d E:\iptv-sales-system\backend
node server.js
goto :end

:app_only
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  INICIANDO APENAS APP (EXPO GO)                           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Certifique-se de ter o Expo Go instalado no celular!
echo.
cd /d E:\iptv-sales-system\app
npx expo start
goto :end

:install_app
echo.
echo Redirecionando para o instalador...
cd /d E:\iptv-sales-system
call instalar-app.bat
goto :end

:end
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    PROCESSO CONCLUÍDO!                   ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
