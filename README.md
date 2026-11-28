# 🎓 Bilimjolu - Система управления школой

Комплексная система управления образовательным учреждением с полным функционалом для администрации, учителей, студентов и родителей.

## 🚀 Технологии

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4.3
- **База данных**: PostgreSQL с Prisma ORM
- **Аутентификация**: NextAuth v5
- **Хранилище файлов**: Cloudflare R2
- **UI компоненты**: Lucide React, Recharts, Swiper
- **AI**: Google Gemini (Bilim AI)

## 📦 Система хранения файлов

Проект включает полную интеграцию с **Cloudflare R2** для хранения файлов:

- ✅ Загрузка файлов (drag & drop)
- ✅ Автоматическое сжатие изображений
- ✅ Превью файлов (изображения, видео, аудио, документы)
- ✅ Защищённый доступ через подписанные URL
- ✅ React компоненты и хуки
- ✅ Полная TypeScript типизация

**Быстрый старт:** [`STORAGE_QUICKSTART.md`](STORAGE_QUICKSTART.md)  
**Документация:** [`STORAGE_README.ru.md`](STORAGE_README.ru.md)

## 🏗️ Начало работы

**Быстрый старт:** [`GETTING_STARTED.md`](GETTING_STARTED.md) - пошаговое руководство для новых разработчиков

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка окружения

Скопируйте `.env.example` в `.env` и заполните:

```bash
cp .env.example .env
```

**Обязательные переменные:**
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - секретный ключ для аутентификации
- `R2_*` - Cloudflare R2 credentials (для хранения файлов)

### 3. База данных

```bash
# Выполните миграции
npx prisma migrate dev

# Опционально: откройте Prisma Studio
npx prisma studio
```

### 4. Запуск проекта

```bash
# Режим разработки
npm run dev

# Сборка для продакшн
npm run build

# Запуск продакшн версии
npm start
```

Откройте [http://localhost:3000](http://localhost:3000)

## 📂 Структура проекта

```
bilimjolu/
├── app/                    # Next.js App Router
│   ├── admin/             # Административная панель
│   ├── api/               # API endpoints
│   └── ...
├── components/            # React компоненты
│   └── storage/          # Компоненты загрузки файлов
├── lib/                   # Утилиты и хелперы
│   ├── storage/          # Система хранения файлов
│   ├── auth.ts           # Аутентификация
│   └── prisma.ts         # Prisma клиент
├── hooks/                 # React хуки
├── prisma/               # Prisma схема и миграции
├── docs/                 # Документация
└── scripts/              # Утилиты и скрипты
```

## 🎯 Основные модули

### Административная панель
- 👥 Управление пользователями и ролями
- 📊 Аналитика и отчёты
- 📅 Академические годы и периоды
- 🏫 Классы и расписание
- 📚 Предметы и учебный план

### Учебный процесс
- 📖 Электронный журнал
- ✅ Посещаемость
- 📝 Оценки и экзамены
- 📋 Домашние задания
- 📚 Учебные материалы

### Финансы
- 💳 Оплата обучения
- 🧾 Счета и платежи
- 💰 Финансовые отчёты
- 💵 Расходы

### Коммуникация
- 📢 Объявления
- 📰 Новости
- 💬 Сообщения
- 📧 Уведомления

### Дополнительно
- 🏥 Медицинские записи
- 🚌 Транспорт
- 🍽️ Питание
- 📚 Библиотека
- 📦 Складской учёт
- 🤖 Telegram бот

## 📄 Документация

### Общая документация
- [`AGENTS.md`](AGENTS.md) - Настройки Next.js агентов
- [`README.md`](README.md) - Этот файл

### Хранилище файлов
- [`STORAGE_QUICKSTART.md`](STORAGE_QUICKSTART.md) - Быстрый старт (5 минут)
- [`STORAGE_README.ru.md`](STORAGE_README.ru.md) - Полное руководство
- [`STORAGE_SUMMARY.md`](STORAGE_SUMMARY.md) - Краткое резюме
- [`STORAGE_CHECKLIST.md`](STORAGE_CHECKLIST.md) - Чеклист настройки
- [`STORAGE_CHANGELOG.md`](STORAGE_CHANGELOG.md) - История изменений
- [`docs/CLOUDFLARE_R2_SETUP.md`](docs/CLOUDFLARE_R2_SETUP.md) - Настройка R2
- [`docs/STORAGE_COMMANDS.md`](docs/STORAGE_COMMANDS.md) - Полезные команды

## 🔐 Безопасность

- Аутентификация через NextAuth
- Role-based access control (RBAC)
- Защита API endpoints
- Аудит действий пользователей
- Двухфакторная аутентификация (2FA)
- Согласие на обработку персональных данных

## 🚀 Деплой

Проект может быть развёрнут на:
- Vercel (рекомендуется)
- AWS
- DigitalOcean
- Любой Node.js хостинг

**База данных**: PostgreSQL (Supabase, Neon, Railway)  
**Хранилище**: Cloudflare R2

## 🛠️ Скрипты

```bash
npm run dev              # Запуск в режиме разработки
npm run build            # Сборка для продакшн
npm start                # Запуск продакшн версии
npm run lint             # Проверка кода
npm run telegram:setup   # Настройка Telegram webhook
```

## 📊 База данных

Проект использует PostgreSQL с Prisma ORM. Схема включает:

- Пользователи и роли
- Студенты, учителя, родители
- Классы и расписание
- Оценки и посещаемость
- Финансы и платежи
- Файлы и документы
- И многое другое...

Просмотр схемы: `npx prisma studio`

## 🤝 Вклад в проект

1. Fork репозитория
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменений (`git commit -m 'Add AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

## 📝 Лицензия

Проект создан для образовательных целей.

## 💡 Поддержка

Возникли вопросы? Проверьте документацию или создайте Issue.

---

**Версия**: 0.1.0  
**Next.js**: 16.4.6  
**React**: 19.3.0  
**Создано с** ❤️ **для образования**
