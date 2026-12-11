import { notFound } from 'next/navigation'
import { hasLocale, type Locale } from '@/app/i18n/config'
import StudentDashboard from '@/app/components/StudentDashboard'

// export const instant = false  // Отключено из-за конфликта

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return <StudentDashboard lang={lang as Locale} />
}
