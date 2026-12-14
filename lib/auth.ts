import { SignJWT, jwtVerify } from 'jose'
import { createHash, timingSafeEqual } from 'crypto'

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET must be configured')
  return new TextEncoder().encode(secret)
}

const COOKIE_NAME = 'admin_session'

/** Создать JWT-токен сессии администратора (срок 8 часов) */
export async function createAdminToken(payload: {
  adminId: string
  login: string
}): Promise<string> {
  return new SignJWT({ ...payload, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(getSecret())
}

/** Проверить JWT-токен. Возвращает payload или null */
export async function verifyAdminToken(
  token: string
): Promise<{ adminId: string; login: string } | null> {
  try {
    if (!process.env.JWT_SECRET) return null
    const { payload } = await jwtVerify(token, getSecret())
    if (payload.role !== 'admin' || typeof payload.adminId !== 'string') return null
    return payload as { adminId: string; login: string }
  } catch {
    return null
  }
}

/* ── Одноразовый код (OTP) ─────────────────────────────────────────────
   Код хранится не в памяти сервера, а в подписанной httpOnly-cookie
   (только хэш кода + email + срок). Так проверка работает, даже если
   /login и /verify-otp выполняются в разных процессах (Vercel, dev).
   Отдельный ключ, чтобы OTP-токен нельзя было выдать за сессию.        */
function getOtpSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET must be configured')
  return new TextEncoder().encode(secret + ':admin-otp')
}
export const OTP_COOKIE_NAME = 'admin_otp'
export const OTP_TTL_SECONDS = 5 * 60

function hashOtp(email: string, code: string): string {
  return createHash('sha256').update(`${email}:${code}`).digest('hex')
}

/** Создать токен с хэшем OTP-кода (срок 5 минут) */
export async function createOtpToken(email: string, code: string): Promise<string> {
  return new SignJWT({ email, h: hashOtp(email, code) })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${OTP_TTL_SECONDS}s`)
    .sign(getOtpSecret())
}

/** Проверить код по токену из cookie */
export async function verifyOtpToken(
  token: string,
  email: string,
  code: string
): Promise<'ok' | 'expired' | 'invalid'> {
  try {
    if (!process.env.JWT_SECRET) return 'invalid'
    const { payload } = await jwtVerify(token, getOtpSecret())
    if (payload.email !== email || typeof payload.h !== 'string') return 'invalid'
    const expected = Buffer.from(payload.h, 'hex')
    const actual = Buffer.from(hashOtp(email, code), 'hex')
    return expected.length === actual.length && timingSafeEqual(expected, actual)
      ? 'ok'
      : 'invalid'
  } catch (err) {
    return (err as { code?: string })?.code === 'ERR_JWT_EXPIRED' ? 'expired' : 'invalid'
  }
}

export { COOKIE_NAME }
