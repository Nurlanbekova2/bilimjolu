# Инструкция по настройке переменных окружения

## Быстрая настройка

### 1. Скопируйте файл примера

```bash
cp .env.example .env
```

### 2. Сгенерируйте AUTH_SECRET

**Windows PowerShell:**
```powershell
$bytes = New-Object Byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

**Linux/Mac или Git Bash:**
```bash
openssl rand -base64 32
```

**Альтернатива (Node.js):**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Скопируйте полученную строку и вставьте в `.env` как значение `AUTH_SECRET`.

### 3. Настройте Google OAuth (для входа через Google)

#### 3.1. Перейдите в Google Cloud Console
https://console.cloud.google.com/

#### 3.2. Создайте проект (если еще нет)
1. Нажмите на выпадающий список проектов вверху
2. Нажмите "New Project"
3. Введите название проекта (например, "Bilimjolu")
4. Нажмите "Create"

#### 3.3. Настройте OAuth Consent Screen
1. В меню слева выберите "APIs & Services" → "OAuth consent screen"
2. Выберите "External" и нажмите "Create"
3. Заполните обязательные поля:
   - App name: Bilimjolu
   - User support email: ваш email
   - Developer contact: ваш email
4. Нажмите "Save and Continue"
5. На странице "Scopes" нажмите "Add or Remove Scopes"
6. Выберите: `email`, `profile`, `openid`
7. Нажмите "Update" → "Save and Continue"
8. На странице "Test users" добавьте свой Gmail (для тестирования)
9. Нажмите "Save and Continue"

#### 3.4. Создайте OAuth 2.0 Client ID
1. В меню слева выберите "APIs & Services" → "Credentials"
2. Нажмите "Create Credentials" → "OAuth client ID"
3. Выберите "Web application"
4. Введите название (например, "Bilimjolu Web")
5. В "Authorized JavaScript origins" добавьте:
   ```
   http://localhost:3000
   ```
6. В "Authorized redirect URIs" добавьте:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
7. Нажмите "Create"
8. Скопируйте "Client ID" и "Client Secret"

#### 3.5. Обновите .env файл
```env
GOOGLE_CLIENT_ID=ваш_client_id_из_шага_8
GOOGLE_CLIENT_SECRET=ваш_client_secret_из_шага_8
```

### 4. Настройте базу данных

Убедитесь, что в `.env` есть правильная строка подключения:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/bilimjolu?schema=public"
```

Замените:
- `user` - имя пользователя PostgreSQL
- `password` - пароль
- `localhost:5432` - хост и порт (по умолчанию)
- `bilimjolu` - название базы данных

### 5. Проверьте конфигурацию

Ваш `.env` должен содержать минимум:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/bilimjolu?schema=public"

# NextAuth
AUTH_SECRET=сгенерированный_секрет_32_символа
NEXTAUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=ваш_client_id
GOOGLE_CLIENT_SECRET=ваш_client_secret
```

### 6. Примените миграции

```bash
npx prisma migrate deploy
```

### 7. Запустите сервер

```bash
npm run dev
```

## Проверка настройки

### Проверка AUTH_SECRET
```bash
node -e "console.log('AUTH_SECRET длина:', process.env.AUTH_SECRET?.length || 0)"
```

Должно показать длину ≥ 32 символов.

### Проверка Google OAuth
1. Откройте: http://localhost:3000/register
2. Выберите роль
3. Нажмите "Войти через Google"
4. Если перенаправляет на Google - настройка правильная ✅
5. Если ошибка - проверьте Client ID и Secret ❌

### Проверка базы данных
```bash
npx prisma studio
```

Должен открыть веб-интерфейс для просмотра базы данных.

## Решение проблем

### Ошибка: "Unexpected token '<', "<!DOCTYPE "... is not valid JSON"

**Причина:** `AUTH_SECRET` не установлен или имеет неправильное значение.

**Решение:**
1. Проверьте, что в `.env` есть строка `AUTH_SECRET=...`
2. Убедитесь, что секрет имеет длину минимум 32 символа
3. Сгенерируйте новый секрет (см. шаг 2)
4. Перезапустите сервер

### Ошибка: "GOOGLE_CLIENT_ID is not set"

**Причина:** Google OAuth не настроен.

**Решение:**
1. Выполните шаги 3.1-3.5
2. Добавьте Client ID и Secret в `.env`
3. Перезапустите сервер

### Ошибка: "redirect_uri_mismatch"

**Причина:** Redirect URI не совпадает с настроенным в Google Console.

**Решение:**
1. Откройте Google Cloud Console → Credentials
2. Отредактируйте OAuth Client
3. Убедитесь, что в "Authorized redirect URIs" есть:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
4. Сохраните изменения
5. Подождите несколько минут (изменения могут применяться не сразу)

### Ошибка: "Database connection failed"

**Причина:** Неправильная строка подключения или база данных не запущена.

**Решение:**
1. Проверьте, что PostgreSQL запущен
2. Проверьте правильность `DATABASE_URL` в `.env`
3. Создайте базу данных, если её нет:
   ```sql
   CREATE DATABASE bilimjolu;
   ```
4. Примените миграции:
   ```bash
   npx prisma migrate deploy
   ```

### Вход через Email не работает

**Причина:** Пользователь не создан в базе.

**Решение:**
1. Запустите скрипт создания пользователя:
   ```bash
   npm run user:create
   ```
2. Или используйте вход через Google

## Дополнительные настройки (опционально)

### Cloudflare R2 (для загрузки файлов)

```env
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=bilimjolu-files
R2_PUBLIC_URL=https://files.yourdomain.com
```

### Google Gemini AI (для AI ассистента)

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-1.5-flash
```

### JWT Secret (для админ-панели)

```env
JWT_SECRET=your_jwt_secret_min_32_chars
```

## Безопасность

⚠️ **ВАЖНО:**
- Никогда не коммитьте файл `.env` в Git
- Файл `.env` должен быть в `.gitignore`
- Не публикуйте секреты в открытом доступе
- Используйте разные секреты для продакшена и разработки
- Регулярно меняйте секреты в продакшене

## Продакшен

Для продакшена обновите:

```env
# Используйте ваш реальный домен
NEXTAUTH_URL=https://yourdomain.com

# Сгенерируйте новые секреты для продакшена
AUTH_SECRET=новый_продакшен_секрет

# Добавьте домен в Google Console Redirect URIs:
# https://yourdomain.com/api/auth/callback/google
```

## Контакты

Если возникли проблемы с настройкой, свяжитесь с технической поддержкой или оставьте issue в репозитории.
