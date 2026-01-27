#!/bin/bash
# Скрипт для запуска dev сервера с SSH туннелем
# Использование: ./start-dev-with-tunnel.sh
# Dev сервер работает на порту 3004 на сервере, туннель пробрасывает на localhost:3000

set -e

SSH_KEY="$HOME/.ssh/id_ed25519_autoro"
SERVER="vladx@46.250.228.229"
PROJECT_PATH="/home/vladx/projects/autoro.tech/website/blog-autoro"
DEV_PORT=3004
LOCAL_PORT=3000

echo "🚀 Запуск dev сервера с SSH туннелем"
echo "📌 Dev сервер: порт $DEV_PORT на сервере → localhost:$LOCAL_PORT на Mac"
echo ""

# Останавливаем старые процессы
echo "🛑 Останавливаю старые процессы..."
pkill -f "ssh.*$LOCAL_PORT:localhost:$DEV_PORT.*$SERVER" 2>/dev/null || true
ssh -i "$SSH_KEY" "$SERVER" "pkill -f 'npm run dev' || pkill -f 'next dev'; lsof -ti:$DEV_PORT 2>/dev/null | xargs kill -9 2>/dev/null || fuser -k $DEV_PORT/tcp 2>/dev/null || true" 2>/dev/null || true
sleep 2

# Запускаем SSH туннель в фоне (3000 на Mac -> 3004 на сервере)
echo "📡 Запускаю SSH туннель (localhost:$LOCAL_PORT → localhost:$DEV_PORT на сервере)..."
ssh -i "$SSH_KEY" -L $LOCAL_PORT:localhost:$DEV_PORT -N -f "$SERVER" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    TUNNEL_PID=$(pgrep -f "ssh.*$LOCAL_PORT:localhost:$DEV_PORT.*$SERVER" | head -1)
    echo "✅ SSH туннель запущен (PID: $TUNNEL_PID)"
    sleep 2
else
    echo "❌ Не удалось запустить SSH туннель"
    exit 1
fi

# Запускаем dev сервер на сервере
echo "🔥 Запускаю dev сервер на порту $DEV_PORT..."
echo "📝 Доступ будет по: http://localhost:$LOCAL_PORT/blog"
echo ""
echo "Для остановки нажмите Ctrl+C"
echo ""

# Запускаем dev сервер (уже настроен на порт 3004 в package.json)
ssh -i "$SSH_KEY" "$SERVER" "cd $PROJECT_PATH && export NVM_DIR=\"\$HOME/.nvm\" && [ -s \"\$NVM_DIR/nvm.sh\" ] && \. \"\$NVM_DIR/nvm.sh\" && npm run dev"

# При выходе останавливаем туннель
echo ""
echo "🛑 Останавливаю SSH туннель..."
pkill -f "ssh.*$LOCAL_PORT:localhost:$DEV_PORT.*$SERVER" 2>/dev/null || true

