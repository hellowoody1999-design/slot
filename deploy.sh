#!/bin/bash

# Скрипт для быстрого деплоя розыгрыша на VPS

echo "🎁 Деплой приложения розыгрыша..."

# Проверяем Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не установлен. Установите Node.js LTS"
    exit 1
fi

# Проверяем npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm не установлен"
    exit 1
fi

# Устанавливаем зависимости
echo "📦 Устанавливаем зависимости..."
npm install

# Создаем .env файл если его нет
if [ ! -f .env ]; then
    echo "🔧 Создаем .env файл..."
    cat > .env << EOF
PORT=3000
ADMIN_KEY=secret123
EOF
    echo "⚠️  ВНИМАНИЕ: Измените ADMIN_KEY в файле .env на безопасный ключ!"
fi

# Проверяем PM2
if ! command -v pm2 &> /dev/null; then
    echo "📦 Устанавливаем PM2..."
    npm install -g pm2
fi

# Запускаем через PM2
echo "🚀 Запускаем приложение..."
pm2 start server.js --name "giveaway"

# Настраиваем автозапуск
echo "⚙️  Настраиваем автозапуск..."
pm2 startup
pm2 save

echo "✅ Деплой завершен!"
echo "🌐 Приложение доступно на http://localhost:3000"
echo "🔧 Админ панель: http://localhost:3000/admin.html"
echo ""
echo "📋 Команды управления:"
echo "  pm2 status          - статус приложения"
echo "  pm2 restart giveaway - перезапуск"
echo "  pm2 stop giveaway   - остановка"
echo "  pm2 logs giveaway   - логи"
