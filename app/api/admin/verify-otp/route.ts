import { NextRequest } from 'next/server'
import { createAdminToken, verifyOtpToken, COOKIE_NAME, OTP_COOKIE_NAME } from '@/lib/auth'

import { ADMIN_SESSION_SECONDS } from '@/lib/admin-session'

export const dynamic = 'force-dynamic'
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

    const key = String(email).trim().toLowerCase()
    const otpToken = request.cookies.get(OTP_COOKIE_NAME)?.value

    if (!otpToken) {
      return Response.json(
        { success: false, message: 'Код не найден. Запросите новый.' },
        { status: 400 }
      )
    }

    const result = await verifyOtpToken(otpToken, key, String(code).trim())

    if (result === 'expired') {
      return Response.json(
        { success: false, message: 'Код истёк. Запросите новый.' },
        { status: 400 }
      )
    }

    if (result !== 'ok') {
      return Response.json(
        { success: false, message: 'Неверный код' },
        { status: 401 }
      )
    }

    // Создаём JWT-сессию
    const token = await createAdminToken({ adminId: 'admin', login: ADMIN_EMAIL })

    const response = Response.json({ success: true, message: 'Вход выполнен' })

    // Устанавливаем cookie с токеном
    const headers = new Headers(response.headers)
    headers.set(
      'Set-Cookie',
      `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; ${process.env.NODE_ENV === 'production' ? 'Secure; ' : ''}Max-Age=${ADMIN_SESSION_SECONDS}`
    )
    // Удаляем использованный OTP
    headers.append(
      'Set-Cookie',
      `${OTP_COOKIE_NAME}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0`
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
