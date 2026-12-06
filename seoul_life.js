window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 20/21 (v0.6.9): ЖИВОЙ СЕУЛ — ЗАКРЫТЫЙ АУКЦИОН РЕДКИХ ЛОТОВ,
// СЕТЬ ИНФОРМАТОРОВ (РАЗВЕДКА БИОМА И СЛОЖНОСТИ ВРАТ) И ГАЗЕТА СЕУЛА!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.9";
}

(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_auction_tycoon = {
    id: "t_auction_tycoon",
    name: "Магнат Аукциона Каннама",
    mods: { goldPct: 14, def: 14, hpPct: 8 },
    desc: "Выиграно ≥ 3 лота на Закрытом Аукционе Охотников (+14% Золота, +14 защиты, +8% HP)."
  };
  SL.data.titles.t_seoul_insider = {
    id: "t_seoul_insider",
    name: "Теневой Инсайдер Сеула",
    mods: { crit: 8, dodge: 8, per: 4 },
    desc: "Проведено ≥ 5 разведок Врат через Сеть Информаторов (+8% крита, +8% уворота, +4 Восприятия)."
  };
})();

// ==========================================
// 1. ЭКСКЛЮЗИВНЫЕ РЕЛИКВИИ ЗАКРЫТОГО АУКЦИОНА (НЕ ПРОДАЮТСЯ В ОБЫЧНЫХ ЛАВКАХ!)
// ==========================================
window.SL.data.auctionGear = {
  weapons: [
    { id: "aw_e_jade_dagger",  rank: "E",  kind: "Кинжал Аукциона", name: "Нефритовый Клык Каннама",    atk: 26,  crit: 12, bonusAgi: 2, price: 4250000,    desc: "Редкий коллекционный кинжал без изъянов (+2 Ловкости)." },
    { id: "aw_d_cobalt_blade", rank: "D",  kind: "Меч Аукциона",    name: "Кобальтовая Сабля Вихря",    atk: 62,  crit: 15, bonusStr: 3, price: 12000000,   desc: "Выкована из сердечника D-босса (+3 Силы)." },
    { id: "aw_c_astral_staff", rank: "C",  kind: "Посох Аукциона",  name: "Астральный Жезл Тэджона",    atk: 128, crit: 16, mp: 45, bonusInt: 5, price: 34000000, desc: "Элитный магический катализатор (+45 MP, +5 Интеллекта)." },
    { id: "aw_b_crimson_spear",rank: "B",  kind: "Копьё Аукциона",  name: "Алое Копьё Бастиона",        atk: 245, crit: 20, bonusStr: 6, lifesteal: 0.04, price: 92500000, desc: "Пробивает тяжёлую чешую (+6 Силы, +4% вампиризма)." },
    { id: "aw_a_storm_katana", rank: "A",  kind: "Катана Аукциона", name: "Катана Грозового Дракона",   atk: 460, crit: 25, bonusAgi: 9, bonusPer: 5, price: 240000000, desc: "Легендарный лот Азии (+9 Ловкости, +5 Восприятия)." },
    { id: "aw_s_sovereign_axe",rank: "S",  kind: "Секира Аукциона", name: "Секира Первородного Пламени",atk: 840, crit: 30, bonusStr: 14, lifesteal: 0.07, price: 675000000, desc: "Трофей S-разлома без проклятий (+14 Силы, +7% вампиризма)." }
  ],
  armors: [
    { id: "aa_e_silk_vest",    rank: "E",  kind: "Броня Аукциона",  name: "Шёлковый Жилет из Паутины",  def: 14,  hp: 55,  dodge: 5,  price: 4000000,    desc: "Лёгкая аукционная броня (+5% уворота)." },
    { id: "aa_d_titan_coat",   rank: "D",  kind: "Броня Аукциона",  name: "Плащ Закалённой Стали",      def: 34,  hp: 150, mp: 20,    price: 11500000,   desc: "Сбалансированная защита для D-рейдов (+20 MP)." },
    { id: "aa_c_mana_plate",   rank: "C",  kind: "Броня Аукциона",  name: "Кираса Кристального Стража", def: 74,  hp: 340, mp: 45,    price: 32500000,   desc: "Поглощает удары орд (+45 MP)." },
    { id: "aa_b_dragon_mail",  rank: "B",  kind: "Броня Аукциона",  name: "Кольчуга Виверны Хаоса",     def: 145, hp: 720, dodge: 8,  price: 87500000,  desc: "Редкая чешуя виверны (+8% уворота)." },
    { id: "aa_a_aegis_armor",  rank: "A",  kind: "Броня Аукциона",  name: "Латы Императорского Щита",   def: 265, hp: 1450, mp: 90,   price: 230000000,  desc: "Флагманская броня аукциона Каннама (+90 MP)." },
    { id: "aa_s_valkyrie_set", rank: "S",  kind: "Броня Аукциона",  name: "Доспех Архангела Шторма",    def: 490, hp: 2900, dodge: 12, mp: 160, price: 640000000, desc: "Вершина защитной ковки без проклятий (+12% уворота, +160 MP)." }
  ],
  artifacts: [
    { id: "ar_d_gold_signet",  rank: "D", slot: "ring",   name: "Перстень Золотого Брокера",   price: 10500000,  mods: { goldPct: 16, crit: 5, per: 2 },          desc: "+16% Золота Системы, +5% крита, +2 Восприятия." },
    { id: "ar_c_phoenix_drop", rank: "C", slot: "amulet", name: "Слеза Огненного Феникса",     price: 29500000,  mods: { hpPct: 14, def: 18, injRes: 35 },        desc: "+14% HP, +18 защиты, +35% стойкости к травмам." },
    { id: "ar_b_void_lens",    rank: "B", slot: "rune",   name: "Линза Охотника на Боссов",    price: 80000000, mods: { atkPct: 14, magicPct: 14, crit: 10 },    desc: "+14% физ. урона и магии, +10% крита." },
    { id: "ar_a_crown_seal",   rank: "A", slot: "ring",   name: "Печать Национального Совета", price: 210000000, mods: { atkPct: 18, goldPct: 24, lifesteal: 0.05 }, desc: "+18% урона, +24% Золота, +5% вампиризма." },
    { id: "ar_s_star_core",    rank: "S", slot: "rune",   name: "Сердце Падшей Звезды",        price: 575000000,mods: { atkPct: 24, magicPct: 24, hpPct: 18, mpPct: 22, crit: 14 }, desc: "Легендарная руна аукциона: +24% атак/магии, +18% HP, +22% MP, +14% крита." }
  ]
};

// Ежедневные городские модификаторы Сеула (печатаются в Газете!)
window.SL.data.seoulDailyNewsEvents = [
  { id: "ev_crystal_boom",  title: "💎 Кристальный Бум на бирже",    desc: "Корпорации скупают мана-камни: сегодня курс камней повышен на +15%!", stoneBoost: 1.15 },
  { id: "ev_dojo_open",     title: "🥋 День открытых додзё в Мапо",  desc: "Мастера проводят открытый семинар: тренировки в Додзё сегодня со скидкой -60%!", dojoDisc: 0.40 },
  { id: "ev_assoc_grant",   title: "🏛 Премиальная смена Ассоциации",desc: "Нехватка кадров в Сеуле: все легальные подработки платят на +20% больше!", jobMult: 1.20 },
  { id: "ev_food_fair",     title: "🍜 Фестиваль уличной еды Мёндон",desc: "Свежий рамен и стейки по акции: скидка -30% на всю еду!", foodDisc: 0.70 },
  { id: "ev_dark_night",    title: "☠ Ночь тихого переулка Хондэ",   desc: "Патрули отведены к Вратам: скидка -15% на Чёрном Рынке и -50% шанс облавы!", bmDisc: 0.85 },
  { id: "ev_merc_rush",     title: "🤝 Наплыв охотников на Биржу",   desc: "Новые рекруты ищут сильных лидеров: скидка -15% на найм компаньонов!", hireDisc: 0.85 },
  { id: "ev_calm_seoul",    title: "🌆 Спокойный день в Сеуле",      desc: "Атмосфера стабильна. Отличный день для разведки Врат и торгов на Аукционе." }
];

SL.core.seoulLife = {
  RIVAL_BIDDERS: [
    "Брокер гильдии «Охотники»",
    "Представитель «Юджин Констракшн»",
    "Агент «Белого Тигра»",
    "Теневой скупщик Хондэ",
    "Эмиссар «Обнажённого Меча»",
    "Коллекционер из Каннама"
  ],

  ensureFields: function(s) {
    if (!s) return;
    if (!s.seoulState || typeof s.seoulState !== "object") {
      s.seoulState = {
        auctionCycleDay: 0,
        auctionLots: [],
        auctionWins: 0,
        activeBidLotId: null,
        scoutsDone: 0,
        lastTipDay: 0,
        lastPaperReadDay: 0,
        dailyModId: "ev_calm_seoul",
        dailyModDay: 0,
        nextStoneTrend: 0, // -1 (падение), 0 (стабильно), +1 (рост)
        insiderKnowsTrendDay: 0
      };
    }
    var sl = s.seoulState;
    if (!Array.isArray(sl.auctionLots)) sl.auctionLots = [];
    if (typeof sl.auctionWins !== "number") sl.auctionWins = 0;
    if (typeof sl.scoutsDone !== "number") sl.scoutsDone = 0;
    if (typeof sl.lastPaperReadDay !== "number") sl.lastPaperReadDay = 0;
    if (typeof sl.lastTipDay !== "number") sl.lastTipDay = 0;
    if (sl.dailyModDay !== s.day) {
      this.rollDailySeoulMod(s);
    }
    if (sl.auctionLots.length === 0 || (s.day - sl.auctionCycleDay) >= 5) {
      this.refreshAuctionLots(s, true);
    }
  },

  rollDailySeoulMod: function(s) {
    var sl = s.seoulState;
    var list = SL.data.seoulDailyNewsEvents;
    var pick = list[(s.day * 3 + Math.floor(Math.random() * list.length)) % list.length];
    sl.dailyModId = pick.id;
    sl.dailyModDay = s.day;
    // Задаём скрытый тренд курса камней на ЗАВТРА (узнаётся через Информатора!)
    var r = Math.random();
    sl.nextStoneTrend = r < 0.36 ? 1 : (r < 0.68 ? -1 : 0);
  },

  getTodayMod: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulState) return SL.data.seoulDailyNewsEvents[6];
    return SL.data.seoulDailyNewsEvents.find(function(x) { return x.id === s.seoulState.dailyModId; }) || SL.data.seoulDailyNewsEvents[6];
  },

  // ==========================================
  // 2. ЗАКРЫТЫЙ АУКЦИОН КАННАМА (4 РЕДКИХ ЛОТА КАЖДЫЕ 5 ДНЕЙ + ЖИВЫЕ ТОРГИ!)
  // ==========================================
  refreshAuctionLots: function(s, silent) {
    if (!s) s = SL.core.state.run;
    if (!s || !s.seoulState) return;
    var sl = s.seoulState;
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var maxGearIdx = Math.min(5, rIdx + 1); // Лоты своего ранга или на 1 ранг выше!
    var ranksAllowed = SL.data.rankOrder.slice(Math.max(0, rIdx), maxGearIdx + 1);

    function pickFrom(arr) {
      var filt = arr.filter(function(x) { return ranksAllowed.indexOf(x.rank) !== -1; });
      if (!filt.length) filt = arr;
      return filt[Math.floor(Math.random() * filt.length)];
    }

    var lots = [];
    // Лот 1: Эксклюзивное оружие или броня Аукциона
    var pickWeap = Math.random() < 0.55;
    var gItem = pickWeap ? pickFrom(SL.data.auctionGear.weapons) : pickFrom(SL.data.auctionGear.armors);
    var start1 = Math.round((gItem.price * 0.65) / 1000) * 1000;
    lots.push({
      id: "lot_g_" + s.day + "_" + gItem.id,
      kind: pickWeap ? "weapon" : "armor",
      itemId: gItem.id,
      rank: gItem.rank,
      name: gItem.name,
      desc: (pickWeap ? "АТК +" + gItem.atk + " • Крит +" + gItem.crit + "% • " : "Защита +" + gItem.def + " • HP +" + gItem.hp + " • ") + gItem.desc,
      curBid: start1,
      buyout: Math.round((gItem.price * 1.18) / 1000) * 1000,
      npcMax: Math.round((gItem.price * (0.85 + Math.random() * 0.25)) / 1000) * 1000,
      rival: this.RIVAL_BIDDERS[Math.floor(Math.random() * this.RIVAL_BIDDERS.length)],
      roundsLeft: 3,
      playerLeads: false,
      sold: false
    });

    // Лот 2: Эксклюзивный Артефакт Аукциона
    var artItem = pickFrom(SL.data.auctionGear.artifacts);
    var start2 = Math.round((artItem.price * 0.65) / 1000) * 1000;
    var slotRu = artItem.slot === "ring" ? "💍 Кольцо" : (artItem.slot === "amulet" ? "📿 Амулет" : "🔮 Руна");
    lots.push({
      id: "lot_a_" + s.day + "_" + artItem.id,
      kind: "artifact",
      itemId: artItem.id,
      rank: artItem.rank,
      name: artItem.name + " [" + slotRu + "]",
      desc: artItem.desc,
      curBid: start2,
      buyout: Math.round((artItem.price * 1.20) / 1000) * 1000,
      npcMax: Math.round((artItem.price * (0.85 + Math.random() * 0.25)) / 1000) * 1000,
      rival: this.RIVAL_BIDDERS[Math.floor(Math.random() * this.RIVAL_BIDDERS.length)],
      roundsLeft: 3,
      playerLeads: false,
      sold: false
    });

    // Лот 3: Кристалл Ядра Системы (Конвертация Вон в крупное Золото Системы 🪙!)
    var goldPack = [180, 420, 950, 2100, 4800, 11000, 24000][rIdx] || 180;
    var baseWon3 = [75000, 180000, 440000, 1050000, 2600000, 6200000, 14000000][rIdx] || 75000;
    lots.push({
      id: "lot_gold_" + s.day,
      kind: "sys_gold",
      amount: goldPack,
      rank: s.rank || "E",
      name: "Осколки Ядра Босса (+" + goldPack.toLocaleString("ru-RU") + " 🪙)",
      desc: "Концентрированная эссенция разлома — Система мгновенно переплавит её в Золото Системы!",
      curBid: Math.round((baseWon3 * 0.65) / 1000) * 1000,
      buyout: Math.round((baseWon3 * 1.25) / 1000) * 1000,
      npcMax: Math.round((baseWon3 * (0.82 + Math.random() * 0.26)) / 1000) * 1000,
      rival: this.RIVAL_BIDDERS[Math.floor(Math.random() * this.RIVAL_BIDDERS.length)],
      roundsLeft: 3,
      playerLeads: false,
      sold: false
    });

    // Лот 4: Том Мастера (+2 Свободных очка статов) ИЛИ Секретный Сертификат на Богатые Врата + Камень Возврата
    var isTome = (s.day % 2 === 1);
    var baseWon4 = [95000, 220000, 520000, 1250000, 3000000, 7200000, 16000000][rIdx] || 95000;
    lots.push({
      id: "lot_sp_" + s.day,
      kind: isTome ? "stat_tome" : "vip_bundle",
      amount: isTome ? 2 : 1,
      rank: s.rank || "E",
      name: isTome ? "Древний Том Пробуждения (+2 Стата)" : "VIP-Пакет Рейдера (2 Камня Возврата + Эликсир)",
      desc: isTome ? "Редкий артефакт знаний: немедленно даёт +2 свободных очка характеристик!" : "Содержит 2 Камня Возврата и 1 Эликсир Жизни (полное исцеление в бою).",
      curBid: Math.round((baseWon4 * 0.65) / 1000) * 1000,
      buyout: Math.round((baseWon4 * 1.22) / 1000) * 1000,
      npcMax: Math.round((baseWon4 * (0.84 + Math.random() * 0.26)) / 1000) * 1000,
      rival: this.RIVAL_BIDDERS[Math.floor(Math.random() * this.RIVAL_BIDDERS.length)],
      roundsLeft: 3,
      playerLeads: false,
      sold: false
    });

    sl.auctionLots = lots;
    sl.auctionCycleDay = s.day;
    if (!silent) {
      SL.core.state.addLog("sys", "🔨 АУКЦИОН КАННАМА: Выставлены 4 новых эксклюзивных лота (обновление раз в 5 дней)!");
    }
  },

  deliverAuctionLot: function(s, lot, finalPrice) {
    s.won -= finalPrice;
    lot.sold = true;
    lot.wonByPlayer = true;
    s.seoulState.auctionWins += 1;

    if (lot.kind === "weapon") {
      s.weaponId = lot.itemId;
      SL.core.state.recalcDerived(false);
    } else if (lot.kind === "armor") {
      s.armorId = lot.itemId;
      SL.core.state.recalcDerived(false);
    } else if (lot.kind === "artifact") {
      var art = SL.data.auctionGear.artifacts.find(function(x) { return x.id === lot.itemId; });
      if (art) {
        if (art.slot === "ring") s.ringId = art.id;
        else if (art.slot === "amulet") s.amuletId = art.id;
        else s.runeId = art.id;
        SL.core.state.recalcDerived(false);
      }
    } else if (lot.kind === "sys_gold") {
      s.gold += (lot.amount || 180);
    } else if (lot.kind === "stat_tome") {
      s.statPoints += (lot.amount || 2);
    } else if (lot.kind === "vip_bundle") {
      s.inventory.p_teleport = (s.inventory.p_teleport || 0) + 2;
      s.inventory.p_elixir_s = (s.inventory.p_elixir_s || 0) + 1;
    }

    SL.core.state.addReputation(6);
    SL.core.state.addLog("sys", "🔨 ЛОТ ВЫИГРАН НА АУКЦИОНЕ: «" + lot.name + "» за " + finalPrice.toLocaleString("ru-RU") + " ₩ (+6 Реп.)!");
    SL.ui.toast("🔨 Лот твой: " + lot.name + "!", "gold");
    if (s.seoulState.auctionWins >= 3 && SL.core.endgame) {
      SL.core.endgame.awardTitle("t_auction_tycoon");
    }
    SL.core.state.saveRun();
  },

  placeBid: function(lotId, isBuyout) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var lot = s.seoulState.auctionLots.find(function(x) { return x.id === lotId; });
    if (!lot || lot.sold) return;

    if (isBuyout) {
      if (s.won < lot.buyout) { SL.ui.toast("Не хватает Вон на моментальный выкуп!", "danger"); return; }
      this.deliverAuctionLot(s, lot, lot.buyout);
      this.openAuctionModal();
      SL.ui.render();
      return;
    }

    var step = Math.max(5000, Math.round((lot.curBid * 0.12) / 1000) * 1000);
    var myBid = lot.playerLeads ? lot.curBid : (lot.curBid + step);
    if (s.won < myBid) {
      SL.ui.toast("Нужно " + myBid.toLocaleString("ru-RU") + " ₩ для ставки!", "danger");
      return;
    }

    lot.curBid = myBid;
    lot.roundsLeft -= 1;

    // Конкурент решает: перебить ставку или сдаться!
    if (lot.roundsLeft > 0 && myBid < lot.npcMax) {
      var rivalBump = Math.max(5000, Math.round((myBid * 0.10) / 1000) * 1000);
      var rivalBid = Math.min(lot.buyout - 5000, myBid + rivalBump);
      if (rivalBid > myBid) {
        lot.curBid = rivalBid;
        lot.playerLeads = false;
        SL.ui.toast(lot.rival + " перебил ставку: " + rivalBid.toLocaleString("ru-RU") + " ₩!", "warn");
        SL.core.state.saveRun();
        this.openAuctionModal();
        return;
      }
    }

    // Конкурент сдался или раунды вышли — МОЛОТОК УДАРИЛ, ЛОТ ТВОЙ!
    this.deliverAuctionLot(s, lot, myBid);
    this.openAuctionModal();
    SL.ui.render();
  },

  openAuctionModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var sl = s.seoulState;
    var nextRefresh = Math.max(1, 5 - (s.day - sl.auctionCycleDay));

    var cards = sl.auctionLots.map(function(l) {
      var nextStep = Math.max(5000, Math.round((l.curBid * 0.12) / 1000) * 1000);
      var nextBid = l.curBid + nextStep;
      return '<div class="card stack" style="' + (l.sold ? "opacity:0.55;border-color:var(--success);" : "border-color:var(--gold);") + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + l.rank + '">' + l.rank + '</span> <b>' + l.name + '</b></div>' +
        '<span class="pill ' + (l.sold ? "" : "pill-gold") + '">' + (l.sold ? "✔ ПРОДАНО" : "Торг • " + l.roundsLeft + " р.") + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + l.desc + '</div>' +
        (!l.sold
          ? '<div class="row-between" style="font-size:11px;"><span>Текущая ставка: <b class="txt-gold">' + l.curBid.toLocaleString("ru-RU") + ' ₩</b></span><span class="txt-dim">Конкурент: ' + l.rival + '</span></div>' +
            '<div class="grid-2">' +
              '<button class="btn btn-primary" style="padding:6px;font-size:11px;" ' + (s.won < nextBid ? "disabled" : "") + ' onclick="SL.core.seoulLife.placeBid(\'' + l.id + '\',false)">🔨 Ставка ' + Math.round(nextBid / 1000) + 'к ₩</button>' +
              '<button class="btn btn-gold" style="padding:6px;font-size:11px;" ' + (s.won < l.buyout ? "disabled" : "") + ' onclick="SL.core.seoulLife.placeBid(\'' + l.id + '\',true)">⚡ Выкуп ' + Math.round(l.buyout / 1000) + 'к ₩</button>' +
            '</div>'
          : '<div class="txt-success" style="font-size:11px;">✔ Лот выигран тобой!</div>') +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🔨 ЗАКРЫТЫЙ АУКЦИОН КАННАМА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:11.5px;"><span>Твои наличные: <b class="txt-success">₩ ' + s.won.toLocaleString("ru-RU") + '</b></span><span class="pill">Новые лоты через ' + nextRefresh + ' дн.</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">Торгуйся с брокерами гильдий за эксклюзивные реликвии, Золото Системы и Тома! Выиграно лотов: <b>' + sl.auctionWins + '</b> (3 лота → Титул).</div>' +
        '<div class="stack">' + cards + '</div>' +
      '</div>'
    );
  },

  // ==========================================
  // 3. СЕТЬ ИНФОРМАТОРОВ (РАЗВЕДКА ВРАТ + БИРЖЕВОЙ ИНСАЙД + НАВОДКА)
  // ==========================================
  getGateScoutCost: function(rank) {
    var map = { E: 15000, D: 35000, C: 75000, B: 160000, A: 350000, S: 780000, SS: 1600000 };
    return map[rank] || 20000;
  },

  scoutGateIntel: function(gateId, fromModal) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.activeGates.find(function(x) { return x.id === gateId; });
    if (!g || g.isCrisis) return;
    if (g.scoutedIntel) { SL.ui.toast("Разведданные по этим Вратам уже куплены!", "warn"); return; }

    var cost = this.getGateScoutCost(g.rank);
    if (s.won < cost) { SL.ui.toast("Разведка этих Врат стоит " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }

    s.won -= cost;
    var biome = SL.core.dungeons.pickRandomBiome(g.rank);
    var diff = SL.core.dungeonDiff.rollRandomDifficulty(g.rank);

    g.scoutedIntel = true;
    g.scoutedBiomeId = biome.id;
    g.scoutedBiomeName = biome.name;
    g.scoutedBiomeIcon = biome.icon;
    g.scoutedDiffId = diff.id;
    g.scoutedDiffLabel = diff.label;
    g.scoutedDiffBadge = diff.badgeCls;
    g.scoutedRewardMult = diff.rewardMult;

    s.seoulState.scoutsDone += 1;
    var redNote = g.isRed ? " 🚨 ВНИМАНИЕ: ОБНАРУЖЕНА АНОМАЛИЯ КРАСНЫХ ВРАТ!" : " Портал стабильный (синий).";
    SL.core.state.addLog("sys", "🕵️ РАЗВЕДКА ВРАТ [" + g.rank + " • " + g.district + "]: Биом " + biome.icon + " «" + biome.name + "», сложность " + diff.label + " (×" + diff.rewardMult.toFixed(2) + ")." + redNote);
    SL.ui.toast("Разведка готова: " + biome.icon + " " + diff.label + (g.isRed ? " 🚨КРАСНЫЕ!" : ""), g.isRed ? "danger" : "gold");

    if (s.seoulState.scoutsDone >= 5 && SL.core.endgame) {
      SL.core.endgame.awardTitle("t_seoul_insider");
    }
    SL.core.state.saveRun();
    if (fromModal) this.openInformantsModal();
    SL.ui.render();
  },

  buyMarketInsider: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var sl = s.seoulState;
    if (sl.insiderKnowsTrendDay === s.day) { SL.ui.toast("Прогноз на завтра уже куплен!", "warn"); return; }
    var cost = 20000;
    if (s.won < cost) { SL.ui.toast("Инсайд биржи стоит 20 000 ₩!", "danger"); return; }
    s.won -= cost;
    sl.insiderKnowsTrendDay = s.day;
    var tr = sl.nextStoneTrend;
    var msg = tr > 0
      ? "📈 ИНСАЙД БИРЖИ: Завтра курс магических камней РЕЗКО ВЫРАСТЕТ (+4 500..+8 000 ₩)! Придержи камни до завтра!"
      : (tr < 0
        ? "📉 ИНСАЙД БИРЖИ: Завтра ожидается ОБВАЛ курса камней (-4 000..-7 500 ₩)! Продавай камни СЕГОДНЯ!"
        : "⚖ ИНСАЙД БИРЖИ: Завтра курс камней останется примерно на текущем уровне.");
    SL.core.state.addLog("sys", msg);
    SL.ui.toast(tr > 0 ? "Инсайд: завтра РОСТ камней 📈" : (tr < 0 ? "Инсайд: завтра ОБВАЛ 📉" : "Инсайд: завтра стабильно ⚖"), "gold");
    SL.core.state.saveRun();
    this.openInformantsModal();
    SL.ui.render();
  },

  buyRichGateTip: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var sl = s.seoulState;
    if ((s.day - sl.lastTipDay) < 3) {
      SL.ui.toast("Новая наводка на богатый разлом будет готова через " + (3 - (s.day - sl.lastTipDay)) + " дн.!", "warn");
      return;
    }
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var cost = [30000, 65000, 150000, 340000, 750000, 1800000, 4000000][rIdx] || 30000;
    if (s.won < cost) { SL.ui.toast("Нужно " + cost.toLocaleString("ru-RU") + " ₩ на выкуп координат!", "danger"); return; }
    s.won -= cost;
    sl.lastTipDay = s.day;
    if (SL.core.dialogue) SL.core.dialogue.spawnRichGate("Сеть Информаторов");
    SL.ui.toast("Куплена наводка на богатые Врата (+45% лута)!", "gold");
    SL.core.state.saveRun();
    this.openInformantsModal();
    SL.ui.render();
  },

  openInformantsModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var sl = s.seoulState;
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var tipCost = [30000, 65000, 150000, 340000, 750000, 1800000, 4000000][rIdx] || 30000;
    var tipCd = Math.max(0, 3 - (s.day - sl.lastTipDay));
    var knowsTrend = sl.insiderKnowsTrendDay === s.day;
    var trendTxt = sl.nextStoneTrend > 0 ? "📈 ЗАВТРА РОСТ КУРСА (+4.5к..+8к ₩) — ПРИДЕРЖИ КАМНИ!" : (sl.nextStoneTrend < 0 ? "📉 ЗАВТРА ОБВАЛ (-4к..-7.5к ₩) — ПРОДАВАЙ СЕГОДНЯ!" : "⚖ ЗАВТРА РЫНОК СТАБИЛЕН.");
    var self = this;

    var gateRows = (s.activeGates || []).filter(function(g) { return !g.isCrisis; }).map(function(g) {
      var scCost = self.getGateScoutCost(g.rank);
      if (g.scoutedIntel) {
        return '<div class="card" style="font-size:11px;border-color:' + (g.isRed ? "var(--danger)" : "var(--accent)") + ';">' +
          '<div class="row-between"><b>[' + g.rank + '] ' + g.district + '</b><span class="pill ' + (g.scoutedDiffBadge || "") + '">' + g.scoutedDiffLabel + '</span></div>' +
          '<div class="txt-accent">' + g.scoutedBiomeIcon + ' ' + g.scoutedBiomeName + ' • Награда ×' + (g.scoutedRewardMult || 1).toFixed(2) + (g.isRed ? ' • <b class="txt-danger">🚨 КРАСНЫЕ ВРАТА!</b>' : ' • Синий портал') + '</div></div>';
      }
      return '<div class="card row-between" style="font-size:11px;">' +
        '<div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>' + g.district + '</b><div class="txt-dim">Биом / Сложность / Красный? → ???</div></div>' +
        '<button class="btn btn-primary" style="width:auto;padding:5px 8px;font-size:10.5px;" ' + (s.won < scCost ? "disabled" : "") + ' onclick="SL.core.seoulLife.scoutGateIntel(\'' + g.id + '\',true)">🕵️ ' + Math.round(scCost / 1000) + 'к ₩</button></div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ 🕵️ СЕТЬ ИНФОРМАТОРОВ СЕУЛА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="txt-dim" style="font-size:11px;">Заплати разведчикам, чтобы заранее узнать Биом, Скрытую сложность и ловушку Красных Врат до входа! (Разведок: <b>' + sl.scoutsDone + '/5</b> → Титул)</div>' +
        '<div class="sys-title"><span>Разведка активных Врат</span></div>' +
        '<div class="stack">' + (gateRows || '<div class="card txt-dim">Нет активных Врат.</div>') + '</div>' +
        '<div class="sys-title"><span>Биржевой инсайд и Наводки</span></div>' +
        '<div class="card stack" style="font-size:11.5px;">' +
          (knowsTrend
            ? '<div class="txt-gold"><b>' + trendTxt + '</b></div>'
            : '<button class="btn btn-gold" ' + (s.won < 20000 ? "disabled" : "") + ' onclick="SL.core.seoulLife.buyMarketInsider()">📊 Купить прогноз курса камней на завтра (-20к ₩)</button>') +
          '<button class="btn btn-violet" ' + (tipCd > 0 || s.won < tipCost ? "disabled" : "") + ' onclick="SL.core.seoulLife.buyRichGateTip()">' + (tipCd > 0 ? "⏳ Наводка на Золотой Разлом (через " + tipCd + " дн.)" : "🗺 Купить координаты Богатых Врат (-" + Math.round(tipCost / 1000) + "к ₩ • +45% лута)") + '</button>' +
        '</div>' +
      '</div>'
    );
  },

  // ==========================================
  // 4. ЖИВАЯ ГАЗЕТА «ВЕСТНИК ОХОТНИКОВ СЕУЛА»
  // ==========================================
  openNewspaperModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var sl = s.seoulState;
    var mod = this.getTodayMod();
    var firstReadToday = (sl.lastPaperReadDay !== s.day);
    if (firstReadToday) {
      sl.lastPaperReadDay = s.day;
      SL.core.state.addReputation(1);
      SL.core.state.saveRun();
    }

    var headlineNews = (s.news || []).slice(0, 6).map(function(n) {
      return '<div class="card" style="font-size:11.5px;padding:7px 9px;"><span class="pill">ДЕНЬ ' + n.day + (n.tag ? ' • ' + n.tag : '') + '</span><div style="margin-top:3px;">' + n.headline + '</div></div>';
    }).join("");

    var feedRows = (s.rankingFeed || []).slice(0, 3).map(function(f) {
      return '<div class="txt-dim" style="font-size:11px;">• [Д' + f.day + '] ' + f.text + '</div>';
    }).join("");

    var nextT = SL.core.arena ? SL.core.arena.getNextTourneyDay(s.day) : 100;
    var arch = SL.core.karmaRep ? SL.core.karmaRep.getArchetype() : { title: "Охотник" };

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 📰 ВЕСТНИК ОХОТНИКОВ СЕУЛА • ВЫПУСК #' + s.day + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card stack" style="border-color:var(--gold);background:rgba(251,191,36,0.09);">' +
          '<div class="row-between"><b class="txt-gold">Событие дня в Сеуле</b><span class="pill pill-gold">АКТИВНО СЕГОДНЯ</span></div>' +
          '<div style="font-size:13.5px;font-weight:900;">' + mod.title + '</div>' +
          '<div style="font-size:11.5px;">' + mod.desc + '</div>' +
        '</div>' +
        '<div class="card stack" style="font-size:11px;">' +
          '<div class="row-between"><span>💎 Курс камней на бирже:</span><b class="txt-gold">' + s.stonePrice.toLocaleString("ru-RU") + ' ₩/шт</b></div>' +
          '<div class="row-between"><span>🏆 Гранд-Турнир 30 Гильдий:</span><b class="txt-accent">' + (s.arenaState && s.arenaState.activeTourney ? "ИДЁТ СЕЙЧАС!" : "День " + nextT + " (через " + Math.max(0, nextT - s.day) + " дн.)") + '</b></div>' +
          '<div class="row-between"><span>👤 О тебе пишут в прессе:</span><b>' + s.name + ' [' + s.rank + '] — ' + arch.title + '</b></div>' +
        '</div>' +
        '<div class="sys-title"><span>Главные заголовки</span></div>' +
        '<div class="stack">' + (headlineNews || '<div class="card txt-dim">В Сеуле сегодня тихо.</div>') + '</div>' +
        (feedRows ? '<div class="card stack" style="gap:3px;"><b style="font-size:11px;">📡 Сводка рейтингов:</b>' + feedRows + '</div>' : '') +
        (firstReadToday ? '<div class="txt-success" style="font-size:11px;text-align:center;">✔ Утренний выпуск изучен (+1 Репутация за осведомлённость!)</div>' : '') +
      '</div>'
    );
  }
};

// ==========================================
// 5. ИНТЕГРАЦИЯ АУКЦИОНА, ИНФОРМАТОРОВ И ГАЗЕТЫ В ДВИЖОК (v0.6.9)
// ==========================================
(function() {
  // 1. Добавляем эксклюзивную экипировку Аукциона в getAllWeapons / Armors / Artifacts
  var origAllW = SL.core.state.getAllWeapons;
  SL.core.state.getAllWeapons = function() {
    return origAllW.call(this).concat(SL.data.auctionGear.weapons || []);
  };
  var origAllA = SL.core.state.getAllArmors;
  SL.core.state.getAllArmors = function() {
    return origAllA.call(this).concat(SL.data.auctionGear.armors || []);
  };
  var origAllArt = SL.core.state.getAllArtifacts;
  SL.core.state.getAllArtifacts = function() {
    return origAllArt.call(this).concat(SL.data.auctionGear.artifacts || []);
  };

  // 2. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.seoulLife.ensureFields(s);
    s.version = "0.6.9";
    return s;
  };

  // 3. Ежедневный тик: применяем предсказанный биржевой тренд, обновляем газету и лоты аукциона!
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var s = SL.core.state.run;
    var plannedTrend = (s && s.seoulState) ? (s.seoulState.nextStoneTrend || 0) : 0;
    origNewDay.call(this);
    if (!s || SL.core.state.screen === "defeat") return;
    SL.core.seoulLife.ensureFields(s);

    // Честно исполняем инсайдерский тренд курса камней!
    if (plannedTrend > 0) {
      s.stonePrice = Math.min(44000, s.stonePrice + 4500 + Math.floor(Math.random() * 3500));
    } else if (plannedTrend < 0) {
      s.stonePrice = Math.max(11500, s.stonePrice - (4000 + Math.floor(Math.random() * 3500)));
    }
    var mod = SL.core.seoulLife.getTodayMod();
    if (mod.stoneBoost) {
      s.stonePrice = Math.min(46000, Math.round(s.stonePrice * mod.stoneBoost));
    }
    if ((s.day - s.seoulState.auctionCycleDay) >= 5) {
      SL.core.seoulLife.refreshAuctionLots(s, false);
    }
  };

  // 4. Применение ежедневных городских модификаторов Сеула (Еда -30%, Работы +20%, Найм -15%)
  var origBuyFood = SL.ui.buyFood;
  SL.ui.buyFood = function(id) {
    var f = SL.data.food.find(function(x) { return x.id === id; });
    var mod = SL.core.seoulLife.getTodayMod();
    if (f && mod.foodDisc) {
      var origP = f.price;
      f.price = Math.max(1000, Math.round((origP * mod.foodDisc) / 500) * 500);
      try { origBuyFood.call(this, id); } finally { f.price = origP; }
      return;
    }
    return origBuyFood.call(this, id);
  };

  var origDoJob = SL.core.world.doJob;
  SL.core.world.doJob = function(jobId, isDark) {
    var s = SL.core.state.run;
    var wonBefore = s ? s.won : 0;
    origDoJob.call(this, jobId, isDark);
    var mod = SL.core.seoulLife.getTodayMod();
    if (!isDark && mod.jobMult && s && s.won > wonBefore) {
      var bonus = Math.round((s.won - wonBefore) * (mod.jobMult - 1));
      if (bonus > 0) {
        s.won += bonus;
        SL.core.state.addLog("good", "📰 Премия дня Ассоциации (+20%): дополнительно +" + bonus.toLocaleString("ru-RU") + " ₩!");
        SL.core.state.saveRun();
      }
    }
  };

  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var mod = SL.core.seoulLife.getTodayMod();
    var rawH = (SL.data.hunters || []).find(function(x) { return x.id === hunterId; });
    if (mod.hireDisc && rawH && rawH.hireFee) {
      var origF = rawH.hireFee;
      rawH.hireFee = Math.max(4000, Math.round((origF * mod.hireDisc) / 1000) * 1000);
      try { origHire.call(this, hunterId); } finally { rawH.hireFee = origF; }
      return;
    }
    return origHire.call(this, hunterId);
  };

  // 5. 100% ЧЕСТНАЯ СИНХРОНИЗАЦИЯ РАЗВЕДАННЫХ ВРАТ ПРИ ВХОДЕ (launchGate)!
  var origLaunch = SL.core.raid.launchGate;
  SL.core.raid.launchGate = function() {
    var s = SL.core.state.run;
    var lbId = this.lobby ? this.lobby.gateId : null;
    var gRef = (s && lbId) ? s.activeGates.find(function(x) { return x.id === lbId; }) : null;
    if (gRef && gRef.scoutedIntel && gRef.scoutedBiomeId && gRef.scoutedDiffId) {
      var origPickB = SL.core.dungeons.pickRandomBiome;
      var origRollD = SL.core.dungeonDiff.rollRandomDifficulty;
      SL.core.dungeons.pickRandomBiome = function() { return SL.core.dungeons.getBiomeById(gRef.scoutedBiomeId); };
      SL.core.dungeonDiff.rollRandomDifficulty = function() { return SL.core.dungeonDiff.getById(gRef.scoutedDiffId); };
      try {
        origLaunch.call(this);
      } finally {
        SL.core.dungeons.pickRandomBiome = origPickB;
        SL.core.dungeonDiff.rollRandomDifficulty = origRollD;
      }
      return;
    }
    return origLaunch.call(this);
  };

  // 6. Показываем разведанные Биом/Сложность/Красные Врата и кнопку 🕵️ Разведать прямо на вкладке 🌀 Врата!
  var origTabGates = SL.ui.tabGates;
  SL.ui.tabGates = function() {
    var html = origTabGates.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.seoulLife.ensureFields(s);

    // Кнопка Сети Информаторов прямо рядом с Бестиарием
    var infoBtn = '<button class="btn btn-primary" onclick="SL.core.seoulLife.openInformantsModal()">🕵️ Сеть Информаторов (Разведка биома, сложности и Красных Врат) ▸</button>';
    html = html.replace('<div class="stack">', infoBtn + '<div class="stack">');

    // Для уже разведанных Врат подставляем их точный Биом, Сложность и статус Красных Врат прямо на карточке!
    (s.activeGates || []).forEach(function(g) {
      if (!g.scoutedIntel) return;
      var marker = "openLobby('" + g.id + "')";
      var pos = html.indexOf(marker);
      if (pos !== -1) {
        var cardStart = html.lastIndexOf('<div class="card stack', pos);
        if (cardStart !== -1) {
          var sub = html.slice(cardStart, pos);
          var intelTxt = g.scoutedBiomeIcon + ' <b>' + g.scoutedBiomeName + '</b> • <span class="pill ' + (g.scoutedDiffBadge || "") + '">' + g.scoutedDiffLabel + '</span>' + (g.isRed ? ' • <b class="txt-danger">🚨 КРАСНЫЕ!</b>' : '');
          sub = sub.replace('Биом / Залы / Монстры: <b>??? (Неизвестно)</b>', intelTxt);
          html = html.slice(0, cardStart) + sub + html.slice(pos);
        }
      }
    });
    return html;
  };

  // 7. Панель «Живой Сеул» (📰 Газета + 🔨 Аукцион + 🕵️ Информаторы) в 🏙 Сеул!
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.seoulLife.ensureFields(s);
    var mod = SL.core.seoulLife.getTodayMod();
    var unread = s.seoulState.lastPaperReadDay !== s.day;
    var unsoldLots = (s.seoulState.auctionLots || []).filter(function(l) { return !l.sold; }).length;

    var seoulCard = '<div class="sys-panel pad stack" style="border-color:rgba(251,191,36,0.45);">' +
      '<div class="sys-title"><span class="txt-gold">[ 🌆 ЖИВОЙ СЕУЛ • ' + mod.title.toUpperCase() + ' ]</span></div>' +
      '<div class="txt-dim" style="font-size:11px;">' + mod.desc + '</div>' +
      '<div class="grid-2">' +
        '<button class="btn btn-gold" style="padding:7px;font-size:11px;" onclick="SL.core.seoulLife.openAuctionModal()">🔨 Аукцион (' + unsoldLots + ' лот.)</button>' +
        '<button class="btn btn-primary" style="padding:7px;font-size:11px;" onclick="SL.core.seoulLife.openInformantsModal()">🕵️ Информаторы</button>' +
      '</div>' +
      '<button class="btn ' + (unread ? "btn-violet" : "btn-ghost") + '" style="padding:6px;font-size:11px;" onclick="SL.core.seoulLife.openNewspaperModal()">📰 Вестник Охотников Сеула • Выпуск #' + s.day + (unread ? ' (НОВОЕ!)' : '') + '</button>' +
    '</div>';

    var anchor = '<div class="sys-panel pad stack"><div class="sys-title"><span>[ РАЙОНЫ СЕУЛА ]</span></div>';
    if (html.indexOf(anchor) !== -1) {
      html = html.replace(anchor, seoulCard + anchor);
    }
    return html;
  };

  // 8. Подзаголовок Главного Меню v0.6.9
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.8 (Этап 19/21) • Личные Арки Напарников, Рост Рангов и Примирения",
      "v0.6.9 (Этап 20/21) • Живой Сеул: Аукцион Каннама, Информаторы и Газета"
    );
  };
})();
