# 🚀 Простое руководство по запуску Dev сервера

## ⚡ Быстрый запуск (1 команда)

```bash
ssh -i ~/.ssh/id_ed25519_autoro vladx@46.250.228.229 "cd /home/vladx/projects/autoro.tech/website/blog-autoro && bash start-dev.sh"
```

## 📋 Что делает скрипт start-dev.sh

1. ✅ Проверяет Node.js
2. ✅ Загружает nvm если нужно
3. ✅ Устанавливает зависимости если нужно
4. ✅ Запускает dev сервер

## 🔌 SSH туннель (на вашем Mac)

**В отдельном терминале:**

```bash
ssh -i ~/.ssh/id_ed25519_autoro -L 3000:localhost:3000 -N vladx@46.250.228.229
```

**Откройте:** http://localhost:3000/blog

---

## 🛠️ Исправленные проблемы

### ✅ Next.js Image hostname
Добавлен `api.autoro.tech` в `next.config.mjs`:
```javascript
{
  protocol: 'https',
  hostname: 'api.autoro.tech',
}
```

Теперь изображения с `api.autoro.tech` будут работать.

---

## 📝 Альтернатива: Запуск вручную

Если скрипт не работает:

```bash
ssh -i ~/.ssh/id_ed25519_autoro vladx@46.250.228.229
cd /home/vladx/projects/autoro.tech/website/blog-autoro
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
npm run dev
```

---

**Всё просто!** 🎉

