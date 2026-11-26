const token = process.env.TELEGRAM_BOT_TOKEN
const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL
const secret = process.env.TELEGRAM_WEBHOOK_SECRET

if (!token) throw new Error('TELEGRAM_BOT_TOKEN не настроен')
if (!webhookUrl) throw new Error('TELEGRAM_WEBHOOK_URL не настроен')

const api = `https://api.telegram.org/bot${token}`

async function callTelegram(method, body) {
  const response = await fetch(`${api}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!data.ok) throw new Error(`${method}: ${data.description ?? 'Ошибка Telegram API'}`)
  return data
}

await callTelegram('setWebhook', {
  url: webhookUrl,
  ...(secret ? { secret_token: secret } : {}),
  allowed_updates: ['message', 'callback_query'],
  drop_pending_updates: true,
})

await callTelegram('setMyCommands', {
  commands: [
    { command: 'start', description: 'Главное меню' },
    { command: 'schedule', description: 'Расписание' },
    { command: 'grades', description: 'Оценки' },
    { command: 'homework', description: 'Домашние задания' },
    { command: 'status', description: 'Статус платформы' },
    { command: 'help', description: 'Справка' },
  ],
})

console.log('Telegram webhook и меню команд настроены.')
