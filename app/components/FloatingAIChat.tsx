'use client'

import React, { useState, useEffect } from 'react'
import { MessageCircle, X } from 'lucide-react'
import AIChat from './AIChat'
import type { Locale } from '@/app/i18n/config'

const P = {
  blue: '#3b82f6',
  blueLt: '#60a5fa',
  white: '#FFFFFF',
}

export default function FloatingAIChat({ locale }: { locale: Locale }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show button after a short delay for smooth entrance
    setTimeout(() => setIsVisible(true), 500)
  }, [])

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-4 right-4 w-14 h-14 sm:bottom-6 sm:right-6 sm:w-16 sm:h-16 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{ 
          background: `linear-gradient(135deg, ${P.blue}, ${P.blueLt})`,
          transition: 'opacity 0.3s ease, transform 0.3s ease',
        }}
        aria-label="Open AI Chat"
      >
        {isOpen ? (
          <X className="w-7 h-7 text-white" strokeWidth={2.5} />
        ) : (
          <MessageCircle className="w-7 h-7 text-white" strokeWidth={2.5} />
        )}
        
        {/* Pulse animation ring */}
        {!isOpen && (
          <span 
            className="absolute inset-0 rounded-full animate-ping opacity-75"
            style={{ background: P.blue }}
          />
        )}
      </button>

      {/* Chat window */}
      {isOpen && (
        <>
          {/* Backdrop for mobile */}
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
            onClick={() => setIsOpen(false)}
            style={{
              animation: 'fadeIn 0.2s ease-out',
            }}
          />
          
          {/* Chat container */}
          <div 
            className="fixed bottom-20 right-3 w-[calc(100vw-1.5rem)] sm:bottom-24 sm:right-6 sm:w-[calc(100vw-3rem)] max-w-md z-50 shadow-2xl rounded-2xl overflow-hidden animate-slide-up"
            style={{ 
              background: P.white,
              height: 'min(680px, calc(100dvh - 8rem))',
              maxHeight: 'calc(100dvh - 8rem)',
              animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <AIChat locale={locale} />
          </div>
        </>
      )}

      {/* Inline keyframes */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </>
  )
}
