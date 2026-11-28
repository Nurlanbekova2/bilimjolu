# Bilimjolu - Welcome Flow

## 🚀 Быстрый старт

1. Установите зависимости:
```bash
npm install
```

2. Настройте Google OAuth:
   - Следуйте инструкциям в `GOOGLE_OAUTH_SETUP.md`
   - Добавьте `GOOGLE_CLIENT_ID` и `GOOGLE_CLIENT_SECRET` в `.env`

3. Запустите проект:
```bash
npm run dev
```

4. Откройте `http://localhost:3000`

## 📱 Поток работы

### 1. Первое посещение → `/welcome`
- Показывается только приветственная карточка с анимацией
- Клик на карточку → переход на регистрацию

### 2. Регистрация → `/auth/register`
- Выбор роли: Ученик 🎓 | Учитель 👨‍🏫 | Гость 👤
- Вход через Google OAuth

### 3. Завершение → `/auth/complete-registration`
- Присвоение выбранной роли
- Создание профиля в админ панели (для учеников и учителей)

### 4. Главная страница → `/home`
- Карусель с 8 предметами
- Информация о школе (директор, основание, методика, достижения)

## 📂 Новые файлы

```
app/
├── welcome/
│   └── page.tsx                    # Приветственная карточка
├── auth/
│   ├── register/
│   │   └── page.tsx                # Выбор роли + Google OAuth
│   └── complete-registration/
│       ├── page.tsx                # Wrapper с Suspense
│       └── CompleteRegistrationContent.tsx
├── home/
│   └── page.tsx                    # Главная страница с каруселью
└── api/
    └── auth/
        └── assign-role/
            └── route.ts            # API для присвоения ролей
```

## 🔧 Технические детали

- **Анимации**: Framer Motion
- **Google OAuth**: NextAuth.js v5
- **База данных**: Prisma + PostgreSQL
- **Первый визит**: localStorage `hasVisited`

## 📖 Полная документация

См. `FLOW_DOCUMENTATION.md` для подробного описания всего потока.
