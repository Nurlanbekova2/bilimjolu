'use client'

import type { ElementType, ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react'

/* Shared building blocks for the teacher cabinet. Colours come from the
   bj-* theme tokens in globals.css, so light/dark mode needs no overrides. */

export const inputCls =
  'w-full rounded-xl border border-bj-line bg-bj-surface px-3.5 py-2.5 text-sm text-bj-ink placeholder:text-bj-muted outline-none transition focus:border-bj-brass focus:ring-2 focus:ring-bj-brass/20 disabled:opacity-60'

export function PageHeader({ icon: Icon, title, hint, action }: { icon: ElementType; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-4">
        <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-bj-navy text-[#F4ECDF] shadow-sm">
          <Icon className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-bj-ink sm:text-[1.7rem]">{title}</h1>
          {hint && <p className="mt-1 max-w-2xl text-sm leading-6 text-bj-ink-2">{hint}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

export function Card({ children, className = '', as: Tag = 'section' }: { children: ReactNode; className?: string; as?: ElementType }) {
  return <Tag className={`rounded-2xl border border-bj-line bg-bj-surface shadow-[0_1px_2px_rgba(26,39,68,0.04)] ${className}`}>{children}</Tag>
}

export function CardTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bj-line px-5 py-4">
      <h2 className="text-[15px] font-black text-bj-ink">{children}</h2>
      {aside}
    </div>
  )
}

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className="text-xs font-bold uppercase tracking-wide text-bj-muted">{label}</span>
      {children}
    </label>
  )
}

type ButtonTone = 'primary' | 'secondary' | 'ghost' | 'danger'
const tones: Record<ButtonTone, string> = {
  primary: 'bj-active bg-bj-navy text-white hover:bg-bj-navy-2 shadow-sm',
  secondary: 'border border-bj-line bg-bj-surface text-bj-ink hover:border-bj-brass/60 hover:bg-bj-surface-2',
  ghost: 'text-bj-ink-2 hover:bg-bj-surface-2 hover:text-bj-ink',
  danger: 'text-bj-bad hover:bg-bj-bad-soft',
}

export function Button({ tone = 'primary', loading, icon: Icon, children, className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: ButtonTone; loading?: boolean; icon?: ElementType }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]} ${className}`}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-bj-muted">
      <Loader2 className="h-5 w-5 animate-spin" />
      {label && <span className="text-sm font-semibold">{label}</span>}
    </div>
  )
}

export function ErrorBox({ message, onRetry, retryLabel }: { message: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-bj-bad/30 bg-bj-bad-soft px-4 py-3 text-sm text-bj-bad">
      <span className="flex items-center gap-2 font-semibold"><AlertCircle className="h-4 w-4 shrink-0" />{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-lg bg-bj-surface px-3 py-1.5 font-bold text-bj-ink shadow-sm">
          <RefreshCw className="h-3.5 w-3.5" />{retryLabel}
        </button>
      )}
    </div>
  )
}

export function SuccessBox({ message }: { message: string }) {
  return (
    <div role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-bj-good/30 bg-bj-good-soft px-4 py-3 text-sm font-semibold text-bj-good">
      <CheckCircle2 className="h-4 w-4 shrink-0" />{message}
    </div>
  )
}

export function Empty({ icon: Icon, text }: { icon: ElementType; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bj-surface-2 text-bj-muted"><Icon className="h-6 w-6" /></span>
      <p className="max-w-sm text-sm font-semibold text-bj-muted">{text}</p>
    </div>
  )
}

type BadgeTone = 'neutral' | 'good' | 'warn' | 'bad' | 'info' | 'brass'
const badgeTones: Record<BadgeTone, string> = {
  neutral: 'bg-bj-surface-2 text-bj-ink-2 border-bj-line',
  good: 'bg-bj-good-soft text-bj-good border-transparent',
  warn: 'bg-bj-warn-soft text-bj-warn border-transparent',
  bad: 'bg-bj-bad-soft text-bj-bad border-transparent',
  info: 'bg-bj-info-soft text-bj-info border-transparent',
  brass: 'bg-bj-brass-soft text-bj-brass border-transparent',
}
export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold ${badgeTones[tone]}`}>{children}</span>
}

/** Colour of a 1–5 grade chip. */
export function gradeTone(value: string): BadgeTone {
  const n = Number(value)
  if (n >= 5) return 'good'
  if (n === 4) return 'info'
  if (n === 3) return 'warn'
  if (n > 0) return 'bad'
  return 'neutral'
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[] }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-bj-line bg-bj-surface-2 p-1">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-bold transition ${value === o.value ? 'bg-bj-surface text-bj-ink shadow-sm' : 'text-bj-muted hover:text-bj-ink'}`}
        >
          {o.label}{typeof o.count === 'number' && <span className="ml-1.5 text-xs opacity-60">{o.count}</span>}
        </button>
      ))}
    </div>
  )
}
