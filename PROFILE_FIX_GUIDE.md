# ✅ Исправление профиля ученика

## Проблема
В профиле показывалось захардкоженное имя "Аружан" вместо реального имени пользователя.

## Решение

### Что было исправлено:

#### 1. **API `/api/student/dashboard`**
- ✅ Добавлен запрос email из таблицы `User`
- ✅ Добавлен fallback: если user не связан, ищем email в поле `notes` (JSON)
- ✅ Возвращаем реальное имя: `firstName` + `lastName`
- ✅ Возвращаем email и studentCode

**Код:**
```typescript
// Email может быть в user.email (если вошёл через Google) 
// или в notes (если ещё не вошёл)
let studentEmail = fullStudent.user?.email || null
if (!studentEmail && fullStudent.notes) {
  try {
    const notesData = JSON.parse(fullStudent.notes)
    studentEmail = notesData.studentEmail || null
  } catch {
    // Ignore JSON parse errors
  }
}
```

#### 2. **Компонент `StudentDashboard.tsx`**
- ✅ Убраны захардкоженные данные ("aruzhan@gmail.com", "9А", "BJ-0001")
- ✅ Используются реальные данные из API `dashboardData.student`
- ✅ Fallback на localStorage если API не вернул данные

**До:**
```typescript
const ProfileView = () => (
  <div>
    <div>{userName}</div> {/* всегда "user" */}
    <div>aruzhan@gmail.com</div> {/* захардкожено */}
    <div>9А</div> {/* захардкожено */}
  </div>
)
```

**После:**
```typescript
const ProfileView = () => {
  const studentData = dashboardData?.student
  const displayName = studentData?.name || userName
  const studentEmail = dashboardData?.student?.email || localStorage.getItem('bilim_email') || ''
  const studentClass = studentData?.className || '—'
  const studentCode = studentData?.studentCode || '—'
  
  return (
    <div>
      <div>{displayName}</div> {/* реальное имя */}
      <div>{studentEmail}</div> {/* реальный email */}
      <div>{studentClass}</div> {/* реальный класс */}
    </div>
  )
}
```

---

## Как это работает

### Регистрация и вход:

1. **Шаг 1: Регистрация**
   - Ученик заполняет форму: https://bilimjolu-sable.vercel.app/ru/register/student
   - Вводит: Имя, Фамилию, Email
   - API `/api/register/student` создаёт запись в таблице `Student`
   - Email сохраняется в поле `notes` как JSON

2. **Шаг 2: Первый вход через Google**
   - Ученик входит через Google OAuth
   - Создаётся запись в таблице `User` с email
   - Функция `linkMatchingProfiles` находит Student по email в `notes`
   - Связывает: `Student.userId = User.id`

3. **Шаг 3: Просмотр профиля**
   - API `/api/student/dashboard` возвращает:
     - Имя из `Student.firstName + Student.lastName`
     - Email из `User.email` (если связан) или из `Student.notes` (если нет)
     - Класс из `Class.name` через `ClassEnrollment`
     - studentCode из `Student.studentCode`

---

## Таблицы и связи

```
User (NextAuth)
├── id (UUID)
├── email (от Google)
└── name

    ↓ userId

Student
├── id (UUID)
├── userId (FK → User) [может быть NULL до первого входа]
├── firstName
├── lastName
├── studentCode (например "BJ-0001")
├── notes (JSON с временным email до связи с User)
└── ...

    ↓ classEnrollments

ClassEnrollment
├── studentId (FK → Student)
├── classId (FK → Class)
└── status ('active')

    ↓ class

Class
├── id
└── name (например "9А")
```

---

## Пример данных

### При регистрации (до входа):
```json
// Student
{
  "id": "uuid-1",
  "firstName": "Айжан",
  "lastName": "Касымова",
  "studentCode": "BJ-0012",
  "userId": null,
  "notes": "{\"studentEmail\":\"aizhan@gmail.com\",\"grade\":\"9А\"}"
}
```

### После входа через Google:
```json
// User
{
  "id": "uuid-user-1",
  "email": "aizhan@gmail.com",
  "name": "Айжан Касымова"
}

// Student (обновлено)
{
  "id": "uuid-1",
  "firstName": "Айжан",
  "lastName": "Касымова",
  "studentCode": "BJ-0012",
  "userId": "uuid-user-1", // ← связано!
  "notes": "{\"studentEmail\":\"aizhan@gmail.com\",\"grade\":\"9А\"}"
}
```

### Ответ API `/api/student/dashboard`:
```json
{
  "success": true,
  "data": {
    "student": {
      "id": "uuid-1",
      "name": "Касымова Айжан",
      "firstName": "Айжан",
      "lastName": "Касымова",
      "studentCode": "BJ-0012",
      "email": "aizhan@gmail.com",
      "className": "9А",
      "gradeLevel": null
    },
    "badges": [...],
    "grades": {...},
    "behaviorNotes": [...],
    "schedule": [...],
    "regulations": [...]
  }
}
```

---

## Тестирование

### Сценарий 1: Новый ученик (ещё не входил)
1. Зарегистрироваться: https://bilimjolu-sable.vercel.app/ru/register/student
2. Ввести данные:
   ```
   Имя: Асель
   Фамилия: Алиева
   Email: asel@gmail.com
   Класс: 10Б
   ```
3. Войти через Google с email `asel@gmail.com`
4. Открыть профиль: https://bilimjolu-sable.vercel.app/ru/dashboard → вкладка "Профиль"
5. **Результат:** 
   - Имя: "Алиева Асель" ✅
   - Email: "asel@gmail.com" ✅
   - Класс: "10Б" ✅
   - Код: "BJ-XXXX" ✅

### Сценарий 2: Существующий ученик
1. Войти через Google
2. Открыть профиль
3. **Результат:** Показываются реальные данные из базы

---

## Файлы изменены

1. **`app/api/student/dashboard/route.ts`**
   - Добавлен запрос `user.email`
   - Добавлено поле `notes` в выборку
   - Логика извлечения email из двух источников

2. **`app/components/StudentDashboard.tsx`**
   - Удалены захардкоженные данные
   - `ProfileView` теперь функция (не arrow function)
   - Используются данные из `dashboardData.student`

---

## Что дальше?

### Опциональные улучшения:

1. **Аватар из Google:**
   ```typescript
   // В auth.ts при signIn
   const googleAvatar = user.image
   // Сохранить в Student.photoUrl
   ```

2. **Класс из ClassEnrollment:**
   - Сейчас класс определяется при первом входе
   - Можно добавить в админку назначение класса после регистрации

3. **Редактирование профиля:**
   - Страница `/ru/profile/edit`
   - Изменение имени, добавление фото
   - Обновление через API

4. **Email уведомления:**
   - Отправка письма с логином после регистрации
   - Напоминание о входе через Google

---

## Логи для отладки

Если возникнут проблемы, проверить:

1. **Консоль браузера:**
   ```javascript
   localStorage.getItem('bilim_name')
   localStorage.getItem('bilim_email')
   ```

2. **Network tab:**
   - Запрос: `GET /api/student/dashboard`
   - Ответ должен содержать `student.email`

3. **База данных:**
   ```sql
   -- Проверить связь User ↔ Student
   SELECT s.id, s.firstName, s.lastName, s.userId, u.email
   FROM students s
   LEFT JOIN users u ON s.userId = u.id
   WHERE u.email = 'your@email.com';
   ```

---

**Дата обновления:** 6 декабря 2024
**Статус:** ✅ Исправлено и развёрнуто
**URL:** https://bilimjolu-sable.vercel.app
