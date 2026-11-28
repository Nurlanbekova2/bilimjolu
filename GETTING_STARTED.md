# 🚀 Начало работы с Bilimjolu

Добро пожаловать в проект! Это руководство поможет вам настроить и запустить проект за 10 минут.

## ✅ Предварительные требования

Убедитесь, что у вас установлено:

- [x] **Node.js** 20+ ([скачать](https://nodejs.org/))
- [x] **npm** или **yarn**
- [x] **PostgreSQL** 14+ ([скачать](https://www.postgresql.org/download/))
- [x] **Git** ([скачать](https://git-scm.com/))

## 📥 Шаг 1: Клонирование репозитория

```bash
git clone <repository-url>
cd bilimjolu
```

## 📦 Шаг 2: Установка зависимостей

```bash
npm install
```

Это установит все необходимые пакеты, включая:
- Next.js 16
- React 19
- Prisma ORM
- Cloudflare R2 SDK
- И другие...

## ⚙️ Шаг 3: Настройка окружения

### 3.1 Создайте файл `.env`

```bash
cp .env.example .env
```

### 3.2 Настройте PostgreSQL

Создайте базу данных:

```sql
CREATE DATABASE bilimjolu;
CREATE USER bilimjolu_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE bilimjolu TO bilimjolu_user;
```

### 3.3 Заполните `.env`

Откройте `.env` и заполните обязательные поля:

```env
# База данных
DATABASE_URL="postgresql://bilimjolu_user:your_password@localhost:5432/bilimjolu"

# NextAuth
NEXTAUTH_SECRET="сгенерируйте_секретный_ключ"
NEXTAUTH_URL="http://localhost:3000"

# Cloudflare R2 (опционально на начальном этапе)
# R2_ENDPOINT=
# R2_ACCESS_KEY_ID=
# R2_SECRET_ACCESS_KEY=
# R2_BUCKET_NAME=
```

**Генерация NEXTAUTH_SECRET:**
```bash
# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Linux/Mac
openssl rand -base64 32
```

## 🗄️ Шаг 4: Настройка базы данных

```bash
# Создать и применить миграции
npx prisma migrate dev

# Опционально: заполнить тестовыми данными
# npx prisma db seed
```

## 🏃 Шаг 5: Запуск проекта

```bash
npm run dev
```

Откройте браузер: [http://localhost:3000](http://localhost:3000)

🎉 **Поздравляем!** Проект запущен!

## 🔐 Шаг 6: Создание первого пользователя

1. Перейдите на страницу регистрации
2. Создайте аккаунт администратора
3. Или используйте Prisma Studio:

```bash
npx prisma studio
```

## 📦 Шаг 7: Настройка хранилища (опционально)

Если вам нужно загружать файлы (фото, документы):

### 7.1 Создайте Cloudflare R2 bucket

1. Зарегистрируйтесь на [Cloudflare](https://dash.cloudflare.com/)
2. Перейдите в R2 → Create bucket
3. Получите API токены

### 7.2 Настройте переменные R2

Добавьте в `.env`:

```env
R2_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_key
R2_SECRET_ACCESS_KEY=your_secret
R2_BUCKET_NAME=bilimjolu-files
```

### 7.3 Протестируйте

Откройте: [http://localhost:3000/admin/storage-test](http://localhost:3000/admin/storage-test)

📖 **Подробнее:** [`STORAGE_QUICKSTART.md`](STORAGE_QUICKSTART.md)

## 🎯 Следующие шаги

Теперь вы готовы к работе! Вот что можно сделать дальше:

### Для разработчиков:

- [ ] Изучите структуру проекта: [`README.md`](README.md)
- [ ] Ознакомьтесь со схемой базы данных: `npx prisma studio`
- [ ] Изучите API endpoints в `app/api/`
- [ ] Посмотрите компоненты в `components/`

### Для тестирования:

- [ ] Создайте тестовых пользователей
- [ ] Добавьте классы и студентов
- [ ] Загрузите тестовые файлы
- [ ] Проверьте различные роли

### Настройка дополнительных функций:

- [ ] Telegram бот: `npm run telegram:setup`
- [ ] Gemini AI: добавьте `GEMINI_API_KEY` в `.env`
- [ ] Email уведомления (если требуется)

## 🛠️ Полезные команды

```bash
# Запуск в режиме разработки
npm run dev

# Сборка для продакшн
npm run build

# Запуск продакшн версии
npm start

# Проверка кода
npm run lint

# Prisma Studio (GUI для БД)
npx prisma studio

# Миграции базы данных
npx prisma migrate dev

# Генерация Prisma клиента
npx prisma generate
```

## 📚 Документация

| Документ | Описание |
|----------|----------|
| [`README.md`](README.md) | Общее описание проекта |
| [`STORAGE_QUICKSTART.md`](STORAGE_QUICKSTART.md) | Настройка хранилища файлов |
| [`docs/CLOUDFLARE_R2_SETUP.md`](docs/CLOUDFLARE_R2_SETUP.md) | Детальная настройка R2 |
| [`STORAGE_CHECKLIST.md`](STORAGE_CHECKLIST.md) | Чеклист проверки |

## 🐛 Решение проблем

### Ошибка подключения к базе данных

```
Error: Can't reach database server
```

**Решение:**
1. Убедитесь, что PostgreSQL запущен
2. Проверьте `DATABASE_URL` в `.env`
3. Проверьте права пользователя БД

### Ошибка Prisma

```
Error: Prisma Client is not generated
```

**Решение:**
```bash
npx prisma generate
```

### Порт 3000 занят

**Решение:**
```bash
# Windows
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Linux/Mac
lsof -ti:3000 | xargs kill
```

Или запустите на другом порту:
```bash
PORT=3001 npm run dev
```

### Ошибки TypeScript

**Решение:**
```bash
# Очистка кэша
rm -rf .next
npm run build
```

## 💡 Советы

1. **Используйте Prisma Studio** для просмотра и редактирования данных БД
2. **Включите hot reload** - изменения применяются автоматически
3. **Проверяйте консоль браузера** для отладки клиентского кода
4. **Смотрите терминал** для серверных ошибок
5. **Используйте git** для версионирования изменений

## 🤝 Получение помощи

Если у вас возникли вопросы:

1. Проверьте документацию в проекте
2. Просмотрите примеры кода
3. Создайте Issue в репозитории
4. Спросите у команды

## ✅ Чеклист первого запуска

Проверьте, что всё работает:

- [ ] Проект запускается без ошибок
- [ ] База данных подключена
- [ ] Главная страница открывается
- [ ] Можно зарегистрировать пользователя
- [ ] Можно войти в систему
- [ ] Prisma Studio открывается
- [ ] Страница `/admin` доступна

**Всё работает?** Отлично! Вы готовы к работе! 🎉

## 🌟 Первые задачи

Начните с простого:

1. **День 1**: Изучите структуру проекта
2. **День 2**: Добавьте тестовых пользователей
3. **День 3**: Настройте хранилище файлов
4. **День 4**: Создайте первый класс и студентов
5. **День 5**: Протестируйте основной функционал

---

**Добро пожаловать в команду!** 🚀

Нужна помощь? Просто спросите! 💪
