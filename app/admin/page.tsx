'use client'

import { useState, useEffect } from 'react'
import { Search, Award, Star, MessageSquare } from 'lucide-react'

interface Student {
  id: string
  firstName: string
  lastName: string
  studentCode: string
  className: string
  xp: number
  status: string
}

export default function AdminPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [showBadgeModal, setShowBadgeModal] = useState(false)
  const [showXPModal, setShowXPModal] = useState(false)

  useEffect(() => {
    loadStudents()
  }, [])

  const loadStudents = async () => {
    try {
      const res = await fetch('/api/admin/students?all=true')
      if (res.ok) {
        const data = await res.json()
        setStudents(data.students || [])
      }
    } catch (err) {
      console.error('Failed to load students:', err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName} ${s.studentCode}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Управление учениками</h1>
        <p className="text-gray-600">Отправляйте сообщения, выдавайте значки и управляйте XP</p>
      </div>

      {/* Search */}
      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
        <input
          type="text"
          placeholder="Поиск по имени или коду..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
        />
      </div>

      {/* Students Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600"/>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(student => (
            <div key={student.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{student.firstName} {student.lastName}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500"/>
                        {student.className || 'Без класса'}
                      </span>
                      <span>Код: {student.studentCode}</span>
                      <span className="flex items-center gap-1 text-yellow-600 font-semibold">
                        <Star className="w-4 h-4"/> {student.xp} XP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedStudent(student)
                      setShowMessageModal(true)
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4"/>
                    Написать
                  </button>
                  <button
                    onClick={() => {
                      setSelectedStudent(student)
                      setShowBadgeModal(true)
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                  >
                    <Award className="w-4 h-4"/>
                    Значок
                  </button>
                  <button
                    onClick={() => {
                      setSelectedStudent(student)
                      setShowXPModal(true)
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100 transition-colors"
                  >
                    <Star className="w-4 h-4"/>
                    XP
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Ученики не найдены
            </div>
          )}
        </div>
      )}

      {/* Message Modal */}
      {showMessageModal && selectedStudent && (
        <MessageModal
          student={selectedStudent}
          onClose={() => {
            setShowMessageModal(false)
            setSelectedStudent(null)
          }}
        />
      )}

      {/* Badge Modal */}
      {showBadgeModal && selectedStudent && (
        <BadgeModal
          student={selectedStudent}
          onClose={() => {
            setShowBadgeModal(false)
            setSelectedStudent(null)
          }}
        />
      )}

      {/* XP Modal */}
      {showXPModal && selectedStudent && (
        <XPModal
          student={selectedStudent}
          onClose={() => {
            setShowXPModal(false)
            setSelectedStudent(null)
          }}
          onSuccess={loadStudents}
        />
      )}
    </div>
  )
}

// Message Modal Component
function MessageModal({ student, onClose }: { student: Student; onClose: () => void }) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const send = async () => {
    if (!subject.trim() || !message.trim()) return
    
    setSending(true)
    try {
      const res = await fetch('/api/admin/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          subject,
          message,
        })
      })

      if (res.ok) {
        alert('Сообщение отправлено!')
        onClose()
      } else {
        alert('Ошибка отправки')
      }
    } catch (err) {
      console.error(err)
      alert('Ошибка отправки')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6">
        <h2 className="text-xl font-bold mb-4">Отправить сообщение</h2>
        <p className="text-gray-600 mb-4">Ученик: {student.firstName} {student.lastName}</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Тема</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              placeholder="Например: Посещаемость"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Сообщение</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none"
              placeholder="Почему так много отсутствий?"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={send}
            disabled={sending || !subject.trim() || !message.trim()}
            className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? 'Отправка...' : 'Отправить'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}

// Badge Modal Component  
function BadgeModal({ student, onClose }: { student: Student; onClose: () => void }) {
  const [badges, setBadges] = useState<any[]>([])
  const [selectedBadge, setSelectedBadge] = useState('')
  const [loading, setLoading] = useState(true)
  const [awarding, setAwarding] = useState(false)

  useEffect(() => {
    loadBadges()
  }, [])

  const loadBadges = async () => {
    try {
      const res = await fetch('/api/admin/badges')
      if (res.ok) {
        const data = await res.json()
        setBadges(data.badges || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const award = async () => {
    if (!selectedBadge) return
    
    setAwarding(true)
    try {
      const res = await fetch('/api/admin/badges/awards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          badgeId: selectedBadge,
        })
      })

      if (res.ok) {
        alert('Значок выдан!')
        onClose()
      } else {
        alert('Ошибка выдачи значка')
      }
    } catch (err) {
      console.error(err)
      alert('Ошибка выдачи значка')
    } finally {
      setAwarding(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6">
        <h2 className="text-xl font-bold mb-4">Выдать значок</h2>
        <p className="text-gray-600 mb-4">Ученик: {student.firstName} {student.lastName}</p>

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600"/>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 mb-6">
            {badges.map(badge => (
              <button
                key={badge.id}
                onClick={() => setSelectedBadge(badge.id)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedBadge === badge.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-3xl mb-2">{badge.icon}</div>
                <div className="text-xs font-semibold truncate">{badge.name.ru || badge.name}</div>
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={award}
            disabled={awarding || !selectedBadge}
            className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {awarding ? 'Выдача...' : 'Выдать значок'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}

// XP Modal Component
function XPModal({ student, onClose, onSuccess }: { student: Student; onClose: () => void; onSuccess: () => void }) {
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [updating, setUpdating] = useState(false)

  const update = async () => {
    const xpAmount = parseInt(amount)
    if (isNaN(xpAmount) || !reason.trim()) return
    
    setUpdating(true)
    try {
      const res = await fetch('/api/admin/update-xp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          xpAmount,
          reason,
        })
      })

      if (res.ok) {
        alert('XP обновлен!')
        onSuccess()
        onClose()
      } else {
        alert('Ошибка обновления XP')
      }
    } catch (err) {
      console.error(err)
      alert('Ошибка обновления XP')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6">
        <h2 className="text-xl font-bold mb-4">Управление XP</h2>
        <p className="text-gray-600 mb-4">
          Ученик: {student.firstName} {student.lastName}<br/>
          Текущий XP: <span className="font-bold text-yellow-600">{student.xp}</span>
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Количество XP (+ или -)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 outline-none"
              placeholder="Например: 100 или -50"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Причина</label>
            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 outline-none"
              placeholder="За отличную учебу"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={update}
            disabled={updating || !amount || !reason.trim()}
            className="flex-1 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {updating ? 'Обновление...' : 'Обновить XP'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}
