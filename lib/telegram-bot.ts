/**
 * Telegram Bot для Bilimjolu
 * Поддерживает:
 * - Отправку OTP кодов для 2FA
 * - Команды и интерактивное меню
 * - Уведомления для администраторов
 * 
 * ВАЖНО: Использует только fetch API (без polling) для совместимости с Vercel/serverless
 */

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!
const ADMIN_CHAT_ID = process.env.ADMIN_TELEGRAM_CHAT_ID!
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`

/**
 * Отправить сообщение через Telegram API
 */
async function sendTelegramMessage(
  chatId: string | number,
  text: string,
  options?: { parse_mode?: string }
): Promise<boolean> {
  if (!BOT_TOKEN) {
    console.error('[Telegram Bot] TELEGRAM_BOT_TOKEN не настроен')
    return false
  }

  try {
    const res = await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: options?.parse_mode || 'HTML',
      }),
    })

    const data = await res.json()

    if (!data.ok) {
      console.error('[Telegram Bot] sendMessage failed:', data)
      return false
    }

    return true
  } catch (error) {
    console.error('[Telegram Bot] Network error:', error)
    return false
  }
}

/**
 * Отправить OTP-код администратору
 */
export async function sendOtpCode(
  chatId: string | number,
  code: string
): Promise<boolean> {
  try {
    const text =
      `🔐 <b>Код подтверждения входа в админку Bilimjolu</b>\n\n` +
      `Ваш код: <code>${code}</code>\n\n` +
      `⏱ Код действителен <b>5 минут</b>.\n` +
      `❗️ Никому не сообщайте этот код.`

    const success = await sendTelegramMessage(chatId, text, { parse_mode: 'HTML' })
    
    if (success) {
      console.log(`✅ [Telegram Bot] OTP код отправлен в chat ${chatId}`)
    }
    
    return success
  } catch (error) {
    console.error('❌ [Telegram Bot] Ошибка отправки OTP:', error)
    return false
  }
}

/**
 * Отправить уведомление администратору
 */
export async function sendAdminNotification(
  message: string,
  chatId: string | number = ADMIN_CHAT_ID
): Promise<boolean> {
  try {
    return await sendTelegramMessage(chatId, message, { parse_mode: 'HTML' })
  } catch (error) {
    console.error('❌ [Telegram Bot] Ошибка отправки уведомления:', error)
    return false
  }
}

/**
 * Обработать команду от пользователя (вызывается из webhook)
 */
export async function handleTelegramCommand(
  chatId: number,
  command: string,
  firstName: string = 'Пользователь'
): Promise<void> {
  try {
    switch (command) {
      case '/start':
        await sendTelegramMessage(
          chatId,
          `👋 Привет, ${firstName}!\n\n` +
            `Я бот образовательной платформы <b>Bilimjolu</b>.\n\n` +
            `🔐 Если вы администратор, я буду отправлять вам коды для входа в админ-панель.\n\n` +
            `📌 Ваш Chat ID: <code>${chatId}</code>\n` +
            `Добавьте его в файл .env как ADMIN_TELEGRAM_CHAT_ID\n\n` +
            `Доступные команды:\n` +
            `/start - Главное меню\n` +
            `/status - Статус системы\n` +
            `/help - Помощь`
        )
        break

      case '/status':
        await sendTelegramMessage(
          chatId,
          `✅ <b>Статус системы Bilimjolu</b>\n\n` +
            `🤖 Бот: <b>Активен</b>\n` +
            `🔐 2FA: <b>Работает</b>\n` +
            `📊 База данных: <b>Подключена</b>\n` +
            `⏰ Время сервера: <b>${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Bishkek' })}</b>`
        )
        break

      case '/help':
        await sendTelegramMessage(
          chatId,
          `📚 <b>Помощь - Bilimjolu Bot</b>\n\n` +
            `<b>Для администраторов:</b>\n` +
            `• При входе в админ-панель вы получите 6-значный код\n` +
            `• Код действителен 5 минут\n` +
            `• Не сообщайте код никому\n\n` +
            `<b>Команды:</b>\n` +
            `/start - Информация о боте и Chat ID\n` +
            `/status - Статус системы\n` +
            `/help - Эта справка\n\n` +
            `По всем вопросам: support@bilimjolu.kg`
        )
        break

      default:
        await sendTelegramMessage(
          chatId,
          `❓ Неизвестная команда: ${command}\n\nИспользуйте /help для списка команд.`
        )
    }
  } catch (error) {
    console.error('[Telegram Bot] Ошибка обработки команды:', error)
  }
}

// Экспорт для обратной совместимости
export function initTelegramBot() {
  console.log('⚠️  [Telegram Bot] Polling mode disabled for serverless compatibility')
  console.log('✅ [Telegram Bot] Using webhook/fetch mode')
  return null
}

export function getBot() {
  return null
}

export function stopTelegramBot() {
  // No-op для serverless
}

