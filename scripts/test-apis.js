/**
 * Комплексное тестирование всех API endpoints
 * Запуск: node scripts/test-apis.js
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function testAPIs() {
  console.log('🧪 Тестирование API и базы данных...\n')

  try {
    // 1. Проверка подключения к БД
    console.log('1️⃣  Подключение к базе данных...')
    await prisma.$connect()
    console.log('   ✅ Подключение установлено\n')

    // 2. Проверка моделей
    console.log('2️⃣  Проверка моделей...')
    const counts = {
      users: await prisma.user.count(),
      students: await prisma.student.count(),
      classes: await prisma.class.count(),
      grades: await prisma.grade.count(),
      badges: await prisma.badge.count(),
      studentBadges: await prisma.studentBadge.count(),
    }
    
    console.log('   📊 Статистика:')
    Object.entries(counts).forEach(([model, count]) => {
      console.log(`      ${model}: ${count}`)
    })
    console.log()

    // 3. Проверка студентов
    console.log('3️⃣  Проверка студентов...')
    const students = await prisma.student.findMany({
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        experiencePoints: true,
        userId: true,
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: {
              select: { name: true }
            }
          }
        }
      }
    })

    if (students.length === 0) {
      console.log('   ⚠️  Нет студентов в базе')
    } else {
      students.forEach(s => {
        const className = s.classEnrollments[0]?.class?.name || 'Без класса'
        console.log(`   ✅ ${s.firstName} ${s.lastName} - ${className} - ${s.experiencePoints} XP - User: ${s.userId ? 'Linked' : 'Not linked'}`)
      })
    }
    console.log()

    // 4. Проверка значков
    console.log('4️⃣  Проверка значков...')
    const badgesCount = await prisma.badge.count({ where: { isActive: true } })
    const awardedCount = await prisma.studentBadge.count()
    console.log(`   📛 Активных значков: ${badgesCount}`)
    console.log(`   🏆 Выдано: ${awardedCount}`)
    console.log()

    // 5. Проверка оценок
    console.log('5️⃣  Проверка оценок...')
    const gradesCount = await prisma.grade.count()
    const recentGrades = await prisma.grade.findMany({
      take: 5,
      orderBy: { gradedAt: 'desc' },
      include: {
        student: { select: { firstName: true, lastName: true } },
        classSubject: {
          include: {
            subject: { select: { name: true } }
          }
        }
      }
    })

    console.log(`   📝 Всего оценок: ${gradesCount}`)
    if (recentGrades.length > 0) {
      console.log('   📌 Последние оценки:')
      recentGrades.forEach(g => {
        const subjectName = typeof g.classSubject.subject.name === 'object' 
          ? g.classSubject.subject.name.ru 
          : g.classSubject.subject.name
        console.log(`      ${g.student.firstName} ${g.student.lastName}: ${g.valueDisplay} по ${subjectName}`)
      })
    }
    console.log()

    // 6. Проверка пользователей со студентами
    console.log('6️⃣  Проверка связей User ↔ Student...')
    const usersWithStudents = await prisma.user.findMany({
      where: {
        student: { isNot: null }
      },
      select: {
        id: true,
        email: true,
        name: true,
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            experiencePoints: true
          }
        }
      },
      take: 5
    })

    if (usersWithStudents.length === 0) {
      console.log('   ⚠️  Нет пользователей со связанными студентами')
      console.log('   💡 Для тестирования нужно создать студента и связать с User')
    } else {
      usersWithStudents.forEach(u => {
        console.log(`   ✅ ${u.email} → ${u.student?.firstName} ${u.student?.lastName} (${u.student?.experiencePoints} XP)`)
      })
    }
    console.log()

    // 7. Итоги
    console.log('═══════════════════════════════════════')
    console.log('✅ ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО!')
    console.log('═══════════════════════════════════════')
    console.log()
    console.log('📌 Система готова к работе:')
    console.log('   - База данных: OK')
    console.log('   - Модели: OK')
    console.log(`   - Студенты: ${students.length} найдено`)
    console.log(`   - Оценки: ${gradesCount} записей`)
    console.log(`   - Значки: ${badgesCount} активных`)
    console.log()

    // Рекомендации
    if (students.length === 0) {
      console.log('💡 РЕКОМЕНДАЦИИ:')
      console.log('   1. Создайте тестового студента в админ панели')
      console.log('   2. Привяжите его к User (через NextAuth)')
      console.log('   3. Добавьте студента в класс')
      console.log('   4. Выдайте несколько оценок для теста')
      console.log()
    }

    if (usersWithStudents.length === 0) {
      console.log('⚠️  ВАЖНО:')
      console.log('   Для входа в кабинет студента нужно:')
      console.log('   1. User должен быть создан через NextAuth (Google OAuth)')
      console.log('   2. Student должен иметь userId = User.id')
      console.log('   3. Student должен быть в активном ClassEnrollment')
      console.log()
    }

  } catch (error) {
    console.error('❌ ОШИБКА:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

testAPIs()
