import { NextRequest } from 'next/server'
import { sendTelegramMessage } from '@/lib/telegram'
import { SCHOOL_PHONE } from '@/lib/school-contact'

type TelegramUpdate = {
  message?: {
    chat: { id: number }
    text?: string
  }
  callback_query?: {
    id: string
    message?: { chat: { id: number } }
    data?: string
  }
}

function commandText(text: string | undefined) {
  return (text ?? '').trim().split(/\s+/)[0].toLowerCase()
}

export async function GET() {
  return Response.json({ ok: true, service: 'Bilimjolu Telegram bot' })
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (webhookSecret) {
    const suppliedSecret = request.headers.get('x-telegram-bot-api-secret-token')
    if (suppliedSecret !== webhookSecret) {
      return Response.json({ ok: false, error: 'Forbidden' }, { status: 403 })
    }
  }

  try {
    const update = await request.json() as TelegramUpdate
    let chatId: number | undefined
    let command = ''

    if (update.message) {
      chatId = update.message.chat.id
      command = commandText(update.message.text)
    } else if (update.callback_query?.message) {
      chatId = update.callback_query.message.chat.id
      command = update.callback_query.data?.toLowerCase() ?? ''
    }

    if (!chatId) {
      return Response.json({ ok: true })
    }

    let answer: string
    switch (command) {
      case '/start':
      case 'start':
        answer =
          '<b>Bilimjolu</b>\n\nВыберите команду:\n' +
          '/contact — телефон и адрес школы\n' +
          '/schedule — информация о расписании\n' +
          '/grades — информация об оценках\n' +
          '/homework — информация о домашних заданиях\n' +
          '/help — справка'
        break
      case '/contact':
      case 'contact':
        answer = `<b>Контакты школы</b>\nТелефон: ${SCHOOL_PHONE}\nАдрес: ул. Ауэзова, 23, Бишкек\nhttps://go.2gis.com/0S8Er`
        break
      case '/schedule':
      case 'schedule':
        answer = `<b>Расписание</b>\nОнлайн-расписание через сайт или бота сейчас недоступно. Уточните актуальное расписание по телефону: ${SCHOOL_PHONE}`
        break
      case '/grades':
      case 'grades':
        answer = `<b>Оценки</b>\nПросмотр оценок через бота не подключён. Уточните информацию в школе: ${SCHOOL_PHONE}`
        break
      case '/homework':
      case 'homework':
        answer = `<b>Домашние задания</b>\nПросмотр домашних заданий через бота не подключён. Уточните информацию в школе: ${SCHOOL_PHONE}`
        break
      case '/status':
      case 'status':
        answer = '<b>Статус бота</b>\nБот принимает команды. Просмотр расписания, оценок и домашних заданий через бота не подключён.'
        break
      case '/help':
      case 'help':
      case '/menu':
      case 'menu':
        answer =
          '<b>Команды бота</b>\n' +
          '/start — главное меню\n' +
          '/contact — контакты школы\n' +
          '/schedule — расписание\n' +
          '/grades — оценки\n' +
          '/homework — домашние задания\n' +
          '/help — справка'
        break
      default:
        answer =
          'Неизвестная команда.\nОтправьте /start для просмотра доступных команд.'
    }

    await sendTelegramMessage(chatId, answer)
    return Response.json({ ok: true })
  } catch (error) {
    console.error('[telegram/webhook]', error)
    return Response.json({ ok: false, error: 'Invalid update' }, { status: 400 })
  }
}
