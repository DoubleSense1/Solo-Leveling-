window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1 (v0.8.4): ЭКРАН «⚖️ ПУТЬ (СВЕТ И ТЕНЬ)» + БИЗНЕС-ИМПЕРИЯ (ДОБРО)
// 1. Новая вкладка «⚖️ Путь» в нижней навигации с разделённым экраном «Добро vs Зло»
// 2. 15 видов легального бизнеса (лимит максимум 2 бизнеса одновременно!)
// 3. 7 скрытых синергий пар бизнесов (Мед-Холдинг, Полный Цикл Маны, ЧОП-Щит и др.)
// 4. Многовариативное развитие Ур.1→Ур.5 с 3 векторами на каждом шаге + реальные
//    НЕУДАЧНЫЕ решения (дебаффы на 4–7 дней) и антикризисные меры
// 5. Управляющие (3 архетипа), Охрана (Ур.0→3), Страховка, Благотворительность и Продажа (Exit)
// 6. Рэкет и Срочные Налёты Банд на твой бизнес → живой бой в Боёвке 3.0!
// 7. Титул «🏛️ Столп Экономики Кореи» за 2 бизнеса Ур.5!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.4";
}

// ==========================================
// 1. ТИТУЛ МАГНАТА + 15 ВИДОВ ЛЕГАЛЬНОГО БИЗНЕСА
// ==========================================
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_korea_tycoon = {
    id: "t_korea_tycoon",
    name: "Столп Экономики Кореи",
    mods: { atkPct: 12, magicPct: 12, hpPct: 15, goldPct: 25 },
    desc: "2 легальных бизнеса развиты до Ур. 5 при хорошей Карме (+12% атак/магии, +15% HP, +25% Золота, +25% доходов бизнеса)!"
  };
})();

window.SL.data.businesses = [
  {
    id: "biz_ramen", ico: "🍜", name: "Лапшичная и Кофейня Рейдеров", tag: "Старт",
    cost: 180000, baseDaily: 34000, riskBase: 10,
    desc: "Уютное кафе рядом со штабом Ассоциации. Стабильная выручка с первого дня.",
    perkDesc: "+25% сытости каждое утро бесплатно + слухи районов",
    dailyPerk: { hunger: 25 }
  },
  {
    id: "biz_dojo", ico: "🏋️", name: "Додзё и Зал Пробуждённых", tag: "Тренинг",
    cost: 350000, baseDaily: 60000, riskBase: 11,
    desc: "Тренировочный центр для D–C охотников с тренажёрами сопротивления мане.",
    perkDesc: "+55 EXP каждое утро и +4% к физ. урону героя",
    dailyPerk: { exp: 55 }, passiveMods: { atkPct: 4 }
  },
  {
    id: "biz_apoth", ico: "🧪", name: "Аптека и Лаборатория Зелий", tag: "Медицина",
    cost: 520000, baseDaily: 85000, riskBase: 13,
    desc: "Синтез целебных сывороток и зелий маны для рейдовых групп.",
    perkDesc: "Каждый день выдаёт +1 Большое зелье крови или Зелье маны!",
    dailyPerk: { potion: true }
  },
  {
    id: "biz_smith", ico: "⚒️", name: "Мастерская Ремонта Экипировки", tag: "Снаряжение",
    cost: 780000, baseDaily: 125000, riskBase: 14,
    desc: "Восстановление клинков и брони после тяжёлых Врат. Очередь из гильдий.",
    perkDesc: "+6% физ. урона и +12 защиты пассивно",
    passiveMods: { atkPct: 6, def: 12 }
  },
  {
    id: "biz_logist", ico: "🚚", name: "Логистика Добычи из Врат", tag: "Сырьё",
    cost: 1100000, baseDaily: 185000, riskBase: 22,
    desc: "Бронированные грузовики для вывоза туш и кристаллов. Любимая цель банд!",
    perkDesc: "+2 Магических камня каждое утро бесплатно",
    dailyPerk: { stones: 2 }
  },
  {
    id: "biz_sec", ico: "🛡️", name: "Частное Охранное Агентство (ЧОП)", tag: "Защита",
    cost: 1500000, baseDaily: 195000, riskBase: 6,
    desc: "Лицензированные телохранители-охотники. Прикрывает и тебя, и второй бизнес!",
    perkDesc: "-50% шанс налётов на 2-й бизнес +18 защиты герою!",
    passiveMods: { def: 18 }, reducesAllRaidRisk: true
  },
  {
    id: "biz_clinic", ico: "🏥", name: "Частная Клиника Охотников", tag: "Медицина",
    cost: 2100000, baseDaily: 295000, riskBase: 14,
    desc: "Элитные палаты с целителями B–A рангов. Огромный спрос после прорывов.",
    perkDesc: "Бесплатно лечит 1 травму каждое утро +8% maxHP!",
    dailyPerk: { cureInjury: true }, passiveMods: { hpPct: 8 }
  },
  {
    id: "biz_intel", ico: "📊", name: "Аналитическое Бюро Разломов", tag: "Разведка",
    cost: 2800000, baseDaily: 385000, riskBase: 15,
    desc: "Прогнозирование вспышек маны и продажа аналитики 32 гильдиям мира.",
    perkDesc: "Автоматически разведывает 1 Врата каждое утро +8% крита!",
    dailyPerk: { autoScoutGate: true }, passiveMods: { crit: 8 }
  },
  {
    id: "biz_jewel", ico: "💎", name: "Ювелирный Дом Огранки Маны", tag: "Кристаллы",
    cost: 3600000, baseDaily: 495000, riskBase: 20,
    desc: "Обработка высокочистых магических камней для знати и аукционов.",
    perkDesc: "+3 Маг. камня каждое утро и +12% Золота Системы!",
    dailyPerk: { stones: 3 }, passiveMods: { goldPct: 12 }
  },
  {
    id: "biz_media", ico: "📺", name: "Медиа-Агентство Охотников", tag: "Пиар",
    cost: 4500000, baseDaily: 610000, riskBase: 15,
    desc: "Стримы рейдов, реклама снаряжения и управление имиджем топ-охотников.",
    perkDesc: "+28 Репутации каждый день +14% Золота Системы!",
    dailyPerk: { rep: 28 }, passiveMods: { goldPct: 14 }
  },
  {
    id: "biz_hotel", ico: "🏨", name: "Элитный Отель для Гильдий", tag: "Люкс",
    cost: 6000000, baseDaily: 790000, riskBase: 16,
    desc: "Пятизвёздочная резиденция в Каннаме для делегаций иностранных гильдий.",
    perkDesc: "×1.6 выручки во время Турнира 32 Гильдий +2 отн. с гильдиями!",
    dailyPerk: { guildRelBoost: true }, tourneyMult: 1.60
  },
  {
    id: "biz_fund", ico: "🏦", name: "Инвестиционный Фонд Ассоциации", tag: "Финансы",
    cost: 8500000, baseDaily: 1080000, riskBase: 17,
    desc: "Управление активами гильдий и кредитование рейдовых лицензий.",
    perkDesc: "+1.5% ежедневных дивидендов на твои Воны (до +1.2М ₩/д)!",
    dailyPerk: { bankInterest: 0.015 }
  },
  {
    id: "biz_lab", ico: "🔬", name: "НИИ Рунных Технологий", tag: "R&D",
    cost: 12000000, baseDaily: 1420000, riskBase: 19,
    desc: "Экспериментальная разработка рунных ядер и барьеров нового поколения.",
    perkDesc: "+65 🪙 Золота Системы каждый день и +12% к магии!",
    dailyPerk: { gold: 65 }, passiveMods: { magicPct: 12 }
  },
  {
    id: "biz_arena", ico: "🏟️", name: "Коммерческая Арена Спаррингов", tag: "Спорт",
    cost: 16000000, baseDaily: 1920000, riskBase: 18,
    desc: "Зрелищные показательные дуэли с трансляцией на всю Азию.",
    perkDesc: "+10% физ./маг. урона, +20 Репутации и +90 EXP/день!",
    dailyPerk: { rep: 20, exp: 90 }, passiveMods: { atkPct: 10, magicPct: 10 }
  },
  {
    id: "biz_energy", ico: "⚡", name: "Энергокорпорация Мана-Реакторов", tag: "Гигант",
    cost: 25000000, baseDaily: 3100000, riskBase: 24,
    desc: "Снабжает чистой мана-энергией целые кварталы Сеула. Мечта рейдеров и цель топ-банд!",
    perkDesc: "+120 🪙 Золота каждый день, +16% maxMP и +35 Репутации!",
    dailyPerk: { gold: 120, rep: 35 }, passiveMods: { mpPct: 16 }
  }
];

// 7 скрытых синергий пар бизнесов (максимум 2 бизнеса -> комбо!)
window.SL.data.businessSynergies = [
  { a: "biz_apoth",  b: "biz_clinic", name: "Мед-Холдинг Сеула",    incMult: 1.25, mods: { hpPct: 10 },           desc: "+25% прибыли обоих бизнесов и +10% maxHP" },
  { a: "biz_logist", b: "biz_jewel",  name: "Полный Цикл Маны",     incMult: 1.25, dailyStones: 5,                desc: "+25% прибыли обоих и +5 маг. камней/день" },
  { a: "biz_media",  b: "biz_hotel",  name: "Медиа-Магнат Кореи",   incMult: 1.22, dailyRep: 35,                  desc: "+22% прибыли и +35 Репутации/день" },
  { a: "biz_dojo",   b: "biz_arena",  name: "Академия Охотников",   incMult: 1.20, mods: { atkPct: 10, crit: 6 }, desc: "+20% прибыли, +10% урона и +6% крита" },
  { a: "biz_lab",    b: "biz_energy", name: "Техно-Монополия",      incMult: 1.25, dailyGold: 80,                 desc: "+25% прибыли и +80 🪙 Золота Системы/день" },
  { a: "biz_smith",  b: "biz_logist", name: "Арсенал Рейдеров",     incMult: 1.20, mods: { atkPct: 8, def: 14 },  desc: "+20% прибыли, +8% урона и +14 защиты" },
  { a: "biz_fund",   b: "biz_intel",  name: "Инсайдер Каннама",     incMult: 1.24, dailyGold: 45,                 desc: "+24% прибыли и +45 🪙 Золота Системы/день" }
];

// 8 Банд Сеула (используются для налётов в Этапе 1 и для Войн за Районы в Этапе 2!)
window.SL.data.seoulGangs = [
  { id: "gang_hongdae", name: "Псы Хондэ",          boss: "Чан Док Су",   rank: "D", district: "Хондэ",   guildRoof: null,            hp: 420,   atk: 38,  def: 14 },
  { id: "gang_itaewon", name: "Ночные Волки",       boss: "Ким Бом Джун", rank: "C", district: "Итэвон",  guildRoof: null,            hp: 1150,  atk: 82,  def: 32 },
  { id: "gang_mapo",    name: "Картель Мапо",       boss: "О Хён Шик",    rank: "B", district: "Мапо",    guildRoof: "Гильдия «Жнецы»", hp: 2800,  atk: 165, def: 68 },
  { id: "gang_songpa",  name: "Портовые Акулы",     boss: "Пак Тхэ Гон",  rank: "B", district: "Сонпа",   guildRoof: null,            hp: 3400,  atk: 190, def: 76 },
  { id: "gang_yeouido", name: "Теневой Синдикат",   boss: "Юн Соль Хва",  rank: "A", district: "Ёыйдо",   guildRoof: "Гильдия «Белый Тигр»", hp: 7200, atk: 320, def: 135 },
  { id: "gang_incheon", name: "Железные Контрабандисты", boss: "Кан Чхоль", rank: "A", district: "Инчхон", guildRoof: "Гильдия «Охотники»", hp: 8600, atk: 365, def: 155 },
  { id: "gang_suwon",   name: "Чёрный Легион",      boss: "Ли Джэ Хёк",   rank: "S", district: "Сувон",   guildRoof: null,            hp: 17500, atk: 620, def: 260 },
  { id: "gang_gangnam", name: "Багровый Лотос",     boss: "Мин Со Ён",    rank: "S", district: "Каннам",  guildRoof: "Гильдия «Рыцари»", hp: 24000, atk: 790, def: 320 }
];

// 3 Типа Управляющих (менеджеров) для бизнеса
window.SL.data.businessManagers = [
  { id: "mgr_honest", ico: "👔", name: "Честный Профи",     hireCost: 120000, incBonus: 0.14, crisisCut: 12, stealRisk: 0,  desc: "+14% выручки, -12% к шансу провала решений, не ворует." },
  { id: "mgr_shark",  ico: "🦈", name: "Акула Продаж",      hireCost: 180000, incBonus: 0.28, crisisCut: 0,  stealRisk: 14, desc: "+28% выручки, но 14% риск, что начнёт подворовывать из кассы!" },
  { id: "mgr_guard",  ico: "🛡️", name: "Ветеран-Охотник",   hireCost: 160000, incBonus: 0.10, crisisCut: 5,  stealRisk: 0,  raidCut: 25, desc: "+10% выручки и -25% шанса налётов банд на эту точку!" }
];

// Векторы развития на Ур. 2..5 (с реальным риском неудачных решений!)
window.SL.data.bizUpgradeVectors = [
  {
    id: "vec_premium", ico: "🌟", cls: "bv-safe",
    title: "Премиум-качество и Бренд",
    sub: "Надёжно: +38% выручки, +40 Реп., +4 Кармы (риск неудачи 0%)",
    incAdd: 0.38, failChance: 0, repAdd: 40, karmaAdd: 4, goldDailyAdd: 0
  },
  {
    id: "vec_scale", ico: "📈", cls: "bv-risk",
    title: "Агрессивная Экспансия (Риск!)",
    sub: "+72% выручки! НО 38% шанс провала (дебафф -45% на 6 дн. и скандал!)",
    incAdd: 0.72, failChance: 38, repAdd: 15, karmaAdd: -2, goldDailyAdd: 0,
    failTitle: "Провал экспансии: брак и судебные иски!", failPen: 0.55, failDays: 6
  },
  {
    id: "vec_mana", ico: "🔮", cls: "bv-tech",
    title: "Инновации Маны и R&D",
    sub: "+44% выручки и +25 🪙/день! (22% шанс сбоя -30% на 4 дня)",
    incAdd: 0.44, failChance: 22, repAdd: 25, karmaAdd: 2, goldDailyAdd: 25,
    failTitle: "Сбой рунных узлов: простой оборудования!", failPen: 0.70, failDays: 4
  }
];

// ==========================================
// 2. ЯДРО СИСТЕМЫ «⚖️ ПУТЬ (СВЕТ И ТЕНЬ)» И БИЗНЕСА (SL.core.empire)
// ==========================================
SL.core.empire = {
  MAX_BUSINESSES: 2,
  _view: "split", // "split" | "biz_catalog" | "dark_preview"

  ensureFields: function(s) {
    if (!s) return;
    if (!s.empire || typeof s.empire !== "object") {
      s.empire = {
        businesses: [], // [{ id, level, vectorMult, goldDailyBonus, secLvl, managerId, insured, debuff, hypeDays, tributeDays, lastCharityDay, totalEarned, history:[] }]
        activeRaid: null, // { bizIdx, bizName, gangId, gangName, bossName, rank, issuedDay, dueDay, isRacket, demandPct }
        totalRaidsDefended: 0,
        lastAuditDay: 0,
        lastRaidRollDay: 0
      };
    }
    if (!Array.isArray(s.empire.businesses)) s.empire.businesses = [];
  },

  getBizDef: function(id) {
    return (SL.data.businesses || []).find(function(b) { return b.id === id; }) || null;
  },

  getActiveSynergy: function(s) {
    if (!s || !s.empire || s.empire.businesses.length < 2) return null;
    var ids = s.empire.businesses.map(function(b) { return b.id; });
    for (var i = 0; i < SL.data.businessSynergies.length; i++) {
      var syn = SL.data.businessSynergies[i];
      if (ids.indexOf(syn.a) !== -1 && ids.indexOf(syn.b) !== -1) return syn;
    }
    if (ids.indexOf("biz_sec") !== -1) {
      return { name: "Неприступный Объект (ЧОП)", incMult: 1.12, raidCut: 50, desc: "ЧОП защищает 2-й бизнес (-50% налётов) и даёт +12% прибыли!" };
    }
    return null;
  },

  calcBizDailyIncome: function(s, biz) {
    var def = this.getBizDef(biz.id);
    if (!def) return { won: 0, gold: 0, note: "" };
    var lvlMult = 1 + (biz.level - 1) * 0.45;
    var vecMult = biz.vectorMult || 1.0;
    var mgr = biz.managerId ? SL.data.businessManagers.find(function(m) { return m.id === biz.managerId; }) : null;
    var mgrMult = 1 + (mgr ? mgr.incBonus : 0);
    var syn = this.getActiveSynergy(s);
    var synMult = syn ? (syn.incMult || 1.0) : 1.0;
    var tycoonMult = (s.unlockedTitles && s.unlockedTitles.indexOf("t_korea_tycoon") !== -1) ? 1.25 : 1.0;
    var tourneyMult = (def.tourneyMult && s.arenaState && s.arenaState.activeTourney) ? def.tourneyMult : 1.0;
    var hypeMult = (biz.hypeDays > 0) ? 1.32 : 1.0;
    var debuffMult = (biz.debuff && biz.debuff.days > 0) ? (biz.debuff.mult || 0.60) : 1.0;
    var tributeMult = (biz.tributeDays > 0) ? 0.75 : 1.0;
    var insMult = biz.insured ? 0.92 : 1.0;
    var karmaMult = s.karma >= 40 ? 1.12 : (s.karma < 0 ? 0.75 : 1.0);

    var won = Math.round((def.baseDaily * lvlMult * vecMult * mgrMult * synMult * tycoonMult * tourneyMult * hypeMult * debuffMult * tributeMult * insMult * karmaMult) / 1000) * 1000;
    if (def.dailyPerk && def.dailyPerk.bankInterest) {
      won += Math.min(1200000, Math.round((s.won * def.dailyPerk.bankInterest) / 1000) * 1000);
    }
    var gold = ((def.dailyPerk && def.dailyPerk.gold) ? def.dailyPerk.gold : 0) + (biz.goldDailyBonus || 0);
    return { won: Math.max(0, won), gold: gold };
  },

  getTotalDailyBusinessIncome: function(s) {
    if (!s || !s.empire) return { won: 0, gold: 0 };
    var sumW = 0, sumG = 0;
    var self = this;
    s.empire.businesses.forEach(function(b) {
      var inc = self.calcBizDailyIncome(s, b);
      sumW += inc.won; sumG += inc.gold;
    });
    var syn = this.getActiveSynergy(s);
    if (syn && syn.dailyGold) sumG += syn.dailyGold;
    return { won: sumW, gold: sumG };
  },

  // === ПОКУПКА БИЗНЕСА (МАКСИМУМ 2 ОДНОВРЕМЕННО, КАРМА >= -10) ===
  buyBusiness: function(bizId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.karma < -10) {
      SL.ui.toast("Ассоциация отклонила лицензию: твоя Карма (" + s.karma + ") слишком тёмная! Нужно ≥ -10.", "danger");
      return;
    }
    if (s.empire.businesses.length >= this.MAX_BUSINESSES) {
      SL.ui.toast("Достигнут лимит: максимум " + this.MAX_BUSINESSES + " бизнеса одновременно! Продай один из текущих.", "warn");
      return;
    }
    if (s.empire.businesses.some(function(b) { return b.id === bizId; })) {
      SL.ui.toast("Этот бизнес у тебя уже открыт!", "warn");
      return;
    }
    var def = this.getBizDef(bizId);
    if (!def) return;
    if (s.won < def.cost) {
      SL.ui.toast("Не хватает Вон (нужно " + def.cost.toLocaleString("ru-RU") + " ₩)!", "danger");
      return;
    }

    s.won -= def.cost;
    s.empire.businesses.push({
      id: def.id,
      level: 1,
      vectorMult: 1.0,
      goldDailyBonus: 0,
      secLvl: 0,
      managerId: null,
      insured: false,
      debuff: null,
      hypeDays: 2,
      tributeDays: 0,
      lastCharityDay: 0,
      totalEarned: 0,
      vectorsTaken: []
    });

    SL.core.state.addKarma(4);
    SL.core.state.addReputation(25);
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🏛 ОТКРЫТ БИЗНЕС: " + def.ico + " «" + def.name + "» (-" + def.cost.toLocaleString("ru-RU") + " ₩)! +4 Кармы, +25 Реп.!");
    s.news.unshift({ day: s.day, tag: "БИЗНЕС", kind: "personal", headline: "ЭКОНОМИКА: Охотник " + s.name + " открыл «" + def.name + "» в Сеуле!" });

    var syn = this.getActiveSynergy(s);
    if (syn) {
      SL.ui.toast("✨ СИНЕРГИЯ БИЗНЕСОВ: «" + syn.name + "» активирована!", "gold");
      SL.core.state.addLog("sys", "✨ СИНЕРГИЯ 2 БИЗНЕСОВ: «" + syn.name + "» (" + syn.desc + ")!");
    } else {
      SL.ui.toast("🏛 Бизнес открыт: " + def.name + "!", "gold");
    }

    this._view = "split";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === МНОГОВАРИАТИВНОЕ ПОВЫШЕНИЕ БИЗНЕСА (УР.1 → УР.5 С 3 ВЕКТОРАМИ!) ===
  getUpgradeCost: function(def, curLevel) {
    return Math.round((def.cost * (0.55 + curLevel * 0.42)) / 5000) * 5000;
  },

  openUpgradeModal: function(bizIdx) {
    var s = SL.core.state.run;
    if (!s || !s.empire || !s.empire.businesses[bizIdx]) return;
    var biz = s.empire.businesses[bizIdx];
    var def = this.getBizDef(biz.id);
    if (biz.level >= 5) { SL.ui.toast("Бизнес уже на максимальном Ур. 5!", "gold"); return; }

    var cost = this.getUpgradeCost(def, biz.level);
    var mgr = biz.managerId ? SL.data.businessManagers.find(function(m) { return m.id === biz.managerId; }) : null;
    var cut = mgr ? (mgr.crisisCut || 0) : 0;

    var btns = SL.data.bizUpgradeVectors.map(function(v) {
      var adjFail = v.failChance > 0 ? Math.max(5, v.failChance - cut) : 0;
      return '<button class="biz-vector-btn ' + v.cls + '" ' + (s.won < cost ? "disabled" : "") + ' onclick="SL.core.empire.applyUpgradeVector(' + bizIdx + ',\'' + v.id + '\')">' +
        '<div style="font-size:14px;font-weight:900;">' + v.ico + ' ' + v.title + (adjFail > 0 ? (' <span class="pill pill-danger">Риск ' + adjFail + '%</span>') : ' <span class="pill pill-gold">Безопасно</span>') + '</div>' +
        '<div style="font-size:11.5px;color:#cbd5e1;">' + v.sub + '</div>' +
      '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 📈 РАЗВИТИЕ: ' + def.name.toUpperCase() + ' → УР.' + (biz.level + 1) + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:12.5px;"><span>Стоимость расширения:</span><b class="txt-gold">' + cost.toLocaleString("ru-RU") + ' ₩</b></div>' +
        '<div class="txt-dim" style="font-size:12px;">Выбери стратегический вектор! Рискованные решения могут принести сверхприбыль — или <b>неудачу с реальными убытками на несколько дней</b>:</div>' +
        '<div class="stack">' + btns + '</div>' +
      '</div>'
    );
  },

  applyUpgradeVector: function(bizIdx, vecId) {
    var s = SL.core.state.run;
    if (!s || !s.empire || !s.empire.businesses[bizIdx]) return;
    var biz = s.empire.businesses[bizIdx];
    var def = this.getBizDef(biz.id);
    var vec = SL.data.bizUpgradeVectors.find(function(v) { return v.id === vecId; });
    if (!def || !vec || biz.level >= 5) return;

    var cost = this.getUpgradeCost(def, biz.level);
    if (s.won < cost) { SL.ui.toast("Не хватает Вон!", "danger"); return; }

    s.won -= cost;
    biz.level += 1;
    var mgr = biz.managerId ? SL.data.businessManagers.find(function(m) { return m.id === biz.managerId; }) : null;
    var adjFail = vec.failChance > 0 ? Math.max(5, vec.failChance - (mgr ? (mgr.crisisCut || 0) : 0)) : 0;
    var failed = (adjFail > 0 && Math.random() * 100 < adjFail);

    if (failed) {
      // НЕУДАЧНОЕ РЕШЕНИЕ — реальный дебафф на бизнес!
      biz.vectorMult = Math.round(((biz.vectorMult || 1.0) + vec.incAdd * 0.35) * 100) / 100;
      biz.debuff = { title: vec.failTitle, mult: vec.failPen || 0.55, days: vec.failDays || 5 };
      biz.vectorsTaken.push("✕ " + vec.title + " (Провал)");
      SL.core.state.addReputation(-15);
      SL.core.state.addLog("bad", "📉 НЕУДАЧНОЕ РЕШЕНИЕ («" + def.name + "» Ур." + biz.level + "): " + vec.failTitle + " Доход снижен на " + biz.debuff.days + " дн.!");
      s.news.unshift({ day: s.day, tag: "СКАНДАЛ", kind: "personal", headline: "БИЗНЕС-ПРОВАЛ: В «" + def.name + "» провалилась рискованная реформа — клиенты требуют проверок!" });
      SL.ui.toast("📉 Неудачное решение! Бизнес в кризисе на " + biz.debuff.days + " дн.!", "danger");
    } else {
      biz.vectorMult = Math.round(((biz.vectorMult || 1.0) + vec.incAdd) * 100) / 100;
      if (vec.goldDailyAdd) biz.goldDailyBonus = (biz.goldDailyBonus || 0) + vec.goldDailyAdd;
      if (vec.repAdd) SL.core.state.addReputation(vec.repAdd);
      if (vec.karmaAdd) SL.core.state.addKarma(vec.karmaAdd);
      biz.hypeDays = Math.max(biz.hypeDays || 0, 2);
      biz.vectorsTaken.push("✔ " + vec.title);
      SL.core.state.addLog("good", "📈 УСПЕШНЫЙ ВЕКТОР («" + def.name + "» → Ур." + biz.level + "): «" + vec.title + "» сработал блестяще!");
      SL.ui.toast("📈 «" + def.name + "» → Ур." + biz.level + " (" + vec.title + ")!", "gold");
    }

    // Проверка Титула «Столп Экономики Кореи» (2 бизнеса Ур.5 и Карма >= 20!)
    if (s.empire.businesses.length >= 2 && s.empire.businesses.every(function(b) { return b.level >= 5; }) && s.karma >= 20 && SL.core.endgame) {
      SL.core.endgame.awardTitle("t_korea_tycoon");
    }

    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  // === УПРАВЛЕНИЕ БИЗНЕСОМ (АНТИКРИЗИС, ОХРАНА, УПРАВЛЯЮЩИЙ, СТРАХОВКА, БЛАГОТВОРИТЕЛЬНОСТЬ, ПРОДАЖА) ===
  openManageBizModal: function(bizIdx) {
    var s = SL.core.state.run;
    if (!s || !s.empire || !s.empire.businesses[bizIdx]) return;
    var biz = s.empire.businesses[bizIdx];
    var def = this.getBizDef(biz.id);
    var inc = this.calcBizDailyIncome(s, biz);
    var secCost = (biz.secLvl + 1) * Math.max(90000, Math.round(def.cost * 0.22));
    var fixCost = Math.max(80000, Math.round(inc.won * 1.4));
    var sellVal = Math.round((def.cost * (0.75 + (biz.level - 1) * 0.22)) / 5000) * 5000;
    var charDone = (s.day - (biz.lastCharityDay || 0)) < 3;

    var mgrRows = SL.data.businessManagers.map(function(m) {
      var cur = biz.managerId === m.id;
      return '<div class="card row-between" style="padding:8px 10px;' + (cur ? "border-color:var(--gold);" : "") + '">' +
        '<div style="flex:1;min-width:0;"><b>' + m.ico + ' ' + m.name + '</b><div class="txt-dim" style="font-size:11px;">' + m.desc + '</div></div>' +
        '<button class="btn ' + (cur ? "btn-ghost" : "btn-primary") + '" style="width:auto;min-height:38px;padding:6px 10px;font-size:11.5px;" ' + (cur || s.won < m.hireCost ? "disabled" : "") + ' onclick="SL.core.empire.hireManager(' + bizIdx + ',\'' + m.id + '\')">' + (cur ? "✔ Нанят" : (Math.round(m.hireCost / 1000) + "к ₩")) + '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ' + def.ico + ' УПРАВЛЕНИЕ: ' + def.name.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card stack" style="gap:4px;font-size:12px;">' +
          '<div class="row-between"><span>Уровень / Выручка:</span><b class="txt-success">Ур.' + biz.level + '/5 • +' + inc.won.toLocaleString("ru-RU") + ' ₩/д' + (inc.gold ? (' • +' + inc.gold + ' 🪙') : '') + '</b></div>' +
          '<div class="row-between"><span>Охрана объекта / Страховка:</span><b>🛡️ Ур.' + biz.secLvl + '/3 • ' + (biz.insured ? '✔ Застрахован (-8%)' : 'Нет страховки') + '</b></div>' +
          '<div class="row-between"><span>Всего заработано:</span><b class="txt-gold">' + (biz.totalEarned || 0).toLocaleString("ru-RU") + ' ₩</b></div>' +
        '</div>' +

        (biz.debuff && biz.debuff.days > 0
          ? '<div class="card card-danger stack" style="gap:6px;"><div><b>🚨 КРИЗИС (' + biz.debuff.days + ' дн.):</b> ' + biz.debuff.title + '</div><button class="btn btn-gold" ' + (s.won < fixCost ? "disabled" : "") + ' onclick="SL.core.empire.resolveDebuff(' + bizIdx + ',' + fixCost + ')">🛠️ Антикризисный план (-' + fixCost.toLocaleString("ru-RU") + ' ₩ — снять сразу!)</button></div>'
          : '') +

        '<div class="grid-2">' +
          '<button class="btn btn-primary" ' + (biz.secLvl >= 3 || s.won < secCost ? "disabled" : "") + ' onclick="SL.core.empire.upgradeSecurity(' + bizIdx + ')">' + (biz.secLvl >= 3 ? "🛡️ Охрана MAX (3/3)" : ("🛡️ Охрана Ур." + (biz.secLvl + 1) + " (-" + Math.round(secCost / 1000) + "к)")) + '</button>' +
          '<button class="btn ' + (biz.insured ? "btn-success-ui" : "btn-ghost") + '" onclick="SL.core.empire.toggleInsurance(' + bizIdx + ')">📜 Страховка: ' + (biz.insured ? "ВКЛ" : "ВЫКЛ") + '</button>' +
        '</div>' +
        '<button class="btn btn-success-ui" ' + (charDone || s.won < 60000 ? "disabled" : "") + ' onclick="SL.core.empire.doCharity(' + bizIdx + ')">' + (charDone ? "✔ Благотворительность раз в 3 дня" : "🤝 Благотворительность (-60к ₩ → +4 Кармы, +35 Реп., Хайп +32%!)") + '</button>' +

        '<div class="sys-title"><span>👔 Нанять Управляющего</span></div>' +
        '<div class="stack" style="gap:6px;">' + mgrRows + '</div>' +

        '<button class="btn btn-danger" onclick="SL.core.empire.sellBusiness(' + bizIdx + ',' + sellVal + ')">💼 Продать бизнес (Exit: +' + sellVal.toLocaleString("ru-RU") + ' ₩)</button>' +
      '</div>'
    );
  },

  resolveDebuff: function(bizIdx, cost) {
    var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
    if (!biz || !biz.debuff || s.won < cost) return;
    s.won -= cost;
    biz.debuff = null;
    SL.ui.toast("✔ Антикризисный план сработал — бизнес восстановлен!", "gold");
    SL.core.state.saveRun();
    this.openManageBizModal(bizIdx);
    SL.ui.render();
  },

  upgradeSecurity: function(bizIdx) {
    var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
    if (!biz || biz.secLvl >= 3) return;
    var def = this.getBizDef(biz.id);
    var cost = (biz.secLvl + 1) * Math.max(90000, Math.round(def.cost * 0.22));
    if (s.won < cost) return;
    s.won -= cost;
    biz.secLvl += 1;
    SL.ui.toast("🛡️ Охрана «" + def.name + "» повышена до Ур." + biz.secLvl + "!", "gold");
    SL.core.state.saveRun();
    this.openManageBizModal(bizIdx);
    SL.ui.render();
  },

  toggleInsurance: function(bizIdx) {
    var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
    if (!biz) return;
    biz.insured = !biz.insured;
    SL.ui.toast(biz.insured ? "📜 Страховка включена (-8% выручки, защита от разгрома)." : "Страховка отключена.");
    SL.core.state.saveRun();
    this.openManageBizModal(bizIdx);
    SL.ui.render();
  },

  doCharity: function(bizIdx) {
    var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
    if (!biz || s.won < 60000 || (s.day - (biz.lastCharityDay || 0)) < 3) return;
    s.won -= 60000;
    biz.lastCharityDay = s.day;
    biz.hypeDays = 3;
    SL.core.state.addKarma(4);
    SL.core.state.addReputation(35);
    SL.core.state.addLog("good", "🤝 Благотворительная акция бизнеса: +4 Кармы, +35 Репутации и Хайп +32% выручки на 3 дня!");
    SL.ui.toast("🤝 +4 Кармы • +35 Реп. • Хайп 3 дн.!", "gold");
    SL.core.state.saveRun();
    this.openManageBizModal(bizIdx);
    SL.ui.render();
  },

  hireManager: function(bizIdx, mgrId) {
    var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
    var mgr = SL.data.businessManagers.find(function(m) { return m.id === mgrId; });
    if (!biz || !mgr || s.won < mgr.hireCost) return;
    s.won -= mgr.hireCost;
    biz.managerId = mgr.id;
    SL.ui.toast("👔 Нанят управляющий: " + mgr.name + "!", "gold");
    SL.core.state.saveRun();
    this.openManageBizModal(bizIdx);
    SL.ui.render();
  },

  sellBusiness: function(bizIdx, val) {
    var s = SL.core.state.run, biz = s && s.empire ? s.empire.businesses[bizIdx] : null;
    if (!biz) return;
    var def = this.getBizDef(biz.id);
    s.empire.businesses.splice(bizIdx, 1);
    if (s.empire.activeRaid && s.empire.activeRaid.bizIdx === bizIdx) s.empire.activeRaid = null;
    s.won += val;
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "💼 ПРОДАЖА БИЗНЕСА (Exit): «" + def.name + "» продан за +" + val.toLocaleString("ru-RU") + " ₩! Слот бизнеса свободен.");
    SL.ui.toast("💼 Продано за +" + val.toLocaleString("ru-RU") + " ₩!", "gold");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  // ==========================================
  // 3. НАЛЁТЫ БАНД И РЭКЕТ НА БИЗНЕС (ЖИВОЙ БОЙ В БОЁВКЕ 3.0!)
  // ==========================================
  rollGangThreat: function(s) {
    if (!s || !s.empire || !s.empire.businesses.length || s.empire.activeRaid) return;
    if (s.day - (s.empire.lastRaidRollDay || 0) < 3) return;

    var hasChop = s.empire.businesses.some(function(b) { return b.id === "biz_sec"; });
    var bizIdx = Math.floor(Math.random() * s.empire.businesses.length);
    var biz = s.empire.businesses[bizIdx];
    var def = this.getBizDef(biz.id);
    if (!def) return;

    var mgr = biz.managerId ? SL.data.businessManagers.find(function(m) { return m.id === biz.managerId; }) : null;
    var chance = (def.riskBase || 14) + (biz.level - 1) * 4 - biz.secLvl * 6 - (mgr && mgr.raidCut ? mgr.raidCut : 0);
    if (hasChop && biz.id !== "biz_sec") chance *= 0.50;
    chance = Math.max(4, Math.min(45, chance));

    if (Math.random() * 100 >= chance) return;

    s.empire.lastRaidRollDay = s.day;
    var myIdx = SL.core.state.getRankIndex(s.rank || "E");
    var matchingGangs = SL.data.seoulGangs.filter(function(g) {
      var gi = SL.core.state.getRankIndex(g.rank);
      return gi <= Math.max(1, myIdx);
    });
    var gang = matchingGangs.length ? matchingGangs[Math.floor(Math.random() * matchingGangs.length)] : SL.data.seoulGangs[0];
    var isRacket = Math.random() < 0.45;

    s.empire.activeRaid = {
      bizIdx: bizIdx,
      bizName: def.name,
      gangId: gang.id,
      gangName: gang.name,
      bossName: gang.boss,
      rank: gang.rank,
      issuedDay: s.day,
      dueDay: s.day + 1,
      isRacket: isRacket
    };

    SL.core.state.addLog("bad", "🚨 " + (isRacket ? "УЛЬТИМАТУМ РЭКЕТА" : "НАЛЁТ БАНДЫ") + ": «" + gang.name + "» [" + gang.rank + "] угрожает твоему бизнесу «" + def.name + "»! Защити точку до завтра!");
    if (SL.core.notify) {
      SL.core.notify.push({
        tag: isRacket ? "РЭКЕТ БИЗНЕСА" : "НАЛЁТ БАНДЫ!", ico: "🚨", tone: "danger",
        title: "Банда «" + gang.name + "» напала на «" + def.name + "»!",
        text: "Отбей налёт в бою (срок 1 день) — награда: Хайп +32%, +45 Реп. и 🎁 Лут-бокс!",
        action: "empire"
      });
    }
  },

  payGangTribute: function() {
    var s = SL.core.state.run;
    if (!s || !s.empire || !s.empire.activeRaid) return;
    var raid = s.empire.activeRaid;
    var biz = s.empire.businesses[raid.bizIdx];
    if (biz) biz.tributeDays = 5;
    s.empire.activeRaid = null;
    SL.core.state.addKarma(-3);
    SL.core.state.addLog("warn", "💸 Ты согласился платить 25% за «крышу» банде «" + raid.gangName + "» на 5 дней (-3 Кармы).");
    SL.ui.toast("Уплачена дань банде (-25% прибыли на 5 дн.).", "warn");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  startBusinessDefenseBattle: function(withSquad) {
    var s = SL.core.state.run;
    if (!s || !s.empire || !s.empire.activeRaid) return;
    if (s.currentGate) { SL.ui.toast("Заверши текущие Врата перед защитой бизнеса!", "danger"); return; }

    var raid = s.empire.activeRaid;
    var biz = s.empire.businesses[raid.bizIdx];
    var gang = SL.data.seoulGangs.find(function(g) { return g.id === raid.gangId; }) || SL.data.seoulGangs[0];
    var secFactor = Math.max(0.68, 1 - (biz ? biz.secLvl * 0.10 : 0));

    var raidSquad = [];
    if (withSquad) {
      var mates = SL.core.world.getPartyMembers() || [];
      raidSquad = mates.filter(function(h) { return h && !h.isDead; }).map(function(h) {
        return {
          id: h.id, name: h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey,
          trait: h.trait, traitKey: h.traitKey, guild: h.guild, power: h.power,
          hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit || 14,
          lootShare: 0, isRandom: false, alive: true, fled: false, lastStandUsed: false
        };
      });
    }

    var eHp = Math.max(180, Math.round(gang.hp * secFactor * (withSquad ? (1 + raidSquad.length * 0.08) : 0.85)));
    var eAtk = Math.max(18, Math.round(gang.atk * secFactor));

    s.currentGate = {
      id: "biz_def_" + Date.now(),
      isBizDefense: true,
      isCrisis: true,
      rank: gang.rank,
      district: "🛡️ Защита: " + raid.bizName,
      room: 1, roomsTotal: 1, minibossRooms: [],
      isRed: false, raidSquad: raidSquad, lootGold: 0, lootStones: 0,
      roomText: "Оборона «" + raid.bizName + "» от банды «" + gang.name + "»"
    };

    s.combat = {
      mode: "gate",
      isBoss: true,
      isBizDefense: true,
      bizRaidSnap: Object.assign({}, raid),
      enemy: {
        id: "boss_" + gang.id,
        name: "☠️ " + gang.boss + " [Глава «" + gang.name + "»]",
        baseName: gang.boss,
        rank: gang.rank,
        hp: eHp, maxHp: eHp,
        atk: eAtk, baseAtk: eAtk, def: Math.round(gang.def * secFactor), crit: 18,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: false, count: 1, maxCount: 1,
        poise: 170, maxPoise: 170, brokenTurns: 0,
        telegraph: gang.boss + " готовит грязный разгромный удар!",
        specialMult: 1.95, injuryChance: 15, bleedChance: 20,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false,
      shieldPct: 0.30, // Бафф «Защита своего дела»: стартовый щит -30%!
      momentum: 25, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🛡️ [ЗАЩИТА СВОЕГО ДЕЛА!] Оборона «" + raid.bizName + "» от «" + gang.name + "»! Стартовый щит -30%, +25% Импульса и +20% Морали отряда!" }]
    };

    if (SL.core.combatSquadBoss) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      sb.morale = 75;
    }

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onBizDefenseVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isBizDefense) return;
    var raid = c.bizRaidSnap || s.empire.activeRaid;
    var biz = (raid && s.empire.businesses[raid.bizIdx]) ? s.empire.businesses[raid.bizIdx] : null;
    if (biz) {
      biz.hypeDays = 3;
      biz.tributeDays = 0;
    }
    s.empire.activeRaid = null;
    s.empire.totalRaidsDefended = (s.empire.totalRaidsDefended || 0) + 1;

    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var trophyWon = (65000 + rIdx * 85000);
    s.won += trophyWon;
    SL.core.state.addReputation(45);
    SL.core.state.addKarma(5);
    if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
    s.systemLootboxes = (s.systemLootboxes || 0) + 1;

    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🛡️ НАЛЁТ ОТБИТ! «" + (raid ? raid.gangName : "Банда") + "» разгромлена! +₩" + trophyWon.toLocaleString("ru-RU") + ", +45 Реп., +5 Кармы, +1 🎁 Лут-бокс и Хайп +32% (3 дн.)!");
    SL.ui.toast("🛡️ Налёт отбит! +1 🎁 Лут-бокс и Хайп!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onBizDefenseLoss: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s) return;
    var raid = (c && c.bizRaidSnap) ? c.bizRaidSnap : s.empire.activeRaid;
    var biz = (raid && s.empire.businesses[raid.bizIdx]) ? s.empire.businesses[raid.bizIdx] : null;
    if (biz) {
      biz.debuff = { title: "Разгром после налёта банды «" + (raid ? raid.gangName : "Банды") + "»", mult: 0.45, days: 3 };
      if (!biz.insured) {
        var repFee = 90000;
        s.won = Math.max(0, s.won - repFee);
      }
    }
    s.empire.activeRaid = null;
    s.hp = Math.max(1, Math.floor(s.maxHp * 0.25));
    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.addLog("bad", "🚨 Налёт не удалось отбить — «" + (raid ? raid.bizName : "бизнес") + "» разгромлен (-55% дохода на 3 дн." + (biz && biz.insured ? ", ремонт покрыла Страховка!" : ", ремонт -90 000 ₩") + ")!");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЕЖЕДНЕВНЫЙ ТИК БИЗНЕС-ИМПЕРИИ (ДОХОД + ПЕРКИ + ПРОВЕРКА ПРОСРОЧКИ НАЛЁТОВ) ===
  tickDailyEmpire: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var emp = s.empire;

    // 1. Проверка просроченного налёта банды!
    if (emp.activeRaid && s.day > emp.activeRaid.dueDay) {
      var r = emp.activeRaid;
      var bHit = emp.businesses[r.bizIdx];
      if (bHit) {
        bHit.debuff = { title: "Разгром (неявка на защиту от «" + r.gangName + "»)", mult: 0.45, days: 3 };
        if (!bHit.insured) s.won = Math.max(0, s.won - 120000);
      }
      emp.activeRaid = null;
      SL.core.state.addLog("bad", "🚨 БИЗНЕС РАЗГРОМЛЕН! Ты не защитил «" + r.bizName + "» от банды «" + r.gangName + "» (-55% дохода на 3 дн.)!");
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "РАЗГРОМ БИЗНЕСА", ico: "💥", tone: "danger",
          title: "«" + r.bizName + "» разгромлен бандой!",
          text: "Доход упал на 3 дня" + (bHit && bHit.insured ? " (ремонт покрыла Страховка)." : " и списано 120к ₩ на ремонт."),
          action: "empire"
        });
      }
    }

    if (!emp.businesses.length) return;

    // 2. Выплата дохода и ежедневных перков всех бизнесов!
    var totalW = 0, totalG = 0, perkLogs = [];
    var self = this;

    emp.businesses.forEach(function(biz) {
      var def = self.getBizDef(biz.id);
      if (!def) return;
      var inc = self.calcBizDailyIncome(s, biz);

      // Проверка жадного менеджера «Акула Продаж» (риск воровства 14%!)
      if (biz.managerId === "mgr_shark" && Math.random() < 0.14) {
        var stolen = Math.floor(inc.won * 0.25);
        inc.won -= stolen;
        SL.core.state.addLog("warn", "🦈 Управляющий («" + def.name + "») вывел -" + stolen.toLocaleString("ru-RU") + " ₩ в тень — пора сменить менеджера!");
      }

      totalW += inc.won;
      totalG += inc.gold;
      biz.totalEarned = (biz.totalEarned || 0) + inc.won;

      // Тик дебаффа / хайпа / дани
      if (biz.debuff && biz.debuff.days > 0) {
        biz.debuff.days -= 1;
        if (biz.debuff.days <= 0) biz.debuff = null;
      }
      if (biz.hypeDays > 0) biz.hypeDays -= 1;
      if (biz.tributeDays > 0) biz.tributeDays -= 1;

      // Ежедневные уникальные перки бизнесов
      var dp = def.dailyPerk || {};
      if (dp.hunger) s.hunger = Math.min(100, (s.hunger || 0) + dp.hunger);
      if (dp.exp) s.exp += dp.exp;
      if (dp.stones) { s.stones += dp.stones; perkLogs.push("+" + dp.stones + " камн."); }
      if (dp.rep) SL.core.state.addReputation(dp.rep);
      if (dp.potion) {
        var pid = Math.random() < 0.55 ? "p_hp_big" : "p_mp_small";
        s.inventory[pid] = (s.inventory[pid] || 0) + 1;
        perkLogs.push("+1 зелье");
      }
      if (dp.cureInjury && s.injuries && s.injuries.length > 0) {
        var cInj = s.injuries.shift();
        perkLogs.push("вылечено: " + cInj);
      }
      if (dp.autoScoutGate && s.activeGates && SL.core.seoulLife) {
        var unsc = s.activeGates.find(function(g) { return !g.isCrisis && !g.scoutedIntel; });
        if (unsc) {
          var b = SL.core.dungeons ? SL.core.dungeons.pickRandomBiome(unsc.rank) : null;
          var d = SL.core.dungeonDiff ? SL.core.dungeonDiff.rollRandomDifficulty(unsc.rank) : null;
          if (b && d) {
            unsc.scoutedIntel = true;
            unsc.scoutedBiomeId = b.id; unsc.scoutedBiomeIcon = b.icon; unsc.scoutedBiomeName = b.name;
            unsc.scoutedDiffId = d.id; unsc.scoutedDiffLabel = d.label; unsc.scoutedDiffBadge = d.badgeCls;
            perkLogs.push("разведка Врат");
          }
        }
      }
      if (dp.guildRelBoost && SL.core.guilds && SL.data.koreanGuilds && SL.data.koreanGuilds.length) {
        var rg = SL.data.koreanGuilds[Math.floor(Math.random() * SL.data.koreanGuilds.length)];
        SL.core.guilds.changeRelation(rg.id, 2);
      }
    });

    // Синергия пары бизнесов
    var syn = this.getActiveSynergy(s);
    if (syn) {
      if (syn.dailyStones) { s.stones += syn.dailyStones; perkLogs.push("+" + syn.dailyStones + " камн. (синерг.)"); }
      if (syn.dailyRep) SL.core.state.addReputation(syn.dailyRep);
      if (syn.dailyGold) totalG += syn.dailyGold;
    }

    s.won += totalW;
    if (totalG > 0) s.gold += totalG;
    SL.core.state.addLog("good", "🏛 ДОХОД БИЗНЕС-ИМПЕРИИ: +₩" + totalW.toLocaleString("ru-RU") + (totalG ? (" • +" + totalG + " 🪙") : "") + (perkLogs.length ? (" (" + perkLogs.join(", ") + ")") : "") + ".");

    // 3. Ролл налёта банды (если нет активного)
    this.rollGangThreat(s);
  },

  // ==========================================
  // 4. РЕНДЕР ВКЛАДКИ «⚖️ ПУТЬ (СВЕТ И ТЕНЬ)»
  // ==========================================
  setView: function(v) {
    this._view = v;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  renderEmpireTab: function() {
    var s = SL.core.state.run;
    if (!s) return "";
    this.ensureFields(s);
    var emp = s.empire;
    var incTot = this.getTotalDailyBusinessIncome(s);
    var syn = this.getActiveSynergy(s);
    var kPin = Math.max(4, Math.min(96, Math.round(50 - (s.karma || 0) * 0.48)));
    // Слева Свет (0%), справа Тень (100%) -> при +100 Кармы пин на 4% (Свет), при -100 на 96% (Тень)!

    var pathStatus = s.karma >= 15
      ? '<span class="pill pill-gold">☀️ Путь Света (Бизнес)</span>'
      : (s.karma <= -15 ? '<span class="pill pill-danger">☠️ Путь Тени (Банды)</span>' : '<span class="pill">⚖️ На распутье (Карма ' + s.karma + ')</span>');

    var topScale =
      '<div class="empire-balance-card stack" style="gap:7px;">' +
        '<div class="row-between"><b style="font-size:14px;">⚖️ БАЛАНС СЕУЛА: СВЕТ vs ТЕНЬ</b>' + pathStatus + '</div>' +
        '<div class="empire-scale-track"><div class="empire-scale-pin" style="left:' + kPin + '%;"></div></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span class="txt-success">🏛 Бизнесов: <b>' + emp.businesses.length + '/2</b> (+' + Math.round(incTot.won / 1000) + 'к ₩/д)</span>' +
          '<span class="txt-danger">☠️ Районов: <b>0/8</b> (v0.8.5)</span>' +
        '</div>' +
      '</div>';

    // Срочный баннер Налёта Банды на бизнес (если активен!)
    var raidAlert = "";
    if (emp.activeRaid) {
      var r = emp.activeRaid;
      var pCnt = 1 + (SL.core.world.getPartyMembers() || []).length;
      raidAlert = '<div class="sys-panel pad stack guild-duty-urgent">' +
        '<div class="sys-title"><span class="txt-danger">[ 🚨 ' + (r.isRacket ? "УЛЬТИМАТУМ РЭКЕТА" : "СРОЧНЫЙ НАЛЁТ БАНДЫ!") + ' ]</span><span class="pill pill-danger pulse-alert">Срок: 1 дн.!</span></div>' +
        '<div>Банда <b class="txt-danger">«' + r.gangName + '» [' + r.rank + ']</b> (главарь ' + r.bossName + ') атакует твой бизнес <b>«' + r.bizName + '»</b>!</div>' +
        '<div class="txt-dim" style="font-size:12px;">Отбей налёт в живом бою (бафф «Защита своего дела»: щит -30%, +20% Морали) → награда: <b>🎁 Лут-бокс, +45 Реп. и Хайп +32%</b>!</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-danger pulse-alert" onclick="SL.core.empire.startBusinessDefenseBattle(true)">⚔️ Защитить (' + pCnt + ' чел.)</button>' +
          '<button class="btn btn-gold" onclick="SL.core.empire.startBusinessDefenseBattle(false)">⚔️ Защитить Соло</button>' +
        '</div>' +
        (r.isRacket ? '<button class="btn btn-ghost" style="min-height:40px;padding:7px;" onclick="SL.core.empire.payGangTribute()">💸 Откупиться (-25% прибыли на 5 дн., -3 Кармы)</button>' : '') +
      '</div>';
    }

    // === ПОДЭКРАН: КАТАЛОГ 15 БИЗНЕСОВ ===
    if (this._view === "biz_catalog") {
      var canBuyMore = emp.businesses.length < this.MAX_BUSINESSES;
      var catCards = SL.data.businesses.map(function(b) {
        var owned = emp.businesses.some(function(x) { return x.id === b.id; });
        var canAfford = s.won >= b.cost && canBuyMore && !owned && s.karma >= -10;
        return '<div class="biz-catalog-card ' + (owned ? "owned" : "") + '">' +
          '<div class="row-between"><b>' + b.ico + ' ' + b.name + '</b><span class="pill ' + (owned ? "pill-gold" : "") + '">' + (owned ? "✔ ТВОЙ" : b.tag) + '</span></div>' +
          '<div class="txt-dim" style="font-size:12px;">' + b.desc + '</div>' +
          '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ Перк: ' + b.perkDesc + '</div>' +
          '<div class="row-between" style="font-size:12px;"><span>База: <b class="txt-success">+' + b.baseDaily.toLocaleString("ru-RU") + ' ₩/д</b></span><span>Риск банд: <b>' + b.riskBase + '%</b></span></div>' +
          (owned
            ? '<button class="btn btn-ghost" disabled>✔ Уже в твоей Империи</button>'
            : '<button class="btn ' + (canAfford ? "btn-success-ui" : "btn-ghost") + '" ' + (canAfford ? "" : "disabled") + ' onclick="SL.core.empire.buyBusiness(\'' + b.id + '\')">' +
                (!canBuyMore ? "🔒 Лимит 2/2 бизнеса" : (s.karma < -10 ? "🔒 Нужна Карма ≥ -10" : ("🏛 Открыть за " + b.cost.toLocaleString("ru-RU") + " ₩"))) +
              '</button>') +
        '</div>';
      }).join("");

      return SL.core.uiHubs.renderBackBar("🏛️ Каталог 15 Бизнесов (" + emp.businesses.length + "/2)", "SL.core.empire.setView('split')") +
        '<div class="card card-violet" style="font-size:12px;">Можно владеть максимум <b>2 бизнесами</b>! Сочетай пары для скрытых <b>Синергий (+20–25%)</b>: Аптека+Клиника, Логистика+Ювелирный, ЧОП+любой, Медиа+Отель, Додзё+Арена, НИИ+Энерго!</div>' +
        '<div class="stack">' + catCards + '</div>';
    }

    // === ПОДЭКРАН: ТЁМНАЯ СТОРОНА (ПРЕВЬЮ БАНД И 8 РАЙОНОВ ДЛЯ ЭТАПА 2) ===
    if (this._view === "dark_preview") {
      var gangList = SL.data.seoulGangs.map(function(g) {
        return '<div class="card row-between" style="border-color:rgba(244,63,94,0.38);">' +
          '<div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>☠️ ' + g.name + '</b> (' + g.district + ')' +
            '<div class="txt-dim" style="font-size:11.5px;">Главарь: ' + g.boss + (g.guildRoof ? (' • <span class="txt-gold">🏛 Крыша: ' + g.guildRoof + '</span>') : ' • Вольная банда') + '</div></div>' +
        '</div>';
      }).join("");

      return SL.core.uiHubs.renderBackBar("☠️ Преступный Синдикат (8 Районов)", "SL.core.empire.setView('split')") +
        '<div class="card card-danger" style="font-size:12.5px;"><b>Тёмная Сторона Сеула (активируется в Этапе 2 • v0.8.5):</b><br>Создание своей банды (Карма < 0), 3-этапные войны за все 8 районов, перехват гильдейских «крыш», шкала Жары Надзора, казнь или вербовка главарей и титул <b>«Король Ночного Сеула»</b>!</div>' +
        '<div class="sys-title"><span class="txt-danger">Карта 8 Банд и Районов Сеула</span></div>' +
        '<div class="stack">' + gangList + '</div>';
    }

    // === ГЛАВНЫЙ РАЗДЕЛЁННЫЙ ЭКРАН «ДОБРО vs ЗЛО» ===
    var splitHtml =
      '<div class="split-morality-grid">' +
        '<button class="split-half half-light ' + (s.karma >= 0 ? "is-chosen" : "half-dimmed") + '" onclick="SL.core.empire.setView(\'biz_catalog\')">' +
          '<div class="row-between" style="width:100%;"><span class="split-half-ico">🏛️</span><span class="pill pill-gold">' + emp.businesses.length + '/2</span></div>' +
          '<div>' +
            '<div class="split-half-title">ПУТЬ СВЕТА<br>Бизнес-Империя</div>' +
            '<div class="split-half-desc" style="margin-top:4px;">15 бизнесов, синергии пар, векторы развития и защита от банд.</div>' +
          '</div>' +
          '<div class="split-half-cta">Открыть 15 бизнесов ▸</div>' +
        '</button>' +
        '<button class="split-half half-dark ' + (s.karma < 0 ? "is-chosen" : "half-dimmed") + '" onclick="SL.core.empire.setView(\'dark_preview\')">' +
          '<div class="row-between" style="width:100%;"><span class="split-half-ico">☠️</span><span class="pill pill-danger">8 зон</span></div>' +
          '<div>' +
            '<div class="split-half-title">ПУТЬ ТЕНИ<br>Синдикат Банд</div>' +
            '<div class="split-half-desc" style="margin-top:4px;">Войны банд, захват 8 районов, крыши гильдий и дань Сеула.</div>' +
          '</div>' +
          '<div class="split-half-cta">Карта 8 банд (v0.8.5) ▸</div>' +
        '</button>' +
      '</div>';

    // Карточки твоих текущих бизнесов (0..2) прямо под разделённым экраном!
    var self = this;
    var ownedHtml = "";
    if (emp.businesses.length > 0) {
      var cards = emp.businesses.map(function(biz, idx) {
        var def = self.getBizDef(biz.id);
        var inc = self.calcBizDailyIncome(s, biz);
        var hasDebuff = !!(biz.debuff && biz.debuff.days > 0);
        var underRaid = !!(emp.activeRaid && emp.activeRaid.bizIdx === idx);
        var mgr = biz.managerId ? SL.data.businessManagers.find(function(m) { return m.id === biz.managerId; }) : null;

        return '<div class="biz-owned-card ' + (underRaid ? "biz-under-raid" : (hasDebuff ? "biz-debuffed" : "")) + '">' +
          '<div class="row-between">' +
            '<div><b style="font-size:14.5px;">' + def.ico + ' ' + def.name + '</b></div>' +
            '<span class="pill pill-gold">Ур. ' + biz.level + ' / 5</span>' +
          '</div>' +
          '<div class="row-between" style="font-size:12.5px;">' +
            '<b class="txt-success">+' + inc.won.toLocaleString("ru-RU") + ' ₩/день' + (inc.gold ? (' • +' + inc.gold + ' 🪙') : '') + '</b>' +
            '<span class="txt-dim">🛡️ Охр.' + biz.secLvl + '/3' + (mgr ? (' • ' + mgr.ico) : '') + '</span>' +
          '</div>' +
          '<div style="font-size:11.5px;color:#a7f3d0;">✦ ' + def.perkDesc + '</div>' +
          (hasDebuff ? '<div class="txt-danger" style="font-size:11.5px;font-weight:800;">📉 КРИЗИС (' + biz.debuff.days + ' дн.): ' + biz.debuff.title + '</div>' : '') +
          (biz.hypeDays > 0 ? '<div class="txt-gold" style="font-size:11.5px;font-weight:800;">🔥 Хайп в Сеуле: +32% выручки (' + biz.hypeDays + ' дн.)</div>' : '') +
          (biz.tributeDays > 0 ? '<div class="txt-danger" style="font-size:11.5px;">💸 Дань банде: -25% (' + biz.tributeDays + ' дн.)</div>' : '') +
          '<div class="grid-2">' +
            '<button class="btn btn-gold" ' + (biz.level >= 5 ? "disabled" : "") + ' onclick="SL.core.empire.openUpgradeModal(' + idx + ')">' + (biz.level >= 5 ? "👑 МАКСИМУМ (Ур.5)" : ("📈 Развить → Ур." + (biz.level + 1))) + '</button>' +
            '<button class="btn btn-primary" onclick="SL.core.empire.openManageBizModal(' + idx + ')">⚙️ Управление</button>' +
          '</div>' +
        '</div>';
      }).join("");

      ownedHtml =
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span class="txt-success">[ 🏛️ ТВОИ БИЗНЕСЫ (' + emp.businesses.length + '/2) ]</span><span class="pill pill-gold">Отбито налётов: ' + (emp.totalRaidsDefended || 0) + '</span></div>' +
          (syn ? '<div class="biz-synergy-banner">✨ СИНЕРГИЯ ПАРЫ: «' + syn.name + '» — ' + syn.desc + '</div>' : '') +
          '<div class="stack">' + cards + '</div>' +
          (emp.businesses.length < 2 ? '<button class="btn btn-success-ui" onclick="SL.core.empire.setView(\'biz_catalog\')">➕ Открыть 2-й бизнес для Синергии ▸</button>' : '') +
        '</div>';
    } else {
      ownedHtml =
        '<div class="card" style="text-align:center;">' +
          '<b>Выбери свою сторону Сеула!</b><div class="txt-dim" style="margin:4px 0 8px 0;">Открой первый легальный бизнес (от 180к ₩) — или готовь тёмную Карму для захвата 8 районов бандами!</div>' +
          '<button class="btn btn-success-ui" onclick="SL.core.empire.setView(\'biz_catalog\')">🏛️ Выбрать первый бизнес из 15 ▸</button>' +
        '</div>';
    }

    return topScale + raidAlert + splitHtml + ownedHtml;
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ВКЛАДКИ «⚖️ ПУТЬ», ПАССИВОВ, БОЁВ И ЕЖЕДНЕВНОГО ТИКА (v0.8.4)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.empire.ensureFields(s);
    s.version = "0.8.4";
    return s;
  };

  // 2. Пассивные боевые бонусы от бизнесов и их синергии в getPassiveTotals!
  var origPass84 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass84.call(this);
    var s = this.run;
    if (!s || !s.empire || !s.empire.businesses.length) return p;

    s.empire.businesses.forEach(function(biz) {
      var def = SL.core.empire.getBizDef(biz.id);
      if (def && def.passiveMods) {
        Object.keys(def.passiveMods).forEach(function(k) {
          p[k] = (p[k] || 0) + def.passiveMods[k];
        });
      }
    });

    var syn = SL.core.empire.getActiveSynergy(s);
    if (syn && syn.mods) {
      Object.keys(syn.mods).forEach(function(k) {
        p[k] = (p[k] || 0) + syn.mods[k];
      });
    }
    return p;
  };

  // 3. Ежедневный тик бизнесов и налётов банд!
  var origNewDay84 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay84.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.empire.tickDailyEmpire(s);
    }
  };

  // 4. Перехват Победы / Поражения при обороне бизнеса от банды (с сохранением Боёвки 3.0 и Kill Recap!)
  var origVic84 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isBizDefense) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic84.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.empire.onBizDefenseVictory(); };
        return;
      }
      SL.core.empire.onBizDefenseVictory();
      return;
    }
    return origVic84.call(this);
  };

  var origDef84 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isBizDefense) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef84.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) {
          SL.core.combat3._pendingDefeat.exec = function() { SL.core.empire.onBizDefenseLoss(); };
        }
        return;
      }
      SL.core.empire.onBizDefenseLoss();
      return;
    }
    return origDef84.call(this, cause, repPenalty);
  };

  // 5. Поддержка перехода из Центра Уведомлений 🔔 по action === "empire"
  if (SL.core.notify && SL.core.notify.triggerAction) {
    var origNotifAct = SL.core.notify.triggerAction;
    SL.core.notify.triggerAction = function(notifId, action) {
      if (action === "empire") {
        var s = SL.core.state.run;
        if (s && Array.isArray(s.notifications)) {
          s.notifications.forEach(function(n) { if (n.id === notifId) n.read = true; });
          SL.core.state.saveRun();
        }
        SL.ui.closeModal();
        if (SL.core.state.screen !== "combat" && SL.core.state.screen !== "gate") {
          SL.core.state.screen = "main";
          SL.core.empire._view = "split";
          SL.ui.goTab("empire");
        }
        return;
      }
      return origNotifAct.call(this, notifId, action);
    };
  }

  // 6. ПОДКЛЮЧАЕМ 7-Ю ВКЛАДКУ «⚖️ ПУТЬ» В НИЖНЮЮ НАВИГАЦИЮ (viewMain + goTab)!
  var origGoTab84 = SL.ui.goTab;
  SL.ui.goTab = function(tab) {
    if (tab === "empire") {
      SL.core.empire._view = "split";
      SL.core.state.tab = "empire";
      SL.core.state.screen = "main";
      SL.ui.render();
      window.scrollTo(0, 0);
      return;
    }
    return origGoTab84.call(this, tab);
  };

  var origViewMain84 = SL.ui.viewMain;
  SL.ui.viewMain = function() {
    var isEmp = (SL.core.state.tab === "empire");
    var html = origViewMain84.call(this);

    if (isEmp) {
      var mStart = html.indexOf('<div class="main-content"');
      var bNav = html.indexOf('<nav class="bottom-nav"');
      if (bNav === -1) bNav = html.indexOf('<div class="bottom-nav"');
      if (mStart !== -1 && bNav !== -1) {
        var tagEnd = html.indexOf('>', mStart);
        html = html.slice(0, tagEnd + 1) + SL.core.empire.renderEmpireTab() + '</div>' + html.slice(bNav);
      }
      // Снимаем .active с других кнопок нижней панели, если engine подсветил что-то по умолчанию
      html = html.replace(/class="nav-btn active"/g, 'class="nav-btn"');
    }

    // Вставляем 7-ю кнопку «⚖️ Путь» сразу после «🌀 Врата»
    if (html.indexOf("SL.ui.goTab('empire')") === -1) {
      var empBtn = '<button class="nav-btn ' + (isEmp ? "active" : "") + '" onclick="SL.ui.goTab(\'empire\')"><span class="nav-ico">⚖️</span><span>Путь</span></button>';
      var gPos = html.indexOf("SL.ui.goTab('gates')");
      if (gPos !== -1) {
        var gEnd = html.indexOf('</button>', gPos);
        if (gEnd !== -1) {
          html = html.slice(0, gEnd + 9) + empBtn + html.slice(gEnd + 9);
        }
      }
    }
    return html;
  };

  // Живая красная точка на вкладке «⚖️ Путь» при налёте банды или кризисе бизнеса!
  if (SL.core.nav2 && SL.core.nav2.applyBottomNavBadges) {
    var origBadges84 = SL.core.nav2.applyBottomNavBadges;
    SL.core.nav2.applyBottomNavBadges = function(s) {
      origBadges84.call(this, s);
      if (!s || !s.empire) return;
      var hasUrg = !!(s.empire.activeRaid || s.empire.businesses.some(function(b) { return b.debuff && b.debuff.days > 0; }));
      if (!hasUrg) return;
      var nav = document.querySelector(".bottom-nav");
      if (!nav) return;
      var btns = nav.querySelectorAll(".nav-btn");
      for (var i = 0; i < btns.length; i++) {
        var oc = btns[i].getAttribute("onclick") || "";
        if (oc.indexOf("'empire'") !== -1) {
          var d = document.createElement("span");
          d.className = "nav-dot dot-red";
          btns[i].appendChild(d);
          break;
        }
      }
    };
  }

  // Добавляем кнопку «⚖️ Путь (Бизнес / Банды)» в Док Быстрого Доступа ⚡
  if (SL.core.nav2 && SL.core.nav2.openQuickDockModal) {
    var origDock84 = SL.core.nav2.openQuickDockModal;
    SL.core.nav2.openQuickDockModal = function() {
      origDock84.call(this);
      var box = document.getElementById("modal-box");
      if (!box) return;
      var btn = '<button class="btn btn-success-ui" style="min-height:42px;padding:8px;" onclick="SL.ui.closeModal();SL.ui.goTab(\'empire\')">⚖️ Путь: Бизнес-Империя (15) и Банды ▸</button>';
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + btn + box.innerHTML.slice(idx);
    };
  }

  // 7. Версия v0.8.4 на Титульном экране
  var origViewTitle84 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle84.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.4 • Экран «Свет и Тень» и Бизнес-Империя (15 бизнесов + Защита от Банд)"
    );
  };
})();
