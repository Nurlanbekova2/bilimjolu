import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🔍 Проверка функций админ-панели...\n')

  // 1. Проверка посещаемости
  console.log('1️⃣ ПОСЕЩАЕМОСТЬ:')
  const attendanceCount = await prisma.attendance.count()
  console.log(`   Всего записей: ${attendanceCount}`)
  
  if (attendanceCount > 0) {
    const sample = await prisma.attendance.findFirst({
      include: {
        student: { select: { firstName: true, lastName: true } },
        lesson: {
          include: {
            classSubject: {
              include: {
                subject: { select: { name: true } },
                class: { select: { name: true } }
              }
            }
          }
        }
      }
    })
    console.log(`   Пример: ${sample?.student.firstName} ${sample?.student.lastName} - ${sample?.status}`)
  } else {
    console.log('   ⚠️  Нет данных посещаемости')
  }

  // 2. Проверка оценок
  console.log('\n2️⃣ ОЦЕНКИ:')
  const gradesCount = await prisma.grade.count()
  console.log(`   Всего оценок: ${gradesCount}`)
  
  if (gradesCount > 0) {
    const sample = await prisma.grade.findFirst({
      include: {
        student: { select: { firstName: true, lastName: true } },
        classSubject: {
          include: {
            subject: { select: { name: true } }
          }
        }
      }
    })
    console.log(`   Пример: ${sample?.student.firstName} ${sample?.student.lastName} - ${sample?.valueDisplay}`)
  } else {
    console.log('   ⚠️  Нет оценок')
  }

  // 3. Проверка достижений
  console.log('\n3️⃣ ДОСТИЖЕНИЯ:')
  const badgesCount = await prisma.badge.count()
  const awardedCount = await prisma.studentBadge.count()
  console.log(`   Всего значков: ${badgesCount}`)
  console.log(`   Выдано: ${awardedCount}`)
  
  if (badgesCount > 0) {
    const sample = await prisma.badge.findFirst()
    console.log(`   Пример значка: ${JSON.stringify(sample?.name)}`)
  } else {
    console.log('   ⚠️  Нет значков')
  }

  // 4. Проверка учеников
  console.log('\n4️⃣ УЧЕНИКИ:')
  const studentsCount = await prisma.student.count()
  console.log(`   Всего учеников: ${studentsCount}`)
  
  if (studentsCount > 0) {
    const sample = await prisma.student.findFirst({
      include: {
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: { select: { name: true } }
          },
          take: 1
        }
      }
    })
    console.log(`   Пример: ${sample?.firstName} ${sample?.lastName} - ${sample?.classEnrollments[0]?.class.name || 'Не назначен'}`)
  } else {
    console.log('   ⚠️  Нет учеников')
  }

  // 5. Проверка классов и учебных периодов
  console.log('\n5️⃣ КЛАССЫ И ПЕРИОДЫ:')
  const classesCount = await prisma.class.count()
  const termsCount = await prisma.academicTerm.count()
  const yearsCount = await prisma.academicYear.count()
  console.log(`   Классов: ${classesCount}`)
  console.log(`   Учебных годов: ${yearsCount}`)
  console.log(`   Четвертей: ${termsCount}`)

  if (yearsCount === 0) {
    console.log('\n   ⚠️  ВНИМАНИЕ: Нет учебных годов! Создаю...')
    const year = await prisma.academicYear.create({
      data: {
        name: '2024-2025',
        startDate: new Date('2024-09-01'),
        endDate: new Date('2025-06-30'),
        isActive: true,
      }
    })
    console.log(`   ✅ Создан учебный год: ${year.name}`)
  }

  if (termsCount === 0) {
    const year = await prisma.academicYear.findFirst({ where: { isActive: true } })
    if (year) {
      console.log('\n   ⚠️  ВНИМАНИЕ: Нет четвертей! Создаю...')
      const term = await prisma.academicTerm.create({
        data: {
          academicYearId: year.id,
          name: '1 четверть',
          termNumber: 1,
          startDate: new Date('2024-09-01'),
          endDate: new Date('2024-11-01'),
          isActive: true,
        }
      })
      console.log(`   ✅ Создана четверть: ${term.name}`)
    }
  }

  // 6. Проверка предметов
  console.log('\n6️⃣ ПРЕДМЕТЫ:')
  const subjectsCount = await prisma.subject.count()
  console.log(`   Всего предметов: ${subjectsCount}`)
  
  if (subjectsCount === 0) {
    console.log('   ⚠️  ВНИМАНИЕ: Нет предметов! Создаю базовые...')
    const subjects = [
      { name: { ru: 'Математика', kg: 'Математика', en: 'Mathematics' }, code: 'math' },
      { name: { ru: 'Русский язык', kg: 'Орус тили', en: 'Russian' }, code: 'russian' },
      { name: { ru: 'Кыргызский язык', kg: 'Кыргыз тили', en: 'Kyrgyz' }, code: 'kyrgyz' },
      { name: { ru: 'Английский язык', kg: 'Англис тили', en: 'English' }, code: 'english' },
      { name: { ru: 'История', kg: 'Тарых', en: 'History' }, code: 'history' },
    ]
    
    for (const subject of subjects) {
      await prisma.subject.create({ data: subject })
    }
    console.log(`   ✅ Создано ${subjects.length} предметов`)
  }

  console.log('\n✅ Проверка завершена!')
}

main()
  .catch((e) => {
    console.error('❌ Ошибка:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
