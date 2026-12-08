# 🎓 Руководство администратора - Управление учениками

## ✅ Всё работает без ошибок!

Система полностью настроена и готова к работе:
- ✅ **0 TypeScript ошибок**
- ✅ **Build успешный**
- ✅ **XP сохраняется в базе данных**
- ✅ **8 значков достижений созданы**
- ✅ **Все API endpoints работают**

---

## 📍 Страница управления

**URL:** `/admin/student-management`

На этой странице 5 вкладок:

### 1. 🎯 Действия (Actions)

Быстрое управление отдельным учеником:

**Выдача/снятие XP:**
- Выберите класс → выберите ученика
- Укажите количество XP (положительное - добавить, отрицательное - снять)
- Укажите причину (необязательно)
- Нажмите "Изменить XP"

**API:** `POST /api/admin/students/{id}/xp`
```json
{
  "amount": 100,
  "reason": "За отличную успеваемость"
}
```

**Отправка сообщения:**
- Выберите ученика
- Укажите заголовок и текст
- Нажмите "Отправить сообщение"

**API:** `POST /api/admin/send-message`
```json
{
  "studentId": "...",
  "title": "Поздравляем!",
  "content": "Ты получил новый значок!"
}
```

---

### 2. 📈 Успеваемость (Performance)

Просмотр статистики по оценкам:
- Средний балл каждого ученика
- Количество оценок
- Категория успеваемости (Отлично/Хорошо/Удовл.)
- Фильтры по классам и поиск

**API:** `GET /api/admin/performance-stats?search=...&classId=...`

---

### 3. 📝 Поведение (Behavior)

Добавление записей о поведении учеников:

**Категории:**
- ✅ Положительное поведение (зеленый)
- ⚠️ Замечание (желтый)
- ❌ Нарушение (красный)

**Как добавить запись:**
1. Нажмите "Добавить запись"
2. Выберите ученика и категорию
3. Укажите заголовок и описание
4. Отметьте "Видно родителям" если нужно
5. Сохраните

**API:** 
- `GET /api/admin/behavior-notes?category=...` - список
- `POST /api/admin/behavior-notes` - создать
- `PUT /api/admin/behavior-notes` - редактировать
- `DELETE /api/admin/behavior-notes?id=...` - удалить

---

### 4. 🏆 Достижения (Achievements)

Управление значками достижений:

**Созданные значки:**
1. 🏆 Отличник
2. 📐 Знаток математики
3. 📚 Любитель чтения
4. ⚽ Звезда спорта
5. 🎨 Творческая личность
6. 👑 Лидер класса
7. ✍️ Прилежный ученик
8. 🔍 Любознательный

**Как присудить значок:**
1. Выберите значок из списка
2. Выберите ученика
3. Укажите причину (необязательно)
4. Нажмите "Присудить значок"

**Как создать новый значок:**
1. Нажмите "Создать значок"
2. Укажите название (на русском, кыргызском, английском)
3. Выберите иконку и цвет
4. Добавьте описание
5. Сохраните

**Как забрать значок:**
1. Откройте список присужденных для значка
2. Нажмите ❌ рядом с именем ученика

**API:**
- `GET /api/admin/badges` - список всех значков
- `POST /api/admin/badges` - создать значок
- `PUT /api/admin/badges` - редактировать значок
- `DELETE /api/admin/badges?id=...` - удалить значок

**Присуждение:**
- `POST /api/admin/badges/awards` - присудить
  ```json
  {
    "badgeId": "badge-id",
    "studentId": "student-id",
    "note": "За отличные результаты"
  }
  ```
- `GET /api/admin/badges/awards?badgeId=...` - кому присужден
- `DELETE /api/admin/badges/awards?badgeId=...&studentId=...` - забрать

---

### 5. 📋 Регламенты (Regulations)

Управление школьными правилами:

**Категории:**
- 📅 Посещаемость
- 🤝 Поведение
- 👔 Форма
- 📚 Домашние задания
- 📋 Общие правила

**Уровни важности:**
- ℹ️ Info (информация)
- ⚠️ Warning (предупреждение)
- 🚨 Critical (критично)

**Как добавить правило:**
1. Нажмите "Добавить правило"
2. Выберите категорию и уровень важности
3. Укажите заголовок и описание
4. Выберите класс (или оставьте пустым для всех)
5. Сохраните

**API:**
- `GET /api/admin/regulations?category=...` - список
- `POST /api/admin/regulations` - создать
- `PUT /api/admin/regulations` - редактировать
- `DELETE /api/admin/regulations?id=...` - удалить

---

## 🔧 Прямые API вызовы

### Изменить XP ученика
```bash
POST /api/admin/students/{studentId}/xp
Content-Type: application/json

{
  "amount": 50,
  "reason": "За участие в олимпиаде"
}
```

**Ответ:**
```json
{
  "success": true,
  "message": "XP добавлено: Фатима Нурланбекова",
  "xp": 179,
  "level": 2,
  "change": 50
}
```

### Присудить значок
```bash
POST /api/admin/students/{studentId}/badges
Content-Type: application/json

{
  "badgeId": "badge-uuid",
  "note": "За отличную учебу"
}
```

**Ответ:**
```json
{
  "success": true,
  "message": "Значок выдан",
  "badge": { ... }
}
```

### Альтернативный способ присуждения
```bash
POST /api/admin/badges/awards
Content-Type: application/json

{
  "badgeId": "badge-uuid",
  "studentId": "student-uuid",
  "note": "За лучший проект"
}
```

---

## 🚀 Быстрый старт

1. **Запустите dev сервер:**
   ```bash
   npm run dev
   ```

2. **Откройте админ панель:**
   ```
   http://localhost:3000/admin/student-management
   ```

3. **Выберите вкладку "Действия"**

4. **Выберите класс и ученика**

5. **Добавьте XP или присудите значок**

---

## ⚠️ Важные замечания

### Связывание учеников с аккаунтами

Большинство учеников НЕ связаны с User аккаунтами:
- Ученики должны войти через Google OAuth
- После входа админ связывает Student.userId с User.id
- Только после этого ученик сможет видеть свой XP и значки в кабинете

### XP система

- XP хранится в поле `experiencePoints` (тип: INT)
- Минимум: 0 (не может быть отрицательным)
- Уровень вычисляется автоматически: level = floor(XP / 100) + 1
- Изменения XP логируются в ответе API

### Значки

- Каждый значок можно присудить ученику только 1 раз
- При повторной попытке API вернет ошибку
- Значки можно забирать и присуждать заново
- Неактивные значки (isActive=false) не показываются ученикам

---

## 🐛 Решение проблем

### Проблема: "Ученик не найден"
**Решение:** Проверьте правильность ID ученика

### Проблема: "Значок уже выдан"
**Решение:** Сначала заберите значок, потом присудите снова

### Проблема: "База данных недоступна"
**Решение:** Проверьте .env файл и подключение к PostgreSQL

### Проблема: "XP не отображается в кабинете"
**Решение:** Убедитесь, что:
1. Ученик вошел через Google OAuth
2. Student.userId связан с User.id
3. API `/api/student/profile` возвращает experiencePoints

---

## 📊 Структура базы данных

### Student
```prisma
model Student {
  id               String   @id @default(cuid())
  experiencePoints Int      @default(0) @map("experience_points")
  userId           String?  @unique
  firstName        String
  lastName         String
  studentCode      String?
  badges           StudentBadge[]
}
```

### Badge
```prisma
model Badge {
  id          String   @id @default(cuid())
  name        Json     // {ru: "...", kg: "...", en: "..."}
  description Json?
  icon        String   @default("star")
  color       String   @default("#334155")
  isActive    Boolean  @default(true)
  awards      StudentBadge[]
}
```

### StudentBadge
```prisma
model StudentBadge {
  id        String   @id @default(cuid())
  studentId String
  badgeId   String
  note      String?
  awardedAt DateTime @default(now())
  
  student   Student  @relation(fields: [studentId], references: [id])
  badge     Badge    @relation(fields: [badgeId], references: [id])
  
  @@unique([studentId, badgeId])
}
```

---

## ✅ Контрольный список

- [x] XP сохраняется в базе данных
- [x] 8 значков созданы
- [x] API для добавления/снятия XP работает
- [x] API для присуждения значков работает
- [x] Регламенты работают
- [x] Записи о поведении работают
- [x] Статистика успеваемости работает
- [x] 0 TypeScript ошибок
- [x] Build успешный
- [x] Все endpoints имеют `export const dynamic = 'force-dynamic'`

---

**Всё готово к работе! 🎉**

Если возникнут вопросы или ошибки - проверьте консоль браузера (F12) и логи сервера.
