import { NextRequest, NextResponse } from 'next/server'
import { handleTelegramCommand } from '@/lib/telegram-bot'

export const dynamic = 'force-dynamic'
/**
 * Telegram Webhook Endpoint
 * Принимает обновления от Telegram Bot API
 */
export async function POST(request: NextRequest) {
  try {
    // Проверка секретного токена (если настроен)
    const secret = request.headers.get('X-Telegram-Bot-Api-Secret-Token')
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET

    if (expectedSecret && secret !== expectedSecret) {
      console.warn('[Telegram Webhook] Неверный секретный токен')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const update = await request.json()

    // Обработка текстовых сообщений
    if (update.message?.text) {
      const chatId = update.message.chat.id
      const text = update.message.text
      const firstName = update.message.from?.first_name || 'Пользователь'

      // Если это команда
      if (text.startsWith('/')) {
        const command = text.split(' ')[0]
        await handleTelegramCommand(chatId, command, firstName)
      }
    }

    // Обработка callback queries (кнопки inline клавиатуры)
    if (update.callback_query) {
      // TODO: Реализовать обработку callback queries если нужно
      const callbackQueryId = update.callback_query.id
      
      // Отвечаем на callback query, чтобы убрать "часики" в Telegram
      await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ callback_query_id: callbackQueryId }),
        }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[Telegram Webhook] Ошибка обработки:', error)
    return NextResponse.json({ ok: true }) // Всегда возвращаем ok, чтобы Telegram не повторял запрос
  }
}

// Telegram отправляет только POST запросы
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST for webhook.' },
    { status: 405 }
  )
}
