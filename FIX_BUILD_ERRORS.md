# Инструкция по исправлению ошибок сборки

## Проблема:
Next.js 16 изменил формат params в route handlers - теперь это Promise
Также в схеме Prisma отсутствуют некоторые поля (xp, level, phone, dateOfBirth в Student)

## Решение:

### 1. Удалить файлы которые не используются и вызывают ошибки:

```bash
rm app/api/admin/init-test-data/route.ts
rm app/api/admin/check-db/route.ts
rm scripts/test-admin-features.ts
rm app/admin/test-student-profile/page.tsx
rm app/api/test-auth/route.ts
```

### 2. Исправить params в существующих route handlers:

Заменить все:
```typescript
{ params }: { params: { id: string } }
```

На:
```typescript
context: { params: Promise<{ id: string }> }
```

И добавить в начале функции:
```typescript
const { id } = await context.params
```

### 3. Убрать использование несуществующих полей:

В файле `app/api/admin/students/[id]/route.ts`:
- Убрать `dateOfBirth`, `phone`, `xp`, `level`
- Использовать только существующие поля из схемы

В файле `app/api/admin/students/[id]/xp/route.ts`:
- Использовать поле `notes` для хранения XP вместо отдельного поля

### 4. Исправить Invoice API:
- Убрать поля `amount`, `description`, `paidAt` если их нет в схеме
- Или добавить их в миграцию Prisma

### 5. Исправить страницу студента:
В `app/admin/students/[id]/page.tsx`:
- Убрать проверку `badge.isActive`
- Использовать только существующие поля

## Быстрое решение:
Удалить проблемные файлы которые я создал для диагностики - они не критичны для работы
