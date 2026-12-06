import { NextResponse } from 'next/server'
import { getCurrentStudent } from '@/lib/student'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const result = await getCurrentStudent()
    
    if (result.status === 'unauthenticated') {
      return NextResponse.json({ 
        status: 'unauthenticated', 
        message: 'Вы не вошли в систему. Войдите через Google.' 
      })
    }
    
    if (result.status === 'not-student') {
      return NextResponse.json({ 
        status: 'not-student', 
        message: 'Профиль ученика не найден. Возможно вы ещё не зарегистрированы как ученик.' 
      })
    }
    
    const { student, class: studentClass } = result
    
    // Получаем полную информацию о студенте
    const fullStudent = await prisma.student.findUnique({
      where: { id: student.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
        notes: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    })
    
    // Извлекаем email
    let studentEmail = fullStudent?.user?.email || null
    if (!studentEmail && fullStudent?.notes) {
      try {
        const notesData = JSON.parse(fullStudent.notes)
        studentEmail = notesData.studentEmail || null
      } catch {
        // Ignore
      }
    }
    
    return NextResponse.json({
      status: 'ok',
      student: {
        id: fullStudent?.id,
        firstName: fullStudent?.firstName,
        lastName: fullStudent?.lastName,
        fullName: `${fullStudent?.lastName} ${fullStudent?.firstName}`,
        studentCode: fullStudent?.studentCode,
        email: studentEmail,
        className: studentClass?.name,
      },
      user: fullStudent?.user,
      notes: fullStudent?.notes,
      debug: {
        hasUser: !!fullStudent?.user,
        hasEmail: !!studentEmail,
        emailSource: fullStudent?.user?.email ? 'user.email' : fullStudent?.notes ? 'notes' : 'none',
      },
    })
  } catch (error) {
    console.error('Test endpoint error:', error)
    return NextResponse.json({ 
      status: 'error', 
      error: String(error) 
    }, { status: 500 })
  }
}
