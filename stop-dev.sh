#!/bin/bash
# Остановка dev сервера и SSH туннеля

echo "🛑 Останавливаю dev сервер и SSH туннель..."

# Останавливаем SSH туннель (проверяем оба варианта портов)
if pkill -f 'ssh.*3000:localhost:3004.*vladx@46.250.228.229' || pkill -f 'ssh.*3000:localhost:3000.*vladx@46.250.228.229'; then
    echo "✅ SSH туннель остановлен"
else
    echo "⚠️  SSH туннель не найден"
fi

# Останавливаем dev сервер на сервере
ssh -i ~/.ssh/id_ed25519_autoro vladx@46.250.228.229 "pkill -f 'npm run dev' || pkill -f 'next dev'" 2>/dev/null

echo "✅ Готово"

