@echo off
chcp 65001 >nul
title ============================================
title   TESTAR SISTEMA COMPLETO - IPTV
title ============================================
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        TESTAR SISTEMA COMPLETO - IPTV SALES              ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Este script testa se todo o sistema está funcionando.
echo.

:: Verificar se está no diretório correto
if not exist "backend\server.js" (
    echo ❌ ERRO: Execute este script na pasta raiz do projeto!
    echo    Localização esperada: E:\iptv-sales-system
    pause
    exit /b 1
)

set ALL_OK=1

:: Teste 1: Node.js
echo [1/6] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js NÃO encontrado!
    echo    Baixe em: https://nodejs.org
    set ALL_OK=0
) else (
    echo ✅ Node.js OK
)
echo.

:: Teste 2: npm
echo [2/6] Verificando npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm NÃO encontrado!
    set ALL_OK=0
) else (
    echo ✅ npm OK
)
echo.

:: Teste 3: Dependências do backend
echo [3/6] Verificando dependências do backend...
if exist "backend\node_modules" (
    echo ✅ Dependências do backend OK
) else (
    echo ⚠️  Dependências não instaladas
    echo    Execute: cd backend && npm install
    set ALL_OK=0
)
echo.

:: Teste 4: Dependências do app
echo [4/6] Verificando dependências do app...
if exist "app\node_modules" (
    echo ✅ Dependências do app OK
) else (
    echo ⚠️  Dependências não instaladas
    echo    Execute: cd app && npm install
    set ALL_OK=0
)
echo.

:: Teste 5: Backend rodando
echo [5/6] Verificando backend...
curl -s http://localhost:3000/api/dashboard >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Backend não está rodando
    echo    Execute: cd backend && node server.js
    set ALL_OK=0
) else (
    echo ✅ Backend OK
)
echo.

:: Teste 6: Expo
echo [6/6] Verificando Expo...
npx expo --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Expo não encontrado
    echo    Execute: npm install -g expo-cli
    set ALL_OK=0
) else (
    echo ✅ Expo OK
)
echo.

:: Resultado
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    RESULTADO DO TESTE                     ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

if %ALL_OK%==1 (
    echo ✅ TODOS OS TESTES PASSARAM!
    echo.
    echo O sistema está pronto para uso!
    echo.
    echo Próximos passos:
    echo 1. Inicie o backend: cd backend && node server.js
    echo 2. Conecte o WhatsApp (escaneie o QR Code)
    echo 3. Inicie o app: cd app && npx expo start
    echo 4. Acesse o painel: http://localhost:3000
) else (
    echo ⚠️  ALGUNS TESTES FALHARAM!
    echo.
    echo Corrija os problemas acima e execute este script novamente.
    echo.
    echo Para instalação completa, execute:
    echo   instalar-app.bat
)

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    TESTE CONCLUÍDO!                       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
pause
