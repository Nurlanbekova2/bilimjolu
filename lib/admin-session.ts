import { SignJWT } from 'jose'

/* The director's session. No Node-only imports: middleware uses this file too. */
export const COOKIE_NAME = 'admin_session'
/** Signing in (password + Telegram code) is needed again only after this long without a visit. */
export const ADMIN_SESSION_SECONDS = 30 * 24 * 60 * 60
/** A visit after this long extends the session by the full period again. */
export const ADMIN_RENEW_AFTER_SECONDS = 24 * 60 * 60

export async function createAdminToken(payload: { adminId: string; login: string }): Promise<string> {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET must be configured')
  return new SignJWT({ ...payload, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_SECONDS}s`)
    .sign(new TextEncoder().encode(secret))
}
