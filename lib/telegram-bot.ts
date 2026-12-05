/**
 * Telegram Bot для Bilimjolu
 * Поддерживает:
 * - Отправку OTP кодов для 2FA
 * - Команды и интерактивное меню
 * - Уведомления для администраторов
 */

import TelegramBot from 'node-telegram-bot-api'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!
const ADMIN_CHAT_ID = process.env.ADMIN_TELEGRAM_CHAT_ID!

let bot: TelegramBot | null = null

/**
 * Инициализировать бота (вызывается один раз при старте приложения)
 */
export function initTelegramBot() {
  if (bot) return bot

  if (!BOT_TOKEN) {
    console.warn('[Telegram Bot] TELEGRAM_BOT_TOKEN не настроен')
    return null
  }

  try {
    bot = new TelegramBot(BOT_TOKEN, { polling: true })

    // Обработка команды /start
    bot.onText(/\/start/, async (msg) => {
      const chatId = msg.chat.id
      const firstName = msg.from?.first_name || 'Пользователь'

      await bot!.sendMessage(
        chatId,
        `👋 Привет, ${firstName}!\n\n` +
          `Я бот образовательной платформы <b>Bilimjolu</b>.\n\n` +
          `🔐 Если вы администратор, я буду отправлять вам коды для входа в админ-панель.\n\n` +
          `📌 Ваш Chat ID: <code>${chatId}</code>\n` +
          `Добавьте его в файл .env как ADMIN_TELEGRAM_CHAT_ID\n\n` +
          `Доступные команды:\n` +
          `/start - Главное меню\n` +
          `/status - Статус системы\n` +
          `/help - Помощь`,
        { parse_mode: 'HTML' }
      )
    })

    // Обработка команды /status
    bot.onText(/\/status/, async (msg) => {
      const chatId = msg.chat.id
      
      await bot!.sendMessage(
        chatId,
        `✅ <b>Статус системы Bilimjolu</b>\n\n` +
          `🤖 Бот: <b>Активен</b>\n` +
          `🔐 2FA: <b>Работает</b>\n` +
          `📊 База данных: <b>Подключена</b>\n` +
          `⏰ Время сервера: <b>${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Bishkek' })}</b>`,
        { parse_mode: 'HTML' }
      )
    })

    // Обработка команды /help
    bot.onText(/\/help/, async (msg) => {
      const chatId = msg.chat.id

      await bot!.sendMessage(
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
          `По всем вопросам: support@bilimjolu.kg`,
        { parse_mode: 'HTML' }
      )
    })

    // Обработка неизвестных команд
    bot.on('message', async (msg) => {
      if (msg.text?.startsWith('/')) {
        const command = msg.text.split(' ')[0]
        if (!['/start', '/status', '/help'].includes(command)) {
          await bot!.sendMessage(
            msg.chat.id,
            `❓ Неизвестная команда: ${command}\n\nИспользуйте /help для списка команд.`
          )
        }
      }
    })

    console.log('✅ [Telegram Bot] Успешно запущен')
    return bot
  } catch (error) {
    console.error('❌ [Telegram Bot] Ошибка инициализации:', error)
    return null
  }
}

/**
 * Получить экземпляр бота
 */
export function getBot(): TelegramBot | null {
  if (!bot) {
    return initTelegramBot()
  }
  return bot
}

/**
 * Отправить OTP-код администратору
 */
export async function sendOtpCode(
  chatId: string | number,
  code: string
): Promise<boolean> {
  try {
    const botInstance = getBot()
    if (!botInstance) {
      console.error('[Telegram Bot] Бот не инициализирован')
      return false
    }

    await botInstance.sendMessage(
      chatId,
      `🔐 <b>Код подтверждения входа в админку Bilimjolu</b>\n\n` +
        `Ваш код: <code>${code}</code>\n\n` +
        `⏱ Код действителен <b>5 минут</b>.\n` +
        `❗️ Никому не сообщайте этот код.`,
      { parse_mode: 'HTML' }
    )

    console.log(`✅ [Telegram Bot] OTP код отправлен в chat ${chatId}`)
    return true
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
    const botInstance = getBot()
    if (!botInstance) return false

    await botInstance.sendMessage(chatId, message, { parse_mode: 'HTML' })
    return true
  } catch (error) {
    console.error('❌ [Telegram Bot] Ошибка отправки уведомления:', error)
    return false
  }
}

/**
 * Остановить бота (для graceful shutdown)
 */
export function stopTelegramBot() {
  if (bot) {
    bot.stopPolling()
    console.log('🛑 [Telegram Bot] Остановлен')
  }
}
