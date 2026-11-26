'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Trophy, RotateCcw, ChevronRight, Star } from 'lucide-react'
import type { QuizQuestion } from '@/lib/subject-content'
import type { SubjectConfig } from '@/lib/subject-config'

interface Props {
  questions: QuizQuestion[]
  config: SubjectConfig
  lang: string
}

type Phase = 'quiz' | 'result'

export default function SubjectQuiz({ questions, config, lang }: Props) {
  const [phase,       setPhase]       = useState<Phase>('quiz')
  const [current,    setCurrent]    = useState(0)
  const [selected,   setSelected]   = useState<number | null>(null)
  const [answered,   setAnswered]   = useState(false)
  const [score,      setScore]      = useState(0)
  const [results,    setResults]    = useState<boolean[]>([])

  const q       = questions[current]
  const total   = questions.length
  const maxScore = questions.reduce((s, q) => s + q.points, 0)
  const { cardGradient, colors } = config

  /* Save XP to localStorage */
  useEffect(() => {
    if (phase === 'result') {
      const prev = parseInt(localStorage.getItem('bilim_total_score') ?? '0', 10)
      localStorage.setItem('bilim_total_score', String(prev + score))
      localStorage.setItem(`bilim_score_${config.code}`, String(score))
    }
  }, [phase, score, config.code])

  function pick(idx: number) {
    if (answered) return
    setSelected(idx)
    setAnswered(true)
    const correct = idx === q.correct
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
  }

  const pct     = Math.round((score / maxScore) * 100)
  const correct = results.filter(Boolean).length

  /* ── Result screen ─────────────────────────────────────────────── */
  if (phase === 'result') {
    const grade = pct >= 90 ? '🏆 Отлично!' : pct >= 70 ? '⭐ Хорошо!' : pct >= 50 ? '👍 Неплохо' : '📚 Учись ещё'
    return (
      <div className="rounded-2xl overflow-hidden" style={{ background: cardGradient }}>
        <div className="p-8 text-center">
          <div className="text-6xl mb-4">{grade.split(' ')[0]}</div>
          <h2 className="text-2xl font-black text-white mb-2">{grade.split(' ').slice(1).join(' ')}</h2>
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
