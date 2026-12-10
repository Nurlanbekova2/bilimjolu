# Скрипт для исправления связей студентов на production (Windows)
# Использование: .\scripts\fix-production-students.ps1

Write-Host "🔧 Исправление связей студентов на production..." -ForegroundColor Cyan
Write-Host ""

# Проверяем наличие DATABASE_URL
if (-not $env:DATABASE_URL) {
  Write-Host "❌ Ошибка: DATABASE_URL не установлен" -ForegroundColor Red
  Write-Host ""
  Write-Host "Установите DATABASE_URL из Vercel:" -ForegroundColor Yellow
  Write-Host "1. Откройте: https://vercel.com/nurlanbekova2s-projects/bilimjolu/settings/environment-variables"
  Write-Host "2. Скопируйте значение DATABASE_URL"
  Write-Host "3. Запустите в PowerShell:"
  Write-Host '   $env:DATABASE_URL="postgres://..."' -ForegroundColor Green
  Write-Host '   .\scripts\fix-production-students.ps1' -ForegroundColor Green
  exit 1
}

Write-Host "✅ DATABASE_URL найден" -ForegroundColor Green
Write-Host ""

# Запускаем скрипт привязки
Write-Host "🔗 Привязываем студентов к пользователям..." -ForegroundColor Cyan
node scripts/auto-link-student.js

Write-Host ""
Write-Host "✅ Готово!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Следующие шаги:" -ForegroundColor Yellow
Write-Host "1. Перезайдите на https://bilimjolu-sable.vercel.app/ru"
Write-Host "2. Страница студента должна показать данные"
