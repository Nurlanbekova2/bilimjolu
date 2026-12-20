import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import CursorEffect from '@/app/components/CursorEffect'
import { SessionProvider } from 'next-auth/react'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Билим жолу — частная школа на кыргызском языке',
  description:
    'Частная школа «Билим жолу» в Бишкеке: обучение на кыргызском языке по методике АЭМ для учеников 1–11 классов.',
  keywords: 'Билим жолу, частная школа, кыргызский язык, АЭМ',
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
