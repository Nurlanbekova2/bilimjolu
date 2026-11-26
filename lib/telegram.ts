/**
 * Утилита для отправки сообщений через Telegram Bot API.
 * Использует fetch напрямую (без polling) — только отправка сообщений.
 */

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`

/**
 * Отправить текстовое сообщение в указанный chat_id
 */
export async function sendTelegramMessage(
  chatId: string | number,
  text: string
): Promise<boolean> {
  if (!BOT_TOKEN) {
    console.error('[Telegram] TELEGRAM_BOT_TOKEN is not configured')
    return false
  }

  try {
    const res = await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    })

    const data = await res.json()

    if (!data.ok) {
      console.error('[Telegram] sendMessage failed:', data)
      return false
    }

    return true
  } catch (err) {
    console.error('[Telegram] Network error:', err)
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
  const text =
    `🔐 <b>Код подтверждения входа в админку Bilimjolu</b>\n\n` +
    `Ваш код: <code>${code}</code>\n\n` +
    `⏱ Код действителен <b>5 минут</b>.\n` +
    `Никому не сообщайте этот код.`

  return sendTelegramMessage(chatId, text)
}
