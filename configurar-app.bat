@echo off
chcp 65001 >nul
title ============================================
title   CONFIGURAR IP DO APP - IPTV
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        CONFIGURAR IP DO APP ANDROID                       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Este script configura o IP do servidor no app Android.
echo.

:: Verificar se está no diretório correto
if not exist "app\App.js" (
    echo ❌ ERRO: Execute este script na pasta raiz do projeto!
    echo    Localização esperada: E:\iptv-sales-system
    pause
    exit /b 1
)

:: Mostrar IP atual
echo IP atual no app:
findstr "API_URL" app\App.js
echo.

:: Solicitar novo IP
echo ╔════════════════════════════════════════════════════════════╗
echo ║  CONFIGURAÇÃO DO IP                                       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Exemplos de IP:
echo   - Mesmo computador: http://localhost:3000
echo   - Rede local: http://192.168.1.100:3000
echo   - Internet: http://seu-ip-publico:3000
echo.
set /p NEW_IP="Digite o novo IP do servidor: "

if "%NEW_IP%"=="" (
    echo ❌ ERRO: IP não pode estar vazio!
    pause
    exit /b 1
)

:: Verificar se contém http
echo %NEW_IP% | findstr /i "http" >nul
if %errorlevel% neq 0 (
    echo ⚠️  Adicionando http:// ao início...
    set NEW_IP=http://%NEW_IP%
)

:: Fazer backup
echo.
echo Fazendo backup do App.js original...
copy "app\App.js" "app\App.js.bak" >nul

:: Atualizar IP
echo Atualizando IP no App.js...
powershell -Command "(Get-Content 'app\App.js') -replace 'http://[^:]+:3000', '%NEW_IP%' | Set-Content 'app\App.js'"

:: Verificar alteração
echo.
echo IP atualizado com sucesso!
echo.
echo Novo IP no app:
findstr "API_URL" app\App.js
echo.

echo ╔════════════════════════════════════════════════════════════╗
echo ║           CONFIGURAÇÃO CONCLUÍDA!                         ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Próximos passos:
echo 1. Se já instalou o APK, reinstale com o novo IP
echo 2. Ou use Expo Go para testar instantaneamente
echo 3. Certifique-se de que o backend está rodando
echo.
echo Para reverter para o IP original:
echo   copy "app\App.js.bak" "app\App.js"
echo.
pause
