import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isSchoolEmail } from '@/lib/verified-email'
import bcrypt from 'bcryptjs'

export const dynamic = 'force-dynamic'
const roleNames: Record<string, { ru: string; kg: string; en: string }> = {
  student: { ru: 'Ученик',    kg: 'Окуучу',    en: 'Student' },
  teacher: { ru: 'Учитель',   kg: 'Мугалим',   en: 'Teacher' },
  parent:  { ru: 'Родитель',  kg: 'Ата-эне',   en: 'Parent'  },
  guest:   { ru: 'Гость',     kg: 'Конок',     en: 'Guest'   },
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name } = body

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email и пароль обязательны' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Пароль должен содержать минимум 6 символов' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    if (!emailPattern.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: 'Некорректный email адрес' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Пользователь с таким email уже существует' },
        { status: 409 }
      )
    }

    if (await isSchoolEmail(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: 'Этот адрес указан в школьном профиле. Войдите через Google с этим адресом.' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user and assign role in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          name: name || normalizedEmail.split('@')[0],
          passwordHash: hashedPassword,
          locale: 'ru',
          isActive: true,
        },
      })

      // Ensure role exists and assign it
      // Public self-registration always starts in guest mode. School roles
      // are attached only when an approved school profile is linked.
      const roleCode: keyof typeof roleNames = 'guest'
      const userRole = await tx.role.upsert({
        where: { code: roleCode },
        update: {},
        create: {
          code: roleCode,
          name: roleNames[roleCode],
          isSystem: true,
        },
      })

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: userRole.id,
        },
      })

      return user
    })

    return NextResponse.json({
      success: true,
      message: 'Регистрация успешна!',
      user: {
        id: result.id,
        email: result.email,
        name: result.name,
      },
    })
  } catch (error) {
    console.error('[register] Error:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка сервера при регистрации' },
      { status: 500 }
    )
  }
}
