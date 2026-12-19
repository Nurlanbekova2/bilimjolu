'use client'

import { ChevronRight } from 'lucide-react'
import type { DisplaySubject } from '@/lib/subject-catalog'
import { GenericSubjectIllustration, SubjectIllustration } from './SubjectIllustration'

type Lang = 'ru' | 'kg' | 'en'
const OPEN: Record<Lang, string> = { ru: 'Подробнее', kg: 'Кеңири', en: 'Learn more' }

/**
 * Subject card in the student-cabinet style: vivid gradient, glowing animated
 * illustration, staggered entrance (.subjects-card-wrapper) and hover lift.
 */
export function AnimatedSubjectCard({ subject, lang, index, onOpen }: { subject: DisplaySubject; lang: Lang; index: number; onOpen: () => void }) {
  return (
    <div className="subjects-card-wrapper h-full" style={{ animationDelay: `${index * 55}ms` }}>
      <button
        type="button"
        onClick={onOpen}
        className="subjects-card group relative flex h-full w-full flex-col overflow-hidden rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C4A882] focus-visible:ring-offset-2"
        style={{ background: subject.cardGradient, boxShadow: `0 8px 32px ${subject.glow}` }}
      >
        <div className="pointer-events-none absolute left-1/2 top-4 h-28 w-28 -translate-x-1/2 rounded-full opacity-35 blur-2xl" style={{ background: subject.glow }} />
        <div className="relative z-10 mx-auto mt-6 h-28 w-28 shrink-0 drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
          {subject.illustration
            ? <SubjectIllustration code={subject.illustration} />
            : <GenericSubjectIllustration icon={subject.icon} accent={subject.accent} />}
        </div>
        <div className="relative z-10 flex flex-1 flex-col justify-between p-4 pt-2">
          <div>
            <h3 className="text-base font-black leading-tight text-white">{subject.names[lang]}</h3>
            <p className="mt-1 line-clamp-2 min-h-[2lh] text-xs leading-snug text-white/65">{subject.tagline[lang]}</p>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-white/55">{OPEN[lang]}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-all duration-200 group-hover:scale-110 group-hover:bg-white/35">
              <ChevronRight className="h-4 w-4 text-white" strokeWidth={2.5} />
            </span>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.1) 0%,transparent 60%)' }} />
      </button>
    </div>
  )
}
