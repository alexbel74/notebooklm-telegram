# 📚 Telegram → NotebookLM

> **Что делает:** веб-приложение, помогающее преобразовать материалы из Telegram (сообщения, посты, переписки) в формат, пригодный для загрузки в [Google NotebookLM](https://notebooklm.google.com/) — AI-помощника, который умеет работать с твоими документами как с базой знаний.

**Сайт:** https://notebookllm.ru

---

## ✨ Возможности

- 📥 **Импорт из Telegram** (обычно через export JSON, фото, текст)
- 🧹 **Очистка и форматирование** — убирает технический мусор, приводит к читаемому markdown/txt
- 📦 **Экспорт в ZIP-архив** — все файлы в одном пакете для загрузки в NotebookLM
- 💾 **Сохранение отдельных документов** через file-saver
- 🎉 **Праздничные эффекты** (canvas-confetti) при успешном экспорте
- 🌍 Поддержка дат через date-fns

---

## 🛠 Технологический стек

| Компонент | Технология |
|---|---|
| Язык | TypeScript |
| Frontend | React 19 + Vite 7 |
| Стилизация | TailwindCSS 4 (через `@tailwindcss/vite`) |
| Архивация | jszip |
| Сохранение файлов | file-saver |
| Эффекты | canvas-confetti |
| Дата | date-fns |
| Линтер | ESLint 9 + typescript-eslint 8 + eslint-plugin-react-hooks |
| Контейнер | Docker (multi-stage) + nginx:alpine для раздачи статики |
| Reverse proxy | Traefik 2.10 (внешняя сеть `n8n_default`) |
| SSL | Let's Encrypt автоматом через Traefik |

---

## 📂 Структура проекта

```
notebooklm/
├── src/
│   ├── main.tsx              # точка входа React
│   ├── App.tsx
│   ├── components/           # переиспользуемые UI-компоненты
│   ├── hooks/                # кастомные React-хуки
│   ├── utils/                # утилиты (парсинг, форматирование)
│   ├── types/                # TypeScript-типы
│   ├── styles/
│   └── index.css             # Tailwind entry
│
├── public/                   # статические ассеты
├── dist/                     # сборка Vite (НЕ в git)
│
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── eslint.config.js
├── package.json
├── package-lock.json
│
├── nginx.conf                # nginx-конфиг для раздачи SPA + кеш статики
├── Dockerfile                # multi-stage: vite build → nginx:alpine
├── .dockerignore
├── docker-compose.yml        # build + Traefik labels
├── README.md
└── LICENSE
```

> **Drop-in:** `Dockerfile` многоэтапный — Vite-билд происходит **внутри** контейнера. На сервере не нужен Node.js, только Docker. Достаточно `git pull && docker compose up -d --build`.

---

## 🚀 Запуск

### Локальная разработка (если нужно править код)

```bash
git clone git@github.com:alexbel74/notebooklm-telegram.git notebooklm
cd notebooklm

npm install
npm run dev          # vite dev server на http://localhost:5173
```

### Прод-деплой на VPS (без локального npm)

```bash
git clone git@github.com:alexbel74/notebooklm-telegram.git notebooklm
cd notebooklm

# Собрать и запустить одной командой
docker compose up -d --build
docker compose logs -f
```

При первом запуске Vite соберёт статику **внутри** Docker (~1-2 мин), потом скопирует в финальный nginx-образ. На сервере останется только лёгкий `nginx:alpine`.

В логах ожидается:
```
nginx: start worker processes
```

Открой `https://<твой-домен>` — должна загрузиться SPA.

---

## 🐳 Управление

```bash
# Логи
docker compose logs -f

# Перезапуск (без пересборки)
docker compose restart

# Полная пересборка после изменения кода
docker compose up -d --build

# Стоп
docker compose down
```

---

## 🔄 Обновление кода

```bash
cd /opt/notebooklm
git pull && docker compose up -d --build
```

Vite соберёт новую версию внутри Docker, nginx подхватит обновлённый `dist/`.

---

## 🚚 Перенос на другой VPS

```bash
# 1. На текущем
docker compose -f /opt/notebooklm/docker-compose.yml down
cd /opt && tar czf notebooklm.tar.gz --exclude='notebooklm/node_modules' notebooklm/

# 2. Передать
scp notebooklm.tar.gz root@NEW_VPS:/opt/

# 3. На новом — должен быть стек n8n+Traefik для SSL
ssh root@NEW_VPS
cd /opt && tar xzf notebooklm.tar.gz
cd notebooklm
docker compose up -d --build
```

⚠️ Если на новом VPS другой домен — поправь `Host(...)` в Traefik labels в `docker-compose.yml`.

---

## 🔒 Безопасность

- Это **полностью клиентское приложение** — все обработки происходят в браузере
- Нет своего бэкенда, нет API, нет БД, нет секретов
- Файлы пользователя **никогда не покидают браузер**
- На сервере отдаётся только собранная статика через nginx

---

## 📝 Лицензия

[Proprietary](LICENSE) — All rights reserved.

---

## 📧 Контакты

Автор: alexyushkevich74@gmail.com
