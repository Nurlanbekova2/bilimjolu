const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function removeStudentRoles() {
  try {
    console.log('🔍 Удаление ролей Student у пользователей Fatima...\n')

    // Email которые нужно очистить
    const emails = [
      'fatima34nurlanbekova@gmail.com',
      'fatimanurlanbekova222@gmail.com',
      'fatimanurlanbekova22@gmail.com',
      'fatimanurlanbekova2@gmail.com',
      'fatimanurlanbekova352@gmail.com',
      'f41927408@gmail.com',
    ]

    // Получаем ID роли Student
    const studentRole = await prisma.role.findUnique({
      where: { code: 'student' }
    })

    if (!studentRole) {
      console.log('❌ Роль Student не найдена')
      return
    }

    console.log(`📋 Роль Student ID: ${studentRole.id}`)
    console.log(`📧 Проверяем ${emails.length} email адресов...\n`)

    for (const email of emails) {
      // Находим пользователя
      const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, email: true }
      })

      if (!user) {
        console.log(`⚠️  ${email} - пользователь не найден`)
        continue
      }

      // Проверяем есть ли роль Student
      const userRoles = await prisma.userRole.findMany({
        where: { 
          userId: user.id,
          roleId: studentRole.id
        }
      })

      if (userRoles.length === 0) {
        console.log(`✅ ${email} - роли Student нет`)
        continue
      }

      // Удаляем роль Student
      const deleted = await prisma.userRole.deleteMany({
        where: {
          userId: user.id,
          roleId: studentRole.id
        }
      })

      console.log(`🗑️  ${email} - удалено ${deleted.count} роли Student`)

      // Проверяем остались ли еще роли
      const remainingRoles = await prisma.userRole.findMany({
        where: { userId: user.id },
        include: { role: true }
      })

      if (remainingRoles.length > 0) {
        console.log(`   📌 Остались роли: ${remainingRoles.map(r => r.role.code).join(', ')}`)
      } else {
        console.log(`   ⚠️  У пользователя больше нет ролей`)
      }
    }

    console.log('\n✅ Готово! Теперь можете заново выбрать роль "Учитель"')
    console.log('\nСледующие шаги:')
    console.log('1. Откройте: https://bilimjolu-sable.vercel.app/auth/register')
    console.log('2. Выберите роль "Учитель"')
    console.log('3. Войдите через Google')
    console.log('4. Вы попадете в кабинет учителя!')

  } catch (error) {
    console.error('❌ Ошибка:', error)
  } finally {
    await prisma.$disconnect()
  }
}

removeStudentRoles()
