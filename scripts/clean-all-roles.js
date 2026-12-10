const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// Правила: какие роли оставить для каких email
const ROLE_CONFIG = {
  'fatimanurlanbekova222@gmail.com': ['teacher'], // только учитель
  'fatima34nurlanbekova@gmail.com': ['teacher'], // только учитель
  'fatimanurlanbekova22@gmail.com': ['guest'], // только гость
  'f41927408@gmail.com': ['guest', 'teacher'], // гость и учитель
  'fatimanurlanbekova2@gmail.com': ['teacher'], // только учитель
  'fatimanurlanbekova352@gmail.com': ['parent', 'teacher'], // родитель и учитель
  'fatishnurlanbekova20@gmail.com': ['teacher'], // только учитель (убрать guest и student)
  'fatiush1122@gmail.com': ['guest'], // только гость (убрать student)
  'fatimanuerlanbekova222@gmail.com': [], // удалить student роль
  'raziasuiunovaas@gmail.com': ['student'], // оставить student
  'raziasuiunovas@gmail.com': ['student'], // оставить student
  'razisuiunovaa@gmail.com': ['student'], // оставить student
}

async function cleanRoles() {
  try {
    console.log('\n=== ОЧИСТКА РОЛЕЙ ===\n')

    // Получаем все роли системы
    const roles = await prisma.role.findMany()
    const roleMap = {}
    roles.forEach(r => roleMap[r.code] = r.id)

    for (const [email, desiredRoles] of Object.entries(ROLE_CONFIG)) {
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          userRoles: {
            include: { role: true }
          }
        }
      })

      if (!user) {
        console.log(`⚠️  ${email} - пользователь не найден`)
        continue
      }

      const currentRoles = user.userRoles.map(ur => ur.role.code)
      console.log(`📧 ${email}`)
      console.log(`   Текущие: ${currentRoles.join(', ') || 'нет'}`)
      console.log(`   Нужные:  ${desiredRoles.join(', ') || 'нет'}`)

      // Удаляем роли, которых не должно быть
      for (const userRole of user.userRoles) {
        if (!desiredRoles.includes(userRole.role.code)) {
          await prisma.userRole.delete({
            where: { id: userRole.id }
          })
          console.log(`   ❌ Удалена роль: ${userRole.role.code}`)
        }
      }

      // Добавляем роли, которых нет
      for (const roleName of desiredRoles) {
        const hasRole = user.userRoles.some(ur => ur.role.code === roleName)
        if (!hasRole) {
          await prisma.userRole.create({
            data: {
              userId: user.id,
              roleId: roleMap[roleName]
            }
          })
          console.log(`   ✅ Добавлена роль: ${roleName}`)
        }
      }

      console.log()
    }

    console.log('✅ Очистка завершена!\n')

    // Показываем финальное состояние
    console.log('=== ФИНАЛЬНОЕ СОСТОЯНИЕ ===\n')
    const finalUsers = await prisma.user.findMany({
      where: {
        email: {
          in: Object.keys(ROLE_CONFIG)
        }
      },
      include: {
        userRoles: {
          include: { role: true }
        }
      },
      orderBy: { email: 'asc' }
    })

    finalUsers.forEach(user => {
      const roles = user.userRoles.map(ur => ur.role.code).join(', ') || 'НЕТ РОЛЕЙ'
      console.log(`${user.email}: ${roles}`)
    })

  } finally {
    await prisma.$disconnect()
  }
}

cleanRoles()
