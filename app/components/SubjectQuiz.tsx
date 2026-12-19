'use client'

import React, { useState, useEffect } from 'react'
import { BookOpen, CheckCircle, ChevronRight, RotateCcw, Star, ThumbsUp, Trophy, XCircle } from 'lucide-react'
import type { QuizQuestion } from '@/lib/subject-content'
import { getSubjectConfig } from '@/lib/subject-config'

interface Props {
  questions: QuizQuestion[]
  /** Plain code, not the config: its icon is a function and cannot cross the server → client boundary. */
  subjectCode: string
  lang: string
  /** Guest practice: the score is shown but not saved. */
  practice?: boolean
}

type Phase = 'quiz' | 'result'

export default function SubjectQuiz({ questions, subjectCode, lang, practice = false }: Props) {
  const [phase,       setPhase]       = useState<Phase>('quiz')
  const [current,    setCurrent]    = useState(0)
  const [selected,   setSelected]   = useState<number | null>(null)
  const [answered,   setAnswered]   = useState(false)
  const [score,      setScore]      = useState(0)
  const [results,    setResults]    = useState<boolean[]>([])
  const [answers,    setAnswers]    = useState<number[]>([])
  const [savedXP,    setSavedXP]    = useState<number | null>(null)
  const [saveError,  setSaveError]  = useState('')

  const q       = questions[current]
  const total   = questions.length
  const maxScore = questions.reduce((s, q) => s + q.points, 0)
  const { cardGradient, colors } = getSubjectConfig(subjectCode)

  /* Save the practice score locally and award verified points to the student once per subject. */
  useEffect(() => {
    if (phase === 'result' && !practice) {
      const prev = parseInt(localStorage.getItem('bilim_total_score') ?? '0', 10)
      localStorage.setItem('bilim_total_score', String(prev + score))
      localStorage.setItem(`bilim_score_${subjectCode}`, String(score))
      fetch('/api/student/quizzes/complete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectCode, answers }),
      }).then(async response => {
        const data = await response.json()
        if (!response.ok || !data.success) throw new Error(data.message || 'Не удалось сохранить результат')
        setSavedXP(data.earned)
        setSaveError('')
        window.dispatchEvent(new CustomEvent('bilim:xp-updated', { detail: data.xp }))
      }).catch(error => setSaveError(error instanceof Error ? error.message : 'Не удалось сохранить результат'))
    }
  }, [phase, score, subjectCode, answers, practice])

  function pick(idx: number) {
    if (answered) return
    setSelected(idx)
    setAnswered(true)
    const correct = idx === q.correct
    setAnswers(previous => [...previous, idx])
    if (correct) setScore(s => s + q.points)
    setResults(r => [...r, correct])
  }

  function next() {
    if (current + 1 >= total) {
      setPhase('result')
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  function restart() {
    setPhase('quiz')
    setCurrent(0)
    setSelected(null)
    setAnswered(false)
    setScore(0)
    setResults([])
    setAnswers([])
    setSavedXP(null)
    setSaveError('')
  }

  const pct     = Math.round((score / maxScore) * 100)
  const correct = results.filter(Boolean).length

  /* ── Result screen ─────────────────────────────────────────────── */
  if (phase === 'result') {
    const result = pct >= 90 ? { icon: Trophy, title: 'Отлично!' } : pct >= 70 ? { icon: Star, title: 'Хорошо!' } : pct >= 50 ? { icon: ThumbsUp, title: 'Неплохо' } : { icon: BookOpen, title: 'Учись ещё' }
    const ResultIcon = result.icon
    return (
      <div className="rounded-2xl overflow-hidden" style={{ background: cardGradient }}>
        <div className="p-8 text-center">
          <div className="mb-4 flex justify-center"><ResultIcon className="h-12 w-12 text-white" /></div>
          <h2 className="text-2xl font-black text-white mb-2">{result.title}</h2>
          <p className="text-white/65 text-sm mb-6">
            Правильных ответов: {correct} из {total}
          </p>

          {/* Score ring */}
          <div className="relative inline-flex items-center justify-center mb-6">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8"/>
              <circle cx="50" cy="50" r="42" fill="none" stroke={colors.primary}
                strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${pct * 2.64} 264`}
                style={{ transition: 'stroke-dasharray 1s ease' }}/>
            </svg>
            <div className="absolute text-center">
              <div className="text-3xl font-black text-white">{pct}%</div>
              <div className="text-white/50 text-xs">XP: {score}</div>
            </div>
          </div>
          {savedXP !== null && <p className="mb-2 text-sm text-white/80">{savedXP > 0 ? `Начислено XP: ${savedXP}` : 'Ответ сохранён. За этот предмет XP уже начислялись.'}</p>}
          {saveError && <p role="alert" className="mb-2 text-sm text-red-200">{saveError}</p>}

          {/* Per-question summary */}
          <div className="flex justify-center gap-2 mb-6 flex-wrap">
            {results.map((ok, i) => (
              <div key={i}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: ok ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)',
                         border: `1.5px solid ${ok ? '#10b981' : '#ef4444'}`,
                         color: ok ? '#6ee7b7' : '#fca5a5' }}>
                {i+1}
              </div>
            ))}
          </div>

          <div className="flex gap-3 justify-center">
            <button onClick={restart}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm
                transition-all duration-200 hover:scale-105"
              style={{ background: 'rgba(255,255,255,0.15)', color:'white' }}>
              <RotateCcw className="w-4 h-4"/>
              Ещё раз
            </button>
            <a href={`/${lang}/subjects`}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm
                transition-all duration-200 hover:scale-105"
              style={{ background: 'white', color: colors.primary }}>
              <Star className="w-4 h-4"/>
              Все предметы
            </a>
          </div>
        </div>
      </div>
    )
  }

  /* ── Quiz screen ─────────────────────────────────────────────────── */
  return (
    <div className="rounded-2xl overflow-hidden border border-white/10"
      style={{ background: 'rgba(255,255,255,0.05)', backdropFilter:'blur(16px)' }}>

      {/* Progress header */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/60 text-sm font-medium">
            Вопрос {current + 1} из {total}
          </span>
          <div className="flex items-center gap-1.5 text-sm font-bold"
            style={{ color: colors.accent }}>
            <Star className="w-4 h-4"/>
            {score} XP
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${((current) / total) * 100}%`,
              background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`
            }}/>
        </div>
        {/* Dots */}
        <div className="flex gap-1 mt-2">
          {questions.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
              style={{
                background: i < current
                  ? (results[i] ? '#10b981' : '#ef4444')
                  : i === current ? colors.primary : 'rgba(255,255,255,0.1)',
              }}/>
          ))}
        </div>
      </div>

      {/* Question */}
      <div className="px-5 py-5">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center
            text-sm font-black text-white"
            style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}>
            {current + 1}
          </div>
          <h3 className="text-white font-bold text-base leading-snug pt-1">
            {q.question}
          </h3>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {q.options.map((opt, idx) => {
            const isSelected = selected === idx
            const isCorrect  = answered && idx === q.correct
            const isWrong    = answered && isSelected && idx !== q.correct

            return (
              <button key={idx}
                onClick={() => pick(idx)}
                disabled={answered}
                className="w-full text-left px-4 py-3.5 rounded-xl font-semibold text-sm
                  transition-all duration-200 flex items-center justify-between gap-3
                  disabled:cursor-default"
                style={{
                  background: isCorrect
                    ? 'rgba(16,185,129,0.25)'
                    : isWrong
                      ? 'rgba(239,68,68,0.25)'
                      : isSelected
                        ? `rgba(255,255,255,0.18)`
                        : 'rgba(255,255,255,0.07)',
                  border: `1.5px solid ${
                    isCorrect ? '#10b981'
                    : isWrong ? '#ef4444'
                    : isSelected ? colors.primary
                    : 'rgba(255,255,255,0.1)'}`,
                  color: 'white',
                  transform: !answered && 'hover:scale-[1.01]' ? undefined : undefined,
                }}>
                <span>{opt}</span>
                {isCorrect && <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-400"/>}
                {isWrong    && <XCircle    className="w-5 h-5 flex-shrink-0 text-red-400"/>}
              </button>
            )
          })}
        </div>

        {/* Explanation after answer */}
        {answered && (
          <div className="mt-4 px-4 py-3 rounded-xl text-sm font-medium"
            style={{
              background: selected === q.correct
                ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
              border: `1px solid ${selected === q.correct ? '#10b981' : '#ef4444'}33`,
              color: selected === q.correct ? '#6ee7b7' : '#fca5a5',
            }}>
            {selected === q.correct
              ? `✅ Верно! +${q.points} XP`
              : `❌ Неверно. Правильный ответ: ${q.options[q.correct]}`}
          </div>
        )}

        {/* Next button */}
        {answered && (
          <button onClick={next}
            className="mt-4 w-full py-3 rounded-xl font-bold text-white text-sm
              flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02]"
            style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}>
            {current + 1 < total ? (
              <>Следующий вопрос <ChevronRight className="w-4 h-4"/></>
            ) : (
              <>Показать результат <Trophy className="w-4 h-4"/></>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
