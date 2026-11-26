import { SignJWT, jwtVerify } from 'jose'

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

export { COOKIE_NAME }
