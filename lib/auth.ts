import { SignJWT, jwtVerify } from 'jose'
import { createHash, timingSafeEqual } from 'crypto'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'bilimjolu-fallback-secret'
)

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
    .sign(SECRET)
}

/** Проверить JWT-токен. Возвращает payload или null */
export async function verifyAdminToken(
  token: string
): Promise<{ adminId: string; login: string } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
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
const OTP_SECRET = new TextEncoder().encode(
  (process.env.JWT_SECRET ?? 'bilimjolu-fallback-secret') + ':admin-otp'
)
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
    .sign(OTP_SECRET)
}

/** Проверить код по токену из cookie */
export async function verifyOtpToken(
  token: string,
  email: string,
  code: string
): Promise<'ok' | 'expired' | 'invalid'> {
  try {
    const { payload } = await jwtVerify(token, OTP_SECRET)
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
