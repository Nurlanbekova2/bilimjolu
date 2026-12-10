/**
 * Финальная проверка системы
 * Проверяет все основные компоненты
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🔍 Финальная проверка системы Bilimjolu\n')
  console.log('='.repeat(60))

  const checks = []

  // 1. Проверка базы данных
  console.log('\n1️⃣ Проверка подключения к базе данных...')
  try {
    await prisma.$connect()
    console.log('   ✅ База данных подключена')
    checks.push({ name: 'Database', status: 'OK' })
  } catch (error) {
    console.log('   ❌ Ошибка подключения к базе данных:', error.message)
    checks.push({ name: 'Database', status: 'FAIL' })
  }

  // 2. Проверка пользователей
  console.log('\n2️⃣ Проверка пользователей...')
  try {
    const userCount = await prisma.user.count()
    console.log(`   ✅ Пользователей в системе: ${userCount}`)
    checks.push({ name: 'Users', status: 'OK', count: userCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке пользователей:', error.message)
    checks.push({ name: 'Users', status: 'FAIL' })
  }

  // 3. Проверка учеников
  console.log('\n3️⃣ Проверка учеников...')
  try {
    const studentCount = await prisma.student.count()
    const studentsWithUsers = await prisma.student.count({
      where: { userId: { not: null } }
    })
    console.log(`   ✅ Всего учеников: ${studentCount}`)
    console.log(`   ✅ Учеников с аккаунтами: ${studentsWithUsers}`)
    checks.push({ name: 'Students', status: 'OK', count: studentCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке учеников:', error.message)
    checks.push({ name: 'Students', status: 'FAIL' })
  }

  // 4. Проверка ролей
  console.log('\n4️⃣ Проверка ролей...')
  try {
    const roles = await prisma.role.findMany({
      include: {
        _count: {
          select: { userRoles: true }
        }
      }
    })
    console.log(`   ✅ Всего ролей: ${roles.length}`)
    roles.forEach(role => {
      console.log(`      - ${role.code}: ${role._count.userRoles} пользователей`)
    })
    checks.push({ name: 'Roles', status: 'OK', count: roles.length })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке ролей:', error.message)
    checks.push({ name: 'Roles', status: 'FAIL' })
  }

  // 5. Проверка учителей
  console.log('\n5️⃣ Проверка учителей...')
  try {
    const teacherRole = await prisma.role.findUnique({
      where: { code: 'teacher' },
      include: {
        userRoles: {
          include: {
            user: true
          }
        }
      }
    })
    
    const teacherCount = teacherRole?.userRoles.length || 0
    console.log(`   ✅ Учителей в системе: ${teacherCount}`)
    
    if (teacherCount > 0) {
      teacherRole?.userRoles.forEach(ur => {
        console.log(`      - ${ur.user.name || ur.user.email}`)
      })
    }
    
    checks.push({ name: 'Teachers', status: 'OK', count: teacherCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке учителей:', error.message)
    checks.push({ name: 'Teachers', status: 'FAIL' })
  }

  // 6. Проверка оценок
  console.log('\n6️⃣ Проверка оценок...')
  try {
    const gradeCount = await prisma.grade.count()
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayGrades = await prisma.grade.count({
      where: {
        gradedAt: { gte: todayStart }
      }
    })
    console.log(`   ✅ Всего оценок: ${gradeCount}`)
    console.log(`   ✅ Оценок сегодня: ${todayGrades}`)
    checks.push({ name: 'Grades', status: 'OK', count: gradeCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке оценок:', error.message)
    checks.push({ name: 'Grades', status: 'FAIL' })
  }

  // 7. Проверка домашних заданий
  console.log('\n7️⃣ Проверка домашних заданий...')
  try {
    const assignmentCount = await prisma.assignment.count()
    const submissionCount = await prisma.submission.count()
    const pendingSubmissions = await prisma.submission.count({
      where: { status: 'submitted' }
    })
    console.log(`   ✅ Всего заданий: ${assignmentCount}`)
    console.log(`   ✅ Всего сдач: ${submissionCount}`)
    console.log(`   ✅ Непроверенных: ${pendingSubmissions}`)
    checks.push({ name: 'Assignments', status: 'OK', count: assignmentCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке заданий:', error.message)
    checks.push({ name: 'Assignments', status: 'FAIL' })
  }

  // 8. Проверка достижений
  console.log('\n8️⃣ Проверка достижений...')
  try {
    const badgeCount = await prisma.badge.count()
    const awardedCount = await prisma.studentBadge.count()
    console.log(`   ✅ Всего значков: ${badgeCount}`)
    console.log(`   ✅ Выдано значков: ${awardedCount}`)
    checks.push({ name: 'Achievements', status: 'OK', count: badgeCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке достижений:', error.message)
    checks.push({ name: 'Achievements', status: 'FAIL' })
  }

  // 9. Проверка посещаемости
  console.log('\n9️⃣ Проверка посещаемости...')
  try {
    const attendanceCount = await prisma.attendance.count()
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayAttendance = await prisma.attendance.count({
      where: {
        createdAt: { gte: todayStart }
      }
    })
    console.log(`   ✅ Всего записей: ${attendanceCount}`)
    console.log(`   ✅ Записей сегодня: ${todayAttendance}`)
    checks.push({ name: 'Attendance', status: 'OK', count: attendanceCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке посещаемости:', error.message)
    checks.push({ name: 'Attendance', status: 'FAIL' })
  }

  // 10. Проверка уроков
  console.log('\n🔟 Проверка уроков...')
  try {
    const lessonCount = await prisma.lesson.count()
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)
    const todayLessons = await prisma.lesson.count({
      where: {
        lessonDate: {
          gte: todayStart,
          lte: todayEnd
        }
      }
    })
    console.log(`   ✅ Всего уроков: ${lessonCount}`)
    console.log(`   ✅ Уроков сегодня: ${todayLessons}`)
    checks.push({ name: 'Lessons', status: 'OK', count: lessonCount })
  } catch (error) {
    console.log('   ❌ Ошибка при проверке уроков:', error.message)
    checks.push({ name: 'Lessons', status: 'FAIL' })
  }

  // Итоговая таблица
  console.log('\n' + '='.repeat(60))
  console.log('📊 ИТОГОВЫЙ ОТЧЕТ')
  console.log('='.repeat(60))
  
  const passed = checks.filter(c => c.status === 'OK').length
  const failed = checks.filter(c => c.status === 'FAIL').length
  
  checks.forEach(check => {
    const icon = check.status === 'OK' ? '✅' : '❌'
    const count = check.count !== undefined ? ` (${check.count})` : ''
    console.log(`${icon} ${check.name}${count}`)
  })
  
  console.log('\n' + '='.repeat(60))
  console.log(`Пройдено: ${passed}/${checks.length}`)
  console.log(`Провалено: ${failed}/${checks.length}`)
  
  if (failed === 0) {
    console.log('\n🎉 ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО!')
    console.log('Система готова к работе.')
  } else {
    console.log('\n⚠️ НЕКОТОРЫЕ ПРОВЕРКИ НЕ ПРОЙДЕНЫ')
    console.log('Пожалуйста, проверьте ошибки выше.')
  }
  
  console.log('='.repeat(60) + '\n')
}

main()
  .catch((e) => {
    console.error('❌ Критическая ошибка:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
