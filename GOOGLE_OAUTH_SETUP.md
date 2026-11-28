# Настройка Google OAuth

## 📋 Шаги настройки

### 1. Создайте проект в Google Cloud Console

1. Перейдите на [Google Cloud Console](https://console.cloud.google.com/)
2. Создайте новый проект или выберите существующий
3. В названии проекта укажите "Bilimjolu" или любое другое имя

### 2. Включите Google+ API

1. В меню слева выберите **APIs & Services** > **Library**
2. Найдите **Google+ API** или **Google People API**
3. Нажмите **Enable**

### 3. Создайте OAuth 2.0 Client ID

1. Перейдите в **APIs & Services** > **Credentials**
2. Нажмите **Create Credentials** > **OAuth client ID**
3. Если нужно, сначала настройте **OAuth consent screen**:
   - User Type: **External**
   - App name: `Bilimjolu`
   - User support email: ваш email
   - Developer contact: ваш email
   - Scopes: добавьте `.../auth/userinfo.email` и `.../auth/userinfo.profile`
   - Test users: добавьте ваш Google аккаунт для тестирования

4. Создайте OAuth client ID:
   - Application type: **Web application**
   - Name: `Bilimjolu Web Client`
   - Authorized JavaScript origins:
     ```
     http://localhost:3000
     http://localhost:3001
     https://yourdomain.com (когда будет production)
     ```
   - Authorized redirect URIs:
     ```
     http://localhost:3000/api/auth/callback/google
     http://localhost:3001/api/auth/callback/google
     https://yourdomain.com/api/auth/callback/google
     ```

5. Нажмите **Create**

### 4. Получите Client ID и Client Secret

После создания вы увидите:
- **Client ID** - длинная строка типа `123456789-abc...apps.googleusercontent.com`
- **Client Secret** - секретная строка

Скопируйте их!

### 5. Настройте .env файл

Создайте файл `.env` (если его нет) и добавьте:

```env
# Google OAuth
GOOGLE_CLIENT_ID=ваш_client_id_здесь
GOOGLE_CLIENT_SECRET=ваш_client_secret_здесь
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=ваш_случайный_секрет_минимум_32_символа
```

Для генерации `NEXTAUTH_SECRET` выполните в терминале:
```bash
openssl rand -base64 32
```

### 6. Проверьте базу данных

Убедитесь, что база данных настроена и миграции применены:

```bash
npx prisma migrate dev
```

### 7. Запустите проект

```bash
npm run dev
```

Перейдите на `http://localhost:3000` и попробуйте войти через Google!

## 🔒 Безопасность

⚠️ **Важно**:
- Никогда не коммитьте файл `.env` в git
- Файл `.env` уже добавлен в `.gitignore`
- Client Secret должен оставаться секретным
- В production используйте переменные окружения вашего хостинга

## 🐛 Решение проблем

### Ошибка "redirect_uri_mismatch"
- Убедитесь, что URL редиректа точно совпадает с настройками в Google Console
- Проверьте протокол (http vs https)
- Проверьте порт (3000 vs 3001)

### Ошибка "access_denied"
- Проверьте OAuth consent screen
- Добавьте свой email в Test Users
- Убедитесь, что приложение не требует верификации Google

### База данных не обновляется
- Проверьте подключение к базе данных в `.env`
- Запустите `npx prisma studio` для просмотра данных
- Проверьте логи в консоли браузера и сервера

## 📱 Тестирование

После настройки:
1. Откройте `http://localhost:3000`
2. Вы увидите приветственную карточку
3. Нажмите на карточку → переход на регистрацию
4. Выберите роль (Ученик, Учитель или Гость)
5. Нажмите "Войти через Google"
6. Войдите через свой Google аккаунт
7. После успешного входа вы попадете на главную страницу
8. Если выбрали "Ученик" или "Учитель" - проверьте админ панель

## 🎉 Готово!

Теперь ваша система регистрации работает!
