'use client'
import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  subLabel?: string
  change?: string        // e.g. "+12%" or "-3"
  changeLabel?: string   // e.g. "vs last month"
  icon: React.ElementType
  gradient: string       // Tailwind gradient string e.g. "from-[#334155] to-[#5B4AAA]"
  iconBg?: string
}

export function StatCard({
  label, value, subLabel, change, changeLabel, icon: Icon, gradient,
}: StatCardProps) {
  const positive = change ? !change.startsWith('-') : null
  const TrendIcon = positive === null ? Minus : positive ? TrendingUp : TrendingDown
  const trendColor = positive === null ? 'text-slate-400'
    : positive ? 'text-emerald-500' : 'text-red-400'

  return (
    <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group relative overflow-hidden">
      {/* Gradient accent bar */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient} opacity-80`} />

      <div className="flex items-start justify-between mb-4 mt-1">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" strokeWidth={2} />
        </div>
        {change && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${trendColor} bg-opacity-10 px-2 py-1 rounded-full bg-current`}
               style={{ background: positive ? 'rgba(37,185,135,0.08)' : positive === false ? 'rgba(242,91,91,0.08)' : 'rgba(100,100,120,0.06)' }}>
            <TrendIcon className="w-3 h-3" strokeWidth={2.5} />
            {change}
          </div>
        )}
      </div>

      <div className="text-2xl font-black text-[#17172F] tracking-tight">{value}</div>
      <div className="text-sm font-semibold text-slate-500 mt-0.5">{label}</div>
      {(subLabel || changeLabel) && (
        <div className="text-xs text-slate-400 mt-1">{subLabel ?? changeLabel}</div>
      )}
    </div>
  )
}
