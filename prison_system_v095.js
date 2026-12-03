window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v0.9.5 (ЧАСТЬ 2/2): СПЕЦТЮРЬМА АССОЦИАЦИИ «ТАРТАР-СЕУЛ»
// - При аресте Ассоциацией конфискуются ВСЕ Воны (s.won = 0) и игрок садится на 10 ДНЕЙ!
// - ВСЕ обычные вкладки (Сеул, Дела, Врата, Путь, Навыки, Рынок, Мир) ПОЛНОСТЬЮ ЗАБЛОКИРОВАНЫ —
//   остаётся только единственная вкладка «⛓️ Тюрьма (X дн.)»!
// - 100 ТЮРЕМНЫХ МЕХАНИК (10 категорий × 10 механик):
//   • 10 Тюремных Работ (срезают срок УДО, дают Сигареты/Жетоны и качают статы)
//   • 10 Тренировок и Действий в Камере/Дворе
//   • 4 Интерактивные Мини-Игры для ДОСРОЧНОГО ВЫХОДА (Кости, Взлом Замка, Суд/Апелляция, Подпольная Яма)
//   • 10 Действий с Охраной и Начальником (взятка, УДО, кража ключей, пропуск)
//   • 10 Именных Заключённых-Охотников (дуэль, торговля, вербовка в банду на воле!)
//   • 10 Предметов Тюремного Схрона (отмычка, заточка, глушилка браслета, поддельный ордер и др.)
//   • 4 Пути Досрочного Освобождения (УДО, Подкуп, Побег в 4 шага, Бунт Зоны!)
//   • 30 Живых Ежедневных Тюремных Событий (шмон, посылка с воли, карцер, адвокат, драка и др.)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.5";
}

// 1. 100 ПРОНУМЕРОВАННЫХ ТЮРЕМНЫХ МЕХАНИК (КАТАЛОГ + ИГРОВЫЕ ДАННЫЕ)
(function() {
  window.SL.data.prisonJobs = [
    { id: "pj_01", mId: 1,  ico: "⛏️", name: "Каменоломня Мана-Руды",    costFat: 18, cigs: 18, behavior: 14, rep: 4,  stat: "str", desc: "Тяжёлый труд с киркой (+1 STR шанс 35%, +14 УДО, +18 🚬)" },
    { id: "pj_02", mId: 2,  ico: "🍲", name: "Смена на Тюремной Кухне",  costFat: 12, cigs: 14, behavior: 16, rep: 3,  healFood: 40, desc: "Раздача еды (+40% сытости, +16 УДО, +14 🚬)" },
    { id: "pj_03", mId: 3,  ico: "🧺", name: "Прачечная Блока «А»",      costFat: 12, cigs: 22, behavior: 12, rep: 2,  desc: "Отстирывать форму надзирателей (+22 🚬, шанс найти ключ)" },
    { id: "pj_04", mId: 4,  ico: "💎", name: "Сортировка Осколков Маны", costFat: 14, cigs: 20, behavior: 18, rep: 1,  stat: "per", desc: "Точная калибровка кристаллов (+18 УДО, +1 PER шанс 35%)" },
    { id: "pj_05", mId: 5,  ico: "🏥", name: "Санитар в Медблоке",       costFat: 10, cigs: 12, behavior: 22, rep: 2,  healHp: 0.45, karma: 2, desc: "Помощь раненым (+45% HP, +22 УДО, +2 Кармы!)" },
    { id: "pj_06", mId: 6,  ico: "📚", name: "Архив Тюремной Библиотеки",costFat: 10, cigs: 12, behavior: 20, rep: 0,  stat: "int", desc: "Изучение законов для апелляции (+20 УДО, +1 INT шанс 35%)" },
    { id: "pj_07", mId: 7,  ico: "🔧", name: "Цех Рунных Кандалов",      costFat: 16, cigs: 24, behavior: 10, rep: 6,  escapePart: true, desc: "Работа с металлом (+24 🚬, шанс вынести деталь для Побега!)" },
    { id: "pj_08", mId: 8,  ico: "🧹", name: "Уборка Внешнего Двора",    costFat: 14, cigs: 15, behavior: 16, rep: 3,  stat: "agi", desc: "Разведка постов охраны (+16 УДО, +1 AGI шанс 35%)" },
    { id: "pj_09", mId: 9,  ico: "📦", name: "Разгрузка Фур Ассоциации", costFat: 18, cigs: 28, behavior: 8,  rep: 8,  stat: "vit", desc: "Шанс перехватить контрабанду (+28 🚬, +8 Авторитета)" },
    { id: "pj_10", mId: 10, ico: "⚖️", name: "Помощник в Канцелярии",    costFat: 12, cigs: 16, behavior: 26, rep: -3, desc: "Лучший путь к УДО (+26 УДО! Минус 3 Авторитета у зэков)" }
  ];

  window.SL.data.prisonShopItems = [
    { id: "pi_lockpick", mId: 51, ico: "🗝️", name: "Самодельная Отмычка",    cost: 45,  desc: "Нужна для мини-игры Взлома Замка и Побега (+25% к ширине зоны!)" },
    { id: "pi_shiv",     mId: 52, ico: "🗡️", name: "Рунная Заточка",         cost: 55,  desc: "+25% урона в Подпольной Яме и при Побеге/Бунте!" },
    { id: "pi_jammer",   mId: 53, ico: "📡", name: "Глушилка Браслета Маны", cost: 85,  desc: "Снимает блок маны на время Побега (обязательна для шага 3)!" },
    { id: "pi_uniform",  mId: 54, ico: "👮", name: "Форма Надзирателя",      cost: 75,  desc: "Снижает силу охраны при Побеге и открывает скрытые ходы." },
    { id: "pi_lawbook",  mId: 55, ico: "📕", name: "Том Кодекса Охотников",  cost: 40,  desc: "Даёт подсказку и +15 УДО при Судебной Апелляции!" },
    { id: "pi_ventmap",  mId: 56, ico: "🗺️", name: "Схема Вентиляции Блока", cost: 65,  desc: "Открывает этап разведки для Побега (+1 шаг побега сразу)!" },
    { id: "pi_mana_bar", mId: 57, ico: "🍫", name: "Контрабандный Стим-Пай", cost: 25,  desc: "Мгновенно: +100% HP/MP, +100% сытости и -35 усталости!" },
    { id: "pi_dossier",  mId: 58, ico: "📁", name: "Компромат на Инспектора",cost: 95,  desc: "Срезает сразу -2 дня срока через шантаж Начальника!" },
    { id: "pi_pass",     mId: 59, ico: "🎫", name: "Фальшивый Ордер на Выход",cost: 160, desc: "Мгновенное тихое освобождение из тюрьмы в тот же день!" },
    { id: "pi_gold_cig", mId: 60, ico: "🪙", name: "Обмен 50 🪙 Золота → 60 🚬", costGold: 50, desc: "Тайный обмен Золота Системы на 60 тюремных сигарет!" }
  ];

  window.SL.data.prisonInmates = [
    { id: "inm_01", mId: 41, name: "Ким «Лом» Док Су",     rank: "C", role: "Капо Столовой",     hp: 950,   atk: 78,  repNeed: 0,  desc: "Держит кухню и продаёт сигареты." },
    { id: "inm_02", mId: 42, name: "Пак «Крыса» Чхоль",    rank: "C", role: "Скупщик Отмычек",   hp: 880,   atk: 74,  repNeed: 10, desc: "Знает все дыры в решётках." },
    { id: "inm_03", mId: 43, name: "Чхве «Кувалда» Гун",   rank: "B", role: "Чемпион Ямы",       hp: 2100,  atk: 145, repNeed: 20, desc: "Любит честные кулачные бои." },
    { id: "inm_04", mId: 44, name: "Ли «Тень» Мин Хо",     rank: "B", role: "Взломщик Врат",     hp: 1900,  atk: 155, repNeed: 25, desc: "Профессионал скрытных побегов." },
    { id: "inm_05", mId: 45, name: "Хан «Бухгалтер» Сок",  rank: "B", role: "Тюремный Адвокат",  hp: 1600,  atk: 120, repNeed: 15, desc: "Знает лазейки в уставе Ассоциации." },
    { id: "inm_06", mId: 46, name: "Кан «Мясник» Тхэ Во",  rank: "A", role: "Пахан Блока «Б»",   hp: 4900,  atk: 265, repNeed: 45, desc: "Бывший главарь банды Инчхона." },
    { id: "inm_07", mId: 47, name: "Со «Алхимик» Джин",    rank: "A", role: "Варщик Сывороток",  hp: 4200,  atk: 250, repNeed: 35, desc: "Варит стимуляторы прямо в камере." },
    { id: "inm_08", mId: 48, name: "Чон «Молот» Бён Хо",   rank: "A", role: "Боец Особого Блока",hp: 5400,  atk: 280, repNeed: 55, desc: "Сидит за разгром офиса гильдии." },
    { id: "inm_09", mId: 49, name: "Виктор «Волк» Кравц",  rank: "S", role: "Международный Зэк", hp: 11500, atk: 520, repNeed: 70, desc: "Пойман Бюро Охотников — легенда Ямы." },
    { id: "inm_10", mId: 50, name: "Безымянный Узник S+",  rank: "S", role: "Смотрящий Тартара", hp: 16000, atk: 640, repNeed: 85, desc: "За его победу уважает вся тюрьма!" }
  ];

  // Вопросы для мини-игры «⚖️ Судебная Апелляция» (срезает 2–3 дня срока!)
  window.SL.data.prisonLawQuiz = [
    { q: "По какой статье Ассоциация не имеет юрисдикции при самообороне?", opts: ["Внутри закрытых Врат без свидетелей", "На площади Каннама", "В штабе гильдии"], ok: 0 },
    { q: "Сколько чистых дней без нарушений требуется для спада Розыска на -1 ур.?", opts: ["1 день", "3 дня подряд", "14 дней"], ok: 1 },
    { q: "Кто имеет право подписать условно-досрочное освобождение (УДО) в Тартаре?", opts: ["Дежурный патрульный C-ранга", "Комиссия Надзора / Начальник тюрьмы", "Владелец кафе"], ok: 1 },
    { q: "Какой ранг Врат требует обязательной лицензии Ассоциации по закону Сеула?", opts: ["Только E-ранг", "Все Врата выше E в подконтрольных зонах", "Лицензии отменены"], ok: 1 },
    { q: "Что считается смягчающим обстоятельством на апелляции Охотника?", opts: ["Примерный труд в медблоке и библиотеке", "Попытка бунта", "Контрабанда заточек"], ok: 0 },
    { q: "Какая характеристика отвечает за обнаружение скрытых кладов и ловушек?", opts: ["Сила (STR)", "Живучесть (VIT)", "Восприятие (PER)"], ok: 2 }
  ];

  // 30 Живых Тюремных Событий (механики 71–100)
  window.SL.data.prisonEvents = [
    { mId: 71, ico: "🔦", title: "Внезапный шмон камеры!", text: "Надзиратели перетряхивают матрасы в поисках контрабанды.", ch: [{ lbl: "🤝 Отдать 15 🚬 чтобы не смотрели", fn: "bribe_15" }, { lbl: "😐 Пройти обыск честно (+8 УДО)", fn: "beh_8" }] },
    { mId: 72, ico: "🍽️", title: "Драка в тюремной столовой!", text: "Два зэка не поделили порцию и задели твой поднос.", ch: [{ lbl: "🥊 Поставить на место (+12 Авторитета, -6 УДО)", fn: "rep_12" }, { lbl: "🛡️ Разнять мирно (+12 УДО, +3 Кармы)", fn: "beh_12" }] },
    { mId: 73, ico: "📦", title: "Тайная посылка с воли!", text: "Кто-то из твоих знакомых передал пакет через подкупленного охранника.", ch: [{ lbl: "🚬 Забрать (+30 🚬 и +40% сытости!)", fn: "parcel" }] },
    { mId: 74, ico: "⚖️", title: "Визит бесплатного адвоката", text: "Юрист предлагает подать срочное ходатайство о сокращении срока.", ch: [{ lbl: "📜 Подписать бумаги (-1 день срока, +10 УДО!)", fn: "cut_1" }] },
    { mId: 75, ico: "🐀", title: "Крыса стучит охране", text: "Сокамерник пытается сдать твой схрон ради скидки срока.", ch: [{ lbl: "😠 Припугнуть жёстко (+10 Авторитета)", fn: "rep_10" }, { lbl: "🚬 Заткнуть сигаретами (-12 🚬, +6 УДО)", fn: "bribe_12" }] },
    { mId: 76, ico: "⚡", title: "Сбой генератора подавления маны!", text: "На 10 минут кандалы перестали глушить ману во всём блоке!", ch: [{ lbl: "🧘 Тренировать поток (+1 INT навсегда!)", fn: "stat_int" }, { lbl: "🕳️ Продвинуть план побега (+1 шаг!)", fn: "esc_1" }] },
    { mId: 77, ico: "🏥", title: "Обвал в каменоломне", text: "Осколок мана-породы завалил молодого заключённого.", ch: [{ lbl: "❤️ Вытащить из-под завала (-1 дн. срока, +15 УДО, +5 Кармы!)", fn: "hero_save" }, { lbl: "🚶 Пройти мимо (+5 Авторитета)", fn: "rep_5" }] },
    { mId: 78, ico: "🎲", title: "Подпольный турнир по костям", text: "В прачечной собрали банк сигарет на скорую руку.", ch: [{ lbl: "🎲 Поставить 15 🚬 (60% шанс +45 🚬!)", fn: "dice_quick" }, { lbl: "✋ Отказаться", fn: "skip" }] },
    { mId: 79, ico: "👮", title: "Продажный надзиратель на ночном посту", text: "Охранник шепчет: «Дай 40 🚬 — спишу тебе целый день в журнале!»", ch: [{ lbl: "💸 Отдать 40 🚬 → -1 день срока!", fn: "buy_day" }, { lbl: "✋ Отказаться", fn: "skip" }] },
    { mId: 80, ico: "🏋️", title: "Заруба на турниках во дворе", text: "Тюремные качки спорят, кто сделает больше подтягиваний в кандалах.", ch: [{ lbl: "💪 Принять вызов (+1 STR навсегда, +8 Авторитета!)", fn: "stat_str" }] },
    { mId: 81, ico: "📖", title: "Забытая тетрадь S-охотника", text: "В библиотеке ты нашёл записи о дыхании и увороте.", ch: [{ lbl: "💨 Изучить (+1 AGI навсегда, +6 УДО!)", fn: "stat_agi" }] },
    { mId: 82, ico: "🕵️", title: "Свидание с представителем Синдиката", text: "Через стекло тебе передают шифр — на воле ждут твоего возвращения.", ch: [{ lbl: "☠️ Принять поддержку (+25 🚬, +10 Авторитета)", fn: "synd_gift" }] },
    { mId: 83, ico: "🕯️", title: "Ночь в карцере по ошибке", text: "Охрана перепутала номера камер и продержала тебя в темноте.", ch: [{ lbl: "🧘 Закалить дух (+1 VIT навсегда, +10 УДО компенсации!)", fn: "stat_vit" }] },
    { mId: 84, ico: "🔑", title: "Выпавшая связка ключей", text: "У стажёра охраны из кармана выпал дубликат технического ключа!", ch: [{ lbl: "🕳️ Спрятать для побега (+1 шаг побега + 1 Отмычка!)", fn: "key_steal" }, { lbl: "🛡️ Вернуть охране (-1 день срока + 20 УДО!)", fn: "key_return" }] },
    { mId: 85, ico: "💉", title: "Проба новой сыворотки в медблоке", text: "Врач ищет добровольца для теста восстанавливающего тоника.", ch: [{ lbl: "🧪 Выпить (+100% HP/MP и +1 PER!)", fn: "stat_per" }] },
    { mId: 86, ico: "📢", title: "Указ об амнистии ко Дню Пробуждения!", text: "В честь памятной даты комиссия пересматривает дела с хорошим поведением.", ch: [{ lbl: "📜 Подать прошение (-1 день срока!)", fn: "cut_1" }] },
    { mId: 87, ico: "🥊", title: "Вызов от чемпиона блока", text: "Тебя вызывают на короткий спарринг без обид на уважение.", ch: [{ lbl: "👊 Принять спарринг (+14 Авторитета, +20 🚬)", fn: "rep_cig" }] },
    { mId: 88, ico: "🧹", title: "Субботник в кабинете Начальника", text: "На столе лежит папка с твоим личным делом.", ch: [{ lbl: "🕵️ Подправить дату выхода (-1 день срока, риск карцера 20%)", fn: "forge_date" }, { lbl: "🧹 Просто прибрать (+15 УДО)", fn: "beh_15" }] },
    { mId: 89, ico: "🍲", title: "Двойная пайка от повара", text: "Повар уважает тебя и подложил горячее мясо и фрукты.", ch: [{ lbl: "😋 Съесть (+100% сытости, -25 усталости!)", fn: "feast" }] },
    { mId: 90, ico: "🪙", title: "Находка в канализации двора", text: "Среди решёток блеснул забытый жетон Системы!", ch: [{ lbl: "🪙 Подобрать (+60 🪙 Золота Системы!)", fn: "find_gold" }] }
  ];

  // Полный список названий 100 тюремных механик для журнала прогресса
  var list100 = [];
  window.SL.data.prisonJobs.forEach(function(j) { list100.push({ id: j.mId, cat: "Работы (1–10)", name: j.name }); });
  var mg10 = ["Тюремные Кости (ставка)", "Кости на списание дня", "Взлом 1-го пина", "Взлом 2-го пина", "Идеальный взлом замка", "Суд: 1-я апелляция", "Суд: Выиграть дело (-2д)", "Подпольная Яма: 1-й бой", "Яма: Победа заточкой", "Яма: Стать Чемпионом"];
  mg10.forEach(function(n, i) { list100.push({ id: 11 + i, cat: "Мини-игры (11–20)", name: n }); });
  var tr10 = ["Отжимания в кандалах", "Бой с тенью во дворе", "Медитация на ману", "Закалка духа в камере", "Тренировка взгляда", "Сон на нарах (-усталость)", "Пайка в столовой", "Чтение кодекса", "Психологический прессинг", "Режим идеального зэка"];
  tr10.forEach(function(n, i) { list100.push({ id: 21 + i, cat: "Камера и Тренировки (21–30)", name: n }); });
  var gd10 = ["Взятка дежурному", "Списание дня за 🚬", "Подкуп Начальника (🪙)", "Шантаж компроматом", "Подача на УДО", "Ускоренное УДО (100%)", "Кража ключа", "Отключение глушилки", "Переодевание в форму", "Фальшивый ордер"];
  gd10.forEach(function(n, i) { list100.push({ id: 31 + i, cat: "Охрана и УДО (31–40)", name: n }); });
  window.SL.data.prisonInmates.forEach(function(m) { list100.push({ id: m.mId, cat: "10 Заключённых (41–50)", name: m.name }); });
  window.SL.data.prisonShopItems.forEach(function(it) { list100.push({ id: it.mId, cat: "Тайный Схрон (51–60)", name: it.name }); });
  var es10 = ["Побег Шаг 1: Отмычка", "Побег Шаг 2: Разведка", "Побег Шаг 3: Глушилка", "Побег Шаг 4: Прорыв!", "Бунт: Набрать Авторитет", "Бунт: Поднять Блок", "Бунт: Штурм Ворот", "Досрочное УДО", "Освобождение по Суду", "Полный срок (10/10 дн.)"];
  es10.forEach(function(n, i) { list100.push({ id: 61 + i, cat: "Побег и Выход (61–70)", name: n }); });
  window.SL.data.prisonEvents.forEach(function(ev) { list100.push({ id: ev.mId, cat: "События Зоны (71–90)", name: ev.title }); });
  var extra10 = ["Конфискация всех Вон", "Блокировка всех вкладок", "Тюремная форма", "Кандалы подавления маны", "Авторитет Зоны 50+", "Авторитет Зоны 80+", "Накопить 100 🚬", "Вербовка зэка в банду", "Выход раньше 5 дней", "Выжить без карцера"];
  extra10.forEach(function(n, i) { list100.push({ id: 91 + i, cat: "Достижения Зоны (91–100)", name: n }); });

  window.SL.data.prison100List = list100;
})();

// ==========================================
// 2. ЯДРО ТЮРЬМЫ АССОЦИАЦИИ (SL.core.prison)
// ==========================================
SL.core.prison = {
  _subTab: "cell", // "cell" | "work" | "games" | "escape" | "log100"
  _lockTimer: null,
  _lockState: null,
  _quizState: null,

  ensureFields: function(s) {
    if (!s) return;
    if (!s.prisonState || typeof s.prisonState !== "object") {
      s.prisonState = {
        inPrison: false,
        daysLeft: 0,
        totalDaysServed: 0,
        confiscatedWon: 0,
        cigarettes: 0,     // Тюремная валюта 🚬
        behavior: 0,       // Очки Примерного Поведения (0..100 -> УДО!)
        respect: 0,        // Авторитет среди зэков (0..100 -> Бунт / Яма!)
        escapeStep: 0,     // 0..4 (План побега)
        actionsToday: 0,   // Лимит 3 действия в тюрьме за день
        bag: {},           // { itemId: count }
        beatenInmates: {}, // { inmId: true }
        pendingEvent: null,
        unlocked100: {},   // { 1..100: true }
        timesJailed: 0
      };
    }
    var p = s.prisonState;
    if (!p.bag) p.bag = {};
    if (!p.beatenInmates) p.beatenInmates = {};
    if (!p.unlocked100) p.unlocked100 = {};
  },

  markMech: function(s, id) {
    if (!s || !s.prisonState) return;
    s.prisonState.unlocked100[id] = true;
  },

  isInPrison: function(s) {
    if (!s) s = SL.core.state.run;
    return !!(s && s.prisonState && s.prisonState.inPrison);
  },

  stopLockTimer: function() {
    if (this._lockTimer) { clearInterval(this._lockTimer); this._lockTimer = null; }
  },

  // === ПОСАДКА В ТЮРЬМУ НА 10 ДНЕЙ + КОНФИСКАЦИЯ ВСЕХ ВОН! ===
  imprisonPlayer: function(s, reason) {
    if (!s) return;
    this.ensureFields(s);
    var p = s.prisonState;
    var lostWon = Math.max(0, s.won || 0);
    s.won = 0; // Ассоциация конфискует ВСЕ деньги (Воны)!

    p.inPrison = true;
    p.daysLeft = 10;
    p.confiscatedWon = lostWon;
    p.cigarettes = Math.max(p.cigarettes || 0, 20); // Стартовая пачка сигарет
    p.behavior = 10;
    p.respect = Math.min(100, (p.respect || 0) + (s.gangState ? Math.floor((s.gangState.fear || 0) * 0.35) : 10));
    p.escapeStep = 0;
    p.actionsToday = 0;
    p.pendingEvent = null;
    p.timesJailed = (p.timesJailed || 0) + 1;
    this.markMech(s, 91); this.markMech(s, 92); this.markMech(s, 93); this.markMech(s, 94);

    // Сбрасываем активный бой/врата/события Ассоциации
    s.combat = null;
    s.currentGate = null;
    if (s.assocState) {
      s.assocState.activeEvent = null;
      s.assocState.unpaidFine = 0;
      s.assocState.wantedLevel = 0;
      s.assocState.arrestsCount = (s.assocState.arrestsCount || 0) + 1;
    }

    SL.core.state.screen = "main";
    SL.core.state.tab = "prison";
    this._subTab = "cell";

    SL.core.state.addLog("bad", "⛓️ АРЕСТ И ТЮРЬМА АССОЦИАЦИИ («Тартар-Сеул»): " + (reason || "задержание") + "! Конфискованы ВСЕ Воны (-₩" + lostWon.toLocaleString("ru-RU") + "), срок: 10 ДНЕЙ! Все вкладки заблокированы — работай или играй в мини-игры, чтобы выйти раньше!");
    s.news.unshift({ day: s.day, tag: "АРЕСТ", kind: "personal", headline: "ЗА РЕШЁТКОЙ: Ассоциация Охотников арестовала " + s.name + " с конфискацией ₩" + lostWon.toLocaleString("ru-RU") + " на 10 дней!" });
    if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ОСВОБОЖДЕНИЕ ИЗ ТЮРЬМЫ ===
  releasePlayer: function(s, method, newWantedLvl, bonusWon) {
    if (!s) s = SL.core.state.run;
    if (!s || !s.prisonState) return;
    this.stopLockTimer();
    var p = s.prisonState;
    p.inPrison = false;
    p.daysLeft = 0;
    p.pendingEvent = null;
    p.actionsToday = 0;

    if (bonusWon > 0) s.won += bonusWon;
    if (s.assocState) {
      s.assocState.wantedLevel = newWantedLvl || 0;
      s.assocState.lastCrimeDay = s.day;
      s.assocState.activeEvent = null;
      s.assocState.unpaidFine = 0;
    }

    s.hp = s.maxHp; s.mp = s.maxMp; s.fatigue = 10;
    SL.core.state.screen = "main";
    SL.core.state.tab = "city";
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.core.state.addLog("good", "🕊️ СВОБОДА! Ты вышел из Спецтюрьмы Ассоциации («" + method + "»)! Все вкладки Сеула снова разблокированы!");
    SL.ui.toast("🕊️ ТЫ НА СВОБОДЕ (" + method + ")!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ПРОЖИТЬ ДЕНЬ В ТЮРЬМЕ (Кнопка «🌙 Отбой / Следующий день») ===
  sleepPrisonDay: function() {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    p.daysLeft = Math.max(0, p.daysLeft - 1);
    p.totalDaysServed = (p.totalDaysServed || 0) + 1;
    p.actionsToday = 0;
    s.fatigue = Math.max(0, (s.fatigue || 0) - 45);
    s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.4));
    s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.5));
    s.hunger = Math.max(30, (s.hunger || 80) - 15);
    this.markMech(s, 26);

    // Продвигаем игровой день ровно на +1 (без двойного инкремента!)
    var dayBefore = s.day || 1;
    if (SL.core.time && SL.core.time.onNewDay) {
      s.day = dayBefore + 1;
      SL.core.time.onNewDay();
      if (s.day > dayBefore + 1) s.day = dayBefore + 1;
    } else {
      s.day = dayBefore + 1;
    }

    if (p.daysLeft <= 0) {
      this.markMech(s, 70);
      this.releasePlayer(s, "Срок отбыт полностью", 0, 50000);
      return;
    }

    // Ролл случайного тюремного события!
    if (Math.random() < 0.78 && SL.data.prisonEvents.length) {
      var ev = SL.data.prisonEvents[Math.floor(Math.random() * SL.data.prisonEvents.length)];
      p.pendingEvent = ev.mId;
    } else {
      p.pendingEvent = null;
    }

    if (p.respect >= 50) this.markMech(s, 95);
    if (p.respect >= 80) this.markMech(s, 96);
    if (p.cigarettes >= 100) this.markMech(s, 97);

    SL.core.state.saveRun();
    SL.ui.render();
  },

  reduceDays: function(s, n, reason) {
    var p = s.prisonState;
    p.daysLeft = Math.max(0, p.daysLeft - n);
    SL.core.state.addLog("good", "⏳ Срок сокращён на -" + n + " дн. (" + reason + ")! Осталось: " + p.daysLeft + " дн.");
    if (p.daysLeft <= 0) {
      this.markMech(s, 99);
      this.releasePlayer(s, reason, 0, 35000);
      return true;
    }
    return false;
  },

  // === РАБОТЫ И ДЕЙСТВИЯ В КАМЕРЕ (3 ДЕЙСТВИЯ В ДЕНЬ!) ===
  doPrisonWork: function(jobId) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия за день — нажми «🌙 Отбой (След. день)»!", "warn"); return; }
    var j = SL.data.prisonJobs.find(function(x) { return x.id === jobId; });
    if (!j) return;

    p.actionsToday += 1;
    p.cigarettes += j.cigs;
    p.behavior = Math.min(100, (p.behavior || 0) + j.behavior);
    p.respect = Math.max(0, Math.min(100, (p.respect || 0) + (j.rep || 0)));
    s.fatigue = Math.min(100, (s.fatigue || 0) + j.costFat);
    this.markMech(s, j.mId);

    var extras = [];
    if (j.healFood) { s.hunger = Math.min(100, (s.hunger || 0) + j.healFood); extras.push("+" + j.healFood + "% сытости"); }
    if (j.healHp) { s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * j.healHp)); extras.push("исцеление"); }
    if (j.karma) { SL.core.state.addKarma(j.karma); extras.push("+" + j.karma + " Кармы"); }
    if (j.stat && Math.random() < 0.35) { s.stats[j.stat] += 1; SL.core.state.recalcDerived(false); extras.push("+1 " + j.stat.toUpperCase() + " навсегда!"); }
    if (j.escapePart && Math.random() < 0.45) { p.bag.pi_lockpick = (p.bag.pi_lockpick || 0) + 1; this.markMech(s, 51); extras.push("+1 🗝️ Отмычка!"); }

    // Бонус за 100 очков Примерного Поведения -> УДО прямо сейчас или -1 день!
    if (p.behavior >= 50 && Math.random() < 0.30) {
      if (this.reduceDays(s, 1, "ударный труд в тюрьме")) return;
      extras.push("⏳ -1 ДЕНЬ СРОКА!");
    }

    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast(j.ico + " +" + j.cigs + " 🚬, +" + j.behavior + " УДО" + (extras.length ? (" • " + extras.join(", ")) : ""), "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  doCellAction: function(actId) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия за день — нажми «🌙 Отбой»!", "warn"); return; }

    p.actionsToday += 1;
    if (actId === "pushups") {
      s.stats.str += 1; s.fatigue = Math.min(100, s.fatigue + 18); p.respect = Math.min(100, p.respect + 6);
      this.markMech(s, 21); SL.ui.toast("💪 Отжимания в кандалах: +1 STR навсегда, +6 Авторитета!", "gold");
    } else if (actId === "shadowbox") {
      s.stats.agi += 1; s.fatigue = Math.min(100, s.fatigue + 16); p.respect = Math.min(100, p.respect + 5);
      this.markMech(s, 22); SL.ui.toast("💨 Бой с тенью во дворе: +1 AGI навсегда!", "gold");
    } else if (actId === "meditate") {
      s.stats.int += 1; s.mp = s.maxMp; p.behavior = Math.min(100, p.behavior + 10);
      this.markMech(s, 23); SL.ui.toast("🧘 Медитация: +1 INT навсегда, +10 УДО!", "gold");
    } else if (actId === "canteen") {
      s.hunger = 100; s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.35));
      this.markMech(s, 27); SL.ui.toast("🍲 Тюремная пайка: 100% сытости и +35% HP!", "gold");
    }
    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
    SL.ui.render();
  },

  buyPrisonItem: function(itemId) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    var it = SL.data.prisonShopItems.find(function(x) { return x.id === itemId; });
    if (!it) return;

    if (it.costGold) {
      if (s.gold < it.costGold) { SL.ui.toast("Нужно " + it.costGold + " 🪙 Золота Системы!", "danger"); return; }
      s.gold -= it.costGold;
      p.cigarettes += 60;
      this.markMech(s, it.mId);
      SL.ui.toast("🚬 Получено +60 сигарет за 50 🪙!", "gold");
    } else {
      if (p.cigarettes < it.cost) { SL.ui.toast("Нужно " + it.cost + " 🚬 сигарет!", "danger"); return; }
      p.cigarettes -= it.cost;
      this.markMech(s, it.mId);
      if (it.id === "pi_mana_bar") {
        s.hp = s.maxHp; s.mp = s.maxMp; s.hunger = 100; s.fatigue = Math.max(0, s.fatigue - 35);
        SL.ui.toast("🍫 Полное восстановление сил!", "gold");
      } else if (it.id === "pi_dossier") {
        this.markMech(s, 34);
        if (this.reduceDays(s, 2, "шантаж Начальника компроматом")) return;
        SL.ui.toast("📁 Компромат сработал: -2 дня срока!", "gold");
      } else if (it.id === "pi_pass") {
        this.markMech(s, 40);
        this.releasePlayer(s, "Фальшивый ордер на выход", 1, 0);
        return;
      } else {
        p.bag[it.id] = (p.bag[it.id] || 0) + 1;
        if (it.id === "pi_ventmap" && p.escapeStep < 2) { p.escapeStep = 2; this.markMech(s, 62); }
        if (it.id === "pi_jammer" && p.escapeStep < 3) { p.escapeStep = 3; this.markMech(s, 63); }
        SL.ui.toast("📦 Куплено: " + it.name + "!", "gold");
      }
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // ==========================================
  // 3. 4 ТЮРЕМНЫЕ МИНИ-ИГРЫ ДЛЯ ДОСРОЧНОГО ВЫХОДА!
  // ==========================================

  // МИНИ-ИГРА 1: 🎲 ТЮРЕМНЫЕ КОСТИ (можно выиграть -1 ДЕНЬ СРОКА или кучу 🚬!)
  playPrisonDice: function(mode) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия в день — нажми «🌙 Отбой»!", "warn"); return; }
    var bet = (mode === "day") ? 35 : 20;
    if (p.cigarettes < bet) { SL.ui.toast("Нужно " + bet + " 🚬 сигарет!", "danger"); return; }

    p.actionsToday += 1;
    p.cigarettes -= bet;
    var p1 = 1 + Math.floor(Math.random() * 6), p2 = 1 + Math.floor(Math.random() * 6);
    var b1 = 1 + Math.floor(Math.random() * 6), b2 = 1 + Math.floor(Math.random() * 6);
    var mySum = p1 + p2, enSum = b1 + b2;
    this.markMech(s, mode === "day" ? 12 : 11);

    if (mySum >= enSum) {
      if (mode === "day") {
        if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        if (this.reduceDays(s, 1, "выигрыш дежурства в Кости (" + mySum + " vs " + enSum + ")")) return;
        SL.ui.toast("🎲 ПОБЕДА (" + mySum + " vs " + enSum + ")! Зэк взял твою вахту: -1 ДЕНЬ СРОКА!", "gold");
      } else {
        var winC = bet * 2 + 12;
        p.cigarettes += winC;
        p.respect = Math.min(100, p.respect + 6);
        if (SL.core.audio) SL.core.audio.playSfx("coin");
        SL.ui.toast("🎲 ПОБЕДА (" + mySum + " vs " + enSum + ")! +" + winC + " 🚬 и +6 Авторитета!", "gold");
      }
    } else {
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      SL.ui.toast("🎲 Проигрыш (" + mySum + " vs " + enSum + ") — потеряно " + bet + " 🚬.", "danger");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // МИНИ-ИГРА 2: ⚖️ СУДЕБНАЯ АПЕЛЛЯЦИЯ (3 вопроса -> -2 ДНЯ СРОКА или УДО!)
  openCourtAppealModal: function() {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия в день — нажми «🌙 Отбой»!", "warn"); return; }
    var pool = SL.data.prisonLawQuiz.slice().sort(function() { return Math.random() - 0.5; }).slice(0, 3);
    this._quizState = { pool: pool, idx: 0, correct: 0 };
    this.markMech(s, 16);
    this.renderCourtQuiz();
  },

  renderCourtQuiz: function() {
    var s = SL.core.state.run, qs = this._quizState;
    if (!s || !qs) return;
    var qObj = qs.pool[qs.idx];
    var hasBook = !!(s.prisonState.bag && s.prisonState.bag.pi_lawbook > 0);
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚖️ СУДЕБНАЯ АПЕЛЛЯЦИЯ (' + (qs.idx + 1) + '/3) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card"><b>Прокурор Ассоциации:</b><div style="margin-top:6px;">' + qObj.q + '</div></div>' +
        (hasBook ? '<div class="txt-success" style="font-size:11.5px;">📕 Том Кодекса Охотников подсказывает: правильный вариант #' + (qObj.ok + 1) + '!</div>' : '') +
        '<div class="stack" style="gap:6px;">' + qObj.opts.map(function(op, i) {
          return '<button class="btn btn-primary" style="text-align:left;" onclick="SL.core.prison.answerCourt(' + i + ')">' + (i + 1) + '. ' + op + '</button>';
        }).join("") + '</div>' +
      '</div>'
    );
  },

  answerCourt: function(choiceIdx) {
    var s = SL.core.state.run, qs = this._quizState;
    if (!s || !qs) return;
    var qObj = qs.pool[qs.idx];
    if (choiceIdx === qObj.ok) {
      qs.correct += 1;
      if (SL.core.audio) SL.core.audio.playSfx("react_hit");
    } else if (SL.core.audio) {
      SL.core.audio.playSfx("ui_error");
    }
    qs.idx += 1;
    if (qs.idx < qs.pool.length) {
      this.renderCourtQuiz();
      return;
    }

    var p = s.prisonState;
    p.actionsToday += 1;
    var score = qs.correct;
    this._quizState = null;
    SL.ui.closeModal();

    if (score === 3) {
      p.behavior = Math.min(100, p.behavior + 28);
      this.markMech(s, 17); this.markMech(s, 69);
      if (this.reduceDays(s, 2, "блестящая Судебная Апелляция (3/3)")) return;
      SL.ui.toast("⚖️ АПЕЛЛЯЦИЯ ВЫИГРАНА (3/3)! Срок сокращён на -2 ДНЯ и +28 УДО!", "gold");
    } else if (score === 2) {
      p.behavior = Math.min(100, p.behavior + 15);
      if (this.reduceDays(s, 1, "частичная Судебная Апелляция (2/3)")) return;
      SL.ui.toast("⚖️ Частичный успех (2/3): -1 ДЕНЬ СРОКА и +15 УДО!", "gold");
    } else {
      SL.ui.toast("⚖️ Судья отклонил апелляцию (" + score + "/3). Почитай Кодекс и попробуй завтра!", "danger");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // МИНИ-ИГРА 3: 🔓 ВЗЛОМ ЗАМКА ОТМЫЧКОЙ (3 пина подряд -> +2 шага Побега или Тайник Охраны / Побег!)
  openLockpickModal: function(forBreakout) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (!forBreakout && p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия в день!", "warn"); return; }

    var hasPick = !!(p.bag && p.bag.pi_lockpick > 0);
    var width = hasPick ? 28 : 18;
    var start = 20 + Math.floor(Math.random() * (60 - width));
    this._lockState = { pos: 5, dir: 1, pin: 1, sweetStart: start, sweetEnd: start + width, forBreakout: !!forBreakout, running: true };
    this.renderLockpickModal();

    var self = this;
    this.stopLockTimer();
    this._lockTimer = setInterval(function() {
      var ls = self._lockState;
      if (!ls || !ls.running) return;
      var spd = 2.4 + ls.pin * 0.9;
      ls.pos += ls.dir * spd;
      if (ls.pos >= 96) { ls.pos = 96; ls.dir = -1; }
      if (ls.pos <= 4) { ls.pos = 4; ls.dir = 1; }
      var el = document.getElementById("lp-cursor");
      if (el) el.style.left = ls.pos + "%";
    }, 30);
  },

  renderLockpickModal: function() {
    var ls = this._lockState;
    if (!ls) return;
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🔓 ВЗЛОМ ЗАМКА ОТМЫЧКОЙ • ПИН ' + ls.pin + '/3 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.prison.stopLockTimer();SL.ui.closeModal()">✕</button></div>' +
        '<div class="txt-dim" style="font-size:12px;">Нажми <b>«🔓 ЩЁЛКНУТЬ ПИН!»</b>, когда жёлтый бегунок окажется строго в зелёной зоне! Пройди 3 пина подряд!</div>' +
        '<div class="lockpick-track">' +
          '<div class="lockpick-sweet" style="left:' + ls.sweetStart + '%;width:' + (ls.sweetEnd - ls.sweetStart) + '%;"></div>' +
          '<div id="lp-cursor" class="lockpick-pin" style="left:' + ls.pos + '%;"></div>' +
        '</div>' +
        '<button class="btn btn-gold" style="min-height:56px;font-size:16px;" onclick="SL.core.prison.tapLockpick()">🔓 ЩЁЛКНУТЬ ПИН (' + ls.pin + '/3)!</button>' +
      '</div>'
    );
  },

  tapLockpick: function() {
    var s = SL.core.state.run, ls = this._lockState;
    if (!s || !ls || !ls.running) return;
    var p = s.prisonState;

    if (ls.pos >= ls.sweetStart && ls.pos <= ls.sweetEnd) {
      if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
      this.markMech(s, 12 + ls.pin);
      if (ls.pin < 3) {
        ls.pin += 1;
        var w = Math.max(14, (ls.sweetEnd - ls.sweetStart) - 3);
        ls.sweetStart = 18 + Math.floor(Math.random() * (64 - w));
        ls.sweetEnd = ls.sweetStart + w;
        this.renderLockpickModal();
        return;
      }
      // ВСЕ 3 ПИНА ВЗЛОМАНЫ!
      ls.running = false;
      this.stopLockTimer();
      SL.ui.closeModal();
      this.markMech(s, 15);
      if (SL.core.audio) SL.core.audio.playSfx("safe_unlock");

      if (ls.forBreakout) {
        this.markMech(s, 64);
        this.releasePlayer(s, "Дерзкий Скрытый Побег из Тартара!", 2, 180000);
        return;
      } else {
        p.actionsToday += 1;
        p.cigarettes += 45;
        p.escapeStep = Math.min(4, (p.escapeStep || 0) + 1);
        this.markMech(s, 61);
        SL.ui.toast("🔓 ЗАМОК ВЗЛОМАН! +45 🚬 из тайника охраны и +1 шаг к Побегу (" + p.escapeStep + "/4)!", "gold");
      }
    } else {
      ls.running = false;
      this.stopLockTimer();
      SL.ui.closeModal();
      p.actionsToday += 1;
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      SL.ui.toast("💥 Отмычка сорвалась! Охрана услышала звон (попытка сгорела).", "danger");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // МИНИ-ИГРА 4: 🥊 ПОДПОЛЬНАЯ ЯМА (БОЙ С 10 ЗАКЛЮЧЁННЫМИ) ИЛИ ШТУРМ НАДЗИРАТЕЛЯ (БУНТ!)
  startPrisonFight: function(inmId, isRiot) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (!isRiot && p.actionsToday >= 3) { SL.ui.toast("Лимит 3 действия в день!", "warn"); return; }

    var opp = isRiot
      ? { id: "warden_boss", name: "👮 Начальник Спецтюрьмы «Тартар»", rank: "A", hp: 9500, atk: 340 }
      : (SL.data.prisonInmates.find(function(x) { return x.id === inmId; }) || SL.data.prisonInmates[0]);

    var hasShiv = !!(p.bag && p.bag.pi_shiv > 0);
    var eHp = Math.max(320, Math.round(opp.hp * (hasShiv ? 0.80 : 1.0)));
    var eAtk = Math.max(28, Math.round(opp.atk * (isRiot && p.bag.pi_uniform ? 0.82 : 1.0)));

    s.currentGate = {
      id: "prison_pit_" + Date.now(), isPrisonFight: true, isCrisis: true,
      rank: opp.rank, district: isRiot ? "🔥 Тюремный Бунт — Прорыв Ворот!" : ("🥊 Яма Тартара vs " + opp.name),
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: !!isRiot, raidSquad: [],
      lootGold: 0, lootStones: 0, roomText: "Спецтюрьма «Тартар-Сеул»"
    };
    s.combat = {
      mode: "gate", isBoss: !!isRiot, isPrisonFight: true,
      prisonInmateId: opp.id, prisonIsRiot: !!isRiot,
      enemy: {
        id: opp.id, name: (isRiot ? "🔥 " : "🥊 ") + opp.name, baseName: opp.name, rank: opp.rank,
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: Math.round(eAtk * 0.35), crit: 18,
        gold: 0, won: 0, exp: 0, stones: 0, isHorde: false, count: 1, maxCount: 1,
        poise: 170, maxPoise: 170, brokenTurns: 0,
        telegraph: opp.name + " готовит сокрушительный тюремный удар!", specialMult: 1.95,
        injuryChance: 10, bleedChance: 15, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 20, playerLine: "vanguard", order: "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: isRiot ? "🔥 [БУНТ В ТЮРЬМЕ!] 30 заключённых пошли на штурм — сломай Начальника и вырвись на свободу!" : ("🥊 [ПОДПОЛЬНАЯ ЯМА] Кулачный бой против " + opp.name + (hasShiv ? " (твоя Рунная Заточка даёт перевес!)" : "!")) }]
    };

    if (!isRiot) p.actionsToday += 1;
    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onPrisonFightVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isPrisonFight) return;
    var p = s.prisonState;
    var isRiot = !!c.prisonIsRiot;
    var inmId = c.prisonInmateId;

    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.tab = "prison";

    if (isRiot) {
      this.markMech(s, 67);
      this.releasePlayer(s, "Тюремный Бунт + Общак Охраны!", 3, 650000);
      return;
    }

    p.beatenInmates[inmId] = true;
    p.cigarettes += 38;
    p.respect = Math.min(100, (p.respect || 0) + 18);
    this.markMech(s, 18);
    var inmObj = SL.data.prisonInmates.find(function(x) { return x.id === inmId; });
    if (inmObj) this.markMech(s, inmObj.mId);

    if (Object.keys(p.beatenInmates).length >= 3) this.markMech(s, 20);
    if (p.respect >= 50) {
      if (this.reduceDays(s, 1, "уважение Ямы — охрана списала день")) return;
    }

    SL.ui.toast("🥊 ПОБЕДА В ЯМЕ! +38 🚬, +18 Авторитета (" + p.respect + "/100)!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onPrisonFightLoss: function() {
    var s = SL.core.state.run;
    if (!s) return;
    s.hp = Math.max(10, Math.floor(s.maxHp * 0.30));
    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.tab = "prison";
    SL.ui.toast("😵 Тебя нокаутировали в Яме — медблок привёл в чувство.", "danger");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === 4 ПУТИ ДОСРОЧНОГО ОСВОБОЖДЕНИЯ ===
  claimParoleRelease: function() {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (p.behavior < 100) { SL.ui.toast("Для досрочного УДО нужно 100/100 Примерного Поведения!", "warn"); return; }
    this.markMech(s, 36); this.markMech(s, 68);
    SL.core.state.addKarma(10);
    this.releasePlayer(s, "Досрочное УДО (100% Примерное Поведение)", 0, 120000);
  },

  bribeWardenRelease: function() {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    if (p.cigarettes >= 120) {
      p.cigarettes -= 120;
      this.markMech(s, 33);
      this.releasePlayer(s, "Подкуп Начальника Тюрьмы (120 🚬)", 0, 0);
      return;
    }
    if (s.gold >= 180) {
      s.gold -= 180;
      this.markMech(s, 33);
      this.releasePlayer(s, "Тайный подкуп Начальника (180 🪙)", 0, 0);
      return;
    }
    SL.ui.toast("Нужно 120 🚬 сигарет ИЛИ 180 🪙 Золота Системы!", "danger");
  },

  resolvePrisonEvent: function(fnKey, mId) {
    var s = SL.core.state.run;
    if (!s || !this.isInPrison(s)) return;
    var p = s.prisonState;
    p.pendingEvent = null;
    this.markMech(s, mId);

    if (fnKey === "bribe_15") { p.cigarettes = Math.max(0, p.cigarettes - 15); SL.ui.toast("Охрана закрыла глаза (-15 🚬)."); }
    else if (fnKey === "bribe_12") { p.cigarettes = Math.max(0, p.cigarettes - 12); p.behavior = Math.min(100, p.behavior + 6); }
    else if (fnKey === "beh_8") { p.behavior = Math.min(100, p.behavior + 8); SL.ui.toast("+8 Примерного Поведения!"); }
    else if (fnKey === "beh_12") { p.behavior = Math.min(100, p.behavior + 12); SL.core.state.addKarma(3); SL.ui.toast("+12 УДО и +3 Кармы!", "gold"); }
    else if (fnKey === "beh_15") { p.behavior = Math.min(100, p.behavior + 15); SL.ui.toast("+15 УДО!", "gold"); }
    else if (fnKey === "rep_12") { p.respect = Math.min(100, p.respect + 12); p.behavior = Math.max(0, p.behavior - 6); SL.ui.toast("+12 Авторитета!", "gold"); }
    else if (fnKey === "rep_10") { p.respect = Math.min(100, p.respect + 10); }
    else if (fnKey === "rep_5")  { p.respect = Math.min(100, p.respect + 5); }
    else if (fnKey === "parcel") { p.cigarettes += 30; s.hunger = Math.min(100, s.hunger + 40); SL.ui.toast("📦 +30 🚬 и +40% сытости!", "gold"); }
    else if (fnKey === "cut_1")  { p.behavior = Math.min(100, p.behavior + 10); if (this.reduceDays(s, 1, "ходатайство/амнистия")) return; SL.ui.toast("⏳ Срок сокращён на -1 день!", "gold"); }
    else if (fnKey === "stat_int") { s.stats.int += 1; SL.core.state.recalcDerived(false); SL.ui.toast("🔮 +1 INT навсегда!", "gold"); }
    else if (fnKey === "stat_str") { s.stats.str += 1; p.respect = Math.min(100, p.respect + 8); SL.core.state.recalcDerived(false); SL.ui.toast("💪 +1 STR навсегда!", "gold"); }
    else if (fnKey === "stat_agi") { s.stats.agi += 1; p.behavior = Math.min(100, p.behavior + 6); SL.core.state.recalcDerived(false); SL.ui.toast("💨 +1 AGI навсегда!", "gold"); }
    else if (fnKey === "stat_vit") { s.stats.vit += 1; p.behavior = Math.min(100, p.behavior + 10); SL.core.state.recalcDerived(false); SL.ui.toast("❤️ +1 VIT навсегда!", "gold"); }
    else if (fnKey === "stat_per") { s.stats.per += 1; s.hp = s.maxHp; s.mp = s.maxMp; SL.core.state.recalcDerived(false); SL.ui.toast("👁️ +1 PER и 100% HP/MP!", "gold"); }
    else if (fnKey === "esc_1") { p.escapeStep = Math.min(4, p.escapeStep + 1); SL.ui.toast("🕳️ План побега: " + p.escapeStep + "/4!", "gold"); }
    else if (fnKey === "hero_save") { p.behavior = Math.min(100, p.behavior + 15); SL.core.state.addKarma(5); if (this.reduceDays(s, 1, "спасение человека в каменоломне")) return; SL.ui.toast("❤️ -1 день срока и +15 УДО!", "gold"); }
    else if (fnKey === "dice_quick") {
      if (p.cigarettes >= 15) {
        p.cigarettes -= 15;
        if (Math.random() < 0.60) { p.cigarettes += 45; SL.ui.toast("🎲 Выигрыш +45 🚬!", "gold"); }
        else SL.ui.toast("🎲 Не повезло (-15 🚬).", "danger");
      }
    } else if (fnKey === "buy_day") {
      if (p.cigarettes >= 40) { p.cigarettes -= 40; if (this.reduceDays(s, 1, "взятка надзирателю")) return; SL.ui.toast("👮 -1 день срока!", "gold"); }
      else SL.ui.toast("Не хватает 40 🚬!", "danger");
    } else if (fnKey === "synd_gift") { p.cigarettes += 25; p.respect = Math.min(100, p.respect + 10); SL.ui.toast("☠️ +25 🚬 и +10 Авторитета!", "gold"); }
    else if (fnKey === "key_steal") { p.escapeStep = Math.min(4, p.escapeStep + 1); p.bag.pi_lockpick = (p.bag.pi_lockpick || 0) + 1; SL.ui.toast("🔑 +1 шаг Побега и +1 Отмычка!", "gold"); }
    else if (fnKey === "key_return") { p.behavior = Math.min(100, p.behavior + 20); if (this.reduceDays(s, 1, "возврат ключей охране")) return; SL.ui.toast("🛡️ -1 день срока и +20 УДО!", "gold"); }
    else if (fnKey === "rep_cig") { p.respect = Math.min(100, p.respect + 14); p.cigarettes += 20; SL.ui.toast("🥊 +14 Авторитета и +20 🚬!", "gold"); }
    else if (fnKey === "forge_date") {
      if (Math.random() < 0.80) { if (this.reduceDays(s, 1, "подмена даты в деле")) return; SL.ui.toast("🕵️ Удалось! -1 день срока!", "gold"); }
      else { p.behavior = Math.max(0, p.behavior - 10); SL.ui.toast("🚨 Поймали за руку (-10 УДО)!", "danger"); }
    } else if (fnKey === "feast") { s.hunger = 100; s.fatigue = Math.max(0, s.fatigue - 25); SL.ui.toast("🍲 100% сытости!", "gold"); }
    else if (fnKey === "find_gold") { s.gold += 60; SL.ui.toast("🪙 Найдено +60 Золота Системы!", "gold"); }

    SL.core.state.saveRun();
    SL.ui.render();
  },

  // ==========================================
  // 4. РЕНДЕР ЕДИНСТВЕННОЙ ВКЛАДКИ «⛓️ ТЮРЬМА АССОЦИАЦИИ»
  // ==========================================
  setSubTab: function(t) { this._subTab = t; SL.ui.render(); window.scrollTo(0, 0); },

  renderPrisonScreen: function(s) {
    this.ensureFields(s);
    var p = s.prisonState;
    var actLeft = Math.max(0, 3 - (p.actionsToday || 0));
    var unlockedCnt = Object.keys(p.unlocked100 || {}).length;
    var self = this;

    // Активное тюремное событие
    var evHtml = "";
    if (p.pendingEvent) {
      var ev = SL.data.prisonEvents.find(function(x) { return x.mId === p.pendingEvent; });
      if (ev) {
        evHtml = '<div class="gw-event-banner stack" style="gap:6px;">' +
          '<div class="sys-title"><span class="txt-gold">[ ' + ev.ico + ' ' + ev.title.toUpperCase() + ' ]</span><span class="pill pill-gold">СОБЫТИЕ</span></div>' +
          '<div style="font-size:12px;">' + ev.text + '</div>' +
          '<div class="stack" style="gap:5px;">' + ev.ch.map(function(c) {
            return '<button class="btn btn-primary" style="min-height:40px;padding:7px 10px;font-size:12px;text-align:left;" onclick="SL.core.prison.resolvePrisonEvent(\'' + c.fn + '\',' + ev.mId + ')">' + c.lbl + '</button>';
          }).join("") + '</div>' +
        '</div>';
      }
    }

    var heroCard =
      '<div class="prison-hero-card">' +
        '<div class="row-between"><b style="font-size:15.5px;color:#ffe4e6;">⛓️ СПЕЦТЮРЬМА «ТАРТАР-СЕУЛ»</b><span class="pill pill-danger">Срок: ' + p.daysLeft + ' дн.</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Все вкладки Сеула заблокированы до освобождения! Конфисковано при аресте: <b>₩' + (p.confiscatedWon || 0).toLocaleString("ru-RU") + '</b>. Работай или проходи мини-игры, чтобы выйти намного раньше!</div>' +
        '<div class="prison-meters-grid">' +
          '<div class="prison-meter-box">Сигареты<b style="color:#fde047;">🚬 ' + (p.cigarettes || 0) + '</b></div>' +
          '<div class="prison-meter-box">УДО (100=Выход)<b style="color:#6ee7b7;">📜 ' + (p.behavior || 0) + '%</b></div>' +
          '<div class="prison-meter-box">Авторитет<b style="color:#c084fc;">☠️ ' + (p.respect || 0) + '%</b></div>' +
        '</div>' +
        '<div class="row-between" style="font-size:12px;">' +
          '<span>Действий сегодня: <b class="txt-gold">' + actLeft + '/3</b> • Побег: <b>' + (p.escapeStep || 0) + '/4</b></span>' +
          '<button class="btn btn-primary" style="width:auto;min-height:38px;padding:6px 12px;font-size:12px;" onclick="SL.core.prison.sleepPrisonDay()">🌙 Отбой (-1 день)</button>' +
        '</div>' +
      '</div>';

    var subTabs = '<div class="prison-subtabs">' +
      '<button class="chip ' + (this._subTab === "cell" ? "active" : "") + '" onclick="SL.core.prison.setSubTab(\'cell\')">⛓ Камера</button>' +
      '<button class="chip ' + (this._subTab === "work" ? "active" : "") + '" onclick="SL.core.prison.setSubTab(\'work\')">⛏ Работы</button>' +
      '<button class="chip ' + (this._subTab === "games" ? "active" : "") + '" onclick="SL.core.prison.setSubTab(\'games\')">🎲 Игры</button>' +
      '<button class="chip ' + (this._subTab === "escape" ? "active" : "") + '" onclick="SL.core.prison.setSubTab(\'escape\')">🕳 Выход</button>' +
      '<button class="chip ' + (this._subTab === "log100" ? "active" : "") + '" onclick="SL.core.prison.setSubTab(\'log100\')">📋 100</button>' +
    '</div>';

    var body = "";
    if (this._subTab === "cell") {
      body =
        '<div class="prison-card">' +
          '<b class="txt-accent">🏋️ Режим в Камере и Дворе (тратит 1 действие)</b>' +
          '<div class="grid-2">' +
            '<button class="btn btn-danger" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.prison.doCellAction(\'pushups\')">💪 Отжимания (+1 STR)</button>' +
            '<button class="btn btn-primary" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.prison.doCellAction(\'shadowbox\')">💨 Бой с тенью (+1 AGI)</button>' +
            '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.prison.doCellAction(\'meditate\')">🧘 Медитация (+1 INT)</button>' +
            '<button class="btn btn-success-ui" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.prison.doCellAction(\'canteen\')">🍲 Столовая (100% Сыт.)</button>' +
          '</div>' +
        '</div>' +
        '<div class="sys-title"><span class="txt-gold">📦 Тайный Схрон Тюрьмы (за 🚬 Сигареты)</span></div>' +
        '<div class="stack">' + SL.data.prisonShopItems.map(function(it) {
          var owned = (p.bag && p.bag[it.id]) ? p.bag[it.id] : 0;
          return '<div class="prison-card pc-gold">' +
            '<div class="row-between"><b>' + it.ico + ' ' + it.name + '</b>' + (owned > 0 ? '<span class="pill pill-gold">Есть: ' + owned + '</span>' : '') + '</div>' +
            '<div class="txt-dim" style="font-size:11.5px;">' + it.desc + '</div>' +
            '<button class="btn btn-gold" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.prison.buyPrisonItem(\'' + it.id + '\')">' + (it.costGold ? ('🪙 Обменять ' + it.costGold + ' 🪙 → +60 🚬') : ('🚬 Купить за ' + it.cost + ' сигарет')) + '</button>' +
          '</div>';
        }).join("") + '</div>';
    } else if (this._subTab === "work") {
      body = '<div class="stack">' + SL.data.prisonJobs.map(function(j) {
        return '<div class="prison-card pc-green">' +
          '<div class="row-between"><b>' + j.ico + ' ' + j.name + '</b><span class="pill pill-gold">+' + j.cigs + ' 🚬 • +' + j.behavior + ' УДО</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + j.desc + '</div>' +
          '<button class="btn btn-success-ui" style="min-height:40px;padding:7px;font-size:12px;" ' + (actLeft <= 0 ? "disabled" : "") + ' onclick="SL.core.prison.doPrisonWork(\'' + j.id + '\')">Выйти на смену (1 действие)</button>' +
        '</div>';
      }).join("") + '</div>';
    } else if (this._subTab === "games") {
      var inmatesHtml = SL.data.prisonInmates.map(function(m) {
        var beat = !!(p.beatenInmates && p.beatenInmates[m.id]);
        return '<div class="prison-card ' + (beat ? "pc-green" : "pc-danger") + '" style="padding:9px 10px;">' +
          '<div class="row-between"><span><span class="rank-badge rank-' + m.rank + '">' + m.rank + '</span> <b>' + m.name + '</b> (' + m.role + ')</span><span class="pill">' + (beat ? "✔ ПОБИТ" : ("HP " + m.hp)) + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + m.desc + '</div>' +
          '<button class="btn btn-danger" style="min-height:38px;padding:6px;font-size:12px;" ' + (actLeft <= 0 ? "disabled" : "") + ' onclick="SL.core.prison.startPrisonFight(\'' + m.id + '\',false)">🥊 Выйти в Яму (+38 🚬, +18 Авторитета)</button>' +
        '</div>';
      }).join("");

      body =
        '<div class="prison-card pc-gold">' +
          '<b class="txt-gold">🎲 Мини-Игра 1: Тюремные Кости</b>' +
          '<div class="txt-dim" style="font-size:11.5px;">Бросай кости против зэков на Сигареты или на списание <b>-1 ДНЯ СРОКА</b>!</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-gold" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.prison.playPrisonDice(\'cigs\')">🎲 На 20 🚬 (×2.5)</button>' +
            '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.prison.playPrisonDice(\'day\')">⏳ На -1 ДЕНЬ (35 🚬)</button>' +
          '</div>' +
        '</div>' +
        '<div class="prison-card pc-green">' +
          '<b class="txt-success">⚖️ Мини-Игра 2: Судебная Апелляция (3 вопроса)</b>' +
          '<div class="txt-dim" style="font-size:11.5px;">Выиграй спор у прокурора Ассоциации → <b>-2 ДНЯ СРОКА</b> и +28 УДО!</div>' +
          '<button class="btn btn-success-ui" onclick="SL.core.prison.openCourtAppealModal()">⚖️ Подать Судебную Апелляцию ▸</button>' +
        '</div>' +
        '<div class="prison-card pc-danger">' +
          '<b class="txt-danger">🔓 Мини-Игра 3: Взлом Замка Отмычкой (Тайминг 3 пина)</b>' +
          '<div class="txt-dim" style="font-size:11.5px;">Взломай 3 пина подряд → +45 🚬 из тайника охраны и <b>+1 шаг к Побегу</b>!</div>' +
          '<button class="btn btn-danger" onclick="SL.core.prison.openLockpickModal(false)">🔓 Взломать замок тайника ▸</button>' +
        '</div>' +
        '<div class="sys-title"><span class="txt-danger">🥊 Мини-Игра 4: Подпольная Яма (10 Заключённых)</span></div>' +
        '<div class="stack">' + inmatesHtml + '</div>';
    } else if (this._subTab === "escape") {
      body =
        '<div class="prison-card pc-green">' +
          '<div class="row-between"><b class="txt-success">📜 Путь 1: Досрочное УДО (0 Розыска!)</b><span class="pill pill-gold">' + (p.behavior || 0) + '/100</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">Набери 100% Примерного Поведения (работы + апелляции) и выйди чисто + ₩120к подъёмных!</div>' +
          '<button class="btn btn-success-ui" ' + (p.behavior < 100 ? "disabled" : "") + ' onclick="SL.core.prison.claimParoleRelease()">📜 Выйти по УДО прямо сейчас!</button>' +
        '</div>' +
        '<div class="prison-card pc-gold">' +
          '<b class="txt-gold">💸 Путь 2: Подкуп Начальника Тюрьмы</b>' +
          '<div class="txt-dim" style="font-size:11.5px;">Заплати <b>120 🚬 Сигарет</b> ИЛИ <b>180 🪙 Золота Системы</b> — и ворота откроются сегодня (Розыск 0)!</div>' +
          '<button class="btn btn-gold" ' + (p.cigarettes < 120 && s.gold < 180 ? "disabled" : "") + ' onclick="SL.core.prison.bribeWardenRelease()">💸 Подкупить Начальника (120 🚬 / 180 🪙)</button>' +
        '</div>' +
        '<div class="prison-card pc-danger">' +
          '<div class="row-between"><b class="txt-danger">🕳️ Путь 3: Скрытый Побег (4 шага)</b><span class="pill pill-danger">Шаг ' + (p.escapeStep || 0) + '/4</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">Накопи 3 шага (Взлом замков / Схема вентиляции / Глушилка браслета) и взломай финальную решётку на волю!</div>' +
          '<button class="btn btn-danger" ' + ((p.escapeStep || 0) < 3 ? "disabled" : "") + ' onclick="SL.core.prison.openLockpickModal(true)">🕳️ СОВЕРШИТЬ ПОБЕГ (Финальный Взлом!)</button>' +
        '</div>' +
        '<div class="prison-card pc-danger">' +
          '<div class="row-between"><b class="txt-violet">🔥 Путь 4: Тюремный Бунт (+₩650к общака!)</b><span class="pill">Авторитет ' + (p.respect || 0) + '/80</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">Подними Авторитет Зоны до 80+ (через Яму и Кости) — подними бунт и разбей Начальника Тюрьмы в бою!</div>' +
          '<button class="btn btn-violet" ' + ((p.respect || 0) < 80 ? "disabled" : "") + ' onclick="SL.core.prison.startPrisonFight(null,true)">🔥 ПОДНЯТЬ ТЮРЕМНЫЙ БУНТ!</button>' +
        '</div>';
    } else {
      // Каталог 100 тюремных механик!
      var cats = {};
      SL.data.prison100List.forEach(function(m) {
        if (!cats[m.cat]) cats[m.cat] = [];
        cats[m.cat].push(m);
      });
      var blocks = Object.keys(cats).map(function(cName) {
        var chips = cats[cName].map(function(m) {
          var done = !!(p.unlocked100 && p.unlocked100[m.id]);
          return '<span class="prison-100-chip ' + (done ? "done" : "") + '">' + (done ? "✔ " : "") + m.id + '. ' + m.name + '</span>';
        }).join("");
        return '<div class="prison-card"><b class="txt-gold" style="font-size:12px;">' + cName + '</b><div>' + chips + '</div></div>';
      }).join("");
      body = '<div class="card row-between" style="font-size:12.5px;"><b>📋 Освоено тюремных механик:</b><b class="txt-gold">' + unlockedCnt + ' / 100</b></div>' + '<div class="stack">' + blocks + '</div>';
    }

    return evHtml + heroCard + subTabs + body;
  }
};

// ==========================================
// 3. ПОДКЛЮЧЕНИЕ ТЮРЬМЫ К АССОЦИАЦИИ, НАВИГАЦИИ И БОЯМ (v0.9.5)
// ==========================================
(function() {
  // 1. Миграция
  var origMig95 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig95.call(this, raw);
    SL.core.prison.ensureFields(s);
    s.version = "0.9.5";
    return s;
  };

  // 2. Переключаем задержание Ассоциацией (applyArrestPenalty) на ПОСАДКУ В ТЮРЬМУ НА 10 ДНЕЙ + КОНФИСКАЦИЮ ВОН!
  if (SL.core.assoc && SL.core.assoc.applyArrestPenalty) {
    SL.core.assoc.applyArrestPenalty = function(s, reason) {
      var a = s.assocState, ev = a ? a.activeEvent : null;
      if (ev && ev.kind === "raid_biz" && s.empire && s.empire.businesses[ev.targetIdx]) {
        s.empire.businesses[ev.targetIdx].debuff = { title: "Опечатано после ареста", mult: 0.40, days: 5 };
      } else if (ev && ev.kind === "raid_dist" && s.seoulMap24 && s.seoulMap24.owners && s.seoulMap24.owners[ev.targetIdx] === "player") {
        s.seoulMap24.owners[ev.targetIdx] = "neutral";
        if (s.seoulMap24.garrisons) delete s.seoulMap24.garrisons[ev.targetIdx];
      } else if (ev && ev.kind === "raid_dist" && s.gangState && s.gangState.districts[ev.targetIdx]) {
        s.gangState.districts[ev.targetIdx].owned = false;
        s.gangState.districts[ev.targetIdx].stage = 1;
      }
      SL.core.prison.imprisonPlayer(s, reason);
    };
  }

  // 3. ПОЛНАЯ БЛОКИРОВКА ВСЕХ ВКЛАДОК И НАВИГАЦИИ ВО ВРЕМЯ ТЮРЬМЫ!
  var origGoTab95 = SL.ui.goTab;
  SL.ui.goTab = function(tab) {
    var s = SL.core.state.run;
    if (SL.core.prison.isInPrison(s) && tab !== "prison") {
      SL.ui.toast("⛓️ Ты в Спецтюрьме «Тартар»! Все вкладки заблокированы до освобождения!", "danger");
      SL.core.state.tab = "prison";
      SL.ui.render();
      return;
    }
    return origGoTab95.call(this, tab);
  };

  var origViewMain95 = SL.ui.viewMain;
  SL.ui.viewMain = function() {
    var s = SL.core.state.run;
    var jailed = SL.core.prison.isInPrison(s);
    if (jailed) SL.core.state.tab = "prison";
    var html = origViewMain95.call(this);
    if (!jailed) return html;

    // Заменяем тело main-content на экран Тюрьмы, а всю нижнюю навигацию — на 1 кнопку «⛓️ Тюрьма»!
    var mStart = html.indexOf('<div class="main-content"');
    var bNav = html.indexOf('<nav class="bottom-nav"');
    if (bNav === -1) bNav = html.indexOf('<div class="bottom-nav"');
    if (mStart !== -1 && bNav !== -1) {
      var tagEnd = html.indexOf('>', mStart);
      var prisonNav = '<nav class="bottom-nav prison-nav-locked"><button class="nav-btn active" onclick="SL.ui.goTab(\'prison\')"><span class="nav-ico">⛓️</span><span>Тюрьма (осталось ' + s.prisonState.daysLeft + ' дн.)</span></button></nav>';
      html = html.slice(0, tagEnd + 1) + SL.core.prison.renderPrisonScreen(s) + '</div>' + prisonNav;
    }
    return html;
  };

  // Блокируем Док ⚡ и переходы из уведомлений 🔔 в тюрьме
  if (SL.core.nav2 && SL.core.nav2.openQuickDockModal) {
    var origDock95 = SL.core.nav2.openQuickDockModal;
    SL.core.nav2.openQuickDockModal = function() {
      if (SL.core.prison.isInPrison()) { SL.ui.toast("⛓️ Быстрый доступ заблокирован в Тюрьме!", "danger"); return; }
      return origDock95.call(this);
    };
  }

  // Останавливаем таймер отмычки при закрытии модалки
  var origCloseM95 = SL.ui.closeModal;
  SL.ui.closeModal = function() {
    SL.core.prison.stopLockTimer();
    return origCloseM95.call(this);
  };

  // 4. Победа / Поражение в тюремных боях (Яма и Бунт)
  var origVicP95 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isPrisonFight) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVicP95.call(this);
        SL.core.combat3._pendingVictory = function() {
          if (SL.core.audio) SL.core.audio.playSfx("victory");
          SL.core.prison.onPrisonFightVictory();
        };
        return;
      }
      SL.core.prison.onPrisonFightVictory();
      return;
    }
    return origVicP95.call(this);
  };

  var origDefP95 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isPrisonFight) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDefP95.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = function() { SL.core.prison.onPrisonFightLoss(); };
        return;
      }
      SL.core.prison.onPrisonFightLoss();
      return;
    }
    return origDefP95.call(this, cause, repPenalty);
  };

  // 5. Музыка в Тюрьме — мрачный тёмный трек!
  if (SL.core.audio && SL.core.audio.resolveContextTrack) {
    var origResTr95 = SL.core.audio.resolveContextTrack;
    SL.core.audio.resolveContextTrack = function() {
      if (SL.core.prison.isInPrison() && SL.core.state.screen === "main") return "empire_dark";
      return origResTr95.call(this);
    };
  }

  // Пока игрок сидит в Тюрьме — налёты и облавы Ассоциации не дублируются
  if (SL.core.assoc && SL.core.assoc.tickDailyAssociation) {
    var origTickAssoc95 = SL.core.assoc.tickDailyAssociation;
    SL.core.assoc.tickDailyAssociation = function(s) {
      if (SL.core.prison.isInPrison(s)) return;
      return origTickAssoc95.call(this, s);
    };
  }

  // 6. Версия v0.9.5 на Титульном экране
  var origViewTitle95 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle95.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.5 • Компактный Бой 3.5, Предательство Рандомов и Тюрьма (100 Механик)"
    );
  };
})();
