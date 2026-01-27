#!/bin/bash
# Простой скрипт для запуска dev сервера

set -e

echo "🚀 Запуск dev сервера блога..."

# Переходим в директорию проекта
cd "$(dirname "$0")"

# Загружаем nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Проверяем Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден. Загружаю nvm..."
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm use --lts || nvm install --lts
fi

echo "✅ Node.js: $(node --version)"
echo "✅ npm: $(npm --version)"

# Проверяем зависимости
if [ ! -d "node_modules" ]; then
    echo "📦 Устанавливаю зависимости..."
    npm install --legacy-peer-deps
fi

# Убиваем старые процессы dev сервера
pkill -f "npm run dev" 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true
sleep 1

# Освобождаем порт 3004 (если занят)
echo "🔧 Проверяю порт 3004..."
lsof -ti:3004 2>/dev/null | xargs kill -9 2>/dev/null || true
fuser -k 3004/tcp 2>/dev/null || true
sleep 1

# Запускаем dev сервер на порту 3004 (порт 3000 занят Supabase Studio)
echo "🔥 Запускаю dev сервер на 0.0.0.0:3004"
echo "📝 Логи выводятся ниже. Для остановки нажмите Ctrl+C"
echo ""

HOSTNAME=0.0.0.0 npm run dev

