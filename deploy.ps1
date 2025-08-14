# Скрипт деплоя для Windows PowerShell

Write-Host "🎁 Деплой приложения розыгрыша..." -ForegroundColor Green

# Проверяем Node.js
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js найден: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js не установлен. Скачайте с https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Проверяем npm
try {
    $npmVersion = npm --version
    Write-Host "✅ npm найден: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm не найден" -ForegroundColor Red
    exit 1
}

# Устанавливаем зависимости
Write-Host "📦 Устанавливаем зависимости..." -ForegroundColor Yellow
npm install

# Создаем .env файл если его нет
if (-not (Test-Path ".env")) {
    Write-Host "🔧 Создаем .env файл..." -ForegroundColor Yellow
    @"
PORT=3000
ADMIN_KEY=secret123
"@ | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "⚠️  ВНИМАНИЕ: Измените ADMIN_KEY в файле .env на безопасный ключ!" -ForegroundColor Yellow
}

# Проверяем PM2
try {
    $pm2Version = pm2 --version
    Write-Host "✅ PM2 найден: $pm2Version" -ForegroundColor Green
} catch {
    Write-Host "📦 Устанавливаем PM2..." -ForegroundColor Yellow
    npm install -g pm2
}

# Запускаем через PM2
Write-Host "🚀 Запускаем приложение..." -ForegroundColor Yellow
pm2 start server.js --name "giveaway"

# Настраиваем автозапуск
Write-Host "⚙️  Настраиваем автозапуск..." -ForegroundColor Yellow
pm2 startup
pm2 save

Write-Host "✅ Деплой завершен!" -ForegroundColor Green
Write-Host "🌐 Приложение доступно на http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔧 Админ панель: http://localhost:3000/admin.html" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Команды управления:" -ForegroundColor White
Write-Host "  pm2 status          - статус приложения" -ForegroundColor Gray
Write-Host "  pm2 restart giveaway - перезапуск" -ForegroundColor Gray
Write-Host "  pm2 stop giveaway   - остановка" -ForegroundColor Gray
Write-Host "  pm2 logs giveaway   - логи" -ForegroundColor Gray
