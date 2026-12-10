import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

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

    // Ищем свободного студента
    const freeStudent = await prisma.student.findFirst({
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

    if (!freeStudent) {
      return NextResponse.json({ 
        success: false, 
        message: 'Нет доступных студентов для привязки. Обратитесь к администратору.' 
      }, { status: 404 })
    }

    // Привязываем студента к пользователю
    const updatedStudent = await prisma.student.update({
      where: { id: freeStudent.id },
      data: { userId }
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
