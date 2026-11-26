'use client'
import React from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
type Size    = 'sm' | 'md' | 'lg'

const V: Record<Variant, string> = {
  primary:   'bg-gradient-to-r from-[#7856D9] to-[#5B8DEF] text-white hover:opacity-90 shadow-md shadow-purple-200',
  secondary: 'bg-[#F1ECFF] text-[#7856D9] hover:bg-purple-100',
  ghost:     'bg-transparent text-slate-600 hover:bg-slate-100 border border-[#EEF0F8]',
  danger:    'bg-gradient-to-r from-[#F25B5B] to-[#D94444] text-white hover:opacity-90',
  success:   'bg-gradient-to-r from-[#25B987] to-[#1A9970] text-white hover:opacity-90',
}
const S: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: React.ElementType
  iconRight?: React.ElementType
  loading?: boolean
}

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconR, loading, children, className = '', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${V[variant]} ${S[size]} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      ) : Icon ? <Icon className="w-4 h-4" strokeWidth={2} /> : null}
      {children}
      {!loading && IconR ? <IconR className="w-4 h-4" strokeWidth={2} /> : null}
    </button>
  )
}
