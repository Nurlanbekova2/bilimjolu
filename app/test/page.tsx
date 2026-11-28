"use client"

import { useEffect, useState } from 'react'

export default function TestPage() {
  const [currentTime, setCurrentTime] = useState('')
  
  useEffect(() => {
    setCurrentTime(new Date().toLocaleString('ru-RU'))
  }, [])
  
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'white', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '800px',
        width: '100%',
        background: 'linear-gradient(to bottom right, #dcfce7, #bfdbfe)',
        borderRadius: '24px',
        padding: '60px',
        textAlign: 'center',
        border: '4px solid #10b981'
      }}>
        <div style={{ fontSize: '80px', marginBottom: '20px' }}>✅</div>
        <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#059669', marginBottom: '20px' }}>
          ФАЙЛЫ ОБНОВЛЕНЫ!
        </h1>
        <p style={{ fontSize: '24px', color: '#374151', marginBottom: '30px' }}>
          Если вы видите эту зеленую страницу - изменения работают!
        </p>
        <p style={{ fontSize: '18px', color: '#6b7280' }}>
          Время: {currentTime}
        </p>
        <div style={{ 
          marginTop: '40px', 
          padding: '20px', 
          background: 'white', 
          borderRadius: '12px' 
        }}>
          <p style={{ fontSize: '16px', color: '#6b7280' }}>
            Откройте: <strong>http://localhost:3000/test</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
