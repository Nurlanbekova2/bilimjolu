-- ============================================================================
-- PRODUCTION DATABASE MIGRATION
-- Удаление роли родителя из базы данных
-- ============================================================================

-- Шаг 1: Удалить таблицу связей студент-родитель
DROP TABLE IF EXISTS "student_parents" CASCADE;

-- Шаг 2: Удалить таблицу родителей
DROP TABLE IF EXISTS "parents" CASCADE;

-- Шаг 3: Удалить поле payer_parent_id из счетов (если существует)
ALTER TABLE "invoices" DROP COLUMN IF EXISTS "payer_parent_id";

-- ============================================================================
-- СВЯЗАТЬ СТУДЕНТА С USER ДЛЯ ТЕСТИРОВАНИЯ
-- ============================================================================

-- Шаг 4: Найти студента и пользователя
-- Выполните этот запрос сначала, чтобы увидеть IDs:
SELECT 
    u.id as user_id, 
    u.email, 
    s.id as student_id, 
    s.first_name, 
    s.last_name,
    s.student_code
FROM users u
CROSS JOIN students s
WHERE u.email = 'fatimanurlanbekova222@gmail.com'
  AND s.student_code = 'BJ-0001';

-- Шаг 5: Связать студента с пользователем
-- ВНИМАНИЕ: Замените 'USER-ID-HERE' и 'STUDENT-ID-HERE' на реальные UUID из запроса выше!
-- UPDATE students 
-- SET user_id = 'USER-ID-HERE'
-- WHERE id = 'STUDENT-ID-HERE';

-- Альтернативный способ без UUID (если email и код уникальны):
UPDATE students s
SET user_id = (
    SELECT u.id 
    FROM users u 
    WHERE u.email = 'fatimanurlanbekova222@gmail.com'
    LIMIT 1
)
WHERE s.student_code = 'BJ-0001'
  AND s.user_id IS NULL;

-- ============================================================================
-- ПРОВЕРКА
-- ============================================================================

-- Проверить, что студент связан
SELECT 
    s.student_code,
    s.first_name,
    s.last_name,
    s.user_id,
    u.email
FROM students s
LEFT JOIN users u ON s.user_id = u.id
WHERE s.student_code = 'BJ-0001';

-- Проверить, что таблицы родителей удалены
SELECT 
    COUNT(*) FILTER (WHERE tablename = 'parents') as parents_exists,
    COUNT(*) FILTER (WHERE tablename = 'student_parents') as student_parents_exists
FROM pg_tables
WHERE schemaname = 'public';

-- Результат должен быть: parents_exists = 0, student_parents_exists = 0

-- ============================================================================
-- ГОТОВО!
-- ============================================================================
