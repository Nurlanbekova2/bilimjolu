import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { SCHOOL_RULES } from '@/lib/school-rules'

/**
 * GET /api/student/regulations
 * Возвращает правила и регламенты школы для учеников
 */
export async function GET() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ 
      success: false, 
      message: 'Не авторизован' 
    }, { status: 401 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })

    if (!student) {
      return NextResponse.json({ 
        success: false, 
        message: 'Профиль ученика не найден' 
      }, { status: 404 })
    }

    // Получаем активные объявления
    const regulations = await prisma.cmsPost.findMany({
      where: {
        postType: 'announcement',
        publishedAt: {
          lte: new Date(), // Опубликованные посты
        },
      },
      select: {
        id: true,
        title: true,
        body: true,
        isFeatured: true,
        publishedAt: true,
      },
      orderBy: {
        publishedAt: 'desc',
      },
      take: 20,
    })

    // Статические правила школы (можно вынести в БД позже)
    const staticRules = SCHOOL_RULES

    return NextResponse.json({
      success: true,
      regulations: staticRules,
      announcements: regulations,
      total: staticRules.length + regulations.length,
    })
  } catch (err) {
    console.error('[student/regulations GET]', err)
    return NextResponse.json({ 
      success: false, 
      message: 'Ошибка сервера' 
    }, { status: 500 })
  }
}
