import { NextResponse, NextRequest } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
/**
 * GET /api/student/profile
 * Returns the current user's student record (grade, studentCode, name, xp).
 * Requires a valid NextAuth session.
 */
export async function GET() {
  const session = await auth()
  
  console.log('[student/profile] Session:', session?.user?.id ? 'authenticated' : 'not authenticated')
  
  if (!session?.user?.id) {
    console.log('[student/profile] No session, returning 401')
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        middleName: true,
        studentCode: true,
        notes: true,
        photoFileId: true,
        photo: {
          select: {
            id: true,
            storageKey: true,
            originalName: true,
          }
        }
      },
    })

    console.log('[student/profile] Student found:', student ? 'yes' : 'no')

    if (!student) {
      console.log('[student/profile] No student record for user:', session.user.id)
      return NextResponse.json({ 
        success: false, 
        message: 'Профиль ученика не найден. Возможно, вы не зарегистрированы как ученик.',
        userId: session.user.id 
      }, { status: 404 })
    }

    let extra: Record<string, unknown> = {}
    try { extra = JSON.parse(student.notes ?? '{}') } catch { /* ignore */ }

    return NextResponse.json({
      success: true,
      id: student.id,
      studentCode: student.studentCode ?? '',
      grade: (extra.grade as string) ?? '',
      name: `${student.firstName} ${student.lastName}${student.middleName ? ' ' + student.middleName : ''}`,
      firstName: student.firstName,
      lastName: student.lastName,
      xp: (extra.xp as number) ?? 0,
      avatar: student.photo?.storageKey ?? null,
    })
  } catch (err) {
    console.error('[student/profile GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}

/**
 * PATCH /api/student/profile
 * Updates student XP in the notes field
 */
export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { xp } = body

    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true, notes: true }
    })

    if (!student) {
      return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 404 })
    }

    // Parse existing notes
    let extra: Record<string, unknown> = {}
    try { extra = JSON.parse(student.notes ?? '{}') } catch { /* ignore */ }

    // Update XP
    if (typeof xp === 'number') {
      extra.xp = xp
    }

    // Save back to notes
    await prisma.student.update({
      where: { id: student.id },
      data: { notes: JSON.stringify(extra) }
    })

    return NextResponse.json({ success: true, xp: extra.xp })
  } catch (err) {
    console.error('[student/profile PATCH]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}

