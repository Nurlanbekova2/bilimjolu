import { NextRequest } from 'next/server'
import { sendOtpCode } from '@/lib/telegram'
import { createOtpToken, OTP_COOKIE_NAME, OTP_TTL_SECONDS } from '@/lib/auth'

export const dynamic = 'force-dynamic'
// Временные учётные данные (потом перенести в БД)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? ''
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? ''
const ADMIN_TELEGRAM_CHAT_ID = process.env.ADMIN_TELEGRAM_CHAT_ID ?? ''

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !process.env.JWT_SECRET) {
      return Response.json({ success: false, message: 'Панель администратора не настроена' }, { status: 503 })
    }

    if (!email || !password) {
      return Response.json(
        { success: false, message: 'Email и пароль обязательны' },
        { status: 400 }
      )
    }

    // Проверка учётных данных
    if (
      email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      password !== ADMIN_PASSWORD
    ) {
      return Response.json(
        { success: false, message: 'Неверный email или пароль' },
        { status: 401 }
      )
    }

    if (!ADMIN_TELEGRAM_CHAT_ID) {
      return Response.json(
        {
          success: false,
          message: 'Telegram chat_id не настроен. Добавьте ADMIN_TELEGRAM_CHAT_ID в .env',
        },
        { status: 500 }
      )
    }

    // Генерация OTP (5 минут); хэш кода уходит в подписанную cookie
    const code = generateOtp()
    const otpToken = await createOtpToken(email.trim().toLowerCase(), code)

    // Отправка в Telegram
    const sent = await sendOtpCode(ADMIN_TELEGRAM_CHAT_ID, code)

    if (!sent) {
      return Response.json(
        { success: false, message: 'Не удалось отправить код в Telegram. Проверьте токен бота и chat_id.' },
        { status: 500 }
      )
    }

    const headers = new Headers({ 'Content-Type': 'application/json' })
    headers.append(
      'Set-Cookie',
      `${OTP_COOKIE_NAME}=${otpToken}; Path=/api/admin; HttpOnly; SameSite=Strict; ${process.env.NODE_ENV === 'production' ? 'Secure; ' : ''}Max-Age=${OTP_TTL_SECONDS}`
    )
    return new Response(
      JSON.stringify({ success: true, message: 'Код отправлен в Telegram' }),
      { status: 200, headers }
    )
  } catch (err) {
    console.error('[admin/login]', err)
    return Response.json(
      { success: false, message: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
