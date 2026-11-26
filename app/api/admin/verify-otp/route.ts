import { NextRequest } from 'next/server'
import { otpStore } from '../login/route'
import { createAdminToken, COOKIE_NAME } from '@/lib/auth'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@bilimjolu.kg'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, code } = body

    if (!email || !code) {
      return Response.json(
        { success: false, message: 'Email и код обязательны' },
        { status: 400 }
      )
    }

    const key = email.trim().toLowerCase()
    const stored = otpStore.get(key)

    if (!stored) {
      return Response.json(
        { success: false, message: 'Код не найден. Запросите новый.' },
        { status: 400 }
      )
    }

    if (Date.now() > stored.expiresAt) {
      otpStore.delete(key)
      return Response.json(
        { success: false, message: 'Код истёк. Запросите новый.' },
        { status: 400 }
      )
    }

    if (code.trim() !== stored.code) {
      return Response.json(
        { success: false, message: 'Неверный код' },
        { status: 401 }
      )
    }

    // Удаляем использованный OTP
    otpStore.delete(key)

    // Создаём JWT-сессию
    const token = await createAdminToken({ adminId: 'admin', login: ADMIN_EMAIL })

    const response = Response.json({ success: true, message: 'Вход выполнен' })

    // Устанавливаем cookie с токеном
    const headers = new Headers(response.headers)
    headers.set(
      'Set-Cookie',
      `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${8 * 60 * 60}`
    )

    return new Response(response.body, { status: 200, headers })
  } catch (err) {
    console.error('[admin/verify-otp]', err)
    return Response.json(
      { success: false, message: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
