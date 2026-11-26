import React from 'react'

type BadgeVariant = 'purple' | 'blue' | 'green' | 'orange' | 'red' | 'gray' | 'cyan' | 'pink'

const STYLES: Record<BadgeVariant, string> = {
  purple: 'bg-[#F1ECFF] text-[#7856D9]',
  blue:   'bg-[#EFF4FF] text-[#5B8DEF]',
  green:  'bg-[#E8FBF5] text-[#25B987]',
  orange: 'bg-[#FFF5E6] text-[#F5A742]',
  red:    'bg-[#FEF2F2] text-[#F25B5B]',
  gray:   'bg-slate-100 text-slate-500',
  cyan:   'bg-cyan-50 text-cyan-600',
  pink:   'bg-pink-50 text-pink-500',
}

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  dot?: boolean
}

export function Badge({ children, variant = 'gray', dot }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${STYLES[variant]}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
