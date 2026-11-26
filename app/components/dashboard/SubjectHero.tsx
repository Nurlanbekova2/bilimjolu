'use client'

import React, { useEffect, useRef } from 'react'
import type { SubjectConfig } from '@/lib/subject-config'

/* ─────────────────────────────────────────────────────────────────────────────
   Per-subject animated SVG scene components.
   Each renders a unique educational illustration with CSS-animated elements.
   ───────────────────────────────────────────────────────────────────────────── */

function BiologyScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      {/* Background gradient */}
      <defs>
        <radialGradient id="bio-glow1" cx="30%" cy="40%" r="45%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={c.primary} stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="bio-glow2" cx="80%" cy="60%" r="40%">
          <stop offset="0%" stopColor={c.accent} stopOpacity="0.14"/>
          <stop offset="100%" stopColor={c.accent} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#bio-glow1)"/>
      <rect width="800" height="320" fill="url(#bio-glow2)"/>

      {/* DNA double helix — left side */}
      {[0,1,2,3,4,5,6,7].map(i => (
        <g key={i}>
          <circle cx={80 + i * 18} cy={80 + Math.sin(i * 0.8) * 50} r="5"
            fill={c.primary} opacity="0.7" className="animate-cell-pulse"
            style={{ animationDelay: `${i * 0.15}s` }}/>
          <circle cx={80 + i * 18} cy={160 - Math.sin(i * 0.8) * 50} r="5"
            fill={c.accent} opacity="0.6" className="animate-cell-pulse"
            style={{ animationDelay: `${i * 0.15 + 0.3}s` }}/>
          <line
            x1={80 + i * 18} y1={80 + Math.sin(i * 0.8) * 50}
            x2={80 + i * 18} y2={160 - Math.sin(i * 0.8) * 50}
            stroke={c.secondary} strokeWidth="1.5" opacity="0.4"/>
        </g>
      ))}

      {/* Large cell — center */}
      <g className="animate-micro" style={{ transformOrigin: '400px 160px' }}>
        <circle cx="400" cy="160" r="90" stroke={c.primary} strokeWidth="2.5" fill={c.primary} fillOpacity="0.06"/>
        {/* Nucleus */}
        <circle cx="400" cy="160" r="38" stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity="0.1"/>
        <circle cx="400" cy="160" r="18" fill={c.primary} opacity="0.3"/>
        {/* Mitochondria */}
        <ellipse cx="450" cy="130" rx="22" ry="10" stroke={c.accent} strokeWidth="1.5" fill={c.accent} fillOpacity="0.1" transform="rotate(-20 450 130)"/>
        <ellipse cx="345" cy="190" rx="20" ry="9" stroke={c.accent} strokeWidth="1.5" fill={c.accent} fillOpacity="0.1" transform="rotate(15 345 190)"/>
        {/* Ribosomes */}
        {[[430,165],[380,130],[420,185],[365,150],[445,175]].map(([x,y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill={c.accent} opacity="0.6"/>
        ))}
      </g>

      {/* Floating leaf — right */}
      <g className="animate-leaf-wave" style={{ transformOrigin: '660px 140px' }}>
        <path d="M660,100 C700,80 740,120 700,160 C670,185 630,160 660,100Z"
          fill={c.primary} fillOpacity="0.15" stroke={c.primary} strokeWidth="1.5"/>
        <line x1="660" y1="100" x2="700" y2="160" stroke={c.primary} strokeWidth="1" opacity="0.4"/>
        <line x1="680" y1="110" x2="665" y2="135" stroke={c.primary} strokeWidth="1" opacity="0.3"/>
        <line x1="695" y1="125" x2="680" y2="148" stroke={c.primary} strokeWidth="1" opacity="0.3"/>
      </g>

      {/* Floating microorganisms */}
      {[[680,230,8],[720,200,6],[640,260,5],[700,270,7]].map(([x,y,r], i) => (
        <circle key={i} cx={x} cy={y} r={r}
          fill={c.accent} opacity="0.4"
          className="animate-micro"
          style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.4}s` }}/>
      ))}

      {/* Plant / stem growing bottom-left */}
      <path d="M150,320 C150,260 170,220 160,180" stroke={c.primary} strokeWidth="3" opacity="0.4"/>
      <path d="M160,220 C180,200 220,205 215,225" stroke={c.primary} strokeWidth="2" fill={c.primary} fillOpacity="0.1" opacity="0.5"/>
      <path d="M155,250 C130,232 100,240 108,260" stroke={c.primary} strokeWidth="2" fill={c.primary} fillOpacity="0.1" opacity="0.5"/>
    </svg>
  )
}

function ChemistryScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="chem-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.15"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.08"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#chem-glow)"/>

      {/* Central molecule — benzene ring */}
      <g style={{ transformOrigin: '400px 150px' }} className="animate-mol-float">
        <polygon points="400,70 452,100 452,160 400,190 348,160 348,100"
          stroke={c.primary} strokeWidth="2.5" fill={c.primary} fillOpacity="0.07"/>
        <polygon points="400,88 436,108 436,148 400,168 364,148 364,108"
          stroke={c.secondary} strokeWidth="1.5" fill="none" opacity="0.5"/>
        {[[400,70],[452,100],[452,160],[400,190],[348,160],[348,100]].map(([x,y],i) => (
          <circle key={i} cx={x} cy={y} r="8" fill={c.primary} opacity="0.7"
            className="animate-cell-pulse" style={{ animationDelay: `${i*0.2}s` }}/>
        ))}
        {/* Bond lines extending outward */}
        <line x1="400" y1="70"  x2="400" y2="40"  stroke={c.accent} strokeWidth="2" opacity="0.5"/>
        <line x1="452" y1="100" x2="478" y2="85"  stroke={c.accent} strokeWidth="2" opacity="0.5"/>
        <line x1="452" y1="160" x2="478" y2="175" stroke={c.accent} strokeWidth="2" opacity="0.5"/>
        <line x1="400" y1="190" x2="400" y2="220" stroke={c.accent} strokeWidth="2" opacity="0.5"/>
        <line x1="348" y1="160" x2="322" y2="175" stroke={c.accent} strokeWidth="2" opacity="0.5"/>
        <line x1="348" y1="100" x2="322" y2="85"  stroke={c.accent} strokeWidth="2" opacity="0.5"/>
      </g>

      {/* Atom with orbiting electrons — left */}
      <g style={{ transformOrigin: '160px 160px' }}>
        <circle cx="160" cy="160" r="14" fill={c.primary} opacity="0.8"/>
        <ellipse cx="160" cy="160" rx="55" ry="22" stroke={c.secondary} strokeWidth="1.5" opacity="0.4"/>
        <ellipse cx="160" cy="160" rx="55" ry="22" stroke={c.secondary} strokeWidth="1.5" opacity="0.4" transform="rotate(60 160 160)"/>
        <ellipse cx="160" cy="160" rx="55" ry="22" stroke={c.secondary} strokeWidth="1.5" opacity="0.4" transform="rotate(120 160 160)"/>
        <circle cx="215" cy="160" r="6" fill={c.accent} opacity="0.9" className="animate-atom-orbit" style={{ transformOrigin: '160px 160px' }}/>
        <circle cx="160" cy="138" r="5" fill={c.accent} opacity="0.8" className="animate-atom-orbit2" style={{ transformOrigin: '160px 160px' }}/>
        <circle cx="130" cy="204" r="5" fill={c.secondary} opacity="0.8" className="animate-atom-orbit3" style={{ transformOrigin: '160px 160px' }}/>
      </g>

      {/* Flask — right side */}
      <g className="animate-ancient-float" style={{ transformOrigin: '660px 180px' }}>
        <path d="M630,100 L630,160 L600,230 L720,230 L690,160 L690,100 Z"
          stroke={c.primary} strokeWidth="2.5" fill={c.primary} fillOpacity="0.08"/>
        <line x1="618" y1="100" x2="702" y2="100" stroke={c.primary} strokeWidth="2.5"/>
        {/* Liquid */}
        <path d="M604,210 C630,200 690,205 716,210 L720,230 L600,230 Z"
          fill={c.secondary} fillOpacity="0.25"/>
        {/* Bubbles */}
        {[[640,205,4],[660,195,3],[675,208,5]].map(([x,y,r],i) => (
          <circle key={i} cx={x} cy={y} r={r}
            fill={c.accent} opacity="0.6"
            className="animate-bubble-rise"
            style={{ animationDelay: `${i * 0.5}s`, transformOrigin: `${x}px ${y}px` }}/>
        ))}
      </g>

      {/* Floating formula text */}
      {[
        { x: 50,  y: 60,  t: 'H₂O',  delay: '0s' },
        { x: 530, y: 50,  t: 'CO₂',  delay: '0.8s' },
        { x: 700, y: 290, t: 'NaCl', delay: '1.6s' },
        { x: 100, y: 290, t: 'CH₄',  delay: '2.4s' },
      ].map(({ x, y, t, delay }) => (
        <text key={t} x={x} y={y} fontSize="16" fontFamily="monospace" fontWeight="bold"
          fill={c.accent} opacity="0.45" className="animate-formula"
          style={{ animationDelay: delay }}>
          {t}
        </text>
      ))}
    </svg>
  )
}

function PhysicsScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="phys-glow" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.2"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.05"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#phys-glow)"/>

      {/* Star field */}
      {[[50,30],[120,80],[200,15],[300,50],[500,25],[600,70],[750,30],[700,100],[150,200],[680,250]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r={i%3===0?2:1}
          fill={c.accent} opacity={0.3 + (i%3)*0.2}
          className="animate-cell-pulse"
          style={{ animationDelay: `${i * 0.3}s` }}/>
      ))}

      {/* Sun / star — center-left */}
      <g style={{ transformOrigin: '220px 150px' }}>
        <circle cx="220" cy="150" r="40" fill={c.primary} opacity="0.15" className="animate-orbit-glow" style={{ transformOrigin: '220px 150px' }}/>
        <circle cx="220" cy="150" r="28" fill={c.primary} opacity="0.6"/>
        {/* Rays */}
        {[0,45,90,135,180,225,270,315].map((deg,i) => (
          <line key={i}
            x1={220 + Math.cos(deg*Math.PI/180)*32} y1={150 + Math.sin(deg*Math.PI/180)*32}
            x2={220 + Math.cos(deg*Math.PI/180)*48} y2={150 + Math.sin(deg*Math.PI/180)*48}
            stroke={c.accent} strokeWidth="2" opacity="0.5"
            className="animate-light-ray" style={{ animationDelay: `${i*0.1}s` }}/>
        ))}
      </g>

      {/* Orbiting planet 1 */}
      <g style={{ transformOrigin: '220px 150px' }} className="animate-planet-orbit">
        <circle cx="290" cy="150" r="12" fill={c.secondary} opacity="0.8"/>
        <circle cx="290" cy="150" r="6"  fill={c.accent} opacity="0.5"/>
      </g>
      <ellipse cx="220" cy="150" rx="70" ry="28" stroke={c.secondary} strokeWidth="1" opacity="0.25"/>

      {/* Orbiting planet 2 */}
      <g style={{ transformOrigin: '220px 150px' }} className="animate-planet-orbit2">
        <circle cx="330" cy="150" r="8" fill={c.accent} opacity="0.7"/>
      </g>
      <ellipse cx="220" cy="150" rx="110" ry="44" stroke={c.accent} strokeWidth="1" opacity="0.15"/>

      {/* Wave / oscillation — right half */}
      <path
        d="M440,100 C460,80 480,120 500,100 C520,80 540,120 560,100 C580,80 600,120 620,100 C640,80 660,120 680,100 C700,80 720,120 740,100"
        stroke={c.accent} strokeWidth="2.5" opacity="0.5"/>
      <path
        d="M440,160 C460,140 480,180 500,160 C520,140 540,180 560,160 C580,140 600,180 620,160 C640,140 660,180 680,160 C700,140 720,180 740,160"
        stroke={c.secondary} strokeWidth="2" opacity="0.4"/>
      <path
        d="M440,220 C460,200 480,240 500,220 C520,200 540,240 560,220 C580,200 600,240 620,220 C640,200 660,240 680,220 C700,200 720,240 740,220"
        stroke={c.primary} strokeWidth="1.5" opacity="0.3"/>

      {/* Magnetic field arcs */}
      {[0,1,2].map(i => (
        <path key={i}
          d={`M ${560+i*12},260 C ${570+i*12},230 ${620-i*12},230 ${630-i*12},260`}
          stroke={c.secondary} strokeWidth="1.5" opacity={0.5 - i*0.12}/>
      ))}

      {/* Force arrows */}
      <defs>
        <marker id="arrow-phys" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill={c.accent} opacity="0.7"/>
        </marker>
      </defs>
      <line x1="80" y1="270" x2="160" y2="270" stroke={c.accent} strokeWidth="2" opacity="0.6" markerEnd="url(#arrow-phys)"/>
      <line x1="80" y1="250" x2="80"  y2="175" stroke={c.accent} strokeWidth="2" opacity="0.6" markerEnd="url(#arrow-phys)"/>
    </svg>
  )
}

function MathScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="math-glow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.1"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.04"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#math-glow)"/>

      {/* Grid overlay */}
      {[0,1,2,3,4,5,6,7,8,9,10].map(i => (
        <line key={`v${i}`} x1={i*80} y1="0" x2={i*80} y2="320" stroke={c.primary} strokeWidth="0.5" opacity="0.08"/>
      ))}
      {[0,1,2,3,4].map(i => (
        <line key={`h${i}`} x1="0" y1={i*80} x2="800" y2={i*80} stroke={c.primary} strokeWidth="0.5" opacity="0.08"/>
      ))}

      {/* Coordinate axes */}
      <line x1="80" y1="280" x2="380" y2="280" stroke={c.primary} strokeWidth="2" opacity="0.4"/>
      <line x1="80" y1="280" x2="80"  y2="60"  stroke={c.primary} strokeWidth="2" opacity="0.4"/>
      {/* Function curve */}
      <path d="M80,260 C120,240 160,180 200,200 C240,220 280,160 320,140 C360,120 380,100 400,90"
        stroke={c.accent} strokeWidth="2.5" opacity="0.6"/>

      {/* Floating 3D cube — center */}
      <g className="animate-shape-float" style={{ transformOrigin: '460px 150px' }}>
        {/* Front face */}
        <rect x="410" y="100" width="90" height="90" stroke={c.primary} strokeWidth="2.5" fill={c.primary} fillOpacity="0.07"/>
        {/* Top face */}
        <polygon points="410,100 445,70 535,70 500,100" stroke={c.primary} strokeWidth="2" fill={c.primary} fillOpacity="0.1"/>
        {/* Right face */}
        <polygon points="500,100 535,70 535,160 500,190" stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity="0.08"/>
      </g>

      {/* Triangle — left */}
      <g className="animate-shape-spin" style={{ transformOrigin: '180px 190px' }}>
        <polygon points="180,110 240,250 120,250" stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity="0.08"/>
        <line x1="180" y1="110" x2="180" y2="250" stroke={c.secondary} strokeWidth="1" opacity="0.3" strokeDasharray="4 4"/>
      </g>

      {/* Circle with inscribed polygon — right */}
      <g style={{ transformOrigin: '660px 160px' }}>
        <circle cx="660" cy="160" r="70" stroke={c.primary} strokeWidth="2" opacity="0.3"/>
        <polygon points="660,90 721,130 721,190 660,230 599,190 599,130"
          stroke={c.accent} strokeWidth="2" fill="none" opacity="0.5"/>
      </g>

      {/* Floating formulas */}
      {[
        { x: 540, y: 50,  t: 'a²+b²=c²', delay: '0s' },
        { x: 50,  y: 50,  t: 'π≈3.14',   delay: '1s' },
        { x: 60,  y: 290, t: 'y=mx+b',   delay: '2s' },
        { x: 580, y: 290, t: '∑∞',        delay: '1.5s' },
      ].map(({ x, y, t, delay }) => (
        <text key={t} x={x} y={y} fontSize="14" fontFamily="monospace" fontWeight="bold"
          fill={c.primary} opacity="0.4" className="animate-formula"
          style={{ animationDelay: delay }}>
          {t}
        </text>
      ))}
    </svg>
  )
}

function GeographyScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="geo-glow" cx="35%" cy="50%" r="50%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#geo-glow)"/>

      {/* Globe — center */}
      <g className="animate-earth-glow" style={{ transformOrigin: '400px 155px' }}>
        <circle cx="400" cy="155" r="115" fill={c.primary} fillOpacity="0.07" stroke={c.primary} strokeWidth="2.5"/>
        {/* Latitude lines */}
        {[-60,-30,0,30,60].map((lat,i) => {
          const y = 155 + (lat/90)*115
          const halfW = Math.sqrt(Math.max(0, 115*115 - (y-155)*(y-155)))
          return <line key={i} x1={400-halfW} y1={y} x2={400+halfW} y2={y}
            stroke={c.secondary} strokeWidth="1" opacity="0.25"/>
        })}
        {/* Longitude lines */}
        {[-3,-2,-1,0,1,2,3].map((n,i) => (
          <ellipse key={i} cx="400" cy="155" rx={Math.abs(n)*35+5} ry="115"
            stroke={c.secondary} strokeWidth="1" opacity="0.2"/>
        ))}
        {/* Continent blobs (simplified) */}
        <path d="M360,80 C380,75 420,85 430,100 C440,115 435,135 420,140 C405,145 370,138 358,120 C348,105 345,88 360,80Z"
          fill={c.secondary} opacity="0.25"/>
        <path d="M395,160 C410,155 440,165 445,180 C450,195 435,210 415,212 C398,213 383,200 382,185 C381,170 383,163 395,160Z"
          fill={c.secondary} opacity="0.2"/>
      </g>

      {/* Mountains — left */}
      <g>
        <polygon points="80,280 130,180 180,280" fill={c.primary} opacity="0.2"/>
        <polygon points="120,280 185,160 250,280" fill={c.primary} opacity="0.25"/>
        <polygon points="60,280 110,210 160,280" fill={c.secondary} opacity="0.15"/>
        {/* Snow caps */}
        <polygon points="130,180 148,205 112,205" fill="white" opacity="0.4"/>
        <polygon points="185,160 205,188 165,188" fill="white" opacity="0.4"/>
      </g>

      {/* Ocean waves — bottom */}
      <g className="animate-wave" style={{ transformOrigin: '400px 300px' }}>
        <path d="M0,300 C80,290 160,310 240,300 C320,290 400,310 480,300 C560,290 640,310 720,300 L720,320 L0,320 Z"
          fill={c.primary} fillOpacity="0.12"/>
        <path d="M0,310 C80,300 160,320 240,310 C320,300 400,320 480,310 C560,300 640,320 720,310 L720,320 L0,320 Z"
          fill={c.primary} fillOpacity="0.08"/>
      </g>

      {/* Location pins */}
      {[[580,80],[650,130],[700,90]].map(([x,y],i) => (
        <g key={i} className="animate-pin" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i*0.5}s` }}>
          <circle cx={x} cy={y} r="8" fill={c.accent} opacity="0.8"/>
          <circle cx={x} cy={y} r="4" fill="white" opacity="0.9"/>
          <line x1={x} y1={y+8} x2={x} y2={y+20} stroke={c.accent} strokeWidth="2" opacity="0.7"/>
        </g>
      ))}

      {/* Cloud */}
      <g className="animate-cloud" style={{ animationDelay: '0s' }}>
        <ellipse cx="650" cy="210" rx="40" ry="18" fill="white" opacity="0.3"/>
        <ellipse cx="678" cy="204" rx="28" ry="16" fill="white" opacity="0.3"/>
        <ellipse cx="626" cy="208" rx="24" ry="14" fill="white" opacity="0.3"/>
      </g>
      <g className="animate-cloud" style={{ animationDelay: '3s' }}>
        <ellipse cx="140" cy="120" rx="36" ry="16" fill="white" opacity="0.25"/>
        <ellipse cx="164" cy="114" rx="24" ry="14" fill="white" opacity="0.25"/>
      </g>
    </svg>
  )
}

function HistoryScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="hist-glow" cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.14"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.06"/>
        </radialGradient>
        {/* Parchment texture suggestion */}
        <filter id="parch">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
          <feBlend in="SourceGraphic" mode="multiply"/>
        </filter>
      </defs>
      <rect width="800" height="320" fill="url(#hist-glow)"/>
      {/* Old paper overlay */}
      <rect width="800" height="320" fill={c.bg} opacity="0.4"/>

      {/* Greek columns — center */}
      {[320,370,420,470].map((x,i) => (
        <g key={i} className="animate-ancient-float" style={{ transformOrigin: `${x}px 180px`, animationDelay: `${i*0.2}s` }}>
          {/* Capital */}
          <rect x={x-16} y="60"  width="32" height="10" fill={c.primary} opacity="0.35"/>
          {/* Shaft */}
          <rect x={x-10} y="70"  width="20" height="160" fill={c.primary} opacity="0.2"/>
          {/* Base */}
          <rect x={x-14} y="230" width="28" height="8" fill={c.primary} opacity="0.35"/>
          {/* Fluting lines */}
          {[-4,0,4].map(dx => (
            <line key={dx} x1={x+dx} y1="70" x2={x+dx} y2="230" stroke={c.secondary} strokeWidth="0.5" opacity="0.3"/>
          ))}
        </g>
      ))}
      {/* Entablature */}
      <rect x="304" y="50" width="184" height="12" fill={c.primary} opacity="0.3"/>
      {/* Triangle pediment */}
      <polygon points="304,50 396,20 488,50" stroke={c.primary} strokeWidth="2" fill={c.secondary} fillOpacity="0.1" opacity="0.5"/>

      {/* Ancient map scrolls — left */}
      <g className="animate-ancient-float" style={{ transformOrigin: '130px 160px', animationDelay: '0.4s' }}>
        <rect x="80" y="100" width="100" height="130" rx="4" fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.6"/>
        {/* Scroll rollers */}
        <ellipse cx="130" cy="100" rx="52" ry="8" fill={c.secondary} opacity="0.4"/>
        <ellipse cx="130" cy="230" rx="52" ry="8" fill={c.secondary} opacity="0.4"/>
        {/* Map lines */}
        <path d="M95,130 C110,125 140,135 155,128" stroke={c.primary} strokeWidth="1.5" opacity="0.5"/>
        <path d="M95,150 C115,145 145,155 155,148" stroke={c.primary} strokeWidth="1.5" opacity="0.5"/>
        <path d="M95,170 C108,165 138,175 155,168" stroke={c.primary} strokeWidth="1.5" opacity="0.5"/>
        {/* Continent blob */}
        <path d="M100,185 C112,178 140,183 148,195 C152,205 140,215 125,214 C110,213 98,205 100,185Z"
          fill={c.primary} opacity="0.2"/>
      </g>

      {/* Timeline — bottom */}
      <g className="animate-timeline-pulse" style={{ transformOrigin: '400px 290px' }}>
        <line x1="80" y1="290" x2="720" y2="290" stroke={c.secondary} strokeWidth="2.5" opacity="0.4"/>
        {[120,220,320,420,520,620,720].map((x,i) => (
          <g key={i}>
            <circle cx={x} cy="290" r="6" fill={c.primary} opacity="0.6"
              className="animate-cell-pulse" style={{ animationDelay: `${i*0.2}s` }}/>
            <line x1={x} y1="284" x2={x} y2="275" stroke={c.secondary} strokeWidth="1.5" opacity="0.5"/>
          </g>
        ))}
      </g>

      {/* Artifact vase — right */}
      <g className="animate-ancient-float" style={{ transformOrigin: '660px 180px', animationDelay: '0.6s' }}>
        <path d="M630,110 C620,120 615,145 618,165 C615,180 610,200 615,220 C622,240 700,240 707,220 C712,200 707,180 704,165 C707,145 702,120 692,110 Z"
          stroke={c.primary} strokeWidth="2" fill={c.primary} fillOpacity="0.1"/>
        <line x1="618" y1="165" x2="604" y2="175" stroke={c.primary} strokeWidth="2" opacity="0.4"/>
        <line x1="704" y1="165" x2="718" y2="175" stroke={c.primary} strokeWidth="2" opacity="0.4"/>
        {/* Decorative band */}
        <line x1="618" y1="145" x2="704" y2="145" stroke={c.secondary} strokeWidth="1.5" opacity="0.4"/>
        <line x1="615" y1="210" x2="707" y2="210" stroke={c.secondary} strokeWidth="1.5" opacity="0.4"/>
      </g>
    </svg>
  )
}

function KyrgyzScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="kyr-glow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.12"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#kyr-glow)"/>

      {/* Mountains — Kyrgyz landscape */}
      <polygon points="0,320 80,160 160,220 240,120 340,220 420,140 500,220 560,160 640,220 720,100 800,180 800,320"
        fill={c.primary} fillOpacity="0.1" stroke={c.primary} strokeWidth="1" opacity="0.3"/>
      {/* Snow peaks */}
      <polygon points="240,120 268,155 212,155" fill="white" opacity="0.35"/>
      <polygon points="720,100 748,138 692,138" fill="white" opacity="0.35"/>
      <polygon points="420,140 442,170 398,170" fill="white" opacity="0.3"/>

      {/* Tunduk (yurt roof wheel) — center ornament */}
      <g className="animate-ornament-spin" style={{ transformOrigin: '400px 155px' }}>
        <circle cx="400" cy="155" r="60" stroke={c.primary} strokeWidth="2.5" opacity="0.4"/>
        <circle cx="400" cy="155" r="20" stroke={c.primary} strokeWidth="2" opacity="0.5"/>
        {[0,45,90,135,180,225,270,315].map((deg,i) => (
          <line key={i}
            x1={400 + Math.cos(deg*Math.PI/180)*20} y1={155 + Math.sin(deg*Math.PI/180)*20}
            x2={400 + Math.cos(deg*Math.PI/180)*60} y2={155 + Math.sin(deg*Math.PI/180)*60}
            stroke={c.primary} strokeWidth="1.5" opacity="0.5"/>
        ))}
        {/* Inner ornament ring */}
        <circle cx="400" cy="155" r="40" stroke={c.accent} strokeWidth="1" opacity="0.35" strokeDasharray="6 4"/>
      </g>

      {/* Open book — left */}
      <g className="animate-book-open" style={{ transformOrigin: '160px 170px' }}>
        <path d="M80,120 C120,110 160,115 160,120 L160,220 C160,220 120,215 80,225 Z"
          fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.7"/>
        <path d="M240,120 C200,110 160,115 160,120 L160,220 C160,220 200,215 240,225 Z"
          fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.7"/>
        {/* Text lines */}
        {[140,155,170,185,200].map((y,i) => (
          <line key={i} x1={i%2===0?95:100} y1={y} x2={i%2===0?148:145} y2={y}
            stroke={c.primary} strokeWidth="1.2" opacity="0.35"/>
        ))}
        {[140,155,170,185,200].map((y,i) => (
          <line key={i} x1={i%2===0?172:175} y1={y} x2={i%2===0?225:220} y2={y}
            stroke={c.primary} strokeWidth="1.2" opacity="0.35"/>
        ))}
      </g>

      {/* Floating Kyrgyz letters */}
      {[
        { x: 540, y: 80,  t: 'А', delay: '0s' },
        { x: 580, y: 120, t: 'Б', delay: '0.6s' },
        { x: 620, y: 90,  t: 'К', delay: '1.2s' },
        { x: 660, y: 130, t: 'Ж', delay: '1.8s' },
        { x: 700, y: 80,  t: 'Ы', delay: '2.4s' },
      ].map(({ x, y, t, delay }) => (
        <text key={t} x={x} y={y} fontSize="28" fontFamily="serif" fontWeight="bold"
          fill={c.primary} opacity="0.3" className="animate-letter-float"
          style={{ animationDelay: delay }}>
          {t}
        </text>
      ))}

      {/* Traditional ornament border elements */}
      {[0,1,2,3,4,5,6,7].map(i => (
        <path key={i}
          d={`M ${i*100+10},310 C ${i*100+25},295 ${i*100+50},295 ${i*100+90},310`}
          stroke={c.secondary} strokeWidth="2" fill="none" opacity="0.3"/>
      ))}
    </svg>
  )
}

function RussianScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="rus-glow" cx="40%" cy="40%" r="55%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.14"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#rus-glow)"/>

      {/* Large open book — center */}
      <g className="animate-page-flip" style={{ transformOrigin: '400px 170px' }}>
        {/* Left page */}
        <path d="M200,80 C280,70 390,75 400,80 L400,255 C390,255 280,250 200,260 Z"
          fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.7"/>
        {/* Right page */}
        <path d="M600,80 C520,70 410,75 400,80 L400,255 C410,255 520,250 600,260 Z"
          fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.7"/>
        {/* Spine */}
        <line x1="400" y1="78" x2="400" y2="256" stroke={c.primary} strokeWidth="3" opacity="0.5"/>
        {/* Text lines — left page */}
        {[115,132,149,166,183,200,217].map((y,i) => (
          <line key={i} x1={215} y1={y} x2={i===0?385:i%3===0?355:375} y2={y}
            stroke={c.primary} strokeWidth="1.5" opacity="0.25"/>
        ))}
        {/* Text lines — right page */}
        {[115,132,149,166,183,200,217].map((y,i) => (
          <line key={i} x1={415} y1={y} x2={i%3===0?545:565} y2={y}
            stroke={c.primary} strokeWidth="1.5" opacity="0.25"/>
        ))}
        {/* Decorative capital letter */}
        <text x="215" y="130" fontSize="42" fontFamily="serif" fill={c.primary} opacity="0.2">Д</text>
        <text x="415" y="130" fontSize="42" fontFamily="serif" fill={c.primary} opacity="0.2">Р</text>
      </g>

      {/* Grammar diagram — right */}
      <g className="animate-ancient-float" style={{ transformOrigin: '680px 200px', animationDelay: '0.5s' }}>
        <rect x="620" y="160" width="120" height="36" rx="6" stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity="0.1"/>
        <text x="628" y="183" fontSize="13" fontFamily="serif" fill={c.secondary} opacity="0.7">Существ.</text>
        <line x1="680" y1="196" x2="680" y2="216" stroke={c.secondary} strokeWidth="1.5" opacity="0.4"/>
        <rect x="634" y="216" width="92" height="30" rx="5" stroke={c.accent} strokeWidth="1.5" fill={c.accent} fillOpacity="0.08"/>
        <text x="642" y="236" fontSize="12" fontFamily="serif" fill={c.accent} opacity="0.6">Падежи</text>
      </g>

      {/* Ink quill — left */}
      <g className="animate-quill" style={{ transformOrigin: '130px 160px', animationDelay: '0.3s' }}>
        <path d="M130,80 C160,90 175,120 160,145 C148,135 135,130 130,145 C128,120 120,95 130,80Z"
          fill={c.primary} opacity="0.25" stroke={c.primary} strokeWidth="1.5"/>
        <line x1="148" y1="130" x2="100" y2="200" stroke={c.primary} strokeWidth="1.5" opacity="0.4"/>
        {/* Ink stroke */}
        <path d="M100,200 C110,205 120,195 115,185" stroke={c.secondary} strokeWidth="2" opacity="0.5"/>
      </g>

      {/* Floating Cyrillic letters */}
      {[
        { x: 50,  y: 60,  t: 'Я', delay: '0s' },
        { x: 730, y: 60,  t: 'Ю', delay: '0.8s' },
        { x: 60,  y: 290, t: 'Э', delay: '1.6s' },
        { x: 720, y: 290, t: 'Ё', delay: '2.4s' },
      ].map(({ x, y, t, delay }) => (
        <text key={t} x={x} y={y} fontSize="32" fontFamily="serif" fontWeight="bold"
          fill={c.primary} opacity="0.2" className="animate-letter-float"
          style={{ animationDelay: delay }}>
          {t}
        </text>
      ))}
    </svg>
  )
}

function EnglishScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="eng-glow" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.14"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#eng-glow)"/>

      {/* World map outline — simplified */}
      <g opacity="0.15">
        {/* Americas blob */}
        <path d="M120,80 C140,70 165,90 170,115 C175,140 165,165 150,175 C135,185 110,180 100,160 C90,140 95,95 120,80Z" fill={c.primary}/>
        {/* Europe/Africa */}
        <path d="M280,70 C300,65 325,80 330,100 C335,125 320,150 305,160 C290,170 268,165 260,145 C252,125 258,78 280,70Z" fill={c.primary}/>
        {/* Asia */}
        <path d="M380,60 C430,50 490,70 500,100 C510,130 490,165 455,175 C420,185 375,170 362,145 C350,120 355,72 380,60Z" fill={c.primary}/>
        {/* Australia */}
        <path d="M500,180 C520,172 545,180 548,200 C551,218 535,232 515,230 C498,228 490,215 492,198 Z" fill={c.primary}/>
      </g>

      {/* Speech bubble 1 — left */}
      <g className="animate-speech-pop" style={{ animationDelay: '0.2s', transformOrigin: '155px 130px' }}>
        <rect x="80" y="90" width="150" height="60" rx="14" fill={c.bg} stroke={c.primary} strokeWidth="2.5" opacity="0.9"/>
        <path d="M105,150 L95,172 L130,153" fill={c.bg} stroke={c.primary} strokeWidth="2.5"/>
        <text x="102" y="128" fontSize="15" fontFamily="sans-serif" fontWeight="bold" fill={c.primary} opacity="0.8">Hello! 👋</text>
      </g>

      {/* Speech bubble 2 — right */}
      <g className="animate-speech-pop" style={{ animationDelay: '0.6s', transformOrigin: '630px 170px' }}>
        <rect x="555" y="130" width="150" height="60" rx="14" fill={c.bg} stroke={c.secondary} strokeWidth="2.5" opacity="0.9"/>
        <path d="M695,190 L705,212 L670,193" fill={c.bg} stroke={c.secondary} strokeWidth="2.5"/>
        <text x="572" y="168" fontSize="15" fontFamily="sans-serif" fontWeight="bold" fill={c.secondary} opacity="0.8">How are you?</text>
      </g>

      {/* Speech bubble 3 */}
      <g className="animate-speech-pop" style={{ animationDelay: '1s', transformOrigin: '400px 80px' }}>
        <rect x="310" y="45" width="180" height="55" rx="14" fill={c.bg} stroke={c.accent} strokeWidth="2" opacity="0.9"/>
        <path d="M340,100 L332,118 L365,103" fill={c.bg} stroke={c.accent} strokeWidth="2"/>
        <text x="328" y="78" fontSize="14" fontFamily="sans-serif" fontWeight="bold" fill={c.accent} opacity="0.9">I love learning!</text>
      </g>

      {/* Floating vocabulary words */}
      {[
        { x: 60,  y: 240, t: 'Vocabulary', delay: '0s',   op: 0.3 },
        { x: 540, y: 50,  t: 'Grammar',    delay: '1s',   op: 0.25 },
        { x: 650, y: 270, t: 'Reading',    delay: '2s',   op: 0.3 },
        { x: 220, y: 260, t: 'Writing',    delay: '1.5s', op: 0.25 },
      ].map(({ x, y, t, delay, op }) => (
        <text key={t} x={x} y={y} fontSize="16" fontFamily="sans-serif" fontWeight="600"
          fill={c.primary} opacity={op} className="animate-word-float"
          style={{ animationDelay: delay }}>
          {t}
        </text>
      ))}

      {/* Airplane trail */}
      <g className="animate-plane" style={{ transformOrigin: '400px 200px' }}>
        <text x="380" y="210" fontSize="22">✈️</text>
        <path d="M340,220 C360,215 375,210 388,207" stroke={c.secondary} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4"/>
      </g>
    </svg>
  )
}

function InformaticsScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="info-glow1" cx="30%" cy="40%" r="45%">
          <stop offset="0%" stopColor={c.secondary} stopOpacity="0.25"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="info-glow2" cx="75%" cy="60%" r="40%">
          <stop offset="0%" stopColor={c.accent} stopOpacity="0.2"/>
          <stop offset="100%" stopColor={c.accent} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill={c.bg} opacity="0.6"/>
      <rect width="800" height="320" fill="url(#info-glow1)"/>
      <rect width="800" height="320" fill="url(#info-glow2)"/>

      {/* Circuit board grid */}
      {[80,160,240,320,400,480,560,640,720].map(x => (
        <line key={`v${x}`} x1={x} y1="0" x2={x} y2="320" stroke={c.secondary} strokeWidth="0.5" opacity="0.1"/>
      ))}
      {[40,80,120,160,200,240,280].map(y => (
        <line key={`h${y}`} x1="0" y1={y} x2="800" y2={y} stroke={c.secondary} strokeWidth="0.5" opacity="0.1"/>
      ))}

      {/* Circuit traces */}
      <path d="M0,160 L80,160 L80,80 L200,80 L200,160 L320,160 L320,240 L440,240"
        stroke={c.secondary} strokeWidth="2" opacity="0.4" className="animate-circuit"/>
      <path d="M800,80 L720,80 L720,160 L600,160 L600,80 L480,80"
        stroke={c.accent} strokeWidth="2" opacity="0.3" className="animate-circuit"
        style={{ animationDelay: '0.5s' }}/>
      <path d="M0,240 L120,240 L120,120 L280,120"
        stroke={c.secondary} strokeWidth="1.5" opacity="0.25" className="animate-circuit"
        style={{ animationDelay: '1s' }}/>

      {/* Circuit nodes */}
      {[[80,160],[200,80],[320,160],[440,240],[720,160],[600,80],[120,240]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r="5"
          fill={i%2===0 ? c.secondary : c.accent} opacity="0.7"
          className="animate-orbit-glow"
          style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i*0.2}s` }}/>
      ))}

      {/* Laptop screen — center */}
      <g className="animate-ancient-float" style={{ transformOrigin: '400px 170px' }}>
        {/* Screen */}
        <rect x="300" y="80" width="200" height="130" rx="6" fill="#0F172A" stroke={c.secondary} strokeWidth="2.5" opacity="0.9"/>
        <rect x="308" y="88" width="184" height="114" rx="4" fill="#0F172A" opacity="0.8"/>
        {/* Code lines */}
        <text x="318" y="108" fontSize="10" fontFamily="monospace" fill={c.secondary} opacity="0.9">
          {'const learn = () => {'}
        </text>
        <text x="326" y="122" fontSize="10" fontFamily="monospace" fill={c.accent} opacity="0.8">
          {'  return "BilimJolu";'}
        </text>
        <text x="318" y="136" fontSize="10" fontFamily="monospace" fill={c.secondary} opacity="0.9">
          {'}'}
        </text>
        {/* Cursor blink */}
        <rect x="318" y="148" width="8" height="12" fill={c.secondary} opacity="0.8"
          className="animate-cell-pulse"/>
        {/* Keyboard */}
        <rect x="285" y="210" width="230" height="22" rx="4" fill="#1E293B" stroke={c.secondary} strokeWidth="1.5" opacity="0.8"/>
        {/* Keyboard dots */}
        {[0,1,2,3,4,5,6,7,8].map(i => (
          <rect key={i} x={295+i*22} y="216" width="16" height="10" rx="2" fill="#334155" opacity="0.6"/>
        ))}
        {/* Stand */}
        <line x1="400" y1="232" x2="400" y2="246" stroke={c.secondary} strokeWidth="2" opacity="0.5"/>
        <line x1="370" y1="246" x2="430" y2="246" stroke={c.secondary} strokeWidth="2" opacity="0.5"/>
      </g>

      {/* Binary rain — left column */}
      {['0','1','0','1','1','0','1','0'].map((bit, i) => (
        <text key={i} x="50" y={40 + i * 34} fontSize="16" fontFamily="monospace"
          fill={c.secondary} opacity={0.15 + (i%3)*0.1}
          className="animate-matrix-fall"
          style={{ animationDelay: `${i * 0.3}s` }}>
          {bit}
        </text>
      ))}
      {/* Binary rain — right column */}
      {['1','0','1','0','0','1','0','1'].map((bit, i) => (
        <text key={i} x="740" y={40 + i * 34} fontSize="16" fontFamily="monospace"
          fill={c.accent} opacity={0.15 + (i%3)*0.1}
          className="animate-matrix-fall"
          style={{ animationDelay: `${i * 0.25 + 0.5}s` }}>
          {bit}
        </text>
      ))}

      {/* Scan line overlay */}
      <rect x="0" y="0" width="800" height="4" fill={c.secondary} opacity="0.08"
        className="animate-scan-line"/>
    </svg>
  )
}

function LiteratureScene({ c }: { c: SubjectConfig['colors'] }) {
  return (
    <svg viewBox="0 0 800 320" fill="none" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="lit-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={c.primary} stopOpacity="0.12"/>
          <stop offset="100%" stopColor={c.secondary} stopOpacity="0.06"/>
        </radialGradient>
      </defs>
      <rect width="800" height="320" fill="url(#lit-glow)"/>

      {/* Stack of books — left */}
      <g className="animate-ancient-float" style={{ transformOrigin: '160px 220px', animationDelay: '0s' }}>
        {[
          { y: 220, w: 130, color: c.primary,   op: 0.6 },
          { y: 198, w: 110, color: c.secondary,  op: 0.5 },
          { y: 178, w: 120, color: c.accent,     op: 0.45 },
          { y: 158, w: 100, color: c.primary,    op: 0.4 },
          { y: 140, w: 90,  color: c.secondary,  op: 0.35 },
        ].map(({ y, w, color, op }, i) => (
          <g key={i}>
            <rect x={160 - w/2} y={y} width={w} height={18} rx="2"
              fill={color} fillOpacity={op * 0.3} stroke={color} strokeWidth="1.5" opacity={op}/>
            {/* Book spine line */}
            <line x1={160 - w/2 + 12} y1={y} x2={160 - w/2 + 12} y2={y+18}
              stroke={color} strokeWidth="2" opacity={op * 0.6}/>
          </g>
        ))}
      </g>

      {/* Open book — center */}
      <g className="animate-book-open" style={{ transformOrigin: '400px 170px' }}>
        <path d="M220,100 C300,88 395,92 400,98 L400,250 C395,250 300,245 220,258 Z"
          fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.8"/>
        <path d="M580,100 C500,88 405,92 400,98 L400,250 C405,250 500,245 580,258 Z"
          fill={c.bg} stroke={c.primary} strokeWidth="2" opacity="0.8"/>
        <line x1="400" y1="96" x2="400" y2="251" stroke={c.primary} strokeWidth="3" opacity="0.5"/>
        {/* Chapter heading */}
        <text x="238" y="130" fontSize="11" fontFamily="serif" fontWeight="bold" fill={c.primary} opacity="0.5">Глава I</text>
        {/* Text lines — left */}
        {[148,164,180,196,212,228].map((y,i) => (
          <line key={i} x1="236" y1={y} x2={i%4===0 ? 368 : i%3===0 ? 350 : 385} y2={y}
            stroke={c.primary} strokeWidth="1.3" opacity="0.22"/>
        ))}
        {/* Text lines — right */}
        {[148,164,180,196,212,228].map((y,i) => (
          <line key={i} x1="416" y1={y} x2={i%4===0 ? 548 : i%3===0 ? 530 : 562} y2={y}
            stroke={c.primary} strokeWidth="1.3" opacity="0.22"/>
        ))}
        {/* Decorative drop cap */}
        <text x="236" y="170" fontSize="36" fontFamily="serif" fill={c.primary} opacity="0.15">В</text>
        <text x="416" y="170" fontSize="36" fontFamily="serif" fill={c.secondary} opacity="0.12">О</text>
      </g>

      {/* Quill — right */}
      <g className="animate-quill" style={{ transformOrigin: '660px 140px', animationDelay: '0.3s' }}>
        <path d="M680,60 C720,70 735,110 710,145 C695,130 675,122 665,145 C660,115 650,80 680,60Z"
          fill={c.secondary} fillOpacity="0.25" stroke={c.secondary} strokeWidth="2"/>
        <line x1="695" y1="128" x2="635" y2="210" stroke={c.primary} strokeWidth="2" opacity="0.5"/>
        {/* Ink stroke */}
        <path d="M635,210 C645,218 660,208 655,196" stroke={c.primary} strokeWidth="2.5" opacity="0.6"/>
      </g>

      {/* Floating book titles / words */}
      {[
        { x: 55,  y: 65,  t: 'Роман',  delay: '0s' },
        { x: 650, y: 55,  t: 'Поэзия', delay: '0.9s' },
        { x: 60,  y: 290, t: 'Повесть',delay: '1.8s' },
        { x: 640, y: 290, t: 'Сказка', delay: '2.7s' },
      ].map(({ x, y, t, delay }) => (
        <text key={t} x={x} y={y} fontSize="16" fontFamily="serif" fontStyle="italic"
          fill={c.primary} opacity="0.3" className="animate-word-float"
          style={{ animationDelay: delay }}>
          {t}
        </text>
      ))}
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   Main SubjectHero component
   ───────────────────────────────────────────────────────────────────────────── */

interface SubjectHeroProps {
  config: SubjectConfig
  title: string
  subtitle?: string
  children?: React.ReactNode
  compact?: boolean
}

function SceneForSubject({ code, colors }: { code: string; colors: SubjectConfig['colors'] }) {
  switch (code) {
    case 'biology':     return <BiologyScene c={colors} />
    case 'chemistry':   return <ChemistryScene c={colors} />
    case 'physics':     return <PhysicsScene c={colors} />
    case 'mathematics': return <MathScene c={colors} />
    case 'geography':   return <GeographyScene c={colors} />
    case 'history':     return <HistoryScene c={colors} />
    case 'kyrgyz':      return <KyrgyzScene c={colors} />
    case 'russian':     return <RussianScene c={colors} />
    case 'english':     return <EnglishScene c={colors} />
    case 'informatics': return <InformaticsScene c={colors} />
    case 'literature':  return <LiteratureScene c={colors} />
    default:            return <PhysicsScene c={colors} />
  }
}

export function SubjectHero({ config, title, subtitle, children, compact = false }: SubjectHeroProps) {
  const { colors, gradient, code } = config
  const isDark = code === 'informatics'

  return (
    <div
      className={`subject-hero relative overflow-hidden rounded-2xl ${compact ? 'min-h-[180px]' : 'min-h-[280px] sm:min-h-[320px]'}`}
      style={{ background: isDark ? colors.bg : `linear-gradient(135deg, ${colors.bg} 0%, white 100%)` }}
    >
      {/* Animated SVG scene */}
      <div className="absolute inset-0 subject-hero-bg">
        <SceneForSubject code={code} colors={colors} />
      </div>

      {/* Gradient glow orbs */}
      <div
        className="hero-glow-orb w-80 h-80 -top-20 -right-20"
        style={{ background: colors.bgGlow.replace('rgba', 'radial-gradient(circle, rgba').replace(')', ', transparent)') }}
      />
      <div
        className="hero-glow-orb w-60 h-60 -bottom-16 -left-16"
        style={{ background: colors.bgGlow, opacity: 0.6 }}
      />

      {/* Gradient overlay to ensure text readability */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${colors.bg}CC 0%, ${colors.bg}44 50%, transparent 100%)`,
        }}
      />

      {/* Content */}
      <div className={`subject-hero-content relative z-10 flex flex-col justify-end h-full ${compact ? 'p-6' : 'p-7 sm:p-10'}`}
           style={{ minHeight: compact ? 180 : 280 }}>
        {/* Gradient badge */}
        <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold mb-3 self-start bg-gradient-to-r ${gradient} text-white shadow-md`}>
          <span>{config.emoji}</span>
          <span className="uppercase tracking-wide">{config.names['ru']}</span>
        </div>

        <h1
          className={`font-black leading-tight ${compact ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}
          style={{ color: isDark ? colors.text : colors.primary }}
        >
          {title}
        </h1>

        {subtitle && (
          <p className="mt-2 text-sm font-medium max-w-lg"
             style={{ color: isDark ? `${colors.text}99` : `${colors.primary}99` }}>
            {subtitle}
          </p>
        )}

        {children && <div className="mt-4">{children}</div>}
      </div>
    </div>
  )
}
