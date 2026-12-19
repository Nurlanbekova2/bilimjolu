import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { ownsEmail } from '@/lib/verified-email'

export const dynamic = 'force-dynamic'

/**
 * POST /api/student/link
 * Автоматически привязывает текущего пользователя к первому свободному студенту
 */
export async function POST() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json({ 
        success: false, 
        message: 'Не авторизован' 
      }, { status: 401 })
    }

    const userId = session.user.id
    const email = session.user.email?.trim().toLowerCase()
    if (!email) return NextResponse.json({ success: false, message: 'В аккаунте не указан email. Обратитесь к администратору.' }, { status: 400 })

    // Проверяем, есть ли уже привязка
    const existingStudent = await prisma.student.findUnique({
      where: { userId },
      include: {
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: true
          }
        }
      }
    })

    if (existingStudent) {
      await prisma.$transaction(async tx => {
        const role = await tx.role.upsert({ where: { code: 'student' }, update: {}, create: { code: 'student', name: { ru: 'Ученик', kg: 'Окуучу', en: 'Student' }, isSystem: true } })
        const assignment = await tx.userRole.findFirst({ where: { userId, roleId: role.id }, select: { id: true } })
        if (!assignment) await tx.userRole.create({ data: { userId, roleId: role.id } })
      })
      const className = existingStudent.classEnrollments[0]?.class?.name || 'Без класса'
      return NextResponse.json({ 
        success: true, 
        message: 'Студент уже привязан',
        student: {
          id: existingStudent.id,
          name: `${existingStudent.firstName} ${existingStudent.lastName}`,
          studentCode: existingStudent.studentCode,
          class: className
        }
      })
    }

    if (!await ownsEmail(userId)) return NextResponse.json({ success: false, message: 'Войдите через Google с адресом из заявки — тогда профиль привяжется автоматически.' }, { status: 403 })

    // Link only an unclaimed school profile registered for this exact account email.
    const matches = await prisma.student.findMany({
      where: { userId: null, status: 'active', notes: { contains: `"studentEmail":${JSON.stringify(email)}` } },
      take: 2,
      include: {
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: true
          }
        }
      }
    })

    if (matches.length !== 1) {
      return NextResponse.json({ 
        success: false, 
        message: matches.length > 1 ? 'Найдено несколько профилей. Обратитесь к администратору.' : 'Профиль для этого email не найден. Проверьте email или обратитесь к администратору.'
      }, { status: 404 })
    }
    const freeStudent = matches[0]

    // Привязываем студента к пользователю
    const linked = await prisma.student.updateMany({
      where: { id: freeStudent.id, userId: null }, data: { userId },
    })
    if (linked.count !== 1) return NextResponse.json({ success: false, message: 'Этот профиль уже привязан. Обновите страницу.' }, { status: 409 })
    const updatedStudent = freeStudent
    await prisma.$transaction(async tx => {
      const role = await tx.role.upsert({ where: { code: 'student' }, update: {}, create: { code: 'student', name: { ru: 'Ученик', kg: 'Окуучу', en: 'Student' }, isSystem: true } })
      const assignment = await tx.userRole.findFirst({ where: { userId, roleId: role.id }, select: { id: true } })
      if (!assignment) await tx.userRole.create({ data: { userId, roleId: role.id } })
    })

    const className = freeStudent.classEnrollments[0]?.class?.name || 'Без класса'

    return NextResponse.json({ 
      success: true, 
      message: 'Студент успешно привязан',
      student: {
        id: updatedStudent.id,
        name: `${updatedStudent.firstName} ${updatedStudent.lastName}`,
        studentCode: updatedStudent.studentCode,
        class: className
      }
    })

  } catch (error) {
    console.error('[student/link] Error:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Ошибка при привязке студента',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
