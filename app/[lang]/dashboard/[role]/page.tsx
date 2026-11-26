import { redirect } from 'next/navigation'
import { hasLocale } from '@/app/i18n/config'

export const instant = false

export default async function RoleRedirect({
  params,
}: {
  params: Promise<{ lang: string; role: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) redirect('/ru')
  redirect(`/${lang}/dashboard`)
}
