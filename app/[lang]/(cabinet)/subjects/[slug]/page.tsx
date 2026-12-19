import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Zap, Star, CheckCircle } from 'lucide-react'
import { getSubjectConfig, SUBJECT_BY_CODE } from '@/lib/subject-config'
import { SUBJECT_CONTENT } from '@/lib/subject-content'
import SubjectQuiz from '@/app/components/SubjectQuiz'

export function generateStaticParams() {
  return Object.keys(SUBJECT_BY_CODE).map(code => ({ slug: code }))
}

/* Unique animated SVG hero background per subject */
function HeroBg({ code, colors }: { code: string; colors: { primary: string; secondary: string; glow: string } }) {
  const { primary: p, secondary: s, glow } = colors
  switch (code) {
    case 'physics':
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* Star field */}
          {[[50,30],[150,20],[300,15],[500,30],[650,20],[750,40],[100,280],[400,290],[700,270]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r={i%3===0?2:1} fill="white" opacity={0.1+i%3*0.1}
              className="subj-pulse" style={{animationDelay:`${i*0.3}s`}}/>
          ))}
          {/* Sun */}
          <circle cx="160" cy="160" r="55" fill={p} opacity="0.2" className="subj-pulse"/>
          <circle cx="160" cy="160" r="38" fill={p} opacity="0.6"/>
          {[0,45,90,135,180,225,270,315].map((deg,i)=>(
            <line key={i}
              x1={160+Math.cos(deg*Math.PI/180)*42} y1={160+Math.sin(deg*Math.PI/180)*42}
              x2={160+Math.cos(deg*Math.PI/180)*62} y2={160+Math.sin(deg*Math.PI/180)*62}
              stroke={p} strokeWidth="3" opacity="0.5"/>
          ))}
          {/* Orbits */}
          <ellipse cx="160" cy="160" rx="120" ry="48" stroke={s} strokeWidth="1.5" opacity="0.3"/>
          <ellipse cx="160" cy="160" rx="180" ry="72" stroke={s} strokeWidth="1" opacity="0.2"
            transform="rotate(30 160 160)"/>
          {/* Orbiting planets */}
          <circle cx="280" cy="160" r="14" fill={s} opacity="0.8"
            className="subj-planet-orbit" style={{transformOrigin:'160px 160px'}}/>
          <circle cx="340" cy="160" r="10" fill="#c084fc" opacity="0.7"
            className="subj-planet-orbit2" style={{transformOrigin:'160px 160px'}}/>
          {/* Atom right */}
          <circle cx="600" cy="160" r="20" fill={p} opacity="0.6"/>
          <ellipse cx="600" cy="160" rx="80" ry="30" stroke={s} strokeWidth="2" opacity="0.3"/>
          <ellipse cx="600" cy="160" rx="80" ry="30" stroke={s} strokeWidth="2" opacity="0.3"
            transform="rotate(60 600 160)"/>
          <ellipse cx="600" cy="160" rx="80" ry="30" stroke={s} strokeWidth="2" opacity="0.3"
            transform="rotate(120 600 160)"/>
          {/* Waves */}
          <path d="M400,80 C430,60 460,100 490,80 C520,60 550,100 580,80 C610,60 640,100 670,80 C700,60 730,100 760,80"
            stroke={s} strokeWidth="2" opacity="0.3" fill="none"/>
          <path d="M400,120 C430,100 460,140 490,120 C520,100 550,140 580,120 C610,100 640,140 670,120"
            stroke={p} strokeWidth="1.5" opacity="0.2" fill="none"/>
        </svg>
      )
    case 'chemistry':
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* Large molecule center */}
          <g className="subj-float-a" style={{transformOrigin:'300px 160px'}}>
            <polygon points="300,80 365,116 365,188 300,224 235,188 235,116"
              stroke={p} strokeWidth="2.5" fill={p} fillOpacity="0.1"/>
            {[[300,80],[365,116],[365,188],[300,224],[235,188],[235,116]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="10" fill={p} opacity="0.75"
                className="subj-pulse" style={{animationDelay:`${i*0.15}s`}}/>
            ))}
            <circle cx="300" cy="152" r="22" stroke={s} strokeWidth="2" fill={s} fillOpacity="0.15"/>
          </g>
          {/* Atom left */}
          <circle cx="100" cy="160" r="22" fill={p} opacity="0.65"/>
          <ellipse cx="100" cy="160" rx="65" ry="25" stroke={s} strokeWidth="1.8" opacity="0.35"/>
          <ellipse cx="100" cy="160" rx="65" ry="25" stroke={s} strokeWidth="1.8" opacity="0.35"
            transform="rotate(60 100 160)"/>
          <circle cx="165" cy="160" r="8" fill={s} opacity="0.8"
            className="subj-orbit1" style={{transformOrigin:'100px 160px'}}/>
          {/* Flask right */}
          <g className="subj-float-b" style={{transformOrigin:'640px 160px',animationDelay:'0.3s'}}>
            <path d="M600,70 L600,160 L565,250 L715,250 L680,160 L680,70Z"
              stroke={p} strokeWidth="2" fill={p} fillOpacity="0.08"/>
            <line x1="590" y1="70" x2="690" y2="70" stroke={p} strokeWidth="2.5"/>
            <path d="M570,230 C606,218 674,222 710,230 L715,250 L565,250Z"
              fill={s} fillOpacity="0.3"/>
            {[[600,220,8],[630,205,6],[658,222,9]].map(([x,y,r],i)=>(
              <circle key={i} cx={x} cy={y} r={r} fill="white" opacity="0.4"
                className="subj-bubble" style={{animationDelay:`${i*0.4}s`}}/>
            ))}
          </g>
          {/* Formulae */}
          {[{x:450,y:50,t:'H₂O'},{x:720,y:285,t:'CO₂'},{x:50,y:50,t:'CH₄'},{x:50,y:285,t:'NaCl'}]
            .map(({x,y,t},i)=>(
            <text key={t} x={x} y={y} fontSize="18" fontFamily="monospace" fontWeight="700"
              fill={s} opacity="0.4" className="subj-float-a" style={{animationDelay:`${i*0.4}s`}}>{t}</text>
          ))}
        </svg>
      )
    case 'mathematics':
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* Grid */}
          {[0,1,2,3,4,5,6,7,8,9,10].map(i=>(
            <line key={i} x1={i*80} y1="0" x2={i*80} y2="320" stroke={p} strokeWidth="0.5" opacity="0.08"/>
          ))}
          {[0,1,2,3,4].map(i=>(
            <line key={i} x1="0" y1={i*80} x2="800" y2={i*80} stroke={p} strokeWidth="0.5" opacity="0.08"/>
          ))}
          {/* Axes */}
          <line x1="80" y1="280" x2="380" y2="280" stroke={p} strokeWidth="2" opacity="0.4"/>
          <line x1="80" y1="280" x2="80"  y2="40"  stroke={p} strokeWidth="2" opacity="0.4"/>
          {/* Curve */}
          <path d="M80,260 C130,230 180,160 230,170 C280,180 320,120 370,80"
            stroke={s} strokeWidth="3" opacity="0.65" fill="none"/>
          {/* 3D Cube */}
          <g className="subj-float-a" style={{transformOrigin:'560px 160px'}}>
            <polygon points="510,120 580,80 650,120 580,160"
              fill={p} fillOpacity="0.2" stroke={p} strokeWidth="2"/>
            <polygon points="510,120 510,200 580,240 580,160"
              fill={p} fillOpacity="0.12" stroke={p} strokeWidth="2"/>
            <polygon points="580,160 650,120 650,200 580,240"
              fill={s} fillOpacity="0.1" stroke={s} strokeWidth="2"/>
            <polygon points="510,200 580,240 650,200 580,160"
              fill={p} fillOpacity="0.08" stroke={p} strokeWidth="1.5"/>
          </g>
          {/* Triangle */}
          <polygon points="650,250 740,80 760,250"
            stroke={s} strokeWidth="2" fill={s} fillOpacity="0.1"
            className="subj-float-b"/>
          {/* Formulae */}
          {[{x:420,y:50,t:'π≈3.14'},{x:40,y:50,t:'∑n'},{x:40,y:310,t:'y=mx+b'},{x:680,y:40,t:'n!'}]
            .map(({x,y,t},i)=>(
            <text key={t} x={x} y={y} fontSize="16" fontFamily="monospace" fontWeight="700"
              fill={p} opacity="0.35" className="subj-formula" style={{animationDelay:`${i*0.5}s`}}>{t}</text>
          ))}
        </svg>
      )
    case 'biology':
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* DNA double helix */}
          {[0,1,2,3,4,5,6,7,8].map(i=>(
            <g key={i}>
              <circle cx={60+i*22} cy={80+Math.sin(i*0.9)*65} r="8"
                fill={p} opacity="0.75" className="subj-pulse"
                style={{animationDelay:`${i*0.1}s`}}/>
              <circle cx={60+i*22} cy={180-Math.sin(i*0.9)*65} r="8"
                fill={s} opacity="0.7" className="subj-pulse"
                style={{animationDelay:`${i*0.1+0.2}s`}}/>
              <line x1={60+i*22} y1={80+Math.sin(i*0.9)*65}
                    x2={60+i*22} y2={180-Math.sin(i*0.9)*65}
                stroke={glow} strokeWidth="2" opacity="0.4"/>
            </g>
          ))}
          {/* Large cell */}
          <g className="subj-float-a" style={{transformOrigin:'560px 160px'}}>
            <circle cx="560" cy="160" r="110" stroke={p} strokeWidth="2.5" fill={p} fillOpacity="0.07"/>
            <circle cx="560" cy="160" r="45"  stroke={s} strokeWidth="2"   fill={s} fillOpacity="0.1"/>
            <circle cx="560" cy="160" r="20"  fill={p} opacity="0.35"/>
            <ellipse cx="600" cy="130" rx="28" ry="12" stroke={s} strokeWidth="1.5"
              fill={s} fillOpacity="0.1" transform="rotate(-20 600 130)"/>
            <ellipse cx="520" cy="192" rx="24" ry="11" stroke={s} strokeWidth="1.5"
              fill={s} fillOpacity="0.1" transform="rotate(15 520 192)"/>
            {[[590,165],[545,135],[568,188],[530,160],[582,142]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="4" fill={s} opacity="0.55"/>
            ))}
          </g>
          {/* Leaf */}
          <g className="subj-float-b" style={{transformOrigin:'160px 60px',animationDelay:'0.4s'}}>
            <path d="M160,20 C200,8 230,50 200,88 C180,100 148,80 160,20Z"
              fill={p} fillOpacity="0.2" stroke={p} strokeWidth="2"/>
            <line x1="160" y1="20" x2="200" y2="88" stroke={p} strokeWidth="1.5" opacity="0.4"/>
          </g>
          {/* Micro-organisms */}
          {[[120,220,10],[175,250,8],[90,255,7]].map(([x,y,r],i)=>(
            <circle key={i} cx={x} cy={y} r={r} fill={s} opacity="0.4"
              className="subj-pulse" style={{animationDelay:`${i*0.3}s`}}/>
          ))}
        </svg>
      )
    case 'informatics':
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* Circuit traces */}
          <path d="M0,160 L80,160 L80,80 L200,80 L200,160 L320,160 L320,240 L440,240"
            stroke={s} strokeWidth="2" opacity="0.4"/>
          <path d="M800,80 L720,80 L720,160 L600,160 L600,80 L480,80"
            stroke={p} strokeWidth="2" opacity="0.3"/>
          <path d="M0,240 L120,240 L120,120 L280,120"
            stroke={s} strokeWidth="1.5" opacity="0.25"/>
          {[[80,160],[200,80],[320,160],[440,240],[720,80],[600,160],[120,240]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="6"
              fill={i%2===0?s:p} opacity="0.7"
              className="subj-pulse" style={{animationDelay:`${i*0.18}s`}}/>
          ))}
          {/* Laptop */}
          <g className="subj-float-a" style={{transformOrigin:'450px 160px'}}>
            <rect x="360" y="80" width="180" height="120" rx="8"
              fill="#0f172a" stroke={s} strokeWidth="2.5" opacity="0.9"/>
            <rect x="370" y="90" width="160" height="100" rx="4" fill="#020617" opacity="0.9"/>
            <text x="380" y="115" fontSize="12" fontFamily="monospace" fill={s} opacity="0.9">const learn = () =&gt;</text>
            <text x="380" y="133" fontSize="12" fontFamily="monospace" fill={p} opacity="0.8">  {'return "BilimJolu"'}</text>
            <rect x="380" y="142" width="8" height="12" fill={s} opacity="0.9" className="subj-blink"/>
            <line x1="348" y1="202" x2="552" y2="202" stroke={s} strokeWidth="2.5" opacity="0.5"/>
            <rect x="398" y="202" width="104" height="14" rx="3" fill="#1e293b" opacity="0.7"/>
          </g>
          {/* Binary */}
          {['0','1','0','1','1','0','1','0'].map((b,i)=>(
            <text key={i} x="60" y={40+i*32} fontSize="16" fontFamily="monospace"
              fill={s} opacity={0.1+i%3*0.08} className="subj-matrix-fall"
              style={{animationDelay:`${i*0.28}s`}}>{b}</text>
          ))}
          {['1','0','1','0','0','1'].map((b,i)=>(
            <text key={i} x="740" y={40+i*32} fontSize="16" fontFamily="monospace"
              fill={p} opacity={0.1+i%3*0.07} className="subj-matrix-fall"
              style={{animationDelay:`${i*0.22+0.4}s`}}>{b}</text>
          ))}
        </svg>
      )
    case 'history':
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          {/* Columns */}
          {[260,310,360,410,460].map((x,i)=>(
            <g key={i} className="subj-float-a" style={{transformOrigin:`${x}px 180px`,animationDelay:`${i*0.15}s`}}>
              <rect x={x-16} y="60"  width="32" height="10" fill={p} opacity="0.5"/>
              <rect x={x-11} y="70"  width="22" height="170" fill={p} opacity="0.25"/>
              <rect x={x-16} y="240" width="32" height="8"  fill={p} opacity="0.5"/>
            </g>
          ))}
          <rect x="240" y="50" width="240" height="12" fill={p} opacity="0.4"/>
          <polygon points="240,50 360,16 480,50" fill={s} fillOpacity="0.2" stroke={p} strokeWidth="1.5" opacity="0.5"/>
          {/* Scroll left */}
          <g className="subj-float-b" style={{transformOrigin:'120px 160px'}}>
            <rect x="68" y="88" width="100" height="144" rx="4"
              fill="#fffbeb" stroke={p} strokeWidth="2" opacity="0.7"/>
            <ellipse cx="118" cy="88"  rx="52" ry="10" fill={s} opacity="0.5"/>
            <ellipse cx="118" cy="232" rx="52" ry="10" fill={s} opacity="0.5"/>
            {[112,130,148,166,184,202].map((y,i)=>(
              <line key={i} x1="82" y1={y} x2={i%3===0?145:155} y2={y}
                stroke={p} strokeWidth="1.3" opacity="0.35"/>
            ))}
          </g>
          {/* Vase right */}
          <g className="subj-float-a" style={{transformOrigin:'660px 160px',animationDelay:'0.5s'}}>
            <path d="M618,80 C606,100 600,130 604,152 C598,174 592,200 598,220 C608,250 712,250 722,220 C728,200 722,174 716,152 C720,130 714,100 702,80Z"
              stroke={p} strokeWidth="2.5" fill={p} fillOpacity="0.1"/>
            <line x1="604" y1="152" x2="588" y2="166" stroke={p} strokeWidth="2" opacity="0.4"/>
            <line x1="716" y1="152" x2="732" y2="166" stroke={p} strokeWidth="2" opacity="0.4"/>
          </g>
          {/* Timeline */}
          <line x1="40" y1="285" x2="760" y2="285" stroke={s} strokeWidth="2" opacity="0.3"/>
          {[80,200,320,440,560,680].map((x,i)=>(
            <circle key={i} cx={x} cy="285" r="5" fill={p} opacity="0.5"
              className="subj-pulse" style={{animationDelay:`${i*0.2}s`}}/>
          ))}
        </svg>
      )
    default:
      return (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" fill="none" preserveAspectRatio="xMidYMid slice">
          <circle cx="400" cy="160" r="120" fill={p} opacity="0.1"/>
          <circle cx="400" cy="160" r="80"  fill={p} opacity="0.08"/>
        </svg>
      )
  }
}

const PAGE_BG = 'linear-gradient(135deg,#0f0a2a 0%,#1a1040 40%,#0d1a3a 100%)'

// The page content depends on the URL (lang + slug), so it is read inside
// <Suspense>; the dark background shows instantly while it streams in.
export default function SubjectDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: PAGE_BG }} />}>
      <SubjectDetail params={params} />
    </Suspense>
  )
}

async function SubjectDetail({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { lang, slug } = await params

  const config  = getSubjectConfig(slug)
  const content = SUBJECT_CONTENT[slug]

  if (!content) notFound()

  const { cardGradient, colors, names, gradient } = config
  const locale = (lang === 'kg' ? 'kg' : 'ru') as 'ru' | 'kg'

  return (
    <div className="min-h-screen"
      style={{ background: PAGE_BG }}>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{ minHeight: 320, background: cardGradient }}>
        <HeroBg code={slug} colors={colors}/>

        {/* Gradient overlay */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: `linear-gradient(to bottom, ${cardGradient.replace('linear-gradient(145deg,','').split(')')[0] ?? ''}transparent, ${cardGradient} 100%)` }}/>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.05),rgba(0,0,0,0.5))' }}/>

        {/* Back link */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 pt-6">
          <div className="flex items-center gap-3">
            <Link href={`/${lang}`}
              className="inline-flex items-center gap-2 text-white/60 hover:text-white
                text-sm font-semibold transition-colors duration-200 px-3 py-1.5 rounded-xl hover:bg-white/10">
              <ArrowLeft className="w-4 h-4"/>
              {lang === 'kg' ? 'Башкы' : lang === 'en' ? 'Home' : 'Главная'}
            </Link>
            <span className="text-white/20 text-sm">/</span>
            <Link href={`/${lang}/subjects`}
              className="inline-flex items-center gap-2 text-white/70 hover:text-white
                text-sm font-semibold transition-colors duration-200">
              {lang === 'kg' ? 'Бардык предметтер' : lang === 'en' ? 'All subjects' : 'Все предметы'}
            </Link>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 pb-10 pt-8">
          <div className="flex items-start gap-5">
            {/* Emoji badge */}
            <div className="flex-shrink-0 w-20 h-20 rounded-2xl flex items-center justify-center text-5xl
              shadow-2xl" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)' }}>
              <config.icon className="h-10 w-10 text-white" />
            </div>
            <div>
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2
                bg-gradient-to-r ${gradient} text-white`}>
                <Star className="w-3.5 h-3.5"/>
                10 вопросов · 100 XP
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white">
                {names[locale]}
              </h1>
              <p className="text-white/60 mt-1 text-sm">
                {config.tagline[locale]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* Description card */}
        <div className="rounded-2xl p-6 border border-white/10"
          style={{ background: 'rgba(255,255,255,0.05)', backdropFilter:'blur(16px)' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}>
              <BookOpen className="w-4 h-4 text-white"/>
            </div>
            <h2 className="text-white font-black text-lg">О предмете</h2>
          </div>
          <p className="text-white/70 text-sm leading-relaxed">
            {content.description[locale]}
          </p>
        </div>

        {/* Facts grid */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}>
              <Zap className="w-4 h-4 text-white"/>
            </div>
            <h2 className="text-white font-black text-lg">Интересные факты</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {content.facts[locale].map((fact, i) => (
              <div key={i}
                className="flex items-start gap-3 rounded-xl p-4 border border-white/10"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black"
                  style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`, color:'white' }}>
                  {i+1}
                </div>
                <p className="text-white/75 text-sm leading-snug">{fact}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quiz section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}>
              <CheckCircle className="w-4 h-4 text-white"/>
            </div>
            <div>
              <h2 className="text-white font-black text-lg">Тест по теме</h2>
              <p className="text-white/45 text-xs">10 вопросов · максимум 100 XP</p>
            </div>
          </div>
          <SubjectQuiz
            questions={content.questions}
            subjectCode={config.code}
            lang={lang}
          />
        </div>

      </div>
    </div>
  )
}
