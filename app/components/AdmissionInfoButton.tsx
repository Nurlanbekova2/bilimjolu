'use client'

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import { Phone, X } from 'lucide-react'
import type { Locale } from '@/app/i18n/config'
import { SCHOOL_PHONE } from '@/lib/school-contact'

const COPY: Record<Locale, {
  title: string
  description: string
  grades: string
  values: string
  contact: string
  call: string
  apply: string
  close: string
}> = {
  ru: {
    title: 'Билим жолу мектеби',
    description: 'Частная школа с обучением на кыргызском языке и занятиями по методике АЭМ.',
    grades: '1–11 классы. Выпускникам выдаётся диплом.',
    values: 'Помогаем детям стать образованными, воспитанными и патриотичными людьми, уважающими родной язык и национальные ценности.',
    contact: 'Позвоните нам, чтобы узнать о поступлении',
    call: 'Позвонить',
    apply: 'Подать заявку',
    close: 'Закрыть',
  },
  kg: {
    title: 'Билим жолу мектеби',
    description: 'Кыргыз тилинде билим берген жеке мектеп. Сабактар АЭМ методикасы менен өтөт.',
    grades: '1–11-класстар. Бүтүрүүчүлөргө диплом берилет.',
    values: 'Балдарды билимдүү, адептүү жана мекенчил инсан кылып тарбиялап, эне тилди жана улуттук баалуулуктарды урматтоого үйрөтөбүз.',
    contact: 'Кабыл алуу тууралуу билүү үчүн чалыңыз',
    call: 'Чалуу',
    apply: 'Арыз берүү',
    close: 'Жабуу',
  },
  en: {
    title: 'Bilim Jolu School',
    description: 'A private school teaching in Kyrgyz, with lessons following the AEM methodology.',
    grades: 'Grades 1–11. Graduates receive a diploma.',
    values: 'We help students grow into educated, respectful, and patriotic people who value their language and national heritage.',
    contact: 'Call us to learn about admissions',
    call: 'Call',
    apply: 'Apply now',
    close: 'Close',
  },
}

export default function AdmissionInfoButton({
  locale,
  children,
  className,
  style,
  ariaLabel,
  title,
}: {
  locale: Locale
  children: ReactNode
  className: string
  style?: CSSProperties
  ariaLabel?: string
  title?: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const text = COPY[locale]

  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        className={`${className} cursor-pointer`}
        style={style}
        aria-label={ariaLabel}
        title={title}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        {children}
      </button>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={event => {
            if (event.target === event.currentTarget) setIsOpen(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="admission-info-title"
            className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={text.close}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              autoFocus
            >
              <X className="h-5 w-5" />
            </button>
            <div className="pr-10">
              <h2 id="admission-info-title" className="text-2xl font-black text-[#1A2744]">
                {text.title}
              </h2>
              <p className="mt-4 leading-relaxed text-slate-700">{text.description}</p>
              <p className="mt-2 font-semibold text-[#1A2744]">{text.grades}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{text.values}</p>
            </div>

            <div className="mt-6 rounded-2xl bg-[#FAF8F5] p-4 sm:p-5">
              <p className="text-sm font-semibold text-slate-600">{text.contact}</p>
              <a
                href={`tel:${SCHOOL_PHONE.replace(/\s/g, '')}`}
                className="mt-1 inline-flex items-center gap-2 text-2xl font-black text-[#1A2744] hover:text-[#8B6F47]"
              >
                <Phone className="h-5 w-5 flex-shrink-0" />
                <span>{SCHOOL_PHONE}</span>
              </a>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={`tel:${SCHOOL_PHONE.replace(/\s/g, '')}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1A2744] px-5 py-3 font-bold text-white transition hover:bg-[#243358]"
              >
                <Phone className="h-4 w-4" />
                {text.call}
              </a>
              <Link
                href="/register/student"
                onClick={() => setIsOpen(false)}
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#E2D9CB] px-5 py-3 text-center font-bold text-[#1A2744] transition hover:bg-[#FAF8F5]"
              >
                {text.apply}
              </Link>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
