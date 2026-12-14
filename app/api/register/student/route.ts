import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  try {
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
    const birthYear = stringField('birthYear')
    const grade = stringField('grade')
    const gender = stringField('gender')
    const studentEmail = stringField('studentEmail')
    const normalizedStudentEmail = studentEmail.toLowerCase()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!firstName || !lastName || !grade || !emailPattern.test(normalizedStudentEmail)) {
      return NextResponse.json(
        { success: false, message: 'Укажите имя, фамилию, класс и корректный Google email ученика' },
        { status: 400 },
      )
    }

    const existingStudent = await prisma.student.findFirst({
      where: { notes: { contains: `"studentEmail":${JSON.stringify(normalizedStudentEmail)}` } },
      select: { id: true },
    })
    if (existingStudent) {
      return NextResponse.json(
        { success: false, message: 'Этот email уже использован для регистрации ученика' },
        { status: 409 },
      )
    }

    // Generate student code
    const count = await prisma.student.count()
    const studentCode = `BJ-${String(count + 1).padStart(4, '0')}`

    const student = await prisma.student.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        middleName: middleName || null,
        studentCode,
        gender: gender || null,
        status: 'pending',
        admissionDate: new Date(),
        notes: JSON.stringify({ grade, birthYear, studentEmail: normalizedStudentEmail }),
      },
    })

    return NextResponse.json({ success: true, id: student.id, studentCode, message: 'Ученик успешно зарегистрирован!' })
  } catch (err) {
    console.error('[register/student POST] Full error:', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера при регистрации ученика' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      where: { status: 'active' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        middleName: true,
        studentCode: true,
        gender: true,
        notes: true,
        createdAt: true,
      },
    })

    const normalizeGender = (g: string | null): string => {
      if (!g) return ''
      if (g === 'Мужской' || g === 'MALE') return 'male'
      if (g === 'Женский' || g === 'FEMALE') return 'female'
      return g.toLowerCase() === 'male' ? 'male' : g.toLowerCase() === 'female' ? 'female' : g
    }

    const result = students.map((s: {
      id: string; firstName: string; lastName: string; middleName: string | null;
      studentCode: string | null; gender: string | null; notes: string | null;
      createdAt: Date;
    }) => {
      let extra: Record<string, unknown> = {}
      try { extra = JSON.parse(s.notes ?? '{}') } catch { /* ignore */ }
      return {
        id: s.id,
        name: `${s.lastName} ${s.firstName}${s.middleName ? ' ' + s.middleName : ''}`,
        studentCode: s.studentCode ?? '',
        grade: extra.grade ?? '',
        gender: normalizeGender(s.gender),
        createdAt: s.createdAt,
      }
    })

    return NextResponse.json({ success: true, students: result })
  } catch (err) {
    console.error('[register/student GET]', err)
    return NextResponse.json({ success: false, students: [] }, { status: 500 })
  }
}
