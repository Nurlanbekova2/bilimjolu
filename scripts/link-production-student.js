// Связать студента на PRODUCTION
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function linkProductionStudent() {
  console.log('🔗 Связывание студента на PRODUCTION...\n')

  try {
    // 1. Найти всех студентов и пользователей
    const students = await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
        userId: true,
        experiencePoints: true,
        classEnrollments: {
          where: { status: 'active' },
          include: { class: { select: { name: true } } }
        }
      }
    })

    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true }
    })

    console.log('👥 Найдено студентов:', students.length)
    console.log('👤 Найдено пользователей:', users.length)
    console.log('')

    students.forEach((s, i) => {
      const linked = s.userId ? '✅' : '❌'
      const className = s.classEnrollments[0]?.class?.name || 'Нет класса'
      console.log(`${i+1}. ${linked} ${s.lastName} ${s.firstName} (${s.studentCode}) - ${className} - XP: ${s.experiencePoints}`)
    })

    console.log('\n📧 Пользователи:')
    users.forEach((u, i) => {
      console.log(`${i+1}. ${u.email} (${u.name || 'Без имени'})`)
    })

    // 2. Найти студента с оценками/значками
    const studentWithData = await prisma.student.findFirst({
      where: {
        OR: [
          { experiencePoints: { gt: 0 } },
          { grades: { some: {} } },
          { badges: { some: {} } }
        ]
      },
      include: {
        grades: { take: 1 },
        badges: { take: 1 }
      }
    })

    if (studentWithData) {
      console.log('\n✅ Найден студент с данными:')
      console.log(`   ${studentWithData.lastName} ${studentWithData.firstName} (${studentWithData.studentCode})`)
      console.log(`   XP: ${studentWithData.experiencePoints}`)
      console.log(`   Оценок: ${studentWithData.grades.length > 0 ? 'Есть' : 'Нет'}`)
      console.log(`   Значков: ${studentWithData.badges.length > 0 ? 'Есть' : 'Нет'}`)
      console.log(`   User ID: ${studentWithData.userId || 'НЕ СВЯЗАН'}`)

      if (!studentWithData.userId && users.length > 0) {
        // Связать с первым пользователем
        const targetUser = users[0]
        console.log(`\n🔗 Связываем с пользователем: ${targetUser.email}`)

        await prisma.student.update({
          where: { id: studentWithData.id },
          data: { userId: targetUser.id }
        })

        console.log('✅ УСПЕШНО СВЯЗАН!')
        console.log(`\n📧 Теперь можно войти с: ${targetUser.email}`)
      } else if (studentWithData.userId) {
        const user = users.find(u => u.id === studentWithData.userId)
        console.log(`\n✅ Уже связан с: ${user?.email || 'неизвестный'}`)
      }
    } else {
      console.log('\n⚠️  Нет студентов с данными (XP/оценки/значки)')
    }

    // 3. Проверить что есть в БД
    const gradesCount = await prisma.grade.count()
    const badgesCount = await prisma.studentBadge.count()
    const scheduleCount = await prisma.lesson.count()

    console.log('\n📊 Статистика БД:')
    console.log(`   Оценок: ${gradesCount}`)
    console.log(`   Присужденных значков: ${badgesCount}`)
    console.log(`   Уроков в расписании: ${scheduleCount}`)

    if (gradesCount === 0 && badgesCount === 0) {
      console.log('\n⚠️  ПРОБЛЕМА: Нет данных в production БД!')
      console.log('   Нужно добавить через админ панель:')
      console.log('   - Оценки: https://bilimjolu-sable.vercel.app/admin/grades')
      console.log('   - Значки: https://bilimjolu-sable.vercel.app/admin/student-management')
    }

  } catch (error) {
    console.error('❌ Ошибка:', error)
  } finally {
    await prisma.$disconnect()
  }
}

linkProductionStudent()
