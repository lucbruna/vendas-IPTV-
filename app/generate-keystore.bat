@echo off
chcp 65001 >nul
title ============================================
title   GERAR CERTIFICADO DE ASSINATURA - APK
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║      GERAR CERTIFICADO DE ASSINATURA PARA APK            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Este script gera um certificado para assinar seu APK.
echo O certificado é necessário para instalar o app em dispositivos Android.
echo.

:: Verificar Java
echo Verificando Java...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRO: Java não encontrado!
    echo    Instale o Java JDK 8 ou superior
    echo    Baixe em: https://adoptium.net
    pause
    exit /b 1
)
echo ✅ Java encontrado!
echo.

:: Configurações do certificado
echo ╔════════════════════════════════════════════════════════════╗
echo ║  CONFIGURAÇÕES DO CERTIFICADO                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
set /p KEYSTORE_NAME="Nome do arquivo (padrão: iptv-admin): "
if "%KEYSTORE_NAME%"=="" set KEYSTORE_NAME=iptv-admin

set /p KEYSTORE_PASS="Senha do certificado (mínimo 6 caracteres): "
if "%KEYSTORE_PASS%"=="" (
    echo ❌ ERRO: Senha é obrigatória!
    pause
    exit /b 1
)

set /p KEY_ALIAS="Alias (nome do certificado, padrão: iptvadmin): "
if "%KEY_ALIAS%"=="" set KEY_ALIAS=iptvadmin

set /p KEY_VALIDITY="Validade em dias (padrão: 10000 = 27 anos): "
if "%KEY_VALIDITY%"=="" set KEY_VALIDITY=10000

set /p YOUR_NAME="Seu nome completo: "
set /p YOUR_ORG="Sua organização (opcional): "
set /p YOUR_CITY="Sua cidade: "
set /p YOUR_STATE="Seu estado (sigla): "
set /p YOUR_COUNTRY="Código do país (ex: 076 para Brasil): "

echo.
echo Gerando certificado...
echo.

:: Criar diretório de chaves
if not exist "keystore" mkdir keystore

:: Gerar keystore
keytool -genkeypair -v -keystore "keystore\%KEYSTORE_NAME%.jks" -alias "%KEY_ALIAS%" -keyalg RSA -keysize 2048 -validity %KEYVALIDITY% -storepass "%KEYSTORE_PASS%" -keypass "%KEYSTORE_PASS%" -dname "CN=%YOUR_NAME%, O=%YOUR_ORG%, L=%YOUR_CITY%, ST=%YOUR_STATE%, C=%YOUR_COUNTRY%"

if %errorlevel% neq 0 (
    echo ❌ ERRO ao gerar certificado!
    pause
    exit /b 1
)

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║           CERTIFICADO GERADO COM SUCESSO!                ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo 📁 Arquivo: keystore\%KEYSTORE_NAME%.jks
echo 🔑 Alias: %KEY_ALIAS%
echo 🔒 Senha: ********
echo.
echo IMPORTANTE:
echo 1. GUARDE ESTE ARQUIVO EM LOCAL SEGURO!
echo 2. NUNCA PERCA A SENHA!
echo 3. Sem este certificado, você não poderá atualizar seu app
echo.
echo Para usar no build, copie o arquivo para:
echo   android\app\%KEYSTORE_NAME%.jks
echo.
echo Ou configure no eas.json para build na nuvem.
echo.
pause
