import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { auth } from '@/auth'
import { hasLocale, type Locale } from '@/app/i18n/config'
import { prisma } from '@/lib/prisma'
import { getSubjectConfig, guessSubjectCode } from '@/lib/subject-config'
import { SubjectHero } from '@/app/components/dashboard/SubjectHero'
import { SubjectContent, type SubjectContentData } from '@/app/components/dashboard/SubjectContent'
import { ArrowLeft } from 'lucide-react'

// export const instant = false  // Отключено из-за конфликта

/* ── Locale copy ───────────────────────────────────────────────────────── */
const COPY: Record<Locale, {
  back: string
  backToSubjects: string
  notFound: string
  noAccess: string
}> = {
  ru: {
    back:          'Назад к предметам',
    backToSubjects:'Предметы',
    notFound:      'Предмет не найден.',
    noAccess:      'Этот предмет не назначен вам.',
  },
  kg: {
    back:          'Предметтерге кайтуу',
    backToSubjects:'Предметтер',
    notFound:      'Предмет табылган жок.',
    noAccess:      'Бул предмет сизге дайындалган эмес.',
  },
  en: {
    back:          'Back to subjects',
    backToSubjects:'Subjects',
    notFound:      'Subject not found.',
    noAccess:      'This subject is not assigned to you.',
  },
}

/* ── Helpers ───────────────────────────────────────────────────────────── */
function fmtDate(d: Date) {
  return d.toISOString().slice(0, 10)
}
function fmtTime(d: Date | null) {
  return d ? d.toISOString().slice(11, 16) : ''
}
function resolveName(raw: unknown, locale: Locale): string {
  if (!raw) return ''
  let parsed: unknown = raw
  if (typeof raw === 'string') {
    try { parsed = JSON.parse(raw) } catch { return raw }
  }
  if (typeof parsed === 'object' && parsed !== null) {
    const n = parsed as Record<string, unknown>
    return String(n[locale] ?? n.ru ?? n.kg ?? n.en ?? '')
  }
  return String(parsed ?? '')
}

/* ── Page ──────────────────────────────────────────────────────────────── */
export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  // Per-user page (auth + DB): render at request time.
  await connection()
  const { lang, slug } = await params

  if (!hasLocale(lang)) redirect('/ru')
  const locale = lang as Locale
  const copy = COPY[locale]

  const session = await auth()
  if (!session?.user?.id) {
    redirect(
      `/auth/login?reauth=1&callbackUrl=${encodeURIComponent(`/${lang}/dashboard/student/subjects/${slug}`)}`
    )
  }

  /* ── Resolve student ─────────────────────────────────────────────────── */
  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    select: {
      id: true,
      classEnrollments: {
        where: { status: 'active' },
        select: { classId: true },
      },
    },
  })

  if (!student) redirect(`/${lang}/dashboard/student`)

  const classIds = student.classEnrollments.map((e: { classId: string }) => e.classId)

  /* ── Find the subject by code (slug) ─────────────────────────────────── */
  // The slug may be a known config key (biology) or a DB code.
  // Try exact DB code match first; fall back to guessing from name.
  const classSubject = await prisma.classSubject.findFirst({
    where: {
      classId: { in: classIds },
      subject: { code: slug },
    },
    select: {
      id: true,
      subject: { select: { id: true, code: true, name: true } },
    },
  })

  // If no exact code match, try to find by guessing from subject names
  let resolvedClassSubjectId: string
  let subjectName: string
  let subjectCode: string

  if (classSubject) {
    resolvedClassSubjectId = classSubject.id
    subjectName = resolveName(classSubject.subject.name, locale)
    subjectCode = classSubject.subject.code
  } else {
    // Find any matching subject whose guessed code equals the slug
    const allClassSubjects = await prisma.classSubject.findMany({
      where: { classId: { in: classIds } },
      select: {
        id: true,
        subject: { select: { id: true, code: true, name: true } },
      },
    })
    const match = allClassSubjects.find((cs: { id: string; subject: { id: string; code: string; name: unknown } }) => {
      const name = resolveName(cs.subject.name, locale)
      return guessSubjectCode(name) === slug || cs.subject.code === slug
    })
    if (!match) notFound()
    resolvedClassSubjectId = match.id
    subjectName = resolveName(match.subject.name, locale)
    subjectCode = match.subject.code
  }

  /* ── Fetch subject data in parallel ─────────────────────────────────── */
  const resolvedCode = slug || guessSubjectCode(subjectName)
  const config = getSubjectConfig(resolvedCode)

  const [lessons, assignments, grades, attendance] = await Promise.all([
    prisma.lesson.findMany({
      where: { classSubjectId: resolvedClassSubjectId },
      orderBy: [{ lessonDate: 'desc' }, { startTime: 'asc' }],
      take: 60,
      select: {
        id: true,
        lessonDate: true,
        startTime: true,
        endTime: true,
        topic: true,
        homeworkSummary: true,
        status: true,
      },
    }),
    prisma.assignment.findMany({
      where: {
        classSubjectId: resolvedClassSubjectId,
        isPublished: true,
      },
      orderBy: { dueAt: 'desc' },
      take: 40,
      select: {
        id: true,
        title: true,
        description: true,
        dueAt: true,
        submissions: {
          where: { studentId: student.id },
          select: { id: true },
          take: 1,
        },
      },
    }),
    prisma.grade.findMany({
      where: {
        studentId: student.id,
        classSubjectId: resolvedClassSubjectId,
      },
      orderBy: { gradedAt: 'desc' },
      take: 40,
      select: {
        id: true,
        valueDisplay: true,
        comment: true,
        gradedAt: true,
      },
    }),
    prisma.attendance.findMany({
      where: {
        studentId: student.id,
        lesson: { classSubjectId: resolvedClassSubjectId },
      },
      orderBy: { lesson: { lessonDate: 'desc' } },
      take: 60,
      select: {
        id: true,
        status: true,
        lateMinutes: true,
        reason: true,
        lesson: { select: { lessonDate: true, topic: true } },
      },
    }),
  ])

  /* ── Shape data for client component ────────────────────────────────── */
  const data: SubjectContentData = {
    lessons: lessons.map((l: { id: string; lessonDate: Date; startTime: Date | null; endTime: Date | null; topic: string | null; homeworkSummary: string | null; status: string }) => ({
      id:        l.id,
      date:      fmtDate(l.lessonDate),
      startTime: fmtTime(l.startTime),
      endTime:   fmtTime(l.endTime),
      topic:     l.topic ?? '',
      homework:  l.homeworkSummary ?? '',
      status:    l.status,
    })),
    assignments: assignments.map((a: { id: string; title: string; description: string | null; dueAt: Date | null; submissions: { id: string }[] }) => ({
      id:          a.id,
      title:       a.title,
      description: a.description ?? '',
      dueDate:     a.dueAt ? fmtDate(a.dueAt) : '',
      submitted:   a.submissions.length > 0,
    })),
    grades: grades.map((g: { id: string; valueDisplay: string; comment: string | null; gradedAt: Date }) => ({
      id:      g.id,
      value:   g.valueDisplay,
      comment: g.comment ?? '',
      date:    fmtDate(g.gradedAt),
    })),
    attendance: attendance.map((a: { id: string; status: string; lateMinutes: number | null; reason: string | null; lesson: { lessonDate: Date; topic: string | null } }) => ({
      id:          a.id,
      date:        fmtDate(a.lesson.lessonDate),
      status:      a.status,
      topic:       a.lesson.topic ?? '',
      lateMinutes: a.lateMinutes,
    })),
  }

  /* ── Subject tagline ─────────────────────────────────────────────────── */
  const tagline = config.tagline[locale]

  /* ── Breadcrumb labels ───────────────────────────────────────────────── */
  const subjectsPath = `/${lang}/dashboard/student/subjects`
  const dashPath     = `/${lang}/dashboard/student`

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <main
      className="subject-page-enter min-h-screen px-4 py-8 sm:px-8"
      style={{ background: '#F7F8FC' }}
    >
      <div className="mx-auto max-w-4xl">

        {/* Breadcrumb nav */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 mb-5 flex-wrap">
          <Link
            href={dashPath}
            className="font-medium hover:text-[#334155] transition-colors"
          >
            {locale === 'kg' ? 'Кабинет' : locale === 'en' ? 'Dashboard' : 'Кабинет'}
          </Link>
          <span>/</span>
          <Link
            href={subjectsPath}
            className="font-medium hover:text-[#334155] transition-colors"
          >
            {copy.backToSubjects}
          </Link>
          <span>/</span>
          <span
            className="font-semibold"
            style={{ color: config.colors.primary }}
          >
            {subjectName || config.names[locale]}
          </span>
        </nav>

        {/* Hero */}
        <div className="mb-6">
          <SubjectHero
            config={config}
            title={subjectName || config.names[locale]}
            subtitle={tagline}
          >
            {/* Back link inside hero */}
            <Link
              href={subjectsPath}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all duration-200 hover:opacity-80"
              style={{
                background: 'rgba(255,255,255,0.25)',
                backdropFilter: 'blur(8px)',
                color: config.code === 'informatics' ? config.colors.text : config.colors.primary,
                border: `1px solid ${config.colors.primary}30`,
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.5} />
              {copy.back}
            </Link>
          </SubjectHero>
        </div>

        {/* Content: tabbed lessons / assignments / grades / attendance */}
        <SubjectContent
          config={config}
          data={data}
          locale={locale}
        />

      </div>
    </main>
  )
}
