'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Star } from 'lucide-react'
import type { SubjectConfig } from '@/lib/subject-config'

/* ─── Per-subject animated mini-scene (SVG, fills the card top panel) ──── */
export function MiniScene({ code, c }: { code: string; c: SubjectConfig['colors'] }) {
  const p = c.primary
  const s = c.secondary
  const a = c.accent

  switch (code) {

    case 'chemistry':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor={p} stopOpacity="0.18"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Hexagon molecule – centre */}
          <g className="sc-mol-float" style={{ transformOrigin:'140px 70px' }}>
            <polygon points="140,30 168,46 168,78 140,94 112,78 112,46"
              stroke={p} strokeWidth="2" fill={p} fillOpacity="0.07"/>
            {[[140,30],[168,46],[168,78],[140,94],[112,78],[112,46]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="5" fill={p} opacity="0.75"
                className="sc-cell-pulse" style={{animationDelay:`${i*0.15}s`}}/>
            ))}
            <circle cx="140" cy="62" r="10" stroke={s} strokeWidth="1.5" fill={s} fillOpacity="0.12"/>
          </g>
          {/* Orbiting electron */}
          <ellipse cx="50" cy="70" rx="30" ry="12" stroke={s} strokeWidth="1.2" opacity="0.35"/>
          <circle cx="80" cy="70" r="5" fill={a} opacity="0.8"
            className="sc-atom-orbit" style={{transformOrigin:'50px 70px'}}/>
          <circle cx="50" cy="70" r="8" fill={p} opacity="0.5"/>
          {/* Flask right */}
          <g className="sc-ancient-float" style={{transformOrigin:'235px 85px',animationDelay:'0.3s'}}>
            <path d="M215,45 L215,80 L200,110 L270,110 L255,80 L255,45Z"
              stroke={p} strokeWidth="1.8" fill={p} fillOpacity="0.07"/>
            <line x1="208" y1="45" x2="262" y2="45" stroke={p} strokeWidth="1.8"/>
            <path d="M203,98 C222,92 248,95 267,98 L270,110 L200,110Z"
              fill={s} fillOpacity="0.22"/>
            {[[220,95,3],[238,88,2],[252,97,4]].map(([x,y,r],i)=>(
              <circle key={i} cx={x} cy={y} r={r} fill={a} opacity="0.65"
                className="sc-bubble-rise" style={{animationDelay:`${i*0.4}s`,transformOrigin:`${x}px ${y}px`}}/>
            ))}
          </g>
          {/* Floating formula */}
          <text x="12" y="30" fontSize="11" fontFamily="monospace" fontWeight="bold"
            fill={a} opacity="0.45" className="sc-formula" style={{animationDelay:'0s'}}>H₂O</text>
          <text x="12" y="118" fontSize="11" fontFamily="monospace" fontWeight="bold"
            fill={s} opacity="0.4" className="sc-formula" style={{animationDelay:'1.2s'}}>CO₂</text>
        </svg>
      )

    case 'physics':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="35%" cy="45%" r="60%">
              <stop offset="0%" stopColor={p} stopOpacity="0.2"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Star field */}
          {[[20,15],[60,30],[100,10],[180,20],[230,35],[260,15],[40,100],[250,110]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r={i%3===0?2:1} fill={a}
              opacity={0.3+(i%3)*0.2} className="sc-cell-pulse"
              style={{animationDelay:`${i*0.25}s`}}/>
          ))}
          {/* Sun/star */}
          <circle cx="72" cy="70" r="22" fill={p} opacity="0.6"
            className="sc-orbit-glow" style={{transformOrigin:'72px 70px'}}/>
          <circle cx="72" cy="70" r="14" fill={p} opacity="0.9"/>
          {[0,45,90,135,180,225,270,315].map((deg,i)=>(
            <line key={i}
              x1={72+Math.cos(deg*Math.PI/180)*16} y1={70+Math.sin(deg*Math.PI/180)*16}
              x2={72+Math.cos(deg*Math.PI/180)*28} y2={70+Math.sin(deg*Math.PI/180)*28}
              stroke={a} strokeWidth="1.5" opacity="0.55"/>
          ))}
          {/* Orbit + planet */}
          <ellipse cx="72" cy="70" rx="55" ry="22" stroke={s} strokeWidth="1" opacity="0.3"/>
          <circle cx="127" cy="70" r="8" fill={s} opacity="0.8"
            className="sc-planet-orbit" style={{transformOrigin:'72px 70px'}}/>
          {/* Atom right */}
          <circle cx="210" cy="70" r="8" fill={p} opacity="0.75"/>
          <ellipse cx="210" cy="70" rx="38" ry="15" stroke={s} strokeWidth="1.2" opacity="0.35"/>
          <ellipse cx="210" cy="70" rx="38" ry="15" stroke={s} strokeWidth="1.2" opacity="0.35"
            transform="rotate(60 210 70)"/>
          <ellipse cx="210" cy="70" rx="38" ry="15" stroke={a} strokeWidth="1" opacity="0.25"
            transform="rotate(120 210 70)"/>
          {/* Wave bottom */}
          <path d="M0,118 C28,108 56,128 84,118 C112,108 140,128 168,118 C196,108 224,128 252,118 L280,118"
            stroke={a} strokeWidth="1.8" opacity="0.4"/>
        </svg>
      )

    case 'biology':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="30%" cy="40%" r="55%">
              <stop offset="0%" stopColor={p} stopOpacity="0.18"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* DNA left */}
          {[0,1,2,3,4].map(i=>(
            <g key={i}>
              <circle cx={30+i*14} cy={40+Math.sin(i*1.2)*28} r="4"
                fill={p} opacity="0.75" className="sc-cell-pulse"
                style={{animationDelay:`${i*0.12}s`}}/>
              <circle cx={30+i*14} cy={100-Math.sin(i*1.2)*28} r="4"
                fill={a} opacity="0.65" className="sc-cell-pulse"
                style={{animationDelay:`${i*0.12+0.25}s`}}/>
              <line x1={30+i*14} y1={40+Math.sin(i*1.2)*28}
                    x2={30+i*14} y2={100-Math.sin(i*1.2)*28}
                stroke={s} strokeWidth="1.2" opacity="0.35"/>
            </g>
          ))}
          {/* Large cell centre */}
          <g className="sc-micro" style={{transformOrigin:'155px 70px'}}>
            <circle cx="155" cy="70" r="52" stroke={p} strokeWidth="2"
              fill={p} fillOpacity="0.06"/>
            <circle cx="155" cy="70" r="22" stroke={s} strokeWidth="1.5"
              fill={s} fillOpacity="0.1"/>
            <circle cx="155" cy="70" r="10" fill={p} opacity="0.3"/>
            {/* Organelles */}
            <ellipse cx="178" cy="55" rx="13" ry="6" stroke={a} strokeWidth="1.2"
              fill={a} fillOpacity="0.1" transform="rotate(-20 178 55)"/>
            <ellipse cx="130" cy="82" rx="12" ry="5" stroke={a} strokeWidth="1.2"
              fill={a} fillOpacity="0.1" transform="rotate(15 130 82)"/>
            {[[168,72],[145,55],[165,85],[140,70]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="3" fill={a} opacity="0.55"/>
            ))}
          </g>
          {/* Leaf right */}
          <g className="sc-leaf-wave" style={{transformOrigin:'245px 65px'}}>
            <path d="M245,30 C268,22 282,52 262,78 C247,92 228,74 245,30Z"
              fill={p} fillOpacity="0.14" stroke={p} strokeWidth="1.5"/>
            <line x1="245" y1="30" x2="262" y2="78" stroke={p} strokeWidth="1" opacity="0.4"/>
          </g>
          {/* Micro-organisms */}
          {[[250,105,5],[265,88,4],[238,118,6]].map(([x,y,r],i)=>(
            <circle key={i} cx={x} cy={y} r={r} fill={a} opacity="0.4"
              className="sc-micro" style={{transformOrigin:`${x}px ${y}px`,animationDelay:`${i*0.3}s`}}/>
          ))}
        </svg>
      )

    case 'history':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="50%" cy="55%" r="55%">
              <stop offset="0%" stopColor={p} stopOpacity="0.14"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.05"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Old paper tint */}
          <rect width="280" height="140" fill={c.bg} opacity="0.35"/>
          {/* Columns left */}
          {[55,78,101].map((x,i)=>(
            <g key={i} className="sc-ancient-float"
              style={{transformOrigin:`${x}px 75px`,animationDelay:`${i*0.2}s`}}>
              <rect x={x-7} y="22" width="14" height="6" fill={p} opacity="0.4"/>
              <rect x={x-5} y="28" width="10" height="82" fill={p} opacity="0.2"/>
              <rect x={x-7} y="110" width="14" height="5" fill={p} opacity="0.4"/>
            </g>
          ))}
          <rect x="45" y="17" width="69" height="7" fill={p} opacity="0.3"/>
          <polygon points="45,17 79,4 114,17" stroke={p} strokeWidth="1.5"
            fill={s} fillOpacity="0.1" opacity="0.5"/>
          {/* Scroll middle */}
          <g className="sc-ancient-float" style={{transformOrigin:'165px 75px',animationDelay:'0.4s'}}>
            <rect x="135" y="38" width="60" height="68" rx="3"
              fill={c.bg} stroke={p} strokeWidth="1.8" opacity="0.7"/>
            <ellipse cx="165" cy="38" rx="31" ry="6" fill={s} opacity="0.4"/>
            <ellipse cx="165" cy="106" rx="31" ry="6" fill={s} opacity="0.4"/>
            <line x1="148" y1="55" x2="182" y2="55" stroke={p} strokeWidth="1.3" opacity="0.4"/>
            <line x1="148" y1="67" x2="182" y2="67" stroke={p} strokeWidth="1.3" opacity="0.4"/>
            <line x1="148" y1="79" x2="175" y2="79" stroke={p} strokeWidth="1.3" opacity="0.4"/>
            <line x1="148" y1="91" x2="182" y2="91" stroke={p} strokeWidth="1.3" opacity="0.4"/>
          </g>
          {/* Timeline bottom */}
          <line x1="10" y1="128" x2="270" y2="128" stroke={s} strokeWidth="1.8" opacity="0.35"/>
          {[30,80,130,180,230].map((x,i)=>(
            <circle key={i} cx={x} cy="128" r="4" fill={p} opacity="0.55"
              className="sc-cell-pulse" style={{animationDelay:`${i*0.2}s`}}/>
          ))}
          {/* Vase right */}
          <g className="sc-ancient-float" style={{transformOrigin:'242px 80px',animationDelay:'0.6s'}}>
            <path d="M222,45 C216,54 212,70 215,84 C212,95 208,108 213,118 C218,128 266,128 271,118 C276,108 272,95 269,84 C272,70 268,54 262,45Z"
              stroke={p} strokeWidth="1.8" fill={p} fillOpacity="0.07"/>
            <line x1="215" y1="84" x2="204" y2="92" stroke={p} strokeWidth="1.5" opacity="0.4"/>
            <line x1="269" y1="84" x2="280" y2="92" stroke={p} strokeWidth="1.5" opacity="0.4"/>
          </g>
        </svg>
      )

    case 'english':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor={p} stopOpacity="0.15"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* World map blobs */}
          <g opacity="0.12">
            <path d="M40,35 C55,28 70,42 72,58 C74,72 62,82 50,80 C38,78 30,65 32,50 C34,38 36,38 40,35Z" fill={p}/>
            <path d="M100,30 C118,24 136,40 138,56 C140,72 125,82 110,78 C97,75 90,61 93,45Z" fill={p}/>
            <path d="M155,25 C195,16 220,38 222,65 C224,88 200,100 175,96 C152,93 145,74 148,50Z" fill={p}/>
            <path d="M198,88 C210,82 224,90 225,103 C226,114 215,120 205,118 C196,116 192,107 194,97Z" fill={p}/>
          </g>
          {/* Speech bubble 1 */}
          <g className="sc-speech-pop" style={{animationDelay:'0.1s',transformOrigin:'75px 55px'}}>
            <rect x="20" y="25" width="110" height="44" rx="12"
              fill="white" stroke={p} strokeWidth="2" opacity="0.95"/>
            <path d="M38,69 L28,86 L62,70" fill="white" stroke={p} strokeWidth="2"/>
            <text x="34" y="52" fontSize="13" fontFamily="sans-serif" fontWeight="700"
              fill={p} opacity="0.9">Hello!</text>
          </g>
          {/* Speech bubble 2 */}
          <g className="sc-speech-pop" style={{animationDelay:'0.5s',transformOrigin:'210px 88px'}}>
            <rect x="148" y="68" width="118" height="40" rx="12"
              fill="white" stroke={s} strokeWidth="2" opacity="0.95"/>
            <path d="M252,108 L260,124 L236,109" fill="white" stroke={s} strokeWidth="2"/>
            <text x="158" y="93" fontSize="11" fontFamily="sans-serif" fontWeight="700"
              fill={s} opacity="0.9">How are you?</text>
          </g>
          {/* Floating words */}
          {[{x:14,y:120,t:'Grammar',d:'0s'},{x:170,y:22,t:'Vocab',d:'1s'}].map(({x,y,t,d})=>(
            <text key={t} x={x} y={y} fontSize="11" fontFamily="sans-serif" fontWeight="600"
              fill={p} opacity="0.3" className="sc-word-float" style={{animationDelay:d}}>{t}</text>
          ))}
          {/* Plane */}
          <text x="118" y="118" fontSize="18" className="sc-plane"
            style={{transformOrigin:'128px 110px'}}>✈️</text>
        </svg>
      )

    case 'kyrgyz':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor={p} stopOpacity="0.14"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.05"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Mountains */}
          <polygon points="0,140 45,60 90,100 140,38 190,90 230,55 280,85 280,140"
            fill={p} fillOpacity="0.1" stroke={p} strokeWidth="1" opacity="0.3"/>
          <polygon points="140,38 162,65 118,65" fill="white" opacity="0.3"/>
          <polygon points="230,55 248,78 212,78" fill="white" opacity="0.25"/>
          {/* Tunduk ornament */}
          <g className="sc-ornament-spin" style={{transformOrigin:'80px 68px'}}>
            <circle cx="80" cy="68" r="36" stroke={p} strokeWidth="2" opacity="0.4"/>
            <circle cx="80" cy="68" r="12" stroke={p} strokeWidth="1.8" opacity="0.5"/>
            {[0,45,90,135,180,225,270,315].map((deg,i)=>(
              <line key={i}
                x1={80+Math.cos(deg*Math.PI/180)*12} y1={68+Math.sin(deg*Math.PI/180)*12}
                x2={80+Math.cos(deg*Math.PI/180)*36} y2={68+Math.sin(deg*Math.PI/180)*36}
                stroke={p} strokeWidth="1.3" opacity="0.5"/>
            ))}
            <circle cx="80" cy="68" r="24" stroke={a} strokeWidth="1" opacity="0.3"
              strokeDasharray="5 3"/>
          </g>
          {/* Book */}
          <g className="sc-book-open" style={{transformOrigin:'195px 72px'}}>
            <path d="M155,38 C175,30 193,34 195,40 L195,105 C193,105 175,101 155,108Z"
              fill={c.bg} stroke={p} strokeWidth="1.8" opacity="0.75"/>
            <path d="M235,38 C215,30 197,34 195,40 L195,105 C197,105 215,101 235,108Z"
              fill={c.bg} stroke={p} strokeWidth="1.8" opacity="0.75"/>
            <line x1="195" y1="38" x2="195" y2="106" stroke={p} strokeWidth="2" opacity="0.5"/>
            {[55,67,79,91,103].map((y,i)=>(
              <line key={i} x1="162" y1={y} x2={i%3===0?186:188} y2={y}
                stroke={p} strokeWidth="1.1" opacity="0.3"/>
            ))}
            {[55,67,79,91,103].map((y,i)=>(
              <line key={i} x1="202" y1={y} x2={i%3===0?224:228} y2={y}
                stroke={p} strokeWidth="1.1" opacity="0.3"/>
            ))}
          </g>
          {/* Floating Kyrgyz letters */}
          {[{x:252,y:35,t:'А',d:'0s'},{x:265,y:65,t:'Ж',d:'0.8s'},{x:255,y:95,t:'К',d:'1.6s'}].map(({x,y,t,d})=>(
            <text key={t} x={x} y={y} fontSize="20" fontFamily="serif" fontWeight="bold"
              fill={p} opacity="0.28" className="sc-letter-float" style={{animationDelay:d}}>{t}</text>
          ))}
        </svg>
      )

    case 'algebra':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor={p} stopOpacity="0.12"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Grid */}
          {[0,1,2,3].map(i=>(
            <line key={`v${i}`} x1={i*70+35} y1="0" x2={i*70+35} y2="140"
              stroke={p} strokeWidth="0.5" opacity="0.08"/>
          ))}
          {[0,1,2].map(i=>(
            <line key={`h${i}`} x1="0" y1={i*46+24} x2="280" y2={i*46+24}
              stroke={p} strokeWidth="0.5" opacity="0.08"/>
          ))}
          {/* Coordinate axes */}
          <line x1="20" y1="110" x2="150" y2="110" stroke={p} strokeWidth="1.8" opacity="0.45"/>
          <line x1="20" y1="110" x2="20" y2="18" stroke={p} strokeWidth="1.8" opacity="0.45"/>
          {/* Function curve */}
          <path d="M20,100 C40,90 65,70 85,75 C105,80 125,55 145,42"
            stroke={a} strokeWidth="2.5" opacity="0.65" fill="none"/>
          {/* Floating 3-D cube */}
          <g className="sc-shape-float" style={{transformOrigin:'200px 65px'}}>
            <rect x="172" y="40" width="52" height="52"
              stroke={p} strokeWidth="2" fill={p} fillOpacity="0.06"/>
            <polygon points="172,40 198,22 250,22 224,40"
              stroke={p} strokeWidth="1.8" fill={p} fillOpacity="0.09"/>
            <polygon points="224,40 250,22 250,74 224,92"
              stroke={s} strokeWidth="1.8" fill={s} fillOpacity="0.07"/>
          </g>
          {/* Floating formulae */}
          {[{x:14,y:28,t:'x²+y²',d:'0s'},{x:155,y:128,t:'2x+5=0',d:'1.2s'},{x:14,y:128,t:'√16=4',d:'0.6s'}].map(({x,y,t,d})=>(
            <text key={t} x={x} y={y} fontSize="11" fontFamily="monospace" fontWeight="bold"
              fill={p} opacity="0.38" className="sc-formula" style={{animationDelay:d}}>{t}</text>
          ))}
        </svg>
      )

    case 'geometry':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor={p} stopOpacity="0.14"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Triangle */}
          <g className="sc-shape-spin" style={{transformOrigin:'80px 80px'}}>
            <polygon points="80,22 136,118 24,118"
              stroke={p} strokeWidth="2.2" fill={p} fillOpacity="0.07"/>
            <line x1="80" y1="22" x2="80" y2="118"
              stroke={p} strokeWidth="1" opacity="0.3" strokeDasharray="4 3"/>
            <line x1="80" y1="80" x2="108" y2="118"
              stroke={p} strokeWidth="1" opacity="0.25" strokeDasharray="3 3"/>
          </g>
          {/* Circle */}
          <circle cx="195" cy="68" r="46" stroke={s} strokeWidth="2" opacity="0.35"/>
          <polygon points="195,22 232,90 158,90"
            stroke={s} strokeWidth="1.8" fill="none" opacity="0.5"/>
          <line x1="158" y1="90" x2="232" y2="90"
            stroke={s} strokeWidth="1.5" opacity="0.4"/>
          {/* Right-angle symbol */}
          <rect x="80" y="108" width="10" height="10"
            stroke={p} strokeWidth="1.5" fill="none" opacity="0.5"/>
          {/* Protractor arc */}
          <path d="M24,118 A56,56 0 0,1 136,118"
            stroke={a} strokeWidth="1.5" opacity="0.4" strokeDasharray="4 3"/>
          {/* Floating formulae */}
          {[{x:8,y:22,t:'a²+b²=c²',d:'0s'},{x:148,y:130,t:'S=πr²',d:'1s'}].map(({x,y,t,d})=>(
            <text key={t} x={x} y={y} fontSize="10" fontFamily="monospace" fontWeight="bold"
              fill={p} opacity="0.38" className="sc-formula" style={{animationDelay:d}}>{t}</text>
          ))}
        </svg>
      )

    case 'mathematics':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id={`cg-${code}`} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor={p} stopOpacity="0.14"/>
              <stop offset="100%" stopColor={s} stopOpacity="0.04"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code})`}/>
          {/* Fine grid */}
          {[0,1,2,3,4,5,6].map(i=>(
            <line key={`v${i}`} x1={i*46} y1="0" x2={i*46} y2="140"
              stroke={p} strokeWidth="0.4" opacity="0.07"/>
          ))}
          {[0,1,2,3].map(i=>(
            <line key={`h${i}`} x1="0" y1={i*46} x2="280" y2={i*46}
              stroke={p} strokeWidth="0.4" opacity="0.07"/>
          ))}
          {/* Axes */}
          <line x1="22" y1="118" x2="130" y2="118" stroke={p} strokeWidth="1.8" opacity="0.4"/>
          <line x1="22" y1="118" x2="22"  y2="20"  stroke={p} strokeWidth="1.8" opacity="0.4"/>
          {/* Parabola */}
          <path d="M22,118 C50,80 80,50 100,58 C120,66 130,100 130,118"
            stroke={s} strokeWidth="2.2" opacity="0.55" fill="none"/>
          {/* 3-D cube */}
          <g className="sc-shape-float" style={{transformOrigin:'200px 68px',animationDelay:'0.3s'}}>
            <rect x="176" y="44" width="48" height="48"
              stroke={p} strokeWidth="2" fill={p} fillOpacity="0.06"/>
            <polygon points="176,44 202,24 250,24 224,44"
              stroke={p} strokeWidth="1.8" fill={p} fillOpacity="0.09"/>
            <polygon points="224,44 250,24 250,72 224,92"
              stroke={s} strokeWidth="1.8" fill={s} fillOpacity="0.07"/>
          </g>
          {[{x:8,y:18,t:'π≈3.14',d:'0s'},{x:140,y:30,t:'∑n',d:'0.8s'},{x:8,y:132,t:'y=mx+b',d:'1.6s'}].map(({x,y,t,d})=>(
            <text key={t} x={x} y={y} fontSize="11" fontFamily="monospace" fontWeight="bold"
              fill={p} opacity="0.38" className="sc-formula" style={{animationDelay:d}}>{t}</text>
          ))}
        </svg>
      )

    case 'informatics':
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <rect width="280" height="140" fill={c.bg} opacity="0.7"/>
          <defs>
            <radialGradient id={`cg-${code}a`} cx="30%" cy="40%" r="45%">
              <stop offset="0%" stopColor={s} stopOpacity="0.28"/>
              <stop offset="100%" stopColor={s} stopOpacity="0"/>
            </radialGradient>
            <radialGradient id={`cg-${code}b`} cx="75%" cy="65%" r="40%">
              <stop offset="0%" stopColor={a} stopOpacity="0.22"/>
              <stop offset="100%" stopColor={a} stopOpacity="0"/>
            </radialGradient>
          </defs>
          <rect width="280" height="140" fill={`url(#cg-${code}a)`}/>
          <rect width="280" height="140" fill={`url(#cg-${code}b)`}/>
          {/* Circuit traces */}
          <path d="M0,70 L40,70 L40,35 L100,35 L100,70 L160,70 L160,105 L220,105"
            stroke={s} strokeWidth="1.8" opacity="0.4"/>
          <path d="M280,35 L240,35 L240,70 L180,70"
            stroke={a} strokeWidth="1.5" opacity="0.3"/>
          {[[40,70],[100,35],[100,70],[160,70],[160,105],[240,35],[240,70]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="4"
              fill={i%2===0?s:a} opacity="0.7"
              className="sc-orbit-glow"
              style={{transformOrigin:`${x}px ${y}px`,animationDelay:`${i*0.18}s`}}/>
          ))}
          {/* Laptop */}
          <g className="sc-ancient-float" style={{transformOrigin:'155px 75px'}}>
            <rect x="108" y="38" width="94" height="62" rx="3"
              fill="#1E293B" stroke={s} strokeWidth="1.8" opacity="0.9"/>
            <rect x="114" y="44" width="82" height="50" rx="2"
              fill="#0F172A" opacity="0.8"/>
            {/* Code */}
            <text x="120" y="60" fontSize="8" fontFamily="monospace" fill={s} opacity="0.9">const x = 42;</text>
            <text x="120" y="72" fontSize="8" fontFamily="monospace" fill={a} opacity="0.8">if (x &gt; 0) {'{'}</text>
            <text x="120" y="84" fontSize="8" fontFamily="monospace" fill={s} opacity="0.7">  return true;</text>
            <rect x="120" y="88" width="6" height="9" fill={s} opacity="0.8"
              className="sc-cell-pulse"/>
            {/* Base */}
            <line x1="102" y1="100" x2="208" y2="100" stroke={s} strokeWidth="2" opacity="0.5"/>
          </g>
          {/* Binary rain */}
          {['0','1','0','1','1'].map((b,i)=>(
            <text key={i} x="20" y={22+i*24} fontSize="12" fontFamily="monospace"
              fill={s} opacity={0.15+(i%3)*0.08}
              className="sc-matrix-fall" style={{animationDelay:`${i*0.28}s`}}>{b}</text>
          ))}
          {['1','0','1','0','0'].map((b,i)=>(
            <text key={i} x="256" y={22+i*24} fontSize="12" fontFamily="monospace"
              fill={a} opacity={0.14+(i%3)*0.07}
              className="sc-matrix-fall" style={{animationDelay:`${i*0.22+0.4}s`}}>{b}</text>
          ))}
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 280 140" fill="none" className="absolute inset-0 w-full h-full">
          <rect width="280" height="140" fill={p} fillOpacity="0.07"/>
          <circle cx="140" cy="70" r="45" stroke={p} strokeWidth="2" opacity="0.3"/>
        </svg>
      )
  }
}

/* ─── Labels ─────────────────────────────────────────────────────────── */
const LBL = {
  ru: { lessons:'уроков', open:'Открыть предмет →', grade:'Ср. оценка' },
  kg: { lessons:'сабак',  open:'Предметти ачуу →',  grade:'Орточо баа' },
  en: { lessons:'lessons',open:'Open subject →',     grade:'Avg grade'  },
}

/* ─── Props ──────────────────────────────────────────────────────────── */
interface SubjectCardProps {
  config: SubjectConfig
  href: string
  locale: 'ru' | 'kg' | 'en'
  lessonCount?: number
  avgGrade?: string | null
  animationDelay?: number
  onOpen?: () => void
}

/* ─── Component ──────────────────────────────────────────────────────── */
export function SubjectCard({
  config, href, locale, lessonCount, avgGrade, animationDelay = 0, onOpen,
}: SubjectCardProps) {
  const { primary, accent, bg } = config.colors
  const name    = config.names[locale]
  const tagline = config.tagline[locale]
  const lbl     = LBL[locale]
  const isDark  = config.code === 'informatics'

  const card = (
    <>
      {/* ── Top visual panel ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{ height: 148 }}>
        {/* Subject-tinted background */}
        <div className="absolute inset-0"
          style={{ background: isDark ? '#0F172A' : `linear-gradient(135deg,${bg} 0%,white 100%)` }}/>

        {/* Animated SVG scene */}
        <MiniScene code={config.code} c={config.colors}/>

        {/* Gradient overlay — fades bottom into card body */}
        <div className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
          style={{ background: `linear-gradient(to bottom, transparent, ${isDark ? '#0F172A' : 'white'})` }}/>

        {/* Subject icon */}
        <div className="absolute top-3 left-3 z-10 flex items-center justify-center w-11 h-11 rounded-xl text-2xl shadow-lg bg-gradient-to-br"
          style={{ background: config.gradientRaw }}>
          <config.icon className="h-8 w-8 text-white" aria-label={name} />
        </div>

        {/* Arrow appears on hover */}
        <div className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-250"
          style={{ background: `${primary}22`, color: primary }}>
          <ArrowRight className="w-4 h-4" strokeWidth={2.5}/>
        </div>
      </div>

      {/* ── Card body ────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 px-5 pb-5 pt-1">
        <h3 className="text-[15px] font-black leading-tight mt-1 transition-colors duration-200"
          style={{ color: isDark ? config.colors.text : primary }}>
          {name}
        </h3>

        <p className="text-xs mt-1 leading-snug line-clamp-2"
          style={{ color: isDark ? `${config.colors.text}88` : '#94A3B8' }}>
          {tagline}
        </p>

        <div className="flex items-center gap-2 mt-3 flex-wrap">
          {typeof lessonCount === 'number' && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: `${primary}14`, color: primary }}>
              <BookOpen className="w-3 h-3" strokeWidth={2}/>
              {lessonCount} {lbl.lessons}
            </span>
          )}
          {avgGrade && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: `${accent}18`, color: accent === '#F97316' ? '#B45309' : accent }}>
              <Star className="w-3 h-3" strokeWidth={2}/>
              {avgGrade}
            </span>
          )}
        </div>

        <div className="mt-3 pt-3 border-t flex items-center justify-between"
          style={{ borderColor: `${primary}14` }}>
          <span className="text-xs font-bold transition-colors duration-200"
            style={{ color: isDark ? config.colors.accent : primary }}>
            {lbl.open}
          </span>
          <div className="w-6 h-6 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform duration-200"
            style={{ background: `${primary}14` }}>
            <ArrowRight className="w-3.5 h-3.5" style={{ color: primary }} strokeWidth={2.5}/>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ boxShadow: `inset 0 0 0 2px ${primary}40` }}/>
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r ${config.gradient}`}/>
    </>
  )

  const className = "sc-card group relative flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border-0 p-0 text-left font-sans shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
  const style = {
    animationDelay: `${animationDelay}ms`,
    background: isDark ? '#0F172A' : 'white',
    boxShadow: `0 4px 24px ${config.colors.bgGlow}`,
  }

  if (onOpen) {
    return <button type="button" onClick={onOpen} className={className} style={style}>{card}</button>
  }

  return (
    <Link
      href={href}
      className={className}
      style={{
        ...style,
      }}
    >
      {card}
    </Link>
  )
}

export default SubjectCard
