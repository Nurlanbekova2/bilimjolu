'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Search, Star, ChevronRight, Trophy, BarChart2 } from 'lucide-react'
import { SUBJECTS } from '@/lib/subject-config'

type Category = 'all' | 'exact' | 'humanitarian' | 'natural' | 'tech'

const CAT_LABELS: Record<Category, { ru: string; icon: string }> = {
  all:          { ru: 'Все предметы',     icon: '🎓' },
  exact:        { ru: 'Точные науки',     icon: '⚡' },
  humanitarian: { ru: 'Гуманитарные',    icon: '📚' },
  natural:      { ru: 'Естественные',    icon: '🌿' },
  tech:         { ru: 'Технологии',      icon: '💡' },
}

/* Unique 3D SVG illustration per subject */
function SubjectIllustration({ code }: { code: string }) {
  switch (code) {
    case 'physics':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          {/* Atom nucleus */}
          <circle cx="80" cy="80" r="18" fill="url(#phys_nuc)" opacity="0.95"/>
          <defs>
            <radialGradient id="phys_nuc" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f97316"/>
              <stop offset="100%" stopColor="#c2410c"/>
            </radialGradient>
          </defs>
          {/* Electron rings */}
          <ellipse cx="80" cy="80" rx="62" ry="22" stroke="#818cf8" strokeWidth="2.5" opacity="0.75"/>
          <ellipse cx="80" cy="80" rx="62" ry="22" stroke="#818cf8" strokeWidth="2.5" opacity="0.65"
            transform="rotate(60 80 80)"/>
          <ellipse cx="80" cy="80" rx="62" ry="22" stroke="#c084fc" strokeWidth="2.5" opacity="0.6"
            transform="rotate(120 80 80)"/>
          {/* Orbiting electrons */}
          <circle cx="142" cy="80" r="6" fill="#818cf8" className="subj-orbit1"/>
          <circle cx="111" cy="134" r="5" fill="#c084fc" className="subj-orbit2"/>
          <circle cx="49" cy="134" r="5" fill="#818cf8" className="subj-orbit3"/>
          {/* Glow behind */}
          <circle cx="80" cy="80" r="38" fill="#8b2fc9" opacity="0.18"/>
          <circle cx="80" cy="80" r="55" fill="#8b2fc9" opacity="0.07"/>
        </svg>
      )
    case 'chemistry':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="chem_flask" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7b2ff7" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.85"/>
            </linearGradient>
          </defs>
          {/* Flask body */}
          <path d="M62,45 L62,85 L30,130 L130,130 L98,85 L98,45 Z"
            fill="url(#chem_flask)" opacity="0.85"/>
          {/* Flask neck */}
          <line x1="62" y1="45" x2="98" y2="45" stroke="#e0f2fe" strokeWidth="3"/>
          <line x1="68" y1="35" x2="92" y2="35" stroke="#e0f2fe" strokeWidth="3.5"/>
          {/* Liquid */}
          <path d="M38,118 C60,108 100,112 122,118 L130,130 L30,130 Z"
            fill="#06b6d4" opacity="0.7"/>
          {/* Bubbles */}
          {[[55,105,5],[75,95,4],[95,108,6],[65,88,3]].map(([x,y,r],i)=>(
            <circle key={i} cx={x} cy={y} r={r} fill="white" opacity="0.55"
              className="subj-bubble" style={{animationDelay:`${i*0.4}s`}}/>
          ))}
          {/* Sparkle */}
          <circle cx="118" cy="55" r="6" fill="#fbbf24" opacity="0.9" className="subj-sparkle"/>
          <circle cx="30" cy="70" r="4" fill="#c084fc" opacity="0.8" className="subj-sparkle"
            style={{animationDelay:'0.5s'}}/>
          {/* Hexagon molecule top-right */}
          <g transform="translate(112,38)" opacity="0.8">
            <polygon points="14,0 28,8 28,24 14,32 0,24 0,8"
              stroke="#7b2ff7" strokeWidth="2" fill="#7b2ff7" fillOpacity="0.2"/>
            {[[14,0],[28,8],[28,24],[14,32],[0,24],[0,8]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="3" fill="#a78bfa"/>
            ))}
          </g>
        </svg>
      )
    case 'mathematics':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="math_calc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6a3de8"/>
              <stop offset="100%" stopColor="#c084fc"/>
            </linearGradient>
          </defs>
          {/* Calculator body */}
          <rect x="30" y="20" width="100" height="120" rx="14"
            fill="url(#math_calc)" opacity="0.9"/>
          <rect x="38" y="30" width="84" height="38" rx="8"
            fill="#1e1b4b" opacity="0.85"/>
          <text x="52" y="55" fontSize="20" fontWeight="800" fill="#fbbf24" fontFamily="monospace">100</text>
          {/* Buttons grid */}
          {[[42,82],[62,82],[82,82],[102,82],
            [42,102],[62,102],[82,102],[102,102],
            [42,122],[62,122],[82,122],[102,122]].map(([x,y],i)=>(
            <rect key={i} x={x-9} y={y-9} width="18" height="16" rx="4"
              fill={i===3?'#f97316':i===7||i===11?'#6a3de8':'#312e81'} opacity="0.9"/>
          ))}
          {/* Floating shapes */}
          <polygon points="128,22 140,42 116,42"
            stroke="#fbbf24" strokeWidth="2.5" fill="#fbbf24" fillOpacity="0.2"
            className="subj-float-a"/>
          <rect x="14" y="60" width="20" height="20" rx="3"
            stroke="#c084fc" strokeWidth="2" fill="#c084fc" fillOpacity="0.15"
            className="subj-float-b" transform="rotate(20 24 70)"/>
          {/* π symbol */}
          <text x="130" y="110" fontSize="22" fontWeight="900" fill="#fbbf24"
            fontFamily="serif" opacity="0.85" className="subj-float-a"
            style={{animationDelay:'0.4s'}}>π</text>
        </svg>
      )
    case 'biology':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="bio_dna" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#06b6d4"/>
              <stop offset="100%" stopColor="#10b981"/>
            </linearGradient>
          </defs>
          {/* DNA strand 1 */}
          {[0,1,2,3,4,5].map(i=>(
            <circle key={i}
              cx={68+Math.sin(i*1.1)*28} cy={25+i*22} r="8"
              fill="url(#bio_dna)" opacity="0.85"
              className="subj-pulse" style={{animationDelay:`${i*0.1}s`}}/>
          ))}
          {/* DNA strand 2 */}
          {[0,1,2,3,4,5].map(i=>(
            <circle key={i}
              cx={92-Math.sin(i*1.1)*28} cy={25+i*22} r="8"
              fill="#34d399" opacity="0.8"
              className="subj-pulse" style={{animationDelay:`${i*0.1+0.2}s`}}/>
          ))}
          {/* Cross-links */}
          {[0,1,2,3,4,5].map(i=>(
            <line key={i}
              x1={68+Math.sin(i*1.1)*28} y1={25+i*22}
              x2={92-Math.sin(i*1.1)*28} y2={25+i*22}
              stroke="#a7f3d0" strokeWidth="2.5" opacity="0.65"/>
          ))}
          {/* Leaf */}
          <path d="M118,15 C145,10 155,45 132,62 C122,42 110,38 118,15Z"
            fill="#10b981" opacity="0.7" className="subj-float-a"/>
          <line x1="118" y1="15" x2="132" y2="62" stroke="#6ee7b7" strokeWidth="1.5" opacity="0.6"/>
          {/* Glow */}
          <circle cx="80" cy="80" r="55" fill="#10b981" opacity="0.07"/>
        </svg>
      )
    case 'informatics':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="info_screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a"/>
              <stop offset="100%" stopColor="#1e3a8a"/>
            </linearGradient>
          </defs>
          {/* Laptop */}
          <rect x="18" y="38" width="124" height="82" rx="8"
            fill="url(#info_screen)" stroke="#3b82f6" strokeWidth="2.5"/>
          <rect x="26" y="46" width="108" height="66" rx="4"
            fill="#020617" opacity="0.95"/>
          <line x1="10" y1="122" x2="150" y2="122" stroke="#3b82f6" strokeWidth="3"/>
          {/* Code lines */}
          <text x="34" y="68" fontSize="10" fontFamily="monospace" fill="#818cf8">{'<div className='}</text>
          <text x="34" y="82" fontSize="10" fontFamily="monospace" fill="#34d399">{'  "world">'}</text>
          <text x="34" y="96" fontSize="10" fontFamily="monospace" fill="#f97316">{'  Hello 🌍'}</text>
          <text x="34" y="110" fontSize="10" fontFamily="monospace" fill="#818cf8">{'</div>'}</text>
          {/* Cursor blink */}
          <rect x="34" y="100" width="6" height="10" fill="#f0abfc"
            className="subj-blink"/>
          {/* Floating code tags */}
          <text x="118" y="32" fontSize="16" fontWeight="800" fill="#818cf8"
            fontFamily="monospace" opacity="0.8" className="subj-float-b">{'</>'}</text>
          {/* Circuit dots */}
          {[[12,55],[12,80],[12,105],[148,55],[148,80],[148,105]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="3" fill="#3b82f6" opacity="0.6"
              className="subj-pulse" style={{animationDelay:`${i*0.15}s`}}/>
          ))}
        </svg>
      )
    case 'history':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="hist_col" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d97706"/>
              <stop offset="100%" stopColor="#92400e"/>
            </linearGradient>
          </defs>
          {/* Columns */}
          {[32,66,100].map((x,i)=>(
            <g key={i} className="subj-float-a" style={{transformOrigin:`${x}px 95px`,animationDelay:`${i*0.2}s`}}>
              <rect x={x-10} y="45" width="20" height="8" fill="url(#hist_col)"/>
              <rect x={x-7}  y="53" width="14" height="78" fill="#d97706" opacity="0.75"/>
              <rect x={x-10} y="131" width="20" height="6" fill="url(#hist_col)"/>
            </g>
          ))}
          {/* Roof */}
          <rect x="18" y="37" width="98" height="10" fill="url(#hist_col)" opacity="0.9"/>
          <polygon points="18,37 67,12 116,37" fill="#f59e0b" opacity="0.5"/>
          {/* Hourglass right */}
          <g transform="translate(122,45)" className="subj-float-b">
            <polygon points="4,0 34,0 24,32 34,64 4,64 14,32" fill="#d97706" opacity="0.7"/>
            <line x1="4" y1="0" x2="34" y2="0" stroke="#fcd34d" strokeWidth="2.5"/>
            <line x1="4" y1="64" x2="34" y2="64" stroke="#fcd34d" strokeWidth="2.5"/>
            {/* Sand */}
            <path d="M14,32 L24,32 L20,50 Z" fill="#fcd34d" opacity="0.7"/>
          </g>
          {/* Stars */}
          {[[20,20,8],[128,22,6],[14,135,5]].map(([x,y,r],i)=>(
            <circle key={i} cx={x} cy={y} r={r} fill="#fcd34d" opacity="0.6"
              className="subj-sparkle" style={{animationDelay:`${i*0.3}s`}}/>
          ))}
        </svg>
      )
    case 'algebra':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="alg_cube" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7c3aed"/>
              <stop offset="100%" stopColor="#a78bfa"/>
            </linearGradient>
          </defs>
          {/* 3D Cube */}
          <polygon points="50,55 100,30 150,55 100,80"
            fill="url(#alg_cube)" opacity="0.95" className="subj-float-a"/>
          <polygon points="50,55 100,80 100,130 50,105"
            fill="#5b21b6" opacity="0.9"/>
          <polygon points="100,80 150,55 150,105 100,130"
            fill="#7c3aed" opacity="0.8"/>
          {/* Edges */}
          <polyline points="50,55 100,30 150,55 100,80 50,55"
            stroke="#c4b5fd" strokeWidth="1.5" fill="none" opacity="0.8"/>
          <line x1="50" y1="55" x2="50" y2="105" stroke="#c4b5fd" strokeWidth="1.5" opacity="0.7"/>
          <line x1="100" y1="80" x2="100" y2="130" stroke="#c4b5fd" strokeWidth="1.5" opacity="0.7"/>
          <line x1="150" y1="55" x2="150" y2="105" stroke="#c4b5fd" strokeWidth="1.5" opacity="0.7"/>
          <polyline points="50,105 100,130 150,105" stroke="#c4b5fd" strokeWidth="1.5" fill="none" opacity="0.7"/>
          {/* Floating formulae */}
          <text x="8"  y="35"  fontSize="13" fontFamily="monospace" fontWeight="700"
            fill="#f97316" opacity="0.85" className="subj-float-b">x²+y</text>
          <text x="110" y="150" fontSize="13" fontFamily="monospace" fontWeight="700"
            fill="#fbbf24" opacity="0.8" className="subj-float-a" style={{animationDelay:'0.5s'}}>f(x)</text>
          <text x="8"  y="145" fontSize="11" fontFamily="monospace"
            fill="#a78bfa" opacity="0.75" className="subj-float-b" style={{animationDelay:'0.8s'}}>∑∞</text>
        </svg>
      )
    case 'english':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="eng_flag" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1d4ed8"/>
              <stop offset="100%" stopColor="#3b82f6"/>
            </linearGradient>
          </defs>
          {/* Flag background */}
          <rect x="20" y="30" width="120" height="78" rx="8"
            fill="url(#eng_flag)" opacity="0.9"/>
          {/* UK cross pattern */}
          <line x1="20" y1="69" x2="140" y2="69" stroke="white" strokeWidth="14" opacity="0.95"/>
          <line x1="80" y1="30" x2="80"  y2="108" stroke="white" strokeWidth="14" opacity="0.95"/>
          <line x1="20" y1="30" x2="140" y2="108" stroke="white" strokeWidth="5" opacity="0.7"/>
          <line x1="140" y1="30" x2="20" y2="108" stroke="white" strokeWidth="5" opacity="0.7"/>
          <line x1="20" y1="69" x2="140" y2="69" stroke="#ef4444" strokeWidth="6" opacity="0.95"/>
          <line x1="80" y1="30" x2="80"  y2="108" stroke="#ef4444" strokeWidth="6" opacity="0.95"/>
          {/* Flag pole */}
          <line x1="20" y1="22" x2="20" y2="135" stroke="#fcd34d" strokeWidth="4"/>
          {/* Clock face (Big Ben ref) */}
          <circle cx="128" cy="128" r="22" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="3" opacity="0.9"/>
          <circle cx="128" cy="128" r="3" fill="#fbbf24"/>
          <line x1="128" y1="128" x2="128" y2="112" stroke="#fbbf24" strokeWidth="2.5"/>
          <line x1="128" y1="128" x2="140" y2="128" stroke="#fbbf24" strokeWidth="2"/>
        </svg>
      )
    case 'kyrgyz':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="kyr_bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#991b1b"/>
              <stop offset="100%" stopColor="#dc2626"/>
            </linearGradient>
          </defs>
          {/* Book spine */}
          <rect x="30" y="22" width="100" height="118" rx="6"
            fill="url(#kyr_bg)" opacity="0.9"/>
          <rect x="38" y="30" width="84" height="102" rx="4"
            fill="#7f1d1d" opacity="0.6"/>
          {/* Open book pages */}
          <path d="M42,45 C62,38 78,42 80,46 L80,126 C78,124 62,120 42,128Z"
            fill="#fef9f0" opacity="0.9"/>
          <path d="M118,45 C98,38 82,42 80,46 L80,126 C82,124 98,120 118,128Z"
            fill="#fef9f0" opacity="0.85"/>
          {/* Text lines */}
          {[58,70,82,94,106].map((y,i)=>(
            <line key={i} x1="48" y1={y} x2={i%3===0?74:72} y2={y}
              stroke="#991b1b" strokeWidth="1.3" opacity="0.4"/>
          ))}
          {[58,70,82,94,106].map((y,i)=>(
            <line key={i} x1="86" y1={y} x2={i%3===0?110:112} y2={y}
              stroke="#991b1b" strokeWidth="1.3" opacity="0.4"/>
          ))}
          {/* Tunduk ornament on cover */}
          <circle cx="130" cy="40" r="16" stroke="#fcd34d" strokeWidth="2.5"
            fill="none" opacity="0.8" className="subj-spin"/>
          {[0,45,90,135,180,225,270,315].map((deg,i)=>(
            <line key={i}
              x1={130+Math.cos(deg*Math.PI/180)*6}
              y1={40+Math.sin(deg*Math.PI/180)*6}
              x2={130+Math.cos(deg*Math.PI/180)*14}
              y2={40+Math.sin(deg*Math.PI/180)*14}
              stroke="#fcd34d" strokeWidth="1.5" opacity="0.75"/>
          ))}
        </svg>
      )
    case 'geometry':
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="geo_tri" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0369a1"/>
              <stop offset="100%" stopColor="#0ea5e9"/>
            </linearGradient>
            <linearGradient id="geo_circ" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0ea5e9"/>
              <stop offset="100%" stopColor="#38bdf8"/>
            </linearGradient>
          </defs>
          {/* Large triangle */}
          <polygon points="80,15 148,138 12,138"
            stroke="url(#geo_tri)" strokeWidth="3"
            fill="url(#geo_tri)" fillOpacity="0.15"
            className="subj-float-a"/>
          {/* Height line */}
          <line x1="80" y1="15" x2="80" y2="138"
            stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.6"/>
          {/* Right angle mark */}
          <rect x="80" y="128" width="10" height="10"
            stroke="#0ea5e9" strokeWidth="2" fill="none" opacity="0.7"/>
          {/* Circle inscribed */}
          <circle cx="80" cy="98" r="34"
            stroke="url(#geo_circ)" strokeWidth="2.5"
            fill="none" opacity="0.5"/>
          {/* Protractor arc */}
          <path d="M12,138 A68,68 0 0,1 148,138"
            stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 4" opacity="0.4"/>
          {/* Floating formula */}
          <text x="88" y="145" fontSize="11" fontFamily="monospace" fontWeight="700"
            fill="#38bdf8" opacity="0.8" className="subj-float-b">a²+b²=c²</text>
          {/* Corner label */}
          <text x="8" y="152" fontSize="11" fontFamily="monospace"
            fill="#38bdf8" opacity="0.65">90°</text>
        </svg>
      )
    default:
      return <svg viewBox="0 0 160 160" className="w-full h-full" fill="none"/>
  }
}

/* ── Subject Card ─────────────────────────────────────────────────────── */
function SubjectCard({ subject, lang }: { subject: typeof SUBJECTS[0]; lang: string }) {
  const { code, cardGradient, colors, names, tagline } = subject
  return (
    <Link
      href={`/${lang}/subjects/${code}`}
      className="subjects-card group relative flex flex-col overflow-hidden rounded-2xl cursor-pointer"
      style={{ background: cardGradient, boxShadow: `0 8px 32px ${colors.glow}` }}
    >
      {/* Top badge */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5
        bg-white/15 backdrop-blur-sm rounded-full px-2.5 py-1">
        <span className="text-xs font-bold text-white/90">Ур. 1–4</span>
      </div>

      {/* Illustration area */}
      <div className="relative mx-auto mt-6 w-28 h-28 flex-shrink-0 z-10
        drop-shadow-lg group-hover:scale-105 transition-transform duration-300">
        <SubjectIllustration code={code}/>
      </div>

      {/* Glow orb behind illustration */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full
        blur-2xl opacity-40 pointer-events-none"
        style={{ background: colors.glow }}/>

      {/* Text area */}
      <div className="relative z-10 p-4 pt-2 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-white font-black text-base leading-tight">{names.ru}</h3>
          <p className="text-white/65 text-xs mt-1 leading-snug line-clamp-2">{tagline.ru}</p>
        </div>

        {/* Arrow button */}
        <div className="mt-3 flex items-center justify-between">
          <div className="text-white/50 text-xs">10 вопросов</div>
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center
            group-hover:bg-white/35 group-hover:scale-110 transition-all duration-200">
            <ChevronRight className="w-4 h-4 text-white" strokeWidth={2.5}/>
          </div>
        </div>
      </div>

      {/* Hover shimmer overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100
        transition-opacity duration-300 pointer-events-none rounded-2xl"
        style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.08) 0%,transparent 60%)' }}/>
    </Link>
  )
}

/* ── Main Page ────────────────────────────────────────────────────────── */
export default function SubjectsPage() {
  const params  = useParams()
  const lang    = (params?.lang as string) ?? 'ru'
  const [search,  setSearch]  = useState('')
  const [category, setCategory] = useState<Category>('all')
  const [score, setScore] = useState<number | null>(null)
  const headerRef = useRef<HTMLDivElement>(null)

  /* Animate header on mount */
  useEffect(() => {
    if (headerRef.current) {
      headerRef.current.style.opacity = '0'
      headerRef.current.style.transform = 'translateY(-20px)'
      requestAnimationFrame(() => {
        if (headerRef.current) {
          headerRef.current.style.transition = 'opacity 0.6s ease, transform 0.6s ease'
          headerRef.current.style.opacity = '1'
          headerRef.current.style.transform = 'translateY(0)'
        }
      })
    }
    // Load saved total score
    const saved = localStorage.getItem('bilim_total_score')
    if (saved) setScore(parseInt(saved, 10))
  }, [])

  const filtered = SUBJECTS.filter(s => {
    const matchSearch = s.names.ru.toLowerCase().includes(search.toLowerCase()) ||
      s.tagline.ru.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'all' || s.category === category
    return matchSearch && matchCat
  })

  return (
    <div className="subjects-page min-h-screen"
      style={{ background: 'linear-gradient(135deg,#0f0a2a 0%,#1a1040 40%,#0d1a3a 100%)' }}>

      {/* Stars background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{zIndex:0}}>
        {Array.from({length:60}).map((_,i)=>(
          <div key={i} className="subjects-star absolute rounded-full bg-white"
            style={{
              width: i%5===0?3:i%3===0?2:1,
              height: i%5===0?3:i%3===0?2:1,
              top:`${(i*17+11)%100}%`,
              left:`${(i*23+7)%100}%`,
              opacity: 0.1 + (i % 5) * 0.07,
              animationDelay:`${i*0.15}s`,
            }}/>
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 sm:py-10">

        {/* ── Header ───────────────────────────────────────────────── */}
        <div ref={headerRef} className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center
            justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Выберите предмет
              </h1>
              <p className="text-white/55 mt-1.5 text-sm sm:text-base">
                Погрузитесь в мир знаний и откройте новые возможности!
              </p>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40"/>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Поиск предмета..."
                  className="pl-9 pr-4 py-2.5 rounded-full text-sm text-white placeholder-white/40
                    border border-white/15 outline-none focus:border-white/35
                    transition-colors w-48 sm:w-56"
                  style={{ background: 'rgba(255,255,255,0.08)', backdropFilter:'blur(8px)' }}
                />
              </div>

              {/* Score badge */}
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-sm"
                style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color:'#1c1917' }}>
                <Star className="w-4 h-4" strokeWidth={2.5}/>
                {score ?? 0} XP
              </div>
            </div>
          </div>

          {/* ── Category filters ─────────────────────────────────── */}
          <div className="flex gap-2 flex-wrap">
            {(Object.keys(CAT_LABELS) as Category[]).map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold
                  transition-all duration-200"
                style={category === cat
                  ? { background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color:'white', boxShadow:'0 4px 16px rgba(124,58,237,0.5)' }
                  : { background: 'rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.65)', border:'1px solid rgba(255,255,255,0.12)' }}
              >
                <span>{CAT_LABELS[cat].icon}</span>
                {CAT_LABELS[cat].ru}
              </button>
            ))}
          </div>
        </div>

        {/* ── Subject grid ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((subject, i) => (
            <div key={subject.code}
              className="subjects-card-wrapper"
              style={{ animationDelay: `${i * 70}ms` }}>
              <SubjectCard subject={subject} lang={lang}/>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-24 text-white/40">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-semibold">Предметы не найдены</p>
          </div>
        )}

        {/* ── Bottom progress bar ───────────────────────────────── */}
        <div className="mt-10 flex items-center justify-between
          rounded-2xl px-6 py-4"
          style={{ background: 'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-yellow-400"/>
            <span className="text-white/70 text-sm font-medium">
              Изучай предметы, зарабатывай XP и достигай новых высот!
            </span>
          </div>
          <Link href={`/${lang}/subjects`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold
              text-white transition-all duration-200 hover:scale-105"
            style={{ background: 'rgba(124,58,237,0.5)' }}>
            <BarChart2 className="w-4 h-4"/>
            Мой прогресс
          </Link>
        </div>
      </div>
    </div>
  )
}
