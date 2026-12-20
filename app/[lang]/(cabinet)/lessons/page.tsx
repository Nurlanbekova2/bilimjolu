'use client'

import { useCallback, useEffect, useState } from 'react'
import { BookOpen, ExternalLink, FileText, Loader2 } from 'lucide-react'
import { useCabinet } from '../cabinet'

type Lesson = { id: string; date: string; topic: string; homework: string | null; subject: string; attendance: string | null }
type Material = { id: string; title: string; description: string | null; type: string; url: string | null; subject: string; wholeSchool: boolean; author: string; createdAt: string }

const T = {
  ru: {
    title: 'Уроки и материалы', hint: 'Темы пройденных уроков и всё, что добавили учителя и администрация.', materials: 'Материалы', topics: 'Темы уроков', all: 'Все предметы', subject: 'Предмет',
    school: 'Вся школа', noMaterials: 'Материалов пока нет', noTopics: 'Тем уроков пока нет', noClass: 'Администратор ещё не прикрепил вас к классу.', failed: 'Не удалось загрузить уроки', retry: 'Повторить', open: 'Открыть материал', homework: 'Задано',
    types: { file: 'Файл', link: 'Ссылка', video: 'Видео', presentation: 'Презентация', document: 'Документ', other: 'Текст' } as Record<string, string>,
    marks: { absent: 'НБ', late: 'Опоздание', excused: 'Уваж. причина' } as Record<string, string>,
  },
  kg: {
    title: 'Сабактар жана материалдар', hint: 'Өтүлгөн сабактардын темалары жана мугалимдер менен администрация кошкон материалдар.', materials: 'Материалдар', topics: 'Сабактын темалары', all: 'Бардык предметтер', subject: 'Предмет',
    school: 'Бүт мектеп', noMaterials: 'Азырынча материал жок', noTopics: 'Азырынча тема жок', noClass: 'Администратор сизди класска кошо элек.', failed: 'Сабактар жүктөлгөн жок', retry: 'Кайталоо', open: 'Материалды ачуу', homework: 'Берилди',
    types: { file: 'Файл', link: 'Шилтеме', video: 'Видео', presentation: 'Презентация', document: 'Документ', other: 'Текст' } as Record<string, string>,
    marks: { absent: 'НБ', late: 'Кечигүү', excused: 'Себептүү' } as Record<string, string>,
  },
  en: {
    title: 'Lessons and materials', hint: 'Topics of past lessons and everything your teachers and the school shared.', materials: 'Materials', topics: 'Lesson topics', all: 'All subjects', subject: 'Subject',
    school: 'Whole school', noMaterials: 'No materials yet', noTopics: 'No lesson topics yet', noClass: 'The administrator has not added you to a class yet.', failed: 'Could not load lessons', retry: 'Try again', open: 'Open material', homework: 'Homework',
    types: { file: 'File', link: 'Link', video: 'Video', presentation: 'Presentation', document: 'Document', other: 'Text' } as Record<string, string>,
    marks: { absent: 'Absent', late: 'Late', excused: 'Excused' } as Record<string, string>,
  },
}
const LOCALE = { ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' }

export default function LessonsPage() {
  const { lang, th } = useCabinet()
  const t = T[lang]
  const [data, setData] = useState<{ lessons: Lesson[]; materials: Material[]; noClass: boolean } | null>(null)
  const [failed, setFailed] = useState(false)
  const [subject, setSubject] = useState('')

  const load = useCallback(async () => {
    try {
      const d = await fetch(`/api/student/lessons?lang=${lang}`, { cache: 'no-store' }).then(r => r.json())
      if (!d.success) throw new Error()
      setData({ lessons: d.lessons, materials: d.materials, noClass: d.reason === 'no-class' }); setFailed(false)
    } catch { setFailed(true) }
  }, [lang])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const card = { background: th.card, border: `1px solid ${th.cardBorder}` }
  const date = (iso: string) => new Date(iso).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const subjects = [...new Set([...(data?.lessons ?? []), ...(data?.materials ?? [])].map(x => x.subject).filter(Boolean))].sort()
  const shown = subjects.includes(subject) ? subject : ''
  const lessons = (data?.lessons ?? []).filter(l => !shown || l.subject === shown)
  const materials = (data?.materials ?? []).filter(m => !shown || m.subject === shown || m.wholeSchool)
  const empty = (Icon: typeof BookOpen, text: string) => <div className="rounded-2xl px-6 py-10 text-center text-sm font-semibold" style={{ ...card, color: th.muted }}><Icon className="mx-auto mb-3 h-8 w-8 opacity-40" />{text}</div>

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-black" style={{ color: th.text }}>{t.title}</h1>
        <p className="mt-1 text-sm" style={{ color: th.muted }}>{t.hint}</p>
      </div>
      {failed ? (
        <div role="alert" className="rounded-2xl p-8 text-center text-sm font-semibold" style={{ ...card, color: th.text }}>{t.failed}
          <button type="button" onClick={() => void load()} className="ml-3 rounded-lg px-3 py-1.5 font-bold text-white" style={{ background: th.accentGrad }}>{t.retry}</button>
        </div>
      ) : !data ? <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin" style={{ color: th.muted }} /></div>
        : data.noClass ? empty(BookOpen, t.noClass) : (
          <>
            {subjects.length > 1 && (
              <div role="group" aria-label={t.subject} className="flex flex-wrap gap-2">
                {['', ...subjects].map(s => (
                  <button key={s} type="button" onClick={() => setSubject(s)} aria-pressed={shown === s} className="rounded-xl px-3.5 py-2 text-sm font-bold"
                    style={shown === s ? { background: th.accentGrad, color: 'white', border: '1px solid transparent' } : { ...card, color: th.navIdle }}>{s || t.all}</button>
                ))}
              </div>
            )}
            <section>
              <h2 className="mb-3 text-lg font-black" style={{ color: th.text }}>{t.materials}</h2>
              {materials.length === 0 ? empty(FileText, t.noMaterials) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {materials.map(m => (
                    <article key={m.id} className="flex flex-col rounded-2xl p-5" style={card}>
                      <p className="text-xs font-bold" style={{ color: th.muted }}>{t.types[m.type] ?? m.type} · {m.wholeSchool ? t.school : m.subject} · {date(m.createdAt)}</p>
                      <h3 className="mt-1.5 font-black" style={{ color: th.text }}>{m.title}</h3>
                      {m.description && <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6" style={{ color: th.text }}>{m.description}</p>}
                      {m.author && <p className="mt-2 text-xs font-semibold" style={{ color: th.muted }}>{m.author}</p>}
                      {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"><ExternalLink className="h-4 w-4" />{t.open}</a>}
                    </article>
                  ))}
                </div>
              )}
            </section>
            <section>
              <h2 className="mb-3 text-lg font-black" style={{ color: th.text }}>{t.topics}</h2>
              {lessons.length === 0 ? empty(BookOpen, t.noTopics) : (
                <ul className="overflow-hidden rounded-2xl" style={card}>
                  {lessons.map((l, i) => (
                    <li key={l.id} className="px-5 py-4" style={i ? { borderTop: `1px solid ${th.divider}` } : undefined}>
                      <p className="flex flex-wrap items-center gap-2 text-xs font-bold" style={{ color: th.muted }}>{date(l.date)} · {l.subject}
                        {l.attendance && t.marks[l.attendance] && <span className="rounded-md bg-red-500/15 px-1.5 py-0.5 text-red-500">{t.marks[l.attendance]}</span>}
                      </p>
                      <p className="mt-1 font-bold" style={{ color: th.text }}>{l.topic}</p>
                      {l.homework && <p className="mt-1 whitespace-pre-wrap break-words text-sm" style={{ color: th.muted }}>{t.homework}: {l.homework}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
    </div>
  )
}
