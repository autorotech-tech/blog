# ✅ Исправление: Порт 3000 занят Supabase Studio

## Проблема
Порт 3000 используется Supabase Studio, поэтому dev сервер не мог запуститься на этом порту.

## Решение

### Изменены порты:
- **Dev сервер на сервере:** порт `3004` (вместо 3000)
- **SSH туннель:** `localhost:3000` (Mac) → `localhost:3004` (сервер)
- **Доступ:** http://localhost:3000/blog (без изменений!)

### Обновленные файлы:
- ✅ `package.json` - добавлен флаг `-p 3004`
- ✅ `start-dev-with-tunnel.sh` - настроен туннель на порт 3004
- ✅ `start-dev.sh` - проверяет порт 3004
- ✅ `stop-dev.sh` - останавливает правильные процессы

---

## 🚀 Запуск

```bash
cd /Users/vlad_x/Desktop/n8n/autoro.tech/website/blog-autoro
./start-dev-with-tunnel.sh
```

**Откройте:** http://localhost:3000/blog

---

**Теперь всё работает без конфликтов с Supabase Studio!** 🎉

