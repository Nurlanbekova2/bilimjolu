import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  title?: string
  subtitle?: string
  actions?: React.ReactNode
  noPadding?: boolean
}

export function Card({ children, className = '', title, subtitle, actions, noPadding }: CardProps) {
  return (
    <div className={`bg-white rounded-2xl border border-[#EEF0F8] shadow-sm ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EEF0F8]">
          <div>
            {title && <div className="text-base font-bold text-[#17172F]">{title}</div>}
            {subtitle && <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>{children}</div>
    </div>
  )
}
