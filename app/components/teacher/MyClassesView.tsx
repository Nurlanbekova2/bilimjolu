'use client'

import { useEffect, useState } from 'react'
import { BookOpen, Users, Loader2, GraduationCap, RefreshCw } from 'lucide-react'

interface Student {
  id: string
  name: string
  email: string | null
  studentCode: string | null
  enrolledAt: string
}

interface Subject {
  id: string
  name: string
  teacherName: string
}

interface AcademicYear {
  id: string
  name: string
  startDate: string
  endDate: string
}

interface HomeroomClass {
  id: string
  name: string
  gradeLevel: number
  academicYear: AcademicYear
  students: Student[]
  subjects: Subject[]
}

interface TeacherData {
  id: string
  name: string
}

interface TeachingSubject {
  classId: string
  className: string
  subjectId: string
  subjectName: string
}

export default function MyClassesView() {
  const [loading, setLoading] = useState(true)
  const [teacher, setTeacher] = useState<TeacherData | null>(null)
  const [homeroomClass, setHomeroomClass] = useState<HomeroomClass | null>(null)
  const [teachingSubjects, setTeachingSubjects] = useState<TeachingSubject[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const res = await fetch('/api/teacher/my-classes')
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Не удалось загрузить классы')
      setTeacher(data.teacher)
      setHomeroomClass(data.homeroomClass)
      setTeachingSubjects(data.teachingSubjects || [])
      setError('')
    } catch (error) {
      console.error('Error fetching class:', error)
      setError(error instanceof Error ? error.message : 'Не удалось загрузить классы')
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 gap-3 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-sm font-semibold">Загрузка...</span>
      </div>
    )
  }

  if (error) {
    return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
      <p className="font-semibold">{error}</p>
      <button type="button" onClick={() => void fetchData()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-sm"><RefreshCw className="h-4 w-4"/>Повторить загрузку</button>
    </div>
  }

  if (!homeroomClass) {
    return (
      <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-20 text-center shadow-lg">
        <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-3" />
        <div className="text-lg font-bold text-slate-400">Вы не являетесь классным руководителем</div>
        <p className="text-sm text-slate-400 mt-2">Обратитесь к администратору если это ошибка</p>
        
        {teachingSubjects.length > 0 && (
          <div className="mt-8 p-4 bg-blue-50 rounded-xl">
            <div className="text-sm font-semibold text-blue-900 mb-2">Вы преподаете:</div>
            <div className="text-xs text-blue-700 space-y-1">
              {teachingSubjects.map((ts, idx) => (
                <div key={idx}>{ts.subjectName} - {ts.className}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#334155] to-[#5B8DEF] rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-sm font-semibold text-white/80 mb-1">Классный руководитель</div>
            <h1 className="text-3xl font-black">{homeroomClass.name}</h1>
            <p className="text-sm text-white/90 mt-2">
              {teacher?.name} · {homeroomClass.academicYear.name}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-3xl font-black">{homeroomClass.students.length}</div>
              <div className="text-xs text-white/80">учеников</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-black text-[#17172F]">{homeroomClass.students.length}</div>
              <div className="text-xs text-slate-400">Учеников в классе</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-black text-[#17172F]">{homeroomClass.subjects.length}</div>
              <div className="text-xs text-slate-400">Предметов</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-black text-[#17172F]">{homeroomClass.gradeLevel}</div>
              <div className="text-xs text-slate-400">Класс</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Subjects */}
        <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-6 shadow-lg">
          <h3 className="text-lg font-black text-[#17172F] mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#334155]" />
            Расписание предметов
          </h3>
          <div className="space-y-2">
            {homeroomClass.subjects.map((subject) => (
              <div
                key={subject.id}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border border-[#EEF0F8] hover:border-[#334155]/20 transition-all"
              >
                <div className="font-semibold text-sm text-[#334155]">{subject.name}</div>
                <div className="text-xs text-slate-400 mt-1">{subject.teacherName}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Students list */}
        <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-[#EEF0F8] shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border-b-2 border-[#EEF0F8]">
            <h3 className="text-lg font-black text-[#17172F] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#334155]" />
              Список учеников
            </h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            {homeroomClass.students.map((student, idx) => {
              const avatarColors = ['#334155', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#3b82f6']
              const color = avatarColors[(student.name?.charCodeAt(0) || 0) % avatarColors.length]
              const initials = student.name?.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?'
              
              return (
                <div
                  key={student.id}
                  className="px-6 py-4 border-b border-[#EEF0F8] last:border-0 hover:bg-gradient-to-r hover:from-[#F7F8FC] hover:to-transparent transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-sm font-bold text-slate-400 w-8">
                      {idx + 1}.
                    </div>
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shadow-md"
                      style={{ background: color }}
                    >
                      {initials}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-[#17172F] group-hover:text-[#334155] transition-colors">
                        {student.name}
                      </div>
                      {student.studentCode && (
                        <div className="text-xs text-slate-400 mt-0.5">
                          Код: {student.studentCode}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
