window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 11/20 (v0.6.0): РЕФОРМА ГИЛЬДИЙ
// 30 уникальных гильдий (15 Корея + 15 Мир), 16–22 бойцов в каждой (~550+ охотников),
// Строгий фикс числа S-рангов по реальному составу,
// Удаление Войн гильдий и удаление читерских субподрядов из досье гильдий!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.0";
}

(function() {
  // ==========================================
  // 1. РАСШИРЕНИЕ ДО 30 УНИКАЛЬНЫХ ГИЛЬДИЙ (15 КОРЕЯ + 15 МИР)
  // ==========================================
  var NEW_KR_GUILDS = [
    {
      id: "kg_crimson_dawn", name: "Гильдия «Алый Рассвет»", city: "Сувон", rank: "A", sRanks: 0,
      leader: "Ли Хён Сок", power: 4100,
      desc: "Амбициозная столичная гильдия пригорода. Делает ставку на агрессивных мечников и огненных магов A/B-ранга.",
      details: {
        hq: "Крепость Хвасон, Сувон", founded: 2019, treasury: "88 млрд ₩",
        specialty: "Быстрые штурмовые рейды B/A-ранга", favorsKarma: "neutral",
        doctrine: "Скорость зачистки решает всё. Поощряют инициативных бойцов без лишней бюрократии.",
        perkAlly: "Скидка -20% на найм бойцов «Алого Рассвета»",
        match: ["Гильдия «Алый Рассвет»", "Алый Рассвет"]
      }
    },
    {
      id: "kg_gwangju_shield", name: "Гильдия «Бастион Кванджу»", city: "Кванджу", rank: "B", sRanks: 0,
      leader: "Чон Тхэ У", power: 3350,
      desc: "Юго-западный щит Кореи. Славится крепкими танками и минимальными потерями в рейдах.",
      details: {
        hq: "Опорный Центр, Кванджу", founded: 2018, treasury: "71 млрд ₩",
        specialty: "Оборона прорывов и спасение гражданских", favorsKarma: "light",
        doctrine: "Ни один товарищ не остаётся за спиной. Презрительно относятся к мародёрам.",
        perkAlly: "Скидка -20% на найм защитников «Бастиона»",
        match: ["Гильдия «Бастион Кванджу»", "Бастион Кванджу"]
      }
    },
    {
      id: "kg_daejeon_arc", name: "Гильдия «Арканум Тэджона»", city: "Тэджон", rank: "B", sRanks: 0,
      leader: "Юн Со Ён", power: 3150,
      desc: "Научно-магическая гильдия центра Кореи. Объединяет лучших магов, целителей и исследователей кристаллов.",
      details: {
        hq: "Институт Маны, Тэджон", founded: 2019, treasury: "66 млрд ₩",
        specialty: "Магическая артиллерия и рунная алхимия", favorsKarma: "light",
        doctrine: "Знание сильнее грубой стали. Вкладывают миллионы в изучение разломов.",
        perkAlly: "Скидка -20% на найм магов и целителей «Арканума»",
        match: ["Гильдия «Арканум Тэджона»", "Арканум Тэджона"]
      }
    },
    {
      id: "kg_jeju_watch", name: "Гильдия «Дозор Чеджу»", city: "Чеджу", rank: "B", sRanks: 0,
      leader: "Пак До Хён", power: 2850,
      desc: "Пограничная гильдия патруля пролива. Закалённые разведчики, ежедневно отслеживающие активность муравьёв.",
      details: {
        hq: "Береговой Форт, Чеджу", founded: 2020, treasury: "49 млрд ₩",
        specialty: "Разведка, стрельба и морские разломы", favorsKarma: "neutral",
        doctrine: "Холодный расчёт и бдительность. Привыкли работать в экстремальных условиях.",
        perkAlly: "Скидка -20% на найм разведчиков «Дозора»",
        match: ["Гильдия «Дозор Чеджу»", "Дозор Чеджу"]
      }
    },
    {
      id: "kg_ulsan_forge", name: "Гильдия «Молот Ульсана»", city: "Ульсан", rank: "C", sRanks: 0,
      leader: "Ким Гён Мин", power: 2350,
      desc: "Промышленная гильдия кузнецов и бойцов ближнего боя, контролирующая портовые Врата Ульсана.",
      details: {
        hq: "Заводской Сектор, Ульсан", founded: 2020, treasury: "42 млрд ₩",
        specialty: "Добыча руды маны и тяжёлый ближний бой", favorsKarma: "neutral",
        doctrine: "Честный труд, тяжёлая броня и никакого пафоса Каннама.",
        perkAlly: "Скидка -20% на найм бойцов «Молота»",
        match: ["Гильдия «Молот Ульсана»", "Молот Ульсана"]
      }
    },
    {
      id: "kg_gangbuk_wolves", name: "Гильдия «Волки Канбука»", city: "Сеул (Канбук)", rank: "C", sRanks: 0,
      leader: "Чхве Ён Джэ", power: 1950,
      desc: "Жёсткая уличная гильдия северного Сеула. Берётся за грязные и рискованные разломы, от которых бегут другие.",
      details: {
        hq: "Складская База, Канбук, Сеул", founded: 2021, treasury: "29 млрд ₩",
        specialty: "Ночные рейды, ассасины и теневые контракты", favorsKarma: "dark",
        doctrine: "Выживает стая. Не любят Ассоциацию и уважают только силу.",
        perkAlly: "Скидка -20% на найм ассасинов «Волков»",
        match: ["Гильдия «Волки Канбука»", "Волки Канбука"]
      }
    },
    {
      id: "kg_han_river", name: "Гильдия «Стражи Хангана»", city: "Сеул (Ёыйдо)", rank: "D", sRanks: 0,
      leader: "Син Джи Хун", power: 1450,
      desc: "Добровольческая гильдия молодых охотников C/D/E рангов. Лучший трамплин для старта карьеры в Сеуле.",
      details: {
        hq: "Пирс Ёыйдо, Сеул", founded: 2022, treasury: "18 млрд ₩",
        specialty: "Зачистка городских D/E-врат и обучение новичков", favorsKarma: "light",
        doctrine: "Даже слабый охотник в слаженном строю способен закрыть разлом.",
        perkAlly: "Скидка -20% на найм молодых бойцов «Стражей»",
        match: ["Гильдия «Стражи Хангана»", "Стражи Хангана"]
      }
    }
  ];

  var NEW_WORLD_GUILDS = [
    {
      id: "wg_borealis", name: "Гильдия «Северное Сияние»", country: "Канада", flag: "🇨🇦", rank: "S", sRanks: 1, national: 0,
      leader: "Джей Эштон", power: 12400,
      desc: "Крупнейшая гильдия Канады. Специализируется на ледяных разломах и защите северного континента.",
      details: {
        hq: "Башня Торонто, Канада", founded: 2017, treasury: "1.1 трлн ₩",
        specialty: "Арктические и Красные Врата", favorsKarma: "light",
        doctrine: "Стойкость, взаимовыручка и безупречная репутация на международной арене.",
        perkAlly: "Скидка -20% на найм канадских охотников",
        match: ["Северное Сияние"]
      }
    },
    {
      id: "wg_amazon", name: "Гильдия «Ягуар Амазонии»", country: "Бразилия", flag: "🇧🇷", rank: "S", sRanks: 1, national: 0,
      leader: "Джонас де Силва", power: 13100,
      desc: "Сильнейшая гильдия Южной Америки во главе с легендарным охотником Джонасом де Силвой.",
      details: {
        hq: "Цитадель Сан-Паулу, Бразилия", founded: 2017, treasury: "1.2 трлн ₩",
        specialty: "Скоростной бой, джунглевые разломы и звери-боссы", favorsKarma: "neutral",
        doctrine: "Дикий напор и инстинкт хищника. Уважают дерзких одиночек.",
        perkAlly: "Скидка -20% на найм бразильских рейдеров",
        match: ["Ягуар Амазонии"]
      }
    },
    {
      id: "wg_southern_cross", name: "Гильдия «Южный Крест»", country: "Австралия", flag: "🇦🇺", rank: "A", sRanks: 0, national: 0,
      leader: "Лиам Харпер", power: 9800,
      desc: "Главная ударная сила Океании. Защищает побережье от морских и пустынных прорывов Врат.",
      details: {
        hq: "Сидней-Харбор Форт, Австралия", founded: 2018, treasury: "760 млрд ₩",
        specialty: "Дальний бой и охота на гигантских тварей", favorsKarma: "light",
        doctrine: "Спокойный юмор перед лицом смертельной опасности и жёсткая дисциплина.",
        perkAlly: "Скидка -20% на найм австралийских охотников",
        match: ["Южный Крест"]
      }
    },
    {
      id: "wg_iberia", name: "Орден «Золотая Шпага»", country: "Испания", flag: "🇪🇸", rank: "A", sRanks: 0, national: 0,
      leader: "Матео Варгас", power: 9200,
      desc: "Элитный европейский орден дуэлянтов и мастеров клинка из Мадрида.",
      details: {
        hq: "Дворец Клинка, Мадрид, Испания", founded: 2018, treasury: "690 млрд ₩",
        specialty: "Дуэльное фехтование и пробитие брони", favorsKarma: "light",
        doctrine: "Честь клинка и зрелищные победы на мировых аренах.",
        perkAlly: "Скидка -20% на найм испанских дуэлянтов",
        match: ["Золотая Шпага"]
      }
    },
    {
      id: "wg_legion_rome", name: "Гильдия «Преторианцы»", country: "Италия", flag: "🇮🇹", rank: "A", sRanks: 0, national: 0,
      leader: "Лука Моретти", power: 8600,
      desc: "Дисциплинированная гильдия Средиземноморья, возродившая тактику фаланг против орд монстров.",
      details: {
        hq: "Форум Охотников, Рим, Италия", founded: 2018, treasury: "620 млрд ₩",
        specialty: "Танковые фаланги и командные турниры", favorsKarma: "neutral",
        doctrine: "Порядок, строй и холодный тактический расчёт.",
        perkAlly: "Скидка -20% на найм итальянских легионеров",
        match: ["Преторианцы"]
      }
    },
    {
      id: "wg_savanna", name: "Гильдия «Львы Капстада»", country: "ЮАР", flag: "🇿🇦", rank: "A", sRanks: 0, national: 0,
      leader: "Табо Ндлову", power: 8100,
      desc: "Лидер африканского континента. Бесстрашные следопыты и охотники на гигантских зверей саванны.",
      details: {
        hq: "Бастион Кейптауна, ЮАР", founded: 2019, treasury: "540 млрд ₩",
        specialty: "Выслеживание, охота на боссов и выносливость", favorsKarma: "neutral",
        doctrine: "Уважение к силе и нетерпимость к предательству в отряде.",
        perkAlly: "Скидка -20% на найм африканских охотников",
        match: ["Львы Капстада"]
      }
    }
  ];

  // Удаляем дубликат wg_hunters_kr из worldGuilds, чтобы было ровно 15 Корея + 15 Мир = 30 уникальных гильдий!
  SL.data.worldGuilds = (SL.data.worldGuilds || []).filter(function(g) { return g.id !== "wg_hunters_kr"; });

  NEW_KR_GUILDS.forEach(function(g) {
    if (!SL.data.koreanGuilds.some(function(x) { return x.id === g.id; })) {
      SL.data.koreanGuilds.push({
        id: g.id, name: g.name, city: g.city, rank: g.rank,
        sRanks: g.sRanks, leader: g.leader, power: g.power, desc: g.desc
      });
    }
    SL.data.guildDetails[g.id] = g.details;
  });

  NEW_WORLD_GUILDS.forEach(function(g) {
    if (!SL.data.worldGuilds.some(function(x) { return x.id === g.id; })) {
      SL.data.worldGuilds.push({
        id: g.id, name: g.name, country: g.country, flag: g.flag, rank: g.rank,
        sRanks: g.sRanks, national: g.national, leader: g.leader, power: g.power, desc: g.desc
      });
    }
    SL.data.guildDetails[g.id] = g.details;
  });

  // Фикс матча Белого Тигра (убираем "Ветеран «Белого Тигра»", чтобы отставной Ын Сок не давал ложного 2-го S-ранга!)
  if (SL.data.guildDetails.kg_whitetiger) {
    SL.data.guildDetails.kg_whitetiger.match = ["Гильдия «Белый Тигр»", "Белый Тигр"];
  }
  // Привязываем Джонаса де Силву к бразильской гильдии «Ягуар Амазонии»
  var jonas = (SL.data.hunters || []).find(function(h) { return h.id === "hw_jonas"; });
  if (jonas) jonas.guild = "Ягуар Амазонии";

  // ==========================================
  // 2. ИСПРАВЛЕНИЕ ПЕРЕИЗБЫТКА S-РАНГОВ В КОРЕЙСКИХ ГИЛЬДИЯХ
  // (В npcs.js случайные неканонические npc_s_* были приписаны к корейским гильдиям — переводим их в A-ранг!)
  // ==========================================
  (SL.data.hunters || []).forEach(function(h) {
    if (h.id && h.id.indexOf("npc_") === 0 && (h.rank === "S" || h.rank === "S+" || h.rank === "SS")) {
      h.rank = "A";
      h.power = Math.min(2600, Math.max(1150, Math.round((h.power || 2000) * 0.48)));
      h.hp = Math.min(2200, Math.max(900, Math.round((h.hp || 1800) * 0.48)));
      h.atk = Math.min(260, Math.max(125, Math.round((h.atk || 240) * 0.52)));
      h.def = Math.min(95, Math.max(42, Math.round((h.def || 85) * 0.52)));
      h.hireFee = Math.min(480000, Math.max(240000, Math.round((h.hireFee || 400000) * 0.42 / 1000) * 1000));
      h.signature = (h.signature || "Техника").replace("[S]", "[A]").replace("[SS]", "[A]");
      h.bio = (h.bio || "").replace("S-ранга", "A-ранга").replace("SS-ранга", "A-ранга");
    }
  });

  // ==========================================
  // 3. ГЕНЕРАЦИЯ РЯДОВЫХ ЧЛЕНОВ (НЕ КАНОН) ДО 16–22 В КАЖДОЙ ИЗ 30 ГИЛЬДИЙ
  // Полностью детерминированный генератор (одинаковые ID при каждом запуске -> сейвы 100% совместимы!)
  // ==========================================
  var ROLES = [
    { key: "tank",     name: "Танк",      hpM: 1.32, atkM: 0.78, defM: 1.38, crit: 8,  sig: "Стена Щита",        perk: "+12% защиты и +8% HP в строю." },
    { key: "fighter",  name: "Боец",      hpM: 1.05, atkM: 1.05, defM: 1.00, crit: 12, sig: "Рассекающий Натиск", perk: "+8% физического урона в авангарде." },
    { key: "assassin", name: "Ассасин",   hpM: 0.85, atkM: 1.18, defM: 0.80, crit: 20, sig: "Теневой Укол",       perk: "+12% урона и +8% крита." },
    { key: "mage",     name: "Маг",       hpM: 0.82, atkM: 1.22, defM: 0.75, crit: 14, sig: "Шквал Маны",         perk: "+10% урона, +10% MP и AOE по ордам." },
    { key: "ranger",   name: "Стрелок",   hpM: 0.88, atkM: 1.08, defM: 0.82, crit: 18, sig: "Пронзающий Залп",    perk: "+10% крита и +6% атаки из тыла." },
    { key: "healer",   name: "Целитель",  hpM: 0.96, atkM: 0.65, defM: 0.90, crit: 8,  sig: "Поток Исцеления",    perk: "Лечит раненых союзников в бою и после." },
    { key: "scout",    name: "Разведчик", hpM: 0.90, atkM: 0.92, defM: 0.86, crit: 16, sig: "Метка Охотника",     perk: "+8% Золота, +10% побега, накладывает Метку." }
  ];

  var TRAITS = [
    { key: "brave",    name: "Храбрый" },
    { key: "loyal",    name: "Верный" },
    { key: "tactical", name: "Расчётливый" },
    { key: "greedy",   name: "Жадный" },
    { key: "coward",   name: "Трусливый" },
    { key: "psycho",   name: "Психопат" }
  ];

  var RANK_BASE = {
    E: { pow: 55,   hp: 52,   atk: 11,  def: 3,   fee: 20000,   share: 9,  gold: 20,   won: 24000 },
    D: { pow: 175,  hp: 145,  atk: 26,  def: 9,   fee: 48000,   share: 10, gold: 55,   won: 68000 },
    C: { pow: 440,  hp: 360,  atk: 58,  def: 21,  fee: 115000,  share: 11, gold: 145,  won: 175000 },
    B: { pow: 1080, hp: 860,  atk: 118, def: 44,  fee: 260000,  share: 12, gold: 380,  won: 460000 },
    A: { pow: 2350, hp: 1850, atk: 225, def: 82,  fee: 620000,  share: 13, gold: 980,  won: 1300000 },
    S: { pow: 6400, hp: 4600, atk: 440, def: 165, fee: 2200000, share: 15, gold: 4200, won: 6500000 }
  };

  var NAME_POOLS = {
    kr: {
      first: ["Ким", "Ли", "Пак", "Чхве", "Чон", "Кан", "Чо", "Юн", "Чан", "Лим", "Хан", "О", "Со", "Син", "Квон", "Хван", "Ан", "Сон", "Рю", "Хон"],
      last:  ["Мин Джун", "Со Ён", "Джи Хун", "Хён У", "До Юн", "Ха Ын", "Тхэ Хён", "Су Бин", "Джун Хёк", "Ын Би", "Сын Хо", "Джи Вон", "Гён Су", "Ю Джин", "Дон Хён", "Бо Ра", "Чжэ Мин", "Со Джин", "У Сок", "Да Сом"]
    },
    us: {
      first: ["Маркус", "Дерек", "Этан", "Коул", "Ханна", "Клэр", "Тайлер", "Райан", "Логан", "Эбби", "Джейсон", "Меган", "Кайл", "Брук", "Нейтан"],
      last:  ["Вэнс", "Харрис", "Брукс", "Риддл", "Коллинз", "Фостер", "Грант", "Стоун", "Уоррен", "Мерсер", "Блейк", "Кросби", "Прайс", "Хейс", "Кейн"]
    },
    cn: {
      first: ["Чэнь", "Ван", "Линь", "Чжан", "Чжоу", "У", "Сюй", "Сунь", "Ху", "Гао", "Чжэн", "Ма", "Тан", "Фэн", "Юй"],
      last:  ["Вэй", "Лун", "Мэй", "Цзюнь", "Фэй", "Сюэ", "Хао", "Янь", "Чэн", "Лин", "Тао", "Цзин", "Бо", "Юнь", "Шэн"]
    },
    jp: {
      first: ["Такахаси", "Сато", "Судзуки", "Танака", "Ватанабэ", "Ямамото", "Накамура", "Кобаяси", "Като", "Ёсида", "Ямада", "Сасаки", "Ито", "Мори", "Фудзита"],
      last:  ["Рэн", "Кэндзи", "Аой", "Харуто", "Юки", "Сора", "Даики", "Рина", "Кадзуки", "Мисаки", "Шин", "Кота", "Юна", "Такуми", "Акира"]
    },
    in: {
      first: ["Арджун", "Викрам", "Рохан", "Кабир", "Адитья", "Прия", "Аня", "Дева", "Рахул", "Нихил", "Иша", "Самир", "Каран", "Мира", "Варун"],
      last:  ["Шарма", "Патель", "Верма", "Сингх", "Наир", "Рао", "Мехта", "Капур", "Дас", "Чопра", "Гупта", "Бос", "Малик", "Джоши", "Сен"]
    },
    fr: {
      first: ["Лукас", "Жюльен", "Матье", "Камиль", "Клоэ", "Николя", "Ромен", "Элоди", "Тео", "Себастьен", "Адель", "Венсан", "Лео", "Манон", "Анри"],
      last:  ["Моро", "Лоран", "Симон", "Мишель", "Лефевр", "Гарнье", "Шевалье", "Дюбуа", "Руссо", "Бернар", "Мерсье", "Фурнье", "Жирар", "Блан", "Рош"]
    },
    de: {
      first: ["Макс", "Йонас", "Феликс", "Никлас", "Ханна", "Лена", "Тим", "Штефан", "Флориан", "Клара", "Ян", "Мориц", "Тобиас", "Софи", "Бен"],
      last:  ["Вебер", "Вагнер", "Беккер", "Хоффман", "Шульц", "Кох", "Бауэр", "Кляйн", "Вольф", "Шрёдер", "Нойманн", "Шварц", "Браун", "Крюгер", "Хартман"]
    },
    ru: {
      first: ["Алексей", "Дмитрий", "Сергей", "Иван", "Андрей", "Елена", "Ольга", "Максим", "Виктор", "Николай", "Кирилл", "Анна", "Роман", "Артём", "Павел"],
      last:  ["Волков", "Соколов", "Морозов", "Петров", "Громов", "Орлов", "Белов", "Ковалёв", "Зайцев", "Смирнов", "Новиков", "Фёдоров", "Титов", "Власов", "Крылов"]
    },
    uk: {
      first: ["Оливер", "Гарри", "Джек", "Артур", "Эмили", "Шарлотта", "Джордж", "Чарли", "Томас", "Элис", "Уильям", "Эдвард", "Сэм", "Хлоя", "Оскар"],
      last:  ["Смит", "Тейлор", "Браун", "Уилсон", "Эванс", "Райт", "Уокер", "Робертс", "Кларк", "Холл", "Аллен", "Скотт", "Адамс", "Бейкер", "Кинг"]
    },
    ca: {
      first: ["Лиам", "Ноа", "Оуэн", "Итан", "Эмма", "Оливия", "Коннор", "Дилан", "Калеб", "Майя", "Эван", "Логан", "Гэвин", "Зои", "Сет"],
      last:  ["Трамбле", "Ганьон", "Руа", "Бушар", "Моррисон", "Кэмпбелл", "Фрейзер", "Стюарт", "Маклеод", "Росс", "Грэм", "Рейд", "Мюррей", "Кларк", "Хантер"]
    },
    br: {
      first: ["Габриэль", "Лукас", "Матеус", "Рафаэль", "Бруно", "Камила", "Жулия", "Диего", "Тьяго", "Фелипе", "Игорь", "Лариса", "Кайо", "Витор", "Андре"],
      last:  ["Сантос", "Оливейра", "Соуза", "Коста", "Феррейра", "Алмейда", "Роша", "Мендес", "Барбоза", "Рибейро", "Карвальо", "Гомес", "Мартинс", "Лима", "Диас"]
    },
    au: {
      first: ["Джек", "Лаклан", "Купер", "Харрисон", "Руби", "Айла", "Флинн", "Мейсон", "Хантер", "Миа", "Райли", "Броди", "Каллум", "Харпер", "Зак"],
      last:  ["Келли", "Уолш", "Райан", "Мёрфи", "Бёрн", "О'Коннор", "Митчелл", "Тёрнер", "Кук", "Морган", "Белл", "Рид", "Бэйли", "Уорд", "Кокс"]
    },
    es: {
      first: ["Алехандро", "Даниэль", "Пабло", "Альваро", "Люсия", "София", "Адриан", "Диего", "Хавьер", "Карлос", "Марта", "Уго", "Серхио", "Елена", "Рауль"],
      last:  ["Гарсия", "Мартинес", "Лопес", "Санчес", "Перес", "Гомес", "Руис", "Эрнандес", "Диас", "Морено", "Альварес", "Ромеро", "Алонсо", "Торрес", "Наварро"]
    },
    it: {
      first: ["Маттео", "Лоренцо", "Алессандро", "Леонардо", "Джулия", "Кьяра", "Франческо", "Андреа", "Габриэле", "Марко", "Элена", "Риккардо", "Давиде", "Сара", "Симоне"],
      last:  ["Росси", "Руссо", "Феррари", "Эспозито", "Бьянки", "Романо", "Коломбо", "Риччи", "Марино", "Греко", "Конти", "Де Лука", "Коста", "Джордано", "Ломбарди"]
    },
    za: {
      first: ["Сипиве", "Темба", "Кагисо", "Лиам", "Зола", "Аманде", "Бонгани", "Йохан", "Питер", "Нкоси", "Лерато", "Мбулело", "Райан", "Танди", "Сия"],
      last:  ["Дламини", "Зума", "Мбеки", "Кхумало", "Мокоена", "Бота", "Ван дер Мерве", "Ситхоле", "Нгвенья", "Мабасо", "Преториус", "Вилджоэн", "Зулу", "Мотсепе", "Нкоси"]
    }
  };

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  // Точные квоты S-рангов и целевые размеры составов (16–22) для всех 30 гильдий!
  var GUILD_QUOTAS = {
    // 15 Корейских гильдий (строгий канон по S-рангам!)
    kg_hunters:        { pool: "kr", targetSize: 21, targetS: 2, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    kg_whitetiger:     { pool: "kr", targetSize: 19, targetS: 1, ranks: ["A","A","A","B","B","B","B","B","C","C","C","C","D","D","D"] },
    kg_reapers:        { pool: "kr", targetSize: 18, targetS: 1, ranks: ["A","A","A","B","B","B","B","C","C","C","C","D","D","D"] },
    kg_fame:           { pool: "kr", targetSize: 18, targetS: 1, ranks: ["A","A","A","B","B","B","B","C","C","C","C","D","D","D"] },
    kg_knights:        { pool: "kr", targetSize: 20, targetS: 0, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D","D"] },
    kg_incheon:        { pool: "kr", targetSize: 18, targetS: 0, ranks: ["A","A","B","B","B","B","C","C","C","C","D","D","D","E"] },
    kg_lotus:          { pool: "kr", targetSize: 17, targetS: 0, ranks: ["B","B","B","B","C","C","C","C","C","D","D","D","D","E"] },
    kg_newwave:        { pool: "kr", targetSize: 17, targetS: 0, ranks: ["B","B","B","C","C","C","C","C","D","D","D","D","E","E"] },
    kg_crimson_dawn:   { pool: "kr", targetSize: 18, targetS: 0, ranks: ["A","A","A","B","B","B","B","B","C","C","C","C","C","D","D","D","D","E"] },
    kg_gwangju_shield: { pool: "kr", targetSize: 17, targetS: 0, ranks: ["B","B","B","B","B","C","C","C","C","C","D","D","D","D","D","E","E"] },
    kg_daejeon_arc:    { pool: "kr", targetSize: 17, targetS: 0, ranks: ["B","B","B","B","B","C","C","C","C","C","D","D","D","D","D","E","E"] },
    kg_jeju_watch:     { pool: "kr", targetSize: 16, targetS: 0, ranks: ["B","B","B","B","C","C","C","C","C","D","D","D","D","E","E","E"] },
    kg_ulsan_forge:    { pool: "kr", targetSize: 16, targetS: 0, ranks: ["C","C","C","C","C","C","D","D","D","D","D","E","E","E","E","E"] },
    kg_gangbuk_wolves: { pool: "kr", targetSize: 16, targetS: 0, ranks: ["C","C","C","C","C","D","D","D","D","D","D","E","E","E","E","E"] },
    kg_han_river:      { pool: "kr", targetSize: 16, targetS: 0, ranks: ["C","C","D","D","D","D","D","D","E","E","E","E","E","E","E","E"] },
    // 15 Мировых гильдий
    wg_scav:           { pool: "us", targetSize: 22, targetS: 3, ranks: ["A","A","A","A","A","A","B","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_seven:          { pool: "cn", targetSize: 22, targetS: 5, ranks: ["A","A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_drawsword:      { pool: "jp", targetSize: 21, targetS: 4, ranks: ["A","A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_phoenix:        { pool: "us", targetSize: 20, targetS: 2, ranks: ["A","A","A","A","A","B","B","B","B","B","C","C","C","C","C","D","D"] },
    wg_asura:          { pool: "in", targetSize: 19, targetS: 2, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","C","D","D"] },
    wg_angel:          { pool: "fr", targetSize: 18, targetS: 2, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_richter:        { pool: "de", targetSize: 18, targetS: 2, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_barrier:        { pool: "ru", targetSize: 18, targetS: 2, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_crown:          { pool: "uk", targetSize: 17, targetS: 1, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D"] },
    wg_borealis:       { pool: "ca", targetSize: 17, targetS: 1, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D","D"] },
    wg_amazon:         { pool: "br", targetSize: 17, targetS: 1, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D","D"] },
    wg_southern_cross: { pool: "au", targetSize: 16, targetS: 0, ranks: ["A","A","A","A","B","B","B","B","B","C","C","C","C","D","D","D"] },
    wg_iberia:         { pool: "es", targetSize: 16, targetS: 0, ranks: ["A","A","A","B","B","B","B","B","C","C","C","C","C","D","D","D"] },
    wg_legion_rome:    { pool: "it", targetSize: 16, targetS: 0, ranks: ["A","A","A","B","B","B","B","B","C","C","C","C","C","D","D","D"] },
    wg_savanna:        { pool: "za", targetSize: 16, targetS: 0, ranks: ["A","A","A","B","B","B","B","B","C","C","C","C","C","D","D","D"] }
  };

  var existingIds = {};
  (SL.data.hunters || []).forEach(function(h) { existingIds[h.id] = true; });

  function buildGuildMember(guildObj, isKr, idx, rank, customName, isLeader) {
    var q = GUILD_QUOTAS[guildObj.id] || { pool: isKr ? "kr" : "us" };
    var np = NAME_POOLS[q.pool] || NAME_POOLS.kr;
    var seed = hashStr(guildObj.id + "_" + idx + "_" + rank);
    var role = ROLES[seed % ROLES.length];
    var trait = TRAITS[Math.floor(seed / 7) % TRAITS.length];
    var rb = RANK_BASE[rank] || RANK_BASE.C;
    var jitter = 0.88 + ((seed % 25) / 100); // 0.88..1.12
    var leadMult = isLeader ? 1.22 : 1.0;

    var fName = np.first[seed % np.first.length];
    var lName = np.last[Math.floor(seed / 13) % np.last.length];
    var fullName = customName || (fName + " " + lName);
    var id = "gm_" + guildObj.id + "_" + idx;

    var power = Math.round(rb.pow * jitter * leadMult);
    var hp = Math.round(rb.hp * role.hpM * jitter * leadMult);
    var atk = Math.round(rb.atk * role.atkM * jitter * leadMult);
    var def = Math.round(rb.def * role.defM * jitter * leadMult);
    var fee = Math.round((rb.fee * (0.9 + (seed % 20) / 100)) / 1000) * 1000;

    return {
      id: id,
      name: fullName,
      region: isKr ? "kr" : "world",
      country: isKr ? "Южная Корея" : (guildObj.country || "Мир"),
      flag: isKr ? "🇰🇷" : (guildObj.flag || "🌍"),
      rank: rank,
      role: role.name,
      roleKey: role.key,
      guild: guildObj.name,
      power: power,
      hp: hp,
      atk: atk,
      def: def,
      crit: role.crit + (rank === "S" ? 12 : (rank === "A" ? 6 : 2)),
      gold: Math.round(rb.gold * jitter),
      won: Math.round(rb.won * jitter),
      exp: Math.round(rb.pow * 0.28),
      trait: trait.name,
      traitKey: trait.key,
      hireFee: fee,
      lootShare: rb.share,
      signature: role.sig + " [" + rank + "]",
      bio: (isLeader ? "Глава гильдии " + guildObj.name + ". " : "Рядовой охотник гильдии " + guildObj.name + ". ") + "Класс: " + role.name + ", характер: " + trait.name + ".",
      companionPerk: role.perk,
      isJinWoo: false,
      isRankAndFile: !isLeader
    };
  }

  function populateGuildMembers(list, isKr) {
    list.forEach(function(g) {
      var q = GUILD_QUOTAS[g.id];
      if (!q) return;
      var det = SL.data.guildDetails[g.id] || { match: [g.name] };
      var matches = det.match || [g.name];

      // Считаем уже существующих бойцов этой гильдии в SL.data.hunters
      var curMembers = SL.data.hunters.filter(function(h) {
        return matches.some(function(m) { return h.guild === m || (h.guild && h.guild.indexOf(m) !== -1); });
      });
      var curS = curMembers.filter(function(h) { return h.rank === "S" || h.rank === "S+" || h.rank === "SS"; }).length;
      var hasLeaderInBase = curMembers.some(function(h) { return g.leader && g.leader.indexOf(h.name) !== -1; });

      var genIdx = 1;
      // 1. Если лидера новой гильдии нет в базе — создаём его первым!
      if (!hasLeaderInBase && g.leader) {
        var leaderRank = q.targetS > curS ? "S" : g.rank;
        if (leaderRank === "S+") leaderRank = "S";
        var leadObj = buildGuildMember(g, isKr, genIdx++, leaderRank, g.leader.split(" / ")[0], true);
        if (!existingIds[leadObj.id]) {
          SL.data.hunters.push(leadObj);
          existingIds[leadObj.id] = true;
          curMembers.push(leadObj);
          if (leaderRank === "S") curS += 1;
        }
      }

      // 2. Добиваем точное число S-рангов для зарубежных супергильдий (для корейских curS уже строго равен targetS!)
      while (curS < q.targetS) {
        var sObj = buildGuildMember(g, isKr, genIdx++, "S", null, false);
        if (!existingIds[sObj.id]) {
          SL.data.hunters.push(sObj);
          existingIds[sObj.id] = true;
          curMembers.push(sObj);
        }
        curS += 1;
      }

      // 3. Добиваем рядовыми членами (A/B/C/D/E) до 16–22 бойцов в гильдии!
      var rPtr = 0;
      while (curMembers.length < q.targetSize) {
        var rk = q.ranks[rPtr % q.ranks.length] || "C";
        rPtr += 1;
        var mObj = buildGuildMember(g, isKr, genIdx++, rk, null, false);
        if (!existingIds[mObj.id]) {
          SL.data.hunters.push(mObj);
          existingIds[mObj.id] = true;
          curMembers.push(mObj);
        }
      }

      // 4. Синхронизируем паспортное число S-рангов с реальным составом!
      g.sRanks = curS;
    });
  }

  populateGuildMembers(SL.data.koreanGuilds, true);
  populateGuildMembers(SL.data.worldGuilds, false);

  // ==========================================
  // 4. РЕФОРМА ДОСЬЕ ГИЛЬДИЙ:
  // - Точный подсчёт живых S-рангов из состава
  // - Группировка состава 16–22 бойцов по рангам (S/A/B/C/D/E)
  // - УБРАНЫ читерские субподряды из окна досье!
  // - УБРАНЫ Войны гильдий (вместо них — Арены и Турнир раз в 100 дней в Этапе 13)
  // ==========================================
  SL.core.guilds.getLiveSRanks = function(guildId) {
    var roster = this.getRoster(guildId);
    return roster.filter(function(h) {
      var rk = h.officialRank || h.rank;
      return !h.isDead && (rk === "S" || rk === "S+" || rk === "SS");
    }).length;
  };

  // Полностью отключаем старые читерские субподряды из окна гильдии
  SL.core.guilds.doSubcontract = function() {
    SL.ui.toast("Субподряды в досье гильдий убраны ради честного баланса! Контракты доступны в 📋 Журнале Квестов.", "warn");
  };

  // Ограничиваем дарение камней до 1 раза в день на гильдию
  var origDonate = SL.core.guilds.donateStones;
  SL.core.guilds.donateStones = function(guildId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    var key = "don_" + norm;
    if (s.guildActionDays[key] === s.day) {
      SL.ui.toast("Ты уже передавал камни этой гильдии сегодня! Приходи завтра.", "warn");
      return;
    }
    if (s.stones < 5) { SL.ui.toast("Нужно минимум 5 магических камней!", "danger"); return; }
    s.guildActionDays[key] = s.day;
    return origDonate.call(this, norm);
  };

  // Новое чистое Досье Гильдии (без субподрядов и без Войн гильдий!)
  SL.core.guilds.openDossier = function(guildId) {
    var s = SL.core.state.run, g = this.getGuildById(guildId);
    if (!s || !g) return;
    this.ensureFields(s);
    var norm = this.normalizeId(guildId);
    var det = this.getDetails(norm);
    var roster = this.getRoster(norm);
    var aliveList = roster.filter(function(h) { return !h.isDead; });
    var deadCnt = roster.length - aliveList.length;
    var liveS = this.getLiveSRanks(norm);
    var livePow = this.getLiveGuildPower(g);
    var rel = this.getRelation(norm);
    var tier = this.getRelationTier(rel, false);

    var talkDone = s.guildActionDays["talk_" + norm] === s.day;
    var donDone = s.guildActionDays["don_" + norm] === s.day;
    var karmaPrefLbl = det.favorsKarma === "light" ? "Светлые / Законопослушные" : (det.favorsKarma === "dark" ? "Прагматики / Сила важнее морали" : "Нейтральные / Результат");

    // Группируем состав по рангам (S+/S -> A -> B -> C -> D -> E)
    var orderRanks = ["SS", "S+", "S", "A", "B", "C", "D", "E"];
    var grouped = {};
    roster.forEach(function(h) {
      var rk = h.officialRank || h.rank;
      if (!grouped[rk]) grouped[rk] = [];
      grouped[rk].push(h);
    });

    var rosterSections = orderRanks.map(function(rk) {
      var arr = grouped[rk];
      if (!arr || !arr.length) return "";
      arr.sort(function(a, b) { return (b.isDead ? -1 : b.power) - (a.isDead ? -1 : a.power); });
      var chips = arr.map(function(h) {
        return '<button class="chip ' + (h.isDead ? "" : (rk === "S" || rk === "S+" ? "active" : "")) + '" style="padding:3px 7px;font-size:10px;' + (h.isDead ? "opacity:0.4;text-decoration:line-through;border-color:var(--danger);" : "") + '" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">' +
          (h.isDead ? "☠ " : "") + h.name + ' <span class="txt-dim">(' + h.role.slice(0, 4) + '.)</span></button>';
      }).join("");
      return '<div style="margin-top:4px;"><div class="txt-dim" style="font-size:10px;margin-bottom:3px;"><span class="rank-badge rank-' + rk + '" style="height:16px;min-width:18px;font-size:9.5px;">' + rk + '</span> <b>Ранг ' + rk + ' (' + arr.filter(function(x){return !x.isDead;}).length + ')</b></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + chips + '</div></div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ ДОСЬЕ ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between"><div style="font-size:15.5px;font-weight:900;">' + (g.flag ? g.flag + ' ' : '🇰🇷 ') + g.name + '</div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
        '<div class="row-between"><span class="pill ' + tier.pill + '">' + tier.label + ' (Отн. ' + rel + ')</span><span class="pill pill-violet">Живых S-рангов: ' + liveS + (g.national ? ' • Нац.: ' + g.national : '') + '</span></div>' +

        '<div class="card stack" style="font-size:11.5px;">' +
          '<div class="row-between"><span class="txt-dim">Глава:</span><b>' + g.leader + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Штаб-квартира:</span><b>' + det.hq + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Основана / Казна:</span><b class="txt-gold">' + det.founded + ' • ' + det.treasury + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Живая мощь / Бойцов:</span><b class="txt-accent">' + livePow.toLocaleString("ru-RU") + ' • ' + aliveList.length + ' живых' + (deadCnt ? ' (<span class="txt-danger">' + deadCnt + ' ☠</span>)' : '') + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Взгляд на Карму:</span><b>' + karmaPrefLbl + '</b></div>' +
        '</div>' +

        '<div class="card" style="font-size:11.5px;"><b class="txt-accent">Специализация:</b> ' + det.specialty + '<div class="sys-divider"></div>' + det.doctrine + '</div>' +
        '<div class="card card-violet" style="font-size:11px;"><b>Бонус Союза (Отн. ≥ 50):</b> ' + det.perkAlly + '</div>' +

        '<div class="card stack" style="font-size:11.5px;">' +
          '<div class="row-between"><b>👥 Полный состав гильдии (' + aliveList.length + ' бойцов)</b><span class="txt-dim" style="font-size:10px;">Нажми на бойца ▸</span></div>' +
          '<div style="max-height:210px;overflow-y:auto;padding-right:2px;">' + (rosterSections || '<div class="txt-dim">Состав пуст.</div>') + '</div>' +
        '</div>' +

        '<div class="stack" style="gap:6px;">' +
          '<button class="btn btn-primary" style="padding:8px;font-size:11.5px;" ' + (talkDone ? "disabled" : "") + ' onclick="SL.core.guilds.diplomacyTalk(\'' + norm + '\')">' + (talkDone ? "✔ Переговоры проведены (завтра)" : "🤝 Переговоры с руководством (+Отн., +3 Реп.)") + '</button>' +
          '<button class="btn" style="padding:8px;font-size:11.5px;" ' + (donDone || s.stones < 5 ? "disabled" : "") + ' onclick="SL.core.guilds.donateStones(\'' + norm + '\')">' + (donDone ? "✔ Дар камней уже передан (завтра)" : "💎 Передать 5 камней в казну (+14 Отн., +5 Реп. • у тебя " + s.stones + ")") + '</button>' +
        '</div>' +
      '</div>'
    );
  };

  // Убираем Войны гильдий из Досье собственной гильдии и из вкладки 🔥 Эндгейм!
  SL.core.guilds.openPlayerGuildDossier = function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    var g = s.guild;
    var gIncome = g.level * 145000 + g.members * 32000;
    var gCost = g.level * 90000;
    var party = SL.core.world.getPartyMembers();

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ДОСЬЕ ТВОЕЙ ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between"><div style="font-size:16px;font-weight:900;">👑 ' + g.name + '</div><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span></div>' +
        '<div class="card stack" style="font-size:12px;">' +
          '<div class="row-between"><span class="txt-dim">Глава гильдии:</span><b>' + s.name + ' (Ур.' + s.level + ')</b></div>' +
          '<div class="row-between"><span class="txt-dim">Уровень / Рейдеров:</span><b>Ур.' + g.level + ' • ' + g.members + ' рейд. (+' + party.length + ' элит. отряд)</b></div>' +
          '<div class="row-between"><span class="txt-dim">Престиж / Мощь:</span><b class="txt-accent">' + g.prestige + ' • ' + (g.prestige + SL.core.state.getPowerRating()).toLocaleString("ru-RU") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Доход / Содержание:</span><span><b class="txt-success">+' + Math.round(gIncome / 1000) + 'к</b> / <b class="txt-danger">-' + Math.round(gCost / 1000) + 'к</b> ₩/д</span></div>' +
        '</div>' +
        '<button class="btn btn-gold" ' + (s.won < g.level * 1800000 ? "disabled" : "") + ' onclick="SL.ui.closeModal();SL.core.world.upgradeGuild()">⬆ Улучшить гильдию (' + (g.level * 1800000).toLocaleString("ru-RU") + ' ₩)</button>' +
      '</div>'
    );
  };

  // Заменяем блок Войн Гильдий в 🔥 Эндгейм на блок Арен Гильдий и Турнира каждые 100 дней!
  if (SL.core.endgame && SL.core.endgame.renderEndgameTab) {
    var origEg = SL.core.endgame.renderEndgameTab;
    SL.core.endgame.renderEndgameTab = function() {
      var html = origEg.call(this);
      var s = SL.core.state.run;
      var nextTourney = Math.ceil(Math.max(1, (s ? s.day : 1)) / 100) * 100;
      if (s && s.day % 100 === 0) nextTourney = s.day;
      var arenaPlaceholder = '<div class="sys-panel pad stack" style="border-color:var(--accent);">' +
        '<div class="sys-title"><span>[ 🏟 АРЕНЫ ГИЛЬДИЙ И ТУРНИР (КАЖДЫЕ 100 ДНЕЙ) ]</span><span class="pill">День ' + nextTourney + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Войны гильдий упразднены в пользу честной системы <b>Арен Гильдий</b> и масштабного <b>Турнира 30 Гильдий раз в 100 дней</b> (откроется на Этапе 13).</div>' +
      '</div>';

      var idxGW = html.indexOf('<div class="sys-panel pad stack"><div class="sys-title"><span>[ ВОЙНЫ ГИЛЬДИЙ');
      var idxTit = html.indexOf('<div class="sys-panel pad stack"><div class="sys-title"><span>[ ТИТУЛЫ ЭНДГЕЙМА');
      if (idxGW !== -1 && idxTit !== -1 && idxTit > idxGW) {
        html = html.slice(0, idxGW) + arenaPlaceholder + html.slice(idxTit);
      }
      return html;
    };
  }

  // Патчим вкладки 🇰🇷 Гильдии Кореи, 🌍 Гильдии Мира (точные живые S-ранги и число бойцов) + пагинацию в 🤝 Бирже NPC!
  SL.ui.npcPage = 1;
  var origSetNpcRank = SL.ui.setNpcRank;
  SL.ui.setNpcRank = function(r) { SL.ui.npcPage = 1; origSetNpcRank.call(this, r); };
  var origSetNpcRole = SL.ui.setNpcRole;
  SL.ui.setNpcRole = function(r) { SL.ui.npcPage = 1; origSetNpcRole.call(this, r); };
  SL.ui.moreNpcs = function() { SL.ui.npcPage += 1; this.render(); };

  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var wt = this.worldTab;
    var s = SL.core.state.run;

    // 1. Вкладки Гильдий: показываем реальное число живых S-рангов и реальное число бойцов (16–22)
    if (wt === "kr_guilds" || wt === "world_guilds") {
      var html = origTabWorld.call(this);
      // Обновляем отображение S-рангов на карточках строго из живого состава!
      var list = (wt === "kr_guilds") ? SL.data.koreanGuilds : SL.data.worldGuilds;
      list.forEach(function(g) {
        g.sRanks = SL.core.guilds.getLiveSRanks(g.id);
      });
      html = origTabWorld.call(this);
      html = html.replace("Гильдии Южной Кореи", "Гильдии Южной Кореи (" + SL.data.koreanGuilds.length + ")");
      html = html.replace("Мировые Супер-Гильдии", "Мировые Гильдии (" + SL.data.worldGuilds.length + ") • Всего 30");
      html = html.replace("субподряды", "состав 16–22 бойцов и дипломатия");
      return html;
    }

    // 2. Биржа NPC: быстрая пагинация на 24 карточки (из ~550+ охотников!), чтобы телефон летал!
    if (wt === "npcs") {
      var nrf = this.npcRankFilter, nrole = this.npcRoleFilter;
      var crisisDot = (s && s.worldCrisis) ? " 🚨" : "";
      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "my_party", lbl: "👥 Отряд (" + (1 + SL.core.world.getPartyMembers().length) + "/8)" },
        { id: "npcs", lbl: "🤝 Биржа NPC" },
        { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
        { id: "world_hunters", lbl: "🏆 Топ Мира" },
        { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
        { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
        { id: "canon", lbl: "📜 Хроника" }
      ].map(function(t) {
        return '<button class="chip ' + (wt === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>';
      }).join("");

      var nrChips = ["E", "D", "C", "B", "A", "S", "SS"].map(function(r) {
        return '<button class="chip ' + (nrf === r ? "active" : "") + '" onclick="SL.ui.setNpcRank(\'' + r + '\')">' + r + '</button>';
      }).join("");
      var roleOpts = [
        { id: "all", lbl: "Все классы" }, { id: "tank", lbl: "🛡 Танк" }, { id: "healer", lbl: "✚ Целитель" },
        { id: "mage", lbl: "🔮 Маг" }, { id: "assassin", lbl: "🗡 Ассасин" }, { id: "ranger", lbl: "🏹 Стрелок" },
        { id: "fighter", lbl: "⚔ Боец" }, { id: "scout", lbl: "👁 Разведчик" }
      ].map(function(ro) {
        return '<button class="chip ' + (nrole === ro.id ? "active" : "") + '" onclick="SL.ui.setNpcRole(\'' + ro.id + '\')">' + ro.lbl + '</button>';
      }).join("");

      var poolN = SL.data.hunters.map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) {
        if (h.isDead) return false;
        var rk = h.officialRank || h.rank;
        if (nrf === "SS") { if (rk !== "SS" && rk !== "S+") return false; }
        else if (rk !== nrf) return false;
        if (nrole !== "all" && h.roleKey !== nrole) return false;
        return true;
      });
      poolN.sort(function(a, b) { return b.power - a.power; });
      var shown = poolN.slice(0, (SL.ui.npcPage || 1) * 24);

      var cardsHtml = shown.map(function(h) {
        var feeLbl = h.hireFee ? (h.hireFee >= 1000000 ? (h.hireFee / 1000000).toFixed(1) + "М ₩" : (h.hireFee / 1000) + "к ₩") : "—";
        var inP = s.party && s.party.indexOf(h.id) !== -1;
        return '<div class="card ' + (h.isJinWoo ? "card-violet" : "") + '" style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">' +
          '<div class="row-between"><div><b>' + h.flag + ' ' + h.name + '</b> ' + (inP ? '<span class="pill pill-gold">★ В ОТРЯДЕ</span> ' : '') + '<span class="pill">' + h.role + '</span></div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span></div>' +
          '<div class="row-between txt-dim" style="font-size:11px;margin-top:3px;"><span>' + h.guild + ' • ' + h.trait + ' • Сила ' + h.power + '</span><span class="txt-gold">' + feeLbl + ' • ' + Math.round(SL.core.world.getCompanionWage(h) / 1000) + 'к/д</span></div></div>';
      }).join("");

      var moreBtn = shown.length < poolN.length
        ? '<button class="btn btn-primary" onclick="SL.ui.moreNpcs()">Показать ещё (' + (poolN.length - shown.length) + ')</button>'
        : '';

      return this.renderBanner("guild_district.jpg", "city", "БИРЖА ОХОТНИКОВ • 30 ГИЛЬДИЙ", "Живая база: " + SL.data.hunters.length + " охотников", "Показано " + shown.length + " из " + poolN.length + " живых в категории") +
        '<div class="chip-row">' + subChips + '</div>' +
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span>[ БИРЖА НАЁМНИКОВ ]</span><span class="pill">Живых: ' + poolN.length + '</span></div>' +
          '<div class="chip-row">' + nrChips + '</div>' +
          '<div class="chip-row">' + roleOpts + '</div>' +
        '</div><div class="stack">' + cardsHtml + moreBtn + '</div>';
    }

    return origTabWorld.call(this);
  };

  // Миграция версии 0.6.0
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.6.0";
    return s;
  };

  // Подзаголовок Главного Меню v0.6.0
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.9 (Этап 10/20) • Живые Рейтинги Мира (рейды, травмы, трансферы NPC)",
      "v0.6.0 (Этап 11/20) • 30 Гильдий, Составы 16–22 и Честный Баланс S-рангов"
    );
  };
})();
