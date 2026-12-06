import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Начинаем инициализацию тестовых данных...')

    // 1. Создаем учебный год если нет
    let academicYear = await prisma.academicYear.findFirst({ where: { isActive: true } })
    if (!academicYear) {
      academicYear = await prisma.academicYear.create({
        data: {
          name: '2024-2025',
          startDate: new Date('2024-09-01'),
          endDate: new Date('2025-06-30'),
          isActive: true,
        }
      })
      console.log('✅ Создан учебный год:', academicYear.name)
    }

    // 2. Создаем четверть если нет
    let term = await prisma.academicTerm.findFirst({ where: { isActive: true } })
    if (!term) {
      term = await prisma.academicTerm.create({
        data: {
          academicYearId: academicYear.id,
          name: '1 четверть',
          termNumber: 1,
          startDate: new Date('2024-09-01'),
          endDate: new Date('2024-11-01'),
          isActive: true,
        }
      })
      console.log('✅ Создана четверть:', term.name)
    }

    // 3. Создаем предметы если нет
    const subjectsCount = await prisma.subject.count()
    if (subjectsCount === 0) {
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
      console.log(`✅ Создано ${subjects.length} предметов`)
    }

    // 4. Создаем значки если нет
    const badgesCount = await prisma.badge.count()
    if (badgesCount === 0) {
      const badges = [
        { 
          name: { ru: 'Отличник', kg: 'Мыкты окуучу', en: 'Excellent Student' },
          description: { ru: 'За отличную учёбу', kg: 'Мыкты окугандыгы үчүн', en: 'For excellent studies' },
          icon: 'star',
          color: '#f59e0b',
          isActive: true,
          sortOrder: 0
        },
        { 
          name: { ru: 'Лидер класса', kg: 'Класстын лидери', en: 'Class Leader' },
          description: { ru: 'За активность и лидерство', kg: 'Активдүүлүгү үчүн', en: 'For activity and leadership' },
          icon: 'award',
          color: '#3b82f6',
          isActive: true,
          sortOrder: 1
        },
        { 
          name: { ru: 'Спортсмен', kg: 'Спортчу', en: 'Athlete' },
          description: { ru: 'За спортивные достижения', kg: 'Спорттук жетишкендиктер үчүн', en: 'For sports achievements' },
          icon: 'trophy',
          color: '#16a34a',
          isActive: true,
          sortOrder: 2
        },
      ]
      
      for (const badge of badges) {
        await prisma.badge.create({ data: badge })
      }
      console.log(`✅ Создано ${badges.length} значков`)
    }

    // 5. Информация о существующих данных
    const counts = {
      students: await prisma.student.count(),
      teachers: await prisma.teacher.count(),
      classes: await prisma.class.count(),
      grades: await prisma.grade.count(),
      attendance: await prisma.attendance.count(),
    }

    return NextResponse.json({
      success: true,
      message: 'Тестовые данные инициализированы',
      academicYear: academicYear.name,
      term: term.name,
      counts
    })
  } catch (error) {
    console.error('Error initializing test data:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
