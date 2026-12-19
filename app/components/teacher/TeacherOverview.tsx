'use client'

import { useState } from 'react'
import { ArrowRight, BookMarked, CalendarClock, CalendarDays, ClipboardCheck, ClipboardList, Megaphone, Newspaper, Pin, Star, Users } from 'lucide-react'
import { Badge, Card, CardTitle, Empty, PageHeader, Segmented } from './ui'
import { TEACHER_T, formatDate, type Lang } from './i18n'

export type Post = { id: string; title: string; body: string; isFeatured: boolean; publishedAt: string | null }
export type DashData = {
  teacher: { name: string; firstName: string; position: string }
  stats: { studentCount: number; classCount: number; assignmentCount: number; gradesThisWeek: number; toReview: number }
  announcements: Post[]; news: Post[]; events: Post[]
  classes: { id: string; name: string; gradeLevel: number; studentCount: number; isHomeroom: boolean; homeroomTeacher: string | null }[]
  assignments: { id: string; title: string; dueAt: string | null; className: string; subject: string; submissionCount: number }[]
}
export type TabId = 'home' | 'homeroom' | 'lessons' | 'classes' | 'journal' | 'assignments' | 'review' | 'schedule' | 'regulations' | 'feed' | 'settings'

export function TeacherOverview({ data, lang, onNav }: { data: DashData; lang: Lang; onNav: (id: TabId) => void }) {
  const t = TEACHER_T[lang]
  const { stats } = data
  const today = new Date().toLocaleDateString(lang === 'kg' ? 'ky-KG' : lang === 'en' ? 'en-GB' : 'ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })

  const tiles = [
    { label: t.statStudents, value: stats.studentCount, icon: Users },
    { label: t.statClasses, value: stats.classCount, icon: BookMarked },
    { label: t.statGradesWeek, value: stats.gradesThisWeek, icon: Star },
    { label: t.statToReview, value: stats.toReview, icon: ClipboardCheck, highlight: stats.toReview > 0 },
  ]
  const actions: { label: string; icon: typeof Users; id: TabId }[] = [
    { label: t.actGrade, icon: BookMarked, id: 'journal' },
    { label: t.actAssign, icon: ClipboardList, id: 'assignments' },
    { label: t.actReview, icon: ClipboardCheck, id: 'review' },
    { label: t.actSchedule, icon: CalendarClock, id: 'schedule' },
  ]

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-bj-navy px-6 py-7 text-white shadow-lg sm:px-9 sm:py-9">
        <div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[40px] border-white/[0.05]" />
        <div aria-hidden="true" className="absolute bottom-0 right-0 h-1.5 w-1/2 bg-gradient-to-l from-[#C4A882] to-transparent" />
        <div className="relative">
          <p className="text-sm font-semibold capitalize text-[#D4B78E]">{today}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{t.hello}{data.teacher.firstName ? `, ${data.teacher.firstName}` : ''}!</h1>
          {data.teacher.position && <p className="mt-2 text-sm text-white/70">{data.teacher.position}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            {actions.map(a => (
              <button key={a.id} type="button" onClick={() => onNav(a.id)} className="group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-2.5 text-sm font-bold transition hover:bg-white/[0.14]">
                <a.icon className="h-4 w-4 text-[#D4B78E]" />{a.label}
                <ArrowRight className="h-3.5 w-3.5 opacity-50 transition group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(tile => (
          <Card key={tile.label} className={`p-5 ${tile.highlight ? 'border-bj-warn/40 bg-bj-warn-soft' : ''}`}>
            <tile.icon className={`h-5 w-5 ${tile.highlight ? 'text-bj-warn' : 'text-bj-brass'}`} />
            <div className="mt-3 text-3xl font-black tabular-nums text-bj-ink">{tile.value}</div>
            <div className="mt-0.5 text-xs font-bold uppercase tracking-wide text-bj-muted">{tile.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <Card className="overflow-hidden">
            <CardTitle aside={<button type="button" onClick={() => onNav('classes')} className="text-xs font-bold text-bj-brass hover:underline">{t.classes} →</button>}>{t.myClassesShort}</CardTitle>
            {data.classes.length === 0 ? <Empty icon={Users} text={t.noClassesYet} /> : (
              <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.classes.map(c => (
                  <button key={c.id} type="button" onClick={() => onNav('classes')} className="rounded-xl border border-bj-line bg-bj-surface-2 p-4 text-left transition hover:-translate-y-0.5 hover:border-bj-brass/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-black text-bj-ink">{c.name}</span>
                      {c.isHomeroom && <Star className="h-4 w-4 fill-current text-bj-brass" />}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-bj-muted">{c.studentCount} {t.students}</div>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <CardTitle aside={<button type="button" onClick={() => onNav('assignments')} className="text-xs font-bold text-bj-brass hover:underline">{t.assignments} →</button>}>{t.recentAssignments}</CardTitle>
            {data.assignments.length === 0 ? <Empty icon={ClipboardList} text={t.noAssignments} /> : (
              <ul className="divide-y divide-bj-line">
                {data.assignments.map(a => (
                  <li key={a.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold text-bj-ink">{a.title}</div>
                      <div className="text-xs font-semibold text-bj-muted">{a.className} · {a.subject}</div>
                    </div>
                    <span className="hidden items-center gap-1 text-xs font-semibold text-bj-muted sm:inline-flex"><CalendarDays className="h-3.5 w-3.5" />{a.dueAt ? formatDate(a.dueAt, lang, { day: 'numeric', month: 'short', timeZone: 'UTC' }) : t.noDue}</span>
                    <Badge tone="good">{t.submitted}: {a.submissionCount}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="h-fit overflow-hidden">
          <CardTitle aside={<button type="button" onClick={() => onNav('feed')} className="text-xs font-bold text-bj-brass hover:underline">{t.feed} →</button>}>{t.announcements}</CardTitle>
          {data.announcements.length === 0 ? <Empty icon={Megaphone} text={t.nothingHere} /> : (
            <div className="space-y-3 p-4">{data.announcements.slice(0, 4).map(p => <PostCard key={p.id} post={p} lang={lang} />)}</div>
          )}
        </Card>
      </div>
    </div>
  )
}

export function PostCard({ post, lang }: { post: Post; lang: Lang }) {
  const t = TEACHER_T[lang]
  const [open, setOpen] = useState(false)
  return (
    <article className={`rounded-xl border p-4 ${post.isFeatured ? 'border-bj-brass/50 bg-bj-brass-soft/60' : 'border-bj-line bg-bj-surface'}`}>
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-bj-muted">
        {post.isFeatured && <Badge tone="brass"><Pin className="h-3 w-3" />{t.important}</Badge>}
        {formatDate(post.publishedAt, lang)}
      </div>
      <h3 className="mt-1.5 font-black leading-snug text-bj-ink">{post.title}</h3>
      {post.body && (
        <>
          <p className={`mt-1.5 text-sm leading-6 text-bj-ink-2 ${open ? 'whitespace-pre-wrap' : 'line-clamp-3'}`}>{post.body}</p>
          {post.body.length > 160 && (
            <button type="button" onClick={() => setOpen(v => !v)} className="mt-1 text-xs font-bold text-bj-brass hover:underline">{open ? t.collapse : t.readMore}</button>
          )}
        </>
      )}
    </article>
  )
}

export function SchoolFeed({ data, lang }: { data: DashData; lang: Lang }) {
  const t = TEACHER_T[lang]
  const [kind, setKind] = useState<'announcements' | 'news' | 'events'>('announcements')
  const items = data[kind]
  const Icon = kind === 'news' ? Newspaper : kind === 'events' ? CalendarClock : Megaphone
  return (
    <div>
      <PageHeader icon={Newspaper} title={t.feed} action={
        <Segmented value={kind} onChange={setKind} options={[
          { value: 'announcements', label: t.announcements, count: data.announcements.length },
          { value: 'news', label: t.news, count: data.news.length },
          { value: 'events', label: t.events, count: data.events.length },
        ]} />
      } />
      {items.length === 0 ? <Card><Empty icon={Icon} text={t.nothingHere} /></Card> : (
        <div className="grid max-w-5xl gap-3 md:grid-cols-2">{items.map(p => <PostCard key={p.id} post={p} lang={lang} />)}</div>
      )}
    </div>
  )
}
