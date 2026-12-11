'use client'

export default function TestDashboard() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-4xl font-bold mb-4">Тестовая страница dashboard</h1>
      <p>Если вы видите это сообщение, значит базовый рендеринг работает.</p>
      
      <div className="mt-8 p-4 bg-white rounded shadow">
        <h2 className="text-2xl font-bold mb-2">Тест 1: Базовая страница</h2>
        <p className="text-green-600">✓ Работает</p>
      </div>
    </div>
  )
}
