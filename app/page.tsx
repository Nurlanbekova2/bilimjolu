import {
  BookOpen,
  Users,
  BarChart3,
  Bell,
  CreditCard,
  Calendar,
  ClipboardList,
  ShieldCheck,
  MessageSquare,
  GraduationCap,
  Building2,
  UserCheck,
  Layers,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Globe,
  Smartphone,
  Send,
  Star,
  TrendingUp,
  FileText,
  Lock,
  Menu,
  X,
} from "lucide-react";

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
            <GraduationCap className="w-4.5 h-4.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            Bilimjolu
          </span>
        </div>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-8">
          {[
            ["Возможности", "#features"],
            ["Для кого", "#roles"],
            ["Как работает", "#how"],
            ["Поступление", "#admission"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium"
            >
              {label}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <a
            href="#admission"
            className="hidden md:inline-flex text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            Войти
          </a>
          <a
            href="#admission"
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Подать заявку
            <ChevronRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="pt-32 pb-24 px-6 relative overflow-hidden">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-b from-indigo-50 via-violet-50/40 to-transparent rounded-full blur-3xl opacity-70" />
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-6 tracking-wide uppercase">
            <Layers className="w-3.5 h-3.5" />
            Цифровая школьная платформа
          </div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
            Управление школой{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              нового уровня
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto mb-10">
            Bilimjolu объединяет учеников, родителей, учителей и администрацию
            в единой экосистеме. Электронный журнал, расписание, финансы,
            уведомления — всё в одном месте.
          </p>

          {/* CTA row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <a
              href="#admission"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors shadow-lg shadow-indigo-200 text-base"
            >
              Подать заявку на поступление
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#features"
              className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium text-base transition-colors"
            >
              Узнать больше
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
            {[
              [ShieldCheck, "Безопасность данных"],
              [Globe, "3 языка интерфейса"],
              [Smartphone, "PWA-приложение"],
              [Send, "Telegram-бот"],
            ].map(([Icon, label]) => (
              <div key={label as string} className="flex items-center gap-1.5">
                <Icon className="w-4 h-4 text-indigo-400" strokeWidth={2} />
                <span>{label as string}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="mt-20 relative max-w-5xl mx-auto">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/60 overflow-hidden">
            {/* Fake browser bar */}
            <div className="h-10 bg-slate-50 border-b border-slate-100 flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-red-300" />
              <div className="w-3 h-3 rounded-full bg-amber-300" />
              <div className="w-3 h-3 rounded-full bg-green-300" />
              <div className="ml-4 flex-1 max-w-xs h-5 bg-slate-200 rounded-md" />
            </div>

            {/* Dashboard content mockup */}
            <div className="bg-slate-50 p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                ["Ученики", "487", TrendingUp, "text-indigo-600 bg-indigo-50"],
                ["Учителя", "34", Users, "text-violet-600 bg-violet-50"],
                ["Классы", "18", Building2, "text-sky-600 bg-sky-50"],
                ["Посещаемость", "96%", BarChart3, "text-emerald-600 bg-emerald-50"],
              ].map(([label, val, Icon, color]) => (
                <div
                  key={label as string}
                  className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm"
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${(color as string).split(" ")[1]}`}
                  >
                    <Icon
                      className={`w-4.5 h-4.5 ${(color as string).split(" ")[0]}`}
                      strokeWidth={2}
                    />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{val as string}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{label as string}</div>
                </div>
              ))}
            </div>

            <div className="bg-slate-50 px-6 pb-6 grid md:grid-cols-3 gap-4">
              {/* Schedule mock */}
              <div className="md:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm p-4">
                <div className="text-sm font-semibold text-slate-700 mb-3">
                  Расписание на сегодня
                </div>
                {[
                  ["08:00", "Математика", "5А", "Кабинет 201"],
                  ["09:00", "Физика", "9Б", "Кабинет 304"],
                  ["10:00", "История", "7В", "Кабинет 115"],
                ].map(([time, subj, cls, room]) => (
                  <div
                    key={time as string}
                    className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0"
                  >
                    <span className="text-xs text-slate-400 w-10 shrink-0">{time as string}</span>
                    <span className="text-sm font-medium text-slate-800 flex-1">{subj as string}</span>
                    <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{cls as string}</span>
                    <span className="text-xs text-slate-400 hidden sm:block">{room as string}</span>
                  </div>
                ))}
              </div>

              {/* Notifications mock */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
                <div className="text-sm font-semibold text-slate-700 mb-3">
                  Уведомления
                </div>
                {[
                  ["Новая оценка выставлена", "2 мин назад"],
                  ["Платёж подтверждён", "1 ч назад"],
                  ["Расписание изменено", "Вчера"],
                ].map(([msg, time]) => (
                  <div key={msg as string} className="flex gap-2 py-2 border-b border-slate-50 last:border-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <div>
                      <div className="text-xs text-slate-700">{msg as string}</div>
                      <div className="text-xs text-slate-400">{time as string}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating card */}
          <div className="absolute -bottom-5 -right-4 hidden lg:flex items-center gap-3 bg-white border border-slate-100 rounded-2xl shadow-xl px-5 py-3.5">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" strokeWidth={2} />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">Платёж принят</div>
              <div className="text-xs text-slate-400">3 500 сом · только что</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Stats ─────────────────────────────────────────────────────────────────────
function Stats() {
  const stats = [
    { value: "10+", label: "Модулей платформы" },
    { value: "9", label: "Ролей доступа" },
    { value: "3", label: "Языка интерфейса" },
    { value: "100%", label: "Цифровой процесс" },
  ];

  return (
    <section className="py-16 border-y border-slate-100 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-4xl font-bold text-slate-900 mb-1">{value}</div>
              <div className="text-sm text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  const features = [
    {
      icon: ClipboardList,
      title: "Электронный журнал",
      desc: "Оценки, посещаемость, комментарии. Полная история изменений с аудитом. Четвертные и годовые итоги.",
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      icon: Calendar,
      title: "Расписание",
      desc: "Недельное расписание по классам и учителям. Автообнаружение конфликтов, замены учителей, уведомления.",
      color: "text-violet-600 bg-violet-50",
    },
    {
      icon: CreditCard,
      title: "Финансы",
      desc: "Тарифы, начисления, онлайн-оплата, QR-код, скидки, задолженности. История каждой транзакции.",
      color: "text-sky-600 bg-sky-50",
    },
    {
      icon: Bell,
      title: "Уведомления",
      desc: "Push, Telegram-бот, email и внутренние уведомления. Мгновенное оповещение о оценках и оплатах.",
      color: "text-amber-600 bg-amber-50",
    },
    {
      icon: BookOpen,
      title: "Учебные материалы",
      desc: "PDF, презентации, видео, ссылки. Офлайн-кэширование в PWA. Домашние задания с проверкой.",
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      icon: BarChart3,
      title: "Аналитика",
      desc: "Директорская панель с графиками успеваемости, посещаемости и финансовой динамики. Экспорт в Excel и PDF.",
      color: "text-rose-600 bg-rose-50",
    },
    {
      icon: FileText,
      title: "Онлайн-поступление",
      desc: "Полностью цифровой процесс зачисления: заявка, статусы, собеседование, зачисление — без бумаг.",
      color: "text-teal-600 bg-teal-50",
    },
    {
      icon: Lock,
      title: "Безопасность (RBAC)",
      desc: "9 ролей, гибкие разрешения, журнал всех действий, 2FA, защита персональных данных.",
      color: "text-slate-600 bg-slate-100",
    },
    {
      icon: MessageSquare,
      title: "Коммуникации",
      desc: "Переписка родителей с учителями, групповые объявления, обращения в поддержку — всё в одном месте.",
      color: "text-purple-600 bg-purple-50",
    },
  ];

  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-widest mb-4">
            <Layers className="w-3.5 h-3.5" />
            Возможности
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Всё необходимое для современной школы
          </h2>
          <p className="text-slate-500 text-lg">
            Платформа покрывает все аспекты работы частной школы — от электронного
            журнала до финансовой отчётности.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="group bg-white border border-slate-100 rounded-2xl p-6 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-50/50 transition-all duration-300"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color.split(" ")[1]}`}
              >
                <Icon className={`w-5 h-5 ${color.split(" ")[0]}`} strokeWidth={2} />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Roles ────────────────────────────────────────────────────────────────────
function Roles() {
  const roles = [
    {
      icon: GraduationCap,
      title: "Ученик",
      color: "from-indigo-500 to-indigo-600",
      features: ["Электронный дневник", "Расписание уроков", "Домашние задания", "Учебные материалы", "Онлайн-тесты"],
    },
    {
      icon: Users,
      title: "Родитель",
      color: "from-violet-500 to-violet-600",
      features: ["Успеваемость ребёнка", "Посещаемость", "Онлайн-оплата", "Общение с учителем", "Несколько детей"],
    },
    {
      icon: BookOpen,
      title: "Учитель",
      color: "from-sky-500 to-sky-600",
      features: ["Электронный журнал", "Создание заданий", "Загрузка материалов", "Проверка работ", "Аналитика класса"],
    },
    {
      icon: Building2,
      title: "Администратор",
      color: "from-emerald-500 to-emerald-600",
      features: ["Управление учениками", "Классы и расписание", "Поступление", "Финансы", "Уведомления"],
    },
    {
      icon: BarChart3,
      title: "Директор",
      color: "from-amber-500 to-orange-500",
      features: ["Аналитика школы", "Финансовые отчёты", "Статистика классов", "Динамика успеваемости", "Экспорт данных"],
    },
    {
      icon: ShieldCheck,
      title: "Бухгалтер",
      color: "from-rose-500 to-rose-600",
      features: ["Начисления", "Оплаты", "Задолженности", "Скидки и льготы", "Финансовые отчёты"],
    },
  ];

  return (
    <section id="roles" className="py-24 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-widest mb-4">
            <UserCheck className="w-3.5 h-3.5" />
            Для кого
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Личный кабинет для каждой роли
          </h2>
          <p className="text-slate-500 text-lg">
            Каждый участник получает именно тот интерфейс, который нужен
            для его задач — ничего лишнего.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map(({ icon: Icon, title, color, features }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-slate-100 transition-all duration-300 group"
            >
              <div className={`bg-gradient-to-br ${color} p-6 flex items-center gap-4`}>
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" strokeWidth={1.75} />
                </div>
                <div className="text-xl font-bold text-white">{title}</div>
              </div>
              <ul className="p-5 space-y-2.5">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" strokeWidth={2} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How it works ──────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      num: "01",
      icon: FileText,
      title: "Подайте заявку",
      desc: "Родитель заполняет онлайн-форму на сайте. Загружает документы. Система регистрирует заявку и отправляет подтверждение.",
    },
    {
      num: "02",
      icon: UserCheck,
      title: "Рассмотрение",
      desc: "Приёмная комиссия обрабатывает заявку, назначает собеседование или экзамен. Статус отображается в реальном времени.",
    },
    {
      num: "03",
      icon: CheckCircle2,
      title: "Зачисление",
      desc: "После одобрения система автоматически создаёт профили ученика и родителя, зачисляет в класс.",
    },
    {
      num: "04",
      icon: Layers,
      title: "Работа в платформе",
      desc: "Все участники получают доступ к своим кабинетам: журнал, расписание, задания, оценки, финансы — всё онлайн.",
    },
  ];

  return (
    <section id="how" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-widest mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            Как работает
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            От заявки до обучения — полностью онлайн
          </h2>
          <p className="text-slate-500 text-lg">
            Весь процесс поступления и обучения автоматизирован.
            Никаких очередей и бумажных документов.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-8 relative">
          {/* connector line */}
          <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-indigo-100 via-violet-200 to-indigo-100" />

          {steps.map(({ num, icon: Icon, title, desc }) => (
            <div key={num} className="relative text-center flex flex-col items-center">
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 flex items-center justify-center">
                  <Icon className="w-8 h-8 text-indigo-600" strokeWidth={1.75} />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                  {num.slice(1)}
                </div>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ──────────────────────────────────────────────────────────────
function Testimonials() {
  const reviews = [
    {
      name: "Айгуль Бекова",
      role: "Мама ученика 7 класса",
      text: "Теперь я вижу оценки ребёнка в реальном времени и получаю уведомления сразу в Telegram. Не нужно звонить в школу — всё прозрачно.",
    },
    {
      name: "Нурлан Осмонов",
      role: "Учитель математики",
      text: "Выставить оценки, проверить работы, загрузить материал — всё с телефона за 5 минут. Больше времени остаётся на само преподавание.",
    },
    {
      name: "Элиза Сатывалдиева",
      role: "Директор школы",
      text: "Аналитика показывает реальную картину: успеваемость, посещаемость, финансы. Теперь принимаю решения на основе данных, а не ощущений.",
    },
  ];

  return (
    <section className="py-24 px-6 bg-gradient-to-b from-indigo-50/50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-widest mb-4">
            <Star className="w-3.5 h-3.5" />
            Отзывы
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Что говорят пользователи
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map(({ name, role, text }) => (
            <div
              key={name}
              className="bg-white rounded-2xl border border-slate-100 p-7 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-amber-400 fill-amber-400"
                    strokeWidth={0}
                  />
                ))}
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">{text}</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
                  {name[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{name}</div>
                  <div className="text-xs text-slate-400">{role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Admission CTA ─────────────────────────────────────────────────────────────
function AdmissionCTA() {
  return (
    <section id="admission" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 overflow-hidden px-8 py-16 md:px-16 text-center">
          {/* Decorative circles */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/5" />
          <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/5" />

          <div className="relative max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-xs font-semibold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
              <FileText className="w-3.5 h-3.5" />
              Онлайн-поступление
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-5">
              Запишите ребёнка прямо сейчас
            </h2>
            <p className="text-indigo-200 text-lg mb-10 leading-relaxed">
              Подайте заявку онлайн за 5 минут. Приёмная комиссия свяжется с вами
              в течение одного рабочего дня.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <a
                href="#"
                className="inline-flex items-center gap-2 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold px-8 py-3.5 rounded-xl transition-colors text-base shadow-lg"
              >
                Подать заявку
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white font-medium px-6 py-3.5 rounded-xl transition-colors text-base"
              >
                Связаться с нами
              </a>
            </div>

            {/* Admission status badges */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-indigo-200">
              {[
                "Новая",
                "На рассмотрении",
                "Собеседование",
                "Одобрена",
                "Зачислена",
              ].map((status, i) => (
                <div key={status} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="w-3 h-3 text-indigo-400" />}
                  <span className="bg-white/10 px-2.5 py-1 rounded-full">{status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" strokeWidth={2} />
              </div>
              <span className="text-lg font-semibold text-white">Bilimjolu</span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm">
              Цифровая платформа управления частной школой. Объединяем всех
              участников образовательного процесса в единой экосистеме.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[Globe, Send, Smartphone].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4 text-slate-400" strokeWidth={2} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="text-sm font-semibold text-white mb-4">Платформа</div>
            <ul className="space-y-3 text-sm">
              {["Возможности", "Роли", "Безопасность", "PWA-приложение", "Telegram-бот"].map((l) => (
                <li key={l}>
                  <a href="#" className="hover:text-white transition-colors">{l}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold text-white mb-4">Школа</div>
            <ul className="space-y-3 text-sm">
              {["О нас", "Поступление", "Программы", "Преподаватели", "Контакты"].map((l) => (
                <li key={l}>
                  <a href="#" className="hover:text-white transition-colors">{l}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>© 2026 Bilimjolu. Все права защищены.</div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              KY · RU · EN
            </span>
            <a href="#" className="hover:text-white transition-colors">Политика конфиденциальности</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Features />
        <Roles />
        <HowItWorks />
        <Testimonials />
        <AdmissionCTA />
      </main>
      <Footer />
    </>
  );
}
