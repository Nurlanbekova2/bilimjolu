// Тестирование API админа для управления XP и значками
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function testAdminAPIs() {
  console.log('🔍 Проверка API админа...\n')

  try {
    // 1. Проверяем студентов
    const students = await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        experiencePoints: true,
        studentCode: true,
        class: { select: { name: true } }
      },
      take: 5
    })
    console.log('✅ Студенты в базе:', students.length)
    students.forEach(s => {
      console.log(`   - ${s.lastName} ${s.firstName} (${s.studentCode || 'нет кода'})`)
      console.log(`     XP: ${s.experiencePoints}, Класс: ${s.class?.name || 'не назначен'}`)
    })

    // 2. Проверяем значки
    const badges = await prisma.badge.findMany({
      select: {
        id: true,
        name: true,
        icon: true,
        isActive: true,
        _count: { select: { awards: true } }
      }
    })
    console.log('\n✅ Значки в базе:', badges.length)
    badges.forEach(b => {
      const name = typeof b.name === 'object' ? b.name.ru : b.name
      console.log(`   - ${name} (${b.icon}) - Выдано: ${b._count.awards} раз`)
    })

    // 3. Проверяем присужденные значки
    const awardedBadges = await prisma.studentBadge.findMany({
      include: {
        student: { select: { firstName: true, lastName: true } },
        badge: { select: { name: true } }
      }
    })
    console.log('\n✅ Присужденных значков:', awardedBadges.length)
    if (awardedBadges.length > 0) {
      awardedBadges.forEach(ab => {
        const badgeName = typeof ab.badge.name === 'object' ? ab.badge.name.ru : ab.badge.name
        console.log(`   - ${ab.student.lastName} ${ab.student.firstName}: ${badgeName}`)
      })
    } else {
      console.log('   (пока никому не присуждены)')
    }

    // 4. Проверяем записи о поведении
    const behaviorNotes = await prisma.behaviorNote.findMany({
      select: {
        id: true,
        category: true,
        title: true,
        student: { select: { firstName: true, lastName: true } }
      },
      take: 5
    })
    console.log('\n✅ Записей о поведении:', behaviorNotes.length)
    behaviorNotes.forEach(bn => {
      console.log(`   - ${bn.student.lastName} ${bn.student.firstName}: ${bn.category} - ${bn.title}`)
    })

    // 5. Проверяем регламенты
    const regulations = await prisma.regulationRule.findMany({
      select: {
        id: true,
        title: true,
        category: true,
        isActive: true
      },
      take: 5
    })
    console.log('\n✅ Регламентов:', regulations.length)
    regulations.forEach(r => {
      console.log(`   - ${r.title} (${r.category}) - ${r.isActive ? 'Активен' : 'Неактивен'}`)
    })

    console.log('\n' + '='.repeat(60))
    console.log('📊 ИТОГ ПРОВЕРКИ:')
    console.log('='.repeat(60))
    console.log(`✅ Студенты: ${students.length} (XP работает: ${students.filter(s => s.experiencePoints > 0).length})`)
    console.log(`✅ Значки созданы: ${badges.length}`)
    console.log(`✅ Значки присуждены: ${awardedBadges.length}`)
    console.log(`✅ Записи о поведении: ${behaviorNotes.length}`)
    console.log(`✅ Регламенты: ${regulations.length}`)
    console.log('='.repeat(60))

    // Проверяем, есть ли студент для тестирования
    if (students.length > 0) {
      const testStudent = students.find(s => s.experiencePoints > 0) || students[0]
      console.log('\n💡 Для тестирования админки используйте:')
      console.log(`   ID студента: ${testStudent.id}`)
      console.log(`   Имя: ${testStudent.lastName} ${testStudent.firstName}`)
      console.log(`   Текущий XP: ${testStudent.experiencePoints}`)
      
      if (badges.length > 0) {
        console.log(`\n   ID значка для теста: ${badges[0].id}`)
        const badgeName = typeof badges[0].name === 'object' ? badges[0].name.ru : badges[0].name
        console.log(`   Название: ${badgeName}`)
      }

      console.log('\n📝 API endpoints для тестирования:')
      console.log(`   POST /api/admin/students/${testStudent.id}/xp`)
      console.log(`        Body: { "amount": 50, "reason": "Тест" }`)
      console.log(`   POST /api/admin/students/${testStudent.id}/badges`)
      if (badges.length > 0) {
        console.log(`        Body: { "badgeId": "${badges[0].id}", "note": "Тестовая выдача" }`)
      }
    }

  } catch (error) {
    console.error('❌ Ошибка:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testAdminAPIs()
