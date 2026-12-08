import Link from 'next/link'
import { CheckCircle2, GraduationCap, ArrowRight } from 'lucide-react'

// export const instant = false  // Отключено из-за конфликта с динамическими маршрутами

interface PageProps {
  searchParams: Promise<{ invoiceId?: string }>
}

export default async function PaymentSuccessPage({ searchParams }: PageProps) {
  const { invoiceId } = await searchParams

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg,#1A2744 0%,#243358 55%,#8B6F47 100%)' }}
    >
      {/* Dot grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle, #C4A882 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div
        className="page-enter relative w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden"
        style={{ background: '#FFFFFF', borderColor: '#E2D9CB' }}
      >
        {/* Top accent stripe */}
        <div className="h-1.5" style={{ background: 'linear-gradient(to right,#1A2744,#8B6F47,#C4A882)' }} />

        <div className="px-8 py-10 text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2.5 mb-8">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow"
              style={{ background: 'linear-gradient(135deg,#1A2744,#243358)' }}
            >
              <GraduationCap className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} strokeWidth={2} />
            </div>
            <span className="font-black text-base" style={{ color: '#1A2744' }}>Bilimjolu</span>
          </div>

          {/* Icon */}
          <div
            className="mx-auto mb-6 w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg,#1A6B3C,#25B987)' }}
          >
            <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2} />
          </div>

          <h1 className="text-2xl font-black mb-2" style={{ color: '#1A2744' }}>
            Оплата прошла успешно!
          </h1>
          <p className="text-sm leading-relaxed mb-6" style={{ color: '#6B6860' }}>
            Ваш платёж обработан и зачислен. Спасибо за своевременную оплату.
          </p>

          {invoiceId && (
            <div
              className="mb-7 rounded-2xl px-5 py-4 text-sm"
              style={{ background: '#FAF8F5', border: '1px solid #E2D9CB' }}
            >
              <div className="text-xs font-bold mb-1" style={{ color: '#8B6F47' }}>Номер счёта</div>
              <div className="font-black font-mono" style={{ color: '#1A2744' }}>{invoiceId}</div>
            </div>
          )}

          <Link
            href="/"
            className="inline-flex items-center gap-2 font-black px-7 py-3.5 rounded-2xl shadow-lg transition-all hover:-translate-y-0.5 text-sm text-white"
            style={{ background: 'linear-gradient(135deg,#1A2744,#243358)' }}
          >
            На главную
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
