# CoverLab MVP

Веб-платформа и Telegram-бот для кастомизации спортивных чехлов.

Архитектура:

- Next.js 16 (App Router) — лендинг, конфигуратор, auth, dashboard, RAG-ассистент, STT;
- Neon Postgres — БД заявок и событий воронки;
- n8n Cloud — Telegram-бот (диалог, сбор заявки, LLM через OpenRouter, запись в Google Sheets);
- Flowise — RAG-ассистент по базе знаний бренда;
- Vercel — хостинг веба.

## Быстрый старт

```bash
npm install
cp .env.example .env.local
# заполни DATABASE_URL и остальное
node --env-file=.env.local -e "const postgres=require('postgres');const fs=require('fs');const s=postgres(process.env.DATABASE_URL);s.unsafe(fs.readFileSync('migrations/001_init.sql','utf8')).then(()=>process.exit(0))"
npm run dev
```

Открой:

- `http://localhost:3000/` — landing;
- `http://localhost:3000/configure` — web UI + STT;
- `http://localhost:3000/login` — admin login;
- `http://localhost:3000/dashboard` — dashboard, статистика, воронка, БД.

## Demo auth

Если переменные окружения не заданы, по умолчанию работают:

- `ADMIN_EMAIL=admin@coverlab.ru`
- `ADMIN_PASSWORD=sportcover2026`

## Что уже реализовано

### Поверхности

- [src/app/page.tsx](./src/app/page.tsx) — landing;
- [src/app/configure/page.tsx](./src/app/configure/page.tsx) — конфигуратор + voice input;
- [src/app/dashboard/page.tsx](./src/app/dashboard/page.tsx) — admin dashboard;
- [src/app/login/page.tsx](./src/app/login/page.tsx) — авторизация.

### Серверный контур

- [src/app/api/leads/route.ts](./src/app/api/leads/route.ts) — создание лида;
- [src/app/api/analytics/route.ts](./src/app/api/analytics/route.ts) — события воронки;
- [src/app/api/assistant/route.ts](./src/app/api/assistant/route.ts) — RAG assistant (fallback; основной RAG — Flowise);
- [src/app/api/transcribe/route.ts](./src/app/api/transcribe/route.ts) — STT.

Бот переехал в n8n — в репозитории нет Telegram webhook роутов. Логика диалога собрана в n8n workflow.

### База данных

Postgres на Neon. Миграции в [migrations/](./migrations/).

## Переменные окружения

- `APP_URL` — публичный адрес приложения;
- `SESSION_SECRET` — секрет cookie-сессии;
- `DATABASE_URL` — строка подключения к Neon Postgres;
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — данные admin-входа;
- `OPENAI_API_KEY` — для LLM и STT (в n8n используется OpenRouter);
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_MANAGER_CHAT_ID` — чтобы сайт уведомлял менеджера при заявке через web;
- `GOOGLE_SHEETS_WEBHOOK_URL` — опциональный webhook для записи web-заявок в Google Sheets.

## Telegram-бот

Живёт в n8n Cloud: `Telegram Trigger → Data Table (state) → Switch → OpenRouter LLM → Google Sheets → Manager notify`.
Деплой и UI настраиваются в n8n UI, код бота в этом репо не нужен.

## Проверка критериев МагоЛего

См. [docs/n8n-bot-release-plan.md](./docs/n8n-bot-release-plan.md) и план сдачи в Excel-шаблоне.
