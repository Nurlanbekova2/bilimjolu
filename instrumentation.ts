/**
 * Next.js Instrumentation
 * Выполняется один раз при старте сервера (dev или prod)
 * Используется для инициализации Telegram бота
 */

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Запускаем только на сервере (не в Edge Runtime)
    const { initTelegramBot } = await import('./lib/telegram-bot')
    
    console.log('[Instrumentation] Инициализация Telegram бота...')
    initTelegramBot()
  }
}
