'use client'

import React, { useState, useEffect } from 'react'
import { FileText, Shield, Clock, Users, Smartphone, BookOpen, AlertCircle, Info, Loader2, Award } from 'lucide-react'
import { useParams } from 'next/navigation'

type Rule = {
  id: string
  title: { ru: string; kg: string; en: string }
  content: { ru: string; kg: string; en: string }
  icon: string
  category: string
}

const iconMap: Record<string, React.ElementType> = {
  shirt: Users,
  clock: Clock,
  users: Users,
  smartphone: Smartphone,
  'book-open': BookOpen,
  shield: Shield,
}

export default function RegulationsPage() {
  const params = useParams()
  const lang = (params?.lang as 'ru' | 'kg' | 'en') ?? 'ru'
  const [rules, setRules] = useState<Rule[]>([])
  const [loading, setLoading] = useState(true)

  const t = {
    ru: {
      title: 'Правила школы',
      subtitle: 'Регламенты и нормы поведения',
      loading: 'Загрузка...',
      empty: 'Правил пока нет',
      categories: {
        behavior: 'Поведение',
        attendance: 'Посещаемость',
        academic: 'Учеба',
        safety: 'Безопасность',
      },
    },
    kg: {
      title: 'Мектеп эрежелери',
      subtitle: 'Регламенттер жана нормалар',
      loading: 'Жүктөлүүдө...',
      empty: 'Эрежелер азырынча жок',
      categories: {
        behavior: 'Жүрүм-турум',
        attendance: 'Катышуу',
        academic: 'Окуу',
        safety: 'Коопсуздук',
      },
    },
    en: {
      title: 'School Rules',
      subtitle: 'Regulations and behavioral norms',
      loading: 'Loading...',
      empty: 'No rules yet',
      categories: {
        behavior: 'Behavior',
        attendance: 'Attendance',
        academic: 'Academic',
        safety: 'Safety',
      },
    },
  }

  const text = t[lang]

  useEffect(() => {
    fetch('/api/student/regulations')
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setRules(data.regulations || [])
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Group rules by category
  const rulesByCategory = rules.reduce((acc, rule) => {
    if (!acc[rule.category]) acc[rule.category] = []
    acc[rule.category].push(rule)
    return acc
  }, {} as Record<string, Rule[]>)

  const categoryColors: Record<string, { bg: string; color: string; border: string }> = {
    behavior: { bg: '#EFF6FF', color: '#3b82f6', border: '#3b82f620' },
    attendance: { bg: '#FEF3C7', color: '#f59e0b', border: '#f59e0b20' },
    academic: { bg: '#ECFDF5', color: '#16a34a', border: '#16a34a20' },
    safety: { bg: '#FEF2F2', color: '#ef4444', border: '#ef444420' },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-[#17172F] mb-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            {text.title}
          </h1>
          <p className="text-slate-500 text-lg">{text.subtitle}</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>{text.loading}</span>
          </div>
        ) : rules.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center shadow-lg">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-slate-300" />
            </div>
            <div className="text-lg font-bold text-slate-400 mb-2">{text.empty}</div>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(rulesByCategory).map(([category, categoryRules]) => {
              const colors = categoryColors[category] || categoryColors.behavior
              return (
                <section key={category}>
                  <h2 className="text-2xl font-black text-[#17172F] mb-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md" style={{ background: colors.bg }}>
                      <Award className="w-5 h-5" style={{ color: colors.color }} />
                    </div>
                    {text.categories[category as keyof typeof text.categories] || category}
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {categoryRules.map((rule) => {
                      const Icon = iconMap[rule.icon] || Info
                      return (
                        <div key={rule.id} 
                          className="bg-white rounded-2xl border-2 p-6 shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all group"
                          style={{ borderColor: colors.border }}>
                          
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-md"
                              style={{ background: colors.bg }}>
                              <Icon className="w-7 h-7" style={{ color: colors.color }} strokeWidth={2} />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-black text-[#17172F] mb-1 group-hover:text-[#334155] transition-colors">
                                {rule.title[lang]}
                              </h3>
                              <div className="text-xs font-bold px-2 py-1 rounded-lg inline-block" 
                                style={{ background: colors.bg, color: colors.color }}>
                                {text.categories[category as keyof typeof text.categories] || category}
                              </div>
                            </div>
                          </div>
                          
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {rule.content[lang]}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        )}

        {/* Info box */}
        <div className="mt-8 bg-gradient-to-r from-[#334155] to-[#475569] rounded-2xl p-6 shadow-xl text-white">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Info className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black mb-2">Важная информация</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Соблюдение этих правил обязательно для всех учеников. При нарушении правил могут быть применены дисциплинарные меры.
                Уважайте правила школы и друг друга!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

