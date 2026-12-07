import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * POST /api/admin/fix-system
 * Автоматически исправляет все системные проблемы
 */
export async function POST() {
  const fixes: string[] = []
  const errors: string[] = []

  try {
    // 1. Проверяем и создаем активный учебный год
    let activeYear = await prisma.academicYear.findFirst({
      where: { status: 'active' },
    })

    if (!activeYear) {
      const currentYear = new Date().getFullYear()
      activeYear = await prisma.academicYear.create({
        data: {
          name: `${currentYear}-${currentYear + 1}`,
          startDate: new Date(currentYear, 8, 1), // 1 сентября
          endDate: new Date(currentYear + 1, 5, 31), // 31 мая
          status: 'active',
          isCurrent: true,
        },
      })
      fixes.push(`✅ Создан активный учебный год: ${activeYear.name}`)
    } else {
      fixes.push(`✅ Активный учебный год существует: ${activeYear.name}`)
    }

    // 2. Проверяем и создаем четверти для активного года
    const existingTerms = await prisma.academicTerm.findMany({
      where: { academicYearId: activeYear.id },
    })

    if (existingTerms.length === 0) {
      const terms = [
        {
          name: '1-я четверть',
          orderIndex: 1,
          startDate: new Date(activeYear.startDate),
          endDate: new Date(activeYear.startDate.getFullYear(), 10, 15),
        },
        {
          name: '2-я четверть',
          orderIndex: 2,
          startDate: new Date(activeYear.startDate.getFullYear(), 10, 16),
          endDate: new Date(activeYear.startDate.getFullYear(), 11, 31),
        },
        {
          name: '3-я четверть',
          orderIndex: 3,
          startDate: new Date(activeYear.endDate.getFullYear(), 0, 10),
          endDate: new Date(activeYear.endDate.getFullYear(), 2, 20),
        },
        {
          name: '4-я четверть',
          orderIndex: 4,
          startDate: new Date(activeYear.endDate.getFullYear(), 2, 30),
          endDate: new Date(activeYear.endDate),
        },
      ]

      for (const term of terms) {
        await prisma.academicTerm.create({
          data: {
            ...term,
            academicYearId: activeYear.id,
          },
        })
      }
      fixes.push(`✅ Созданы 4 четверти для учебного года`)
    } else {
      fixes.push(`✅ Четверти существуют: ${existingTerms.length} шт.`)
    }

    // 3. Проверяем студентов без userId
    const studentsWithoutUser = await prisma.student.findMany({
      where: { userId: null },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
      },
    })

    if (studentsWithoutUser.length > 0) {
      errors.push(`⚠️ Найдено ${studentsWithoutUser.length} студентов без привязки к User`)
      errors.push(`   Студенты: ${studentsWithoutUser.map(s => `${s.firstName} ${s.lastName} (${s.studentCode})`).join(', ')}`)
      errors.push(`   Решение: Нужно создать User или привязать существующего через регистрацию`)
    } else {
      fixes.push(`✅ Все студенты привязаны к User`)
    }

    // 4. Проверяем студентов без класса
    const allStudents = await prisma.student.findMany({
      include: {
        classEnrollments: {
          where: { status: 'active' },
        },
      },
    })

    const studentsWithoutClass = allStudents.filter(s => s.classEnrollments.length === 0)

    if (studentsWithoutClass.length > 0) {
      errors.push(`⚠️ Найдено ${studentsWithoutClass.length} студентов без класса`)
      errors.push(`   Студенты: ${studentsWithoutClass.map(s => `${s.firstName} ${s.lastName}`).join(', ')}`)
      errors.push(`   Решение: Добавьте студентов в классы через админ-панель`)
    } else {
      fixes.push(`✅ Все студенты прикреплены к классам`)
    }

    // 5. Проверяем оценки без четверти
    const allGrades = await prisma.grade.findMany({
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        classSubject: {
          include: {
            subject: true,
          },
        },
        academicTerm: true,
      },
    })
    
    const gradesWithoutTerm = allGrades.filter(g => !g.academicTermId)

    if (gradesWithoutTerm.length > 0) {
      // Привязываем к первой четверти
      const firstTerm = await prisma.academicTerm.findFirst({
        where: { academicYearId: activeYear.id },
        orderBy: { orderIndex: 'asc' },
      })

      if (firstTerm) {
        for (const grade of gradesWithoutTerm) {
          await prisma.grade.update({
            where: { id: grade.id },
            data: { academicTermId: firstTerm.id },
          })
        }
        fixes.push(`✅ Привязано ${gradesWithoutTerm.length} оценок к текущей четверти`)
      }
    } else {
      fixes.push(`✅ Все оценки привязаны к четвертям`)
    }

    // 6. Проверяем учителя-администратора
    const adminTeacher = await prisma.employee.findFirst({
      where: {
        isTeacher: true,
        firstName: 'Администратор',
      },
    })

    if (!adminTeacher) {
      await prisma.employee.create({
        data: {
          firstName: 'Администратор',
          lastName: 'Системы',
          personnelNumber: 'SYS001',
          isTeacher: true,
          status: 'active',
        },
      })
      fixes.push(`✅ Создан учитель-администратор для системных операций`)
    } else {
      fixes.push(`✅ Учитель-администратор существует`)
    }

    // 7. Проверяем ClassSubject для всех оценок
    const grades = await prisma.grade.findMany({
      include: {
        classSubject: {
          include: {
            subject: true,
            class: true,
            teacher: true,
          },
        },
      },
    })

    let fixedClassSubjects = 0
    for (const grade of grades) {
      if (!grade.classSubject.teacher) {
        const teacher = await prisma.employee.findFirst({
          where: { isTeacher: true },
        })

        if (teacher) {
          await prisma.classSubject.update({
            where: { id: grade.classSubject.id },
            data: { teacherId: teacher.id },
          })
          fixedClassSubjects++
        }
      }
    }

    if (fixedClassSubjects > 0) {
      fixes.push(`✅ Привязано ${fixedClassSubjects} предметов к учителям`)
    } else {
      fixes.push(`✅ Все предметы имеют учителей`)
    }

    // 8. Проверяем и создаем значки по умолчанию
    const badgesCount = await prisma.badge.count()
    
    if (badgesCount === 0) {
      const defaultBadges = [
        { name: { ru: 'Отличник', kg: 'Мыкты окуучу', en: 'Excellent Student' }, icon: '🏆', color: '#FFD700', sortOrder: 0 },
        { name: { ru: 'Лучший ученик месяца', kg: 'Айдын окуучусу', en: 'Student of the Month' }, icon: '⭐', color: '#FF6B35', sortOrder: 1 },
        { name: { ru: 'Активист', kg: 'Активдүү', en: 'Active Participant' }, icon: '🎯', color: '#4ECDC4', sortOrder: 2 },
        { name: { ru: 'Спортсмен', kg: 'Спортчу', en: 'Athlete' }, icon: '🏅', color: '#FF4757', sortOrder: 3 },
        { name: { ru: 'Творческая личность', kg: 'Чыгармачыл адам', en: 'Creative Person' }, icon: '🎨', color: '#9B59B6', sortOrder: 4 },
        { name: { ru: 'Лидер', kg: 'Лидер', en: 'Leader' }, icon: '👑', color: '#F39C12', sortOrder: 5 },
        { name: { ru: 'Помощник', kg: 'Жардамчы', en: 'Helper' }, icon: '🤝', color: '#27AE60', sortOrder: 6 },
        { name: { ru: 'Прогресс года', kg: 'Жылдын прогресси', en: 'Progress of the Year' }, icon: '📈', color: '#3498DB', sortOrder: 7 },
      ]

      for (const badge of defaultBadges) {
        await prisma.badge.create({
          data: {
            name: badge.name,
            icon: badge.icon,
            color: badge.color,
            sortOrder: badge.sortOrder,
            isActive: true,
          },
        })
      }
      fixes.push(`✅ Созданы ${defaultBadges.length} значков по умолчанию`)
    } else {
      fixes.push(`✅ Значки существуют: ${badgesCount} шт.`)
    }

    return NextResponse.json({
      success: true,
      message: 'Система проверена и исправлена',
      fixes,
      errors,
      summary: {
        totalFixes: fixes.length,
        totalErrors: errors.length,
        status: errors.length === 0 ? 'perfect' : 'needs-attention',
      },
    })
  } catch (err) {
    console.error('[fix-system] Error:', err)
    return NextResponse.json({
      success: false,
      message: 'Ошибка при исправлении системы',
      error: err instanceof Error ? err.message : 'Unknown error',
      fixes,
      errors,
    }, { status: 500 })
  }
}
