import { redirect } from 'next/navigation'
import { hasLocale } from '@/app/i18n/config'
import { notFound } from 'next/navigation'

// This page only redirects, so navigating to it is allowed to block.
// export const instant = false  // Отключено из-за конфликта

export default async function LocalizedTeacherRegisterPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  redirect('/register/teacher')
}
