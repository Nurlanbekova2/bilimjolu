'use client'

import React, { useEffect, useRef } from 'react'
import { SubjectCard } from './SubjectCard'
import { getSubjectConfig, SUBJECT_ORDER } from '@/lib/subject-config'
import type { Locale } from '@/app/i18n/config'

export interface SubjectItem {
  id: string
  code: string
  name: string
  lessonCount: number
  avgGrade: string | null
}

interface Props {
  subjects: SubjectItem[]
  locale: Locale
  lang: string
}

const HDR = {
  ru: { title: 'Мои предметы', subtitle: 'Нажмите на предмет, чтобы войти в него' },
  kg: { title: 'Менин предметтерим', subtitle: 'Предметке кирүү үчүн басыңыз' },
  en: { title: 'My Subjects', subtitle: 'Click a subject to open it' },
}

export function SubjectCardsSection({ subjects, locale, lang }: Props) {
  const gridRef = useRef<HTMLDivElement>(null)

  /* Stagger-animate on mount */
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.sc-card')
    if (!cards) return
    cards.forEach((card, i) => {
      card.style.opacity = '0'
      card.style.transform = 'translateY(32px) scale(0.96)'
      card.style.transition = 'opacity 0.5s cubic-bezier(0.16,1,0.3,1), transform 0.5s cubic-bezier(0.16,1,0.3,1)'
      setTimeout(() => {
        card.style.opacity = '1'
        card.style.transform = 'translateY(0) scale(1)'
      }, 60 + i * 65)
    })
  }, [])

  /* Sort subjects by SUBJECT_ORDER, then alphabetically */
  const sorted = [...subjects].sort((a, b) => {
    const ia = SUBJECT_ORDER.indexOf(a.code)
    const ib = SUBJECT_ORDER.indexOf(b.code)
    if (ia !== -1 && ib !== -1) return ia - ib
    if (ia !== -1) return -1
    if (ib !== -1) return 1
    return a.name.localeCompare(b.name)
  })

  /* If no DB subjects yet, show all from config as placeholders */
  const displayItems: SubjectItem[] = sorted.length > 0 ? sorted : SUBJECT_ORDER.map((code: string) => ({
    id: code, code, name: getSubjectConfig(code).names[locale],
    lessonCount: 0, avgGrade: null,
  }))

  const { title, subtitle } = HDR[locale]
  const basePath = `/${lang}/subjects`

  return (
    <section className="mt-8">
      {/* Section heading */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-black text-[#17172F]">{title}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F1ECFF] text-[#334155]">
          {displayItems.length}
        </span>
      </div>

      {/* Grid */}
      <div
        ref={gridRef}
        className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {displayItems.map((subj: SubjectItem, i: number) => {
          const config = getSubjectConfig(subj.code)
          return (
            <SubjectCard
              key={subj.id}
              config={config}
              href={`${basePath}/${subj.code}`}
              locale={locale}
              lessonCount={subj.lessonCount > 0 ? subj.lessonCount : undefined}
              avgGrade={subj.avgGrade}
              animationDelay={i * 55}
            />
          )
        })}
      </div>
    </section>
  )
}
