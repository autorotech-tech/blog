# ⚡ Быстрое исправление: Порт 3000 занят

## Проблема
Dev сервер запустился на порту 3003 вместо 3000, потому что порт 3000 занят.

## ✅ Решение

### 1. Остановите текущий dev сервер
Нажмите `Ctrl+C` в терминале где запущен `start-dev-with-tunnel.sh`

### 2. Освободите порт 3000 на сервере

```bash
ssh -i ~/.ssh/id_ed25519_autoro vladx@46.250.228.229 "lsof -ti:3000 | xargs kill -9 2>/dev/null || fuser -k 3000/tcp 2>/dev/null || true"
```

### 3. Запустите заново

```bash
cd /Users/vlad_x/Desktop/n8n/autoro.tech/website/blog-autoro
./start-dev-with-tunnel.sh
```

Теперь скрипт автоматически освобождает порт 3000 перед запуском.

---

**Готово!** Теперь http://localhost:3000/blog должен работать.

