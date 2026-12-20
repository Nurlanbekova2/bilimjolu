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
    const parentPhone = stringField('parentPhone').slice(0, 32)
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

    const student = await prisma.student.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        middleName: middleName || null,
        studentCode: null,
        gender: gender || null,
        status: 'pending',
        admissionDate: new Date(),
        notes: JSON.stringify({ grade, birthYear, studentEmail: normalizedStudentEmail, parentPhone, application: true }),
      },
    })

    return NextResponse.json({ success: true, id: student.id, message: 'Заявка отправлена администратору на проверку.' })
  } catch (err) {
    console.error('[register/student POST] Full error:', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера при регистрации ученика' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ success: false, message: 'Список учеников недоступен для публичного просмотра' }, { status: 405 })
}
