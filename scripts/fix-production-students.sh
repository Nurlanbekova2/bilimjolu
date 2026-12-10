#!/bin/bash

# Скрипт для исправления связей студентов на production
# Использование: ./scripts/fix-production-students.sh

echo "🔧 Исправление связей студентов на production..."
echo ""

# Проверяем наличие DATABASE_URL
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Ошибка: DATABASE_URL не установлен"
  echo ""
  echo "Установите DATABASE_URL из Vercel:"
  echo "1. Откройте: https://vercel.com/nurlanbekova2s-projects/bilimjolu/settings/environment-variables"
  echo "2. Скопируйте значение DATABASE_URL"
  echo "3. Запустите:"
  echo '   export DATABASE_URL="postgres://..."'
  echo '   ./scripts/fix-production-students.sh'
  exit 1
fi

echo "✅ DATABASE_URL найден"
echo ""

# Запускаем скрипт привязки
echo "🔗 Привязываем студентов к пользователям..."
node scripts/auto-link-student.js

echo ""
echo "✅ Готово!"
echo ""
echo "📝 Следующие шаги:"
echo "1. Перезайдите на https://bilimjolu-sable.vercel.app/ru"
echo "2. Страница студента должна показать данные"
