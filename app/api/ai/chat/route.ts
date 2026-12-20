import { NextRequest } from 'next/server'
import { hasLocale, type Locale } from '@/app/i18n/config'

export const dynamic = 'force-dynamic'
type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== 'object') return false
  const message = value as Record<string, unknown>
  return (
    (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' &&
    message.content.trim().length > 0 &&
    message.content.length <= 2000
  )
}

/** The language the user actually wrote in, so replies match it rather than the interface. */
function detectLanguage(message: string, fallback: Locale): Locale {
  const text = message.toLocaleLowerCase()
  const cyrillic = (text.match(/[а-яёңөү]/g) ?? []).length
  const latin = (text.match(/[a-z]/g) ?? []).length
  if (!cyrillic && !latin) return fallback
  if (latin > cyrillic) return 'en'
  if (/[ңөү]/.test(text) || /(^|[^а-яё])(жана|эмне|кандай|канча|кантип|мен|сен|бул|деген|жөнүндө|үчүн|менен|саламатсызбы|рахмат|кайсы|барбы|жок)(?=$|[^а-яё])/.test(text)) return 'kg'
  return 'ru'
}

/** Models tried in order; retired or overloaded ones are skipped. */
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest']

/** Compared on the same questions: these write correct Kyrgyz, the default one invents words and mixes up terms. */
const KYRGYZ_MODELS = ['gemini-3.1-flash-lite', 'gemini-3-flash-preview']

const KYRGYZ_RULES = [
  'Write standard literary Kyrgyz (кыргыз адабий тили), the way an experienced Kyrgyz teacher writes: correct spelling with ң, ө, ү, vowel harmony, and correct case, possessive and personal endings.',
  'Never invent words, never use Kazakh words or letters (қ, ғ, ұ, і, ә, һ), and do not translate Russian phrases word for word. If unsure of a word, choose a simpler common one. Prefer short sentences with the verb at the end.',
  'Use school terms correctly: бөлчөк, алым (numerator), бөлүм (denominator), кошуу, кемитүү, көбөйтүү, бөлүү, теңдеме, барабар, бурч, үч бурчтук, тик бурчтук, аянт, туюнтма, зат атооч, сын атооч, этиш, сүйлөм.',
  'Address the student consistently as сен, or as сиз if they write that way. Reread the answer and fix every mistake before sending it.',
].join(' ')

/** Only facts that are published on the site. */
const SCHOOL_FACTS = 'School facts you may use when asked: Bilimjolu (Билим жолу) is a private school for grades 1-11 in Bishkek, founded in 2010; address: ул. Ауэзова, 23 (in Kyrgyz: Ауэзов көчөсү, 23), about 300 m from the bus stop; open 08:00-18:00; phone and WhatsApp +996 700 677 655 (always write it in these digits, never in words); Instagram @bilim__jolu; director: Касымбекова Гулай Толобаевна; to enrol, fill in the student application on this site. For anything else about the school (prices, clubs, free places) say you do not know and suggest calling the school. Do not mention the school unless the question is about it.'

const SCHOOL_PHONE_DIGITS = '+996 700 677 655'
const NUMBER_WORD = '(?:ноль|нол|нөл|один|одна|две|два|три|четыр|пят|шест|сем|восем|девят|десят|сорок|сто|двест|бир|эки|үч|төрт|беш|алты|жети|сегиз|тогуз|жүз|жыйырма|отуз|кырк|элүү|алтымыш|жетимиш|сексен|токсон|zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)[а-яёңөүa-z]*'
const SPOKEN_PHONE = new RegExp(`(?:плюс|plus)(?:[\\s,-]+${NUMBER_WORD}){5,}`, 'giu')

/** Models sometimes spell the phone number in words and get it wrong; the only number they are given is the school's. */
function fixPhone(reply: string) {
  return reply.replace(SPOKEN_PHONE, SCHOOL_PHONE_DIGITS)
}

function getOfflineReply(message: string, locale: Locale): string {
  const question = message.toLocaleLowerCase()
  const russianCases =
    /(скольк[оа]|сколько).*(падеж|падежей|падежа)|падеж.*(русск|язык)/.test(question)
  if (russianCases) {
    const replies: Record<Locale, string> = {
      ru: 'В русском языке 6 падежей:\n1. Именительный — кто? что?\n2. Родительный — кого? чего?\n3. Дательный — кому? чему?\n4. Винительный — кого? что?\n5. Творительный — кем? чем?\n6. Предложный — о ком? о чём?\n\nПример со словом «школа»: школа → школы → школе → школу → школой → о школе.',
      kg: 'Орус тилинде 6 падеж бар:\n1. Атооч — ким? эмне?\n2. Илик — кимдин? эмненин?\n3. Багыт — кимге? эмнеге?\n4. Табыш — кимди? эмнени?\n5. Жаратуу — ким менен? эмне менен?\n6. Жөндөө — ким жөнүндө? эмне жөнүндө?\n\nМисал: школа → школы → школе → школу → школой → о школе.',
      en: 'Russian has 6 grammatical cases:\n1. Nominative — who? what?\n2. Genitive — whose? of what?\n3. Dative — to whom? to what?\n4. Accusative — whom? what?\n5. Instrumental — by whom? with what?\n6. Prepositional — about whom? about what?\n\nExample with “школа”: школа → школы → школе → школу → школой → о школе.',
    }
    return replies[locale]
  }
  const hello = /привет|здравств|салам|саламат|hello|hi\b|hey\b/.test(question)
  const school = /школ|school|мектеп|оступлен|адрес|телефон|кабинет|регистрац|каттал/.test(question)
  const homework = /домашн|үй тапшырма|homework|assignment/.test(question)
  const lesson = /урок|lesson|сабак|расписан|график/.test(question)
  const isGraphQuestion =
    /граф|graph|координат|функц|y\s*=|x\s*[,;]\s*y/.test(question)

  if (hello) {
    const replies: Record<Locale, string> = {
      ru: 'Здравствуйте! Я готов помочь с учебными вопросами: объяснить тему, решить пример, составить краткий план или подсказать, как выполнить задание.',
      kg: 'Салам! Окуу боюнча суроо берсеңиз болот: теманы түшүндүрүү, мисал чыгаруу, план түзүү же тапшырманы аткаруу боюнча жардам берүү.',
      en: 'Hello! I can help with study questions: explain a topic, solve an example, make a short plan, or suggest how to complete an assignment.',
    }
    return replies[locale]
  }
  if (school) {
    const replies: Record<Locale, string> = {
      ru: 'Bilim AI отвечает по общим вопросам о школе. Точные сведения о поступлении, адресе, телефонном номере и расписании можно уточнить в разделе «Контакты» на главной странице или позвонив в школу.',
      kg: 'Bilim AI мектептин жалпы суроолору боюнча жардам берет. Кабыл алуу, дарек, телефон жана график тууралуу так маалыматты башкы беттин «Байланыш» бөлүмүнөн же мектепке чалуу аркылуу билсеңиз болот.',
      en: 'Bilim AI can help with general school questions. Confirm admissions, address, phone number, and schedule in the Contacts section on the homepage or by calling the school.',
    }
    return replies[locale]
  }
  if (homework) {
    const replies: Record<Locale, string> = {
      ru: 'Для выполнения домашнего задания сначала прочитайте тему урока, выделите условие и известные данные, затем решайте по шагам. Укажите предмет или прикрепите текст задания — я помогу с объяснением.',
      kg: 'Үй тапшырмасын аткаруудан мурун сабактын темасын окуп, шарт жана белгилүү маалыматтарды бөлүп алыңыз. Андан кийин кадам сайын чечиңиз. Предметти же тапшырманы жазыңыз — түшүндүрүүгө жардам берем.',
      en: 'Before homework, read the lesson topic and identify the known information. Then solve it step by step. Send the subject or task text and I can explain it.',
    }
    return replies[locale]
  }
  if (lesson) {
    const replies: Record<Locale, string> = {
      ru: 'Актуальный урок или расписание создаёт и обновляет учитель в своём личном кабинете. Ученику и родителю список уроков доступен в соответствующем кабинете.',
      kg: 'Күнүмдүк сабактардын жана графиктин актуалдуу тизмесин мугалим жеке кабинетте түзөт жана жаңыртат. Окуучу жана ата-эне өз кабинеттеринен көрө алат.',
      en: 'The teacher creates and updates lessons from the teacher dashboard. Students and parents can view the lesson list in their dashboards.',
    }
    return replies[locale]
  }

  if (isGraphQuestion) {
    const replies: Record<Locale, string> = {
      ru: 'График показывает, как значение y зависит от x:\n• x — горизонтальная ось, y — вертикальная.\n• Каждая точка записывается как (x; y).\n• Для примера возьмём y = 2x + 1. При x = −1 получаем y = −1; при x = 0 — y = 1; при x = 1 — y = 3.\n• Отметьте точки (−1; −1), (0; 1), (1; 3) и соедините их прямой.\n\nВ формуле y = kx + b число k задаёт наклон прямой, а b — место пересечения с осью y.',
      kg: 'График y мааниси x өзгөргөндө кандай өзгөрөрүн көрсөтөт:\n• x — туурасынан кеткен огу, y — тик огу.\n• Ар бир чекит (x; y) түрүндө жазылат.\n• Мисалы, y = 2x + 1. x = −1 болсо, y = −1; x = 0 болсо, y = 1; x = 1 болсо, y = 3.\n• (−1; −1), (0; 1), (1; 3) чекиттерин белгилеп, түз сызык менен туташтырыңыз.\n\ny = kx + b формуласында k түз сызыктын жантайышын, b болсо y огу менен кесилишкен жерин көрсөтөт.',
      en: 'A graph shows how y changes with x:\n• x is the horizontal axis; y is the vertical axis.\n• Write each point as (x, y).\n• For example, with y = 2x + 1: when x = −1, y = −1; when x = 0, y = 1; when x = 1, y = 3.\n• Plot (−1, −1), (0, 1), and (1, 3), then connect them with a straight line.\n\nIn y = kx + b, k controls the line’s slope and b is where it crosses the y-axis.',
    }
    return replies[locale]
  }

  const arithmetic = question.match(/(-?\d+(?:[.,]\d+)?)\s*([+*/×÷-])\s*(-?\d+(?:[.,]\d+)?)/)
  if (arithmetic) {
    const left = Number(arithmetic[1].replace(',', '.'))
    const right = Number(arithmetic[3].replace(',', '.'))
    const operations: Record<string, (a: number, b: number) => number> = {
      '+': (a, b) => a + b,
      '-': (a, b) => a - b,
      '*': (a, b) => a * b,
      '×': (a, b) => a * b,
      '/': (a, b) => a / b,
      '÷': (a, b) => a / b,
    }
    const answer =
      (arithmetic[2] === '/' || arithmetic[2] === '÷') && right === 0
        ? null
        : operations[arithmetic[2]](left, right)

    if (answer !== null) {
      const calculation = `${arithmetic[1]} ${arithmetic[2]} ${arithmetic[3]} = ${answer}`
      const replies: Record<Locale, string> = {
        ru: `Решение: ${calculation}`,
        kg: `Чыгарылышы: ${calculation}`,
        en: `Solution: ${calculation}`,
      }
      return replies[locale]
    }

    const divisionByZero: Record<Locale, string> = {
      ru: 'На ноль делить нельзя.',
      kg: 'Нөлгө бөлүүгө болбойт.',
      en: 'Division by zero is undefined.',
    }
    return divisionByZero[locale]
  }

  const definitions: Array<{ pattern: RegExp; ru: string; kg: string; en: string }> = [
    {
      pattern: /фотосинтез|photosynthesis|фотосинтезд/,
      ru: 'Фотосинтез — процесс, при котором зелёные растения используют световую энергию, воду и углекислый газ для образования органических веществ и кислорода.',
      kg: 'Фотосинтез — жашыл өсүмдүктөр жарык энергиясын, сууну жана көмүр кычкыл газын колдонуп органикалык заттар жана кычкылтек түзгөн процесс.',
      en: 'Photosynthesis is the process in which green plants use light energy, water, and carbon dioxide to produce organic substances and oxygen.',
    },
    {
      pattern: /гравитац|gravity|тартыл/,
      ru: 'Гравитация — сила взаимного притяжения тел за счёт их массы. Именно она удерживает планеты на орбитах и заставляет предметы падать на Землю.',
      kg: 'Гравитация — денелердин массасына байланыштуу бири-бирин тартуу күчү. Ал планеталарды орбитада сактап, нерселердин Жерге түшүүсүн камсыздайт.',
      en: 'Gravity is the force of attraction between objects because of their mass. It keeps planets in orbit and makes objects fall toward Earth.',
    },
    {
      pattern: /квадратн|quadratic|квадраттык/,
      ru: 'Квадратное уравнение имеет вид ax² + bx + c = 0. Сначала найдите дискриминант D = b² - 4ac, затем корни x = (-b ± √D) / 2a.',
      kg: 'Квадраттык теңдеме ax² + bx + c = 0 түрүндө болот. Алгач дискриминант D = b² - 4ac табылып, андан кийин x = (-b ± √D) / 2a формуласы колдонулат.',
      en: 'A quadratic equation has the form ax² + bx + c = 0. Find the discriminant D = b² - 4ac, then use x = (-b ± √D) / 2a.',
    },
  ]
  for (const definition of definitions) {
    if (definition.pattern.test(question)) {
      return definition[locale]
    }
  }

  const replies: Record<Locale, string> = {
    ru: `Я понял вопрос: «${message.trim()}».\n\nДайте уточнение одним предложением: какой предмет, какой класс и что именно нужно решить или объяснить. Например: «Объясни уравнение 2x + 5 = 15» или «Составь краткое правило по дробям».`,
    kg: `Сиздин сурооңуз: «${message.trim()}».\n\nБир тактоочу маалымат кошуңуз: предмет, класс жана эмне чечүүнү же түшүндүрүүнү каалайсыз. Мисалы: «2x + 5 = 15 теңдемесин түшүндүр» же «Бөлчөктөр жөнүндө кыскача эреже түз».`,
    en: `I understood your question: "${message.trim()}".\n\nPlease add one detail: the subject, grade level, and whether you want an explanation or a solution. For example: "Explain 2x + 5 = 15" or "Summarize rules for fractions".`,
  }
  return replies[locale]
}

export async function GET() {
  const configured = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)
  return Response.json({ configured })
}

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Запрос должен содержать корректный JSON.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Некорректный запрос.' }, { status: 400 })
  }

  const input = body as Record<string, unknown>
  let locale: Locale = 'ru'
  if (input.locale !== undefined) {
    if (typeof input.locale !== 'string' || !hasLocale(input.locale)) {
      return Response.json({ error: 'Некорректный язык интерфейса.' }, { status: 400 })
    }
    locale = input.locale
  }
  if (typeof input.message !== 'string' || !input.message.trim() || input.message.length > 2000) {
    return Response.json({ error: 'Введите вопрос длиной до 2000 символов.' }, { status: 400 })
  }

  const history = Array.isArray(input.history) ? input.history.slice(-10) : []
  if (!history.every(isChatMessage)) {
    return Response.json({ error: 'История сообщений содержит некорректные данные.' }, { status: 400 })
  }

  const message = input.message.trim()
  const replyLocale = detectLanguage(message, locale)
  const offline = () => Response.json({ reply: getOfflineReply(message, replyLocale), mode: 'offline', lang: replyLocale })

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) return offline()

  const languageName: Record<Locale, string> = { ru: 'Russian', kg: 'Kyrgyz', en: 'English' }
  const systemPrompt = [
    'You are Bilim AI, the study assistant of Bilimjolu private school in Kyrgyzstan.',
    `The user wrote in ${languageName[replyLocale]}. Always answer in exactly the language of the user's latest message (Russian → Russian, Kyrgyz → Kyrgyz, English → English), even if earlier messages were in another language.`,
    'Give a specific answer or a clear step-by-step explanation suitable for school students. Do not invent facts about the school or personal data.',
    SCHOOL_FACTS,
    'Write plain text: no Markdown, asterisks or LaTeX.',
    ...(replyLocale === 'kg' ? [KYRGYZ_RULES] : []),
    ...(input.voice === true ? ['The question was asked by voice, often by a child of 6-8 who cannot read well, and your answer will be read aloud. Use 2-4 short simple sentences, friendly words and a familiar example; say small numbers and signs in words, but always copy phone numbers, addresses and dates in digits exactly as given. If the question is clearly from an older student, answer at that level but keep it short.'] : []),
  ].join(' ')
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [
      ...history.map(item => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ],
    generationConfig: { temperature: replyLocale === 'kg' ? 0.3 : 0.7, maxOutputTokens: 1000 },
  })

  // Google has switched off the 1.x and 2.0 models; an old setting must not slow every answer down.
  const preferred = process.env.GEMINI_MODEL && !/^gemini-(1|2\.0)/.test(process.env.GEMINI_MODEL) ? [process.env.GEMINI_MODEL] : []
  const models = [...new Set([...(replyLocale === 'kg' ? KYRGYZ_MODELS : []), ...preferred, ...FALLBACK_MODELS])]
  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: payload,
          signal: AbortSignal.timeout(20000),
          cache: 'no-store',
        },
      )
      if (!response.ok) {
        console.error('[ai/chat] Model', model, 'failed with status', response.status)
        // Retired (404), rate-limited (429) or overloaded (5xx) models: try the next one.
        if (response.status === 404 || response.status === 429 || response.status >= 500) continue
        return offline()
      }
      const result = await response.json()
      const reply = result?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text ?? '')
        .filter((text: string) => text)
        .join('\n')
      if (typeof reply === 'string' && reply.trim()) return Response.json({ reply: fixPhone(reply.trim()), mode: 'gemini', lang: replyLocale })
      console.error('[ai/chat] Model', model, 'returned an empty response')
    } catch (error) {
      console.error('[ai/chat] Model', model, 'request failed', error)
    }
  }
  return offline()
}
