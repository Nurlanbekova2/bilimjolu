# Быстрый старт

## 1. Проверьте переменные окружения

```bash
npm run env:check
```

Если есть ошибки - следуйте инструкциям в `ENV_SETUP_GUIDE.md`.

## 2. Создайте тестового пользователя

```bash
npm run user:create
```

Это создаст пользователя:
- Email: `fatimanuerlanbekova222@gmail.com`
- Пароль: `Nurtanbekova2222`

## 3. Запустите сервер

```bash
npm run dev
```

## 4. Откройте приложение

http://localhost:3000

## Быстрые команды

```bash
# Проверка конфигурации
npm run env:check

# Создание тестового пользователя
npm run user:create

# Запуск сервера разработки
npm run dev

# Просмотр базы данных
npx prisma studio

# Применение миграций
npx prisma migrate deploy
```

## Вход в систему

### Вариант 1: Email + Пароль (тестовый пользователь)
1. Откройте: http://localhost:3000/auth/login
2. Email: `fatimanuerlanbekova222@gmail.com`
3. Пароль: `Nurtanbekova2222`

### Вариант 2: Google OAuth
1. Откройте: http://localhost:3000/register
2. Выберите роль (Ученик/Учитель/Гость)
3. Нажмите "Войти через Google"
4. Выберите Google аккаунт

## Решение проблем

### "Unexpected token '<', "<!DOCTYPE "... is not valid JSON"

**Решение:**
1. Убедитесь, что `AUTH_SECRET` установлен в `.env`
2. Перезапустите сервер: `Ctrl+C` → `npm run dev`
3. Очистите кеш браузера (Ctrl+Shift+Del)
4. Проверьте конфигурацию: `npm run env:check`

### "Неверный email или пароль"

**Решение:**
1. Создайте пользователя: `npm run user:create`
2. Используйте точные учетные данные (см. вывод скрипта)
3. Или войдите через Google

### База данных не подключается

**Решение:**
1. Убедитесь, что PostgreSQL запущен
2. Проверьте `DATABASE_URL` в `.env`
3. Создайте базу: `createdb bilimjolu`
4. Примените миграции: `npx prisma migrate deploy`

### Вход через Google не работает

**Решение:**
1. Проверьте `GOOGLE_CLIENT_ID` и `GOOGLE_CLIENT_SECRET` в `.env`
2. Убедитесь, что redirect URI настроен в Google Console:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
3. См. подробности в `ENV_SETUP_GUIDE.md`

## Документация

- `ENV_SETUP_GUIDE.md` - Настройка переменных окружения
- `USER_LOGIN_GUIDE.md` - Инструкция по входу
- `REGISTRATION_GUIDE.md` - Инструкция по регистрации
- `README.md` - Общая документация проекта

## Следующие шаги

После успешного входа:

1. **Для учеников:** Доступ к расписанию, оценкам, домашним заданиям
2. **Для учителей:** Управление классами, выставление оценок
3. **Для администратора:** Вход в админ-панель `/admin`

## Нужна помощь?

Если проблема не решается:
1. Проверьте логи в консоли сервера
2. Проверьте консоль браузера (F12)
3. Запустите `npm run env:check`
4. Свяжитесь с технической поддержкой
