'use client'

import React, { useState } from 'react'
import { Settings, Save, Loader2, School, Bell, Globe, Shield } from 'lucide-react'

export default function SettingsPage() {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)
  const [form, setForm]     = useState({
    schoolName: 'Bilimjolu', schoolCity: 'Бишкек', schoolPhone: '', schoolEmail: '',
    defaultLocale: 'ru', enableNotifications: true, enableTelegram: true,
  })

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Настройки</h1>
        <p className="text-sm text-slate-400 mt-0.5">Параметры системы</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* School info */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <School className="w-4 h-4 text-[#7856D9]" />
            <h2 className="text-sm font-black text-[#17172F]">Данные школы</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'schoolName', label: 'Название школы', placeholder: 'Bilimjolu' },
              { key: 'schoolCity', label: 'Город',          placeholder: 'Бишкек' },
              { key: 'schoolPhone', label: 'Телефон',       placeholder: '+996 XXX XXXXXX' },
              { key: 'schoolEmail', label: 'Email',         placeholder: 'info@bilimjolu.kg' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">{label}</label>
                <input
                  value={form[key as keyof typeof form] as string}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#7856D9]/40 transition-colors"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Locale */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-[#7856D9]" />
            <h2 className="text-sm font-black text-[#17172F]">Язык и региональные настройки</h2>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Язык по умолчанию</label>
            <select value={form.defaultLocale} onChange={e => setForm(f => ({ ...f, defaultLocale: e.target.value }))}
              className="px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#7856D9]/40 min-w-[200px]">
              <option value="ru">Русский</option>
              <option value="ky">Кыргызча</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-[#7856D9]" />
            <h2 className="text-sm font-black text-[#17172F]">Уведомления</h2>
          </div>
          <div className="space-y-3">
            {[
              { key: 'enableNotifications', label: 'Системные уведомления',  desc: 'Уведомления внутри системы' },
              { key: 'enableTelegram',       label: 'Telegram-уведомления',   desc: 'Отправка сообщений через Telegram-бот' },
            ].map(({ key, label, desc }) => (
              <label key={key} className="flex items-center justify-between p-3 rounded-xl bg-[#F7F8FC] cursor-pointer hover:bg-[#F3EFFF] transition-colors">
                <div>
                  <div className="text-sm font-semibold text-slate-700">{label}</div>
                  <div className="text-xs text-slate-400">{desc}</div>
                </div>
                <input type="checkbox" checked={form[key as keyof typeof form] as boolean}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))}
                  className="w-4 h-4 rounded accent-[#7856D9]" />
              </label>
            ))}
          </div>
        </div>

        {/* Security info */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-[#7856D9]" />
            <h2 className="text-sm font-black text-[#17172F]">Безопасность</h2>
          </div>
          <div className="text-xs text-slate-400 space-y-1">
            <p>• Вход администратора — через email + OTP в Telegram</p>
            <p>• Вход пользователей — через Google OAuth</p>
            <p>• Сессии хранятся в JWT-токенах (8ч для админа, 30 дней для пользователей)</p>
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#7856D9] text-white hover:bg-[#6a4cc7] disabled:opacity-60 transition-colors shadow-md shadow-purple-900/20">
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Сохранение...</> : <><Save className="w-4 h-4" /> Сохранить</>}
        </button>
        {saved && <p className="text-sm text-[#16a34a] font-semibold">✅ Настройки сохранены</p>}
      </form>
    </div>
  )
}
