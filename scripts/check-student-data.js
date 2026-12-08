// Проверка данных ученика для страниц cabinet
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function checkStudentData() {
  console.log('🔍 Проверка данных ученика...\n')

  try {
    // 1. Проверяем студентов
    const students = await prisma.student.findMany({
      include: {
        user: { select: { id: true, email: true } },
        classEnrollments: {
          where: { status: 'active' },
          include: { class: { select: { name: true } } }
        },
        grades: { take: 1 },
        badges: { take: 1 }
      }
    })

    console.log('👥 Студенты:', students.length)
    console.log('=' .repeat(80))
    
    students.forEach((s, i) => {
      const name = `${s.lastName} ${s.firstName}`
      const email = s.user?.email || 'НЕТ EMAIL'
      const userId = s.user?.id || 'НЕ СВЯЗАН'
      const classInfo = s.classEnrollments[0]?.class?.name || 'НЕ В КЛАССЕ'
      const gradesCount = s.grades.length
      const badgesCount = s.badges.length

      console.log(`\n${i + 1}. ${name} (${s.studentCode || 'нет кода'})`)
      console.log(`   Email: ${email}`)
      console.log(`   User ID: ${userId.slice(0, 8)}...`)
      console.log(`   Класс: ${classInfo}`)
      console.log(`   Оценки: ${gradesCount > 0 ? '✅ Есть' : '❌ Нет'}`)
      console.log(`   Значки: ${badgesCount > 0 ? '✅ Есть' : '❌ Нет'}`)

      // Проверяем доступность страниц
      const canLogin = s.user?.id ? '✅' : '❌'
      const canSeeGrades = s.user?.id && s.classEnrollments.length > 0 ? '✅' : '❌'
      const hasData = gradesCount > 0 || badgesCount > 0 ? '✅' : '⚠️'

      console.log(`\n   Доступ к страницам:`)
      console.log(`   ${canLogin} Может войти (есть User.id)`)
      console.log(`   ${canSeeGrades} Может видеть успеваемость (в классе)`)
      console.log(`   ${hasData} Есть данные для отображения`)
    })

    console.log('\n' + '='.repeat(80))

    // 2. Проверяем оценки
    const gradesCount = await prisma.grade.count()
    console.log(`\n📊 Оценок в базе: ${gradesCount}`)

    if (gradesCount > 0) {
      const recentGrades = await prisma.grade.findMany({
        take: 3,
        orderBy: { gradedAt: 'desc' },
        include: {
          student: { select: { firstName: true, lastName: true } },
          classSubject: { include: { subject: { select: { name: true } } } }
        }
      })

      console.log('\n   Последние 3 оценки:')
      recentGrades.forEach(g => {
        const studentName = `${g.student.lastName} ${g.student.firstName}`
        const subjectName = typeof g.classSubject.subject.name === 'object' 
          ? g.classSubject.subject.name.ru 
          : g.classSubject.subject.name
        console.log(`   - ${studentName}: ${g.valueDisplay} по ${subjectName}`)
      })
    }

    // 3. Проверяем расписание
    const lessonsCount = await prisma.lesson.count()
    console.log(`\n📅 Уроков в расписании: ${lessonsCount}`)

    // 4. Проверяем значки
    const badgesCount = await prisma.badge.count()
    const awardedBadgesCount = await prisma.studentBadge.count()
    console.log(`\n🏆 Значков создано: ${badgesCount}`)
    console.log(`   Присуждено ученикам: ${awardedBadgesCount}`)

    if (awardedBadgesCount > 0) {
      const awarded = await prisma.studentBadge.findMany({
        include: {
          student: { select: { firstName: true, lastName: true } },
          badge: { select: { name: true } }
        }
      })

      console.log('\n   Присужденные значки:')
      awarded.forEach(a => {
        const studentName = `${a.student.lastName} ${a.student.firstName}`
        const badgeName = typeof a.badge.name === 'object' 
          ? a.badge.name.ru 
          : a.badge.name
        console.log(`   - ${studentName}: ${badgeName}`)
      })
    }

    // 5. Итоговая диагностика
    console.log('\n' + '='.repeat(80))
    console.log('📋 ДИАГНОСТИКА')
    console.log('='.repeat(80))

    const studentsWithUser = students.filter(s => s.user?.id).length
    const studentsInClass = students.filter(s => s.classEnrollments.length > 0).length
    const studentsWithGrades = students.filter(s => s.grades.length > 0).length

    console.log(`\n✅ Студентов может войти: ${studentsWithUser}/${students.length}`)
    console.log(`✅ Студентов в классах: ${studentsInClass}/${students.length}`)
    console.log(`✅ Студентов с оценками: ${studentsWithGrades}/${students.length}`)

    if (studentsWithUser === 0) {
      console.log('\n⚠️  ПРОБЛЕМА: Ни один студент не связан с User!')
      console.log('   Решение: Студент должен войти через Google OAuth')
      console.log('   URL: http://localhost:3000/auth/login')
    }

    if (studentsInClass === 0) {
      console.log('\n⚠️  ПРОБЛЕМА: Ни один студент не в классе!')
      console.log('   Решение: Назначить студентов в классы через /admin/students')
    }

    if (gradesCount === 0) {
      console.log('\n⚠️  ПРОБЛЕМА: Нет оценок в базе!')
      console.log('   Решение: Добавить оценки через /admin/grades')
    }

    if (awardedBadgesCount === 0 && badgesCount > 0) {
      console.log('\n⚠️  ПРОБЛЕМА: Значки созданы, но никому не присуждены!')
      console.log('   Решение: Присудить значки через /admin/student-management')
    }

    if (studentsWithUser > 0 && studentsInClass > 0 && gradesCount > 0) {
      console.log('\n✅ ВСЁ ГОТОВО! Страницы должны работать!')
      console.log('\n   Проверьте:')
      console.log('   - http://localhost:3000/ru/progress')
      console.log('   - http://localhost:3000/ru/schedule')
      console.log('   - http://localhost:3000/ru/achievements')
    }

    console.log('\n')

  } catch (error) {
    console.error('❌ Ошибка:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkStudentData()
