/**
 * Создать тестового пользователя для входа в систему
 * Запуск: node --env-file=.env scripts/create-test-user.mjs
 */

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL не установлен')
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const email = 'fatimanuerlanbekova222@gmail.com'
  const password = 'Nurtanbekova2222'
  const name = 'Фатима Нурланбекова'

  console.log('Создание тестового пользователя...')
  console.log('Email:', email)
  console.log('Пароль:', password)

  // Хешируем пароль
  const passwordHash = await bcrypt.hash(password, 10)

  // Создаем или обновляем пользователя
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      isActive: true,
      name,
    },
    create: {
      email,
      passwordHash,
      name,
      locale: 'ru',
      isActive: true,
    },
  })

  console.log('\n✅ Пользователь создан/обновлен:')
  console.log('ID:', user.id)
  console.log('Email:', user.email)
  console.log('Активен:', user.isActive)

  // Проверяем роли
  const roles = await prisma.userRole.findMany({
    where: { userId: user.id },
    include: { role: true },
  })

  if (roles.length === 0) {
    console.log('\n⚠️  У пользователя нет ролей. Добавляем роль student...')
    
    // Создаем или получаем роль student
    const studentRole = await prisma.role.upsert({
      where: { code: 'student' },
      update: {},
      create: {
        code: 'student',
        name: { ru: 'Ученик', kg: 'Окуучу', en: 'Student' },
        isSystem: true,
      },
    })

    // Присваиваем роль
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: studentRole.id,
      },
    })

    console.log('✅ Роль student добавлена')
  } else {
    console.log('\nРоли пользователя:')
    roles.forEach((ur) => {
      console.log(`- ${ur.role.code}:`, ur.role.name)
    })
  }

  console.log('\n🎉 Готово! Теперь можно войти с этими учетными данными.')
  console.log('\nУчетные данные для входа:')
  console.log('Email:', email)
  console.log('Пароль:', password)
}

main()
  .catch((error) => {
    console.error('❌ Ошибка:', error)
    process.exit(1)
  })
  .finally(() => {
    prisma.$disconnect()
  })
