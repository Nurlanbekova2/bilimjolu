import { notFound } from 'next/navigation'
import { hasLocale, type Locale } from '@/app/i18n/config'

export default async function DashboardPageSimple({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-pink-800 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 shadow-2xl">
        <h1 className="text-4xl font-bold mb-4">Добро пожаловать!</h1>
        <p className="text-lg mb-4">Это упрощенная версия dashboard для диагностики.</p>
        
        <div className="space-y-4 mt-8">
          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-green-800"><strong>✓</strong> Страница загружена успешно</p>
          </div>
          
          <div className="p-4 bg-blue-50 border border-blue-200 rounded">
            <p className="text-blue-800"><strong>Язык:</strong> {lang}</p>
          </div>
          
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-yellow-800"><strong>Статус:</strong> Если вы видите эту страницу, базовый роутинг работает!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
