import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import CursorEffect from '@/app/components/CursorEffect'
import { SessionProvider } from 'next-auth/react'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

// Link previews need absolute addresses; Vercel supplies the main domain, also after it changes.
const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'bilimjolu-sable.vercel.app'}`
const shareTitle = 'Билим жолу — к знаниям вместе!'
const shareDescription = 'Современная школа. Умные решения. Успешное будущее.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Билим жолу — частная школа на кыргызском языке',
  description:
    'Частная школа «Билим жолу» в Бишкеке: обучение на кыргызском языке по методике АЭМ для учеников 1–11 классов.',
  keywords: 'Билим жолу, частная школа, кыргызский язык, АЭМ',
  // The picture comes from app/opengraph-image.jpg
  openGraph: { type: 'website', siteName: 'Bilimjolu', locale: 'ru_RU', title: shareTitle, description: shareDescription },
  twitter: { card: 'summary_large_image', title: shareTitle, description: shareDescription },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <SessionProvider>
          {children}
          <CursorEffect />
        </SessionProvider>
      </body>
    </html>
  )
}
