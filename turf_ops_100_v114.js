window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 5 + ХОТФИКСЫ (v1.1.4):
// 1. 🛠️ ФИКС КРАША ПРИ ЗАХВАТЕ РАЙОНА (Cannot read properties of undefined reading 'toLocaleString'):
//    - Авто-заполнение unitHp / unitAtk у всех ордынских врагов (isHorde: true),
//      lootWon / lootExp у currentGate, числовых полей всех союзников и врагов!
// 2. ⚔️ УВЕЛИЧЕНЫ ЦЕНЫ НА ОРУЖИЕ ЗА ЗОЛОТО В 6 РАЗ (×6 goldCost для всего золотого оружия)!
// 3. 🔥 ЭТАП 5: 108 МЕХАНИК МАСШТАБНОЙ ВОЙНЫ БАНД (Штаб Войны + быстрые операции на Карте Сеула):
//    - 10 категорий × 10–11 механик = 108 отслеживаемых и рабочих механик:
//      🕵️ Разведка (11), 💣 Диверсии (11), 🤝 Дипломатия (11), 🛡️ Оборона (11),
//      💰 Теневая экономика и Общак (11), 🌙 Ночные налёты (11), 🏴 Тактика штурма (11),
//      👥 Офицеры и иерархия (11), 🗺️ Завоевание Сеула (10), 👑 Титулы Императора (10)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.1.4";
}

// ==========================================
// 1. ГЛОБАЛЬНЫЙ САНИТАЙЗЕР БОЯ (100% ЗАЩИТА ОТ ОШИБКИ toLocaleString ПРИ ЗАХВАТЕ РАЙОНА!)
// ==========================================
SL.core.combatSanitizer114 = {
  fixAll: function(s) {
    if (!s) return;
    if (typeof s.won !== "number" || isNaN(s.won)) s.won = 0;
    if (typeof s.gold !== "number" || isNaN(s.gold)) s.gold = 0;
    if (typeof s.stones !== "number" || isNaN(s.stones)) s.stones = 0;
    if (s.assocState && (typeof s.assocState.unpaidFine !== "number" || isNaN(s.assocState.unpaidFine))) {
      s.assocState.unpaidFine = 0;
    }

    var g = s.currentGate;
    if (g && typeof g === "object") {
      if (typeof g.lootWon !== "number" || isNaN(g.lootWon)) g.lootWon = 0;
      if (typeof g.lootGold !== "number" || isNaN(g.lootGold)) g.lootGold = 0;
      if (typeof g.lootStones !== "number" || isNaN(g.lootStones)) g.lootStones = 0;
      if (typeof g.lootExp !== "number" || isNaN(g.lootExp)) g.lootExp = 0;
      if (typeof g.room !== "number" || isNaN(g.room)) g.room = 1;
      if (typeof g.roomsTotal !== "number" || isNaN(g.roomsTotal)) g.roomsTotal = 1;
      if (Array.isArray(g.raidSquad)) {
        g.raidSquad.forEach(function(m) {
          if (!m || typeof m !== "object") return;
          if (typeof m.maxHp !== "number" || isNaN(m.maxHp) || m.maxHp <= 0) m.maxHp = (typeof m.hp === "number" && m.hp > 0) ? m.hp : 200;
          if (typeof m.hp !== "number" || isNaN(m.hp)) m.hp = m.maxHp;
          if (typeof m.atk !== "number" || isNaN(m.atk)) m.atk = 30;
          if (typeof m.def !== "number" || isNaN(m.def)) m.def = 15;
          if (typeof m.crit !== "number" || isNaN(m.crit)) m.crit = 12;
          if (typeof m.energy !== "number" || isNaN(m.energy)) m.energy = 0;
          if (typeof m.maxEnergy !== "number" || isNaN(m.maxEnergy)) m.maxEnergy = 100;
        });
      }
    }

    var c = s.combat;
    if (c && c.enemy && typeof c.enemy === "object") {
      var e = c.enemy;
      if (typeof e.maxHp !== "number" || isNaN(e.maxHp) || e.maxHp <= 0) e.maxHp = (typeof e.hp === "number" && e.hp > 0) ? e.hp : 500;
      if (typeof e.hp !== "number" || isNaN(e.hp)) e.hp = e.maxHp;
      if (typeof e.atk !== "number" || isNaN(e.atk)) e.atk = 35;
      if (typeof e.baseAtk !== "number" || isNaN(e.baseAtk)) e.baseAtk = e.atk;
      if (typeof e.def !== "number" || isNaN(e.def)) e.def = 15;
      if (typeof e.crit !== "number" || isNaN(e.crit)) e.crit = 12;
      if (typeof e.poise !== "number" || isNaN(e.poise)) e.poise = 120;
      if (typeof e.maxPoise !== "number" || isNaN(e.maxPoise)) e.maxPoise = Math.max(100, e.poise);
      if (typeof e.gold !== "number" || isNaN(e.gold)) e.gold = 0;
      if (typeof e.won !== "number" || isNaN(e.won)) e.won = 0;
      if (typeof e.exp !== "number" || isNaN(e.exp)) e.exp = 0;
      if (typeof e.stones !== "number" || isNaN(e.stones)) e.stones = 0;
      if (typeof e.maxCount !== "number" || isNaN(e.maxCount) || e.maxCount < 1) e.maxCount = e.isHorde ? 4 : 1;
      if (typeof e.count !== "number" || isNaN(e.count) || e.count < 1) e.count = e.maxCount;
      // ГЛАВНЫЙ ФИКС: e.unitHp / e.unitAtk ОБЯЗАТЕЛЬНЫ для всех isHorde: true врагов!
      if (typeof e.unitHp !== "number" || isNaN(e.unitHp) || e.unitHp <= 0) {
        e.unitHp = Math.max(1, Math.round(e.maxHp / Math.max(1, e.maxCount)));
      }
      if (typeof e.unitAtk !== "number" || isNaN(e.unitAtk) || e.unitAtk <= 0) {
        e.unitAtk = Math.max(1, Math.round(e.atk / Math.max(1, e.maxCount)));
      }
      if (typeof e.hpPerUnit !== "number" || isNaN(e.hpPerUnit) || e.hpPerUnit <= 0) {
        e.hpPerUnit = e.unitHp;
      }
    }
  }
};

// ==========================================
// 2. УВЕЛИЧЕНИЕ ЦЕН НА ОРУЖИЕ ЗА ЗОЛОТО В 6 РАЗ (×6)
// ==========================================
(function() {
  if (SL.data && Array.isArray(SL.data.goldShopCatalog)) {
    SL.data.goldShopCatalog.forEach(function(it) {
      if (!it || it._weaponGold6x) return;
      if (it.cat === "weapon" || it.equipSlot === "weapon") {
        it.goldCost = Math.round((it.goldCost || 500) * 6);
        it._weaponGold6x = true;
      }
    });
  }
  if (SL.data && SL.data.goldShopNative && Array.isArray(SL.data.goldShopNative.weapons)) {
    SL.data.goldShopNative.weapons.forEach(function(w) {
      if (!w || w._weaponGold6x) return;
      w.goldCost = Math.round((w.goldCost || 500) * 6);
      w._weaponGold6x = true;
    });
  }
  if (SL.data && Array.isArray(SL.data.weapons)) {
    SL.data.weapons.forEach(function(w) {
      if (!w || w._weaponGold6x) return;
      if (typeof w.goldCost === "number" && w.goldCost > 0) {
        w.goldCost = Math.round(w.goldCost * 6);
        w._weaponGold6x = true;
      }
    });
  }
})();

// ==========================================
// 3. ЭТАП 5: 108 МЕХАНИК МАСШТАБНОЙ ВОЙНЫ БАНД (SL.core.gangWar108)
// ==========================================
SL.core.gangWar108 = {
  _tab: "spy", // spy | sab | dip | def | eco | raid | siege | hq | map | codex

  // Полный реестр 108 механик (10 категорий × 10-11 механик)
  CATEGORIES: [
    { id: "spy",   ico: "🕵️", lbl: "Разведка" },
    { id: "sab",   ico: "💣", lbl: "Диверсии" },
    { id: "dip",   ico: "🤝", lbl: "Диплом." },
    { id: "def",   ico: "🛡️", lbl: "Оборона" },
    { id: "eco",   ico: "💰", lbl: "Общак" },
    { id: "raid",  ico: "🌙", lbl: "Налёты" },
    { id: "siege", ico: "🏴", lbl: "Штурм" },
    { id: "hq",    ico: "👥", lbl: "Офицеры" },
    { id: "map",   ico: "🗺️", lbl: "Захват" },
    { id: "codex", ico: "👑", lbl: "108/108" }
  ],

  // 108 именованных механик для трекера прогресса (каждая реально открывается действием/достижением!)
  MECH_NAMES: [
    // 1..11 Разведка
    "1. Заслать крота в банду", "2. Прослушка раций", "3. Карта конвоев Сеула", "4. Поиск слабого района", "5. Вскрытие казны врага",
    "6. Дезинформация врага", "7. Перехват курьера", "8. Досье на главаря", "9. Ночной дрон-скан", "10. Чистка своих рядов", "11. Контрразведка штаба",
    // 12..22 Диверсии
    "12. Подрыв складов врага", "13. Отравление припасов", "14. Порча байков и фур", "15. Поджог притона", "16. Глушение мана-связи",
    "17. Минирование моста", "18. Кража ящиков гранат", "19. Налёт на конвой", "20. Взлом сейфа капо", "21. Срыв вербовки врага", "22. Дымовая завеса штурма",
    // 23..33 Дипломатия
    "23. Пакт о ненападении (7д)", "24. Подкуп капо района", "25. Переманивание бойцов", "26. Стравливание двух банд", "27. Покупка нейтралитета",
    "28. Выкуп пленных", "29. Выкуп границы", "30. Союз против Клана", "31. Шантаж главаря", "32. Ультиматум слабой банде", "33. Вероломный разрыв пакта",
    // 34..44 Оборона
    "34. Бетонные баррикады", "35. Снайперы на крышах", "36. Подземные туннели", "37. Мана-турели у моста", "38. Комендантский час",
    "39. Мобильные патрули", "40. Подпольный госпиталь", "41. Тайный оружейный схрон", "42. Дозорные вышки", "43. Блокпосты на въездах", "44. Элитный караул штаба",
    // 45..55 Экономика
    "45. Сбор дани с рынков", "46. Чёрный аукцион трофеев", "47. Подпольный тотализатор", "48. Скупка краденых камней", "49. Теневой обмен Золота",
    "50. Пошлина на мостах", "51. Подпольный ломбард", "52. Кузня гранат (крафт)", "53. Отмывание казны (-Жара)", "54. Общак банды (+4%/день)", "55. Выкуп чужих долгов",
    // 56..66 Ночные налёты
    "56. Ночной грабёж склада", "57. Перехват мана-каравана", "58. Налёт на притон", "59. Похищение бухгалтера", "60. Снятие ночного дозора",
    "61. Угон мана-грузовика", "62. Облава на вербовщиков", "63. Налёт под чужим флагом", "64. Зачистка метро-туннелей", "65. Рейд на порт Хангана", "66. Двойной ночной блиц",
    // 67..77 Тактика штурма
    "67. Артподготовка (-20% HP)", "68. Ночной бесшумный штурм", "69. Окружение с 2+ районов", "70. Вызов резерва банды", "71. Боевой клич (+15% ATK)",
    "72. Блокада района", "73. Прорыв через мост", "74. Дуэль с вожаком", "75. Захват знамени банды", "76. Трофейный грабёж", "77. Финальное выбивание банды",
    // 78..88 Кадры и офицеры
    "78. Назначить Правую Руку", "79. Назначить Нач. Охраны", "80. Назначить Главу Разведки", "81. Тренировка штурмовиков", "82. Выдача премий отряду",
    "83. Казнь стукача (+Страх)", "84. Кодекс Теневой Улицы", "85. Банда 10+ бойцов", "86. Армия 20+ бойцов", "87. Школа новобранцев", "88. Броня для отряда",
    // 89..98 Завоевание Сеула
    "89. Первый плацдарм (Бедный)", "90. Хозяин трущоб (4 бедных)", "91. Прорыв в Средний пояс", "92. Контроль 5+ средних", "93. Высадка в Богатый Каннам",
    "94. Хозяин мостов (3+ моста)", "95. Выбить 3 чужие банды", "96. Выбить 10 чужих банд", "97. Полугород (12/24 районов)", "98. ВЕСЬ СЕУЛ (24/24)!",
    // 99..108 Титулы Криминального Императора
    "99. Титул: Уличный Бродяга", "100. Титул: Гроза Переулков", "101. Титул: Хозяин Мостов", "102. Титул: Барон Канбука", "103. Титул: Тень Каннама",
    "104. Титул: Владыка Синдиката", "105. Титул: Кровавый Стратег", "106. Титул: Бич Великих Кланов", "107. Титул: Король Ночного Сеула", "108. Титул: Патриарх Подполья!"
  ],

  // 10 Титулов Подполья с постоянными бонусами!
  TITLES: [
    { mId: 99,  need: 1,  ico: "🔪", name: "Уличный Бродяга",       bonus: "+3% дохода районов" },
    { mId: 100, need: 5,  ico: "🔥", name: "Гроза Переулков",       bonus: "+5% дохода, +3% урона в войнах" },
    { mId: 101, need: 12, ico: "🌉", name: "Хозяин Мостов",         bonus: "+8% дохода, -10% цены операций" },
    { mId: 102, need: 22, ico: "🐺", name: "Барон Канбука",         bonus: "+10% дохода, +6% урона в войнах" },
    { mId: 103, need: 35, ico: "💎", name: "Тень Каннама",          bonus: "+14% дохода, +10% защиты районов" },
    { mId: 104, need: 50, ico: "🏴", name: "Владыка Синдиката",     bonus: "+18% дохода, +10% урона в войнах" },
    { mId: 105, need: 65, ico: "🧠", name: "Кровавый Стратег",      bonus: "+22% дохода, -20% цены операций" },
    { mId: 106, need: 80, ico: "🐉", name: "Бич Великих Кланов",    bonus: "+26% дохода, +14% урона в войнах" },
    { mId: 107, need: 92, ico: "👑", name: "Король Ночного Сеула",  bonus: "+32% дохода, +18% урона в войнах" },
    { mId: 108, need: 100,ico: "🌌", name: "Патриарх Подполья",     bonus: "+40% дохода, +22% урона в войнах!" }
  ],

  // Каталог интерактивных операций по 8 боевым вкладкам (все реальные, рабочие, открывают механики 1..88!)
  OPS: {
    spy: [
      { id: "op_mole",    mId: 1,  ico: "🐀", name: "Заслать крота в банду",     cost: 45000,  desc: "Раскрывает слабые места выбранного района и снижает его оборону на -15%!" },
      { id: "op_wiretap", mId: 2,  ico: "📡", name: "Прослушка раций",           cost: 55000,  desc: "Узнаёшь планы врагов: -12% урона вражеских банд в следующем бою!" },
      { id: "op_convoys", mId: 3,  ico: "🗺️", name: "Карта маршрутов конвоев",   cost: 65000,  desc: "Наводит на жирный конвой: +₩110к–₩180к трофеев и +15 🪙!" },
      { id: "op_weak",    mId: 4,  ico: "🔎", name: "Поиск слабого района",      cost: 35000,  desc: "Автоматически выделяет на карте самый слабый доступный для захвата район!" },
      { id: "op_vault",   mId: 5,  ico: "💼", name: "Вскрытие казны врага",      cost: 80000,  desc: "Выясняет, где хранится общак врага: +₩150к–₩240к и +6 Жары." },
      { id: "op_disinfo", mId: 6,  ico: "🎭", name: "Дезинформация врага",       cost: 60000,  desc: "Сбивает ИИ-банду с толку: снижает шанс атаки на твои районы и -10% их защиты!" },
      { id: "op_courier", mId: 7,  ico: "📨", name: "Перехват курьера",          cost: 50000,  desc: "Отбираешь посылку: +1 граната в Сумку боя + +₩95 000!" },
      { id: "op_dossier", mId: 8,  ico: "📁", name: "Собрать досье на босса",    cost: 70000,  desc: "Слабое место босса: +10% урона в следующем штурме района!" },
      { id: "op_drone",   mId: 9,  ico: "🛸", name: "Ночной дрон-скан Сеула",    cost: 75000,  desc: "Скан всех 24 районов: +10% к защите твоих районов и -10% у выбранного врага!" },
      { id: "op_purge",   mId: 10, ico: "🔍", name: "Чистка своих рядов",        cost: 40000,  desc: "Выявляет шпионов врага: +10 Страха и +15% обороны всех твоих районов!" },
      { id: "op_counter", mId: 11, ico: "🛡️", name: "Контрразведка штаба",       cost: 90000,  desc: "Блокирует диверсии врагов на 5 дней и снижает Жару Надзора на -12!" }
    ],
    sab: [
      { id: "op_depot",   mId: 12, ico: "💥", name: "Подрыв складов врага",      cost: 95000,  desc: "Сносит -25% обороны выбранного района и выбивает -3 бойца у вражеской банды!" },
      { id: "op_poison",  mId: 13, ico: "🧪", name: "Отравление припасов",       cost: 85000,  desc: "Ослабляет гарнизон врага: -15% HP врага в следующем штурме района!" },
      { id: "op_bikes",   mId: 14, ico: "🏍️", name: "Порча транспорта врага",    cost: 65000,  desc: "Задерживает подкрепления врага (-2 бойца, -15% обороны района)." },
      { id: "op_club",    mId: 15, ico: "🔥", name: "Поджог ночного клуба",      cost: 110000, desc: "Наносит удар по казне врага: +10 Страха и -20% обороны района (+8 Жары)." },
      { id: "op_jammer",  mId: 16, ico: "📵", name: "Глушение мана-связи",       cost: 75000,  desc: "Отрезает район от Клана: -12% атаки врага в следующем бою!" },
      { id: "op_bridge",  mId: 17, ico: "🌉", name: "Минирование моста",         cost: 120000, desc: "Укрепляет пограничный район (+30% защиты) и срывает марш врагов!" },
      { id: "op_armory",  mId: 18, ico: "💣", name: "Кража ящиков гранат",       cost: 70000,  desc: "Добывает +2 💣 Бомбы Брони и +2 ⬜ Ослепляющие гранаты в Сумку боя!" },
      { id: "op_convoy",  mId: 19, ico: "🚚", name: "Диверсия на конвой",        cost: 100000, desc: "Опасный налёт: +₩240 000, +35 🪙 Золота и -2 бойца у врага!" },
      { id: "op_safe",    mId: 20, ico: "🔐", name: "Взлом сейфа капо",          cost: 90000,  desc: "Тихий взлом в выбранном районе: +₩195 000 и +25 🪙!" },
      { id: "op_recruit", mId: 21, ico: "🚫", name: "Срыв вербовки врага",       cost: 80000,  desc: "Выбивает -4 бойца из состава выбранной вражеской банды!" },
      { id: "op_smoke",   mId: 22, ico: "💨", name: "Дымовая завеса штурма",     cost: 60000,  desc: "Даёт +2 💨 Дымовые шашки и -10% HP врага при следующем захвате!" }
    ],
    dip: [
      { id: "op_pact",    mId: 23, ico: "🤝", name: "Пакт о ненападении (7 дн.)",cost: 110000, desc: "Выбранная банда гарантированно НЕ атакует твои районы 7 дней!" },
      { id: "op_bribe",   mId: 24, ico: "💵", name: "Подкуп капо района",        cost: 150000, desc: "Предатель открывает ворота: -35% обороны района и -15% HP гарнизона!" },
      { id: "op_poach",   mId: 25, ico: "🧲", name: "Переманить боевиков",       cost: 130000, desc: "У врага -3 бойца, а в твою банду приходят +3 боевика (в пределах лимита)!" },
      { id: "op_provoke", mId: 26, ico: "🧨", name: "Стравить две чужие банды!", cost: 140000, desc: "МГНОВЕННО запускает живую войну между двумя ИИ-бандами прямо на карте Сеула!" },
      { id: "op_neutral", mId: 27, ico: "🕊️", name: "Покупка нейтралитета",      cost: 95000,  desc: "Если на твой район идёт штурм — сбивает угрозу и снижает Жару на -8!" },
      { id: "op_ransom",  mId: 28, ico: "⛓️", name: "Выкуп пленных бойцов",      cost: 85000,  desc: "Возвращает +4 боевика в строй и восстанавливает HP героя до 100%!" },
      { id: "op_border",  mId: 29, ico: "📜", name: "Договор о границах",        cost: 100000, desc: "+20% обороны всем твоим пограничным районам на карте Сеула!" },
      { id: "op_coalit",  mId: 30, ico: "🐉", name: "Общий фронт против Клана",  cost: 160000, desc: "+10 Уважения выбранному Клану и -20% защиты у враждебного Клана!" },
      { id: "op_blackml", mId: 31, ico: "📸", name: "Шантаж главаря",            cost: 125000, desc: "Заставляет врага откупиться: +₩230 000 и -15% защиты района!" },
      { id: "op_ultim",   mId: 32, ico: "👑", name: "УЛЬТИМАТУМ СЛАБОЙ БАНДЕ!",  cost: 180000, desc: "Если уровень твоей банды выше врага на ≥2 и район граничит — ЗАХВАТ БЕЗ БОЯ!" },
      { id: "op_betray",  mId: 33, ico: "🗡️", name: "Вероломный разрыв пакта",   cost: 50000,  desc: "Рвёт пакты, обрушивая -30% обороны врага (+15 Страха, -10 Кармы)!" }
    ],
    def: [
      { id: "op_barric",  mId: 34, ico: "🧱", name: "Бетонные баррикады",        cost: 85000,  desc: "+25% к обороне выбранного своего района!" },
      { id: "op_snipers", mId: 35, ico: "🎯", name: "Снайперы на крышах",        cost: 120000, desc: "+20% защиты всем твоим районам!" },
      { id: "op_tunnels", mId: 36, ico: "🕳️", name: "Подземные туннели отхода",  cost: 110000, desc: "Снижает потери боевиков при обороне и даёт +1 🌀 Камень Возврата!" },
      { id: "op_turrets", mId: 37, ico: "⚡", name: "Мана-турели у моста",       cost: 160000, desc: "+35% к обороне выбранного своего района (до 160%)!" },
      { id: "op_curfew",  mId: 38, ico: "🚨", name: "Комендантский час",         cost: 75000,  desc: "+15% защиты всех районов и +8 Страха улиц!" },
      { id: "op_patrols", mId: 39, ico: "🏍️", name: "Мобильные патрули",         cost: 100000, desc: "+15% защиты районов и +2 боевика!" },
      { id: "op_hosp",    mId: 40, ico: "🏥", name: "Подпольный госпиталь",      cost: 130000, desc: "Полностью лечит героя (100% HP/MP) и снимает травмы!" },
      { id: "op_stash",   mId: 41, ico: "📦", name: "Тайный оружейный схрон",    cost: 95000,  desc: "+2 ❤️‍🩹 Больших зелья HP и +2 🩸 Сыворотки Берсерка в Сумку боя!" },
      { id: "op_towers",  mId: 42, ico: "🗼", name: "Дозорные вышки",            cost: 90000,  desc: "+18% защиты всем районам и +1 день запаса при нападении ИИ!" },
      { id: "op_checkpt", mId: 43, ico: "🚧", name: "Блокпосты на въездах",      cost: 115000, desc: "+22% защиты выбранного района и +₩45 000 пошлины сразу!" },
      { id: "op_guard",   mId: 44, ico: "🛡️", name: "Элитный караул штаба",      cost: 175000, desc: "+30% защиты всех твоих районов (макс 160%)!" }
    ],
    eco: [
      { id: "op_markets", mId: 45, ico: "🏪", name: "Сбор крыши с рынков",       cost: 0,      desc: "Раз в 2 дня собирает внеочередную дань: +₩75к × число твоих районов!" },
      { id: "op_bauc",    mId: 46, ico: "🔨", name: "Чёрный аукцион трофеев",    cost: 80000,  desc: "Продажа конфиската: +₩180к–₩290к и +30 🪙 Золота (+7 Жары)!" },
      { id: "op_tote",    mId: 47, ico: "🎲", name: "Подпольный тотализатор",    cost: 60000,  desc: "Бои без правил на районе: +₩140к–₩220к!" },
      { id: "op_stones",  mId: 48, ico: "💎", name: "Скупка краденых камней",    cost: 110000, desc: "Покупаешь партию по дешёвке: +18 💎 Магических камней!" },
      { id: "op_gexch",   mId: 49, ico: "🪙", name: "Теневой обменник Золота",   cost: 160000, desc: "Покупка +75 🪙 Золота Системы у подпольных менял!" },
      { id: "op_toll",    mId: 50, ico: "🌉", name: "Пошлина за мосты Хангана",  cost: 0,      desc: "Если контролируешь ≥ 2 района: сбор +₩120 000 за проезд фур!" },
      { id: "op_pawn",    mId: 51, ico: "💍", name: "Подпольный ломбард",        cost: 50000,  desc: "Быстрая перепродажа: +₩115 000 и +15 🪙!" },
      { id: "op_forge",   mId: 52, ico: "⚒️", name: "Кузня гранат (крафт)",      cost: 75000,  desc: "Изготавливает +3 💣 Бомбы Брони и +2 ❄️ Морозных гранаты!" },
      { id: "op_launder", mId: 53, ico: "🧼", name: "Отмывание казны (-Жара)",   cost: 120000, desc: "Снижает Жару Надзора на -28 и очищает следы!" },
      { id: "op_vaultin", mId: 54, ico: "🏦", name: "Положить ₩200к в Общак",    cost: 200000, desc: "Общак банды приносит +4% прибыли КАЖДЫЙ ДЕНЬ!" },
      { id: "op_debts",   mId: 55, ico: "📑", name: "Рейдерский выкуп долгов",   cost: 130000, desc: "Выбиваешь чужие расписки: +₩270 000 (+6 Жары)!" }
    ],
    raid: [
      { id: "op_nware",   mId: 56, ico: "🌙", name: "Ночной грабёж склада",      cost: 55000,  desc: "Тихий налёт: +₩165 000, +20 🪙 и +1 граната (+6 Жары)!" },
      { id: "op_caravan", mId: 57, ico: "🚛", name: "Перехват мана-каравана",    cost: 85000,  desc: "+16 💎 Магических камней и +₩150 000!" },
      { id: "op_den",     mId: 58, ico: "🎰", name: "Налёт на вражеский притон", cost: 70000,  desc: "+₩190 000, +8 Страха и -2 бойца у выбранной банды!" },
      { id: "op_kidnap",  mId: 59, ico: "🕶️", name: "Похищение бухгалтера",      cost: 110000, desc: "Крупный выкуп от врагов: +₩310 000 и +40 🪙 (+10 Жары)!" },
      { id: "op_watch",   mId: 60, ico: "🗡️", name: "Снятие ночного дозора",     cost: 65000,  desc: "-20% обороны выбранного района и -10% HP гарнизона!" },
      { id: "op_truck",   mId: 61, ico: "🚚", name: "Угон мана-грузовика",       cost: 90000,  desc: "+₩220 000 и +2 ❤️‍🩹 Больших зелья HP!" },
      { id: "op_ambrec",  mId: 62, ico: "🥊", name: "Облава на вербовщиков",     cost: 75000,  desc: "Выбивает -5 бойцов у выбранной вражеской банды!" },
      { id: "op_falsefl", mId: 63, ico: "🎭", name: "Налёт под чужим флагом",    cost: 120000, desc: "Стравливает соседей на карте + +₩140 000 БЕЗ роста твоей Жары!" },
      { id: "op_metro",   mId: 64, ico: "🚇", name: "Зачистка туннелей метро",   cost: 80000,  desc: "+₩185 000, +35 🪙 и +10 💎!" },
      { id: "op_port",    mId: 65, ico: "⚓", name: "Рейд на порт Хангана",      cost: 140000, desc: "+₩360 000, +60 🪙 и +2 гранаты (+12 Жары)!" },
      { id: "op_blitz",   mId: 66, ico: "⚡", name: "Двойной ночной блиц",       cost: 150000, desc: "-20% защиты сразу у 2 вражеских районов + +₩240 000!" }
    ],
    siege: [
      { id: "op_artil",   mId: 67, ico: "💥", name: "Артподготовка бомбами",     cost: 130000, desc: "В следующем штурме района враг начинает бой с -20% HP!" },
      { id: "op_nightst", mId: 68, ico: "🌑", name: "Ночной бесшумный штурм",    cost: 95000,  desc: "В следующем штурме ты получаешь +35% боевого Импульса и 100% уворот в 1-м ходу!" },
      { id: "op_flank",   mId: 69, ico: "🏹", name: "Окружение с 2+ районов",    cost: 80000,  desc: "Бонус флангового удара: +15% урона в следующем штурме!" },
      { id: "op_reserve", mId: 70, ico: "📯", name: "Мобилизация резерва",       cost: 110000, desc: "+5 боевиков в банду и +15% урона отряда в штурмах!" },
      { id: "op_warcry",  mId: 71, ico: "🔥", name: "Боевой клич синдиката",     cost: 85000,  desc: "+15% урона твоих атак в следующем штурме и +10 Страха!" },
      { id: "op_blockad", mId: 72, ico: "🚧", name: "Блокада района врага",      cost: 105000, desc: "Отрезанный район теряет -25% защиты и -4 бойца!" },
      { id: "op_brgass",  mId: 73, ico: "🌉", name: "План прорыва через мост",   cost: 90000,  desc: "Снимает штрафы моста и даёт +2 💣 Бомбы Брони!" },
      { id: "op_duel",    mId: 74, ico: "⚔️", name: "Вызов вожака на дуэль",     cost: 70000,  desc: "Деморализует врага: -15% атаки вражеской банды в штурме!" },
      { id: "op_banner",  mId: 75, ico: "🏴", name: "Охота за знаменем",         cost: 100000, desc: "+35% Вон и Золота за следующий захват района!" },
      { id: "op_pillage", mId: 76, ico: "💰", name: "Приказ: Тотальный грабёж",  cost: 75000,  desc: "При захвате района дополнительно +₩180 000 и +50 🪙!" },
      { id: "op_finish",  mId: 77, ico: "☠️", name: "Директива: Зачистка",       cost: 120000, desc: "+20% урона против банд, у которых остался последний район!" }
    ],
    hq: [
      { id: "op_off_rh",  mId: 78, ico: "👔", name: "Назначить Правую Руку",     cost: 250000, desc: "НАВСЕГДА: +12% к ежедневному доходу всех районов карты!" },
      { id: "op_off_sec", mId: 79, ico: "🛡️", name: "Назначить Нач. Охраны",     cost: 250000, desc: "НАВСЕГДА: -15% урона врагов при обороне и +15% защиты районов!" },
      { id: "op_off_spy", mId: 80, ico: "🕵️", name: "Назначить Главу Разведки",  cost: 250000, desc: "НАВСЕГДА: скидка -30% на ВСЕ операции Штаба Войны!" },
      { id: "op_drill",   mId: 81, ico: "🏋️", name: "Тренировка штурмовиков",    cost: 120000, desc: "Усиливает всех твоих боевиков в боях банды (+10% урона отряда навсегда, до 3 раз)!" },
      { id: "op_bonus",   mId: 82, ico: "💵", name: "Выдача премий банде",       cost: 90000,  desc: "+100% боевого духа, +10 Страха и +3 боевика!" },
      { id: "op_exec",    mId: 83, ico: "☠️", name: "Показательная казнь крота", cost: 40000,  desc: "+22 Страха, -5 Кармы и +15% защиты всех районов!" },
      { id: "op_codex",   mId: 84, ico: "📜", name: "Принять Кодекс Улицы",      cost: 180000, desc: "НАВСЕГДА: -20% роста Жары Надзора при операциях банды!" },
      { id: "op_school",  mId: 87, ico: "🥊", name: "Школа новобранцев",         cost: 220000, desc: "НАВСЕГДА: каждый день в банду бесплатно приходит +1 боевик!" },
      { id: "op_armor",   mId: 88, ico: "🦺", name: "Бронежилеты для отряда",    cost: 280000, desc: "НАВСЕГДА: +25% HP всем боевикам банды в уличных боях!" }
    ]
  },

  ensureFields: function(s) {
    if (!s) return;
    if (!s.gangWar108 || typeof s.gangWar108 !== "object") {
      s.gangWar108 = {
        mechs: {},          // { 1..108: true }
        pacts: {},          // { gangId: untilDay }
        officers: { rightHand: false, security: false, spymaster: false },
        vaultWon: 0,        // Общак банды (+4%/день!)
        opsTodayDay: -1,
        opsTodayCount: 0,
        lastMarketTaxDay: -99,
        drillLevel: 0,
        hasCodex: false,
        hasSchool: false,
        hasArmor: false,
        nextAssaultBuffs: { hpDropPct: 0, atkBonusPct: 0, enemyAtkDropPct: 0, bonusLootPct: 0, nightStealth: false, finishBonus: false }
      };
    }
    var w = s.gangWar108;
    if (!w.mechs) w.mechs = {};
    if (!w.pacts) w.pacts = {};
    if (!w.officers) w.officers = { rightHand: false, security: false, spymaster: false };
    if (!w.nextAssaultBuffs) w.nextAssaultBuffs = { hpDropPct: 0, atkBonusPct: 0, enemyAtkDropPct: 0, bonusLootPct: 0, nightStealth: false, finishBonus: false };
    if (w.opsTodayDay !== s.day) { w.opsTodayDay = s.day; w.opsTodayCount = 0; }
  },

  markMech: function(s, id) {
    if (!s || !id) return;
    this.ensureFields(s);
    s.gangWar108.mechs[id] = true;
    this.syncPassiveMechs(s);
  },

  getMechCount: function(s) {
    if (!s || !s.gangWar108 || !s.gangWar108.mechs) return 0;
    return Object.keys(s.gangWar108.mechs).length;
  },

  getCurrentTitle: function(s) {
    var cnt = this.getMechCount(s);
    var cur = this.TITLES[0];
    this.TITLES.forEach(function(t) { if (cnt >= t.need) cur = t; });
    return cur;
  },

  getTitleBonus: function(s) {
    var cnt = this.getMechCount(s);
    var incPct = 0, atkPct = 0;
    if (cnt >= 100) { incPct = 40; atkPct = 22; }
    else if (cnt >= 92) { incPct = 32; atkPct = 18; }
    else if (cnt >= 80) { incPct = 26; atkPct = 14; }
    else if (cnt >= 65) { incPct = 22; atkPct = 12; }
    else if (cnt >= 50) { incPct = 18; atkPct = 10; }
    else if (cnt >= 35) { incPct = 14; atkPct = 8; }
    else if (cnt >= 22) { incPct = 10; atkPct = 6; }
    else if (cnt >= 12) { incPct = 8; atkPct = 4; }
    else if (cnt >= 5)  { incPct = 5; atkPct = 3; }
    else if (cnt >= 1)  { incPct = 3; atkPct = 0; }
    return { incPct: incPct, atkPct: atkPct };
  },

  // Авто-проверка пассивных достижений и титулов (механики 85..108)
  syncPassiveMechs: function(s) {
    if (!s || !s.gangWar108) return;
    var w = s.gangWar108;
    var g = s.gangState;
    if (g) {
      var totalMem = (g.fighters || 0) + (g.namedMembers ? g.namedMembers.length : 0);
      if (totalMem >= 10) w.mechs[85] = true;
      if (totalMem >= 20) w.mechs[86] = true;
    }
    if (SL.core.seoulMap && s.seoulMap24) {
      var myDists = SL.core.seoulMap.getGangDistricts(s, "player");
      var poor = myDists.filter(function(d) { return d.tier === "poor"; }).length;
      var mid  = myDists.filter(function(d) { return d.tier === "mid"; }).length;
      var rich = myDists.filter(function(d) { return d.tier === "rich"; }).length;
      if (myDists.length >= 1) w.mechs[89] = true;
      if (poor >= 4) w.mechs[90] = true;
      if (mid >= 1) w.mechs[91] = true;
      if (mid >= 5) w.mechs[92] = true;
      if (rich >= 1) w.mechs[93] = true;
      if (myDists.length >= 3) w.mechs[94] = true;
      if (myDists.length >= 12) w.mechs[97] = true;
      if (myDists.length >= 24) w.mechs[98] = true;

      var wiped = SL.data.seoulGangs20.filter(function(gg) { return SL.core.seoulMap.getGangDistricts(s, gg.id).length === 0; }).length;
      if (wiped >= 1) w.mechs[77] = true;
      if (wiped >= 3) w.mechs[95] = true;
      if (wiped >= 10) w.mechs[96] = true;
    }
    var cnt = Object.keys(w.mechs).length;
    this.TITLES.forEach(function(t) { if (cnt >= t.need) w.mechs[t.mId] = true; });
  },

  getOpCost: function(s, baseCost) {
    if (!baseCost) return 0;
    this.ensureFields(s);
    var mult = 1.0;
    if (s.gangWar108.officers.spymaster) mult *= 0.70;
    if (this.getMechCount(s) >= 65) mult *= 0.80;
    else if (this.getMechCount(s) >= 12) mult *= 0.90;
    return Math.round((baseCost * mult) / 1000) * 1000;
  },

  // === ЗАПУСК ЛЮБОЙ ИЗ ОПЕРАЦИЙ ШТАБА ВОЙНЫ (1..88) ===
  runOp: function(opId, overrideDistId) {
    var s = SL.core.state.run;
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Штаб Войны")) return;
    this.ensureFields(s);
    if (SL.core.turfAI) SL.core.turfAI.ensureFields(s);
    var w = s.gangWar108, m = s.seoulMap24, g = s.gangState;

    // Находим операцию
    var op = null;
    Object.keys(this.OPS).forEach(function(cat) {
      var found = SL.core.gangWar108.OPS[cat].find(function(x) { return x.id === opId; });
      if (found) op = found;
    });
    if (!op) return;

    // Лимит 4 операции в день (кроме назначения постоянных офицеров и общака)
    var isPermanent = (opId === "op_off_rh" || opId === "op_off_sec" || opId === "op_off_spy" || opId === "op_codex" || opId === "op_school" || opId === "op_armor" || opId === "op_vaultin");
    if (!isPermanent && w.opsTodayCount >= 4) {
      SL.ui.toast("⏳ Лимит Штаба Войны: 4 операции в день! Приходи завтра.", "warn");
      return;
    }

    var cost = this.getOpCost(s, op.cost);
    if (cost > 0 && s.won < cost) {
      if (SL.core.bankPlus) SL.core.bankPlus.promptTakeLoan(cost, op.name);
      else SL.ui.toast("Не хватает ₩" + cost.toLocaleString("ru-RU") + "!", "danger");
      return;
    }

    var distId = overrideDistId || (SL.core.seoulMap ? SL.core.seoulMap._selectedDist : "d_guro");
    var dist = SL.core.seoulMap ? SL.core.seoulMap.getDistrictById(distId) : null;
    var ownerId = (m && m.owners && dist) ? m.owners[dist.id] : null;
    var ownerG = ownerId ? SL.core.seoulMap.getGangById(ownerId) : null;
    var isEnemyDist = !!(dist && ownerId && ownerId !== "player");
    var cfg = (SL.core.gangsV2 && SL.core.gangsV2.getLevelCfg) ? SL.core.gangsV2.getLevelCfg(g.level || 1) : { maxFighters: 20 };

    // Спец-проверки до списания денег
    if (opId === "op_off_rh" && w.officers.rightHand) { SL.ui.toast("Правая Рука уже назначен!", "warn"); return; }
    if (opId === "op_off_sec" && w.officers.security) { SL.ui.toast("Начальник Охраны уже назначен!", "warn"); return; }
    if (opId === "op_off_spy" && w.officers.spymaster) { SL.ui.toast("Глава Разведки уже назначен!", "warn"); return; }
    if (opId === "op_codex" && w.hasCodex) { SL.ui.toast("Кодекс Улицы уже принят!", "warn"); return; }
    if (opId === "op_school" && w.hasSchool) { SL.ui.toast("Школа новобранцев уже построена!", "warn"); return; }
    if (opId === "op_armor" && w.hasArmor) { SL.ui.toast("Бронежилеты уже выданы отряду!", "warn"); return; }
    if (opId === "op_drill" && w.drillLevel >= 3) { SL.ui.toast("Штурмовики уже на макс. уровне (3/3)!", "warn"); return; }
    if (opId === "op_markets" && (s.day - w.lastMarketTaxDay) < 2) { SL.ui.toast("Сбор крыши с рынков доступен раз в 2 дня!", "warn"); return; }
    if (opId === "op_markets" && SL.core.seoulMap.getPlayerDistrictCount(s) < 1) { SL.ui.toast("Сначала захвати хотя бы 1 район на карте Сеула!", "warn"); return; }
    if (opId === "op_toll" && SL.core.seoulMap.getPlayerDistrictCount(s) < 2) { SL.ui.toast("Для пошлины на мостах нужно ≥ 2 своих района!", "warn"); return; }
    if (opId === "op_ultim") {
      if (!isEnemyDist) { SL.ui.toast("Выбери на карте ВРАЖЕСКИЙ район для ультиматума!", "warn"); return; }
      var chkU = SL.core.seoulMap.canPlayerAttackDistrict(s, dist.id);
      if (!chkU.ok) { SL.ui.toast("🚫 " + chkU.reason, "warn"); return; }
      if ((g.level || 1) < ((ownerG ? ownerG.lv : 1) + 2)) {
        SL.ui.toast("👑 Ультиматум работает, только если уровень твоей банды выше врага минимум на +2 (у тебя Ур." + (g.level || 1) + ", у врага Ур." + (ownerG ? ownerG.lv : 1) + ")!", "danger");
        return;
      }
    }

    // Списание и счётчик
    if (cost > 0) s.won -= cost;
    if (!isPermanent) w.opsTodayCount += 1;
    if (!s.inventory) s.inventory = {};
    var heatAdd = function(val) {
      var adj = w.hasCodex ? Math.max(1, Math.round(val * 0.8)) : val;
      g.heat = Math.min(100, (g.heat || 0) + adj);
    };
    var msg = op.ico + " " + op.name + " выполнена!";

    // Выполнение конкретной механики!
    switch (opId) {
      case "op_mole":
        if (isEnemyDist) m.defense[dist.id] = Math.max(20, (m.defense[dist.id] || 60) - 15);
        msg = "🐀 Крот внедрён: оборона " + (dist ? dist.name : "района") + " снижена на -15%!";
        break;
      case "op_wiretap":
        w.nextAssaultBuffs.enemyAtkDropPct = Math.min(30, (w.nextAssaultBuffs.enemyAtkDropPct || 0) + 12);
        msg = "📡 Прослушка: -12% урона вражеских банд в следующем бою!";
        break;
      case "op_convoys":
        var wC = 110000 + Math.floor(Math.random() * 70000);
        s.won += wC; s.gold += 15;
        msg = "🗺️ Перехвачен конвой: +₩" + wC.toLocaleString("ru-RU") + " и +15 🪙!";
        break;
      case "op_weak":
        var avail = SL.data.seoulDistricts24.filter(function(dd) { return SL.core.seoulMap.canPlayerAttackDistrict(s, dd.id).ok; });
        if (avail.length) {
          avail.sort(function(a, b) {
            var ga = SL.core.seoulMap.getGangById(m.owners[a.id]);
            var gb = SL.core.seoulMap.getGangById(m.owners[b.id]);
            return ((ga ? ga.lv : 5) - (gb ? gb.lv : 5));
          });
          SL.core.seoulMap._selectedDist = avail[0].id;
          msg = "🔎 Найден слабейший сосед: «" + avail[0].name + "» выделен на карте!";
        }
        break;
      case "op_vault":
        var wV = 150000 + Math.floor(Math.random() * 90000);
        s.won += wV; heatAdd(6);
        msg = "💼 Вскрыта чёрная касса врага: +₩" + wV.toLocaleString("ru-RU") + "!";
        break;
      case "op_disinfo":
        if (isEnemyDist) m.defense[dist.id] = Math.max(20, (m.defense[dist.id] || 60) - 10);
        m.lastPlayerAttackedDay = s.day;
        msg = "🎭 Дезинформация сработала: враги перебросили силы впустую!";
        break;
      case "op_courier":
        s.won += 95000; s.inventory.g_flash = (s.inventory.g_flash || 0) + 1;
        msg = "📨 Курьер перехвачен: +₩95 000 и +1 ⬜ Ослепляющая граната!";
        break;
      case "op_dossier":
        w.nextAssaultBuffs.atkBonusPct = Math.min(35, (w.nextAssaultBuffs.atkBonusPct || 0) + 10);
        msg = "📁 Досье изучено: +10% твоего урона в следующем штурме района!";
        break;
      case "op_drone":
        SL.core.seoulMap.getGangDistricts(s, "player").forEach(function(pd) { m.defense[pd.id] = Math.min(160, (m.defense[pd.id] || 70) + 10); });
        if (isEnemyDist) m.defense[dist.id] = Math.max(20, (m.defense[dist.id] || 60) - 10);
        msg = "🛸 Дрон-скан: +10% защиты твоих районов и -10% у цели!";
        break;
      case "op_purge":
        g.fear = Math.min(100, (g.fear || 0) + 10);
        SL.core.seoulMap.getGangDistricts(s, "player").forEach(function(pd) { m.defense[pd.id] = Math.min(160, (m.defense[pd.id] || 70) + 15); });
        msg = "🔍 Чистка рядов: +10 Страха и +15% обороны всех твоих районов!";
        break;
      case "op_counter":
        g.heat = Math.max(0, (g.heat || 0) - 12);
        msg = "🛡️ Контрразведка: каналы зачищены, -12 Жары Надзора!";
        break;

      // Диверсии
      case "op_depot":
        if (isEnemyDist) {
          m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 25);
          if (m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 3);
        }
        heatAdd(6);
        msg = "💥 Склады взорваны: -25% обороны и -3 бойца у врага!";
        break;
      case "op_poison":
        w.nextAssaultBuffs.hpDropPct = Math.min(35, (w.nextAssaultBuffs.hpDropPct || 0) + 15);
        heatAdd(5);
        msg = "🧪 Припасы отравлены: враг начнёт следующий штурм с -15% HP!";
        break;
      case "op_bikes":
        if (isEnemyDist) {
          m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 15);
          if (m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 2);
        }
        msg = "🏍️ Транспорт врага выведен из строя (-15% защ., -2 бойца)!";
        break;
      case "op_club":
        if (isEnemyDist) m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 20);
        g.fear = Math.min(100, (g.fear || 0) + 10); heatAdd(8);
        msg = "🔥 Притон врага полыхает: +10 Страха и -20% обороны!";
        break;
      case "op_jammer":
        w.nextAssaultBuffs.enemyAtkDropPct = Math.min(30, (w.nextAssaultBuffs.enemyAtkDropPct || 0) + 12);
        msg = "📵 Связь заглушена: -12% атаки врага в следующем штурме!";
        break;
      case "op_bridge":
        if (dist && ownerId === "player") m.defense[dist.id] = Math.min(160, (m.defense[dist.id] || 70) + 30);
        else SL.core.seoulMap.getGangDistricts(s, "player").forEach(function(pd) { m.defense[pd.id] = Math.min(160, (m.defense[pd.id] || 70) + 20); });
        msg = "🌉 Мост заминирован: +30% обороны на переправе!";
        break;
      case "op_armory":
        s.inventory.g_shred = (s.inventory.g_shred || 0) + 2;
        s.inventory.g_flash = (s.inventory.g_flash || 0) + 2;
        msg = "💣 Арсенал обчищен: +2 Бомбы Брони и +2 Ослепляющие гранаты в Сумку!";
        break;
      case "op_convoy":
        s.won += 240000; s.gold += 35; heatAdd(8);
        if (isEnemyDist && m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 2);
        msg = "🚚 Конвой разгромлен: +₩240 000 и +35 🪙!";
        break;
      case "op_safe":
        s.won += 195000; s.gold += 25; heatAdd(5);
        msg = "🔐 Сейф капо взломан: +₩195 000 и +25 🪙!";
        break;
      case "op_recruit":
        if (isEnemyDist && m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 4);
        msg = "🚫 Вербовка врага сорвана: -4 бойца у выбранной банды!";
        break;
      case "op_smoke":
        s.inventory.g_smoke = (s.inventory.g_smoke || 0) + 2;
        w.nextAssaultBuffs.hpDropPct = Math.min(35, (w.nextAssaultBuffs.hpDropPct || 0) + 10);
        msg = "💨 +2 Дымовые шашки и -10% HP врага при следующем штурме!";
        break;

      // Дипломатия
      case "op_pact":
        if (isEnemyDist) {
          w.pacts[ownerId] = s.day + 7;
          if (m.pendingDefense && m.pendingDefense.attackerId === ownerId) m.pendingDefense = null;
          msg = "🤝 Пакт о ненападении с «" + (ownerG ? ownerG.name : "бандой") + "» до Дня " + (s.day + 7) + "!";
        }
        break;
      case "op_bribe":
        if (isEnemyDist) m.defense[dist.id] = Math.max(10, (m.defense[dist.id] || 60) - 35);
        w.nextAssaultBuffs.hpDropPct = Math.min(35, (w.nextAssaultBuffs.hpDropPct || 0) + 15);
        msg = "💵 Капо подкуплен: -35% обороны района и -15% HP гарнизона!";
        break;
      case "op_poach":
        if (isEnemyDist && m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 3);
        g.fighters = Math.min(cfg.maxFighters, (g.fighters || 0) + 3);
        msg = "🧲 Переманили +3 боевика от вражеской банды!";
        break;
      case "op_provoke":
        if (SL.core.turfAI && SL.core.turfAI.tickDailyAI) {
          SL.core.turfAI.tickDailyAI(s);
          msg = "🧨 Провокация сработала! На карте Сеула вспыхнула живая стычка чужих банд!";
        }
        break;
      case "op_neutral":
        if (m.pendingDefense) m.pendingDefense = null;
        g.heat = Math.max(0, (g.heat || 0) - 8);
        msg = "🕊️ Нейтралитет куплен: угроза штурма снята, -8 Жары!";
        break;
      case "op_ransom":
        g.fighters = Math.min(cfg.maxFighters, (g.fighters || 0) + 4);
        s.hp = s.maxHp;
        msg = "⛓️ Выкуплены +4 бойца, HP героя восстановлено до 100%!";
        break;
      case "op_border":
        SL.core.seoulMap.getGangDistricts(s, "player").forEach(function(pd) { m.defense[pd.id] = Math.min(160, (m.defense[pd.id] || 70) + 20); });
        msg = "📜 Границы закреплены: +20% защиты всем твоим районам!";
        break;
      case "op_coalit":
        if (SL.core.greatClansCore) {
          var targetCl = (s.clanState && s.clanState.patronId) ? s.clanState.patronId : "clan_dragon";
          SL.core.greatClansCore.addClanRep(s, targetCl, 10);
          if (isEnemyDist) m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 20);
          msg = "🐉 Союз укреплён: +10 Уважения Клану и -20% обороны врага!";
        }
        break;
      case "op_blackml":
        s.won += 230000;
        if (isEnemyDist) m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 15);
        msg = "📸 Шантаж сработал: главарь откупился на +₩230 000!";
        break;
      case "op_ultim":
        m.owners[dist.id] = "player";
        m.defense[dist.id] = 65 + (g.level || 1) * 10;
        g.fear = Math.min(100, (g.fear || 0) + 12);
        if (SL.core.balance100) SL.core.balance100.markMajorCaptureNow(s);
        m.lastWarFeed.unshift("Д" + s.day + ": 👑 «" + (ownerG ? ownerG.name : "Банда") + "» сдала " + dist.name + " без боя по твоему Ультиматуму!");
        msg = "👑 УЛЬТИМАТУМ ПРИНЯТ! Район «" + dist.name + "» перешёл к тебе БЕЗ БОЯ!";
        break;
      case "op_betray":
        w.pacts = {};
        if (isEnemyDist) m.defense[dist.id] = Math.max(10, (m.defense[dist.id] || 60) - 30);
        g.fear = Math.min(100, (g.fear || 0) + 15);
        s.karma = Math.max(-100, (s.karma || 0) - 10);
        msg = "🗡️ Пакты разорваны: -30% обороны цели, +15 Страха!";
        break;

      // Оборона
      case "op_barric":
      case "op_turrets":
      case "op_checkpt":
        var addD = opId === "op_turrets" ? 35 : (opId === "op_barric" ? 25 : 22);
        if (dist && ownerId === "player") m.defense[dist.id] = Math.min(160, (m.defense[dist.id] || 70) + addD);
        else SL.core.seoulMap.getGangDistricts(s, "player").forEach(function(pd) { m.defense[pd.id] = Math.min(160, (m.defense[pd.id] || 70) + Math.round(addD * 0.7)); });
        if (opId === "op_checkpt") s.won += 45000;
        msg = op.ico + " Укрепления возведены (+" + addD + "% защиты)!";
        break;
      case "op_snipers":
      case "op_curfew":
      case "op_patrols":
      case "op_towers":
      case "op_guard":
        var allAdd = opId === "op_guard" ? 30 : (opId === "op_snipers" ? 20 : (opId === "op_towers" ? 18 : 15));
        SL.core.seoulMap.getGangDistricts(s, "player").forEach(function(pd) { m.defense[pd.id] = Math.min(160, (m.defense[pd.id] || 70) + allAdd); });
        if (opId === "op_patrols") g.fighters = Math.min(cfg.maxFighters, (g.fighters || 0) + 2);
        if (opId === "op_curfew") g.fear = Math.min(100, (g.fear || 0) + 8);
        if (opId === "op_towers" && m.pendingDefense) m.pendingDefense.dueDay += 1;
        msg = op.ico + " Оборона всех твоих районов усилена на +" + allAdd + "%!";
        break;
      case "op_tunnels":
        s.inventory.return_stone = (s.inventory.return_stone || 0) + 1;
        msg = "🕳️ Туннели прорыты: +1 🌀 Камень Возврата в Сумку боя!";
        break;
      case "op_hosp":
        s.hp = s.maxHp; s.mp = s.maxMp; s.injuries = [];
        msg = "🏥 Подпольный госпиталь: 100% HP/MP и все травмы вылечены!";
        break;
      case "op_stash":
        s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 2;
        s.inventory.p_berserk = (s.inventory.p_berserk || 0) + 2;
        msg = "📦 Схрон открыт: +2 Больших зелья HP и +2 Сыворотки Берсерка!";
        break;

      // Экономика и Общак
      case "op_markets":
        var mPay = SL.core.seoulMap.getPlayerDistrictCount(s) * 75000;
        s.won += mPay; w.lastMarketTaxDay = s.day;
        msg = "🏪 Внеочередная дань с рынков: +₩" + mPay.toLocaleString("ru-RU") + "!";
        break;
      case "op_bauc":
        var baW = 180000 + Math.floor(Math.random() * 110000);
        s.won += baW; s.gold += 30; heatAdd(7);
        msg = "🔨 Чёрный аукцион: +₩" + baW.toLocaleString("ru-RU") + " и +30 🪙!";
        break;
      case "op_tote":
        var ttW = 140000 + Math.floor(Math.random() * 80000);
        s.won += ttW;
        msg = "🎲 Выручка тотализатора: +₩" + ttW.toLocaleString("ru-RU") + "!";
        break;
      case "op_stones":
        s.stones = (s.stones || 0) + 18;
        msg = "💎 Куплено +18 Магических камней!";
        break;
      case "op_gexch":
        s.gold += 75;
        msg = "🪙 Обменено +75 Золота Системы!";
        break;
      case "op_toll":
        s.won += 120000; w.lastMarketTaxDay = s.day;
        msg = "🌉 Пошлина на мостах Хангана: +₩120 000!";
        break;
      case "op_pawn":
        s.won += 115000; s.gold += 15;
        msg = "💍 Выручка ломбарда: +₩115 000 и +15 🪙!";
        break;
      case "op_forge":
        s.inventory.g_shred = (s.inventory.g_shred || 0) + 3;
        s.inventory.g_frost = (s.inventory.g_frost || 0) + 2;
        msg = "⚒️ Кузня выдала +3 Бомбы Брони и +2 Морозных гранаты!";
        break;
      case "op_launder":
        g.heat = Math.max(0, (g.heat || 0) - 28);
        msg = "🧼 Казна отмыта: Жара Надзора снижена на -28!";
        break;
      case "op_vaultin":
        w.vaultWon = (w.vaultWon || 0) + 200000;
        msg = "🏦 В Общак банды положено ₩200 000 (всего: ₩" + w.vaultWon.toLocaleString("ru-RU") + ", +4%/день)!";
        break;
      case "op_debts":
        s.won += 270000; heatAdd(6);
        msg = "📑 Выбито по распискам: +₩270 000!";
        break;

      // Ночные налёты
      case "op_nware":
        s.won += 165000; s.gold += 20; s.inventory.g_flash = (s.inventory.g_flash || 0) + 1; heatAdd(6);
        msg = "🌙 Ночной склад обчищен: +₩165 000, +20 🪙 и +1 граната!";
        break;
      case "op_caravan":
        s.stones = (s.stones || 0) + 16; s.won += 150000; heatAdd(7);
        msg = "🚛 Караван перехвачен: +16 💎 и +₩150 000!";
        break;
      case "op_den":
        s.won += 190000; g.fear = Math.min(100, (g.fear || 0) + 8); heatAdd(6);
        if (isEnemyDist && m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 2);
        msg = "🎰 Притон взят: +₩190 000 и +8 Страха!";
        break;
      case "op_kidnap":
        s.won += 310000; s.gold += 40; heatAdd(10);
        msg = "🕶️ Выкуп получен: +₩310 000 и +40 🪙!";
        break;
      case "op_watch":
        if (isEnemyDist) m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 20);
        w.nextAssaultBuffs.hpDropPct = Math.min(35, (w.nextAssaultBuffs.hpDropPct || 0) + 10);
        msg = "🗡️ Дозоры сняты: -20% обороны и -10% HP врага!";
        break;
      case "op_truck":
        s.won += 220000; s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 2; heatAdd(7);
        msg = "🚚 Грузовик угнан: +₩220 000 и +2 Больших зелья HP!";
        break;
      case "op_ambrec":
        if (isEnemyDist && m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 5);
        msg = "🥊 Вербовщики врага разбиты: -5 бойцов у цели!";
        break;
      case "op_falsefl":
        s.won += 140000;
        if (SL.core.turfAI && SL.core.turfAI.tickDailyAI) SL.core.turfAI.tickDailyAI(s);
        msg = "🎭 Налёт под чужим флагом: +₩140 000 (0 Жары) и война между соседями!";
        break;
      case "op_metro":
        s.won += 185000; s.gold += 35; s.stones = (s.stones || 0) + 10; heatAdd(6);
        msg = "🚇 Туннели зачищены: +₩185 000, +35 🪙 и +10 💎!";
        break;
      case "op_port":
        s.won += 360000; s.gold += 60; s.inventory.g_shred = (s.inventory.g_shred || 0) + 2; heatAdd(12);
        msg = "⚓ Порт Хангана взят на абордаж: +₩360 000, +60 🪙 и +2 Бомбы!";
        break;
      case "op_blitz":
        s.won += 240000; heatAdd(9);
        SL.data.seoulDistricts24.filter(function(dd) { return m.owners[dd.id] !== "player"; }).slice(0, 2).forEach(function(dd) {
          m.defense[dd.id] = Math.max(15, (m.defense[dd.id] || 60) - 20);
        });
        msg = "⚡ Двойной блиц: +₩240 000 и -20% защиты у 2 районов врага!";
        break;

      // Штурм
      case "op_artil":
        w.nextAssaultBuffs.hpDropPct = Math.min(35, (w.nextAssaultBuffs.hpDropPct || 0) + 20);
        msg = "💥 Артподготовка готова: -20% HP врага в следующем штурме!";
        break;
      case "op_nightst":
        w.nextAssaultBuffs.nightStealth = true;
        msg = "🌑 Ночной штурм готов: +35% Импульса и 100% уворот в 1-м ходу!";
        break;
      case "op_flank":
      case "op_warcry":
        w.nextAssaultBuffs.atkBonusPct = Math.min(35, (w.nextAssaultBuffs.atkBonusPct || 0) + 15);
        if (opId === "op_warcry") g.fear = Math.min(100, (g.fear || 0) + 10);
        msg = op.ico + " +15% твоего урона в следующем штурме района!";
        break;
      case "op_reserve":
        g.fighters = Math.min(cfg.maxFighters, (g.fighters || 0) + 5);
        w.nextAssaultBuffs.atkBonusPct = Math.min(35, (w.nextAssaultBuffs.atkBonusPct || 0) + 10);
        msg = "📯 Резерв прибыл: +5 боевиков и +10% урона в штурме!";
        break;
      case "op_blockad":
        if (isEnemyDist) {
          m.defense[dist.id] = Math.max(15, (m.defense[dist.id] || 60) - 25);
          if (m.gangStats[ownerId]) m.gangStats[ownerId].members = Math.max(8, m.gangStats[ownerId].members - 4);
        }
        msg = "🚧 Блокада района: -25% защиты и -4 бойца у цели!";
        break;
      case "op_brgass":
        s.inventory.g_shred = (s.inventory.g_shred || 0) + 2;
        msg = "🌉 План прорыва моста готов (+2 Бомбы Брони)!";
        break;
      case "op_duel":
        w.nextAssaultBuffs.enemyAtkDropPct = Math.min(30, (w.nextAssaultBuffs.enemyAtkDropPct || 0) + 15);
        msg = "⚔️ Вожак врага деморализован: -15% атаки в следующем штурме!";
        break;
      case "op_banner":
        w.nextAssaultBuffs.bonusLootPct = Math.min(80, (w.nextAssaultBuffs.bonusLootPct || 0) + 35);
        msg = "🏴 Охота за знаменем: +35% Вон и Золота за следующий захват!";
        break;
      case "op_pillage":
        w.nextAssaultBuffs.bonusLootPct = Math.min(80, (w.nextAssaultBuffs.bonusLootPct || 0) + 40);
        msg = "💰 Тотальный грабёж: +40% трофеев при следующем захвате!";
        break;
      case "op_finish":
        w.nextAssaultBuffs.finishBonus = true;
        msg = "☠️ Директива «Зачистка»: +20% урона против последнего района врага!";
        break;

      // Кадры и Офицеры
      case "op_off_rh":  w.officers.rightHand = true; msg = "👔 Правая Рука назначен: +12% дохода районов НАВСЕГДА!"; break;
      case "op_off_sec": w.officers.security = true;  msg = "🛡️ Нач. Охраны назначен: -15% урона врагов при обороне НАВСЕГДА!"; break;
      case "op_off_spy": w.officers.spymaster = true; msg = "🕵️ Глава Разведки назначен: -30% цены всех операций НАВСЕГДА!"; break;
      case "op_drill":   w.drillLevel = Math.min(3, (w.drillLevel || 0) + 1); msg = "🏋️ Штурмовики обучены (Ур." + w.drillLevel + "/3): +10% урона отряда!"; break;
      case "op_bonus":   g.fear = Math.min(100, (g.fear || 0) + 10); g.fighters = Math.min(cfg.maxFighters, (g.fighters || 0) + 3); msg = "💵 Премии выданы: +3 боевика и +10 Страха!"; break;
      case "op_exec":    g.fear = Math.min(100, (g.fear || 0) + 22); s.karma = Math.max(-100, (s.karma || 0) - 5); msg = "☠️ Предатель казнён: +22 Страха!"; break;
      case "op_codex":   w.hasCodex = true; msg = "📜 Кодекс Улицы принят: -20% роста Жары НАВСЕГДА!"; break;
      case "op_school":  w.hasSchool = true; msg = "🥊 Школа новобранцев открыта: +1 боевик бесплатно каждый день!"; break;
      case "op_armor":   w.hasArmor = true; msg = "🦺 Бронежилеты выданы: +25% HP всем боевикам в войнах!"; break;
    }

    this.markMech(s, op.mId);
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.addLog("sys", "⚔️ [ШТАБ ВОЙНЫ] " + msg);
    SL.ui.toast(msg, "gold");
    SL.core.state.saveRun();
    if (document.getElementById("modal-box") && document.getElementById("modal-box").textContent.indexOf("ШТАБ ВОЙНЫ БАНД") !== -1) {
      this.openWarHQModal();
    }
    SL.ui.render();
  },

  withdrawVault: function() {
    var s = SL.core.state.run;
    if (!s || !s.gangWar108 || !(s.gangWar108.vaultWon > 0)) return;
    var amt = s.gangWar108.vaultWon;
    s.won += amt;
    s.gangWar108.vaultWon = 0;
    SL.ui.toast("🏦 Снято из Общака: +₩" + amt.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.openWarHQModal();
    SL.ui.render();
  },

  tickDailyWar108: function(s) {
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
    this.ensureFields(s);
    var w = s.gangWar108, g = s.gangState;

    // Общак банды приносит +4% прибыли каждый день!
    if (w.vaultWon > 0) {
      var profit = Math.round((w.vaultWon * 0.04) / 1000) * 1000;
      if (profit > 0) {
        w.vaultWon += profit;
        SL.core.state.addLog("good", "🏦 [ОБЩАК БАНДЫ] Проценты +₩" + profit.toLocaleString("ru-RU") + " (в Общаке: ₩" + w.vaultWon.toLocaleString("ru-RU") + ").");
      }
    }

    // Школа новобранцев: +1 боевик каждый день!
    if (w.hasSchool) {
      var cfg = (SL.core.gangsV2 && SL.core.gangsV2.getLevelCfg) ? SL.core.gangsV2.getLevelCfg(g.level || 1) : { maxFighters: 20 };
      if ((g.fighters || 0) < cfg.maxFighters) g.fighters = (g.fighters || 0) + 1;
    }

    // Удаляем истёкшие пакты о ненападении
    Object.keys(w.pacts).forEach(function(gid) {
      if (s.day > w.pacts[gid]) delete w.pacts[gid];
    });
    this.syncPassiveMechs(s);
  },

  // === МОДАЛЬНОЕ ОКНО «⚔️ ШТАБ ВОЙНЫ БАНД (X/108 МЕХАНИК)» ===
  openWarHQModal: function(tabId) {
    var s = SL.core.state.run;
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Штаб Войны")) return;
    this.ensureFields(s);
    this.syncPassiveMechs(s);
    if (tabId) this._tab = tabId;

    var w = s.gangWar108;
    var cnt = this.getMechCount(s);
    var titleObj = this.getCurrentTitle(s);
    var selD = SL.core.seoulMap ? SL.core.seoulMap.getDistrictById(SL.core.seoulMap._selectedDist) : null;
    var selOw = (selD && s.seoulMap24) ? SL.core.seoulMap.getGangById(s.seoulMap24.owners[selD.id]) : null;
    var self = this;

    var tabsHtml = '<div class="gw108-tabs">' + this.CATEGORIES.map(function(c) {
      return '<button class="chip ' + (self._tab === c.id ? "active" : "") + '" onclick="SL.core.gangWar108.openWarHQModal(\'' + c.id + '\')">' + c.ico + ' ' + c.lbl + '</button>';
    }).join("") + '</div>';

    var bodyHtml = "";
    if (this._tab === "codex") {
      // Полный реестр всех 108 механик + 10 Титулов Подполья!
      var titlesHtml = this.TITLES.map(function(t) {
        var unl = cnt >= t.need;
        return '<div class="salary-step-row ' + (titleObj.mId === t.mId ? "cur-step" : (unl ? "done-step" : "")) + '">' +
          '<span>' + t.ico + ' <b>' + t.name + '</b> (' + t.need + ' мех.)</span>' +
          '<span style="font-size:10.5px;color:' + (unl ? "#6ee7b7" : "#94a3b8") + ';">' + t.bonus + '</span>' +
        '</div>';
      }).join("");
      var chips108 = this.MECH_NAMES.map(function(nm, idx) {
        var done = !!w.mechs[idx + 1];
        return '<span class="gw108-mchip ' + (done ? "done" : "") + '">' + (done ? "✔ " : "") + nm + '</span>';
      }).join("");
      bodyHtml =
        '<div class="sys-title"><span class="txt-gold">👑 10 Титулов Подполья (Бонусы)</span></div>' +
        '<div class="stack" style="gap:4px;">' + titlesHtml + '</div>' +
        '<div class="sys-title"><span class="txt-accent">📋 Трекер всех 108 механик (' + cnt + '/108)</span></div>' +
        '<div class="gw108-mech-grid">' + chips108 + '</div>';
    } else if (this._tab === "map") {
      var myDists = SL.core.seoulMap ? SL.core.seoulMap.getGangDistricts(s, "player") : [];
      var wiped = SL.data.seoulGangs20.filter(function(gg) { return SL.core.seoulMap.getGangDistricts(s, gg.id).length === 0; }).length;
      var activePacts = Object.keys(w.pacts).map(function(gid) {
        var gg = SL.core.seoulMap.getGangById(gid);
        return (gg ? (gg.ico + " " + gg.name) : gid) + " (до Д" + w.pacts[gid] + ")";
      });
      bodyHtml =
        '<div class="card stack" style="gap:5px;">' +
          '<div class="row-between"><b>🗺️ Прогресс завоевания Сеула</b><span class="pill pill-gold">' + myDists.length + '/24 р-н</span></div>' +
          '<div style="font-size:11.5px;">Выбитых банд: <b class="txt-danger">' + wiped + '/20</b> • Активные пакты: <b>' + (activePacts.length ? activePacts.join(", ") : "нет") + '</b></div>' +
          '<div class="txt-dim" style="font-size:11px;">Захватывай Бедные → Средние → Богатые районы, чтобы открыть все 10 вех завоевания (механики №89–98)!</div>' +
        '</div>' +
        '<div class="gw108-mech-grid">' + this.MECH_NAMES.slice(88, 98).map(function(nm, i) {
          var done = !!w.mechs[89 + i];
          return '<span class="gw108-mchip ' + (done ? "done" : "") + '">' + (done ? "✔ " : "") + nm + '</span>';
        }).join("") + '</div>';
    } else {
      var extraTop = "";
      if (this._tab === "eco") {
        extraTop = '<div class="card row-between" style="border-color:#fde047;"><div><b>🏦 Общак банды (+4%/день):</b> <span class="txt-gold">₩' + (w.vaultWon || 0).toLocaleString("ru-RU") + '</span></div>' +
          (w.vaultWon > 0 ? '<button class="chip active" onclick="SL.core.gangWar108.withdrawVault()">Снять всё</button>' : '') + '</div>';
      } else if (this._tab === "hq") {
        extraTop = '<div class="gw108-officer-grid">' +
          '<div class="gw108-officer-box ' + (w.officers.rightHand ? "is-hired" : "") + '">👔 Правая Рука<br><b>' + (w.officers.rightHand ? "✔ +12% ₩" : "Свободно") + '</b></div>' +
          '<div class="gw108-officer-box ' + (w.officers.security ? "is-hired" : "") + '">🛡️ Нач. Охраны<br><b>' + (w.officers.security ? "✔ -15% враг" : "Свободно") + '</b></div>' +
          '<div class="gw108-officer-box ' + (w.officers.spymaster ? "is-hired" : "") + '">🕵️ Разведка<br><b>' + (w.officers.spymaster ? "✔ -30% цен" : "Свободно") + '</b></div>' +
        '</div>';
      }
      var list = this.OPS[this._tab] || [];
      bodyHtml = extraTop + '<div class="stack" style="gap:6px;">' + list.map(function(op) {
        var done = !!w.mechs[op.mId];
        var realCost = self.getOpCost(s, op.cost);
        return '<div class="gw108-op-card ' + (done ? "op-done" : "") + '">' +
          '<div class="row-between"><b>' + op.ico + ' ' + op.name + '</b><span class="pill ' + (done ? "pill-gold" : "") + '">№' + op.mId + (done ? " ✔" : "") + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + op.desc + '</div>' +
          '<button class="btn ' + (realCost === 0 ? "btn-success-ui" : "btn-danger") + '" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.gangWar108.runOp(\'' + op.id + '\')">' +
            (realCost > 0 ? ("⚡ Выполнить (-₩" + realCost.toLocaleString("ru-RU") + ")") : "⚡ Выполнить (Бесплатно)") +
          '</button>' +
        '</div>';
      }).join("") + '</div>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ⚔️ ШТАБ ВОЙНЫ БАНД • ' + cnt + '/108 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:11.5px;padding:8px 10px !important;">' +
          '<span>' + titleObj.ico + ' <b>' + titleObj.name + '</b></span>' +
          '<span>Операций: <b class="txt-gold">' + (w.opsTodayCount || 0) + '/4</b></span>' +
          '<span>Цель: <b class="txt-accent">' + (selD ? selD.name : "—") + '</b></span>' +
        '</div>' +
        tabsHtml +
        bodyHtml +
      '</div>'
    );
  }
};

// ==========================================
// 4. ПОДКЛЮЧЕНИЕ ХУКОВ v1.1.4 (ФИКС КРАША + 108 МЕХАНИК + ОФИЦЕРЫ + ПАКТЫ)
// ==========================================
(function() {
  // 1. ЖЕЛЕЗНЫЙ САНИТАЙЗЕР БОЯ ПЕРЕД КАЖДЫМ РЕНДЕРОМ И СОХРАНЕНИЕМ (0 КРАШЕЙ toLocaleString!)
  var origRender114 = SL.ui.render;
  SL.ui.render = function() {
    if (SL.core.state && SL.core.state.run) {
      SL.core.combatSanitizer114.fixAll(SL.core.state.run);
    }
    return origRender114.call(this);
  };

  var origSave114 = SL.core.state.saveRun;
  SL.core.state.saveRun = function() {
    if (this.run) SL.core.combatSanitizer114.fixAll(this.run);
    return origSave114.call(this);
  };

  // 2. Миграция и ежедневный тик 108 механик
  var origMig114 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig114.call(this, raw);
    SL.core.gangWar108.ensureFields(s);
    SL.core.gangWar108.syncPassiveMechs(s);
    SL.core.combatSanitizer114.fixAll(s);
    s.version = "1.1.4";
    return s;
  };

  var origNewDay114 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay114.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.gangWar108.tickDailyWar108(s);
    }
  };

  // 3. Применение баффов Штаба Войны (артподготовка, ночной штурм, фланги, дуэль, офицеры, титулы) в ШТУРМЕ РАЙОНА!
  if (SL.core.seoulMap && SL.core.seoulMap.attackDistrict) {
    var origAtk114 = SL.core.seoulMap.attackDistrict;
    SL.core.seoulMap.attackDistrict = function(distId) {
      var s = SL.core.state.run;
      var ret = origAtk114.call(this, distId);
      if (s && s.combat && s.combat.isSeoulMapWar && s.combat.enemy) {
        SL.core.gangWar108.ensureFields(s);
        var b = s.gangWar108.nextAssaultBuffs;
        var e = s.combat.enemy;
        if (b.hpDropPct > 0) {
          e.hp = Math.max(100, Math.round(e.hp * (1 - b.hpDropPct / 100)));
          s.combat.log.push({ type: "good", text: "💥 [ПОДГОТОВКА ШТАБА] Диверсия/Артподготовка сняла -" + b.hpDropPct + "% HP у гарнизона!" });
        }
        if (b.enemyAtkDropPct > 0) {
          e.atk = Math.max(10, Math.round(e.atk * (1 - b.enemyAtkDropPct / 100)));
          e.baseAtk = e.atk;
        }
        if (b.nightStealth) {
          s.combat.momentum = Math.min(100, (s.combat.momentum || 0) + 35);
          s.combat.dodgeNext = true;
          s.combat.log.push({ type: "good", text: "🌑 [НОЧНОЙ ШТУРМ] +35% Импульса и 100% уворот в первом ходу!" });
        }
        s.combat._hqAtkBonusPct = (b.atkBonusPct || 0) + ((b.finishBonus && SL.core.seoulMap.getGangDistricts(s, s.combat.mapPrevOwner).length <= 1) ? 20 : 0);
        s.combat._hqLootBonusPct = b.bonusLootPct || 0;
        // Сбрасываем одноразовые баффы подготовки на следующий штурм
        s.gangWar108.nextAssaultBuffs = { hpDropPct: 0, atkBonusPct: 0, enemyAtkDropPct: 0, bonusLootPct: 0, nightStealth: false, finishBonus: false };
        SL.core.combatSanitizer114.fixAll(s);
      }
      return ret;
    };
  }

  // Бонус урона от Титулов Подполья и подготовки Штаба Войны в боях банды!
  var origCalc114 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc114.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (out && out.dmg > 0 && c && (c.isSeoulMapWar || c.isSeoulDefenseWar || c.isGangWar || c.isClanMission)) {
      var tb = SL.core.gangWar108.getTitleBonus(s);
      var pct = (tb.atkPct || 0) + (c._hqAtkBonusPct || 0);
      if (pct > 0) out.dmg = Math.round(out.dmg * (1 + pct / 100));
    }
    return out;
  };

  // Бонус Офицера Нач. Охраны (-15% урона врагов при обороне!)
  var origHit114 = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var mAdj = mult || 1;
    if (c && c.isSeoulDefenseWar && s && s.gangWar108 && s.gangWar108.officers && s.gangWar108.officers.security) {
      mAdj *= 0.85;
    }
    return origHit114.call(this, e, mAdj, extraCounter, pass, armor, clothes);
  };

  // Бонусы дохода (Правая Рука +12%, Титулы Подполья +3%..+40%)!
  if (SL.core.seoulMap && SL.core.seoulMap.calcDailyMapIncome) {
    var origInc114 = SL.core.seoulMap.calcDailyMapIncome;
    SL.core.seoulMap.calcDailyMapIncome = function(s) {
      var val = origInc114.call(this, s);
      if (val > 0 && s) {
        SL.core.gangWar108.ensureFields(s);
        var tb = SL.core.gangWar108.getTitleBonus(s);
        var pct = (tb.incPct || 0) + (s.gangWar108.officers.rightHand ? 12 : 0);
        if (pct > 0) val = Math.round(val * (1 + pct / 100));
      }
      return val;
    };
  }

  // Бронежилеты (+25% HP) и Штурмовая тренировка (+10%×Ур ATK) для отряда банды!
  if (SL.core.gangs && SL.core.gangs.buildGangBattleSquad) {
    var origSq114 = SL.core.gangs.buildGangBattleSquad;
    SL.core.gangs.buildGangBattleSquad = function(s) {
      var sq = origSq114.call(this, s);
      if (s && s.gangWar108 && Array.isArray(sq)) {
        var w = s.gangWar108;
        var hpM = w.hasArmor ? 1.25 : 1.0;
        var atkM = 1 + (w.drillLevel || 0) * 0.10;
        sq.forEach(function(m) {
          if (!m) return;
          if (hpM > 1) { m.hp = Math.round((m.hp || 200) * hpM); m.maxHp = m.hp; }
          if (atkM > 1) { m.atk = Math.round((m.atk || 30) * atkM); }
        });
      }
      return sq;
    };
  }

  // Пакт о ненападении отменяет ИИ-атаку этой банды на игрока!
  if (SL.core.turfAI && SL.core.turfAI.tickDailyAI) {
    var origAi114 = SL.core.turfAI.tickDailyAI;
    SL.core.turfAI.tickDailyAI = function(s) {
      var ret = origAi114.call(this, s);
      if (s && s.seoulMap24 && s.seoulMap24.pendingDefense && s.gangWar108 && s.gangWar108.pacts) {
        var atkId = s.seoulMap24.pendingDefense.attackerId;
        if (s.gangWar108.pacts[atkId] && s.day <= s.gangWar108.pacts[atkId]) {
          s.seoulMap24.pendingDefense = null;
        }
      }
      return ret;
    };
  }

  // Бонус трофеев (Охота за знаменем / Тотальный грабёж) + обновление 108 механик при победе в захвате!
  if (SL.core.seoulMap && SL.core.seoulMap.onMapWarVictory) {
    var origVicM114 = SL.core.seoulMap.onMapWarVictory;
    SL.core.seoulMap.onMapWarVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var lootBonus = (c && c._hqLootBonusPct) ? c._hqLootBonusPct : 0;
      var ret = origVicM114.call(this);
      if (s) {
        if (lootBonus > 0) {
          var exW = Math.round(180000 * (lootBonus / 40));
          s.won += exW; s.gold += 40;
          SL.ui.toast("🏴 Бонус Штаба за захват: +₩" + exW.toLocaleString("ru-RU") + " и +40 🪙!", "gold");
        }
        SL.core.gangWar108.syncPassiveMechs(s);
        SL.core.state.saveRun();
      }
      return ret;
    };
  }

  // 4. КНОПКА «⚔️ Штаб Войны (X/108)» В КАРТОЧКЕ БАНДЫ + БЫСТРЫЕ ОПЕРАЦИИ ПРЯМО ПОД ВЫБРАННЫМ РАЙОНОМ КАРТЫ!
  if (SL.core.gangsV2 && SL.core.gangsV2.renderGangLevelAndOpsCard) {
    var origOps114 = SL.core.gangsV2.renderGangLevelAndOpsCard;
    SL.core.gangsV2.renderGangLevelAndOpsCard = function(s) {
      var html = origOps114.call(this, s);
      SL.core.gangWar108.ensureFields(s);
      SL.core.gangWar108.syncPassiveMechs(s);
      var cnt = SL.core.gangWar108.getMechCount(s);
      var tit = SL.core.gangWar108.getCurrentTitle(s);
      var hqBtn = '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.gangWar108.openWarHQModal()">⚔️ Штаб Войны Банд • ' + cnt + '/108 (' + tit.ico + ' ' + tit.name + ') ▸</button>';
      var lastDiv = html.lastIndexOf('</div>');
      if (lastDiv !== -1) html = html.slice(0, lastDiv) + hqBtn + html.slice(lastDiv);
      return html;
    };
  }

  if (SL.core.seoulMap && SL.core.seoulMap.renderSeoulMegaMap) {
    var origMap114 = SL.core.seoulMap.renderSeoulMegaMap;
    SL.core.seoulMap.renderSeoulMegaMap = function(s) {
      var html = origMap114.call(this, s);
      if (this._filter === "gangs20") return html;
      var selId = this._selectedDist;
      if (!selId || !s || !s.seoulMap24) return html;
      var ow = s.seoulMap24.owners[selId];
      if (ow && ow !== "player") {
        var quickOps =
          '<div class="gw108-quick-ops">' +
            '<button class="btn btn-ghost" onclick="SL.core.gangWar108.runOp(\'op_depot\',\'' + selId + '\')">💥 Диверсия (-25% защ.)</button>' +
            '<button class="btn btn-ghost" onclick="SL.core.gangWar108.runOp(\'op_pact\',\'' + selId + '\')">🤝 Пакт (7 дн.)</button>' +
            '<button class="btn btn-ghost" onclick="SL.core.gangWar108.runOp(\'op_provoke\',\'' + selId + '\')">🧨 Стравить ИИ</button>' +
            '<button class="btn btn-gold" onclick="SL.core.gangWar108.runOp(\'op_ultim\',\'' + selId + '\')">👑 Ультиматум</button>' +
          '</div>';
        var feedPos = html.indexOf('<div class="ai-feed-box">');
        if (feedPos !== -1) html = html.slice(0, feedPos) + quickOps + html.slice(feedPos);
      }
      return html;
    };
  }

  // 5. Версия v1.1.4 на Титульном экране
  var origViewTitle114 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle114.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.1.4 • 108 Механик Войны Банд, Фикс Захвата и ×6 Цены Оружия за Золото"
    );
  };
})();
