'use client'

import React, { useEffect, useState } from 'react'
import { RefreshCw, Loader2, CheckCircle, XCircle, User } from 'lucide-react'

export default function TestStudentProfilePage() {
  const [authData, setAuthData] = useState<any>(null)
  const [profileData, setProfileData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  async function fetchData() {
    setLoading(true)
    
    // Test auth
    try {
      const authRes = await fetch('/api/test-auth')
      const authJson = await authRes.json()
      setAuthData({ status: authRes.status, ...authJson })
    } catch (err) {
      setAuthData({ error: err instanceof Error ? err.message : 'Unknown error' })
    }

    // Test profile
    try {
      const profileRes = await fetch('/api/student/profile')
      const profileJson = await profileRes.json()
      setProfileData({ status: profileRes.status, ...profileJson })
    } catch (err) {
      setProfileData({ error: err instanceof Error ? err.message : 'Unknown error' })
    }

    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Тест профиля ученика</h1>
          <p className="text-sm text-slate-400 mt-0.5">Проверка авторизации и API профиля</p>
        </div>
        <button onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-[#334155] text-white hover:bg-[#1e293b]">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      )}

      {!loading && (
        <>
          {/* Auth Status */}
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              {authData?.authenticated ? (
                <CheckCircle className="w-6 h-6 text-green-500" />
              ) : (
                <XCircle className="w-6 h-6 text-red-500" />
              )}
              <h2 className="text-lg font-black text-[#17172F]">
                Статус авторизации
              </h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex gap-2">
                <span className="font-bold text-slate-400">Авторизован:</span>
                <span className={authData?.authenticated ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                  {authData?.authenticated ? 'Да' : 'Нет'}
                </span>
              </div>
              {authData?.userId && (
                <>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">User ID:</span>
                    <span className="text-[#17172F] font-mono text-xs">{authData.userId}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">Email:</span>
                    <span className="text-[#17172F]">{authData.userEmail || '—'}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">Имя:</span>
                    <span className="text-[#17172F]">{authData.userName || '—'}</span>
                  </div>
                </>
              )}
              {authData?.error && (
                <div className="text-red-600 mt-2">Ошибка: {authData.error}</div>
              )}
            </div>
          </div>

          {/* Profile Status */}
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-6 h-6 text-blue-500" />
              <h2 className="text-lg font-black text-[#17172F]">
                Профиль ученика
              </h2>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex gap-2">
                <span className="font-bold text-slate-400">HTTP Status:</span>
                <span className={`font-bold ${
                  profileData?.status === 200 ? 'text-green-600' :
                  profileData?.status === 401 ? 'text-orange-600' :
                  profileData?.status === 404 ? 'text-red-600' :
                  'text-slate-600'
                }`}>
                  {profileData?.status || 'N/A'}
                </span>
              </div>
              
              {profileData?.status === 200 && profileData?.success && (
                <>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">Имя:</span>
                    <span className="text-[#17172F] font-semibold">{profileData.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">Код ученика:</span>
                    <span className="text-[#17172F] font-mono">{profileData.studentCode}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">XP:</span>
                    <span className="text-[#17172F] font-bold">{profileData.xp}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-slate-400">Класс:</span>
                    <span className="text-[#17172F]">{profileData.grade || '—'}</span>
                  </div>
                </>
              )}

              {profileData?.message && (
                <div className={`mt-3 p-3 rounded-lg ${
                  profileData.status === 404 ? 'bg-red-50 text-red-700' :
                  profileData.status === 401 ? 'bg-orange-50 text-orange-700' :
                  'bg-slate-50 text-slate-700'
                }`}>
                  <div className="font-bold mb-1">Сообщение:</div>
                  <div>{profileData.message}</div>
                  {profileData.userId && (
                    <div className="text-xs mt-2 opacity-70">User ID: {profileData.userId}</div>
                  )}
                </div>
              )}

              {profileData?.error && (
                <div className="text-red-600 mt-2 bg-red-50 p-3 rounded-lg">
                  <div className="font-bold mb-1">Ошибка запроса:</div>
                  <div>{profileData.error}</div>
                </div>
              )}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <h3 className="font-black text-blue-900 mb-3">Что делать?</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              {!authData?.authenticated && (
                <li>❌ <strong>Не авторизован</strong> - войдите в систему через /api/auth/signin</li>
              )}
              {authData?.authenticated && profileData?.status === 404 && (
                <li>⚠️ <strong>Профиль ученика не найден</strong> - создайте запись Student для этого User ID</li>
              )}
              {authData?.authenticated && profileData?.status === 401 && (
                <li>⚠️ <strong>Сессия невалидна</strong> - перелогиньтесь</li>
              )}
              {authData?.authenticated && profileData?.success && (
                <li>✅ <strong>Всё работает!</strong> - профиль загружается корректно</li>
              )}
            </ul>
          </div>

          {/* Raw Data */}
          <details className="bg-slate-50 rounded-2xl p-6">
            <summary className="font-bold text-slate-700 cursor-pointer">Подробные данные (JSON)</summary>
            <div className="mt-4 space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2">AUTH DATA:</div>
                <pre className="bg-white p-3 rounded-lg text-xs overflow-auto border border-slate-200">
                  {JSON.stringify(authData, null, 2)}
                </pre>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2">PROFILE DATA:</div>
                <pre className="bg-white p-3 rounded-lg text-xs overflow-auto border border-slate-200">
                  {JSON.stringify(profileData, null, 2)}
                </pre>
              </div>
            </div>
          </details>
        </>
      )}
    </div>
  )
}
