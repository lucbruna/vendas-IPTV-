@echo off
chcp 65001 >nul
title ============================================
title   INSTALADOR PROFISSIONAL - IPTV ADMIN APP
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║          INSTALADOR PROFISSIONAL - IPTV ADMIN APP         ║
echo ║                    Versão 1.0.0                           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

:: Verificar Node.js
echo [1/6] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRO: Node.js não encontrado!
    echo    Baixe em: https://nodejs.org
    pause
    exit /b 1
)
echo ✅ Node.js encontrado!
echo.

:: Verificar npm
echo [2/6] Verificando npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRO: npm não encontrado!
    pause
    exit /b 1
)
echo ✅ npm encontrado!
echo.

:: Instalar dependências
echo [3/6] Instalando dependências...
cd /d "%~dp0"
call npm install
if %errorlevel% neq 0 (
    echo ❌ ERRO ao instalar dependências!
    pause
    exit /b 1
)
echo ✅ Dependências instaladas!
echo.

:: Instalar EAS CLI
echo [4/6] Instalando EAS CLI...
call npm install -g eas-cli
if %errorlevel% neq 0 (
    echo ⚠️  Aviso: EAS CLI pode já estar instalado
)
echo ✅ EAS CLI pronto!
echo.

:: Login EAS (opcional)
echo [5/6] Configurando EAS Build...
echo.
echo Para build local (sem conta Expo):
echo   1. Certifique-se de ter Android SDK instalado
echo   2. Configure ANDROID_HOME
echo.
echo Para build na nuvem:
echo   1. Crie conta em expo.dev
echo   2. Execute: eas login
echo.

:: Build do APK
echo [6/6] Iniciando build do APK...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  OPÇÕES DE BUILD:                                         ║
echo ║                                                            ║
echo ║  1. Build Local (recomendado para teste)                   ║
echo ║     - Requer Android SDK                                  ║
echo ║     - Gera APK na pasta android/app/build/outputs/        ║
echo ║                                                            ║
echo ║  2. Build Nuvem (Expo EAS)                                ║
echo ║     - Requer conta no expo.dev                            ║
echo ║     - APK disponível para download                        ║
echo ║                                                            ║
echo ║  3. Prebuild (gerar projeto Android)                      ║
echo ║     - Apenas gera a estrutura Android                     ║
echo ║     - Para personalização avançada                        ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set /p choice="Escolha uma opção (1-3): "

if "%choice%"=="1" goto :local_build
if "%choice%"=="2" goto :cloud_build
if "%choice%"=="3" goto :prebuild
echo Opção inválida!
pause
exit /b 1

:local_build
echo.
echo Iniciando build local...
call npx expo prebuild --platform android
cd android
call gradlew assembleRelease
echo.
echo ✅ APK gerado em: android/app/build/outputs/apk/release/
goto :end

:cloud_build
echo.
echo Fazendo login no Expo...
call eas login
echo.
echo Iniciando build na nuvem...
call eas build --platform android --profile production
echo.
echo ✅ Build iniciado! Acompanhe em expo.dev
goto :end

:prebuild
echo.
echo Gerando projeto Android...
call npx expo prebuild --platform android
echo.
echo ✅ Projeto Android gerado em: android/
echo    Para build manual, execute: cd android && gradlew assembleRelease
goto :end

:end
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    PROCESSO CONCLUÍDO!                    ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Próximos passos:
echo 1. Para instalar no celular:
echo    - Ative "Fontes desconhecidas" nas configurações
echo    - Transfira o APK para o celular
echo    - Toque no arquivo para instalar
echo.
echo 2. Para configurar o app:
echo    - Abra o app
echo    - Vá em Configurações
echo    - Insira o IP do seu servidor backend
echo.
pause
