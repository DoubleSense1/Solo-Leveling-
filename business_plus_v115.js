window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 6 (v1.1.5): ГЛУБОКИЙ БИЗНЕС 2.0 — КОРПОРАТИВНАЯ ИМПЕРИЯ СЕУЛА!
// Чтобы Светлый путь был не менее глубоким и драйвовым, чем Война Банд:
// 1. 📈 БИРЖА МАНА-АКЦИЙ СЕУЛА (6 компаний, живые SVG-графики, инсайды, дивиденды)
// 2. 🏛️ ГОСТЕНДЕРЫ АССОЦИАЦИИ И КОНТРАКТЫ (ротация раз в 3 дня, поставка камней,
//    инвестиции и живые бои охраны мана-конвоев -> Воны, Золото 🪙, Реп., Карма!)
// 3. ⚔️ КОРПОРАТИВНЫЕ ВОЙНЫ (4 конкурирующих чэболя с долей рынка 100%:
//    Демпинг, Перехват поставщиков, Альянсы и Враждебное поглощение M&A!)
// 4. 🧪 R&D-ЛАБОРАТОРИЯ (6 вечных патентов + собственный крафт зелий, бомб,
//    Камня Возврата и боевого стимулятора «⚡ Корпо-Импульс»!)
// 5. 📰 ЖИВЫЕ СОБЫТИЯ, ПРОВЕРКИ, PR-РЕПУТАЦИЯ (0–100) И СКАНДАЛЫ С 3 ВЫБОРАМИ
// 6. 👔 ФИКС ШТАБА 30 ОДИНОЧЕК БИЗНЕСА (лимит 10/10 + фильтр по рангу E–S!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.1.5";
}

window.SL.data.manaStocks = [
  { id: "YJC", ico: "🏗️", name: "Юджин Констракшн",      base: 45000,  vol: 0.08, div: 0.025, sector: "Стройка и Врата",     desc: "Надёжный гигант семьи Ю. Стабильные дивиденды +2.5% раз в 5 дн." },
  { id: "HNT", ico: "⚔️", name: "Hunters Guild Corp",      base: 82000,  vol: 0.12, div: 0.020, sector: "Рейды S-ранга",       desc: "Акции топ-гильдии Сеула. Растут при зачистке элитных Врат." },
  { id: "MCR", ico: "💎", name: "Мана-Кристалл Энерджи",   base: 60000,  vol: 0.22, div: 0.010, sector: "Энергетика маны",     desc: "Самая волатильная бумага биржи: скачки ±25% за один день!" },
  { id: "KBA", ico: "🧪", name: "Корейский Мана-Биотех",   base: 54000,  vol: 0.11, div: 0.022, sector: "Зелья и медицина",    desc: "Производитель лечебных эликсиров для всех больниц Сеула." },
  { id: "AEX", ico: "🛡️", name: "Ассоциация Оборонных Т.", base: 95000,  vol: 0.15, div: 0.018, sector: "Оружие и сенсоры",    desc: "Поставщик измерителей маны и щитов Ассоциации Охотников." },
  { id: "SGC", ico: "🏙️", name: "Сонпха Элит Девелопмент", base: 140000, vol: 0.14, div: 0.030, sector: "Недвижимость Каннама", desc: "Премиум-небоскрёбы и самые высокие дивиденды (+3.0%)!" }
];

window.SL.data.corpRivals = [
  { id: "rv_taesung",  ico: "🏢", name: "Тэсон Ритейл",          lv: 1, color: "#38bdf8", startShare: 28, buyoutCost: 480000,  perkDesc: "+10% дохода всех бизнесов навсегда",            perkKey: "inc10" },
  { id: "rv_hangan",   ico: "⚡", name: "Ханган Мана-Групп",     lv: 2, color: "#a855f7", startShare: 25, buyoutCost: 1150000, perkDesc: "+15% дохода бизнесов и -20% цена крафта R&D",   perkKey: "rd20" },
  { id: "rv_gangnam",  ico: "💎", name: "Каннам Лакшери Холдинг",lv: 3, color: "#f59e0b", startShare: 22, buyoutCost: 2400000, perkDesc: "+45 🪙 Золота раз в 3 дня и +12 PR-репутации",   perkKey: "gold45" },
  { id: "rv_keumsung", ico: "🏛️", name: "Чэболь «Кымсон»",       lv: 4, color: "#f43f5e", startShare: 20, buyoutCost: 4800000, perkDesc: "+25% дохода империи и +12% ко всем статам в бою!", perkKey: "mega25" }
];

window.SL.data.rdPatents = [
  { id: "rd_filter",  ico: "🔬", name: "Нано-фильтры маны",         cost: 260000,  days: 2, desc: "Навсегда: +15% к ежедневному доходу ВСЕХ твоих бизнесов!" },
  { id: "rd_synth",   ico: "🧪", name: "Авто-синтез зелий",         cost: 380000,  days: 2, desc: "Навсегда: каждые 2 дня доставляет +1 ❤️‍🩹 Бол. HP и +1 💧 MP в Сумку боя!" },
  { id: "rd_glass",   ico: "🛡️", name: "Мана-бронестекло",          cost: 520000,  days: 3, desc: "Навсегда: +20% защитного щита на 1-м ходу каждого боя и защита от налётов!" },
  { id: "rd_ai",      ico: "🤖", name: "Квантовый трейдинг-ИИ",     cost: 680000,  days: 3, desc: "Навсегда: показывает точный инсайд завтрашнего взлёта на Бирже Мана-Акций!" },
  { id: "rd_nades",   ico: "💣", name: "Цех спец-гранат V2",        cost: 840000,  days: 3, desc: "Открывает дешёвый крафт Бомб Брони, Морозных гранат и Камня Возврата!" },
  { id: "rd_reactor", ico: "⚛️", name: "Реактор Чистой Маны",       cost: 1850000, days: 4, desc: "Вершина науки: +12% к твоему урону в ЛЮБОМ бою и +40 🪙 раз в 3 дня!" }
];

window.SL.data.corpEvents = [
  {
    id: "ce_tax", ico: "📋", title: "Внезапная налоговая проверка!",
    text: "Инспекция Сеула пришла проверять отчётность твоих предприятий.",
    choices: [
      { lbl: "✅ Пройти чисто (-₩65к аудит, +10 PR, +5 Кармы)", fn: "tax_clean" },
      { lbl: "⚖️ Оспорить через юристов (50% успех: +15 PR или -₩120к)", fn: "tax_law" },
      { lbl: "🤝 Договориться тихо (-₩90к, -6 Кармы, без штрафов)", fn: "tax_bribe" }
    ]
  },
  {
    id: "ce_srank", ico: "🌟", title: "Визит звёздного A/S-охотника!",
    text: "Популярный охотник из топ-50 зашёл в твой флагманский офис с камерами прессы.",
    choices: [
      { lbl: "📸 Подписать рекламный контракт (-₩120к → +20 PR, +25% дохода на 3д)", fn: "srank_ad" },
      { lbl: "🎁 Подарить редкий мана-сувенир (-5 💎 → +14 PR, +40 Реп.)", fn: "srank_gift" },
      { lbl: "🤝 Просто пожать руку (+6 PR бесплатно)", fn: "srank_free" }
    ]
  },
  {
    id: "ce_scandal", ico: "📰", title: "Чёрный пиар от конкурентов!",
    text: "Жёлтая пресса Сеула выпустила заказную статью против твоей корпорации.",
    choices: [
      { lbl: "📺 Выкупить эфир и опровергнуть (-₩110к → +12 PR, удар по конкуренту)", fn: "scan_tv" },
      { lbl: "💖 Открыть благотворительный фонд (-₩85к → +15 PR, +10 Кармы)", fn: "scan_char" },
      { lbl: "😐 Проигнорировать (-12 PR)", fn: "scan_ign" }
    ]
  },
  {
    id: "ce_grant", ico: "🏛️", title: "Экологический грант Ассоциации!",
    text: "Ассоциация Охотников выделяет субсидии честным корпорациям с высокой репутацией.",
    choices: [
      { lbl: "💰 Получить субсидию (+₩220к + +40 🪙 при PR ≥ 55!)", fn: "grant_cash" },
      { lbl: "🔬 Направить в R&D (+1 день прогресса патента и +10 PR!)", fn: "grant_rd" },
      { lbl: "🏆 Отдать приютам (+18 Кармы, +15 PR, +50 Реп.)", fn: "grant_karma" }
    ]
  },
  {
    id: "ce_supply", ico: "📦", title: "Сбой поставок кристаллов маны!",
    text: "Из-за закрытия крупных Врат в Пусане поставщики подняли цены.",
    choices: [
      { lbl: "💎 Перекрыть из своих запасов (-8 💎 → +₩260к сверхприбыли!)", fn: "sup_stones" },
      { lbl: "💳 Закупить экстренно (-₩70к → +8 PR за надёжность)", fn: "sup_buy" },
      { lbl: "📉 Поднять цены для клиентов (+₩95к, но -10 PR)", fn: "sup_hike" }
    ]
  }
];

// ==========================================
// ЯДРО БИЗНЕСА 2.0 (SL.core.biz2)
// ==========================================
SL.core.biz2 = {
  _tab: "stocks", // stocks | tenders | rivals | rd | pr

  ensureFields: function(s) {
    if (!s) return;
    if (!s.biz2State || typeof s.biz2State !== "object") {
      var stocks = {};
      SL.data.manaStocks.forEach(function(st) {
        var hist = [];
        var p = st.base;
        for (var i = 0; i < 7; i++) {
          hist.push(p);
          p = Math.max(10000, Math.round((p * (0.94 + Math.random() * 0.12)) / 500) * 500);
        }
        hist.push(st.base);
        stocks[st.id] = { price: st.base, prev: hist[6], hist: hist, owned: 0, avgCost: 0 };
      });
      var rivals = {};
      SL.data.corpRivals.forEach(function(rv) {
        rivals[rv.id] = { share: rv.startShare, bought: false, allyUntil: -1, lastOpDay: -99 };
      });
      s.biz2State = {
        pr: 55,                    // 0..100 PR-репутация корпорации
        corpRating: 0,             // 0..1000 Корпоративный рейтинг
        playerShare: 5,            // Твоя доля рынка Сеула (5%..100%)
        stocks: stocks,
        marketNews: "📈 Рынок мана-акций Сеула открыт к торгам!",
        nextBoomStock: "MCR",      // Инсайд для Квантового ИИ
        tenders: [],               // 3 активных гостендера
        lastTenderRollDay: -99,
        rivals: rivals,
        rdDone: {},                // { rd_filter: true, ... }
        rdActive: null,            // { id, endDay }
        pendingEvent: null,
        lastEventDay: -99,
        buffs: { adDays: 0, supplyDays: 0, stimDays: 0 },
        cooldowns: {}
      };
    }
    var b = s.biz2State;
    if (!b.stocks) b.stocks = {};
    if (!b.rivals) b.rivals = {};
    if (!b.rdDone) b.rdDone = {};
    if (!b.buffs) b.buffs = { adDays: 0, supplyDays: 0, stimDays: 0 };
    if (!b.cooldowns) b.cooldowns = {};
    if (!Array.isArray(b.tenders)) b.tenders = [];
    if (typeof b.pr !== "number") b.pr = 55;
    if (typeof b.playerShare !== "number") b.playerShare = 5;

    if (!b.tenders.length) this.rollTenders(s);
  },

  getCorpTitle: function(s) {
    this.ensureFields(s);
    var sh = s.biz2State.playerShare || 5;
    var rt = s.biz2State.corpRating || 0;
    if (sh >= 80 || rt >= 800) return "👑 Император Чэболей Сеула";
    if (sh >= 55 || rt >= 500) return "🏛️ Магнат Каннама";
    if (sh >= 35 || rt >= 250) return "💎 Глава Корпорации";
    if (sh >= 18 || rt >= 100) return "🏢 Успешный Бизнесмен";
    return "💼 Владелец Стартапа";
  },

  // Суммарный множитель дохода бизнесов от Системы Бизнес 2.0!
  getIncomeMultiplier: function(s) {
    if (!s || !s.biz2State) return 1.0;
    var b = s.biz2State;
    var pct = 0;
    // Доля рынка: +1% дохода за каждый 1% доли!
    pct += Math.min(100, b.playerShare || 0);
    // PR-репутация
    if (b.pr >= 80) pct += 25;
    else if (b.pr >= 60) pct += 12;
    else if (b.pr < 30) pct -= 15;
    // Патент Нано-фильтры
    if (b.rdDone && b.rdDone.rd_filter) pct += 15;
    // Поглощённые конкуренты
    if (b.rivals && b.rivals.rv_taesung && b.rivals.rv_taesung.bought) pct += 10;
    if (b.rivals && b.rivals.rv_hangan && b.rivals.rv_hangan.bought) pct += 15;
    if (b.rivals && b.rivals.rv_keumsung && b.rivals.rv_keumsung.bought) pct += 25;
    // Альянс с конкурентом
    Object.keys(b.rivals || {}).forEach(function(rk) {
      if (b.rivals[rk] && b.rivals[rk].allyUntil >= s.day) pct += 15;
    });
    // Временные баффы (реклама, поставщики)
    if (b.buffs.adDays > 0) pct += 25;
    if (b.buffs.supplyDays > 0) pct += 12;
    return Math.max(0.65, 1 + pct / 100);
  },

  // === 1. БИРЖА МАНА-АКЦИЙ ===
  tickDailyStocks: function(s) {
    var b = s.biz2State;
    var boomId = b.nextBoomStock || "MCR";
    var crashId = SL.data.manaStocks[Math.floor(Math.random() * SL.data.manaStocks.length)].id;
    if (crashId === boomId) crashId = null;

    SL.data.manaStocks.forEach(function(def) {
      var st = b.stocks[def.id];
      if (!st) return;
      st.prev = st.price;
      var drift = (Math.random() * 2 - 0.96) * def.vol; // лёгкий бычий уклон рынка Сеула
      if (def.id === boomId) drift = def.vol * (0.85 + Math.random() * 0.75);
      else if (def.id === crashId && Math.random() < 0.45) drift = -def.vol * (0.75 + Math.random() * 0.65);

      // Возврат к среднему, чтобы цены не улетали в космос или ноль
      if (st.price > def.base * 2.3) drift -= 0.09;
      if (st.price < def.base * 0.42) drift += 0.11;

      st.price = Math.max(Math.round(def.base * 0.35), Math.min(Math.round(def.base * 2.8), Math.round((st.price * (1 + drift)) / 500) * 500));
      st.hist.push(st.price);
      if (st.hist.length > 8) st.hist.shift();
    });

    // Выбираем новость и завтрашний бум для инсайдера!
    var boomObj = SL.data.manaStocks.find(function(x) { return x.id === boomId; });
    b.marketNews = "📈 Сегодня в лидерах роста: " + (boomObj ? (boomObj.ico + " " + boomObj.name) : "Биржа Сеула") + "!";
    b.nextBoomStock = SL.data.manaStocks[Math.floor(Math.random() * SL.data.manaStocks.length)].id;

    // Выплата дивидендов раз в 5 дней!
    if (s.day % 5 === 0) {
      var divTotal = 0;
      SL.data.manaStocks.forEach(function(def) {
        var st = b.stocks[def.id];
        if (st && st.owned > 0) {
          divTotal += Math.round(st.owned * st.price * def.div);
        }
      });
      if (divTotal > 0) {
        s.won += divTotal;
        SL.core.state.addLog("good", "📈 [ДИВИДЕНДЫ БИРЖИ СЕУЛА] Начислено +₩" + divTotal.toLocaleString("ru-RU") + " по твоему портфелю акций!");
      }
    }
  },

  buyStock: function(stockId, qty) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var st = s.biz2State.stocks[stockId];
    if (!st) return;
    var cost = st.price * qty;
    if (s.won < cost) {
      SL.core.bankPlus.promptTakeLoan(cost, "покупка акций " + stockId);
      return;
    }
    var prevTotal = st.owned * (st.avgCost || st.price);
    s.won -= cost;
    st.owned += qty;
    st.avgCost = Math.round((prevTotal + cost) / st.owned);
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast("📈 Куплено " + qty + " акц. " + stockId + " (-₩" + cost.toLocaleString("ru-RU") + ")", "gold");
    SL.core.state.saveRun();
    this.openHubModal();
    SL.ui.render();
  },

  sellStock: function(stockId, qty) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var st = s.biz2State.stocks[stockId];
    if (!st || st.owned <= 0) return;
    var sellQty = Math.min(st.owned, qty);
    var payout = st.price * sellQty;
    var profit = (st.price - (st.avgCost || st.price)) * sellQty;
    st.owned -= sellQty;
    if (st.owned <= 0) st.avgCost = 0;
    s.won += payout;
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast("💰 Продано " + sellQty + " акц. " + stockId + " (+₩" + payout.toLocaleString("ru-RU") + (profit !== 0 ? (", " + (profit > 0 ? "+" : "") + "₩" + profit.toLocaleString("ru-RU")) : "") + ")", profit >= 0 ? "gold" : "warn");
    SL.core.state.saveRun();
    this.openHubModal();
    SL.ui.render();
  },

  // === 2. ГОСТЕНДЕРЫ АССОЦИАЦИИ И КОНТРАКТЫ ===
  rollTenders: function(s) {
    var b = s.biz2State;
    b.lastTenderRollDay = s.day;
    var rIdx = SL.core.balance100 ? SL.core.balance100.rankIdxSafe(s.rank || "E") : 0;
    var scale = 1 + rIdx * 0.75 + Math.floor((b.corpRating || 0) / 150) * 0.4;

    b.tenders = [
      {
        id: "tnd_stones_" + s.day, type: "stones", ico: "💎",
        title: "Госпоставка кристаллов маны",
        reqStones: Math.max(6, 6 + rIdx * 4),
        rewardWon: Math.round((185000 * scale) / 1000) * 1000,
        rewardGold: 35 + rIdx * 18, rewardRating: 35, rewardKarma: 4, done: false
      },
      {
        id: "tnd_invest_" + s.day, type: "invest", ico: "🏛️",
        title: "Тендер: Укрепление барьеров Врат",
        reqWon: Math.round((140000 * scale) / 1000) * 1000,
        rewardWon: Math.round((235000 * scale) / 1000) * 1000,
        rewardGold: 45 + rIdx * 20, rewardRating: 45, rewardKarma: 6, done: false
      },
      {
        id: "tnd_escort_" + s.day, type: "escort", ico: "🛡️",
        title: "Боевой тендер: Охрана конвоя Ассоциации",
        reqRank: ["E", "D", "C", "B", "A", "S", "S"][Math.min(6, rIdx)],
        rewardWon: Math.round((270000 * scale) / 1000) * 1000,
        rewardGold: 65 + rIdx * 25, rewardRating: 60, rewardKarma: 8, done: false
      }
    ];
  },

  completeTender: function(tndId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var b = s.biz2State;
    var t = b.tenders.find(function(x) { return x.id === tndId; });
    if (!t || t.done) return;

    if (t.type === "stones") {
      if ((s.stones || 0) < t.reqStones) { SL.ui.toast("Нужно " + t.reqStones + " 💎 Магических камней!", "danger"); return; }
      s.stones -= t.reqStones;
      this._awardTender(s, t);
    } else if (t.type === "invest") {
      if (s.won < t.reqWon) { SL.core.bankPlus.promptTakeLoan(t.reqWon, t.title); return; }
      s.won -= t.reqWon;
      this._awardTender(s, t);
    } else if (t.type === "escort") {
      // Живой бой защиты корпоративного конвоя с участием твоих одиночек бизнеса!
      var rIdx = SL.core.balance100 ? SL.core.balance100.rankIdxSafe(s.rank || "E") : 0;
      var hp = [460, 1050, 2300, 5100, 11000, 22000, 34000][Math.min(6, rIdx)];
      var atk = [30, 56, 98, 168, 290, 510, 740][Math.min(6, rIdx)];
      var squad = [];
      if (SL.core.balance100) SL.core.balance100.ensureBizStaff(s);
      ((s.empire && s.empire.bizStaff) || []).slice(0, 4).forEach(function(id) {
        var lw = SL.data.loneWolves.business.find(function(x) { return x.id === id; });
        if (lw) squad.push({ id: lw.id, name: "👔 " + lw.name, rank: lw.rank, role: lw.role, roleKey: lw.roleKey || "tank", hp: lw.hp, maxHp: lw.hp, atk: lw.atk, def: lw.def, crit: 16, lootShare: 0, isRandom: false, alive: true, fled: false });
      });

      s.currentGate = {
        id: "corp_escort_" + Date.now(), isCorpEscort: true, isCrisis: true,
        rank: t.reqRank || "E", district: "🛡️ Охрана конвоя Ассоциации",
        room: 1, roomsTotal: 1, minibossRooms: [], isRed: false, raidSquad: squad,
        lootGold: 0, lootStones: 0, roomText: "Налёт грабителей на твой конвой!"
      };
      s.combat = {
        mode: "gate", isBoss: false, isCorpEscort: true, tenderId: t.id,
        enemy: {
          id: "escort_bandits", name: "☠️ Налётчики на Конвой [" + (t.reqRank || "E") + "]", baseName: "Главарь налётчиков",
          rank: t.reqRank || "E", hp: hp, maxHp: hp, atk: atk, baseAtk: atk, def: Math.round(atk * 0.35), crit: 14,
          gold: 0, won: 0, exp: 0, stones: 0, isHorde: true, count: 4, maxCount: 4,
          poise: 140, maxPoise: 140, brokenTurns: 0,
          telegraph: "Грабители пытаются прорваться к грузовику с мана-грузом!", specialMult: 1.8,
          injuryChance: 10, bleedChance: 12, charging: false, stunned: false, bleedTurns: 0
        },
        turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: b.rdDone.rd_glass ? 0.20 : 0,
        momentum: 25, playerLine: "vanguard", order: "balanced", markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "🛡️ [ГОСТЕНДЕР ОХРАНЫ] Отбей налёт на корпоративный конвой — награда ₩" + t.rewardWon.toLocaleString("ru-RU") + " и +" + t.rewardGold + " 🪙!" }]
      };
      SL.ui.closeModal();
      if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
      SL.core.state.screen = "combat";
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }
    this.openHubModal();
    SL.ui.render();
  },

  _awardTender: function(s, t) {
    var b = s.biz2State;
    t.done = true;
    s.won += t.rewardWon;
    s.gold += t.rewardGold;
    b.corpRating = Math.min(1000, (b.corpRating || 0) + t.rewardRating);
    b.pr = Math.min(100, (b.pr || 55) + 5);
    if (SL.core.state.addReputation) SL.core.state.addReputation(25);
    if (SL.core.state.addKarma) SL.core.state.addKarma(t.rewardKarma || 4);
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.addLog("good", "🏛️ [ТЕНДЕР ВЫПОЛНЕН] «" + t.title + "»: +₩" + t.rewardWon.toLocaleString("ru-RU") + ", +" + t.rewardGold + " 🪙, +" + t.rewardRating + " Рейтинга корпорации!");
    SL.ui.toast("🏛️ Тендер выполнен: +₩" + t.rewardWon.toLocaleString("ru-RU") + " и +" + t.rewardGold + " 🪙!", "gold");
    SL.core.state.saveRun();
  },

  // === 3. КОРПОРАТИВНЫЕ ВОЙНЫ (4 ЧЭБОЛЯ И ДОЛЯ РЫНКА!) ===
  corpWarAction: function(rivalId, act) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var b = s.biz2State;
    var rDef = SL.data.corpRivals.find(function(x) { return x.id === rivalId; });
    var rSt = b.rivals[rivalId];
    if (!rDef || !rSt || rSt.bought) return;

    if (act === "dumping") {
      var cd = Math.max(0, 2 - (s.day - (rSt.lastOpDay || -99)));
      if (cd > 0) { SL.ui.toast("⏳ Повторная атака на «" + rDef.name + "» через " + cd + " дн.!", "warn"); return; }
      var cost = 95000 * rDef.lv;
      if (s.won < cost) { SL.core.bankPlus.promptTakeLoan(cost, "демпинг против " + rDef.name); return; }
      s.won -= cost;
      rSt.lastOpDay = s.day;
      var takeSh = Math.min(rSt.share, 4 + Math.floor(Math.random() * 4));
      rSt.share -= takeSh;
      b.playerShare = Math.min(100, (b.playerShare || 5) + takeSh);
      b.corpRating = Math.min(1000, (b.corpRating || 0) + 20);
      SL.ui.toast("📉 Демпинг сработал: ты отжал +" + takeSh + "% рынка у «" + rDef.name + "»!", "gold");
    } else if (act === "supply") {
      var cd2 = Math.max(0, 3 - (s.day - (b.cooldowns.rv_supply || -99)));
      if (cd2 > 0) { SL.ui.toast("⏳ Перехват поставщиков через " + cd2 + " дн.!", "warn"); return; }
      var cost2 = 80000 * rDef.lv;
      if (s.won < cost2) { SL.core.bankPlus.promptTakeLoan(cost2, "перехват поставщиков"); return; }
      s.won -= cost2;
      b.cooldowns.rv_supply = s.day;
      var take2 = Math.min(rSt.share, 3);
      rSt.share -= take2;
      b.playerShare = Math.min(100, (b.playerShare || 5) + take2);
      b.buffs.supplyDays = 4;
      SL.ui.toast("🎯 Поставщики перехвачены: +" + take2 + "% рынка и +12% дохода на 4 дня!", "gold");
    } else if (act === "ally") {
      if (rSt.allyUntil >= s.day) { SL.ui.toast("Альянс уже активен!", "warn"); return; }
      var cost3 = 120000 * rDef.lv;
      if (s.won < cost3) { SL.core.bankPlus.promptTakeLoan(cost3, "альянс с " + rDef.name); return; }
      s.won -= cost3;
      rSt.allyUntil = s.day + 7;
      b.pr = Math.min(100, (b.pr || 55) + 6);
      SL.ui.toast("🤝 Альянс с «" + rDef.name + "» на 7 дней (+15% к доходу всех бизнесов)!", "gold");
    } else if (act === "buyout") {
      if (rSt.share > 12) { SL.ui.toast("Чтобы поглотить «" + rDef.name + "», сначала сожми их долю рынка до ≤ 12% (сейчас " + rSt.share + "%)!", "warn"); return; }
      if (s.won < rDef.buyoutCost) { SL.core.bankPlus.promptTakeLoan(rDef.buyoutCost, "поглощение " + rDef.name); return; }
      s.won -= rDef.buyoutCost;
      b.playerShare = Math.min(100, (b.playerShare || 5) + rSt.share);
      rSt.share = 0;
      rSt.bought = true;
      b.corpRating = Math.min(1000, (b.corpRating || 0) + 120);
      b.pr = Math.min(100, (b.pr || 55) + 12);
      if (SL.core.audio) SL.core.audio.playSfx("victory");
      SL.core.state.addLog("good", "🏆 [ВРАЖДЕБНОЕ ПОГЛОЩЕНИЕ M&A!] Ты выкупил «" + rDef.name + "»! Вечный бонус: " + rDef.perkDesc + "!");
      SL.ui.toast("🏆 Поглощена корпорация «" + rDef.name + "»!", "gold");
    }
    SL.core.state.saveRun();
    this.openHubModal();
    SL.ui.render();
  },

  // === 4. R&D-ЛАБОРАТОРИЯ (ПАТЕНТЫ И СОБСТВЕННЫЙ КРАФТ!) ===
  startResearch: function(rdId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var b = s.biz2State;
    var p = SL.data.rdPatents.find(function(x) { return x.id === rdId; });
    if (!p || b.rdDone[rdId]) return;
    if (b.rdActive) { SL.ui.toast("🔬 Лаборатория уже занята проектом (завершится на День " + b.rdActive.endDay + ")!", "warn"); return; }
    if (s.won < p.cost) { SL.core.bankPlus.promptTakeLoan(p.cost, "исследование " + p.name); return; }

    s.won -= p.cost;
    b.rdActive = { id: p.id, name: p.name, endDay: s.day + p.days };
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.ui.toast("🔬 Запущено исследование «" + p.name + "» (" + p.days + " дн.)!", "gold");
    SL.core.state.saveRun();
    this.openHubModal();
  },

  craftRdItem: function(kind) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var b = s.biz2State;
    var disc = (b.rivals.rv_hangan && b.rivals.rv_hangan.bought) ? 0.80 : 1.0;
    var recipes = {
      hp_big:   { stones: 2, won: Math.round(18000 * disc), inv: "p_hp_big",     name: "❤️‍🩹 Большое зелье HP" },
      mp_big:   { stones: 2, won: Math.round(18000 * disc), inv: "p_mp_big",     name: "🔮 Большое зелье MP" },
      elixir:   { stones: 5, won: Math.round(55000 * disc), inv: "p_elixir",     name: "✨ Полный Эликсир" },
      shred:    { stones: 2, won: Math.round(14000 * disc), inv: "g_shred",      name: "💣 Бомба Разрыва Брони", reqNades: true },
      frost:    { stones: 2, won: Math.round(14000 * disc), inv: "g_frost",      name: "❄️ Морозная граната",    reqNades: true },
      retstone: { stones: 6, won: Math.round(65000 * disc), inv: "return_stone", name: "🌀 Камень Возврата",     reqNades: true },
      stim:     { stones: 4, won: Math.round(45000 * disc), inv: null,           name: "⚡ Стимулятор «Корпо-Импульс» (+20% урона на 3д)" }
    };
    var r = recipes[kind];
    if (!r) return;
    if (r.reqNades && !b.rdDone.rd_nades) { SL.ui.toast("Сначала исследуй патент «💣 Цех спец-гранат V2»!", "warn"); return; }
    if ((s.stones || 0) < r.stones) { SL.ui.toast("Нужно " + r.stones + " 💎 Магических камней!", "danger"); return; }
    if (s.won < r.won) { SL.core.bankPlus.promptTakeLoan(r.won, "крафт " + r.name); return; }

    s.stones -= r.stones;
    s.won -= r.won;
    if (r.inv) {
      if (!s.inventory) s.inventory = {};
      s.inventory[r.inv] = (s.inventory[r.inv] || 0) + 1;
    } else {
      b.buffs.stimDays = 3;
    }
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast("🧪 Произведено: " + r.name + "!", "gold");
    SL.core.state.saveRun();
    this.openHubModal();
    SL.ui.render();
  },

  // === 5. PR-КАМПАНИИ И РЕШЕНИЕ КОРПОРАТИВНЫХ СОБЫТИЙ ===
  doPrAction: function(kind) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var b = s.biz2State;
    var cd = Math.max(0, 2 - (s.day - (b.cooldowns.pr_act || -99)));
    if (cd > 0) { SL.ui.toast("⏳ Следующая PR-акция через " + cd + " дн.!", "warn"); return; }

    if (kind === "charity") {
      if (s.won < 90000) { SL.core.bankPlus.promptTakeLoan(90000, "благотворительность"); return; }
      s.won -= 90000;
      b.cooldowns.pr_act = s.day;
      b.pr = Math.min(100, (b.pr || 55) + 14);
      if (SL.core.state.addKarma) SL.core.state.addKarma(8);
      if (SL.core.state.addReputation) SL.core.state.addReputation(20);
      SL.ui.toast("💖 Благотворительность: +14 PR, +8 Кармы и +20 Репутации!", "gold");
    } else if (kind === "screens") {
      if (s.won < 140000) { SL.core.bankPlus.promptTakeLoan(140000, "реклама в Каннаме"); return; }
      s.won -= 140000;
      b.cooldowns.pr_act = s.day;
      b.pr = Math.min(100, (b.pr || 55) + 10);
      b.buffs.adDays = 3;
      SL.ui.toast("📺 Экраны Каннама запущены: +10 PR и +25% дохода всех бизнесов на 3 дня!", "gold");
    }
    SL.core.state.saveRun();
    this.openHubModal();
    SL.ui.render();
  },

  resolveCorpEvent: function(fnKey) {
    var s = SL.core.state.run;
    if (!s || !s.biz2State || !s.biz2State.pendingEvent) return;
    var b = s.biz2State;

    if (fnKey === "tax_clean") {
      if (s.won < 65000) { SL.core.bankPlus.promptTakeLoan(65000, "аудит"); return; }
      s.won -= 65000; b.pr = Math.min(100, b.pr + 10); if (SL.core.state.addKarma) SL.core.state.addKarma(5);
      SL.ui.toast("✅ Идеальный аудит: +10 PR, +5 Кармы!", "gold");
    } else if (fnKey === "tax_law") {
      if (Math.random() < 0.5) { b.pr = Math.min(100, b.pr + 15); SL.ui.toast("⚖️ Юристы выиграли спор: +15 PR бесплатно!", "gold"); }
      else { s.won = Math.max(0, s.won - 120000); SL.ui.toast("⚖️ Суд проигран: штраф -₩120к.", "danger"); }
    } else if (fnKey === "tax_bribe") {
      if (s.won < 90000) { SL.core.bankPlus.promptTakeLoan(90000, "взятка"); return; }
      s.won -= 90000; if (SL.core.state.addKarma) SL.core.state.addKarma(-6);
      SL.ui.toast("🤝 Проверка закрыта тихо (-₩90к, -6 Кармы).");
    } else if (fnKey === "srank_ad") {
      if (s.won < 120000) { SL.core.bankPlus.promptTakeLoan(120000, "реклама"); return; }
      s.won -= 120000; b.pr = Math.min(100, b.pr + 20); b.buffs.adDays = 3;
      SL.ui.toast("🌟 Контракт со звездой: +20 PR и +25% дохода на 3 дня!", "gold");
    } else if (fnKey === "srank_gift") {
      if ((s.stones || 0) < 5) { SL.ui.toast("Нужно 5 💎 камней!", "danger"); return; }
      s.stones -= 5; b.pr = Math.min(100, b.pr + 14); if (SL.core.state.addReputation) SL.core.state.addReputation(40);
      SL.ui.toast("🎁 Сувенир оценён: +14 PR и +40 Репутации!", "gold");
    } else if (fnKey === "srank_free") {
      b.pr = Math.min(100, b.pr + 6); SL.ui.toast("🤝 Тёплая встреча: +6 PR!");
    } else if (fnKey === "scan_tv") {
      if (s.won < 110000) { SL.core.bankPlus.promptTakeLoan(110000, "эфир"); return; }
      s.won -= 110000; b.pr = Math.min(100, b.pr + 12); b.playerShare = Math.min(100, b.playerShare + 3);
      SL.ui.toast("📺 Опровержение в прайм-тайм: +12 PR и +3% доли рынка!", "gold");
    } else if (fnKey === "scan_char") {
      if (s.won < 85000) { SL.core.bankPlus.promptTakeLoan(85000, "фонд"); return; }
      s.won -= 85000; b.pr = Math.min(100, b.pr + 15); if (SL.core.state.addKarma) SL.core.state.addKarma(10);
      SL.ui.toast("💖 Фонд перебил негатив: +15 PR и +10 Кармы!", "gold");
    } else if (fnKey === "scan_ign") {
      b.pr = Math.max(0, b.pr - 12); SL.ui.toast("📰 Скандал ударил по имиджу (-12 PR).", "warn");
    } else if (fnKey === "grant_cash") {
      var bonus = b.pr >= 55 ? 220000 : 90000;
      s.won += bonus; if (b.pr >= 55) s.gold += 40;
      SL.ui.toast("💰 Грант получен: +₩" + bonus.toLocaleString("ru-RU") + (b.pr >= 55 ? " и +40 🪙!" : "!"), "gold");
    } else if (fnKey === "grant_rd") {
      if (b.rdActive) b.rdActive.endDay = Math.max(s.day, b.rdActive.endDay - 1);
      b.pr = Math.min(100, b.pr + 10);
      SL.ui.toast("🔬 Ускорение R&D и +10 PR!", "gold");
    } else if (fnKey === "grant_karma") {
      if (SL.core.state.addKarma) SL.core.state.addKarma(18);
      if (SL.core.state.addReputation) SL.core.state.addReputation(50);
      b.pr = Math.min(100, b.pr + 15);
      SL.ui.toast("🏆 Приюты благодарны: +18 Кармы, +15 PR, +50 Реп.!", "gold");
    } else if (fnKey === "sup_stones") {
      if ((s.stones || 0) < 8) { SL.ui.toast("Нужно 8 💎 камней!", "danger"); return; }
      s.stones -= 8; s.won += 260000; SL.ui.toast("💎 Сверхприбыль на дефиците: +₩260 000!", "gold");
    } else if (fnKey === "sup_buy") {
      if (s.won < 70000) { SL.core.bankPlus.promptTakeLoan(70000, "закупка"); return; }
      s.won -= 70000; b.pr = Math.min(100, b.pr + 8); SL.ui.toast("💳 Поставки спасены (+8 PR)!", "gold");
    } else if (fnKey === "sup_hike") {
      s.won += 95000; b.pr = Math.max(0, b.pr - 10); SL.ui.toast("📉 Цены подняты (+₩95к, -10 PR).", "warn");
    }

    b.pendingEvent = null;
    SL.core.state.saveRun();
    this.openHubModal();
    SL.ui.render();
  },

  // Ежедневный тик Корпорации 2.0!
  tickDailyBiz2: function(s) {
    if (!s || (SL.core.prison && SL.core.prison.isInPrison(s))) return;
    this.ensureFields(s);
    var b = s.biz2State;

    // Биржа работает всегда!
    this.tickDailyStocks(s);

    // Если есть хотя бы 1 бизнес — работают R&D, тендеры, события и бонусы поглощений!
    var hasBiz = SL.core.pathTrain110 ? SL.core.pathTrain110.hasBusiness(s) : (s.empire && s.empire.businesses && s.empire.businesses.length > 0);
    if (!hasBiz) return;

    if (b.buffs.adDays > 0) b.buffs.adDays -= 1;
    if (b.buffs.supplyDays > 0) b.buffs.supplyDays -= 1;
    if (b.buffs.stimDays > 0) b.buffs.stimDays -= 1;

    // Обновление тендеров раз в 3 дня
    if ((s.day - (b.lastTenderRollDay || -99)) >= 3) this.rollTenders(s);

    // Завершение R&D-патента
    if (b.rdActive && s.day >= b.rdActive.endDay) {
      b.rdDone[b.rdActive.id] = true;
      SL.core.state.addLog("good", "🔬 [R&D ПАТЕНТ ГОТОВ!] Исследование «" + b.rdActive.name + "» успешно завершено!");
      if (SL.core.notify) SL.core.notify.push({ tag: "R&D ПАТЕНТ ГОТОВ!", ico: "🔬", tone: "gold", title: "Готов патент «" + b.rdActive.name + "»!", text: "Открой Корпоративный Центр и запусти новое исследование.", action: "empire" });
      b.rdActive = null;
    }

    // Авто-синтез зелий (раз в 2 дня)
    if (b.rdDone.rd_synth && s.day % 2 === 0) {
      if (!s.inventory) s.inventory = {};
      s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 1;
      s.inventory.p_mp_small = (s.inventory.p_mp_small || 0) + 1;
      SL.core.state.addLog("sys", "🧪 [R&D АВТО-СИНТЕЗ] Доставлено +1 ❤️‍🩹 Бол. HP и +1 💧 MP в Сумку боя!");
    }

    // Реактор Чистой Маны (+40 🪙 раз в 3 дня) + Каннам Лакшери (+45 🪙 раз в 3 дня)
    if (s.day % 3 === 0) {
      var gAdd = (b.rdDone.rd_reactor ? 40 : 0) + ((b.rivals.rv_gangnam && b.rivals.rv_gangnam.bought) ? 45 : 0);
      if (gAdd > 0) {
        s.gold += gAdd;
        SL.core.state.addLog("good", "⚛️ [КОРПОРАТИВНЫЙ ДОХОД] Получено +" + gAdd + " 🪙 Золота Системы от активов корпорации!");
      }
    }

    // Живое событие корпорации раз в 3 дня!
    if (!b.pendingEvent && (s.day - (b.lastEventDay || -99)) >= 3 && Math.random() < 0.55) {
      var ev = SL.data.corpEvents[Math.floor(Math.random() * SL.data.corpEvents.length)];
      b.pendingEvent = ev.id;
      b.lastEventDay = s.day;
      if (SL.core.notify) {
        SL.core.notify.push({ tag: "СОБЫТИЕ КОРПОРАЦИИ!", ico: ev.ico, tone: "gold", title: ev.title, text: "Открой «🏢 Центр Корпорации 2.0» и прими решение!", action: "empire" });
      }
    }
  },

  // === SVG МИНИ-ГРАФИК АКЦИИ ===
  renderSparkline: function(hist, isUp) {
    if (!hist || hist.length < 2) return "";
    var min = Math.min.apply(null, hist), max = Math.max.apply(null, hist);
    var span = Math.max(1, max - min);
    var pts = hist.map(function(v, i) {
      var x = Math.round(4 + (i / (hist.length - 1)) * 102);
      var y = Math.round(25 - ((v - min) / span) * 20);
      return x + "," + y;
    }).join(" ");
    var col = isUp ? "#34d399" : "#fb7185";
    return '<svg class="biz2-spark-svg" viewBox="0 0 110 30"><polyline fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="' + pts + '" /></svg>';
  },

  setTab: function(t) { this._tab = t; this.openHubModal(); },

  // === ГЛАВНОЕ ОКНО «🏢 КОРПОРАТИВНЫЙ ЦЕНТР 2.0» ===
  openHubModal: function(forceTab) {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Корпорация")) return;
    this.ensureFields(s);
    if (forceTab) this._tab = forceTab;
    var b = s.biz2State;
    var self = this;
    var incMultPct = Math.round((this.getIncomeMultiplier(s) - 1) * 100);

    var tabsHtml = '<div class="biz2-tabs">' +
      [["stocks","📈 Биржа"],["tenders","🏛️ Тендеры"],["rivals","⚔️ Рынок"],["rd","🔬 R&D"],["pr","📰 PR" + (b.pendingEvent ? "!" : "")]].map(function(p) {
        return '<button class="chip ' + (self._tab === p[0] ? "active" : "") + '" onclick="SL.core.biz2.setTab(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var evBanner = "";
    if (b.pendingEvent) {
      var ev = SL.data.corpEvents.find(function(x) { return x.id === b.pendingEvent; });
      if (ev) {
        evBanner = '<div class="biz2-event-card">' +
          '<b style="color:#fef08a;">' + ev.ico + ' СРОЧНОЕ СОБЫТИЕ: ' + ev.title + '</b>' +
          '<div style="font-size:11.5px;color:#e2e8f0;">' + ev.text + '</div>' +
          '<div class="stack" style="gap:5px;">' + ev.choices.map(function(ch) {
            return '<button class="btn btn-primary" style="min-height:38px;padding:6px 8px;font-size:11.5px;text-align:left;" onclick="SL.core.biz2.resolveCorpEvent(\'' + ch.fn + '\')">' + ch.lbl + '</button>';
          }).join("") + '</div>' +
        '</div>';
      }
    }

    var body = "";
    if (this._tab === "stocks") {
      var aiHint = "";
      if (b.rdDone.rd_ai && b.nextBoomStock) {
        var bObj = SL.data.manaStocks.find(function(x) { return x.id === b.nextBoomStock; });
        aiHint = '<div class="card" style="border-color:#c084fc;font-size:11.5px;color:#f3e8ff;">🤖 <b>Инсайд Квантового ИИ:</b> завтра резко взлетит <b>' + (bObj ? (bObj.ico + ' ' + bObj.name) : b.nextBoomStock) + '</b>!</div>';
      }
      var stCards = SL.data.manaStocks.map(function(def) {
        var st = b.stocks[def.id];
        var diffPct = st.prev > 0 ? Math.round(((st.price - st.prev) / st.prev) * 100) : 0;
        var isUp = diffPct >= 0;
        var pnl = st.owned > 0 ? Math.round((st.price - (st.avgCost || st.price)) * st.owned) : 0;
        return '<div class="biz2-stock-card ' + (isUp ? "st-up" : "st-down") + '">' +
          '<div class="biz2-spark-row">' +
            '<div><b>' + def.ico + ' ' + def.name + ' <span class="txt-dim">(' + def.id + ')</span></b>' +
            '<div style="font-size:12px;">₩' + st.price.toLocaleString("ru-RU") + ' <b style="color:' + (isUp ? "#6ee7b7" : "#fda4af") + ';">(' + (isUp ? "+" : "") + diffPct + '%)</b></div></div>' +
            self.renderSparkline(st.hist, isUp) +
          '</div>' +
          '<div class="txt-dim" style="font-size:10.5px;">' + def.desc + (st.owned > 0 ? ('<br><b style="color:#fde68a;">В портфеле: ' + st.owned + ' шт. (Ср. ₩' + (st.avgCost || st.price).toLocaleString("ru-RU") + ' • P/L: ' + (pnl >= 0 ? "+" : "") + '₩' + pnl.toLocaleString("ru-RU") + ')</b>') : '') + '</div>' +
          '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' +
            '<button class="btn btn-success-ui" style="min-height:34px;padding:4px;font-size:11px;" onclick="SL.core.biz2.buyStock(\'' + def.id + '\',1)">+1</button>' +
            '<button class="btn btn-gold" style="min-height:34px;padding:4px;font-size:11px;" onclick="SL.core.biz2.buyStock(\'' + def.id + '\',5)">+5</button>' +
            '<button class="btn btn-ghost" style="min-height:34px;padding:4px;font-size:11px;" ' + (st.owned <= 0 ? "disabled" : "") + ' onclick="SL.core.biz2.sellStock(\'' + def.id + '\',1)">-1</button>' +
            '<button class="btn btn-danger" style="min-height:34px;padding:4px;font-size:11px;" ' + (st.owned <= 0 ? "disabled" : "") + ' onclick="SL.core.biz2.sellStock(\'' + def.id + '\',' + Math.max(1, st.owned) + ')">Продать всё</button>' +
          '</div>' +
        '</div>';
      }).join("");
      body = '<div class="biz2-news-ticker">' + (b.marketNews || "📈 Биржа Сеула открыта!") + ' • Дивиденды раз в 5 дн.</div>' + aiHint + '<div class="stack" style="gap:6px;">' + stCards + '</div>';
    } else if (this._tab === "tenders") {
      var tCards = b.tenders.map(function(t) {
        var reqTxt = t.type === "stones" ? ('Требуется: <b>' + t.reqStones + ' 💎 камней</b> (у тебя ' + (s.stones || 0) + ')')
          : (t.type === "invest" ? ('Взнос: <b>₩' + t.reqWon.toLocaleString("ru-RU") + '</b>') : ('Живой бой охраны конвоя [' + t.reqRank + '] с твоими одиночками!'));
        return '<div class="biz2-rival-card ' + (t.done ? "rv-bought" : "") + '">' +
          '<div class="row-between"><b>' + t.ico + ' ' + t.title + '</b><span class="pill pill-gold">+' + t.rewardRating + ' Рейт.</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + reqTxt + '</div>' +
          '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">Награда: +₩' + t.rewardWon.toLocaleString("ru-RU") + ' • +' + t.rewardGold + ' 🪙 • +' + t.rewardKarma + ' Кармы</div>' +
          '<button class="btn ' + (t.done ? "btn-ghost" : (t.type === "escort" ? "btn-danger" : "btn-success-ui")) + '" style="min-height:38px;padding:6px;font-size:12px;" ' + (t.done ? "disabled" : "") + ' onclick="SL.core.biz2.completeTender(\'' + t.id + '\')">' + (t.done ? "✔ Тендер выполнен" : (t.type === "escort" ? "⚔️ Выйти на охрану конвоя!" : "✅ Выполнить тендер")) + '</button>' +
        '</div>';
      }).join("");
      body = '<div class="card txt-dim" style="font-size:11.5px;">Тендеры обновляются каждые 3 дня. Выше <b>Корпоративный Рейтинг (' + (b.corpRating || 0) + '/1000)</b> — крупнее госконтракты!</div>' + tCards;
    } else if (this._tab === "rivals") {
      // Полоса раздела рынка 100%
      var barSegs = '<div style="width:' + b.playerShare + '%;background:#34d399;"></div>' +
        SL.data.corpRivals.map(function(rv) {
          var sh = b.rivals[rv.id] ? b.rivals[rv.id].share : 0;
          return '<div style="width:' + sh + '%;background:' + rv.color + ';"></div>';
        }).join("");

      var rvCards = SL.data.corpRivals.map(function(rv) {
        var rSt = b.rivals[rv.id];
        var isAlly = rSt.allyUntil >= s.day;
        return '<div class="biz2-rival-card ' + (rSt.bought ? "rv-bought" : (isAlly ? "rv-ally" : "")) + '">' +
          '<div class="row-between"><b>' + rv.ico + ' ' + rv.name + '</b><span class="pill ' + (rSt.bought ? "pill-gold" : "") + '">' + (rSt.bought ? "👑 ПОГЛОЩЕНА" : ("Доля: " + rSt.share + "%")) + '</span></div>' +
          '<div style="font-size:11px;color:#fde68a;">Бонус поглощения M&A: <b>' + rv.perkDesc + '</b></div>' +
          (rSt.bought
            ? '<div class="txt-success" style="font-size:11.5px;font-weight:900;">✔ Входит в твой холдинг!</div>'
            : '<div class="grid-2">' +
                '<button class="btn btn-danger" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.biz2.corpWarAction(\'' + rv.id + '\',\'dumping\')">📉 Демпинг (-₩' + Math.round(95 * rv.lv) + 'к)</button>' +
                '<button class="btn btn-primary" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.biz2.corpWarAction(\'' + rv.id + '\',\'supply\')">🎯 Поставщ. (-₩' + Math.round(80 * rv.lv) + 'к)</button>' +
              '</div>' +
              '<div class="grid-2">' +
                '<button class="btn btn-ghost" style="min-height:36px;padding:5px;font-size:11px;" ' + (isAlly ? "disabled" : "") + ' onclick="SL.core.biz2.corpWarAction(\'' + rv.id + '\',\'ally\')">' + (isAlly ? ("🤝 Альянс до Д" + rSt.allyUntil) : ("🤝 Альянс 7д (-₩" + Math.round(120 * rv.lv) + "к)")) + '</button>' +
                '<button class="btn btn-gold" style="min-height:36px;padding:5px;font-size:11px;" ' + (rSt.share > 12 ? "disabled" : "") + ' onclick="SL.core.biz2.corpWarAction(\'' + rv.id + '\',\'buyout\')">' + (rSt.share > 12 ? "🔒 M&A (нужно ≤12%)" : ("💼 Выкупить (-₩" + (rv.buyoutCost >= 1000000 ? (rv.buyoutCost / 1000000).toFixed(1) + "М" : Math.round(rv.buyoutCost / 1000) + "к") + ")")) + '</button>' +
              '</div>') +
        '</div>';
      }).join("");
      body = '<div class="card"><div class="row-between" style="font-size:12px;margin-bottom:5px;"><b>📊 Раздел рынка Сеула</b><b class="txt-success">Твоя доля: ' + b.playerShare + '% (+' + b.playerShare + '% доход!)</b></div><div class="biz2-share-bar">' + barSegs + '</div></div>' + rvCards;
    } else if (this._tab === "rd") {
      var patCards = SL.data.rdPatents.map(function(p) {
        var done = !!b.rdDone[p.id];
        var inProg = b.rdActive && b.rdActive.id === p.id;
        return '<div class="biz2-rd-card ' + (done ? "rd-done" : "") + '">' +
          '<div class="row-between"><b>' + p.ico + ' ' + p.name + '</b><span class="pill ' + (done ? "pill-gold" : "") + '">' + (done ? "✔ ПАТЕНТ" : (inProg ? ("⏳ Д" + b.rdActive.endDay) : (p.days + " дн."))) + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + p.desc + '</div>' +
          (!done ? '<button class="btn ' + (inProg ? "btn-ghost" : "btn-violet") + '" style="min-height:36px;padding:5px;font-size:11.5px;" ' + (b.rdActive ? "disabled" : "") + ' onclick="SL.core.biz2.startResearch(\'' + p.id + '\')">' + (inProg ? "🔬 Идёт исследование..." : ("🔬 Исследовать (-₩" + p.cost.toLocaleString("ru-RU") + ")")) + '</button>' : '') +
        '</div>';
      }).join("");

      var craftBlock = '<div class="card stack" style="gap:6px;border-color:#c084fc;">' +
        '<b class="txt-gold">⚗️ Цех производства R&D (в Сумку боя • у тебя ' + (s.stones || 0) + ' 💎)</b>' +
        '<div class="grid-2">' +
          '<button class="btn btn-success-ui" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.biz2.craftRdItem(\'hp_big\')">❤️‍🩹 Бол. HP (2💎+18к)</button>' +
          '<button class="btn btn-primary" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.biz2.craftRdItem(\'mp_big\')">🔮 Бол. MP (2💎+18к)</button>' +
          '<button class="btn btn-gold" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.biz2.craftRdItem(\'elixir\')">✨ Эликсир (5💎+55к)</button>' +
          '<button class="btn btn-violet" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.biz2.craftRdItem(\'stim\')">⚡ +20% Урон 3д (4💎+45к)</button>' +
          '<button class="btn btn-danger" style="min-height:36px;padding:5px;font-size:11px;" ' + (!b.rdDone.rd_nades ? "disabled" : "") + ' onclick="SL.core.biz2.craftRdItem(\'shred\')">💣 Бомба Брони (2💎)</button>' +
          '<button class="btn btn-violet" style="min-height:36px;padding:5px;font-size:11px;" ' + (!b.rdDone.rd_nades ? "disabled" : "") + ' onclick="SL.core.biz2.craftRdItem(\'retstone\')">🌀 Камень Возвр. (6💎)</button>' +
        '</div>' +
      '</div>';

      body = craftBlock + '<div class="sys-title"><span class="txt-accent">Вечные R&D-патенты (6)</span></div>' + patCards;
    } else {
      body =
        '<div class="card stack" style="gap:6px;">' +
          '<div class="row-between"><b>⭐ PR-Репутация Корпорации</b><span class="pill pill-gold">' + b.pr + ' / 100</span></div>' +
          '<div class="bar-wrap" style="height:8px;"><div class="bar-fill clan-rep-bar" style="width:' + b.pr + '%"></div></div>' +
          '<div class="txt-dim" style="font-size:11px;">80+ PR → <b>+25%</b> дохода • 60+ PR → <b>+12%</b> • ниже 30 PR → <b>-15%</b> штрафа!</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-success-ui" style="min-height:40px;padding:6px;font-size:11.5px;" onclick="SL.core.biz2.doPrAction(\'charity\')">💖 Фонд (-₩90к → +14 PR, +8 Кармы)</button>' +
            '<button class="btn btn-gold" style="min-height:40px;padding:6px;font-size:11.5px;" onclick="SL.core.biz2.doPrAction(\'screens\')">📺 Каннам (-₩140к → +25% дох. 3д)</button>' +
          '</div>' +
        '</div>' +
        '<button class="btn btn-primary" onclick="SL.core.balance100.openBizStaffModal()">👔 Персонал и Охрана — 30 Одиночек Бизнеса (до 10/10) ▸</button>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-success">[ 🏢 КОРПОРАЦИЯ 2.0 • ' + this.getCorpTitle(s).toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="biz2-hero-card">' +
          '<div class="biz2-kpi-row">' +
            '<div class="biz2-kpi-pill">Доля рынка<b>' + b.playerShare + '%</b></div>' +
            '<div class="biz2-kpi-pill">PR / Рейтинг<b>⭐' + b.pr + ' • ' + b.corpRating + '</b></div>' +
            '<div class="biz2-kpi-pill">Бонус дохода<b>' + (incMultPct >= 0 ? "+" : "") + incMultPct + '%</b></div>' +
          '</div>' +
          '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + (s.won || 0).toLocaleString("ru-RU") + '</b></span><span>Камни: <b>💎 ' + (s.stones || 0) + '</b></span></div>' +
        '</div>' +
        evBanner +
        tabsHtml +
        '<div class="stack" style="gap:7px;">' + body + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭТАПА 6 (v1.1.5)
// ==========================================
(function() {
  // 1. Миграция
  var origMig115 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig115.call(this, raw);
    SL.core.biz2.ensureFields(s);
    s.version = "1.1.5";
    return s;
  };

  // 2. Ежедневный тик Биржи, R&D, Тендеров и Корпоративных событий
  var origNewDay115 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay115.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.biz2.tickDailyBiz2(s);
    }
  };

  // 3. Множитель дохода всех бизнесов от Корпорации 2.0 (Доля рынка + PR + R&D + Поглощения + Альянсы!)
  if (SL.core.empire && SL.core.empire.calcBizDailyIncome) {
    var origBizInc115 = SL.core.empire.calcBizDailyIncome;
    SL.core.empire.calcBizDailyIncome = function(s, biz) {
      var res = origBizInc115.call(this, s, biz);
      var mult = SL.core.biz2.getIncomeMultiplier(s);
      if (res && mult !== 1.0) {
        if (typeof res === "number") return Math.round(res * mult);
        if (typeof res.won === "number") res.won = Math.round(res.won * mult);
      }
      return res;
    };
  }

  // 4. Кнопка «🏢 Корпорация 2.0 (Биржа, Тендеры, R&D, Войны)» на Светлой стороне + фикс счётчика штата /10!
  if (SL.core.empire && SL.core.empire.renderEmpireTab) {
    var origRenderEmp115 = SL.core.empire.renderEmpireTab;
    SL.core.empire.renderEmpireTab = function() {
      var html = origRenderEmp115.call(this);
      var s = SL.core.state.run;
      if (!s) return html;
      SL.core.biz2.ensureFields(s);
      if (this._view === "light") {
        // Фиксим старую подпись '/4' -> '/10' на кнопке персонала бизнеса!
        html = html.replace(/Одиночки \((\d+)\/4/g, "Одиночки ($1/10");
        var b = s.biz2State;
        var corpBtn =
          '<button class="btn btn-gold" style="min-height:48px;font-size:13px;" onclick="SL.core.biz2.openHubModal()">' +
            '🏢 КОРПОРАЦИЯ 2.0: Биржа • Тендеры • R&D • Рынок (' + b.playerShare + '%' + (b.pendingEvent ? ' • ❗' : '') + ') ▸' +
          '</button>';
        var staffPos = html.indexOf("openBizStaffModal()");
        if (staffPos !== -1) {
          var endBtn = html.indexOf("</button>", staffPos);
          if (endBtn !== -1) html = html.slice(0, endBtn + 9) + corpBtn + html.slice(endBtn + 9);
        } else {
          html = corpBtn + html;
        }
      }
      return html;
    };
  }

  // Фильтр по рангу E–S и фикс отображения «30 одиночек / лимит 10» в окне персонала бизнеса!
  if (SL.core.balance100 && SL.core.balance100.openBizStaffModal) {
    SL.core.balance100._bizRankFilter = "ALL";
    var origBizStaff115 = SL.core.balance100.openBizStaffModal;
    SL.core.balance100.openBizStaffModal = function() {
      var rf = this._bizRankFilter || "ALL";
      var origArr = SL.data.loneWolves.business;
      if (rf !== "ALL") {
        SL.data.loneWolves.business = origArr.filter(function(x) { return x.rank === rf; });
      }
      origBizStaff115.call(this);
      SL.data.loneWolves.business = origArr;

      var box = document.getElementById("modal-box");
      if (box && box.textContent.indexOf("ОДИНОЧКИ ДЛЯ БИЗНЕСА") !== -1) {
        box.innerHTML = box.innerHTML
          .replace(/Свободные специалисты-одиночки \(10\)/g, "Свободные специалисты-одиночки (" + origArr.length + ")")
          .replace(/Лимит штата \(4\/4\)/g, "Лимит штата (10/10)");
        var stackEl = box.querySelector(".stack");
        if (stackEl && !box.querySelector(".lw-rank-tabs")) {
          var div = document.createElement("div");
          div.innerHTML = '<div class="lw-rank-tabs">' + ["ALL", "E", "D", "C", "B", "A", "S"].map(function(rk) {
            return '<button class="chip ' + (rf === rk ? "active" : "") + '" onclick="SL.core.balance100._bizRankFilter=\'' + rk + '\';SL.core.balance100.openBizStaffModal()">' + (rk === "ALL" ? "Все" : rk) + '</button>';
          }).join("") + '</div>';
          var firstCard = stackEl.querySelector(".card");
          if (firstCard && firstCard.nextSibling) stackEl.insertBefore(div, firstCard.nextSibling);
        }
      }
    };
  }

  // 5. Боевые бонусы R&D-патентов и Поглощения Чэболя Кымсон!
  var origCalc115 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc115.call(this, opts);
    var s = SL.core.state.run;
    if (out && out.dmg > 0 && s && s.biz2State) {
      var b = s.biz2State;
      var mult = 1.0;
      if (b.rdDone && b.rdDone.rd_reactor) mult += 0.12;
      if (b.rivals && b.rivals.rv_keumsung && b.rivals.rv_keumsung.bought) mult += 0.12;
      if (b.buffs && b.buffs.stimDays > 0) mult += 0.20;
      if (mult > 1.0) out.dmg = Math.round(out.dmg * mult);
    }
    return out;
  };

  // Победа / Поражение в боевом тендере Охраны Конвоя Ассоциации!
  var origVic115 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isCorpEscort) {
      var finishEsc = function() {
        var tId = c.tenderId;
        var t = (s.biz2State && s.biz2State.tenders) ? s.biz2State.tenders.find(function(x) { return x.id === tId; }) : null;
        s.combat = null; s.currentGate = null;
        SL.core.state.screen = "main"; SL.core.state.tab = "empire";
        if (t && !t.done) SL.core.biz2._awardTender(s, t);
        SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic115.call(this);
        SL.core.combat3._pendingVictory = function() {
          if (SL.core.audio) SL.core.audio.playSfx("victory");
          finishEsc();
        };
        return;
      }
      finishEsc();
      return;
    }
    return origVic115.call(this);
  };

  var origDef115 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isCorpEscort) {
      var failEsc = function() {
        s.hp = Math.max(10, Math.floor(s.maxHp * 0.30));
        s.combat = null; s.currentGate = null;
        SL.core.state.screen = "main"; SL.core.state.tab = "empire";
        SL.ui.toast("☠️ Конвой разграблен — тендер провален!", "danger");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef115.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = failEsc;
        return;
      }
      failEsc();
      return;
    }
    return origDef115.call(this, cause, repPenalty);
  };

  // Версия v1.1.5 на Титульном экране (Финал 6-этапного обновления!)
  var origViewTitle115 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle115.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.1.5 • Корпорация 2.0 (Биржа, Тендеры, R&D) + Война 20 Банд"
    );
  };
})();
