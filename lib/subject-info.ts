/**
 * Trilingual subject information for the public (guest) subject pages.
 * The ten illustrated subjects reuse the ru/kg text and the quiz from
 * subject-content.ts and add English here; the other school subjects
 * (keys from subject-catalog.ts) are described fully here.
 */
import { SUBJECT_CONTENT, type QuizQuestion } from '@/lib/subject-content'

type Text3 = { ru: string; kg: string; en: string }
export type SubjectInfo = { description: Text3; facts: { ru: string[]; kg: string[]; en: string[] }; questions: QuizQuestion[] }

const EN: Record<string, { description: string; facts: string[] }> = {
  physics: {
    description: 'Physics is the science of nature and its laws. It studies motion, energy, light, sound, electricity and the structure of matter. Physics gave us phones, aeroplanes, power stations and space rockets.',
    facts: ['The speed of light is 300,000 km/s', 'Gravity on Earth is 9.8 m/s²', 'Sound cannot travel through a vacuum', 'Water boils at 100°C at normal pressure'],
  },
  chemistry: {
    description: 'Chemistry studies substances, their structure and transformations. It underpins medicine, agriculture and the production of plastics, paints and fuel, and helps us understand what everything around us is made of.',
    facts: ['The periodic table has 118 elements', 'Water is the most common solvent', 'Diamond and graphite are forms of the same element — carbon', 'Oxygen was discovered in 1774'],
  },
  mathematics: {
    description: 'Mathematics is the language of science. It studies numbers, structures, change and space, and it is everywhere: in architecture, music, programming and economics.',
    facts: ['π ≈ 3.14159… and is irrational', 'Zero was invented in India around 500 AD', 'There are infinitely many prime numbers', 'Fibonacci numbers appear throughout nature'],
  },
  biology: {
    description: 'Biology studies living things — from viruses and bacteria to plants, animals and people. It explains how cells work, how traits are inherited and how Earth’s ecosystems function.',
    facts: ['The human body has about 37 trillion cells', 'DNA stores all of an organism’s genetic information', 'The human heart beats about 100,000 times a day', 'The skin is the largest organ'],
  },
  informatics: {
    description: 'Computer science studies information, algorithms and programming. Computers, the internet, artificial intelligence and mobile apps are all the work of computer scientists.',
    facts: ['The first computers appeared in the 1940s', 'The internet began in 1969 as ARPANET', 'One byte contains 8 bits', 'Python is one of the most popular programming languages'],
  },
  history: {
    description: 'History studies the human past — events, civilisations, wars, cultures and achievements. Knowing history helps us understand the present and avoid past mistakes. The history of Kyrgyzstan is a rich page of world history.',
    facts: ['The first written documents appeared around 3200 BC', 'The Great Wall of China was built over more than 2,000 years', 'The Kyrgyz Khaganate existed in the 9th century', 'Manas is an epic about a Kyrgyz hero and one of the longest in the world'],
  },
  algebra: {
    description: 'Algebra is the branch of mathematics about equations, functions and number structures. It models real problems with symbols and formulas and is essential for programming, physics and economics.',
    facts: ['The word “algebra” comes from the Arabic “al-jabr”', 'ax² + bx + c = 0 is a quadratic equation', 'The graph of y = x² is a parabola', 'John Napier invented logarithms in 1614'],
  },
  english: {
    description: 'English is the international language of science, business and diplomacy, spoken by more than 1.5 billion people. Knowing English opens doors to top universities, books and careers.',
    facts: ['English has more than 170,000 words', '“Set” has more than 430 meanings', 'English is an official language in 67 countries', 'Shakespeare added about 1,700 words to English'],
  },
  kyrgyz: {
    description: 'Kyrgyz is the state language of the Kyrgyz Republic and belongs to the Turkic language family. The Manas epic, listed by UNESCO, is the greatest monument of Kyrgyz language and culture.',
    facts: ['Kyrgyz belongs to the Turkic language group', 'The Manas epic has more than 500,000 lines', 'The Kyrgyz alphabet has 36 letters', 'The word “Kyrgyz” is said to mean “40 tribes”'],
  },
  geometry: {
    description: 'Geometry studies shapes, solids and their properties. It is used in architecture, construction, design, cartography and robotics. The Pythagorean theorem is one of the oldest and most important discoveries in science.',
    facts: ['Pythagorean theorem: a² + b² = c²', 'The angles of any triangle add up to 180°', 'π ≈ 3.14159 — the ratio of a circle’s circumference to its diameter', 'Archimedes calculated the area of a circle around 250 BC'],
  },
}

const EXTRA: Record<string, { description: Text3; facts: { ru: string[]; kg: string[]; en: string[] } }> = {
  RU: {
    description: {
      ru: 'Русский язык развивает грамотность, богатую речь и умение ясно выражать мысли устно и письменно. Ученики изучают орфографию, грамматику и читают произведения русской литературы.',
      kg: 'Орус тили сабаттуулукту, бай сүйлөөнү жана оюн оозеки да, жазуу түрүндө да так айтуу жөндөмүн өнүктүрөт. Окуучулар орфография, грамматика үйрөнүп, орус адабиятынын чыгармаларын окушат.',
      en: 'Russian builds literacy, rich speech and the ability to express ideas clearly in speech and writing. Students study spelling and grammar and read works of Russian literature.',
    },
    facts: {
      ru: ['В русском алфавите 33 буквы', 'В русском языке 6 падежей', 'Русский — один из шести официальных языков ООН', 'На русском говорят более 250 миллионов человек'],
      kg: ['Орус алфавитинде 33 тамга бар', 'Орус тилинде 6 жөндөмө бар', 'Орус тили — БУУнун алты расмий тилинин бири', 'Орусча 250 миллиондон ашык адам сүйлөйт'],
      en: ['The Russian alphabet has 33 letters', 'Russian has 6 grammatical cases', 'Russian is one of the six official UN languages', 'More than 250 million people speak Russian'],
    },
  },
  AR: {
    description: {
      ru: 'Углублённый курс арабского языка: чтение, письмо, грамматика и разговорная речь. Ученики знакомятся с арабской письменностью, каллиграфией и культурой арабского мира.',
      kg: 'Араб тилинин тереңдетилген курсу: окуу, жазуу, грамматика жана оозеки сүйлөө. Окуучулар араб жазуусу, каллиграфия жана араб дүйнөсүнүн маданияты менен таанышат.',
      en: 'An advanced Arabic course: reading, writing, grammar and conversation. Students learn the Arabic script, calligraphy and the culture of the Arab world.',
    },
    facts: {
      ru: ['Арабский пишется справа налево', 'В арабском алфавите 28 букв', 'Арабский — официальный язык более чем 20 стран', 'Многие слова, например «алгебра», пришли из арабского'],
      kg: ['Араб тили оңдон солго жазылат', 'Араб алфавитинде 28 тамга бар', 'Араб тили 20дан ашык өлкөнүн расмий тили', '«Алгебра» сыяктуу көп сөздөр араб тилинен келген'],
      en: ['Arabic is written from right to left', 'The Arabic alphabet has 28 letters', 'Arabic is an official language in more than 20 countries', 'Many words, such as “algebra”, come from Arabic'],
    },
  },
  GEO: {
    description: {
      ru: 'География изучает Землю: материки и океаны, климат, природу, население и хозяйство разных стран. Ученики учатся читать карты и понимать, как человек и природа влияют друг на друга.',
      kg: 'География Жерди изилдейт: материктер жана океандар, климат, жаратылыш, ар түрдүү өлкөлөрдүн калкы жана чарбасы. Окуучулар картаны окууну жана адам менен жаратылыштын өз ара таасирин түшүнүүнү үйрөнүшөт.',
      en: 'Geography studies the Earth: continents and oceans, climate, nature, and the people and economies of different countries. Students learn to read maps and understand how people and nature affect each other.',
    },
    facts: {
      ru: ['Около 94% территории Кыргызстана — горы', 'Иссык-Куль — одно из крупнейших высокогорных озёр мира', 'Пик Победы (7439 м) — высшая точка Кыргызстана', 'Океаны покрывают около 71% поверхности Земли'],
      kg: ['Кыргызстандын аймагынын 94%ке жакыны — тоолор', 'Ысык-Көл — дүйнөдөгү эң ири бийик тоолуу көлдөрдүн бири', 'Жеңиш чокусу (7439 м) — Кыргызстандын эң бийик чекити', 'Океандар Жердин бетинин 71%ке жакынын каптайт'],
      en: ['About 94% of Kyrgyzstan is mountains', 'Issyk-Kul is one of the largest alpine lakes in the world', 'Jengish Chokusu (7,439 m) is the highest point of Kyrgyzstan', 'Oceans cover about 71% of the Earth’s surface'],
    },
  },
  CRIT: {
    description: {
      ru: 'Курс развития критического мышления учит анализировать информацию, отличать факты от мнений, задавать вопросы и аргументировать свою позицию.',
      kg: 'Критикалык ой жүгүртүүнү өнүктүрүү курсу маалыматты талдоого, фактыны пикирден ажыратууга, суроо берүүгө жана өз көз карашын далилдөөгө үйрөтөт.',
      en: 'The critical thinking course teaches students to analyse information, tell facts from opinions, ask good questions and support their point of view with arguments.',
    },
    facts: {
      ru: ['Сократ учил задавать вопросы, а не давать готовые ответы', 'Проверка источника — первый шаг к правде', 'Мнение ≠ факт: факт можно проверить', 'Дебаты развивают логику и уверенную речь'],
      kg: ['Сократ даяр жооп берүүнүн ордуна суроо берүүгө үйрөткөн', 'Булакты текшерүү — чындыкка биринчи кадам', 'Пикир ≠ факт: фактыны текшерүүгө болот', 'Дебаттар логиканы жана ишенимдүү сүйлөөнү өнүктүрөт'],
      en: ['Socrates taught by asking questions rather than giving answers', 'Checking the source is the first step to the truth', 'Opinion ≠ fact: a fact can be verified', 'Debates build logic and confident speaking'],
    },
  },
  MENT: {
    description: {
      ru: 'Ментальная арифметика учит быстро считать в уме с помощью воображаемых счётов (абакуса). Занятия развивают память, внимание, концентрацию и оба полушария мозга.',
      kg: 'Менталдык арифметика элестетилген чоттун (абакустун) жардамы менен оозеки тез эсептөөгө үйрөтөт. Сабактар эс тутумду, көңүл бурууну жана мээнин эки жарымын өнүктүрөт.',
      en: 'Mental arithmetic teaches fast calculation in your head using an imaginary abacus. Lessons develop memory, attention, concentration and both hemispheres of the brain.',
    },
    facts: {
      ru: ['Абакус используют более 2000 лет', 'Опытные ученики складывают многозначные числа за секунды', 'Занятия тренируют зрительную память', 'Метод особенно эффективен для детей 5–12 лет'],
      kg: ['Абакус 2000 жылдан ашык колдонулуп келет', 'Тажрыйбалуу окуучулар көп орундуу сандарды секунда ичинде кошушат', 'Сабактар көрүү эс тутумун машыктырат', 'Ыкма 5–12 жаштагы балдар үчүн өзгөчө натыйжалуу'],
      en: ['The abacus has been used for more than 2,000 years', 'Experienced students add multi-digit numbers in seconds', 'Lessons train visual memory', 'The method works especially well for children aged 5–12'],
    },
  },
  SPEED: {
    description: {
      ru: 'Скорочтение учит читать быстрее, лучше понимать и запоминать прочитанное. Ученики тренируют внимание, расширяют поле зрения и учатся выделять главное в тексте.',
      kg: 'Тез окуу тезирээк окууга, окулгандарды жакшыраак түшүнүүгө жана эстеп калууга үйрөтөт. Окуучулар көңүл бурууну машыктырып, тексттеги негизги ойду бөлүп алууну үйрөнүшөт.',
      en: 'Speed reading teaches students to read faster and to understand and remember more. They train attention, widen their field of view and learn to find the main idea in a text.',
    },
    facts: {
      ru: ['Средняя скорость чтения взрослого — около 200–250 слов в минуту', 'Тренировка помогает удвоить скорость без потери понимания', 'Проговаривание про себя замедляет чтение', 'Регулярное чтение расширяет словарный запас'],
      kg: ['Чоң кишинин орточо окуу ылдамдыгы — мүнөтүнө 200–250 сөз', 'Машыгуу түшүнүүнү жоготпостон ылдамдыкты эки эсе көбөйтөт', 'Ичинен айтып окуу окууну жайлатат', 'Үзгүлтүксүз окуу сөз байлыгын көбөйтөт'],
      en: ['An adult reads about 200–250 words per minute on average', 'Training can double the speed without losing understanding', 'Saying words in your head slows reading down', 'Regular reading grows your vocabulary'],
    },
  },
  ORT: {
    description: {
      ru: 'Подготовка к ОРТ (общереспубликанскому тестированию) — системные занятия по математике, аналогиям, чтению и пониманию текста, а также пробные тесты для уверенного поступления в вуз.',
      kg: 'ЖРТга (жалпы республикалык тестирлөөгө) даярдык — математика, аналогиялар, текстти окуу жана түшүнүү боюнча системалуу сабактар жана ЖОЖго ишенимдүү тапшыруу үчүн сыноо тесттери.',
      en: 'Preparation for the ORT (the national university entrance test): structured lessons in maths, analogies, reading comprehension and practice tests for confident university admission.',
    },
    facts: {
      ru: ['ОРТ проводится в Кыргызстане с 2002 года', 'Основной тест включает математику, аналогии и чтение', 'Результаты ОРТ нужны для поступления на бюджет', 'Пробные тесты помогают снять волнение перед экзаменом'],
      kg: ['ЖРТ Кыргызстанда 2002-жылдан бери өткөрүлөт', 'Негизги тест математика, аналогия жана окуудан турат', 'ЖРТнын жыйынтыгы бюджетке тапшыруу үчүн керек', 'Сыноо тесттери экзамен алдындагы толкундоону басат'],
      en: ['The ORT has been held in Kyrgyzstan since 2002', 'The main test covers maths, analogies and reading', 'ORT results are needed for state-funded university places', 'Practice tests help reduce exam stress'],
    },
  },
  ART: {
    description: {
      ru: 'Изобразительное искусство: живопись, рисунок и каллиграфия. Ученики развивают воображение, вкус и мелкую моторику, знакомятся с национальными орнаментами и мировым искусством.',
      kg: 'Сүрөт өнөрү: живопись, сүрөт тартуу жана каллиграфия. Окуучулар кыялын, табитин жана майда моторикасын өнүктүрүп, улуттук оймо-чиймелер жана дүйнөлүк искусство менен таанышат.',
      en: 'Fine arts: painting, drawing and calligraphy. Students develop imagination, taste and fine motor skills, and explore national ornaments and world art.',
    },
    facts: {
      ru: ['Кыргызские орнаменты украшают шырдаки и юрты', 'Три основных цвета — красный, жёлтый и синий', 'Каллиграфия — искусство красивого письма', 'Рисование развивает память и внимание'],
      kg: ['Кыргыз оймо-чиймелери шырдактарды жана боз үйлөрдү кооздойт', 'Үч негизги түс — кызыл, сары жана көк', 'Каллиграфия — кооз жазуу өнөрү', 'Сүрөт тартуу эс тутумду жана көңүл бурууну өнүктүрөт'],
      en: ['Kyrgyz ornaments decorate shyrdak felt rugs and yurts', 'The three primary colours are red, yellow and blue', 'Calligraphy is the art of beautiful writing', 'Drawing develops memory and attention'],
    },
  },
  QURAN: {
    description: {
      ru: 'Занятия по чтению Корана: правильное произношение (таджвид), чтение и понимание смысла, а также воспитание уважения, доброты и нравственных ценностей.',
      kg: 'Куран окуу сабактары: туура айтуу (тажвид), окуу жана маанисин түшүнүү, ошондой эле урмат, боорукердик жана адептик баалуулуктарга тарбиялоо.',
      en: 'Quran reading lessons: correct pronunciation (tajweed), reading and understanding the meaning, and nurturing respect, kindness and moral values.',
    },
    facts: {
      ru: ['Коран состоит из 114 сур', 'Таджвид — правила правильного чтения', 'Коран написан на арабском языке', 'Чтение наизусть тренирует память'],
      kg: ['Куран 114 сүрөдөн турат', 'Тажвид — туура окуунун эрежелери', 'Куран араб тилинде жазылган', 'Жатка окуу эс тутумду машыктырат'],
      en: ['The Quran has 114 surahs', 'Tajweed is the set of rules for correct recitation', 'The Quran is written in Arabic', 'Memorising passages trains memory'],
    },
  },
  CHESS: {
    description: {
      ru: 'Шахматы развивают логику, стратегическое мышление, терпение и умение просчитывать ходы наперёд. Ученики изучают дебюты, тактику и участвуют в турнирах.',
      kg: 'Шахмат логиканы, стратегиялык ой жүгүртүүнү, чыдамкайлыкты жана жүрүштөрдү алдын ала эсептөөнү өнүктүрөт. Окуучулар дебюттарды, тактиканы үйрөнүп, турнирлерге катышат.',
      en: 'Chess develops logic, strategic thinking, patience and the ability to plan several moves ahead. Students study openings and tactics and take part in tournaments.',
    },
    facts: {
      ru: ['На доске 64 клетки и 32 фигуры', 'Шахматам около 1500 лет', 'Число возможных партий больше числа атомов во Вселенной', 'Ферзь — самая сильная фигура'],
      kg: ['Тактада 64 чарчы жана 32 фигура бар', 'Шахматтын тарыхы 1500 жылга жакын', 'Мүмкүн болгон оюндардын саны Ааламдагы атомдордон көп', 'Ферзь — эң күчтүү фигура'],
      en: ['The board has 64 squares and 32 pieces', 'Chess is about 1,500 years old', 'There are more possible games than atoms in the universe', 'The queen is the most powerful piece'],
    },
  },
  GYM: {
    description: {
      ru: 'Гимнастика развивает гибкость, силу, координацию и правильную осанку. Занятия проходят в безопасной форме с учётом возраста и подготовки каждого ученика.',
      kg: 'Гимнастика ийкемдүүлүктү, күчтү, координацияны жана туура денени кармоону өнүктүрөт. Сабактар ар бир окуучунун жашын жана даярдыгын эске алуу менен коопсуз өтөт.',
      en: 'Gymnastics develops flexibility, strength, coordination and good posture. Lessons are safe and adapted to each student’s age and level.',
    },
    facts: {
      ru: ['Гимнастика входит в программу Олимпийских игр с 1896 года', 'Регулярная растяжка улучшает осанку', 'Упражнения на равновесие тренируют вестибулярный аппарат', 'Разминка снижает риск травм'],
      kg: ['Гимнастика 1896-жылдан бери Олимпиада оюндарынын программасында', 'Үзгүлтүксүз созулуу денени туура кармоону жакшыртат', 'Тең салмактуулук көнүгүүлөрү вестибулярдык аппаратты машыктырат', 'Жылытуу көнүгүүсү жаракат алуу коркунучун азайтат'],
      en: ['Gymnastics has been part of the Olympic Games since 1896', 'Regular stretching improves posture', 'Balance exercises train the vestibular system', 'Warming up reduces the risk of injury'],
    },
  },
  SPORT: {
    description: {
      ru: 'Спортивные секции: игровые виды спорта, лёгкая атлетика и общая физическая подготовка. Спорт укрепляет здоровье, учит командной работе, дисциплине и честной игре.',
      kg: 'Спорт секциялары: оюн түрлөрү, жеңил атлетика жана жалпы дене тарбия. Спорт ден соолукту чыңдап, командада иштөөгө, тартипке жана калыс оюнга үйрөтөт.',
      en: 'Sports clubs: team games, athletics and general fitness. Sport strengthens health and teaches teamwork, discipline and fair play.',
    },
    facts: {
      ru: ['Детям рекомендуют не менее 60 минут активности в день', 'Командные игры развивают общение и лидерство', 'Кок-бору — традиционная кыргызская конная игра', 'Спорт улучшает сон и настроение'],
      kg: ['Балдарга күнүнө кеминде 60 мүнөт кыймыл сунушталат', 'Командалык оюндар баарлашууну жана лидерликти өнүктүрөт', 'Көк-бөрү — кыргыздын салттуу ат оюну', 'Спорт уйкуну жана маанайды жакшыртат'],
      en: ['Children should get at least 60 minutes of activity a day', 'Team games build communication and leadership', 'Kok-boru is a traditional Kyrgyz horseback game', 'Sport improves sleep and mood'],
    },
  },
}

/** Information for a catalog subject: `illustration` is its subject-config code (or null). */
export function getSubjectInfo(key: string, illustration: string | null): SubjectInfo | null {
  if (illustration && SUBJECT_CONTENT[illustration]) {
    const base = SUBJECT_CONTENT[illustration]
    const en = EN[illustration]
    return {
      description: { ru: base.description.ru, kg: base.description.kg, en: en?.description ?? base.description.ru },
      facts: { ru: base.facts.ru, kg: base.facts.kg, en: en?.facts ?? base.facts.ru },
      questions: base.questions,
    }
  }
  const extra = EXTRA[key]
  return extra ? { ...extra, questions: [] } : null
}
