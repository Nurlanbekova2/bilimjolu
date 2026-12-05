/**
 * Проверка переменных окружения
 * Запуск: node --env-file=.env scripts/check-env.mjs
 */

const requiredEnvVars = [
  { name: 'DATABASE_URL', minLength: 10, description: 'Строка подключения к PostgreSQL' },
  { name: 'AUTH_SECRET', minLength: 32, description: 'Секрет для NextAuth (минимум 32 символа)' },
  { name: 'NEXTAUTH_URL', minLength: 10, description: 'URL приложения' },
]

const optionalEnvVars = [
  { name: 'GOOGLE_CLIENT_ID', description: 'Google OAuth Client ID (для входа через Google)' },
  { name: 'GOOGLE_CLIENT_SECRET', description: 'Google OAuth Client Secret' },
  { name: 'JWT_SECRET', description: 'JWT секрет для админ-панели' },
  { name: 'GEMINI_API_KEY', description: 'Google Gemini API ключ (для AI ассистента)' },
  { name: 'R2_ENDPOINT', description: 'Cloudflare R2 endpoint (для загрузки файлов)' },
]

console.log('🔍 Проверка переменных окружения...\n')

let hasErrors = false
let hasWarnings = false

// Проверка обязательных переменных
console.log('📋 Обязательные переменные:')
requiredEnvVars.forEach(({ name, minLength, description }) => {
  const value = process.env[name]
  
  if (!value) {
    console.log(`❌ ${name} - НЕ УСТАНОВЛЕНА`)
    console.log(`   ${description}`)
    hasErrors = true
  } else if (minLength && value.length < minLength) {
    console.log(`⚠️  ${name} - Слишком короткая (${value.length} символов, нужно минимум ${minLength})`)
    console.log(`   ${description}`)
    hasErrors = true
  } else {
    console.log(`✅ ${name} - OK (${value.length} символов)`)
  }
})

console.log('\n📋 Опциональные переменные:')
optionalEnvVars.forEach(({ name, description }) => {
  const value = process.env[name]
  
  if (!value) {
    console.log(`⚠️  ${name} - не установлена`)
    console.log(`   ${description}`)
    hasWarnings = true
  } else {
    console.log(`✅ ${name} - установлена`)
  }
})

// Итоги
console.log('\n' + '='.repeat(60))

if (hasErrors) {
  console.log('❌ ОШИБКИ НАЙДЕНЫ!')
  console.log('Приложение НЕ БУДЕТ работать корректно.')
  console.log('\nИсправьте ошибки в файле .env:')
  console.log('1. Скопируйте .env.example в .env (если еще не сделано)')
  console.log('2. Сгенерируйте AUTH_SECRET: openssl rand -base64 32')
  console.log('3. Настройте DATABASE_URL')
  console.log('4. Перезапустите сервер')
  console.log('\nПодробная инструкция: ENV_SETUP_GUIDE.md')
  process.exit(1)
}

if (hasWarnings) {
  console.log('⚠️  ПРЕДУПРЕЖДЕНИЯ')
  console.log('Некоторые функции могут не работать:')
  console.log('- Без GOOGLE_CLIENT_ID/SECRET: вход через Google не будет работать')
  console.log('- Без GEMINI_API_KEY: AI ассистент не будет работать')
  console.log('- Без R2_*: загрузка файлов не будет работать')
  console.log('\nПриложение будет работать с базовым функционалом.')
  console.log('Для настройки опциональных функций см. ENV_SETUP_GUIDE.md')
}

if (!hasErrors && !hasWarnings) {
  console.log('✅ ВСЕ ПЕРЕМЕННЫЕ НАСТРОЕНЫ!')
  console.log('Приложение готово к запуску.')
}

console.log('='.repeat(60))

// Дополнительная проверка: можем ли подключиться к базе данных
if (process.env.DATABASE_URL) {
  console.log('\n🔌 Проверка подключения к базе данных...')
  try {
    const { PrismaClient } = await import('@prisma/client')
    const { PrismaPg } = await import('@prisma/adapter-pg')
    
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
    const prisma = new PrismaClient({ adapter })
    
    await prisma.$connect()
    console.log('✅ Подключение к базе данных успешно!')
    
    await prisma.$disconnect()
  } catch (error) {
    console.log('❌ Ошибка подключения к базе данных:')
    console.log(error.message)
    console.log('\nПроверьте:')
    console.log('1. PostgreSQL запущен')
    console.log('2. DATABASE_URL правильный')
    console.log('3. База данных создана')
    console.log('4. Миграции применены: npx prisma migrate deploy')
    process.exit(1)
  }
}
