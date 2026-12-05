/**
 * Скрипт для тестирования Telegram бота
 * Использование: npm run telegram:test
 */

const token = process.env.TELEGRAM_BOT_TOKEN
const chatId = process.env.ADMIN_TELEGRAM_CHAT_ID

if (!token) {
  console.error('❌ TELEGRAM_BOT_TOKEN не настроен в .env')
  process.exit(1)
}

if (!chatId) {
  console.error('❌ ADMIN_TELEGRAM_CHAT_ID не настроен в .env')
  console.log('\n📝 Как получить Chat ID:')
  console.log('1. Найдите вашего бота в Telegram')
  console.log('2. Напишите ему /start')
  console.log('3. Бот покажет ваш Chat ID')
  console.log('4. Добавьте его в .env как ADMIN_TELEGRAM_CHAT_ID')
  process.exit(1)
}

const api = `https://api.telegram.org/bot${token}`

async function testBot() {
  try {
    console.log('🔍 Проверяем соединение с Telegram Bot API...')
    
    // Проверяем токен
    const meResponse = await fetch(`${api}/getMe`)
    const meData = await meResponse.json()
    
    if (!meData.ok) {
      console.error('❌ Ошибка: неверный токен бота')
      console.error('Получите токен у @BotFather в Telegram')
      process.exit(1)
    }
    
    console.log(`✅ Бот найден: @${meData.result.username}`)
    console.log(`   ID: ${meData.result.id}`)
    console.log(`   Имя: ${meData.result.first_name}`)
    
    // Отправляем тестовое сообщение
    console.log(`\n📤 Отправляем тестовое сообщение в chat ${chatId}...`)
    
    const testCode = Math.floor(100000 + Math.random() * 900000).toString()
    const message = 
      `🔐 <b>Тестовое сообщение от Bilimjolu Bot</b>\n\n` +
      `Ваш тестовый код: <code>${testCode}</code>\n\n` +
      `⏱ Это тестовое сообщение для проверки работы бота.\n` +
      `Если вы получили это сообщение, значит бот работает корректно! ✅`
    
    const sendResponse = await fetch(`${api}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    })
    
    const sendData = await sendResponse.json()
    
    if (!sendData.ok) {
      console.error('❌ Ошибка отправки сообщения:', sendData.description)
      
      if (sendData.description?.includes('chat not found')) {
        console.log('\n💡 Возможные причины:')
        console.log('1. Вы еще не написали боту /start')
        console.log('2. Неверный Chat ID')
        console.log('3. Бот был заблокирован пользователем')
      }
      
      process.exit(1)
    }
    
    console.log('✅ Тестовое сообщение отправлено успешно!')
    console.log(`   Message ID: ${sendData.result.message_id}`)
    console.log('\n🎉 Telegram бот работает корректно!')
    console.log('\n📱 Проверьте Telegram - вы должны получить сообщение с кодом:', testCode)
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message)
    process.exit(1)
  }
}

testBot()
