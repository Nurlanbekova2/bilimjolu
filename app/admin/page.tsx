'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function AdminPage() {
  const router = useRouter()

  useEffect(() => {
    // Автоматический редирект на страницу управления учениками
    router.replace('/admin/student-management')
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#334155]" />
        <p className="text-sm text-slate-500">Перенаправление...</p>
      </div>
    </div>
  )
}
