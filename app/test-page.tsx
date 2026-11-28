"use client"

export default function TestPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-8">
      <div className="max-w-2xl w-full bg-green-50 rounded-3xl shadow-2xl p-12 border-4 border-green-500">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-4 text-green-600">
            ✅ ФАЙЛЫ ОБНОВЛЕНЫ!
          </h1>
          <p className="text-2xl text-gray-700 mb-6">
            Если вы видите эту зеленую карточку, значит изменения работают!
          </p>
          <p className="text-lg text-gray-600">
            Время обновления: {new Date().toLocaleString('ru-RU')}
          </p>
          <div className="mt-8 p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-500">
              Теперь можно убрать эту тестовую страницу и использовать нормальный дизайн
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
