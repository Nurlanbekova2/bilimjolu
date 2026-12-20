import { NextResponse, NextRequest } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { hasStudentRole } from '@/lib/student'

export const dynamic = 'force-dynamic'
const MAX_AVATAR_LENGTH = 60_000 // the browser sends a 256×256 JPEG, about 15–25 KB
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
  if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })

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
        experiencePoints: true,  // ✅ Используем новое поле
        photoFileId: true,
        photo: {
          select: {
            id: true,
            storageKey: true,
            originalName: true,
          }
        },
        user: { select: { name: true } },
        classEnrollments: { where: { status: 'active' }, take: 1, select: { class: { select: { name: true } } } },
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
      accountName: student.user?.name ?? '',
      className: student.classEnrollments[0]?.class.name ?? '',
      firstName: student.firstName,
      lastName: student.lastName,
      xp: student.experiencePoints,  // ✅ Возвращаем XP из базы
      avatar: typeof extra.avatar === 'string' ? extra.avatar : student.photo?.storageKey ?? null,
    })
  } catch (err) {
    console.error('[student/profile GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}

/**
 * PATCH /api/student/profile
 * Updates the display name, or the profile photo: { avatar: 'data:image/jpeg;base64,…' | null }.
 */
export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }
  if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })

  try {
    const body = await req.json()
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : ''

    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true, experiencePoints: true }
    })

    if (!student) {
      return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 404 })
    }

    if (body?.avatar !== undefined) {
      const avatar: unknown = body.avatar
      if (avatar !== null && !(typeof avatar === 'string' && avatar.length <= MAX_AVATAR_LENGTH && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(avatar))) {
        return NextResponse.json({ success: false, message: 'Не удалось сохранить фото. Выберите другую картинку.' }, { status: 400 })
      }
      // notes also keeps quiz awards and messages, so change only the photo
      await prisma.$transaction(async tx => {
        const current = await tx.student.findUniqueOrThrow({ where: { id: student.id }, select: { notes: true } })
        let notes: Record<string, unknown> = {}
        try { notes = JSON.parse(current.notes ?? '{}') as Record<string, unknown> } catch { throw new Error('Student notes are not JSON') }
        if (avatar) notes.avatar = avatar
        else delete notes.avatar
        await tx.student.update({ where: { id: student.id }, data: { notes: JSON.stringify(notes) } })
      }, { isolationLevel: 'Serializable' })
      return NextResponse.json({ success: true, avatar })
    }

    if (!name) return NextResponse.json({ success: false, message: 'Укажите имя' }, { status: 400 })
    await prisma.user.update({ where: { id: session.user.id }, data: { name } })
    return NextResponse.json({ success: true, name })
  } catch (err) {
    console.error('[student/profile PATCH]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}

