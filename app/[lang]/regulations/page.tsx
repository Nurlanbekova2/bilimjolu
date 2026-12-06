'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, FileText, AlertCircle, Info, AlertTriangle } from 'lucide-react'

type Regulation = {
  id: string
  title: string
  description: string
  category: string
  severity: 'info' | 'warning' | 'critical'
  isActive: boolean
  createdAt: string
  classId?: string
  className?: string
}

export default function RegulationsPage({ params }: { params: { lang: string } }) {
  const [regulations, setRegulations] = useState<Regulation[]>([])
  const [loading, setLoading] = useState(true)
  const lang = params.lang as 'ru' | 'kg' | 'en'

  const t = {
    ru: {
      title: 'Регламенты школы',
      subtitle: 'Правила и нормы поведения',
      loading: 'Загрузка...',
      empty: 'Нет активных регламентов',
      back: 'Назад',
      info: 'Информация',
      warning: 'Важно',
      critical: 'Обязательно',
    },
    kg: {
      title: 'Мектеп регламенттери',
      subtitle: 'Эрежелер жана нормалар',
      loading: 'Жүктөлүүдө...',
      empty: 'Активдүү регламенттер жок',
      back: 'Артка',
      info: 'Маалымат',
      warning: 'Маанилүү',
      critical: 'Милдеттүү',
    },
    en: {
      title: 'School Regulations',
      subtitle: 'Rules and behavioral norms',
      loading: 'Loading...',
      empty: 'No active regulations',
      back: 'Back',
      info: 'Information',
      warning: 'Important',
      critical: 'Required',
    },
  }

  const text = t[lang] || t.ru

  useEffect(() => {
    fetchRegulations()
  }, [])

  async function fetchRegulations() {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/regulations')
      const json = await res.json()
      if (json.success) {
        setRegulations(json.rules.filter((r: Regulation) => r.isActive))
      }
    } catch (error) {
      console.error('Failed to load regulations:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      default:
        return <Info className="w-5 h-5 text-blue-500" />
    }
  }

  const getSeverityBadge = (severity: string) => {
    const styles = {
      critical: 'bg-red-50 text-red-700 border-red-200',
      warning: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      info: 'bg-blue-50 text-blue-700 border-blue-200',
    }
    const labels = {
      critical: text.critical,
      warning: text.warning,
      info: text.info,
    }
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border ${styles[severity as keyof typeof styles] || styles.info}`}>
        {getSeverityIcon(severity)}
        {labels[severity as keyof typeof labels] || labels.info}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-2">
            <Link
              href={`/${lang}`}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900">{text.title}</h1>
                <p className="text-xs text-slate-500">{text.subtitle}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 mt-3">{text.loading}</p>
          </div>
        ) : regulations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">{text.empty}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {regulations.map((reg) => (
              <div
                key={reg.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {getSeverityIcon(reg.severity)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-base font-bold text-slate-900">{reg.title}</h3>
                      {getSeverityBadge(reg.severity)}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{reg.description}</p>
                    {reg.className && (
                      <div className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {reg.className}
                      </div>
                    )}
                    <div className="text-xs text-slate-400 mt-2">
                      {new Date(reg.createdAt).toLocaleDateString(
                        lang === 'kg' ? 'ky-KG' : lang === 'en' ? 'en-US' : 'ru-RU',
                        { year: 'numeric', month: 'long', day: 'numeric' }
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
