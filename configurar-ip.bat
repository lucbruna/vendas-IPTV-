@echo off
echo ============================================
echo   CONFIGURAR IP DO SERVIDOR
echo ============================================
echo.
echo Qual o IP do seu PC na rede local?
echo (Para descobrir: cmd ^> ipconfig)
echo.
set /p IP="IP do PC (ex: 192.168.1.100): "

if "%IP%"=="" (
    echo IP invalido!
    pause
    exit /b
)

echo Configurando app para conectar em %IP%:3000...

:: Atualizar IP no App.js
cd app
powershell -Command "(Get-Content App.js) -replace 'http://SEU_IP:3000', 'http://%IP%:3000' | Set-Content App.js"

echo.
echo IP configurado: http://%IP%:3000
echo.
echo Agora inicie o app:
echo   cd app
echo   npx expo start
echo.
pause
