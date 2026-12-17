import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    let body: unknown
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ success: false, message: 'Некорректный JSON запроса' }, { status: 400 })
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: 'Некорректные данные регистрации' }, { status: 400 })
    }

    const input = body as Record<string, unknown>
    const stringField = (key: string) => typeof input[key] === 'string' ? input[key].trim() : ''
    const firstName = stringField('firstName')
    const lastName = stringField('lastName')
    const middleName = stringField('middleName')
    const subject = stringField('subject')
    const teachingClass = stringField('teachingClass')
    const category = stringField('category')
    const phone = stringField('phone')
    const normalizedEmail = stringField('email').toLowerCase()
    const experienceInput = input.experienceYears
    const experienceYears = typeof experienceInput === 'number'
      ? experienceInput
      : typeof experienceInput === 'string'
        ? Number(experienceInput)
        : Number.NaN
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (
      !firstName ||
      !lastName ||
      !subject ||
      !teachingClass ||
      !Number.isInteger(experienceYears) ||
      experienceYears < 0 ||
      experienceYears > 60 ||
      !emailPattern.test(normalizedEmail)
    ) {
      return NextResponse.json({ success: false, message: 'Заполните все обязательные поля корректно' }, { status: 400 })
    }

    const accountEmail = session?.user?.email?.trim().toLowerCase()
    if (session?.user?.id && accountEmail && accountEmail !== normalizedEmail) {
      return NextResponse.json({ success: false, message: 'Укажите email текущего Google-аккаунта или войдите в нужный аккаунт' }, { status: 400 })
    }

    if (session?.user?.id) {
      const linkedProfile = await prisma.employee.findUnique({
        where: { userId: session.user.id },
        select: { id: true, isTeacher: true, status: true },
      })
      if (linkedProfile) {
        if (!linkedProfile.isTeacher) {
          return NextResponse.json({ success: false, message: 'К этому аккаунту уже привязан другой школьный профиль' }, { status: 409 })
        }
        return NextResponse.json({ success: true, id: linkedProfile.id, status: linkedProfile.status, alreadyRegistered: true, message: 'Профиль учителя уже зарегистрирован.' })
      }
    }

    const existingTeacher = await prisma.employee.findFirst({
      where: { address: { contains: `"email":${JSON.stringify(normalizedEmail)}` } },
      select: { id: true, userId: true, status: true },
    })
    if (existingTeacher) {
      if (session?.user?.id && !existingTeacher.userId) {
        const linked = await prisma.employee.updateMany({
          where: { id: existingTeacher.id, userId: null },
          data: { userId: session.user.id },
        })
        if (linked.count === 1) {
          return NextResponse.json({ success: true, id: existingTeacher.id, status: existingTeacher.status, alreadyRegistered: true, message: 'Найденная заявка учителя привязана к вашему аккаунту.' })
        }
      }
      if (session?.user?.id && existingTeacher.userId === session.user.id) {
        return NextResponse.json({ success: true, id: existingTeacher.id, status: existingTeacher.status, alreadyRegistered: true, message: 'Профиль учителя уже зарегистрирован.' })
      }
      return NextResponse.json(
        { success: false, message: 'Этот email уже использован для регистрации учителя. Войдите с аккаунтом, указанным в этой заявке.' },
        { status: 409 },
      )
    }

    // Create employee record (teacher)
    const teacher = await prisma.employee.create({
      data: {
        ...(session?.user?.id ? { userId: session.user.id } : {}),
        firstName,
        lastName,
        middleName: middleName || null,
        positionTitle: subject,
        department: 'Педагогический состав',
        isTeacher: true,
        status: 'pending',
        hireDate: new Date(),
        address: JSON.stringify({ experienceYears, category: category || 'I категория', phone, email: normalizedEmail, teachingClass }),
      },
    })

    return NextResponse.json({ success: true, id: teacher.id, message: 'Заявка учителя отправлена на проверку администрации.' })
  } catch (err) {
    const errorId = randomUUID()
    const errorCode =
      typeof err === 'object' && err !== null && 'code' in err &&
      typeof err.code === 'string' && /^P\d{4}$/.test(err.code)
        ? err.code
        : 'INTERNAL'

    console.error(`[register/teacher] ${errorId} (${errorCode})`, err)
    return NextResponse.json({
      success: false,
      errorId,
      errorCode,
      message: `Ошибка сервера (${errorCode}). Номер обращения: ${errorId}`,
    }, { status: 500 })
  }
}

export async function GET() {
  try {
    const teachers = await prisma.employee.findMany({
      where: { isTeacher: true, status: 'active' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        middleName: true,
        positionTitle: true,
        address: true,
        createdAt: true,
      },
    })

    const result = teachers.map((t: {
      id: string; firstName: string; lastName: string; middleName: string | null;
      positionTitle: string | null; address: string | null; createdAt: Date;
    }) => {
      let extra: Record<string, unknown> = {}
      try { extra = JSON.parse(t.address ?? '{}') } catch {}
      return {
        id: t.id,
        name: `${t.lastName} ${t.firstName}${t.middleName ? ' ' + t.middleName : ''}`,
        subject: t.positionTitle ?? '',
        experienceYears: extra.experienceYears ?? 0,
        category: extra.category ?? 'I категория',
        createdAt: t.createdAt,
      }
    })

    return NextResponse.json({ success: true, teachers: result })
  } catch (err) {
    console.error('[register/teacher GET]', err)
    return NextResponse.json({ success: false, teachers: [] }, { status: 500 })
  }
}
