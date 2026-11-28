import { NextResponse, type NextRequest } from 'next/server'
import { jwtVerify } from 'jose'
import { hasLocale, DEFAULT_LOCALE } from './app/i18n/config'

const ADMIN_COOKIE = 'admin_session'
const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'bilimjolu-fallback-secret'
)

async function isValidAdminToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, SECRET)
    return true
  } catch {
    return false
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── Admin route protection ──────────────────────────────────────────────────
  if (pathname.startsWith('/admin/dashboard') ||
      pathname.startsWith('/admin/students') ||
      pathname.startsWith('/admin/teachers') ||
      pathname.startsWith('/admin/parents') ||
      pathname.startsWith('/admin/employees') ||
      pathname.startsWith('/admin/classes') ||
      pathname.startsWith('/admin/subjects') ||
      pathname.startsWith('/admin/schedule') ||
      pathname.startsWith('/admin/attendance') ||
      pathname.startsWith('/admin/grades') ||
      pathname.startsWith('/admin/exams') ||
      pathname.startsWith('/admin/assignments') ||
      pathname.startsWith('/admin/materials') ||
      pathname.startsWith('/admin/admissions') ||
      pathname.startsWith('/admin/finance') ||
      pathname.startsWith('/admin/payments') ||
      pathname.startsWith('/admin/analytics') ||
      pathname.startsWith('/admin/announcements') ||
      pathname.startsWith('/admin/messages') ||
      pathname.startsWith('/admin/reports') ||
      pathname.startsWith('/admin/roles') ||
      pathname.startsWith('/admin/settings') ||
      pathname.startsWith('/admin/audit-log')) {
    const token = request.cookies.get(ADMIN_COOKIE)?.value
    if (!token || !(await isValidAdminToken(token))) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin'
      loginUrl.search = ''
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // ── Skip Next.js internals, static assets, public admin/auth/register pages ──
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/admin') ||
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
  matcher: ['/((?!_next|api|favicon.ico).*)'],
}
