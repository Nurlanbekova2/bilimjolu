'use client'

import Link from 'next/link'
import { LogIn, Info } from 'lucide-react'

export type StudentDataReason = 'unauthenticated' | 'not-student' | 'no-class' | 'error' | null

const TEXT: Record<Exclude<StudentDataReason, null>, { title: string; text: string }> = {
  'unauthenticated': { title: 'Войдите в кабинет', text: 'Чтобы увидеть свои данные, войдите в аккаунт ученика.' },
  'not-student':     { title: 'Профиль ученика не найден', text: 'Ваш аккаунт не связан с учеником. Обратитесь к администратору школы.' },
  'no-class':        { title: 'Вы ещё не прикреплены к классу', text: 'Администратор школы должен добавить вас в класс — после этого здесь появятся данные.' },
  'error':           { title: 'Не удалось загрузить данные', text: 'Попробуйте обновить страницу чуть позже.' },
}

/** Friendly empty-state for student pages that depend on the logged-in student */
export function StudentNotice({ reason }: { reason: Exclude<StudentDataReason, null> }) {
  const t = TEXT[reason]
  return (
    <div className="bg-white rounded-2xl border border-[#EEF0F8] p-10 text-center shadow-sm">
      <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] flex items-center justify-center mx-auto mb-4">
        {reason === 'unauthenticated' ? <LogIn className="w-5 h-5 text-[#334155]" /> : <Info className="w-5 h-5 text-[#334155]" />}
      </div>
      <div className="text-lg font-black text-[#17172F] mb-1">{t.title}</div>
      <div className="text-sm text-slate-500 mb-5">{t.text}</div>
      {reason === 'unauthenticated' && (
        <Link href="/auth/login" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b]">
          <LogIn className="w-4 h-4" /> Войти
        </Link>
      )}
      {reason === 'not-student' && (
        <Link href="/ru/link-student" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b]">
          Привязать профиль ученика
        </Link>
      )}
    </div>
  )
}

/** Fetch JSON from a student API and map 401 / reason fields to a StudentDataReason */
export async function fetchStudentData<T>(url: string): Promise<{ data: T | null; reason: StudentDataReason }> {
  try {
    console.log('[fetchStudentData] Fetching:', url)
    const res = await fetch(url)
    console.log('[fetchStudentData] Response status:', res.status)
    
    if (res.status === 401) {
      console.log('[fetchStudentData] Unauthenticated')
      return { data: null, reason: 'unauthenticated' }
    }
    
    const data = await res.json()
    console.log('[fetchStudentData] Response data:', data)
    
    if (!data.success) {
      console.log('[fetchStudentData] API returned success=false')
      return { data: null, reason: 'error' }
    }
    
    console.log('[fetchStudentData] Success, reason:', data.reason)
    return { data, reason: (data.reason as StudentDataReason) ?? null }
  } catch (err) {
    console.error('[fetchStudentData] Fetch error:', err)
    return { data: null, reason: 'error' }
  }
}
