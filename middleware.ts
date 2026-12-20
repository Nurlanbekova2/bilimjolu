import { NextResponse, type NextRequest } from 'next/server'
import { jwtVerify } from 'jose'
import { getToken } from 'next-auth/jwt'
import { ADMIN_RENEW_AFTER_SECONDS, ADMIN_SESSION_SECONDS, COOKIE_NAME, createAdminToken } from './lib/admin-session'
import { hasLocale, DEFAULT_LOCALE } from './app/i18n/config'

/** The director's session, or null when it is missing or no longer valid. */
async function adminSession(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value, secret = process.env.JWT_SECRET
  if (!token || !secret) return null
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret))
    return payload.role === 'admin' && typeof payload.adminId === 'string' ? payload : null
  } catch {
    return null
  }
}

/** Let the director through; once a day a visit extends the session, so regular use never asks to sign in again. */
async function adminNext(session: NonNullable<Awaited<ReturnType<typeof adminSession>>>) {
  const response = NextResponse.next()
  if (Date.now() / 1000 - (session.iat ?? 0) > ADMIN_RENEW_AFTER_SECONDS) {
    const token = await createAdminToken({ adminId: String(session.adminId), login: String(session.login ?? '') })
    response.cookies.set(COOKIE_NAME, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: ADMIN_SESSION_SECONDS })
  }
  return response
}

/** Is there a valid NextAuth (site user) session? */
async function hasUserSession(request: NextRequest): Promise<boolean> {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET
  if (!secret) return false
  // Behind a proxy the request protocol may not match how the cookie was set,
  // so check both the secure (__Secure-) and plain session cookie names.
  const preferSecure = request.nextUrl.protocol === 'https:'
  for (const secureCookie of [preferSecure, !preferSecure]) {
    try {
      const token = await getToken({ req: request, secret, secureCookie })
      // A token without a user id is useless to the pages, so it does not count as signed in.
      if (token?.sub) return true
    } catch {
      // try the other cookie name
    }
  }
  return false
}

/** Pages a logged-out visitor may open: registration, sign-in, admin login, payment callbacks */
const PUBLIC_PAGE_PREFIXES = ['/register', '/auth', '/admin/login', '/admin/verify', '/payment']
function isPublicPage(pathname: string): boolean {
  return PUBLIC_PAGE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

// Admin API endpoints that must stay reachable without a session (login flow)
const PUBLIC_ADMIN_API = ['/api/admin/login', '/api/admin/verify-otp', '/api/admin/logout']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── Admin API protection ────────────────────────────────────────────────────
  if (pathname.startsWith('/api/admin')) {
    if (PUBLIC_ADMIN_API.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
      return NextResponse.next()
    }
    const session = await adminSession(request)
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Требуется вход в админ-панель' },
        { status: 401 }
      )
    }
    return adminNext(session)
  }

  // ── Admin page protection: all /admin pages require authentication except login/verify ─
  if (pathname.startsWith('/admin')) {
    // Allow access to login and verify pages without token
    const isLoginOrVerify = pathname === '/admin/login' || 
                           pathname.startsWith('/admin/login/') ||
                           pathname === '/admin/verify' || 
                           pathname.startsWith('/admin/verify/')
    
    const session = await adminSession(request)
    if (isLoginOrVerify) {
      // Already signed in: a saved link to the sign-in page opens the panel at once.
      return session ? NextResponse.redirect(new URL('/admin/dashboard', request.url)) : NextResponse.next()
    }
    
    // All other admin pages require valid token
    if (!session) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin/login'
      loginUrl.search = ''
      return NextResponse.redirect(loginUrl)
    }
    return adminNext(session)
  }

  const userSession = await hasUserSession(request)

  // The page itself could not read this session (for example an old cookie was left in the
  // browser). Show the sign-in form: sending the visitor back would bounce them for ever.
  if (pathname === '/auth/login' && request.nextUrl.searchParams.has('reauth')) return NextResponse.next()

  // Returning users should never be asked to choose a role again. Their
  // account profiles determine the correct dashboard after localization.
  const localizedRoleChoice = /^\/(ru|kg|en)\/register\/?$/.test(pathname)
  if (
    userSession &&
    // /register is also the public landing page, so a signed-in user who opens it
    // on purpose sees the site (with a "My cabinet" button) instead of a redirect.
    (pathname === '/auth/register' || pathname === '/auth/login' || localizedRoleChoice)
  ) {
    const requestedCallback = pathname === '/auth/login'
      ? request.nextUrl.searchParams.get('callbackUrl')
      : null
    if (requestedCallback?.startsWith('/') && !requestedCallback.startsWith('//')) {
      const callbackUrl = new URL(requestedCallback, request.url)
      if (callbackUrl.origin === request.nextUrl.origin) {
        return NextResponse.redirect(callbackUrl)
      }
    }

    const cookieLang = request.cookies.get('lang')?.value
    const locale = hasLocale(cookieLang ?? '') ? cookieLang! : DEFAULT_LOCALE
    const dashboardUrl = request.nextUrl.clone()
    dashboardUrl.pathname = `/${locale}/dashboard`
    dashboardUrl.search = ''
    return NextResponse.redirect(dashboardUrl)
  }

  // ── Site pages require a signed-in user; logged-out visitors only see registration ──
  if (
    !pathname.startsWith('/_next') &&
    !pathname.startsWith('/api') &&
    !pathname.includes('.') &&
    !isPublicPage(pathname) &&
    !userSession
  ) {
    const registerUrl = request.nextUrl.clone()
    registerUrl.pathname = '/register'
    registerUrl.search = ''
    return NextResponse.redirect(registerUrl)
  }

  // ── Skip Next.js internals, static assets, public admin/auth/register pages ──
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/admin/login') ||
    pathname.startsWith('/admin/verify') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/payment') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/welcome') ||
    pathname.startsWith('/home') ||
    pathname.startsWith('/start') ||
    pathname.startsWith('/test') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // ── i18n locale routing ─────────────────────────────────────────────────────
  const firstSegment = pathname.split('/')[1]
  if (hasLocale(firstSegment)) {
    const response = NextResponse.next()
    response.cookies.set('lang', firstSegment, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
    return response
  }

  const cookieLang = request.cookies.get('lang')?.value
  const locale = hasLocale(cookieLang ?? '') ? cookieLang! : DEFAULT_LOCALE

  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico).*)', '/api/admin/:path*'],
}

