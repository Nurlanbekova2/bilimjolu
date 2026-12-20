export type Lang = 'ru' | 'kg' | 'en'

export function toLang(value: unknown): Lang {
  return value === 'kg' || value === 'en' ? value : 'ru'
}

export const LOCALE_TAG: Record<Lang, string> = { ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' }

const ru = {
  teacher: 'Учитель', cabinet: 'Кабинет учителя',
  navMain: 'Главная', navLearning: 'Учебный процесс', navSchool: 'Школа', navAccount: 'Аккаунт',
  home: 'Обзор', classes: 'Классы', homeroomClass: 'Мой класс', lessons: 'Уроки и материалы', journal: 'Журнал оценок', assignments: 'Задания', schedule: 'Расписание',
  regulations: 'Регламент', feed: 'Новости школы', settings: 'Настройки', logout: 'Выйти',
  refresh: 'Обновить', retry: 'Повторить', loading: 'Загрузка…', theme: 'Тема', language: 'Язык', menu: 'Меню', close: 'Закрыть',
  hello: 'Здравствуйте', todayIs: 'Сегодня',
  statStudents: 'Моих учеников', statClasses: 'Классов', statAssignments: 'Заданий', statGradesWeek: 'Оценок за неделю', statToReview: 'Работ на проверке',
  quickActions: 'Быстрые действия', actGrade: 'Поставить оценку', actAssign: 'Дать задание', actReview: 'Проверить работы', actSchedule: 'Открыть расписание',
  myClassesShort: 'Мои классы', homeroom: 'Классный руководитель', students: 'учеников', recentAssignments: 'Последние задания',
  noClassesYet: 'За вами ещё не закреплён класс и предмет. Администратор делает это в админке: «Закрепление учителей». После этого здесь появятся ученики.', announcements: 'Объявления', news: 'Новости', events: 'Мероприятия',
  all: 'Все', important: 'Важно', readMore: 'Читать полностью', collapse: 'Свернуть', nothingHere: 'Пока ничего нет',
  pendingTitle: 'Профиль на проверке',
  pendingSection: 'Раздел «{section}» откроется после одобрения.',
  pendingText: 'Администратор школы должен одобрить ваш профиль. После одобрения здесь появятся журнал, задания и ваши классы — входить заново не нужно.',
  checkStatus: 'Проверить статус',
  // classes
  classStudents: 'Ученики', classSubjects: 'Предметы класса', mySubjectsHere: 'Ваши предметы', code: 'Код', noStudents: 'В классе пока нет учеников', searchStudent: 'Поиск ученика',
  // journal
  journalHint: 'Выберите класс и четверть, затем нажмите на оценку рядом с учеником — она сохранится сразу.',
  modeLesson: 'За уроки', modeTerm: 'Четвертные', modeYear: 'Годовые', termHint: 'Одна итоговая оценка за четверть. Чтобы изменить её, нажмите на другую цифру.', yearHint: 'Одна итоговая оценка за год. Чтобы изменить её, нажмите на другую цифру.', suggested: 'По среднему', absentToday: 'НБ сегодня', nbSaved: 'НБ отмечено', nbRemoved: 'НБ снято', nb: 'НБ', nbTitle: 'Отсутствует сегодня',
  classAndSubject: 'Класс и предмет', term: 'Четверть', gradeType: 'Вид оценки', comment: 'Комментарий (необязательно)',
  student: 'Ученик', gradesInTerm: 'Оценки за четверть', average: 'Средний', addGrade: 'Поставить',
  saved: 'Сохранено', deleteGrade: 'Удалить оценку', confirmDeleteGrade: 'Удалить эту оценку?', noSubjects: 'Нет назначенных предметов',
  noTerms: 'Администратор ещё не создал четверти для этого учебного года.',
  gtCurrent: 'Текущая', gtControl: 'Контрольная', gtHomework: 'Домашняя', gtExam: 'Экзамен', gtTerm: 'За четверть', gtYear: 'Годовая',
  // assignments
  newAssignment: 'Новое задание', title: 'Название', description: 'Описание', dueDate: 'Срок сдачи', publish: 'Опубликовать',
  published: 'Задание опубликовано', submitted: 'Сдано', due: 'Срок', noDue: 'Без срока', noAssignments: 'Вы ещё не создавали заданий',
  submissions: 'Работы учеников', noSubmissions: 'Пока никто не сдал работу', late: 'С опозданием', reviewed: 'Проверено', returned: 'На доработку', waiting: 'Ждёт проверки',
  teacherComment: 'Комментарий учителя', markReviewed: 'Принять', markReturned: 'Вернуть на доработку', deleteAssignment: 'Удалить задание', confirmDeleteAssignment: 'Удалить задание вместе с работами учеников?',
  noAnswer: 'Отмечено выполненным, без текста', gradeForWork: 'Оценка', pointsForWork: 'Баллы', none: 'Нет', gradeHint: 'Оценка попадёт в журнал', show: 'Показать', hide: 'Скрыть',
  // schedule
  scheduleHint: 'Ваши уроки на неделю по расписанию, составленному администрацией.', noLessons: 'Уроков нет', noSchedule: 'Расписание для вас ещё не составлено.', room: 'Каб.', lessonsToday: 'Уроки сегодня',
  days: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
  // regulations
  regulationsHint: 'Правила школы и требования администрации для ваших классов.', fromAdmin: 'От администрации', schoolRules: 'Общие правила школы',
  forAllClasses: 'Для всей школы', forClass: 'Для класса', sevCritical: 'Обязательно', sevWarning: 'Важно', sevInfo: 'К сведению', noRegulations: 'Администрация пока не опубликовала отдельных требований.',
  // settings
  account: 'Аккаунт', interfaceLanguage: 'Язык интерфейса', appearance: 'Оформление', light: 'Светлая', dark: 'Тёмная', emailMissing: 'Email не указан',
  loadFailed: 'Не удалось загрузить данные', network: 'Нет соединения с сервером. Проверьте интернет.',
}

type Dict = typeof ru

const kg: Dict = {
  teacher: 'Мугалим', cabinet: 'Мугалимдин кабинети',
  navMain: 'Башкы', navLearning: 'Окуу процесси', navSchool: 'Мектеп', navAccount: 'Аккаунт',
  home: 'Сереп', classes: 'Класстар', homeroomClass: 'Менин классым', lessons: 'Сабактар жана материалдар', journal: 'Баа журналы', assignments: 'Тапшырмалар', schedule: 'Сабак жадыбалы',
  regulations: 'Регламент', feed: 'Мектеп жаңылыктары', settings: 'Жөндөөлөр', logout: 'Чыгуу',
  refresh: 'Жаңылоо', retry: 'Кайталоо', loading: 'Жүктөлүүдө…', theme: 'Тема', language: 'Тил', menu: 'Меню', close: 'Жабуу',
  hello: 'Саламатсызбы', todayIs: 'Бүгүн',
  statStudents: 'Менин окуучуларым', statClasses: 'Класстар', statAssignments: 'Тапшырмалар', statGradesWeek: 'Жумадагы баалар', statToReview: 'Текшерүүдөгү иштер',
  quickActions: 'Тез аракеттер', actGrade: 'Баа коюу', actAssign: 'Тапшырма берүү', actReview: 'Иштерди текшерүү', actSchedule: 'Жадыбалды ачуу',
  myClassesShort: 'Менин класстарым', homeroom: 'Класс жетекчи', students: 'окуучу', recentAssignments: 'Акыркы тапшырмалар',
  noClassesYet: 'Сизге класс жана предмет бекитиле элек. Администратор муну админкада «Закрепление учителей» бөлүмүндө жасайт. Андан кийин бул жерде окуучулар чыгат.', announcements: 'Жарыялар', news: 'Жаңылыктар', events: 'Иш-чаралар',
  all: 'Баары', important: 'Маанилүү', readMore: 'Толук окуу', collapse: 'Жыйноо', nothingHere: 'Азырынча эч нерсе жок',
  pendingTitle: 'Профиль текшерилүүдө',
  pendingSection: '«{section}» бөлүмү жактырылгандан кийин ачылат.',
  pendingText: 'Мектептин администратору профилиңизди жактырышы керек. Жактырылгандан кийин бул жерде журнал, тапшырмалар жана класстарыңыз пайда болот — кайра кирүүнүн кереги жок.',
  checkStatus: 'Абалын текшерүү',
  classStudents: 'Окуучулар', classSubjects: 'Класстын предметтери', mySubjectsHere: 'Сиздин предметтер', code: 'Код', noStudents: 'Класста азырынча окуучу жок', searchStudent: 'Окуучуну издөө',
  journalHint: 'Класс менен чейректи тандап, окуучунун жанындагы баага басыңыз — ал дароо сакталат.',
  modeLesson: 'Сабак үчүн', modeTerm: 'Чейректик', modeYear: 'Жылдык', termHint: 'Чейрек үчүн бир жыйынтык баа. Өзгөртүү үчүн башка санды басыңыз.', yearHint: 'Жыл үчүн бир жыйынтык баа. Өзгөртүү үчүн башка санды басыңыз.', suggested: 'Орточо боюнча', absentToday: 'Бүгүн НБ', nbSaved: 'НБ белгиленди', nbRemoved: 'НБ алынды', nb: 'НБ', nbTitle: 'Бүгүн келген жок',
  classAndSubject: 'Класс жана предмет', term: 'Чейрек', gradeType: 'Баанын түрү', comment: 'Комментарий (милдеттүү эмес)',
  student: 'Окуучу', gradesInTerm: 'Чейректеги баалар', average: 'Орточо', addGrade: 'Коюу',
  saved: 'Сакталды', deleteGrade: 'Бааны өчүрүү', confirmDeleteGrade: 'Бул бааны өчүрөсүзбү?', noSubjects: 'Бекитилген предметтер жок',
  noTerms: 'Администратор бул окуу жылы үчүн чейректерди түзө элек.',
  gtCurrent: 'Учурдагы', gtControl: 'Текшерүү иши', gtHomework: 'Үй тапшырмасы', gtExam: 'Экзамен', gtTerm: 'Чейрек үчүн', gtYear: 'Жылдык',
  newAssignment: 'Жаңы тапшырма', title: 'Аталышы', description: 'Сүрөттөмө', dueDate: 'Тапшыруу мөөнөтү', publish: 'Жарыялоо',
  published: 'Тапшырма жарыяланды', submitted: 'Тапшырылды', due: 'Мөөнөт', noDue: 'Мөөнөтсүз', noAssignments: 'Сиз азырынча тапшырма түзө элексиз',
  submissions: 'Окуучулардын иштери', noSubmissions: 'Азырынча эч ким иш тапшыра элек', late: 'Кечигип', reviewed: 'Текшерилди', returned: 'Кайра иштетүүгө', waiting: 'Текшерүүнү күтүүдө',
  teacherComment: 'Мугалимдин комментарийи', markReviewed: 'Кабыл алуу', markReturned: 'Кайра иштетүүгө кайтаруу', deleteAssignment: 'Тапшырманы өчүрүү', confirmDeleteAssignment: 'Тапшырманы окуучулардын иштери менен кошо өчүрөсүзбү?',
  noAnswer: 'Аткарылды деп белгиленген, текстсиз', gradeForWork: 'Баа', pointsForWork: 'Балл', none: 'Жок', gradeHint: 'Баа журналга түшөт', show: 'Көрсөтүү', hide: 'Жашыруу',
  scheduleHint: 'Администрация түзгөн жадыбал боюнча жумалык сабактарыңыз.', noLessons: 'Сабак жок', noSchedule: 'Сиз үчүн жадыбал азырынча түзүлө элек.', room: 'Каб.', lessonsToday: 'Бүгүнкү сабактар',
  days: ['Дүйшөмбү', 'Шейшемби', 'Шаршемби', 'Бейшемби', 'Жума', 'Ишемби', 'Жекшемби'],
  regulationsHint: 'Мектептин эрежелери жана класстарыңыз үчүн администрациянын талаптары.', fromAdmin: 'Администрациядан', schoolRules: 'Мектептин жалпы эрежелери',
  forAllClasses: 'Бүт мектеп үчүн', forClass: 'Класс үчүн', sevCritical: 'Милдеттүү', sevWarning: 'Маанилүү', sevInfo: 'Маалымат үчүн', noRegulations: 'Администрация азырынча өзүнчө талаптарды жарыялай элек.',
  account: 'Аккаунт', interfaceLanguage: 'Интерфейс тили', appearance: 'Көрүнүш', light: 'Жарык', dark: 'Караңгы', emailMissing: 'Email көрсөтүлгөн эмес',
  loadFailed: 'Маалыматты жүктөө мүмкүн болгон жок', network: 'Сервер менен байланыш жок. Интернетти текшериңиз.',
}

const en: Dict = {
  teacher: 'Teacher', cabinet: 'Teacher cabinet',
  navMain: 'Main', navLearning: 'Teaching', navSchool: 'School', navAccount: 'Account',
  home: 'Overview', classes: 'Classes', homeroomClass: 'My class', lessons: 'Lessons & materials', journal: 'Grade book', assignments: 'Assignments', schedule: 'Timetable',
  regulations: 'Regulations', feed: 'School news', settings: 'Settings', logout: 'Sign out',
  refresh: 'Refresh', retry: 'Try again', loading: 'Loading…', theme: 'Theme', language: 'Language', menu: 'Menu', close: 'Close',
  hello: 'Hello', todayIs: 'Today',
  statStudents: 'My students', statClasses: 'Classes', statAssignments: 'Assignments', statGradesWeek: 'Grades this week', statToReview: 'Work to review',
  quickActions: 'Quick actions', actGrade: 'Give a grade', actAssign: 'Set an assignment', actReview: 'Review work', actSchedule: 'Open timetable',
  myClassesShort: 'My classes', homeroom: 'Homeroom teacher', students: 'students', recentAssignments: 'Recent assignments',
  noClassesYet: 'No class or subject is assigned to you yet. The administrator does this in the admin panel under “Закрепление учителей”. Your students will then appear here.', announcements: 'Announcements', news: 'News', events: 'Events',
  all: 'All', important: 'Important', readMore: 'Read more', collapse: 'Collapse', nothingHere: 'Nothing here yet',
  pendingTitle: 'Profile under review',
  pendingSection: 'The “{section}” section opens once you are approved.',
  pendingText: 'A school administrator needs to approve your profile. Once approved, your grade book, assignments and classes will appear here — no need to sign in again.',
  checkStatus: 'Check status',
  classStudents: 'Students', classSubjects: 'Class subjects', mySubjectsHere: 'Your subjects', code: 'Code', noStudents: 'No students in this class yet', searchStudent: 'Search student',
  journalHint: 'Pick a class and term, then tap a grade next to a student — it is saved immediately.',
  modeLesson: 'Lesson grades', modeTerm: 'Term grades', modeYear: 'Year grades', termHint: 'One final grade for the term. To change it, tap another number.', yearHint: 'One final grade for the year. To change it, tap another number.', suggested: 'By average', absentToday: 'Absent today', nbSaved: 'Marked absent', nbRemoved: 'Absence removed', nb: 'Abs', nbTitle: 'Absent today',
  classAndSubject: 'Class and subject', term: 'Term', gradeType: 'Grade type', comment: 'Comment (optional)',
  student: 'Student', gradesInTerm: 'Grades this term', average: 'Average', addGrade: 'Grade',
  saved: 'Saved', deleteGrade: 'Delete grade', confirmDeleteGrade: 'Delete this grade?', noSubjects: 'No subjects assigned',
  noTerms: 'The administration has not created terms for this academic year yet.',
  gtCurrent: 'Classwork', gtControl: 'Test', gtHomework: 'Homework', gtExam: 'Exam', gtTerm: 'Term grade', gtYear: 'Year grade',
  newAssignment: 'New assignment', title: 'Title', description: 'Description', dueDate: 'Due date', publish: 'Publish',
  published: 'Assignment published', submitted: 'Submitted', due: 'Due', noDue: 'No due date', noAssignments: 'You have not created any assignments yet',
  submissions: 'Student work', noSubmissions: 'Nobody has submitted yet', late: 'Late', reviewed: 'Reviewed', returned: 'Returned', waiting: 'Awaiting review',
  teacherComment: 'Teacher comment', markReviewed: 'Accept', markReturned: 'Return for rework', deleteAssignment: 'Delete assignment', confirmDeleteAssignment: 'Delete the assignment together with student work?',
  noAnswer: 'Marked as done, no text', gradeForWork: 'Grade', pointsForWork: 'Points', none: 'None', gradeHint: 'The grade goes to the grade book', show: 'Show', hide: 'Hide',
  scheduleHint: 'Your weekly lessons from the timetable set by the administration.', noLessons: 'No lessons', noSchedule: 'Your timetable has not been set yet.', room: 'Room', lessonsToday: 'Lessons today',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  regulationsHint: 'School rules and administration requirements for your classes.', fromAdmin: 'From the administration', schoolRules: 'General school rules',
  forAllClasses: 'Whole school', forClass: 'Class', sevCritical: 'Mandatory', sevWarning: 'Important', sevInfo: 'For information', noRegulations: 'The administration has not published specific requirements yet.',
  account: 'Account', interfaceLanguage: 'Interface language', appearance: 'Appearance', light: 'Light', dark: 'Dark', emailMissing: 'No email',
  loadFailed: 'Could not load data', network: 'No connection to the server. Check your internet.',
}

export const TEACHER_T: Record<Lang, Dict> = { ru, kg, en }
export type TeacherDict = Dict

export function formatDate(iso: string | null | undefined, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(LOCALE_TAG[lang], opts)
}
