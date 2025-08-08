@echo off
echo ========================================
echo    MyFriend Messenger - Desenvolvimento
echo ========================================
echo.

echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js não encontrado!
    echo.
    echo 📋 Para usar o sistema de mensagens reais, você precisa instalar:
    echo.
    echo 1. Node.js (versão 16 ou superior)
    echo    Download: https://nodejs.org/
    echo    Escolha a versão LTS (recomendada)
    echo.
    echo 2. Após instalar, reinicie o terminal e execute este script novamente
    echo.
    echo 💡 Alternativa: Execute apenas o frontend para modo demonstração
    echo    (sem mensagens reais entre usuários)
    echo.
    echo Pressione qualquer tecla para continuar apenas com frontend...
    pause
    echo.
    echo 🚀 Iniciando apenas frontend (modo demonstração)...
    npm start
    pause
    exit /b 0
)

echo ✅ Node.js encontrado!
echo.

echo Verificando dependências do frontend...
if not exist "node_modules" (
    echo 📦 Instalando dependências do frontend...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Erro ao instalar dependências do frontend
        pause
        exit /b 1
    )
)

echo Verificando dependências do backend...
if not exist "backend\node_modules" (
    echo 📦 Instalando dependências do backend...
    cd backend
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Erro ao instalar dependências do backend
        pause
        exit /b 1
    )
    cd ..
)

echo.
echo 🚀 Iniciando serviços...
echo.

echo Iniciando backend em nova janela...
start "MyFriend Backend" cmd /k "cd backend && npm run dev"

echo Aguardando backend inicializar...
timeout /t 3 /nobreak >nul

echo Iniciando frontend...
echo.
echo 📱 O aplicativo será aberto no Expo...
echo 📱 Use o app Expo Go para testar no celular
echo.

npm start

pause