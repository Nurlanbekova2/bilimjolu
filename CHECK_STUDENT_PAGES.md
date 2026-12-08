# Проверка страниц ученика

## Статус страниц

### ✅ Существуют
- `/[lang]/(cabinet)/progress` - Успеваемость
- `/[lang]/(cabinet)/schedule` - Расписание  
- `/[lang]/(cabinet)/achievements` - Достижения

### ✅ API endpoints работают
- `/api/student/grades` - Оценки
- `/api/student/schedule` - Расписание
- `/api/student/achievements` - Достижения

---

## Почему могут "не работать"

### 1. Ученик не авторизован
**Проблема:** Нет session или userId
**Решение:** Войти через Google OAuth на `/auth/login`

### 2. Ученик не связан с User
**Проблема:** `Student.userId` = null
**Решение:** 
```sql
-- Связать student с user
UPDATE students 
SET user_id = 'user-uuid-here' 
WHERE id = 'student-uuid-here';
```

### 3. Ученик не в классе
**Проблема:** Нет активной записи в `ClassEnrollment`
**Решение:** Назначить ученика в класс через `/admin/students`

### 4. Нет данных
**Проблема:** 
- Нет оценок → Успеваемость пустая
- Нет расписания → Расписание пустое
- Нет присужденных значков → Достижения пустые

**Решение:** Добавить данные через админ панель:
- Оценки: `/admin/grades`
- Расписание: `/admin/schedule`
- Значки: `/admin/student-management` → Достижения

---

## Как проверить

### 1. Запустить dev сервер
```bash
npm run dev
```

### 2. Открыть страницы
- http://localhost:3000/ru/progress
- http://localhost:3000/ru/schedule
- http://localhost:3000/ru/achievements

### 3. Проверить консоль браузера (F12)
Смотреть на ошибки и логи API запросов

### 4. Проверить логи сервера
В терминале будут видны логи:
```
[student/grades] Session user ID: xxx
[student/grades] Student found: yes
[student/grades] Grades found: 0
```

---

## Типичные сообщения

### "Профиль ученика не найден"
```json
{
  "success": false,
  "message": "Профиль ученика не найден",
  "reason": "not-student"
}
```
**Причина:** У пользователя нет записи в таблице `students` или `Student.userId` не совпадает

### "Вы еще не зачислены в класс"
```json
{
  "success": true,
  "reason": "no-class"
}
```
**Причина:** Ученик не назначен в класс

### "Данных пока нет"
```json
{
  "success": true,
  "subjects": [],
  "grades": []
}
```
**Причина:** Нет данных в базе (оценки/расписание не добавлены)

---

## Быстрое решение

### Если ученик fatimanurlanbekova222@gmail.com

1. **Проверить связь с User:**
```sql
SELECT s.id, s.first_name, s.last_name, s.user_id, u.email
FROM students s
LEFT JOIN users u ON s.user_id = u.id
WHERE s.student_code = 'STU001';
```

2. **Проверить класс:**
```sql
SELECT ce.*, c.name as class_name
FROM class_enrollments ce
JOIN classes c ON ce.class_id = c.id
WHERE ce.student_id = 'student-id-here' AND ce.status = 'active';
```

3. **Проверить оценки:**
```sql
SELECT COUNT(*) as grades_count
FROM grades
WHERE student_id = 'student-id-here';
```

4. **Проверить значки:**
```sql
SELECT sb.*, b.name
FROM student_badges sb
JOIN badges b ON sb.badge_id = b.id
WHERE sb.student_id = 'student-id-here';
```

---

## Если всё еще не работает

Пришлите скриншот или текст ошибки:
1. Что показывается на странице
2. Что в консоли браузера (F12)
3. Что в логах сервера

Я помогу найти точную причину!
