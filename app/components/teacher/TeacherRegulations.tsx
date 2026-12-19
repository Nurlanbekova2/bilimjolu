'use client'

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, Info, ScrollText, ShieldAlert } from 'lucide-react'
import { Badge, Card, CardTitle, Empty, ErrorBox, PageHeader, Spinner } from './ui'
import { TEACHER_T, formatDate, type Lang } from './i18n'

type Regulation = { id: string; title: string; description: string; category: string; severity: string; className: string | null; updatedAt: string }
type Rule = { id: string; title: string; description: string; category: string }

export default function TeacherRegulations({ lang }: { lang: Lang }) {
  const t = TEACHER_T[lang]
  const [data, setData] = useState<{ regulations: Regulation[]; schoolRules: Rule[] } | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/teacher/regulations?lang=${lang}`, { cache: 'no-store' })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.message || t.loadFailed)
      setData({ regulations: json.regulations, schoolRules: json.schoolRules })
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t.loadFailed)
      setData(current => current ?? { regulations: [], schoolRules: [] })
    }
  }, [lang, t.loadFailed])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  if (!data) return <Spinner label={t.loading} />

  const severity = (s: string) => s === 'critical'
    ? { tone: 'bad' as const, label: t.sevCritical, Icon: ShieldAlert }
    : s === 'warning'
      ? { tone: 'warn' as const, label: t.sevWarning, Icon: AlertTriangle }
      : { tone: 'info' as const, label: t.sevInfo, Icon: Info }

  return (
    <div>
      <PageHeader icon={ScrollText} title={t.regulations} hint={t.regulationsHint} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={t.retry} />}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card className="overflow-hidden">
          <CardTitle aside={<Badge>{data.regulations.length}</Badge>}>{t.fromAdmin}</CardTitle>
          {data.regulations.length === 0 ? <Empty icon={ScrollText} text={t.noRegulations} /> : (
            <ul className="divide-y divide-bj-line">
              {data.regulations.map(r => {
                const sev = severity(r.severity)
                return (
                  <li key={r.id} className="flex gap-4 px-5 py-4">
                    <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${sev.tone === 'bad' ? 'bg-bj-bad-soft text-bj-bad' : sev.tone === 'warn' ? 'bg-bj-warn-soft text-bj-warn' : 'bg-bj-info-soft text-bj-info'}`}>
                      <sev.Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-black text-bj-ink">{r.title}</h3>
                        <Badge tone={sev.tone}>{sev.label}</Badge>
                        <Badge>{r.className ? `${t.forClass} ${r.className}` : t.forAllClasses}</Badge>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-bj-ink-2">{r.description}</p>
                      <p className="mt-1 text-[11px] font-semibold text-bj-muted">{formatDate(r.updatedAt, lang)}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="h-fit overflow-hidden">
          <CardTitle>{t.schoolRules}</CardTitle>
          <ol className="divide-y divide-bj-line">
            {data.schoolRules.map((rule, i) => (
              <li key={rule.id} className="flex gap-3 px-5 py-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bj-brass-soft text-xs font-black text-bj-brass">{i + 1}</span>
                <div>
                  <h3 className="text-sm font-black text-bj-ink">{rule.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-bj-ink-2">{rule.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  )
}
