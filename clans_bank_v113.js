window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 4 + ДОРАБОТКИ (v1.1.3):
// 1. 🔔 УВЕДОМЛЕНИЯ О ВОЙНАХ БАНД (пуш-баннеры и Колокольчик 🔔 о захватах,
//    выбитых бандах, росте врагов и клановых стычках на карте Сеула!)
// 2. 🏦 БАНК СЕУЛА 2.0 (8 КРЕДИТОВ ОТ ₩50к ДО ₩50М + АНТИ-СОФТЛОК ПРИ «ПОГАСИТЬ»):
//    - Если нет денег и игрок жмёт «Погасить» (штраф, долг, налог, откуп) ->
//      выскакивает окно «Взять кредит?» и перекидывает прямо в Банк Сеула!
//    - Экстренная ссуда ₩50к на еду и сон доступна всегда при нехватке денег,
//      чтобы игра НИКОГДА не ломалась!
// 3. ⛓️ УВЕЛИЧЕНЫ ЦЕНЫ ВЗЯТОК В ТЮРЬМЕ АССОЦИАЦИИ (в 3–4 раза выше!)
// 4. 🐉 ДВА ВЕЛИКИХ ПОДПОЛЬНЫХ КЛАНА («Чёрный Дракон Хангана» vs «Неоновый Синдикат Каннама»):
//    - Тяжёлый набор Уважения (0..100) + Контракты + Испытание Крови -> ПОКРОВИТЕЛЬСТВО!
//    - Поддержка элитным отрядом Клана, бонусы, скидки + КРОВНАЯ ВРАЖДА со вторым Кланом!
// 5. 👥 50 НОВЫХ ПЕРСОНАЖЕЙ-ОДИНОЧЕК (30 для Банды + 20 для Бизнеса = всего 70 одиночек!)
//    + увеличенный лимит именных бойцов банды до 24 (для крупных банд 20+ членов!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.1.3";
}

// ==========================================
// 1. 50 НОВЫХ ПЕРСОНАЖЕЙ-ОДИНОЧЕК (30 ДЛЯ БАНДЫ + 20 ДЛЯ БИЗНЕСА)
// ==========================================
(function() {
  var EXTRA_GANG_30 = [
    // E-ранг (5)
    { id: "lw_g11", rank: "E", name: "Ким «Биток» Чан Хо",     role: "Уличный громила",     roleKey: "fighter",  power: 110,   hp: 205,  atk: 24,  def: 11, karma: -18, cost: 145000,   incPct: 4,  desc: "Одиночка с бейсбольной битой из переулков Силлима." },
    { id: "lw_g12", rank: "E", name: "Ли «Спичка» Ён Су",      role: "Поджигатель",         roleKey: "mage",     power: 135,   hp: 185,  atk: 29,  def: 9,  karma: -28, cost: 170000,   incPct: 5,  desc: "Варит зажигательные смеси на задворках Куро." },
    { id: "lw_g13", rank: "E", name: "Чхве «Капкан» Сок",      role: "Ловчий-разведчик",    roleKey: "ranger",   power: 150,   hp: 195,  atk: 31,  def: 10, karma: -25, cost: 185000,   incPct: 5,  desc: "Ставит растяжки на подступах к складам." },
    { id: "lw_g14", rank: "E", name: "Пак «Ржавый» Тхэ",       role: "Ломщик дверей",       roleKey: "tank",     power: 165,   hp: 245,  atk: 27,  def: 15, karma: -30, cost: 195000,   incPct: 5,  desc: "Сносит решётки и держит удар в узких коридорах." },
    { id: "lw_g15", rank: "E", name: "Сон «Угорь» Мин",        role: "Бегунок-вор",         roleKey: "assassin", power: 185,   hp: 200,  atk: 35,  def: 10, karma: -36, cost: 220000,   incPct: 6,  desc: "Никогда не попадался патрулям Ассоциации." },

    // D-ранг (6)
    { id: "lw_g16", rank: "D", name: "Хан «Цепь» Джун",        role: "Боец с цепью",        roleKey: "fighter",  power: 320,   hp: 410,  atk: 54,  def: 22, karma: -38, cost: 390000,   incPct: 6,  desc: "Владеет мана-цепью, сбивая врагов с ног." },
    { id: "lw_g17", rank: "D", name: "Ю «Игла» Ха На",         role: "Метательница игл",    roleKey: "assassin", power: 375,   hp: 340,  atk: 62,  def: 17, karma: -44, cost: 440000,   incPct: 7,  desc: "Бывшая циркачка, ушедшая в подпольный розыск." },
    { id: "lw_g18", rank: "D", name: "Кан «Бетон» Джи",        role: "Щитовик-одиночка",    roleKey: "tank",     power: 430,   hp: 560,  atk: 48,  def: 35, karma: -32, cost: 480000,   incPct: 7,  desc: "Таскает самодельный стальной щит из обломков голема." },
    { id: "lw_g19", rank: "D", name: "О «Фонарь» Сон",         role: "Уличный пиромант",    roleKey: "mage",     power: 470,   hp: 390,  atk: 68,  def: 19, karma: -48, cost: 520000,   incPct: 7,  desc: "Освещает ночные стычки огненными шарами." },
    { id: "lw_g20", rank: "D", name: "Чон «Клещ» Бён",         role: "Рэкетир-вышибала",    roleKey: "fighter",  power: 520,   hp: 490,  atk: 64,  def: 26, karma: -50, cost: 570000,   incPct: 8,  desc: "Выбивает долги на рынках Ёндынпо без лишних слов." },
    { id: "lw_g21", rank: "D", name: "Ан «Сирена» Со Ми",      role: "Мастер иллюзий",      roleKey: "mage",     power: 560,   hp: 430,  atk: 72,  def: 22, karma: -41, cost: 610000,   incPct: 8,  desc: "Сбивает с толку дозоры чужих банд звуковыми миражами." },

    // C-ранг (6)
    { id: "lw_g22", rank: "C", name: "Пэк «Клык» Хо",          role: "Зверолов-одиночка",   roleKey: "fighter",  power: 980,   hp: 910,  atk: 112, def: 46, karma: -52, cost: 1050000,  incPct: 9,  desc: "Охотился соло в лесных Вратах, пока не ушёл в тень." },
    { id: "lw_g23", rank: "C", name: "Им «Скальпель» Джэ",     role: "Подпольный хирург",   roleKey: "assassin", power: 1150,  hp: 840,  atk: 132, def: 42, karma: -64, cost: 1200000,  incPct: 9,  desc: "Лечит банду в подвале и точно режет врагов в бою." },
    { id: "lw_g24", rank: "C", name: "Со «Гром» Тхэ Ян",       role: "Электро-боец",        roleKey: "mage",     power: 1290,  hp: 880,  atk: 142, def: 45, karma: -47, cost: 1320000,  incPct: 10, desc: "Заряжает кастеты молниями маны." },
    { id: "lw_g25", rank: "C", name: "Чо «Танк» Ман Су",       role: "Бронебой-одиночка",   roleKey: "tank",     power: 1420,  hp: 1380, atk: 115, def: 82, karma: -55, cost: 1460000,  incPct: 10, desc: "Выдерживает прямые удары боссов C-ранга." },
    { id: "lw_g26", rank: "C", name: "Юн «Ворона» Джи",        role: "Арбалетчица теней",   roleKey: "ranger",   power: 1580,  hp: 960,  atk: 158, def: 48, karma: -59, cost: 1620000,  incPct: 10, desc: "Стреляет с крыш Сеула отравленными болтами." },
    { id: "lw_g27", rank: "C", name: "Квон «Пепел» У",         role: "Командир наёмников",  roleKey: "fighter",  power: 1750,  hp: 1180, atk: 168, def: 58, karma: -62, cost: 1800000,  incPct: 11, desc: "Бывший сержант отряда зачистки, уволенный за жестокость." },

    // B-ранг (5)
    { id: "lw_g28", rank: "B", name: "Мун «Тиски» Гён",        role: "Железный кулак",      roleKey: "tank",     power: 2850,  hp: 2650, atk: 225, def: 138,karma: -56, cost: 2750000,  incPct: 11, desc: "Ломает вражеские щиты голыми руками в мана-перчатках." },
    { id: "lw_g29", rank: "B", name: "Син «Лезвие» Ён",        role: "Мастер катаны",       roleKey: "assassin", power: 3350,  hp: 2150, atk: 288, def: 96, karma: -66, cost: 3200000,  incPct: 12, desc: "Вольный фехтовальщик без школы и гильдии." },
    { id: "lw_g30", rank: "B", name: "Чан «Проклятие» Хо",     role: "Тёмный шаман",        roleKey: "mage",     power: 3800,  hp: 2280, atk: 315, def: 105,karma: -72, cost: 3600000,  incPct: 12, desc: "Проклинает патрули конкурентов перед ночным налётом." },
    { id: "lw_g31", rank: "B", name: "Го «Берсерк» Тхэ",       role: "Яростный секирщик",   roleKey: "fighter",  power: 4250,  hp: 2950, atk: 335, def: 118,karma: -70, cost: 4050000,  incPct: 13, desc: "Неуправляемый гигант, слушающийся только более сильного босса." },
    { id: "lw_g32", rank: "B", name: "Но «Прицел» Ми",         role: "Мана-снайпер B",      roleKey: "ranger",   power: 4750,  hp: 2450, atk: 365, def: 108,karma: -63, cost: 4500000,  incPct: 13, desc: "Снимает вражеских командиров с расстояния полкилометра." },

    // A-ранг (5)
    { id: "lw_g33", rank: "A", name: "Хван «Могильщик» Су",    role: "Некро-одиночка A",    roleKey: "mage",     power: 7600,  hp: 5200, atk: 510, def: 220,karma: -78, cost: 6900000,  incPct: 14, desc: "Изучал запретные свитки в тёмных Вратах без ведома Ассоциации." },
    { id: "lw_g34", rank: "A", name: "Ким «Тигрица» Со",       role: "Алая охотница A",     roleKey: "assassin", power: 8300,  hp: 5050, atk: 565, def: 215,karma: -75, cost: 7600000,  incPct: 15, desc: "Бежавшая из японского синдиката элитная убийца." },
    { id: "lw_g35", rank: "A", name: "Пак «Монолит» Гван",     role: "Джаггернаут A",       roleKey: "tank",     power: 9100,  hp: 7600, atk: 495, def: 340,karma: -68, cost: 8400000,  incPct: 15, desc: "Живая стена из чёрного доспеха. Порвал контракт с 3 гильдиями." },
    { id: "lw_g36", rank: "A", name: "Ли «Гроза» До Хён",      role: "Штормовой маг A",     roleKey: "mage",     power: 9850,  hp: 5600, atk: 620, def: 240,karma: -80, cost: 9200000,  incPct: 16, desc: "Обрушивает бурю молний на целые кварталы при штурме." },
    { id: "lw_g37", rank: "A", name: "Чхве «Палач» Джин",      role: "Дуэлянт-изгой A+",    roleKey: "fighter",  power: 10800, hp: 6500, atk: 670, def: 280,karma: -84, cost: 10500000, incPct: 16, desc: "Победитель сотни подпольных боёв без правил." },

    // S-ранг (3)
    { id: "lw_g38", rank: "S", name: "Виктор «Мороз» Орлов",   role: "Ледяной S-изгой",     roleKey: "mage",     power: 14600, hp: 10800,atk: 940, def: 440,karma: -82, cost: 16500000, incPct: 18, desc: "Беглый S-охотник из Владивостока. Замораживает целые отряды." },
    { id: "lw_g39", rank: "S", name: "Мадам «Чёрная Вдова»",   role: "Теневой S-ассасин",   roleKey: "assassin", power: 16200, hp: 10200,atk: 1060,def: 410,karma: -88, cost: 19200000, incPct: 19, desc: "Призрак ночного Сеула. Не подчиняется ни Ассоциации, ни Кланам." },
    { id: "lw_g40", rank: "S", name: "Кан «Разрушитель» У",    role: "Подпольный Титан S",  roleKey: "tank",     power: 17800, hp: 14500,atk: 1020,def: 580,karma: -90, cost: 22000000, incPct: 20, desc: "Легендарный S-одиночка, отказавшийся от места в гильдии «Охотники»." }
  ];

  var EXTRA_BIZ_20 = [
    // E-ранг (3)
    { id: "lw_b11", rank: "E", name: "Чон Су Бин",             role: "Бариста-управляющая", roleKey: "support",  power: 110,   hp: 185,  atk: 20,  def: 12, karma: 28,  cost: 140000,   bizPct: 5,  desc: "Поднимает средний чек в кофейнях и ресторанах (+5% дохода)." },
    { id: "lw_b12", rank: "E", name: "Ким Мин Джэ",            role: "Курьер-экспедитор",   roleKey: "ranger",   power: 145,   hp: 210,  atk: 26,  def: 13, karma: 20,  cost: 170000,   bizPct: 6,  desc: "Вовремя доставляет сырьё и отгоняет мелких хулиганов." },
    { id: "lw_b13", rank: "E", name: "Ли Да Хён",              role: "Младший юрист",       roleKey: "support",  power: 170,   hp: 195,  atk: 24,  def: 15, karma: 34,  cost: 195000,   bizPct: 6,  desc: "Защищает малый бизнес от штрафов и проверок." },

    // D-ранг (4)
    { id: "lw_b14", rank: "D", name: "Пак Ён Хо",              role: "Инженер мана-сетей",  roleKey: "mage",     power: 340,   hp: 360,  atk: 50,  def: 22, karma: 26,  cost: 390000,   bizPct: 7,  desc: "Снижает расходы на энергию кристаллов в мастерских (+7% дохода)." },
    { id: "lw_b15", rank: "D", name: "Хан Со Юн",              role: "PR-директор",         roleKey: "support",  power: 410,   hp: 380,  atk: 46,  def: 24, karma: 38,  cost: 460000,   bizPct: 8,  desc: "Привлекает богатых клиентов из Каннама (+8% дохода)." },
    { id: "lw_b16", rank: "D", name: "О Тхэ Хун",              role: "Старший охранник",    roleKey: "tank",     power: 480,   hp: 580,  atk: 55,  def: 40, karma: 25,  cost: 520000,   bizPct: 8,  desc: "Бывший боец СОБРа — держит оборону магазинов от налётов." },
    { id: "lw_b17", rank: "D", name: "Юн Чхэ Вон",             role: "Аудитор-одиночка",    roleKey: "ranger",   power: 540,   hp: 420,  atk: 62,  def: 26, karma: 32,  cost: 580000,   bizPct: 9,  desc: "Находит скрытые утечки денег и повышает маржу (+9% дохода)." },

    // C-ранг (4)
    { id: "lw_b18", rank: "C", name: "Со Джин Ук",             role: "Технолог эликсиров",  roleKey: "mage",     power: 1050,  hp: 840,  atk: 116, def: 46, karma: 40,  cost: 1100000,  bizPct: 10, desc: "Ускоряет производство зелий и артефактов (+10% дохода)." },
    { id: "lw_b19", rank: "C", name: "Кан Ми Рэ",              role: "Директор по кадрам",  roleKey: "support",  power: 1220,  hp: 890,  atk: 112, def: 52, karma: 44,  cost: 1260000,  bizPct: 10, desc: "Набирает лучших мастеров Сеула без посредников." },
    { id: "lw_b20", rank: "C", name: "Чхве До Гюн",            role: "Командир ЧОП C",      roleKey: "tank",     power: 1460,  hp: 1390, atk: 124, def: 86, karma: 36,  cost: 1480000,  bizPct: 11, desc: "Руководит частной охраной корпорации при атаках банд." },
    { id: "lw_b21", rank: "C", name: "Им Ха Ын",               role: "Трейдер кристаллов",  roleKey: "ranger",   power: 1640,  hp: 980,  atk: 148, def: 52, karma: 30,  cost: 1650000,  bizPct: 11, desc: "Ловит пики цен на рынке магических камней (+11% дохода)." },

    // B-ранг (4)
    { id: "lw_b22", rank: "B", name: "Пэк Хён У",              role: "Инвест-банкир",       roleKey: "support",  power: 2950,  hp: 2150, atk: 220, def: 112,karma: 46,  cost: 2850000,  bizPct: 12, desc: "Открывает выгодные кредитные линии и корпоративные фонды." },
    { id: "lw_b23", rank: "B", name: "Чон Е Джин",             role: "Главный алхимик B",   roleKey: "mage",     power: 3500,  hp: 2300, atk: 295, def: 115,karma: 52,  cost: 3400000,  bizPct: 13, desc: "Создаёт элитные формулы для твоих клиник и лабораторий." },
    { id: "lw_b24", rank: "B", name: "Квон Сон Хо",            role: "Шеф безопасности B",  roleKey: "tank",     power: 4150,  hp: 3450, atk: 275, def: 185,karma: 50,  cost: 3950000,  bizPct: 13, desc: "Личный телохранитель бизнес-империи. Отбивает штурмы B-банд." },
    { id: "lw_b25", rank: "B", name: "Ан Джи Хё",              role: "Архитектор ТЦ",       roleKey: "fighter",  power: 4650,  hp: 2850, atk: 320, def: 140,karma: 42,  cost: 4400000,  bizPct: 14, desc: "Проектирует защищённые мана-небоскрёбы Каннама." },

    // A-ранг (3)
    { id: "lw_b26", rank: "A", name: "Мун Чжэ Ин",             role: "Корпоративный юрист A",roleKey: "mage",     power: 7900,  hp: 5300, atk: 490, def: 245,karma: 62,  cost: 7100000,  bizPct: 15, desc: "Выигрывает любые суды и тендеры Ассоциации (+15% дохода)." },
    { id: "lw_b27", rank: "A", name: "Син Бо Ра",              role: "Директор R&D-центра", roleKey: "mage",     power: 8900,  hp: 5600, atk: 545, def: 260,karma: 66,  cost: 8200000,  bizPct: 16, desc: "Патентует уникальные мана-технологии мирового уровня." },
    { id: "lw_b28", rank: "A", name: "Го Хён Сок",             role: "Элитный щит-мастер A",roleKey: "tank",     power: 9900,  hp: 8200, atk: 520, def: 380,karma: 60,  cost: 9500000,  bizPct: 17, desc: "Неприступный вольный защитник. Держит строй против A-синдикатов." },

    // S-ранг (2)
    { id: "lw_b29", rank: "S", name: "Профессор Чан Ён Су",    role: "Гений Мана-Науки S",  roleKey: "mage",     power: 14800, hp: 10500,atk: 910, def: 460,karma: 78,  cost: 16800000, bizPct: 20, desc: "Нобелевский лауреат мана-физики вне гильдий (+20% дохода корпорации!)." },
    { id: "lw_b30", rank: "S", name: "Леди Юн Соль Хва",       role: "Хранительница Света S",roleKey:"fighter",  power: 16500, hp: 12600,atk: 990, def: 540,karma: 86,  cost: 19500000, bizPct: 22, desc: "Независимая S-мечница. Обеспечивает неприкосновенность твоей империи!" }
  ];

  // Добавляем 50 новых одиночек к 20 существующим из balance_bag_v100.js -> всего 70 (40 Банда + 30 Бизнес)!
  if (!window.SL.data.loneWolves) window.SL.data.loneWolves = { gang: [], business: [] };
  EXTRA_GANG_30.forEach(function(x) {
    if (!window.SL.data.loneWolves.gang.some(function(e) { return e.id === x.id; })) {
      window.SL.data.loneWolves.gang.push(x);
    }
  });
  EXTRA_BIZ_20.forEach(function(x) {
    if (!window.SL.data.loneWolves.business.some(function(e) { return e.id === x.id; })) {
      window.SL.data.loneWolves.business.push(x);
    }
  });
})();

// ==========================================
// 2. 🏦 БАНК СЕУЛА 2.0 (8 КРЕДИТОВ ДО ₩50М + АНТИ-СОФТЛОК ПРИ «ПОГАСИТЬ»)
// ==========================================
SL.core.bankPlus = {
  LOAN_OFFERS: [
    { id: "ln_emerg", ico: "🆘", name: "Экстренная ссуда (Еда и Сон)", amount: 50000,    rate: 0.05, days: 7,  emergency: true, desc: "Всегда доступна, если < ₩40 000! Спасает от голода и усталости." },
    { id: "ln_micro", ico: "💳", name: "Микрозайм Новичка",              amount: 150000,   rate: 0.10, days: 10, desc: "Быстрые деньги на аренду, еду и первые зелья." },
    { id: "ln_std",   ico: "🏦", name: "Стандартный Кредит Сеула",       amount: 500000,   rate: 0.12, days: 14, desc: "Оплата штрафов Ассоциации, экипировки или долгов." },
    { id: "ln_hunt",  ico: "⚔️", name: "Охотничий Займ",                 amount: 1500000,  rate: 0.14, days: 15, desc: "Для D/C-охотников: крупный штраф, найм, апгрейды." },
    { id: "ln_raid",  ico: "💎", name: "Рейдовый Кредит",                amount: 4000000,  rate: 0.15, days: 18, desc: "Для B-охотников: серьёзные покупки и оборона." },
    { id: "ln_guild", ico: "🏛️", name: "Гильдейская Кредитная Линия",    amount: 10000000, rate: 0.16, days: 20, desc: "Крупные суммы для бизнесов, банд и A-снаряжения." },
    { id: "ln_synd",  ico: "🏴", name: "Синдикатный Вексель",            amount: 25000000, rate: 0.18, days: 25, desc: "Огромный займ для масштабных войн и топ-артефактов." },
    { id: "ln_vip",   ico: "👑", name: "VIP-Кредит Магната Каннама",     amount: 50000000, rate: 0.20, days: 30, desc: "Максимальная ссуда ₩50М на случай любых гигантских долгов!" }
  ],

  ensureFields: function(s) {
    if (!s) return;
    if (!s.bankPlusState || typeof s.bankPlusState !== "object") {
      s.bankPlusState = { loans: [], totalBorrowed: 0, totalRepaid: 0 };
    }
    if (!Array.isArray(s.bankPlusState.loans)) s.bankPlusState.loans = [];
  },

  getTotalDebt: function(s) {
    if (!s || !s.bankPlusState) return 0;
    return (s.bankPlusState.loans || []).reduce(function(acc, l) { return acc + (l.remaining || 0); }, 0);
  },

  // Всплывающее окно «Взять кредит?» когда игрок жмёт «Погасить» без денег!
  promptTakeLoan: function(neededAmount, reasonLabel) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var deficit = Math.max(50000, Math.round((neededAmount || 100000) - (s.won || 0)));
    // Подбираем минимальный кредит, покрывающий нехватку
    var rec = this.LOAN_OFFERS.find(function(o) { return o.amount >= deficit; }) || this.LOAN_OFFERS[this.LOAN_OFFERS.length - 1];

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🏦 НЕ ХВАТАЕТ ВОН — ВЗЯТЬ КРЕДИТ? ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card">' +
          '<b>Недостаточно средств' + (reasonLabel ? (' (' + reasonLabel + ')') : '') + '!</b>' +
          '<div class="txt-dim" style="margin-top:5px;font-size:12px;">Сейчас у тебя: <b class="txt-gold">₩' + (s.won || 0).toLocaleString("ru-RU") + '</b>' + (neededAmount ? (', нужно: <b class="txt-danger">₩' + neededAmount.toLocaleString("ru-RU") + '</b>') : '') + '.<br>Ты можешь взять кредит в <b>Банке Сеула</b> (от ₩50к до ₩50М), чтобы погасить долг и спокойно есть/спать!</div>' +
        '</div>' +
        '<button class="btn btn-gold" onclick="SL.core.bankPlus.takeLoan(\'' + rec.id + '\',true)">⚡ Сразу взять «' + rec.name + '» (+₩' + rec.amount.toLocaleString("ru-RU") + ')</button>' +
        '<button class="btn btn-primary" onclick="SL.core.bankPlus.openBankModal()">🏦 Перейти в Банк Сеула (Все 8 кредитов ▸)</button>' +
        '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button>' +
      '</div>'
    );
  },

  takeLoan: function(offerId, closeAfter) {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Банк Сеула")) return;
    this.ensureFields(s);
    var bp = s.bankPlusState;
    var off = this.LOAN_OFFERS.find(function(x) { return x.id === offerId; });
    if (!off) return;

    if (off.emergency && s.won >= 40000) {
      SL.ui.toast("🆘 Экстренная ссуда ₩50к доступна только когда у тебя меньше ₩40 000!", "warn");
      return;
    }
    if (!off.emergency && bp.loans.length >= 5) {
      SL.ui.toast("🏦 Лимит: максимум 5 активных кредитов одновременно! Погаси или рефинансируй старый.", "danger");
      return;
    }

    var totalRepay = Math.round((off.amount * (1 + off.rate)) / 1000) * 1000;
    s.won += off.amount;
    bp.loans.push({
      uid: "bl_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      name: off.name,
      principal: off.amount,
      remaining: totalRepay,
      takenDay: s.day,
      dueDay: s.day + off.days
    });
    bp.totalBorrowed = (bp.totalBorrowed || 0) + off.amount;

    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.addLog("sys", "🏦 [БАНК СЕУЛА] Одобрен кредит «" + off.name + "»: +₩" + off.amount.toLocaleString("ru-RU") + " (к возврату ₩" + totalRepay.toLocaleString("ru-RU") + " до Дня " + (s.day + off.days) + ").");
    SL.ui.toast("🏦 Получено +₩" + off.amount.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    if (closeAfter) { SL.ui.closeModal(); SL.ui.render(); }
    else { this.openBankModal(); SL.ui.render(); }
  },

  repayLoan: function(uid, pct) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var loans = s.bankPlusState.loans;
    var idx = loans.findIndex(function(l) { return l.uid === uid; });
    if (idx === -1) return;
    var ln = loans[idx];
    var payAmt = pct >= 100 ? ln.remaining : Math.max(10000, Math.round((ln.remaining * (pct / 100)) / 1000) * 1000);
    payAmt = Math.min(ln.remaining, payAmt);

    if (s.won < payAmt) {
      // Если нажал Погасить, а денег нет -> предлагаем рефинансирование или новый кредит!
      this.promptTakeLoan(payAmt, "погашение кредита «" + ln.name + "»");
      return;
    }

    s.won -= payAmt;
    ln.remaining -= payAmt;
    s.bankPlusState.totalRepaid = (s.bankPlusState.totalRepaid || 0) + payAmt;
    if (ln.remaining <= 0) {
      loans.splice(idx, 1);
      SL.ui.toast("✅ Кредит «" + ln.name + "» полностью погашен!", "gold");
    } else {
      SL.ui.toast("💸 Внесено ₩" + payAmt.toLocaleString("ru-RU") + " — осталось ₩" + ln.remaining.toLocaleString("ru-RU"), "gold");
    }
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.saveRun();
    this.openBankModal();
    SL.ui.render();
  },

  refinanceLoan: function(uid) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var ln = s.bankPlusState.loans.find(function(l) { return l.uid === uid; });
    if (!ln) return;
    ln.dueDay = Math.max(s.day, ln.dueDay) + 7;
    ln.remaining = Math.round((ln.remaining * 1.08) / 1000) * 1000;
    SL.ui.toast("🔄 Отсрочка +7 дней оформлена (+8% к остатку).", "warn");
    SL.core.state.saveRun();
    this.openBankModal();
  },

  tickDailyBank: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var loans = s.bankPlusState.loans;
    loans.forEach(function(ln) {
      if (s.day > ln.dueDay) {
        // Мягкая пеня 3%/день при просрочке — БЕЗ софтлока еды и сна!
        ln.remaining = Math.round((ln.remaining * 1.03) / 1000) * 1000;
        if (s.day === ln.dueDay + 1) {
          SL.core.state.addLog("warn", "🏦 [ПРОСРОЧКА БАНКА] Кредит «" + ln.name + "» просрочен (+3%/день). Погаси или оформи отсрочку в Банке Сеула!");
        }
      }
    });
  },

  openBankModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Банк Сеула")) return;
    this.ensureFields(s);
    var bp = s.bankPlusState;
    var totalDebt = this.getTotalDebt(s);

    var activeHtml = bp.loans.map(function(ln) {
      var dLeft = ln.dueDay - s.day;
      var over = dLeft < 0;
      return '<div class="bank-loan-card ' + (over ? "bl-overdue" : "bl-active") + '">' +
        '<div class="row-between"><b>💳 ' + ln.name + '</b><span class="pill ' + (over ? "pill-danger" : "pill-gold") + '">' + (over ? ("ПРОСРОЧЕН " + (-dLeft) + "д") : ("⏳ " + dLeft + " дн.")) + '</span></div>' +
        '<div style="font-size:12px;">Остаток к возврату: <b class="txt-gold">₩' + ln.remaining.toLocaleString("ru-RU") + '</b></div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.bankPlus.repayLoan(\'' + ln.uid + '\',100)">✅ Погасить 100%</button>' +
          '<button class="btn btn-primary" style="min-height:38px;padding:6px;font-size:11.5px;" onclick="SL.core.bankPlus.repayLoan(\'' + ln.uid + '\',25)">💸 Погасить 25%</button>' +
        '</div>' +
        '<button class="btn btn-ghost" style="min-height:34px;padding:5px;font-size:11px;" onclick="SL.core.bankPlus.refinanceLoan(\'' + ln.uid + '\')">🔄 Продлить срок на +7 дней (+8% к долгу)</button>' +
      '</div>';
    }).join("");

    var offerCards = this.LOAN_OFFERS.map(function(off) {
      var totalRep = Math.round((off.amount * (1 + off.rate)) / 1000) * 1000;
      var disEm = off.emergency && s.won >= 40000;
      return '<div class="bank-loan-card ' + (off.emergency ? "bl-emergency" : "") + '">' +
        '<div class="row-between"><b>' + off.ico + ' ' + off.name + '</b><span class="pill pill-gold">+₩' + (off.amount >= 1000000 ? ((off.amount / 1000000) + "М") : (Math.round(off.amount / 1000) + "к")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + off.desc + '</div>' +
        '<div style="font-size:11px;color:#bae6fd;">К возврату: <b>₩' + totalRep.toLocaleString("ru-RU") + '</b> (+' + Math.round(off.rate * 100) + '% • ' + off.days + ' дн.)</div>' +
        '<button class="btn ' + (off.emergency ? "btn-success-ui" : "btn-gold") + '" style="min-height:38px;padding:6px;font-size:12px;" ' + (disEm ? "disabled" : "") + ' onclick="SL.core.bankPlus.takeLoan(\'' + off.id + '\',false)">' +
          (disEm ? "Доступно при балансе < ₩40к" : ("🏦 Взять ₩" + off.amount.toLocaleString("ru-RU"))) +
        '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ 🏦 БАНК СЕУЛА • КРЕДИТЫ ДО ₩50М ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="bank-hero-box">' +
          '<div class="row-between"><span>Твои наличные: <b class="txt-gold">₩' + (s.won || 0).toLocaleString("ru-RU") + '</b></span><span>Долг банку: <b class="' + (totalDebt > 0 ? "txt-danger" : "txt-success") + '">₩' + totalDebt.toLocaleString("ru-RU") + '</b></span></div>' +
          '<div class="txt-dim" style="font-size:11px;">8 кредитных программ от ₩50к до ₩50М + частичное погашение и отсрочка +7 дней. Деньги на еду, сон, штрафы и налоги будут всегда!</div>' +
        '</div>' +
        (activeHtml ? ('<div class="sys-title"><span class="txt-gold">Активные кредиты (' + bp.loans.length + '/5)</span></div><div class="stack" style="gap:6px;">' + activeHtml + '</div>') : '') +
        '<div class="sys-title"><span class="txt-accent">Доступные кредиты (8 тарифов)</span></div>' +
        '<div class="stack" style="gap:6px;">' + offerCards + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// 3. 🐉 ДВА ВЕЛИКИХ ПОДПОЛЬНЫХ КЛАНА (SL.core.greatClansCore)
// ==========================================
SL.core.greatClansCore = {
  CLANS: {
    clan_dragon: {
      id: "clan_dragon", ico: "🐉", color: "#f43f5e", enemyId: "clan_fox",
      name: "Клан «Чёрный Дракон Хангана»",
      boss: "Патриарх Хван Тхэ Сон [S+]",
      guardian: { name: "🐉 Алый Клинок Со (Элитный Страж Дракона)", rank: "A", hp: 9200, atk: 340 },
      lore: "Древний союз северных триад Канбука. Ценят грубую силу, честь улицы и верность до конца. Владеют портами, подпольными аренами и тяжёлыми артефактами.",
      perks: [
        "+22% дохода со всех твоих районов карты Сеула",
        "🐉 2 Элитных Бойца Дракона выходят с тобой в каждый штурм и оборону!",
        "Союзные банды Дракона (5 банд) НИКОГДА не атакуют тебя",
        "Ежедневный паёк Клана: боевая граната/сыворотка + скидка -30% на баррикады",
        "Кровная вражда с 🦊 Лисами: ×2 трофеев и +150 🪙 за захват их районов!"
      ],
      allyUnit: { id: "clan_ally_dragon", name: "🐉 Элитный Мечник Дракона", rank: "A", role: "Страж Клана", roleKey: "fighter", hp: 4600, atk: 340, def: 190 }
    },
    clan_fox: {
      id: "clan_fox", ico: "🦊", color: "#f59e0b", enemyId: "clan_dragon",
      name: "Клан «Неоновый Синдикат Каннама»",
      boss: "Архитектор «Ноль» [S+]",
      guardian: { name: "🦊 Золотой Фантом Юн (Ликвидатор Синдиката)", rank: "A", hp: 8600, atk: 375 },
      lore: "Высокотехнологичный теневой картель южного берега. Контролируют подпольные казино, биржи артефактов и элитных кибер-ассасинов Каннама.",
      perks: [
        "+30% дохода со всех твоих районов + +50 🪙 Золота раз в 2 дня!",
        "🦊 2 Элитных Ассасина Синдиката выходят с тобой в каждый штурм и оборону!",
        "Союзные банды Лис (6 банд) НИКОГДА не атакуют тебя",
        "Ежедневный паёк Клана: граната/дым + скидка -30% на вербовку одиночек",
        "Кровная вражда с 🐉 Драконом: ×2 трофеев и +150 🪙 за захват их районов!"
      ],
      allyUnit: { id: "clan_ally_fox", name: "🦊 Элитный Ассасин Синдиката", rank: "A", role: "Ликвидатор Клана", roleKey: "assassin", hp: 4100, atk: 390, def: 155 }
    }
  },

  ensureFields: function(s) {
    if (!s) return;
    if (!s.clanState || typeof s.clanState !== "object") {
      s.clanState = {
        rep: { clan_dragon: 0, clan_fox: 0 },       // -100..100 Уважение
        patronId: null,                             // null | "clan_dragon" | "clan_fox"
        enemyId: null,                              // null | противоположный клан
        trialPassed: { clan_dragon: false, clan_fox: false },
        lastTaskDay: { clan_dragon: -99, clan_fox: -99 },
        lastTributeDay: { clan_dragon: -99, clan_fox: -99 },
        lastEnemyAmbushDay: -99
      };
    }
    var cs = s.clanState;
    if (!cs.rep) cs.rep = { clan_dragon: 0, clan_fox: 0 };
    if (!cs.trialPassed) cs.trialPassed = { clan_dragon: false, clan_fox: false };
    if (!cs.lastTaskDay) cs.lastTaskDay = { clan_dragon: -99, clan_fox: -99 };
    if (!cs.lastTributeDay) cs.lastTributeDay = { clan_dragon: -99, clan_fox: -99 };
  },

  getRepTierLabel: function(rep, isPatron, isEnemy) {
    if (isPatron) return "👑 ПОКРОВИТЕЛЬСТВО";
    if (isEnemy || rep <= -30) return "☠️ КРОВНЫЙ ВРАГ";
    if (rep >= 75) return "🔥 ДОСТОЙНЫЙ (Испытание!)";
    if (rep >= 50) return "⭐ УВАЖАЕМЫЙ";
    if (rep >= 25) return "🤝 ЗНАКОМЫЙ";
    return "👤 ЧУЖАК";
  },

  addClanRep: function(s, clanId, delta) {
    this.ensureFields(s);
    var cs = s.clanState;
    cs.rep[clanId] = Math.max(-100, Math.min(100, (cs.rep[clanId] || 0) + delta));
  },

  // 1. Крупная дань в общак Клана (раз в 3 дня, дорого!)
  payClanTribute: function(clanId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var cs = s.clanState;
    if (cs.enemyId === clanId) { SL.ui.toast("☠️ Этот Клан объявил тебе кровную вражду — дань не примут!", "danger"); return; }
    var cd = Math.max(0, 3 - (s.day - (cs.lastTributeDay[clanId] || -99)));
    if (cd > 0) { SL.ui.toast("Дань можно вносить раз в 3 дня (осталось " + cd + " дн.)!", "warn"); return; }

    var rIdx = SL.core.balance100 ? SL.core.balance100.rankIdxSafe(s.rank || "E") : 0;
    var cost = Math.round((320000 + rIdx * 380000) / 10000) * 10000;
    if (s.won < cost) {
      SL.core.bankPlus.promptTakeLoan(cost, "дань в общак Клана");
      return;
    }

    s.won -= cost;
    cs.lastTributeDay[clanId] = s.day;
    this.addClanRep(s, clanId, 8);
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast("💰 Дань принята Кланом: +8 Уважения (" + cs.rep[clanId] + "/100)!", "gold");
    SL.core.state.saveRun();
    this.openClansModal();
    SL.ui.render();
  },

  // 2. Поставка 15 Магических Камней 💎 Клану (раз в 3 дня)
  donateClanStones: function(clanId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var cs = s.clanState;
    if (cs.enemyId === clanId) { SL.ui.toast("☠️ Этот Клан твой кровный враг!", "danger"); return; }
    var cd = Math.max(0, 3 - (s.day - (cs.lastTributeDay[clanId] || -99)));
    if (cd > 0) { SL.ui.toast("Поставки Клану доступны раз в 3 дня (осталось " + cd + " дн.)!", "warn"); return; }
    if ((s.stones || 0) < 15) { SL.ui.toast("Нужно 15 💎 Магических камней!", "danger"); return; }

    s.stones -= 15;
    cs.lastTributeDay[clanId] = s.day;
    this.addClanRep(s, clanId, 12);
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast("💎 Клан оценил чистые кристаллы: +12 Уважения (" + cs.rep[clanId] + "/100)!", "gold");
    SL.core.state.saveRun();
    this.openClansModal();
    SL.ui.render();
  },

  // 3. Заказной бой Клана (Зачистка вражеского патруля ИЛИ Испытание Крови!)
  startClanMissionBattle: function(clanId, isBloodTrial) {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Задание Клана")) return;
    this.ensureFields(s);
    var cs = s.clanState;
    var cl = this.CLANS[clanId];
    if (!cl) return;
    if (cs.enemyId === clanId) { SL.ui.toast("☠️ Клан объявил тебе кровную вражду!", "danger"); return; }

    if (isBloodTrial) {
      if ((cs.rep[clanId] || 0) < 75) { SL.ui.toast("Для Испытания Крови нужно ≥ 75 Уважения!", "warn"); return; }
      var myDists = SL.core.seoulMap ? SL.core.seoulMap.getPlayerDistrictCount(s) : 0;
      if (myDists < 2) { SL.ui.toast("Чтобы доказать силу Клану, нужно контролировать ≥ 2 района на карте Сеула!", "warn"); return; }
    } else {
      var cd = Math.max(0, 2 - (s.day - (cs.lastTaskDay[clanId] || -99)));
      if (cd > 0) { SL.ui.toast("Контракт Клана доступен раз в 2 дня (осталось " + cd + " дн.)!", "warn"); return; }
    }

    var enCl = this.CLANS[cl.enemyId];
    var rIdx = SL.core.balance100 ? SL.core.balance100.rankIdxSafe(s.rank || "E") : 1;
    var squad = (SL.core.gangs && SL.core.gangs.buildGangBattleSquad) ? SL.core.gangs.buildGangBattleSquad(s) : [];

    var eName, eRank, eHp, eAtk;
    if (isBloodTrial) {
      eName = cl.guardian.name;
      eRank = cl.guardian.rank;
      eHp = Math.max(cl.guardian.hp, Math.round(s.maxHp * 11));
      eAtk = Math.max(cl.guardian.atk, Math.round((SL.core.state.getPowerRating ? SL.core.state.getPowerRating() : 500) * 0.14));
    } else {
      eName = enCl.ico + " Карательный отряд " + enCl.name.split("«")[1].replace("»", "");
      eRank = ["D", "C", "C", "B", "A", "S", "S"][Math.min(6, rIdx + 1)];
      eHp = [1200, 2600, 5200, 9800, 17500, 29000, 42000][Math.min(6, rIdx)];
      eAtk = [62, 110, 175, 275, 430, 680, 950][Math.min(6, rIdx)];
    }

    s.currentGate = {
      id: "clan_op_" + clanId + "_" + Date.now(), isClanMission: true, isCrisis: true,
      rank: eRank, district: isBloodTrial ? ("🔥 Испытание Крови: " + cl.name) : ("⚔️ Контракт Клана: " + cl.name),
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: !!isBloodTrial, raidSquad: isBloodTrial ? [] : squad,
      lootGold: 0, lootStones: 0, roomText: isBloodTrial ? "Арена Испытания Крови (1 на 1!)" : "Тайная операция Клана"
    };
    s.combat = {
      mode: "gate", isBoss: !!isBloodTrial, isClanMission: true,
      clanId: clanId, clanIsTrial: !!isBloodTrial,
      enemy: {
        id: "clan_en_" + clanId, name: eName, baseName: eName, rank: eRank,
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: Math.round(eAtk * 0.42), crit: 18,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: !isBloodTrial, count: isBloodTrial ? 1 : 4, maxCount: isBloodTrial ? 1 : 4,
        poise: isBloodTrial ? 240 : 175, maxPoise: isBloodTrial ? 240 : 175, brokenTurns: 0,
        telegraph: eName + " готовит смертельную технику подполья!", specialMult: 2.0,
        injuryChance: 15, bleedChance: 20, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 25, playerLine: "vanguard", order: "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: isBloodTrial ? ("🔥 [ИСПЫТАНИЕ КРОВИ] Победи элитного стража «" + cl.name + "» в бою 1 на 1, чтобы доказать право на Покровительство!") : ("⚔️ [КОНТРАКТ КЛАНА] Уничтожь патруль враждебного Клана для роста Уважения!") }]
    };

    SL.ui.closeModal();
    if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onClanBattleVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isClanMission) return;
    this.ensureFields(s);
    var cs = s.clanState;
    var cl = this.CLANS[c.clanId];
    var isTrial = !!c.clanIsTrial;

    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main"; SL.core.state.tab = "empire";

    if (isTrial) {
      cs.trialPassed[c.clanId] = true;
      this.addClanRep(s, c.clanId, 25);
      s.won += 450000; s.gold += 140;
      SL.core.state.addLog("good", "🔥 [ИСПЫТАНИЕ КРОВИ ПРОЙДЕНО!] " + cl.name + " признал тебя достойным! Теперь ты можешь принять Покровительство Клана (+₩450к, +140 🪙)!");
      SL.ui.toast("🔥 Испытание Крови пройдено! Покровительство открыто!", "gold");
    } else {
      cs.lastTaskDay[c.clanId] = s.day;
      this.addClanRep(s, c.clanId, 16);
      this.addClanRep(s, cl.enemyId, -12);
      s.won += 240000; s.gold += 65;
      SL.core.state.addLog("good", "⚔️ [КОНТРАКТ КЛАНА ВЫПОЛНЕН] " + cl.ico + " +16 Уважения (" + cs.rep[c.clanId] + "/100), +₩240к, +65 🪙!");
      SL.ui.toast(cl.ico + " +16 Уважения Клана!", "gold");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onClanBattleLoss: function() {
    var s = SL.core.state.run;
    if (!s) return;
    s.hp = Math.max(10, Math.floor(s.maxHp * 0.25));
    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main"; SL.core.state.tab = "empire";
    SL.ui.toast("😵 Бой Клана проигран — подкачайся и попробуй снова!", "danger");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // 4. Принять ПОКРОВИТЕЛЬСТВО Клана (автоматическая кровная вражда со вторым Кланом!)
  acceptPatronage: function(clanId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var cs = s.clanState;
    var cl = this.CLANS[clanId];
    if (!cl) return;
    if (!cs.trialPassed[clanId] || (cs.rep[clanId] || 0) < 90) {
      SL.ui.toast("Нужно ≥ 90 Уважения и пройденное Испытание Крови!", "danger");
      return;
    }

    cs.patronId = clanId;
    cs.enemyId = cl.enemyId;
    cs.rep[clanId] = 100;
    cs.rep[cl.enemyId] = -100;
    var enCl = this.CLANS[cl.enemyId];

    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.core.state.addLog("sys", "👑 [ПОКРОВИТЕЛЬСТВО КЛАНА!] Ты встал под знамя " + cl.ico + " " + cl.name + "! Вражеский " + enCl.ico + " " + enCl.name + " объявил тебе КРОВНУЮ ВРАЖДУ!");
    if (SL.core.notify) {
      SL.core.notify.push({
        tag: "КЛАНОВАЯ ВОЙНА!", ico: cl.ico, tone: "gold",
        title: "Покровительство: " + cl.name + "!",
        text: "Элитные бойцы Клана теперь с тобой! " + enCl.name + " объявил кровную вражду!",
        action: "empire"
      });
    }
    SL.ui.toast("👑 Ты под Покровительством " + cl.ico + " " + cl.name + "!", "gold");
    SL.core.state.saveRun();
    this.openClansModal();
    SL.ui.render();
  },

  leavePatronage: function() {
    var s = SL.core.state.run;
    if (!s || !s.clanState || !s.clanState.patronId) return;
    var oldId = s.clanState.patronId;
    s.clanState.patronId = null;
    s.clanState.enemyId = null;
    s.clanState.rep[oldId] = -40;
    SL.ui.toast("🏴 Ты разорвал союз с Кланом (бывший покровитель обижен: -40 Уважения).", "warn");
    SL.core.state.saveRun();
    this.openClansModal();
    SL.ui.render();
  },

  // Ежедневные плюшки Покровительства Клана!
  tickDailyClans: function(s) {
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
    this.ensureFields(s);
    var cs = s.clanState;
    if (!cs.patronId) return;
    if (!s.inventory) s.inventory = {};

    if (cs.patronId === "clan_dragon") {
      var giftD = (s.day % 2 === 0) ? "g_shred" : "p_berserk";
      s.inventory[giftD] = (s.inventory[giftD] || 0) + 1;
      SL.core.state.addLog("good", "🐉 [ПОДДЕРЖКА КЛАНА ДРАКОНА] В твою Сумку боя доставлена " + (giftD === "g_shred" ? "💣 Бомба Брони" : "🩸 Сыворотка Берсерка") + "!");
    } else if (cs.patronId === "clan_fox") {
      var giftF = (s.day % 2 === 0) ? "g_flash" : "g_smoke";
      s.inventory[giftF] = (s.inventory[giftF] || 0) + 1;
      if (s.day % 2 === 0) {
        s.gold += 50;
        SL.core.state.addLog("good", "🦊 [ПОДДЕРЖКА СИНДИКАТА] Получено +50 🪙 Золота Системы и ⬜ Ослепляющая граната!");
      }
    }
  },

  // === МОДАЛЬНОЕ ОКНО «🐉 ДВА ВЕЛИКИХ КЛАНА» ===
  openClansModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Великие Кланы")) return;
    this.ensureFields(s);
    var cs = s.clanState;
    var rIdx = SL.core.balance100 ? SL.core.balance100.rankIdxSafe(s.rank || "E") : 0;
    var tribCost = Math.round((320000 + rIdx * 380000) / 10000) * 10000;
    var myDists = SL.core.seoulMap ? SL.core.seoulMap.getPlayerDistrictCount(s) : 0;
    var self = this;

    var cards = ["clan_dragon", "clan_fox"].map(function(cid) {
      var cl = self.CLANS[cid];
      var rep = cs.rep[cid] || 0;
      var isPat = cs.patronId === cid;
      var isEn = cs.enemyId === cid;
      var trialDone = !!(cs.trialPassed && cs.trialPassed[cid]);
      var repPct = Math.max(0, Math.min(100, rep));
      var cdTask = Math.max(0, 2 - (s.day - (cs.lastTaskDay[cid] || -99)));
      var cdTrib = Math.max(0, 3 - (s.day - (cs.lastTributeDay[cid] || -99)));

      var perksHtml = cl.perks.map(function(p) { return '<div class="clan-perk-pill">✦ ' + p + '</div>'; }).join("");

      var actionsHtml = "";
      if (isPat) {
        actionsHtml =
          '<div class="txt-success" style="font-size:12px;font-weight:900;">👑 Ты находишься под защитой этого Клана! Элитные бойцы Клана дерутся за тебя!</div>' +
          '<button class="btn btn-ghost" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.greatClansCore.leavePatronage()">🏴 Разорвать союз с Кланом</button>';
      } else if (isEn) {
        actionsHtml =
          '<div class="txt-danger" style="font-size:12px;font-weight:900;">☠️ КРОВНАЯ ВРАЖДА! Захватывай их районы на карте Сеула за ×2 трофеев и +150 🪙!</div>';
      } else {
        actionsHtml =
          '<div class="grid-2">' +
            '<button class="btn btn-gold" style="min-height:40px;padding:6px;font-size:11px;" ' + (cdTrib > 0 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.payClanTribute(\'' + cid + '\')">💰 Дань (-₩' + Math.round(tribCost / 1000) + 'к → +8)' + (cdTrib > 0 ? (' [' + cdTrib + 'д]') : '') + '</button>' +
            '<button class="btn btn-primary" style="min-height:40px;padding:6px;font-size:11px;" ' + (cdTrib > 0 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.donateClanStones(\'' + cid + '\')">💎 15 камней → +12</button>' +
          '</div>' +
          '<button class="btn btn-danger" style="min-height:42px;padding:7px;font-size:12px;" ' + (cdTask > 0 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.startClanMissionBattle(\'' + cid + '\',false)">⚔️ Заказная зачистка врага Клана (+16 Уваж.)' + (cdTask > 0 ? (' • через ' + cdTask + 'д') : '') + '</button>' +
          (!trialDone
            ? '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:12px;" ' + (rep < 75 || myDists < 2 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.startClanMissionBattle(\'' + cid + '\',true)">' +
                (rep < 75 ? ("🔒 Испытание Крови (нужно 75 Уваж., сейчас " + rep + ")") : (myDists < 2 ? "🔒 Испытание Крови (нужно ≥ 2 района)" : "🔥 ПРОЙТИ ИСПЫТАНИЕ КРОВИ (Бой 1 на 1!)")) +
              '</button>'
            : '<button class="btn btn-success-ui" style="min-height:46px;font-size:13px;" ' + (rep < 90 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.acceptPatronage(\'' + cid + '\')">👑 ПРИНЯТЬ ПОКРОВИТЕЛЬСТВО КЛАНА!</button>');
      }

      return '<div class="clan-card-box ' + (cid === "clan_fox" ? "clan-fox" : "") + ' ' + (isPat ? "clan-patron" : "") + ' ' + (isEn ? "clan-enemy" : "") + '">' +
        '<div class="row-between"><b style="font-size:14.5px;">' + cl.ico + ' ' + cl.name + '</b><span class="pill ' + (isPat ? "pill-gold" : (isEn ? "pill-danger" : "")) + '">' + self.getRepTierLabel(rep, isPat, isEn) + '</span></div>' +
        '<div style="font-size:11.5px;color:#fde68a;">Лидер: <b>' + cl.boss + '</b></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + cl.lore + '</div>' +
        '<div><div class="row-between" style="font-size:11px;font-weight:800;"><span>Уважение Клана</span><span>' + rep + ' / 100</span></div><div class="bar-wrap" style="height:7px;"><div class="bar-fill clan-rep-bar" style="width:' + repPct + '%"></div></div></div>' +
        '<div>' + perksHtml + '</div>' +
        actionsHtml +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🐉 ДВА ВЕЛИКИХ ПОДПОЛЬНЫХ КЛАНА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card txt-dim" style="font-size:11.5px;">Два объединения сильнейших банд Сеула ведут вечную войну! Заслужить уважение тяжело: набери <b>75+ Уважения</b>, удерживай <b>≥ 2 района</b> и пройди <b>Испытание Крови</b>, чтобы получить Покровительство (второй Клан станет кровным врагом!).</div>' +
        '<div class="stack" style="gap:9px;">' + cards + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// 4. ИНТЕГРАЦИЯ ВСЕХ СИСТЕМ v1.1.3
// ==========================================
(function() {
  // === 1. УВЕЛИЧИВАЕМ ЦЕНЫ ВЗЯТОК В ТЮРЬМЕ (prison_system_v095.js) В 3–4 РАЗА! ===
  if (SL.data && Array.isArray(SL.data.prisonShopItems)) {
    SL.data.prisonShopItems.forEach(function(it) {
      if (it.id === "pi_dossier") it.cost = 280;
      if (it.id === "pi_pass") it.cost = 550;
      if (it.id === "pi_gold_cig") {
        it.costGold = 120;
        it.name = "Обмен 120 🪙 Золота → 50 🚬";
        it.desc = "Дорогой подпольный обмен 120 🪙 Золота Системы на 50 сигарет.";
      }
    });
  }
  if (SL.data && Array.isArray(SL.data.prisonEvents)) {
    SL.data.prisonEvents.forEach(function(ev) {
      if (ev.mId === 71) ev.ch[0].lbl = "🤝 Отдать 55 🚬 чтобы не смотрели";
      if (ev.mId === 75) ev.ch[1].lbl = "🚬 Заткнуть сигаретами (-45 🚬, +6 УДО)";
      if (ev.mId === 79) {
        ev.text = "Охранник шепчет: «Дай 130 🚬 — спишу тебе целый день в журнале!»";
        ev.ch[0].lbl = "💸 Отдать 130 🚬 → -1 день срока!";
      }
    });
  }
  if (SL.core.prison) {
    // Повышенный подкуп Начальника Тюрьмы: 450 🚬 или 950 🪙!
    SL.core.prison.bribeWardenRelease = function() {
      var s = SL.core.state.run;
      if (!s || !this.isInPrison(s)) return;
      var p = s.prisonState;
      if (p.cigarettes >= 450) {
        p.cigarettes -= 450;
        this.markMech(s, 33);
        this.releasePlayer(s, "Подкуп Начальника Тюрьмы (450 🚬)", 0, 0);
        return;
      }
      if (s.gold >= 950) {
        s.gold -= 950;
        this.markMech(s, 33);
        this.releasePlayer(s, "Тайный подкуп Начальника (950 🪙)", 0, 0);
        return;
      }
      SL.ui.toast("Начальник поднял таксу: нужно 450 🚬 сигарет ИЛИ 950 🪙 Золота Системы!", "danger");
    };

    // Обновляем обработку взяток в событиях тюрьмы под новые высокие цены!
    var origResEv113 = SL.core.prison.resolvePrisonEvent;
    SL.core.prison.resolvePrisonEvent = function(fnKey, mId) {
      var s = SL.core.state.run;
      if (s && this.isInPrison(s)) {
        var p = s.prisonState;
        if (fnKey === "bribe_15") {
          if (p.cigarettes < 55) { SL.ui.toast("Не хватает 55 🚬 для взятки! Охрана провела обыск.", "danger"); p.pendingEvent = null; SL.core.state.saveRun(); SL.ui.render(); return; }
          p.cigarettes -= 55; p.pendingEvent = null; this.markMech(s, mId); SL.ui.toast("Охрана закрыла глаза (-55 🚬)."); SL.core.state.saveRun(); SL.ui.render(); return;
        }
        if (fnKey === "bribe_12") {
          if (p.cigarettes < 45) { SL.ui.toast("Не хватает 45 🚬!", "danger"); p.pendingEvent = null; SL.core.state.saveRun(); SL.ui.render(); return; }
          p.cigarettes -= 45; p.behavior = Math.min(100, p.behavior + 6); p.pendingEvent = null; this.markMech(s, mId); SL.ui.toast("Крыса замолчала (-45 🚬)."); SL.core.state.saveRun(); SL.ui.render(); return;
        }
        if (fnKey === "buy_day") {
          if (p.cigarettes < 130) { SL.ui.toast("Надзиратель требует 130 🚬!", "danger"); p.pendingEvent = null; SL.core.state.saveRun(); SL.ui.render(); return; }
          p.cigarettes -= 130; p.pendingEvent = null; this.markMech(s, mId);
          if (this.reduceDays(s, 1, "крупная взятка надзирателю")) return;
          SL.ui.toast("👮 -1 день срока (-130 🚬)!", "gold"); SL.core.state.saveRun(); SL.ui.render(); return;
        }
      }
      return origResEv113.call(this, fnKey, mId);
    };

    // Обновляем отображение цены подкупа Начальника на экране Выхода в Тюрьме!
    var origPrScreen113 = SL.core.prison.renderPrisonScreen;
    SL.core.prison.renderPrisonScreen = function(s) {
      var html = origPrScreen113.call(this, s);
      var p = s ? s.prisonState : null;
      html = html.replace(/120 🚬 Сигарет<\/b> ИЛИ <b>180 🪙/g, "450 🚬 Сигарет</b> ИЛИ <b>950 🪙");
      html = html.replace(/\(120 🚬 \/ 180 🪙\)/g, "(450 🚬 / 950 🪙)");
      html = html.replace(/→ \+60 🚬/g, "→ +50 🚬");
      if (p && p.cigarettes < 450 && s.gold < 950) {
        html = html.replace(/onclick="SL\.core\.prison\.bribeWardenRelease\(\)"/g, 'disabled onclick="SL.core.prison.bribeWardenRelease()"');
      }
      return html;
    };
  }

  // === 2. ПЕРЕХВАТ «ПОГАСИТЬ» БЕЗ ДЕНЕГ -> ОКНО «ВЗЯТЬ КРЕДИТ?» -> БАНК СЕУЛА! ===
  if (SL.core.assoc && SL.core.assoc.payFine) {
    var origPayFine113 = SL.core.assoc.payFine;
    SL.core.assoc.payFine = function() {
      var s = SL.core.state.run;
      if (s && s.assocState && s.assocState.unpaidFine > 0 && s.won < s.assocState.unpaidFine) {
        SL.core.bankPlus.promptTakeLoan(s.assocState.unpaidFine, "оплата штрафа Ассоциации");
        return;
      }
      return origPayFine113.call(this);
    };
  }

  // Глобальный перехватчик кликов по ЛЮБОЙ кнопке «Погасить» в базовом движке (seoul_life / engine), если у игрока нет денег!
  document.addEventListener("click", function(ev) {
    var btn = ev.target ? ev.target.closest("button") : null;
    if (!btn) return;
    var txt = (btn.textContent || "").trim();
    if (!/погасить|оплатить штраф|вернуть долг/i.test(txt)) return;
    if (/bankPlus/.test(btn.getAttribute("onclick") || "")) return;

    var s = SL.core.state ? SL.core.state.run : null;
    if (!s) return;
    // Извлекаем сумму из текста кнопки (например «Погасить -₩350 000»)
    var cleaned = txt.replace(/\s+/g, "");
    var mNum = cleaned.match(/(\d{4,9})/);
    var req = mNum ? parseInt(mNum[1], 10) : 0;
    if (btn.disabled || (req > 0 && s.won < req) || s.won <= 0) {
      ev.preventDefault();
      ev.stopPropagation();
      SL.core.bankPlus.promptTakeLoan(req || 150000, txt.slice(0, 36));
    }
  }, true);

  // Снимаем disabled с кнопок «Оплатить штраф Ассоциации» чтобы игрок мог нажать и перейти в Банк за кредитом!
  if (SL.core.assoc && SL.core.assoc.renderAssociationView) {
    var origAssView113 = SL.core.assoc.renderAssociationView;
    SL.core.assoc.renderAssociationView = function(s) {
      var html = origAssView113.call(this, s);
      html = html.replace(/disabled\s+onclick="SL\.core\.assoc\.payFine\(\)"/g, 'onclick="SL.core.assoc.payFine()"');
      return html;
    };
  }

  // Добавляем кнопку «🏦 Банк Сеула (Кредиты до ₩50М)» в Сеул (tabCity) и в Дела (tabJobs)!
  var origTabCity113 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity113.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.bankPlus.ensureFields(s);
    var debt = SL.core.bankPlus.getTotalDebt(s);
    var bankBtn = '<button class="karma-pill-btn ' + (debt > 0 ? "kp-shadow" : "kp-neutral") + '" onclick="SL.core.bankPlus.openBankModal()">' +
      '<span>🏦 Банк Сеула (Кредиты до ₩50М)</span>' +
      '<span class="pill ' + (debt > 0 ? "pill-danger" : "pill-gold") + '">' + (debt > 0 ? ("Долг ₩" + Math.round(debt / 1000) + "к") : "Открыть ▸") + '</span>' +
    '</button>';
    var kPos = html.indexOf('<button class="karma-pill-btn');
    if (kPos !== -1) {
      var kEnd = html.indexOf('</button>', kPos);
      if (kEnd !== -1) html = html.slice(0, kEnd + 9) + bankBtn + html.slice(kEnd + 9);
    }
    return html;
  };

  // === 3. УВЕЛИЧИВАЕМ ЛИМИТ ИМЕННЫХ БОЙЦОВ БАНДЫ (ДЛЯ 20+ ЧЛЕНОВ!) И ДОБАВЛЯЕМ ФИЛЬТР ПО РАНГУ В ВЕРБОВКЕ ===
  if (SL.core.gangsV2 && SL.core.gangsV2.getLevelCfg) {
    var origLvCfg113 = SL.core.gangsV2.getLevelCfg;
    SL.core.gangsV2.getLevelCfg = function(lv) {
      var cfg = Object.assign({}, origLvCfg113.call(this, lv));
      var l = Math.max(1, Math.min(10, lv || 1));
      // Большие банды: до 24 именных одиночек и до 60 боевиков на 10-м уровне!
      var namedCaps = [0, 3, 5, 7, 9, 12, 14, 16, 19, 21, 24];
      var fightCaps = [0, 8, 12, 16, 22, 28, 34, 40, 46, 52, 60];
      cfg.maxNamed = namedCaps[l];
      cfg.maxFighters = fightCaps[l];
      return cfg;
    };
  }

  // Лимит штата Бизнеса повышен до 10 одиночек + обновляем счётчик (30 одиночек бизнеса!)
  if (SL.core.balance100) {
    SL.core.balance100.MAX_BIZ_STAFF = 10;
  }

  // Фильтр по рангу в вербовке одиночек банды (40 Тёмных Одиночек!) + скидка -30% от Клана Лис!
  if (SL.core.gangsV2 && SL.core.gangsV2.openNpcRecruitModal) {
    SL.core.gangsV2._lwRankFilter = "ALL";
    var origRecModal113 = SL.core.gangsV2.openNpcRecruitModal;
    SL.core.gangsV2.openNpcRecruitModal = function() {
      var s = SL.core.state.run;
      if (!s) return;
      SL.core.greatClansCore.ensureFields(s);
      var foxDisc = (s.clanState.patronId === "clan_fox") ? 0.70 : 1.0;

      // Временно фильтруем список одиночек по рангу (если выбран)
      var rf = this._lwRankFilter || "ALL";
      var origGangArr = SL.data.loneWolves.gang;
      if (rf !== "ALL") {
        SL.data.loneWolves.gang = origGangArr.filter(function(x) { return x.rank === rf; });
      }
      if (foxDisc < 1.0) {
        SL.data.loneWolves.gang = SL.data.loneWolves.gang.map(function(x) {
          return Object.assign({}, x, { cost: Math.round((x.cost * foxDisc) / 1000) * 1000 });
        });
      }
      origRecModal113.call(this);
      SL.data.loneWolves.gang = origGangArr;

      // Вставляем панель фильтров E..S прямо внутрь открытой модалки вербовки!
      var box = document.getElementById("modal-box");
      if (box && box.textContent.indexOf("ВЕРБОВКА ОДИНОЧЕК В БАНДУ") !== -1) {
        var rTabs = '<div class="lw-rank-tabs">' + ["ALL", "E", "D", "C", "B", "A", "S"].map(function(rk) {
          return '<button class="chip ' + (rf === rk ? "active" : "") + '" onclick="SL.core.gangsV2._lwRankFilter=\'' + rk + '\';SL.core.gangsV2.openNpcRecruitModal()">' + (rk === "ALL" ? "Все" : rk) + '</button>';
        }).join("") + '</div>';
        var stackEl = box.querySelector(".stack");
        if (stackEl && !box.querySelector(".lw-rank-tabs")) {
          var div = document.createElement("div");
          div.innerHTML = rTabs + (foxDisc < 1.0 ? '<div class="txt-gold" style="font-size:11px;font-weight:800;margin-top:4px;">🦊 Покровительство Синдиката: скидка -30% на вербовку!</div>' : '');
          var grid2 = stackEl.querySelector(".grid-2");
          if (grid2 && grid2.nextSibling) stackEl.insertBefore(div, grid2.nextSibling);
          else stackEl.appendChild(div);
        }
        // Заменяем захардкоженное «(10)» на реальное «(40)»
        box.innerHTML = box.innerHTML.replace(/Одиночки банды \(10\)/g, "Одиночки банды (" + origGangArr.length + ")");
      }
    };
  }

  // === 4. ПОДКЛЮЧЕНИЕ КЛАНОВ К КАРТЕ СЕУЛА, БОЯМ, ДОХОДУ И УВЕДОМЛЕНИЯМ О ВОЙНАХ БАНД! ===
  var origMig113 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig113.call(this, raw);
    SL.core.bankPlus.ensureFields(s);
    SL.core.greatClansCore.ensureFields(s);
    s.version = "1.1.3";
    return s;
  };

  var origNewDay113 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay113.call(this);
    var s = SL.core.state.run;
    if (!s || SL.core.state.screen === "defeat") return;
    SL.core.bankPlus.tickDailyBank(s);
    SL.core.greatClansCore.tickDailyClans(s);
  };

  // 🔔 УВЕДОМЛЕНИЯ О ВОЙНАХ БАНД после хода ИИ на карте Сеула + уважение Покровительства Клана!
  if (SL.core.turfAI && SL.core.turfAI.tickDailyAI) {
    var origAi113 = SL.core.turfAI.tickDailyAI;
    SL.core.turfAI.tickDailyAI = function(s) {
      var prevLen = (s && s.seoulMap24 && s.seoulMap24.activeMoves) ? s.seoulMap24.activeMoves.length : 0;
      var ret = origAi113.call(this, s);
      if (!s || !s.seoulMap24) return ret;

      SL.core.greatClansCore.ensureFields(s);
      var cs = s.clanState;

      // Если на игрока напала союзная банда его Клана-Покровителя — отменяем нападение!
      if (cs.patronId && s.seoulMap24.pendingDefense) {
        var atkG = SL.core.seoulMap.getGangById(s.seoulMap24.pendingDefense.attackerId);
        if (atkG && atkG.clan === cs.patronId) {
          s.seoulMap24.pendingDefense = null;
        }
      }

      // Отправляем живое уведомление 🔔 о событиях Войны Банд на карте Сеула!
      if (SL.core.notify && s.gangState && s.gangState.created && !(SL.core.prison && SL.core.prison.isInPrison(s))) {
        var todayMoves = (s.seoulMap24.activeMoves || []).filter(function(mv) { return mv.day === s.day; });
        var capturedToday = todayMoves.filter(function(mv) { return mv.outcome === "captured"; });
        if (capturedToday.length > 0) {
          var hl = capturedToday[0];
          var gA = SL.core.seoulMap.getGangById(hl.atkId);
          var tD = SL.core.seoulMap.getDistrictById(hl.toId);
          var isWipe = hl.msg && hl.msg.indexOf("ВЫБИТА") !== -1;
          SL.core.notify.push({
            tag: isWipe ? "БАНДА УНИЧТОЖЕНА!" : "ВОЙНА БАНД В СЕУЛЕ",
            ico: isWipe ? "☠️" : (gA ? gA.ico : "⚔️"),
            tone: isWipe ? "danger" : "violet",
            title: (gA ? gA.name : "Банда") + " захватила " + (tD ? tD.name : "район") + "!",
            text: (capturedToday.length > 1 ? ("Всего захватов за день: " + capturedToday.length + ". ") : "") + "Открой Карту Сеула и посмотри анимацию фронта!",
            action: "empire"
          });
        }
      }
      return ret;
    };
  }

  // Бонус дохода от Покровительства Клана (+22% Дракон / +30% Лисы)
  if (SL.core.seoulMap && SL.core.seoulMap.calcDailyMapIncome) {
    var origMapInc113 = SL.core.seoulMap.calcDailyMapIncome;
    SL.core.seoulMap.calcDailyMapIncome = function(s) {
      var val = origMapInc113.call(this, s);
      if (val > 0 && s && s.clanState && s.clanState.patronId) {
        var mult = s.clanState.patronId === "clan_fox" ? 1.30 : 1.22;
        val = Math.round(val * mult);
      }
      return val;
    };
  }

  // Элитные бойцы Клана-Покровителя выходят в каждый бой банды!
  if (SL.core.gangs && SL.core.gangs.buildGangBattleSquad) {
    var origSq113 = SL.core.gangs.buildGangBattleSquad;
    SL.core.gangs.buildGangBattleSquad = function(s) {
      var sq = origSq113.call(this, s);
      if (!s || !s.clanState || !s.clanState.patronId) return sq;
      var cl = SL.core.greatClansCore.CLANS[s.clanState.patronId];
      if (cl && cl.allyUnit && sq.length < 6) {
        sq.push(Object.assign({}, cl.allyUnit, { id: cl.allyUnit.id + "_1", maxHp: cl.allyUnit.hp, crit: 22, lootShare: 0, isRandom: false, alive: true, fled: false }));
      }
      if (cl && cl.allyUnit && sq.length < 6) {
        sq.push(Object.assign({}, cl.allyUnit, { id: cl.allyUnit.id + "_2", name: cl.allyUnit.name + " II", maxHp: cl.allyUnit.hp, crit: 22, lootShare: 0, isRandom: false, alive: true, fled: false }));
      }
      return sq;
    };
  }

  // Бонус Уважения и ×2 трофеи при захвате района враждебного Клана!
  if (SL.core.seoulMap && SL.core.seoulMap.onMapWarVictory) {
    var origMapVic113 = SL.core.seoulMap.onMapWarVictory;
    SL.core.seoulMap.onMapWarVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var prevOwner = c ? c.mapPrevOwner : null;
      var prevG = prevOwner ? SL.core.seoulMap.getGangById(prevOwner) : null;
      var ret = origMapVic113.call(this);
      if (s && prevG && prevG.clan) {
        SL.core.greatClansCore.ensureFields(s);
        var cs = s.clanState;
        var opposite = (prevG.clan === "clan_dragon") ? "clan_fox" : "clan_dragon";
        SL.core.greatClansCore.addClanRep(s, prevG.clan, -18);
        SL.core.greatClansCore.addClanRep(s, opposite, 10);
        if (cs.enemyId === prevG.clan) {
          s.won += 350000; s.gold += 150;
          SL.core.state.addLog("good", "🔥 [КРОВНАЯ ВРАЖДА КЛАНОВ!] За захват района враждебного Клана получены двойные трофеи: +₩350 000 и +150 🪙!");
          SL.ui.toast("🔥 Трофей Клановой Войны: +₩350к и +150 🪙!", "gold");
        }
        SL.core.state.saveRun();
      }
      return ret;
    };
  }

  // Кнопка «🐉 Великие Кланы (Покровительство)» прямо в карточке управления бандой!
  if (SL.core.gangsV2 && SL.core.gangsV2.renderGangLevelAndOpsCard) {
    var origOpsCard113 = SL.core.gangsV2.renderGangLevelAndOpsCard;
    SL.core.gangsV2.renderGangLevelAndOpsCard = function(s) {
      var html = origOpsCard113.call(this, s);
      SL.core.greatClansCore.ensureFields(s);
      var cs = s.clanState;
      var patCl = cs.patronId ? SL.core.greatClansCore.CLANS[cs.patronId] : null;
      var clanBtn = '<button class="btn ' + (patCl ? "btn-success-ui" : "btn-gold") + '" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.greatClansCore.openClansModal()">' +
        (patCl ? (patCl.ico + ' Покровитель: ' + patCl.name.split("«")[1].replace("»", "") + ' (Открыть ▸)') : ('🐉 Два Великих Клана (🐉 ' + (cs.rep.clan_dragon || 0) + ' • 🦊 ' + (cs.rep.clan_fox || 0) + ') ▸')) +
      '</button>';
      var lastDiv = html.lastIndexOf('</div>');
      if (lastDiv !== -1) html = html.slice(0, lastDiv) + clanBtn + html.slice(lastDiv);
      return html;
    };
  }

  // Победа / Поражение в заданиях и Испытании Крови Кланов!
  var origVic113 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isClanMission) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic113.call(this);
        SL.core.combat3._pendingVictory = function() {
          if (SL.core.audio) SL.core.audio.playSfx("victory");
          SL.core.greatClansCore.onClanBattleVictory();
        };
        return;
      }
      SL.core.greatClansCore.onClanBattleVictory();
      return;
    }
    return origVic113.call(this);
  };

  var origDef113 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isClanMission) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef113.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = function() { SL.core.greatClansCore.onClanBattleLoss(); };
        return;
      }
      SL.core.greatClansCore.onClanBattleLoss();
      return;
    }
    return origDef113.call(this, cause, repPenalty);
  };

  // Версия v1.1.3 на Титульном экране
  var origViewTitle113 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle113.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.1.3 • Два Великих Клана, 50 Новых Одиночек и Банк Сеула 2.0"
    );
  };
})();
