# 🤖 Настройка Telegram бота для 2FA аутентификации

## Описание

Система использует Telegram бота для двухфакторной аутентификации (2FA) при входе в админ-панель.

### Как это работает:

1. Администратор вводит email и пароль на странице `/admin/login`
2. Система проверяет учетные данные
3. При успешной проверке генерируется 6-значный код
4. Код отправляется администратору в Telegram бот
5. Администратор вводит код на странице `/admin/verify`
6. При правильном коде создается сессия и происходит вход

## Быстрый старт

### 1. Создание Telegram бота

1. Откройте Telegram и найдите **@BotFather**
2. Отправьте команду `/newbot`
3. Следуйте инструкциям:
   - Придумайте имя бота (например: "Bilimjolu Admin Bot")
   - Придумайте username (например: "bilim_jolu_admin_bot")
4. BotFather даст вам токен вида: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
5. Сохраните этот токен - он понадобится для настройки

### 2. Получение Chat ID

1. Найдите вашего бота в Telegram по username
2. Нажмите **Start** или отправьте команду `/start`
3. Бот ответит сообщением с вашим Chat ID (число вида: `123456789`)
4. Сохраните этот Chat ID

### 3. Настройка переменных окружения

Откройте файл `.env` и добавьте/обновите следующие переменные:

```env
# Telegram Bot (обязательно для 2FA)
TELEGRAM_BOT_TOKEN="ваш_токен_от_BotFather"
ADMIN_TELEGRAM_CHAT_ID="ваш_chat_id"

# Опционально (для webhook, если не используете polling)
TELEGRAM_WEBHOOK_URL=""
TELEGRAM_WEBHOOK_SECRET=""
```

Пример:
```env
TELEGRAM_BOT_TOKEN="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
ADMIN_TELEGRAM_CHAT_ID="123456789"
```

### 4. Тестирование бота

Запустите тестовый скрипт:

```bash
npm run telegram:test
```

Если все настроено правильно, вы увидите:
```
✅ Бот найден: @bilim_jolu_admin_bot
✅ Тестовое сообщение отправлено успешно!
🎉 Telegram бот работает корректно!
```

И получите тестовое сообщение в Telegram.

### 5. Запуск приложения

```bash
npm run dev
```

Бот автоматически запустится при старте приложения.

## Проверка работы 2FA

1. Перейдите на `http://localhost:3000/admin/login`
2. Введите учетные данные:
   - Email: `admin@bilimjolu.kg`
   - Пароль: `admin123`
3. Нажмите "Получить код в Telegram"
4. Проверьте Telegram - должен прийти 6-значный код
5. Введите код на странице верификации
6. При правильном коде произойдет вход в админ-панель

## Команды бота

После запуска бот поддерживает следующие команды:

- `/start` - Информация о боте и получение Chat ID
- `/status` - Проверка статуса системы
- `/help` - Справка по использованию

## Безопасность

### ✅ Что реализовано:

- Коды действительны только 5 минут
- Код можно использовать только один раз
- Коды хешируются и хранятся в подписанной HttpOnly cookie
- Коды передаются только через защищенное соединение Telegram
- После использования код удаляется

### 🔒 Рекомендации:

1. **Никогда не публикуйте токен бота** - добавьте `.env` в `.gitignore`
2. **Храните Chat ID в секрете** - это идентификатор вашего Telegram аккаунта
3. **Не сообщайте коды никому** - даже техподдержке
4. **Регулярно проверяйте логи** - отслеживайте попытки входа
5. **Используйте сильные пароли** - для основной учетной записи

## Архитектура

### Файлы системы 2FA:

```
├── lib/
│   ├── telegram-bot.ts        # Основной бот с командами
│   ├── telegram.ts            # Утилиты отправки сообщений
│   └── auth.ts                # JWT и OTP токены
├── app/
│   ├── admin/
│   │   ├── login/
│   │   │   └── page.tsx       # Страница ввода email/пароля
│   │   └── verify/
│   │       └── page.tsx       # Страница ввода кода
│   └── api/
│       └── admin/
│           ├── login/
│           │   └── route.ts   # API проверки учетных данных и отправки кода
│           └── verify-otp/
│               └── route.ts   # API проверки кода
├── instrumentation.ts         # Запуск бота при старте приложения
└── middleware.ts              # Защита admin маршрутов

```

### Поток аутентификации:

```
1. POST /api/admin/login
   ├─ Проверка email/пароля
   ├─ Генерация 6-значного кода
   ├─ Создание OTP токена (JWT с хешем кода)
   ├─ Отправка кода в Telegram
   └─ Установка OTP cookie

2. POST /api/admin/verify-otp
   ├─ Чтение OTP cookie
   ├─ Проверка кода с хешем из токена
   ├─ Создание сессионного JWT
   ├─ Установка session cookie
   └─ Удаление OTP cookie

3. middleware.ts
   ├─ Проверка session cookie на всех /admin/* маршрутах
   └─ Редирект на /admin/login если не авторизован
```

## Troubleshooting

### Бот не отправляет сообщения

**Проблема:** Код не приходит в Telegram

**Решения:**
1. Проверьте, что вы написали боту `/start`
2. Убедитесь, что Chat ID правильный (запустите `/start` заново)
3. Проверьте, что токен бота правильный
4. Запустите `npm run telegram:test` для диагностики

### Ошибка "chat not found"

**Проблема:** Telegram API возвращает ошибку "Bad Request: chat not found"

**Решения:**
1. Вы должны сначала написать боту `/start`
2. Проверьте, что Chat ID не содержит опечаток
3. Убедитесь, что не заблокировали бота

### Код не принимается

**Проблема:** Код приходит, но система говорит "Неверный код"

**Решения:**
1. Проверьте, что код не истек (5 минут)
2. Убедитесь, что вводите код полностью (6 цифр)
3. Попробуйте запросить новый код
4. Проверьте системное время сервера

### Бот не запускается

**Проблема:** При запуске `npm run dev` ошибки про Telegram бота

**Решения:**
1. Убедитесь, что установлен пакет: `npm install node-telegram-bot-api`
2. Проверьте, что `instrumentation.ts` корректен
3. Проверьте, что в `next.config.ts` включен `instrumentationHook`
4. Проверьте логи консоли на наличие ошибок

## Production deployment

### Vercel / Serverless

Для serverless окружений рекомендуется **отключить polling** и использовать webhook:

1. Настройте публичный URL для webhook:
```env
TELEGRAM_WEBHOOK_URL="https://yourdomain.com/api/telegram/webhook"
TELEGRAM_WEBHOOK_SECRET="random_secret_string"
```

2. Запустите скрипт настройки:
```bash
npm run telegram:setup
```

3. Создайте API endpoint для webhook:
```typescript
// app/api/telegram/webhook/route.ts
import { NextRequest } from 'next/server'
import { handleWebhookUpdate } from '@/lib/telegram-bot'

export async function POST(request: NextRequest) {
  const secret = request.headers.get('X-Telegram-Bot-Api-Secret-Token')
  
  if (secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const update = await request.json()
  await handleWebhookUpdate(update)
  
  return Response.json({ ok: true })
}
```

### VPS / Dedicated server

На выделенных серверах можно использовать **polling** (текущая настройка):

Просто запустите приложение:
```bash
npm run build
npm run start
```

Бот автоматически подключится к Telegram и будет получать обновления.

## Мониторинг

### Логи бота

Бот выводит логи в консоль:

```
✅ [Telegram Bot] Успешно запущен
✅ [Telegram Bot] OTP код отправлен в chat 123456789
❌ [Telegram Bot] Ошибка отправки OTP: ...
```

### Проверка статуса

Отправьте боту команду `/status` - он покажет текущее состояние системы.

## Дополнительная информация

- [Telegram Bot API документация](https://core.telegram.org/bots/api)
- [node-telegram-bot-api GitHub](https://github.com/yagop/node-telegram-bot-api)
- [BotFather команды](https://core.telegram.org/bots/features#botfather)

## Поддержка

Если возникли проблемы:
1. Проверьте все шаги в этой инструкции
2. Запустите `npm run telegram:test`
3. Проверьте логи консоли
4. Свяжитесь с техподдержкой: support@bilimjolu.kg
