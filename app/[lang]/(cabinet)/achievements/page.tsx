'use client'

import React, { useEffect, useState } from 'react'
import { Trophy, Star, Award, Target, Zap, Shield, Crown, Sparkles, Lock, Check, Loader2 } from 'lucide-react'
import { useParams } from 'next/navigation'
import { BadgeIcon } from '@/components/BadgeIcon'
import { pickText } from '@/lib/content'

interface Badge {
  id: string
  name: unknown
  description: unknown
  icon: string
  color: string
  earned: boolean
  awardedAt?: string
  note?: string
}

export default function AchievementsPage() {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'ru'
  const [badges, setBadges] = useState<Badge[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Загружаем все доступные значки
    Promise.all([
      fetch('/api/student/badges').then(r => r.json()),
      fetch('/api/student/achievements').then(r => r.json()),
    ]).then(([badgesData, achievementsData]) => {
      const allBadges = badgesData.badges || []
      const earned = new Set((achievementsData.achievements || []).map((a: { id: string }) => a.id))
      
      setBadges(allBadges.map((b: { id: string; name: string; description: string }) => ({
        ...b,
        earned: earned.has(b.id),
        awardedAt: (achievementsData.achievements || []).find((a: { id: string; awardedAt?: string }) => a.id === b.id)?.awardedAt,
        note: (achievementsData.achievements || []).find((a: { id: string; note?: string }) => a.id === b.id)?.note,
      })))
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }, [])

  const earnedBadges = badges.filter(b => b.earned)
  const lockedBadges = badges.filter(b => !b.earned)

  const stats = [
    { label: 'Всего значков', value: badges.length, icon: Trophy, color: '#f59e0b', bg: '#FEF3C7' },
    { label: 'Получено', value: earnedBadges.length, icon: Star, color: '#16a34a', bg: '#ECFDF5' },
    { label: 'Осталось', value: lockedBadges.length, icon: Lock, color: '#94a3b8', bg: '#F1F5F9' },
    { 
      label: 'Прогресс', 
      value: badges.length ? `${Math.round((earnedBadges.length / badges.length) * 100)}%` : '0%',
      icon: Target, 
      color: '#3b82f6', 
      bg: '#EFF6FF' 
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-[#17172F] mb-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#f97316] flex items-center justify-center shadow-lg">
              <Trophy className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            Достижения
          </h1>
          <p className="text-slate-500 text-lg">Ваши награды и значки за успехи в учёбе</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Загрузка достижений...</span>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110" style={{ background: bg }}>
                    <Icon className="w-6 h-6" style={{ color }} strokeWidth={2.5} />
                  </div>
                  <div className="text-4xl font-black text-[#17172F] mb-1">{value}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">{label}</div>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            {badges.length > 0 && (
              <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-6 shadow-lg mb-8">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-black text-[#17172F]">Общий прогресс</span>
                  <span className="text-sm font-black text-[#334155]">
                    {earnedBadges.length} / {badges.length}
                  </span>
                </div>
                <div className="h-4 bg-gradient-to-r from-slate-100 to-slate-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#f59e0b] to-[#f97316] transition-all duration-500 rounded-full shadow-lg"
                    style={{ width: `${badges.length ? (earnedBadges.length / badges.length) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}

            {/* Earned Badges */}
            {earnedBadges.length > 0 && (
              <section className="mb-10">
                <h2 className="text-2xl font-black text-[#17172F] mb-5 flex items-center gap-3">
                  <Star className="w-6 h-6 text-[#f59e0b] fill-[#f59e0b]" />
                  Полученные значки
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {earnedBadges.map((badge) => (
                    <div key={badge.id} 
                      className="relative bg-white rounded-2xl border-2 border-[#EEF0F8] p-6 shadow-lg hover:shadow-2xl hover:scale-105 transition-all group overflow-hidden">
                      {/* Glow effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                        style={{ background: `radial-gradient(circle at 50% 0%, ${badge.color}15, transparent 70%)` }} />
                      
                      {/* Badge icon */}
                      <div className="relative flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg"
                          style={{ background: badge.color }}>
                          <BadgeIcon icon={badge.icon} className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-black text-[#17172F] mb-1 group-hover:text-[#334155] transition-colors">
                            {pickText(badge.name, lang)}
                          </h3>
                          {badge.awardedAt && (
                            <p className="text-xs text-slate-400 font-semibold">
                              {new Date(badge.awardedAt).toLocaleDateString('ru-RU', { 
                                day: 'numeric', 
                                month: 'long', 
                                year: 'numeric' 
                              })}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#16a34a] to-[#22c55e] shadow-lg">
                          <Check className="w-5 h-5 text-white" strokeWidth={3} />
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {pickText(badge.description, lang)}
                      </p>
                      
                      {badge.note && (
                        <div className="mt-3 pt-3 border-t border-[#EEF0F8]">
                          <p className="text-xs text-slate-500 italic">{badge.note}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Locked Badges */}
            {lockedBadges.length > 0 && (
              <section>
                <h2 className="text-2xl font-black text-[#17172F] mb-5 flex items-center gap-3">
                  <Lock className="w-6 h-6 text-slate-400" />
                  Доступные значки
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {lockedBadges.map((badge) => (
                    <div key={badge.id} 
                      className="relative bg-white rounded-2xl border-2 border-dashed border-slate-200 p-6 shadow-sm hover:shadow-md transition-all opacity-70 hover:opacity-100 group">
                      {/* Badge icon */}
                      <div className="flex items-center gap-4 mb-4">
                        <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                          <BadgeIcon icon={badge.icon} className="w-8 h-8 text-slate-300" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-2xl">
                            <Lock className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-black text-slate-400 mb-1">
                            {pickText(badge.name, lang)}
                          </h3>
                          <p className="text-xs text-slate-300 font-semibold">Не получен</p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {pickText(badge.description, lang)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {badges.length === 0 && (
              <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center shadow-lg">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-slate-300" />
                </div>
                <div className="text-lg font-bold text-slate-400 mb-2">Значков пока нет</div>
                <div className="text-sm text-slate-300">Администратор добавит значки для получения</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

