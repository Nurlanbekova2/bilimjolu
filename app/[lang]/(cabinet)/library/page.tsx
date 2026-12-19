'use client'

import React, { useEffect, useState } from 'react'
import { Book, BookOpen, Search, Filter, Clock, FileText, BookCopy, GraduationCap } from 'lucide-react'
import { useParams } from 'next/navigation'
import { pickText } from '@/lib/content'

interface BookItem {
  id: string
  title: string
  author: string | null
  description: string | null
  gradeLevel: number | null
  publishYear: number | null
  coverUrl: string | null
  fileUrl: string | null
  totalCopies: number
  availableCopies: number
  subject: { code: string; name: unknown } | null
}

const ALL = '__all__'

export default function LibraryPage() {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'ru'
  const [books, setBooks] = useState<BookItem[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(ALL)
  const [selectedGrade, setSelectedGrade] = useState(ALL)

  useEffect(() => {
    let ignore = false
    fetch('/api/library').then(r => r.json())
      .then(d => { if (!ignore) { setBooks(d.books ?? []); setFailed(!d.success) } })
      .catch(() => { if (!ignore) setFailed(true) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [])

  const categories = [...new Map(
    books.filter(b => b.subject).map(b => [b.subject!.code, pickText(b.subject!.name, lang)])
  )].sort((a, b) => a[1].localeCompare(b[1]))
  const grades = [...new Set(books.map(b => b.gradeLevel).filter((g): g is number => g != null))].sort((a, b) => a - b)

  const q = searchQuery.trim().toLowerCase()
  const filteredBooks = books.filter(book => {
    const matchesSearch = !q || book.title.toLowerCase().includes(q) || (book.author ?? '').toLowerCase().includes(q)
    const matchesCategory = selectedCategory === ALL || book.subject?.code === selectedCategory
    const matchesGrade = selectedGrade === ALL || String(book.gradeLevel) === selectedGrade
    return matchesSearch && matchesCategory && matchesGrade
  })

  return (
    <div className="min-h-screen bg-[#F7F8FC] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#17172F] mb-2">Библиотека</h1>
          <p className="text-slate-500">Учебники и книги школы — читайте онлайн или берите в библиотеке</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Всего книг', value: books.length, icon: Book, color: '#334155', bg: '#F1F5F9' },
            { label: 'Читать онлайн', value: books.filter(b => b.fileUrl).length, icon: FileText, color: '#3b82f6', bg: '#EFF6FF' },
            { label: 'Бумажных в наличии', value: books.reduce((sum, b) => sum + b.availableCopies, 0), icon: BookCopy, color: '#16a34a', bg: '#ECFDF5' },
            { label: 'Предметов', value: categories.length, icon: BookOpen, color: '#f97316', bg: '#FFF7ED' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div className="text-2xl font-black text-[#17172F]">{value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по названию или автору..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#EEF0F8] text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40"
              />
            </div>
            <div className="relative min-w-[200px]">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#EEF0F8] text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40 appearance-none">
                <option value={ALL}>Все предметы</option>
                {categories.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            {grades.length > 0 && (
              <div className="relative min-w-[150px]">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#EEF0F8] text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40 appearance-none">
                  <option value={ALL}>Все классы</option>
                  {grades.map(g => <option key={g} value={String(g)}>{g} класс</option>)}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 h-64 animate-pulse" />
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
            <Book className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <div className="text-sm font-semibold">
              {failed ? 'Не удалось загрузить библиотеку' : books.length === 0 ? 'В библиотеке пока нет книг' : 'Книги не найдены'}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => (
              <article key={book.id}
                className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm hover:shadow-md transition-all overflow-hidden group flex flex-col">
                {book.coverUrl && (
                  <div className="h-40 bg-[#F1F5F9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {book.subject && (
                      <span className="inline-block px-2 py-1 rounded-lg bg-[#F1F5F9] text-[#334155] text-xs font-bold">
                        {pickText(book.subject.name, lang)}
                      </span>
                    )}
                    {book.gradeLevel && (
                      <span className="inline-block px-2 py-1 rounded-lg bg-[#F7F8FC] text-slate-500 text-xs font-bold">{book.gradeLevel} класс</span>
                    )}
                  </div>

                  <h3 className="text-base font-black text-[#17172F] mb-1 line-clamp-2">{book.title}</h3>
                  {book.author && <p className="text-sm text-slate-500 mb-3">{book.author}</p>}
                  {book.description && <p className="text-xs text-slate-400 line-clamp-3 mb-4">{book.description}</p>}

                  {book.publishYear && (
                    <div className="flex items-center gap-1 text-xs text-slate-400 mb-4">
                      <Clock className="w-3 h-3" /> {book.publishYear}
                    </div>
                  )}

                  <div className="mt-auto space-y-3">
                    {book.totalCopies > 0 && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-500">Бумажных в библиотеке</span>
                          <span className="font-semibold text-[#17172F]">{book.availableCopies} из {book.totalCopies}</span>
                        </div>
                        <div className="w-full bg-[#F7F8FC] rounded-full h-1.5 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#16a34a] to-[#4ade80] transition-all"
                            style={{ width: `${(book.availableCopies / book.totalCopies) * 100}%` }} />
                        </div>
                      </div>
                    )}
                    {book.fileUrl ? (
                      <a href={book.fileUrl} target="_blank" rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-xl bg-[#334155] text-white text-sm font-semibold hover:bg-[#1e293b] transition-colors flex items-center justify-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" /> Читать онлайн
                      </a>
                    ) : (
                      <div className="w-full py-2 px-3 rounded-xl bg-[#F7F8FC] text-slate-400 text-xs font-semibold text-center">
                        Только бумажная версия — спросите в библиотеке
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
