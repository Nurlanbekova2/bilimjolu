'use client'

import { useEffect, useState } from 'react'
import { Award } from 'lucide-react'

type Entry = { id: string; amount: string; reason: string | null; createdAt: string }
const T = {
  ru: { title: 'Мои баллы', total: 'Всего', empty: 'Учителя пока не начисляли дополнительных баллов. Их дают за активность, старание и выполненные задания.' },
  kg: { title: 'Менин баллдарым', total: 'Баары', empty: 'Мугалимдер азырынча кошумча балл бере элек. Алар активдүүлүк, аракетчилдик жана аткарылган тапшырмалар үчүн берилет.' },
  en: { title: 'My points', total: 'Total', empty: 'Teachers have not given extra points yet. They are given for activity, effort and completed work.' },
}
const LOCALE: Record<string, string> = { ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' }

/** Points the student received from teachers, newest first. */
export default function PointsHistory({ lang }: { lang: string }) {
  const t = T[lang as keyof typeof T] ?? T.ru
  const [data, setData] = useState<{ xp: number; points: Entry[] } | null>(null)
  useEffect(() => {
    let ignore = false
    fetch('/api/student/points', { cache: 'no-store' }).then(r => r.json())
      .then(d => { if (!ignore && d.success) setData(d) }).catch(() => { /* the rest of the page still works */ })
    return () => { ignore = true }
  }, [])
  if (!data) return null
  return (
    <section className="mt-6 rounded-2xl border border-[#EEF0F8] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-black text-[#17172F]"><Award className="h-5 w-5 text-amber-500" />{t.title}</h2>
        <span className="rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-black text-amber-700">{t.total}: {data.xp} XP</span>
      </div>
      {data.points.length === 0 ? <p className="text-sm text-slate-500">{t.empty}</p> : (
        <ul className="divide-y divide-[#EEF0F8]">
          {data.points.map(p => (
            <li key={p.id} className="flex items-center gap-3 py-2.5">
              <span className="min-w-16 rounded-lg bg-emerald-50 px-2 py-1 text-center text-sm font-black text-emerald-700">{p.amount}</span>
              <span className="min-w-0 flex-1 text-sm font-semibold text-slate-700">{p.reason}</span>
              <span className="shrink-0 text-xs text-slate-500">{new Date(p.createdAt).toLocaleDateString(LOCALE[lang] ?? 'ru-RU', { day: 'numeric', month: 'short' })}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
