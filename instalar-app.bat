@echo off
chcp 65001 >nul
title ============================================
title   INSTALADOR COMPLETO - SISTEMA IPTV
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        INSTALADOR COMPLETO - SISTEMA DE VENDAS IPTV       ║
echo ║                    Versão 1.0.0                           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

:: Verificar Node.js
echo [1/7] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRO: Node.js não encontrado!
    echo    Baixe em: https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js %NODE_VERSION% encontrado!
echo.

:: Verificar npm
echo [2/7] Verificando npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRO: npm não encontrado!
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm %NPM_VERSION% encontrado!
echo.

:: Instalar dependências do backend
echo [3/7] Instalando dependências do backend...
cd /d "%~dp0backend"
call npm install
if %errorlevel% neq 0 (
    echo ❌ ERRO ao instalar dependências do backend!
    pause
    exit /b 1
)
echo ✅ Backend pronto!
echo.

:: Instalar dependências do app
echo [4/7] Instalando dependências do app Android...
cd /d "%~dp0app"
call npm install
if %errorlevel% neq 0 (
    echo ❌ ERRO ao instalar dependências do app!
    pause
    exit /b 1
)
echo ✅ App pronto!
echo.

:: Verificar EAS CLI
echo [5/7] Verificando EAS CLI...
call eas --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  EAS CLI não encontrado. Instalando...
    call npm install -g eas-cli
)
echo ✅ EAS CLI pronto!
echo.

:: Configurar app
echo [6/7] Configurando app...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  CONFIGURAÇÃO DO APP                                      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo O app precisa do IP do servidor backend para funcionar.
echo.
echo Exemplos:
echo   - Mesmo computador: http://localhost:3000
echo   - Rede local: http://192.168.1.100:3000
echo   - Internet: http://seu-ip-publico:3000
echo.
set /p SERVER_IP="Digite o IP do servidor (ex: http://192.168.1.100:3000): "

if "%SERVER_IP%"=="" (
    echo ⚠️  Usando localhost por padrão
    set SERVER_IP=http://localhost:3000
)

:: Atualizar IP no App.js
echo Atualizando configuração do app...
cd /d "%~dp0app"
powershell -Command "(Get-Content App.js) -replace 'http://SEU_IP:3000', '%SERVER_IP%' | Set-Content App.js"
echo ✅ App configurado para: %SERVER_IP%
echo.

:: Menu de opções
echo [7/7] Escolha como instalar o app:
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  OPÇÕES DE INSTALAÇÃO:                                    ║
echo ║                                                            ║
echo ║  1. Expo Go (mais rápido - para teste)                    ║
echo ║     - Instale "Expo Go" na Play Store                     ║
║     - Escaneie o QR Code                                    ║
║     - App funciona imediatamente                            ║
║                                                            ║
║  2. APK Profissional (recomendado)                         ║
║     - Gera arquivo .apk instalável                         ║
║     - Funciona sem Expo Go                                 ║
║     - Parece app de verdade                                ║
║                                                            ║
║  3. App Bundle (para Play Store)                           ║
║     - Gera .aab para publicação                            ║
║     - Revelope para Google Play                            ║
╚════════════════════════════════════════════════════════════╝
echo.

set /p install_choice="Escolha uma opção (1-3): "

if "%install_choice%"=="1" goto :expo_go
if "%install_choice%"=="2" goto :apk_build
if "%install_choice%"=="3" goto :aab_build
echo Opção inválida!
pause
exit /b 1

:expo_go
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  INSTALAÇÃO VIA EXPO GO                                   ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Passo 1: Instale "Expo Go" na Play Store (gratuito)
echo Passo 2: Execute o comando abaixo:
echo.
echo cd /d "%~dp0app"
echo npx expo start
echo.
echo Passo 3: Escaneie o QR Code com o Expo Go
echo.
echo ✅ App rodando no celular!
goto :end

:apk_build
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  BUILD DE APK PROFISSIONAL                                ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Verificando Android SDK...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  REQUISITOS:                                              ║
echo ║  - Android Studio instalado                               ║
echo ║  - Android SDK configurado                                ║
echo ║  - ANDROID_HOME definido                                  ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
set /p continue="Continuar? (S/N): "
if /i not "%continue%"=="S" goto :end

echo.
echo Gerando projeto Android...
call npx expo prebuild --platform android
if %errorlevel% neq 0 (
    echo ❌ ERRO ao gerar projeto Android!
    pause
    exit /b 1
)

echo.
echo Compilando APK...
cd android
call gradlew assembleRelease
if %errorlevel% neq 0 (
    echo ❌ ERRO ao compilar APK!
    pause
    exit /b 1
)

echo.
echo ✅ APK gerado com sucesso!
echo 📁 Localização: android\app\build\outputs\apk\release\app-release.apk
echo.
echo Para instalar no celular:
echo 1. Ative "Fontes desconhecidas" nas configurações
echo 2. Transfira o APK para o celular (USB, email, etc.)
echo 3. Toque no arquivo para instalar
goto :end

:aab_build
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  BUILD DE APP BUNDLE (PLAY STORE)                         ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Para publicar na Play Store, use o Expo EAS:
echo.
echo cd /d "%~dp0app"
echo eas login
echo eas build --platform android --profile production
echo.
echo O APK será gerado na nuvem e disponível para download.
goto :end

:end
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║              INSTALAÇÃO CONCLUÍDA!                        ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo PRÓXIMOS PASSOS:
echo.
echo 1. INICIAR O SISTEMA:
echo    cd /d "%~dp0backend"
echo    node server.js
echo.
echo 2. CONECTAR WHATSAPP:
echo    - Escaneie o QR Code que aparecer no terminal
echo    - Mantenha o WhatsApp conectado
echo.
echo 3. ACESSAR PAINEL ADMIN:
echo    - Abra http://localhost:3000 no navegador
echo    - Gerencie produtos e códigos
echo.
echo 4. USAR O APP:
echo    - Abra o app no celular
echo    - Configure o IP do servidor em Configurações
echo    - Gerencie tudo pelo app!
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  SUPORTE:                                                 ║
echo ║  - WhatsApp desconectou? Reinicie o backend               ║
echo ║  - App não conecta? Verifique o IP em Configurações      ║
echo ║  - Códigos não aparecem? Verifique no painel admin       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
pause
