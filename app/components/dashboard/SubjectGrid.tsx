'use client'

import React, { useEffect, useRef } from 'react'
import { SubjectCard } from './SubjectCard'
import { getSubjectConfig, guessSubjectCode } from '@/lib/subject-config'
import type { Locale } from '@/app/i18n/config'

export interface SubjectItem {
  id: string
  code: string        // Subject.code from DB (slug)
  name: string        // resolved display name
  lessonCount: number
  avgGrade: string | null
  nextLesson: string | null
}

interface SubjectGridProps {
  subjects: SubjectItem[]
  locale: Locale
  basePath: string    // e.g. /ru/dashboard/student/subjects
}

export function SubjectGrid({ subjects, locale, basePath }: SubjectGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)

  // Stagger-reveal cards on mount
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.subject-card')
    if (!cards) return
    cards.forEach((card, i) => {
      card.style.opacity = '0'
      card.style.transform = 'translateY(28px) scale(0.96)'
      card.style.transition = 'opacity 0.5s cubic-bezier(0.16,1,0.3,1), transform 0.5s cubic-bezier(0.16,1,0.3,1)'
      setTimeout(() => {
        card.style.opacity = '1'
        card.style.transform = 'translateY(0) scale(1)'
      }, 80 + i * 70)
    })
  }, [])

  if (subjects.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EEF0F8] bg-white p-10 text-center">
        <div className="text-4xl mb-3">📚</div>
        <p className="text-sm text-slate-500">
          {locale === 'kg'
            ? 'Предметтер азырынча жок.'
            : locale === 'en'
              ? 'No subjects found.'
              : 'Предметы пока не назначены.'}
        </p>
      </div>
    )
  }

  return (
    <div
      ref={gridRef}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {subjects.map((subj, i) => {
        const code = subj.code || guessSubjectCode(subj.name)
        const config = getSubjectConfig(code)
        return (
          <SubjectCard
            key={subj.id}
            config={getSubjectConfig(code)}
            href={`${basePath}/${code}`}
            locale={locale}
            lessonCount={subj.lessonCount}
            avgGrade={subj.avgGrade}
            animationDelay={i * 60}
          />
        )
      })}
    </div>
  )
}
