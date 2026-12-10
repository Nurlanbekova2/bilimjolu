/**
 * Автоматическая привязка студента к пользователю
 * Если пользователь - студент без привязки, привязывает к первому свободному студенту
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🔗 Автоматическая привязка студентов к пользователям\n')

  // Получаем роль student
  const studentRole = await prisma.role.findUnique({
    where: { code: 'student' }
  })

  if (!studentRole) {
    console.log('❌ Роль student не найдена')
    return
  }

  // Получаем всех пользователей с ролью student
  const studentUsers = await prisma.userRole.findMany({
    where: { roleId: studentRole.id },
    include: {
      user: {
        include: {
          student: true
        }
      }
    }
  })

  console.log(`📚 Найдено пользователей со студенческой ролью: ${studentUsers.length}`)

  // Получаем свободных студентов (без userId)
  const freeStudents = await prisma.student.findMany({
    where: { userId: null },
    include: {
      classEnrollments: {
        where: { status: 'active' },
        include: {
          class: true
        }
      }
    }
  })

  console.log(`👥 Найдено студентов без привязки: ${freeStudents.length}\n`)

  if (freeStudents.length === 0) {
    console.log('⚠️ Нет свободных студентов для привязки')
    console.log('Создайте студента через админ-панель или базу данных')
    return
  }

  let linkedCount = 0

  for (const userRole of studentUsers) {
    const user = userRole.user

    // Если у пользователя уже есть привязка к студенту - пропускаем
    if (user.student) {
      console.log(`✅ ${user.email || user.name} - уже привязан к студенту`)
      continue
    }

    // Если есть свободные студенты - привязываем первого
    if (freeStudents.length > 0) {
      const student = freeStudents.shift() // Берем первого свободного

      await prisma.student.update({
        where: { id: student.id },
        data: { userId: user.id }
      })

      const className = student.classEnrollments[0]?.class?.name || 'Без класса'

      console.log(`✅ ${user.email || user.name} → ${student.firstName} ${student.lastName} (${student.studentCode}, ${className})`)
      linkedCount++
    } else {
      console.log(`⚠️ ${user.email || user.name} - нет свободных студентов`)
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log(`✅ Привязано: ${linkedCount} студентов`)
  console.log(`⚠️ Осталось свободных студентов: ${freeStudents.length}`)
  console.log('='.repeat(60))

  if (linkedCount > 0) {
    console.log('\n💡 Теперь пользователи могут войти и увидеть свои данные!')
    console.log('   Перезайдите на https://bilimjolu-sable.vercel.app/ru')
  }
}

main()
  .catch((e) => {
    console.error('❌ Ошибка:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
