import { redirect } from 'next/navigation'

export default function RootPage() {
  // Перенаправляем напрямую на welcome, минуя i18n
  redirect('/welcome')
}
