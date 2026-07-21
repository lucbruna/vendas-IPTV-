@echo off
echo ============================================
echo   INSTALADOR - Sistema Vendas IPTV
echo ============================================
echo.

:: Verificar Node.js
node -v >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado!
    echo Baixe em: https://nodejs.org
    pause
    exit /b
)

echo [OK] Node.js encontrado:
node -v
echo.

:: Instalar dependencias do backend
echo Instalando dependencias do backend...
cd backend
call npm install
echo.

:: Criar pasta de dados
if not exist "data" mkdir data

echo.
echo ============================================
echo   INSTALACAO CONCLUIDA!
echo ============================================
echo.
echo Para iniciar o backend:
echo   cd backend
echo   node server.js
echo.
echo Para o app Android:
echo   cd app
echo   npx expo install
echo   npx expo start
echo.
echo WhatsApp: ao iniciar o backend, escaneie o QR Code
echo no terminal com o WhatsApp do celular.
echo.
pause
