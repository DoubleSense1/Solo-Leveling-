window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v0.7.9):
// 1. 9 КАНОНИЧЕСКИХ МОНАРХОВ (ТРОН МОНАРХОВ — СОЛО ИЛИ ОТРЯД,
//    УНИКАЛЬНЫЕ ФАЗЫ И СВИТА, 9 РЕЛИКВИЙ/ОРУЖИЯ/БРОНИ, ТИТУЛЫ)
// 2. PVP PLUS: ПРОГНОЗ УРОНА НА 3 PVP-КНОПКАХ И ФИНИШЕРЕ,
//    СВЯЗЬ PVP-ПРИЁМОВ С КОМБО-ЦЕПОЧКАМИ И СТАТУСАМИ,
//    10 ИМЕННЫХ ДУЭЛЬНЫХ СТИЛЕЙ S / S+ ОХОТНИКОВ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.9";
}

// ==========================================
// 1. ТИТУЛЫ И 9 ЛЕГЕНДАРНЫХ НАГРАД МОНАРХОВ
// ==========================================
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_monarch_challenger = {
    id: "t_monarch_challenger",
    name: "Гроза Монархов",
    mods: { atkPct: 16, magicPct: 16, hpPct: 14, crit: 10 },
    desc: "Повержено ≥ 4 из 9 Канонических Монархов (+16% атак/магии, +14% HP, +10% крита)."
  };
  SL.data.titles.t_monarch_slayer = {
    id: "t_monarch_slayer",
    name: "Убийца Монархов",
    mods: { atkPct: 28, magicPct: 28, hpPct: 25, mpPct: 25, crit: 18, goldPct: 30 },
    desc: "Повержены ВСЕ 9 Канонических Монархов, включая Антареса (+28% атак/магии, +25% HP/MP, +18% крита, +30% 🪙)!"
  };
})();

window.SL.data.monarchGear = {
  weapons: [
    {
      id: "mw_rakan_fangs", rank: "SS", kind: "Кинжалы Монарха",
      name: "Клыки Первородного Зверя [Ракан]", atk: 920, crit: 32, bonusStr: 14, bonusAgi: 10, lifesteal: 0.12, price: 0,
      desc: "Трофей Монарха Клыков Ракана: +14 Силы, +10 Ловкости, +12% вампиризма."
    },
    {
      id: "mw_antares_breath", rank: "SS", kind: "Клинок Разрушения",
      name: "Клинок Дыхания Антареса", atk: 1350, crit: 38, bonusStr: 20, bonusAgi: 20, bonusInt: 20, bonusPer: 20, lifesteal: 0.15, price: 0,
      desc: "Высшее оружие мира — трофей Короля Драконов Антареса (+20 ко всем боевым статам, +15% вампиризма)!"
    }
  ],
  armors: [
    {
      id: "ma_legia_plate", rank: "SS", kind: "Доспех Гиганта",
      name: "Панцирь Короля Гигантов [Легия]", def: 560, hp: 3400, mp: 180, dodge: 10, price: 0,
      desc: "Трофей Монарха Начала Легии: колоссальная броня, +3 400 HP, +180 MP и -15% входящего урона!"
    }
  ],
  artifacts: [
    {
      id: "mart_baran_ring", rank: "SS", slot: "ring", name: "Перстень Белого Пламени [Баран]", price: 0,
      mods: { magicPct: 20, atkPct: 18, crit: 12 },
      desc: "Трофей Барана: +20% магии, +18% атак, +12% крита + атаки накладывают ⚡ Шок (30%)!"
    },
    {
      id: "mart_queresha_amulet", rank: "SS", slot: "amulet", name: "Амулет Королевы Роя [Кереша]", price: 0,
      mods: { hpPct: 22, lifesteal: 0.15, injRes: 100 },
      desc: "Трофей Кереши: +22% HP, +15% вампиризма, 100% защита от травм, +25% урона по Ордам!"
    },
    {
      id: "mart_sillad_rune", rank: "SS", slot: "rune", name: "Руна Вечной Мерзлоты [Силлад]", price: 0,
      mods: { magicPct: 26, mpPct: 30, def: 32 },
      desc: "Трофей Силлада: +26% магии, +30% MP, +32 защ. + 25% шанс Заморозить врага ударом!"
    },
    {
      id: "mart_tarnak_ring", rank: "SS", slot: "ring", name: "Печать Железного Тела [Тарнак]", price: 0,
      mods: { def: 50, hpPct: 25, atkPct: 22, dodge: 15 },
      desc: "Трофей Тарнака: +50 защиты, +25% HP, +22% физ. урона, +15% уворота!"
    },
    {
      id: "mart_yogumunt_rune", rank: "SS", slot: "rune", name: "Сердце Разлома [Йогмунт]", price: 0,
      mods: { magicPct: 32, atkPct: 32, mpPct: 35 },
      desc: "Трофей Йогмунта: +32% магии и физ. урона, +35% MP + 30% сброс КД навыка каждый ход!"
    },
    {
      id: "mart_ashborn_amulet", rank: "SS", slot: "amulet", name: "Корона Эха Теней [Ашборн]", price: 0,
      mods: { atkPct: 30, magicPct: 30, hpPct: 25, mpPct: 25, lifesteal: 0.15 },
      desc: "Трофей Ашборна: +30% атак/магии, +25% HP/MP, +15% вампиризма + 1 раз за бой воскрешает с 40% HP!"
    }
  ]
};

// ==========================================
// 2. 9 КАНОНИЧЕСКИХ МОНАРХОВ SOLO LEVELING
// ==========================================
window.SL.data.canonicalMonarchs = [
  {
    id: "mon_baran", order: 1, ico: "🔥", name: "Баран", title: "Монарх Белого Пламени",
    rank: "A", recLevel: 10, reqDefeated: 0,
    hp: 9800, atk: 245, def: 105, crit: 20, poise: 240,
    gold: 1500, rep: 250, won: 1400000,
    rewardKind: "artifact", rewardId: "mart_baran_ring", rewardName: "💍 Перстень Белого Пламени",
    arenaDesc: "Вершина Замка Демонов. Белые молнии бьют каждые 3 хода, на 50% HP призывает щит Кайселина.",
    telegraph: "Баран поднимает Адский Меч — залп Белого Пламени и Молний!",
    specialMult: 2.05,
    minions: [{ id: "m_kaisel", ico: "🐉", name: "Кайселин [Виверна]", role: "tank", hpPct: 0.24, atkPct: 0.42 }]
  },
  {
    id: "mon_queresha", order: 2, ico: "🪲", name: "Кереша", title: "Монарх Чумы",
    rank: "A", recLevel: 12, reqDefeated: 0,
    hp: 13800, atk: 310, def: 130, crit: 22, poise: 260,
    gold: 2200, rep: 350, won: 2100000,
    rewardKind: "artifact", rewardId: "mart_queresha_amulet", rewardName: "📿 Амулет Королевы Роя",
    arenaDesc: "Токсичное гнездо насекомых. Двое жнецов-целителей в Свите, ядовитая регенерация (срезай Токсином!).",
    telegraph: "Кереша выпускает тучу разъедающей чумы по всему залу!",
    specialMult: 2.05,
    minions: [
      { id: "m_plague_healer", ico: "🐛", name: "Жрица Роя", role: "healer", hpPct: 0.22, atkPct: 0.35 },
      { id: "m_plague_guard",  ico: "🦂", name: "Хитиновый Палач", role: "tank", hpPct: 0.24, atkPct: 0.45 }
    ]
  },
  {
    id: "mon_sillad", order: 3, ico: "❄️", name: "Силлад", title: "Монарх Мороза",
    rank: "S", recLevel: 14, reqDefeated: 1,
    hp: 21500, atk: 440, def: 195, crit: 24, poise: 300,
    gold: 3000, rep: 450, won: 3200000,
    rewardKind: "artifact", rewardId: "mart_sillad_rune", rewardName: "🔮 Руна Вечной Мерзлоты",
    arenaDesc: "Ледяной трон разлома. Ставит Ледяные Коконы на 65% и 30% HP и сковывает ману холодом.",
    telegraph: "Силлад сгущает Копьё Абсолютного Нуля!",
    specialMult: 2.15,
    minions: [{ id: "m_ice_elf", ico: "🧊", name: "Ледяной Лорд Эльфов", role: "healer", hpPct: 0.22, atkPct: 0.42 }]
  },
  {
    id: "mon_rakan", order: 4, ico: "🐺", name: "Ракан", title: "Монарх Клыков",
    rank: "S", recLevel: 15, reqDefeated: 1,
    hp: 28500, atk: 560, def: 210, crit: 28, poise: 320,
    gold: 4000, rep: 600, won: 4500000,
    rewardKind: "weapon", rewardId: "mw_rakan_fangs", rewardName: "⚔️ Клыки Первородного Зверя",
    arenaDesc: "Кровавые охотничьи угодья. Двойные звериные выпады и вампиризм; на 55% HP — Звериная форма (+30% АТК)!",
    telegraph: "Ракан принимает Истинную Форму Волка — рвущий натиск!",
    specialMult: 2.20,
    minions: []
  },
  {
    id: "mon_legia", order: 5, ico: "🗿", name: "Легия", title: "Монарх Начала",
    rank: "S", recLevel: 16, reqDefeated: 2,
    hp: 44000, atk: 650, def: 380, crit: 18, poise: 440,
    gold: 5200, rep: 750, won: 6200000,
    rewardKind: "armor", rewardId: "ma_legia_plate", rewardName: "🛡 Панцирь Короля Гигантов",
    arenaDesc: "Колоссальный Король Гигантов. Огромная броня — бей Пробоем брони, Силовыми и Разрывом Стойки!",
    telegraph: "Легия рвёт цепи маны и обрушивает кулак Гиганта!",
    specialMult: 2.25,
    minions: [{ id: "m_giant_guard", ico: "🗿", name: "Страж-Гигант", role: "tank", hpPct: 0.24, atkPct: 0.44 }]
  },
  {
    id: "mon_tarnak", order: 6, ico: "⚙️", name: "Тарнак", title: "Монарх Железного Тела",
    rank: "S", recLevel: 17, reqDefeated: 3,
    hp: 52000, atk: 790, def: 440, crit: 22, poise: 460,
    gold: 6500, rep: 900, won: 8200000,
    rewardKind: "artifact", rewardId: "mart_tarnak_ring", rewardName: "💍 Печать Железного Тела",
    arenaDesc: "Несокрушимый панцирь. Чередует Каменную Кожу и Контрстойку — ломай магией и жди окна!",
    telegraph: "Тарнак концентрирует стальную ударную волну!",
    specialMult: 2.25,
    minions: []
  },
  {
    id: "mon_yogumunt", order: 7, ico: "🌀", name: "Йогмунт", title: "Монарх Преображения",
    rank: "SS", recLevel: 18, reqDefeated: 4,
    hp: 64000, atk: 960, def: 410, crit: 26, poise: 420,
    gold: 8200, rep: 1100, won: 11000000,
    rewardKind: "artifact", rewardId: "mart_yogumunt_rune", rewardName: "🔮 Сердце Разлома",
    arenaDesc: "Хозяин Врат. Сжигает 12% MP при ударах, окружён двумя Пространственными Фантомами!",
    telegraph: "Йогмунт разрывает пространство прямо под ногами отряда!",
    specialMult: 2.30,
    minions: [
      { id: "m_yog_1", ico: "🌀", name: "Фантом Портала", role: "healer", hpPct: 0.20, atkPct: 0.42 },
      { id: "m_yog_2", ico: "👁", name: "Исказитель",      role: "tank",   hpPct: 0.22, atkPct: 0.45 }
    ]
  },
  {
    id: "mon_ashborn", order: 8, ico: "🌑", name: "Ашборн [Эхо]", title: "Монарх Теней",
    rank: "SS", recLevel: 19, reqDefeated: 5,
    hp: 86000, atk: 1220, def: 520, crit: 30, poise: 520,
    gold: 11000, rep: 1500, won: 16000000,
    rewardKind: "artifact", rewardId: "mart_ashborn_amulet", rewardName: "📿 Корона Эха Теней",
    arenaDesc: "Величайший из Посланников. В Свите — Игрис и Беру; на 50% HP кричит «ВОССТАНЬ!» и поднимает маршалов!",
    telegraph: "Ашборн обрушивает Чёрный Меч Повелителя Теней!",
    specialMult: 2.35,
    minions: [
      { id: "m_igris", ico: "⚔️", name: "Маршал Игрис", role: "tank",   hpPct: 0.24, atkPct: 0.50 },
      { id: "m_beru",  ico: "🐜", name: "Маршал Беру",  role: "healer", hpPct: 0.24, atkPct: 0.52 }
    ]
  },
  {
    id: "mon_antares", order: 9, ico: "🐉", name: "Антарес", title: "Монарх Разрушения (Король Драконов)",
    rank: "SS", recLevel: 20, reqDefeated: 6, isFinalMonarch: true,
    hp: 135000, atk: 1620, def: 680, crit: 34, poise: 680,
    gold: 20000, rep: 3000, won: 30000000,
    rewardKind: "weapon", rewardId: "mw_antares_breath", rewardName: "⚔️ Клинок Дыхания Антареса",
    arenaDesc: "АБСОЛЮТНЫЙ ВЛАДЫКА. 3 фазы (70% Панцирь, 40% Духовное Воплощение + Дыхание Разрушения ×2.45, 15% Последнее Пламя)!",
    telegraph: "🔥 ДЫХАНИЕ РАЗРУШЕНИЯ АНТАРЕСА! (Жми Идеальное Парирование или Щит!)",
    specialMult: 2.45,
    minions: [{ id: "m_kamish_echo", ico: "🐲", name: "Древний Дракон Свиты", role: "tank", hpPct: 0.22, atkPct: 0.48 }]
  }
];

// ==========================================
// 3. 10 ИМЕННЫХ ДУЭЛЬНЫХ СТИЛЕЙ S / S+ ТИТАНОВ PVP
// ==========================================
window.SL.data.namedPvpStyles = [
  { match: "Ча Хэ Ин",       ico: "💃", name: "Танец Светового Меча",  tip: "+20% крита, быстрый цикл Натиска и Техники" },
  { match: "Томас Андре",    ico: "🦍", name: "Захват Голиафа",        tip: "+25% брони, часто ставит Железную Оборону (бей Финтом!)" },
  { match: "Лю Чжи Ган",     ico: "⚔️", name: "Парные Клинки Императора", tip: "Пробивает 30% щита в Натиске (держи Парирование!)" },
  { match: "Го Ган Хи",      ico: "✨", name: "Свет Правителя",        tip: "Реген +4% HP/ход, режет криты по себе" },
  { match: "Пэк Юн Хо",      ico: "🐯", name: "Ярость Белого Тигра",   tip: "На ≤50% HP +22% АТК и яростный Натиск!" },
  { match: "Чхве Джон Ин",   ico: "🔥", name: "Абсолютное Пламя",      tip: "Огненные техники (лови ⚡ Перехватом!)" },
  { match: "Кристофер Рид",  ico: "🌋", name: "Духовное Пламя",        tip: "Отражает 12% обычных физ. ударов" },
  { match: "Гото Рюдзи",     ico: "🗡", name: "Иайдо Семи Ветров",     tip: "Первый выпад ×1.35 и высокий уворот" },
  { match: "Мин Бён Гу",     ico: "✚",  name: "Свет Неугасимый",       tip: "Лечится в стойке Техники (срывай Перехватом!)" },
  { match: "Сон Джин-Ву",    ico: "🌑", name: "Владыка Теней",         tip: "Теневой выпад раз в 3 хода и смена стоек" }
];

// ==========================================
// 4. ЯДРО 9 МОНАРХОВ (SL.core.monarchs)
// ==========================================
SL.core.monarchs = {
  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.defeatedMonarchs)) s.defeatedMonarchs = [];
    if (!Array.isArray(s.monarchRelicsOwned)) s.monarchRelicsOwned = [];
    if (typeof s.lastMonarchChallengeDay !== "number") s.lastMonarchChallengeDay = 0;
  },

  getMonarchById: function(id) {
    return (SL.data.canonicalMonarchs || []).find(function(m) { return m.id === id; }) || null;
  },

  isUnlocked: function(s, m) {
    this.ensureFields(s);
    return (s.defeatedMonarchs.length >= (m.reqDefeated || 0));
  },

  // === ОТКРЫТИЕ ЗАЛА 9 МОНАРХОВ ===
  openHallModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var defCnt = s.defeatedMonarchs.length;
    var partyCnt = SL.core.world.getPartyMembers().length;
    var self = this;

    var cards = SL.data.canonicalMonarchs.map(function(m) {
      var defeated = s.defeatedMonarchs.indexOf(m.id) !== -1;
      var unlocked = self.isUnlocked(s, m);
      var cardCls = "monarch-card" + (m.isFinalMonarch ? " m-final" : (defeated ? " m-defeated" : (!unlocked ? " m-locked" : "")));

      var actionBtns = !unlocked
        ? '<button class="btn btn-ghost" disabled>🔒 Победи ещё ' + (m.reqDefeated - defCnt) + ' Монарх(а), чтобы открыть</button>'
        : '<div class="grid-2">' +
            '<button class="btn btn-violet" style="min-height:44px;padding:8px;font-size:12.5px;" onclick="SL.core.monarchs.challenge(\'' + m.id + '\',true)">⚔️ Соло (×1.25)</button>' +
            '<button class="btn ' + (m.isFinalMonarch ? "btn-danger" : "btn-gold") + '" style="min-height:44px;padding:8px;font-size:12.5px;" ' + (partyCnt <= 0 ? "disabled" : "") + ' onclick="SL.core.monarchs.challenge(\'' + m.id + '\',false)">👥 Отряд (' + (1 + partyCnt) + ')</button>' +
          '</div>';

      return '<div class="' + cardCls + '">' +
        '<div class="row-between">' +
          '<div><span class="rank-badge rank-' + m.rank + '">' + m.rank + '</span> <b style="font-size:15px;">' + m.ico + ' ' + m.name + '</b></div>' +
          '<span class="pill ' + (defeated ? "pill-gold" : (m.isFinalMonarch ? "pill-danger" : "pill-violet")) + '">' + (defeated ? "✔ ПОВЕРЖЕН" : ("#" + m.order + "/9 • Мощь " + (m.recPower || (m.recLevel * 120)).toLocaleString("ru-RU") + "+")) + '</span>' +
        '</div>' +
        '<div style="font-size:12.5px;font-weight:800;color:#e2e8f0;">' + m.title + '</div>' +
        '<div class="txt-dim" style="font-size:12px;">' + m.arenaDesc + '</div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>HP: <b class="txt-danger">' + m.hp.toLocaleString("ru-RU") + '</b> • АТК <b>' + m.atk + '</b> • Защ. <b>' + m.def + '</b></span><span class="txt-gold">+' + m.gold.toLocaleString("ru-RU") + ' 🪙</span></div>' +
        '<div class="monarch-drop-box">🏆 Трофей: <b>' + m.rewardName + '</b>' + (defeated ? ' <span class="txt-success">(Получено!)</span>' : ' • +' + m.rep + ' Реп.') + '</div>' +
        actionBtns +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 👑 ТРОН 9 КАНОНИЧЕСКИХ МОНАРХОВ (' + defCnt + '/9) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet" style="font-size:12px;">Брось вызов 9 Владыкам Разломов из канона Solo Leveling! Можно идти <b>1 на 1 (Соло ×1.25 награды)</b> или <b>со своим отрядом</b>. Поражение от Монарха нелетально (отбросит в Сеул после разбора боя).</div>' +
        '<div class="stack">' + cards + '</div>' +
      '</div>'
    );
  },

  // === СТАРТ БИТВЫ ПРОТИВ МОНАРХА (ПОЛНАЯ ИНТЕГРАЦИЯ С БОЁВКОЙ 3.0!) ===
  challenge: function(monarchId, isSolo) {
    var s = SL.core.state.run;
    var m = this.getMonarchById(monarchId);
    if (!s || !m) return;
    this.ensureFields(s);
    if (!this.isUnlocked(s, m)) { SL.ui.toast("Этот Монарх ещё запечатан!", "danger"); return; }
    if (s.currentGate) { SL.ui.toast("Заверши текущие Врата перед вызовом Монарха!", "danger"); return; }
    if (s.fatigue >= 90) { SL.ui.toast("Слишком устал для битвы с Монархом — отдохни!", "danger"); return; }

    // Формируем отряд (если выбран Штурм с Отрядом)
    var raidSquad = [];
    if (!isSolo) {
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

    // Небольшой анти-зерг бонус HP Монарху при полном отряде (+8% за каждого доп. союзника)
    var squadHpMult = isSolo ? 1.0 : (1 + Math.min(0.45, raidSquad.length * 0.08));
    var monHp = Math.round(m.hp * squadHpMult);

    s.currentGate = {
      id: "monarch_gate_" + m.id,
      isMonarchGate: true,
      isCrisis: true,
      monarchId: m.id,
      isSoloChallenge: !!isSolo,
      rank: m.rank,
      district: "👑 ТРОН: " + m.name,
      room: 1, roomsTotal: 1, minibossRooms: [],
      isRed: true,
      raidSquad: raidSquad,
      lootGold: 0, lootStones: 0,
      roomText: m.ico + " <b>" + m.name + " — " + m.title + "</b>"
    };

    SL.core.state.recalcDerived(false);

    s.combat = {
      mode: "gate",
      isBoss: true,
      isMonarch: true,
      monarchId: m.id,
      isSoloMonarch: !!isSolo,
      monarchPhase1: false,
      monarchPhase2: false,
      monarchPhase3: false,
      monarchReviveUsed: false,
      enemy: {
        id: m.id,
        name: m.ico + " " + m.name + " [" + m.title + "]",
        baseName: m.name,
        rank: m.rank,
        hp: monHp, maxHp: monHp,
        atk: m.atk, baseAtk: m.atk, def: m.def, crit: m.crit,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: false, count: 1, maxCount: 1,
        poise: m.poise, maxPoise: m.poise, brokenTurns: 0,
        telegraph: m.telegraph, specialMult: m.specialMult || 2.15,
        injuryChance: 18, bleedChance: 28,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "👑 БИТВА С МОНАРХОМ (" + (isSolo ? "СОЛО 1 на 1" : ("ОТРЯД " + (1 + raidSquad.length))) + "): " + m.ico + " " + m.name + " — " + m.title + "!" }]
    };

    // Инициализируем Боёвку 3.0 и кастомную Свиту + Аффиксы именно этого Монарха!
    if (SL.core.combatSquadBoss) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      sb.minions = (m.minions || []).map(function(mn) {
        var hpM = Math.max(120, Math.round(monHp * (mn.hpPct || 0.22)));
        var mp = Math.max(90, Math.round((m.poise || 400) * 0.35));
        var rRole = mn.role === "tank" ? "tank" : (mn.role === "healer" ? "healer" : "buffer");
        if (mn.id === "m_igris") rRole = "striker";
        if (mn.id === "m_ice_elf" || mn.id === "m_portal_mage1") rRole = "buffer";
        return {
          id: mn.id, ico: mn.ico, name: mn.name, role: rRole,
          roleLabel: rRole === "healer" ? "Лекарь" : (rRole === "tank" ? "Страж-Щит" : (rRole === "buffer" ? "Шаман-Бафф" : "Налётчик")),
          hp: hpM, maxHp: hpM, atk: Math.max(25, Math.round(m.atk * (mn.atkPct || 0.42))),
          def: Math.max(10, Math.round((m.def || 100) * 0.55)),
          poise: mp, maxPoise: mp, brokenTurns: 0, bleedTurns: 0, stunned: false, alive: true,
          desc: rRole === "healer" ? "Лечит Монарха и свиту" : (rRole === "tank" ? "Накладывает Щит-барьер и режет урон (-20%)" : (rRole === "buffer" ? "Усиливает атаку Монарха (+25%)" : "Быстрые удары и кровоток"))
        };
      });
      sb.affixes = [];
      if (m.id === "mon_rakan") {
        sb.affixes.push({ id: "vampiric", ico: "🩸", name: "Вампирик", desc: "Лечится с ударов" });
        sb.affixes.push({ id: "double_hit", ico: "⚡", name: "Двойной удар", desc: "Два быстрых выпада" });
      } else if (m.id === "mon_tarnak") {
        sb.affixes.push({ id: "stone_skin", ico: "🛡", name: "Каменная кожа", desc: "-70% первого удара", shieldReady: true });
      } else if (m.id === "mon_queresha") {
        sb.affixes.push({ id: "vampiric", ico: "🩸", name: "Вампирик", desc: "Лечится чумой" });
      }
    }

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === УНИКАЛЬНЫЕ ФАЗЫ КАЖДОГО ИЗ 9 МОНАРХОВ ===
  tickMonarchPhases: function(s, c) {
    if (!s || !c || !c.isMonarch || !c.enemy || c.enemy.hp <= 0) return;
    var m = this.getMonarchById(c.monarchId);
    if (!m) return;
    var e = c.enemy;
    var pct = e.hp / Math.max(1, e.maxHp);
    var sb = c.sb;

    // 1. Баран: молния каждые 3 хода + щит Кайселина на 50%
    if (m.id === "mon_baran") {
      if (c.turn % 3 === 0) {
        var zap = Math.max(15, Math.floor(e.atk * 0.35));
        s.hp = Math.max(1, s.hp - zap);
        SL.core.combat.addCLog("bad", "⚡ [Баран • Белые Молнии] Разряд молнии прожёг зал (-" + zap + " HP)!");
      }
      if (!c.monarchPhase1 && pct <= 0.50) {
        c.monarchPhase1 = true;
        if (sb) sb.bossCocoonHits = 3;
        e.charging = true;
        SL.core.combat.addCLog("bad", "🔥 [ФАЗА БАРАНА 50%] Крылья Кайселина укрыли Барана Магическим Коконом — он готовит Белое Пламя!");
      }
    }
    // 2. Кереша: чумной реген
    else if (m.id === "mon_queresha") {
      if (c.turn % 2 === 0 && e.hp < e.maxHp) {
        var regQ = Math.max(30, Math.floor(e.maxHp * 0.04));
        e.hp = Math.min(e.maxHp, e.hp + regQ);
        SL.core.combat.addCLog("bad", "🪲 [Кереша • Регенерация Роя] +" + regQ + " HP! (Используй ☠️ Токсин!)");
      }
    }
    // 3. Силлад: Ледяные коконы на 65% и 30%
    else if (m.id === "mon_sillad") {
      if (!c.monarchPhase1 && pct <= 0.65) {
        c.monarchPhase1 = true;
        if (sb) sb.bossCocoonHits = 3;
        SL.core.combat.addCLog("bad", "❄️ [ФАЗА СИЛЛАДА 65%] Ледяной Кокон Абсолютного Нуля (-50% физ. урона)!");
      } else if (!c.monarchPhase2 && pct <= 0.30) {
        c.monarchPhase2 = true;
        if (sb) sb.bossCocoonHits = 3;
        e.charging = true;
        SL.core.combat.addCLog("bad", "❄️ [ФАЗА СИЛЛАДА 30%] Вторичный Ледяной Щит и зарядка Ледяного Копья!");
      }
    }
    // 4. Ракан: Звериная форма на 55%
    else if (m.id === "mon_rakan" && !c.monarchPhase1 && pct <= 0.55) {
      c.monarchPhase1 = true;
      e.atk = Math.round(e.atk * 1.30);
      e.charging = true;
      SL.core.combat.addCLog("bad", "🐺 [ФАЗА РАКАНА 55%] ЗВЕРИНАЯ ФОРМА! Атака Ракана выросла на +30%!");
    }
    // 5. Легия: разрыв цепей на 50%
    else if (m.id === "mon_legia" && !c.monarchPhase1 && pct <= 0.50) {
      c.monarchPhase1 = true;
      e.atk = Math.round(e.atk * 1.25);
      e.poise = e.maxPoise;
      SL.core.combat.addCLog("bad", "🗿 [ФАЗА ЛЕГИИ 50%] Король Гигантов разорвал цепи маны (+25% АТК, Стойка восстановлена)!");
    }
    // 6. Тарнак: чередует Контрстойку каждые 3 хода
    else if (m.id === "mon_tarnak" && c.turn % 3 === 0) {
      if (sb) sb.bossCounterTurn = true;
      SL.core.combat.addCLog("bad", "⚙️ [Тарнак • Железная Контрстойка] Не бей обычной физ. атакой в этот ход!");
    }
    // 7. Йогмунт: выжигание маны каждый 2-й ход
    else if (m.id === "mon_yogumunt" && c.turn % 2 === 0) {
      var burnM = Math.max(8, Math.floor(s.maxMp * 0.12));
      s.mp = Math.max(0, s.mp - burnM);
      SL.core.combat.addCLog("bad", "🌀 [Йогмунт • Выкачка Портала] Разлом сжёг -" + burnM + " MP!");
    }
    // 8. Ашборн: «ВОССТАНЬ!» на 50% HP — воскрешает Игриса и Беру 1 раз!
    else if (m.id === "mon_ashborn" && !c.monarchReviveUsed && pct <= 0.50) {
      c.monarchReviveUsed = true;
      if (sb && sb.minions) {
        sb.minions.forEach(function(mn) {
          mn.alive = true;
          mn.hp = Math.floor(mn.maxHp * 0.65);
        });
      }
      e.charging = true;
      SL.core.combat.addCLog("bad", "🌑 [АШБОРН: «ВОССТАНЬ!»] Монарх Теней воскресил Маршалов Игриса и Беру (65% HP) и занёс Чёрный Меч!");
    }
    // 9. Антарес: 3 фазы (70%, 40%, 15%)!
    else if (m.id === "mon_antares") {
      if (!c.monarchPhase1 && pct <= 0.70) {
        c.monarchPhase1 = true;
        if (sb) sb.bossCocoonHits = 3;
        SL.core.combat.addCLog("bad", "🐉 [АНТАРЕС • ФАЗА 1 (70%)] Драконий Панцирь активирован (-50% физ. урона)!");
      } else if (!c.monarchPhase2 && pct <= 0.40) {
        c.monarchPhase2 = true;
        e.atk = Math.round(e.atk * 1.25);
        e.charging = true;
        SL.core.combat.addCLog("bad", "🔥 [АНТАРЕС • ФАЗА 2 (40%)] ДУХОВНОЕ ВОПЛОЩЕНИЕ ДРАКОНА! Заряжается ДЫХАНИЕ РАЗРУШЕНИЯ!");
      } else if (!c.monarchPhase3 && pct <= 0.15) {
        c.monarchPhase3 = true;
        var flame = Math.max(25, Math.floor(s.maxHp * 0.14));
        s.hp = Math.max(1, s.hp - flame);
        e.charging = true;
        SL.core.combat.addCLog("bad", "🌋 [АНТАРЕС • ФАЗА 3 (15%)] ПОСЛЕДНЕЕ ПЛАМЯ РАЗРУШЕНИЯ (-" + flame + " HP)!");
      }
    }
  },

  // === ПОБЕДА НАД МОНАРХОМ ===
  onMonarchVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isMonarch) return;
    this.ensureFields(s);
    var m = this.getMonarchById(c.monarchId);
    var isSolo = !!c.isSoloMonarch;
    var firstKill = s.defeatedMonarchs.indexOf(m.id) === -1;
    var soloMult = isSolo ? 1.25 : 1.0;

    var gGain = Math.round(m.gold * soloMult * (firstKill ? 1.0 : 0.45));
    var wGain = Math.round((m.won * soloMult * (firstKill ? 1.0 : 0.45)) / 1000) * 1000;
    var repGain = Math.round(m.rep * soloMult * (firstKill ? 1.0 : 0.40));

    s.gold += gGain;
    s.won += wGain;
    SL.core.state.addReputation(repGain);
    s.monstersKilled = (s.monstersKilled || 0) + 1;

    var relicTxt = "";
    if (firstKill) {
      s.defeatedMonarchs.push(m.id);
      if (s.monarchRelicsOwned.indexOf(m.rewardId) === -1) {
        s.monarchRelicsOwned.push(m.rewardId);
      }
      if (m.rewardKind === "weapon") s.weaponId = m.rewardId;
      else if (m.rewardKind === "armor") s.armorId = m.rewardId;
      else if (m.rewardKind === "artifact") {
        var art = SL.data.monarchGear.artifacts.find(function(x) { return x.id === m.rewardId; });
        if (art) {
          if (art.slot === "ring") s.ringId = art.id;
          else if (art.slot === "amulet") s.amuletId = art.id;
          else s.runeId = art.id;
        }
      }
      if (m.isFinalMonarch) s.statPoints += 3;
      relicTxt = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;"><b>🏆 ПОЛУЧЕН И НАДЕТ ТРОФЕЙ МОНАРХА:</b><div style="font-size:15px;font-weight:900;color:#fde68a;margin-top:4px;">' + m.rewardName + '</div>' + (m.isFinalMonarch ? '<div class="txt-success">+3 свободных очка характеристик!</div>' : '') + '</div>';
      s.news.unshift({ day: s.day, tag: "МОНАРХ ПОВЕРЖЕН", kind: "personal", headline: "ЛЕГЕНДА МИРА: Охотник " + s.name + " поверг " + m.name + " (" + m.title + ")!" });
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "МОНАРХ ПОВЕРЖЕН", ico: m.ico, tone: "gold",
          title: m.name + " (" + m.title + ") пал!",
          text: "Трофей «" + m.rewardName + "» твой! Повержено Монархов: " + s.defeatedMonarchs.length + "/9.",
          action: null
        });
      }
    }

    if (s.defeatedMonarchs.length >= 4 && SL.core.endgame) SL.core.endgame.awardTitle("t_monarch_challenger");
    if (s.defeatedMonarchs.length >= 9 && SL.core.endgame) SL.core.endgame.awardTitle("t_monarch_slayer");

    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.recalcDerived(false);
    SL.core.time.advancePhase(1, 14);
    SL.core.state.addLog("sys", "👑 ПОВЕРЖЕН МОНАРХ: " + m.ico + " " + m.name + " (" + (isSolo ? "Соло" : "Отряд") + ")! +" + gGain.toLocaleString("ru-RU") + " 🪙, +" + wGain.toLocaleString("ru-RU") + " ₩, +" + repGain + " Реп.!");
    SL.core.state.saveRun();
    SL.ui.render();

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 👑 ПОБЕДА НАД МОНАРХОМ! (' + s.defeatedMonarchs.length + '/9) ]</span></div>' +
        '<div class="c3-mvp-hero"><div style="font-size:28px;">' + m.ico + '</div><div style="font-size:18px;font-weight:900;">' + m.name + ' ПОВЕРЖЕН!</div><div class="txt-dim">' + m.title + ' • ' + (isSolo ? "Соло 1 на 1 (×1.25)" : "Штурм с Отрядом") + '</div></div>' +
        relicTxt +
        '<div class="card row-between" style="font-size:13px;"><b class="txt-gold">+' + gGain.toLocaleString("ru-RU") + ' 🪙</b><b class="txt-success">+₩' + wGain.toLocaleString("ru-RU") + '</b><b class="txt-accent">+' + repGain + ' Реп.</b></div>' +
        '<button class="btn btn-gold" onclick="SL.ui.closeModal();SL.core.monarchs.openHallModal()">👑 Вернуться в Трон 9 Монархов</button>' +
      '</div>'
    );
  },

  // === НЕЛЕТАЛЬНОЕ ОТСТУПЛЕНИЕ ПОСЛЕ ПОРАЖЕНИЯ ОТ МОНАРХА (ПОСЛЕ KILL RECAP!) ===
  onMonarchRetreat: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var m = (c && c.monarchId) ? this.getMonarchById(c.monarchId) : null;
    if (!s) return;
    s.hp = Math.max(1, Math.floor(s.maxHp * 0.20));
    s.mp = Math.max(0, Math.floor(s.maxMp * 0.25));
    s.fatigue = Math.min(100, s.fatigue + 25);
    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("warn", "👑 " + (m ? m.name : "Монарх") + " отбросил тебя из разлома (нелетально) — подготовься и брось вызов снова!");
    SL.ui.toast("Монарх отбросил тебя в Сеул — стань сильнее!", "warn");
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// 5. PVP PLUS: ПРОГНОЗ НА PVP-КНОПКАХ, КОМБО-СВЯЗКА И 10 ИМЕННЫХ СТИЛЕЙ
// ==========================================
SL.core.pvpPlus = {
  getNamedStyle: function(enemyName) {
    if (!enemyName) return null;
    return (SL.data.namedPvpStyles || []).find(function(st) { return enemyName.indexOf(st.match) !== -1; }) || null;
  },

  estimatePvpMove: function(s, c, moveId) {
    if (!s || !c || !c.pvp || !SL.core.combat3) return { min: 10, max: 14, match: false };
    var p = c.pvp, intent = p.nextIntent || "rush", st = p.streak || 0;
    if (moveId === "finisher") {
      var sm = 1 + Math.min(0.45, st * 0.12);
      var rF = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 3.35 * sm, stat: "str", ignoreArmor: true, bonusCrit: 40 });
      return { min: rF.min, max: rF.max, match: true };
    }
    if (moveId === "interrupt") {
      var mI = (intent === "tech");
      var optsI = mI ? { dmgMult: 1.75 + Math.min(0.4, (st + 1) * 0.1), stat: "agi", pierce: true, bonusCrit: 25 } : (intent === "guard" ? { dmgMult: 0.60, stat: "agi" } : { dmgMult: 1.05, stat: "agi" });
      var rI = SL.core.combat3.estimateDamageRange(s, c, optsI);
      return { min: rI.min, max: rI.max, match: mI };
    }
    if (moveId === "feint") {
      var mF = (intent === "guard");
      var optsF = mF ? { dmgMult: 1.95 + Math.min(0.45, (st + 1) * 0.1), stat: "str", ignoreArmor: true, bonusCrit: 30 } : (intent === "rush" ? { dmgMult: 0.90, stat: "str" } : { dmgMult: 1.15, stat: "str", pierce: true });
      var rFb = SL.core.combat3.estimateDamageRange(s, c, optsF);
      return { min: rFb.min, max: rFb.max, match: mF };
    }
    if (moveId === "parry") {
      var mP = (intent === "rush");
      if (!mP) return { min: 0, max: 0, match: false };
      var rP = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 1.65 + Math.min(0.4, (st + 1) * 0.1), stat: "str", pierce: true, bonusCrit: 25 });
      return { min: rP.min, max: rP.max, match: true };
    }
    return { min: 0, max: 0, match: false };
  }
};

// ==========================================
// 6. ИНТЕГРАЦИЯ 9 МОНАРХОВ И PVP PLUS В ДВИЖОК (v0.7.9)
// ==========================================
(function() {
  // 1. Регистрируем легендарный лут Монархов в getAllWeapons / Armors / Artifacts
  var origAllW = SL.core.state.getAllWeapons;
  SL.core.state.getAllWeapons = function() {
    return origAllW.call(this).concat(SL.data.monarchGear.weapons || []);
  };
  var origAllA = SL.core.state.getAllArmors;
  SL.core.state.getAllArmors = function() {
    return origAllA.call(this).concat(SL.data.monarchGear.armors || []);
  };
  var origAllArt = SL.core.state.getAllArtifacts;
  SL.core.state.getAllArtifacts = function() {
    return origAllArt.call(this).concat(SL.data.monarchGear.artifacts || []);
  };

  // 2. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.monarchs.ensureFields(s);
    s.version = "0.7.9";
    return s;
  };

  // 3. Пассивные эффекты трофеев Монархов в бою (Легия -15% урона, Ашборн спасение 1/бой, Кереша +25% по Ордам, Баран Шок, Силлад Заморозка, Йогмунт 30% сброс КД)!
  var origCalcM = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalcM.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return out;
    if (s.amuletId === "mart_queresha_amulet" && e.isHorde) {
      out.dmg = Math.floor(out.dmg * 1.25);
    }
    // Именной PvP-стиль Томаса Андре (+25% брони) и Го Ган Хи (режет крит -10%)
    if (SL.core.pvp && SL.core.pvp.isPvpCombat(c)) {
      var stN = SL.core.pvpPlus.getNamedStyle(e.name);
      if (stN && stN.match === "Томас Андре" && !(opts && opts.ignoreArmor)) out.dmg = Math.max(2, Math.floor(out.dmg * 0.82));
      if (stN && stN.match === "Го Ган Хи" && out.isCrit) out.dmg = Math.max(2, Math.floor(out.dmg * 0.90));
    }
    return out;
  };

  var origHitM = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var adjM = mult || 1.0;
    if (s && s.armorId === "ma_legia_plate") adjM *= 0.85;

    // Именные PvP-стили соперников при их атаке
    if (s && c && e && SL.core.pvp && SL.core.pvp.isPvpCombat(c)) {
      var stN = SL.core.pvpPlus.getNamedStyle(e.name);
      if (stN && stN.match === "Гото Рюдзи" && c.turn === 1) adjM *= 1.35;
      if (stN && stN.match === "Пэк Юн Хо" && (e.hp / Math.max(1, e.maxHp)) <= 0.50) adjM *= 1.22;
    }

    origHitM.call(this, e, adjM, extraCounter, pass, armor, clothes);

    // Корона Эха Теней (Ашборн): 1 раз за бой спасает от смерти с 40% HP!
    if (s && c && s.hp <= 0 && !c.ashbornSaveUsed && s.amuletId === "mart_ashborn_amulet") {
      c.ashbornSaveUsed = true;
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.40));
      c.shieldPct = Math.max(c.shieldPct || 0, 0.50);
      SL.core.combat.addCLog("sys", "🌑 [Корона Эха Теней] Тень Ашборна удержала тебя от гибели (40% HP + щит -50%)!");
    }
  };

  var origEnTurnM = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    origEnTurnM.call(this, extraCounter);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || e.hp <= 0 || SL.core.state.screen !== "combat") return;

    // Тик фаз 9 Монархов
    if (c.isMonarch) {
      SL.core.monarchs.tickMonarchPhases(s, c);
    }

    // Трофей Йогмунта: 30% сброс КД навыка каждый ход
    if (s.runeId === "mart_yogumunt_rune" && Math.random() < 0.30) {
      var cds = Object.keys(c.cooldowns || {}).filter(function(k) { return c.cooldowns[k] > 0; });
      if (cds.length) {
        c.cooldowns[cds[Math.floor(Math.random() * cds.length)]] = 0;
        this.addCLog("sys", "🌀 Сердце Разлома (Йогмунт) сбросило КД одного навыка!");
      }
    }

    // Именной PvP-стиль Го Ган Хи (+4% реген) и Сон Джин-Ву (Теневой выпад раз в 3 хода)
    if (SL.core.pvp && SL.core.pvp.isPvpCombat(c)) {
      var stN = SL.core.pvpPlus.getNamedStyle(e.name);
      if (stN && stN.match === "Го Ган Хи" && e.hp < e.maxHp) {
        var rGH = Math.max(15, Math.floor(e.maxHp * 0.04));
        e.hp = Math.min(e.maxHp, e.hp + rGH);
        this.addCLog("warn", "✨ [Свет Правителя] Го Ган Хи восстановил +" + rGH + " HP!");
      }
      if (stN && stN.match === "Сон Джин-Ву" && c.turn % 3 === 0 && s.hp > 1) {
        var shD = Math.max(12, Math.floor(e.atk * 0.30));
        s.hp = Math.max(1, s.hp - shD);
        this.addCLog("bad", "🌑 [Владыка Теней] Теневой солдат Джин-Ву ударил из-за спины (-" + shD + " HP)!");
      }
    }
  };

  // Проки трофеев Барана (Шок) и Силлада (Заморозка) при ударах игрока
  var origActM = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var ret = origActM.call(this, action, skillId);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (s && c && e && e.hp > 0 && (action === "attack" || action === "heavy" || action === "skill")) {
      if (s.ringId === "mart_baran_ring" && c.tact && Math.random() < 0.30) {
        c.tact.statuses.shockTurns = Math.max(c.tact.statuses.shockTurns || 0, 2);
        this.addCLog("sys", "🔥⚡ Перстень Барана наложил Шок (2 х.)!");
      }
      if (s.runeId === "mart_sillad_rune" && c.tact && Math.random() < 0.25) {
        c.tact.statuses.frozenTurns = 1; e.stunned = true;
        this.addCLog("sys", "❄️ Руна Силлада ЗАМОРОЗИЛА врага (след. физ. удар ×1.5)!");
      }
      if (SL.core.pvp && SL.core.pvp.isPvpCombat(c)) {
        var stN = SL.core.pvpPlus.getNamedStyle(e.name);
        if (stN && stN.match === "Кристофер Рид" && (action === "attack" || action === "heavy") && s.hp > 1) {
          var rCr = Math.max(6, Math.floor(e.atk * 0.20));
          s.hp = Math.max(1, s.hp - rCr);
          this.addCLog("warn", "🌋 [Духовное Пламя] Огонь Кристофера Рида обжёг тебя в ответ (-" + rCr + " HP)!");
        }
      }
    }
    return ret;
  };

  // Запрет мгновенной казни (≤8% HP) против финального Антареса!
  if (SL.core.combatTactics && SL.core.combatTactics.canMercyExecute) {
    var origMercy = SL.core.combatTactics.canMercyExecute;
    SL.core.combatTactics.canMercyExecute = function(c) {
      if (c && c.isMonarch && c.monarchId === "mon_antares") return false;
      return origMercy.call(this, c);
    };
  }

  // 4. Перехват onVictory и triggerDefeat для 9 Монархов (с сохранением медленной анимации и Kill Recap!)
  var origVicM = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isMonarch) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVicM.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.monarchs.onMonarchVictory(); };
        return;
      }
      SL.core.monarchs.onMonarchVictory();
      return;
    }
    return origVicM.call(this);
  };

  var origDefM = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isMonarch) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDefM.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) {
          SL.core.combat3._pendingDefeat.exec = function() { SL.core.monarchs.onMonarchRetreat(); };
        }
        return;
      }
      SL.core.monarchs.onMonarchRetreat();
      return;
    }
    return origDefM.call(this, cause, repPenalty);
  };

  // 5. Усиление PvP-панели: Прогнозы урона на 3 кнопках + Именной стиль S/S+ соперника + связь с Комбо и Статусами!
  if (SL.core.pvp) {
    SL.core.pvp.renderPvpPanel = function(s, c) {
      this.initPvpState(c);
      var p = c.pvp;
      var disp = this.getIntentDisplay(s, c);
      var fPct = Math.max(0, Math.min(100, Math.round(p.focus || 0)));
      var stNamed = SL.core.pvpPlus.getNamedStyle(c.enemy ? c.enemy.name : "");

      var eInt = SL.core.pvpPlus.estimatePvpMove(s, c, "interrupt");
      var eFnt = SL.core.pvpPlus.estimatePvpMove(s, c, "feint");
      var ePar = SL.core.pvpPlus.estimatePvpMove(s, c, "parry");
      var eFin = SL.core.pvpPlus.estimatePvpMove(s, c, "finisher");

      // Подсвечиваем идеальный контр-ход, если игрок точно прочитал стойку!
      var clearRead = disp.text.indexOf("Контр:") !== -1;

      return '<div class="pvp-tactics-box">' +
        '<div class="row-between" style="font-size:12px;">' +
          '<b class="txt-gold">⚔️ ДУЭЛЬНАЯ ТАКТИКА PVP</b>' +
          '<span class="pill ' + (p.streak > 0 ? "pill-gold" : "") + '">' + (p.streak > 0 ? ("🔥 Серия чтения ×" + p.streak) : "Дуэль 1 на 1") + '</span>' +
        '</div>' +
        (stNamed ? '<div class="pvp-style-pill"><span>' + stNamed.ico + ' Стиль: <b>' + stNamed.name + '</b></span><span style="font-size:10.5px;opacity:0.9;">' + stNamed.tip + '</span></div>' : '') +
        '<div class="pvp-intent-banner ' + disp.cls + '">' + disp.text + '</div>' +
        '<div>' +
          '<div class="csh-mini-lbl"><span class="txt-gold">🔥 ДУЭЛЬНЫЙ ФОКУС</span><span class="txt-mono">' + fPct + '%</span></div>' +
          '<div class="bar-wrap" style="height:8px;"><div class="bar-fill bar-pvp-focus" style="width:' + fPct + '%"></div></div>' +
        '</div>' +
        (fPct >= 100
          ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.pvp.doPvpMove(\'finisher\')">💥 СМЕРТЕЛЬНЫЙ РОСЧЕРК (~' + eFin.min + '–' + eFin.max + ' чист. • 🩸×2 • 0 MP!)</button>'
          : '') +
        '<div class="pvp-counter-grid">' +
          '<button class="pvp-btn pb-interrupt ' + (clearRead && eInt.match ? "pvp-recommended" : "") + '" onclick="SL.core.pvp.doPvpMove(\'interrupt\')">' +
            '<span class="pvp-btn-ico">⚡</span><span class="pvp-btn-lbl">Перехват</span>' +
            '<span class="pvp-btn-dmg">~' + eInt.min + '–' + eInt.max + '</span><span class="pvp-btn-sub">против Техники</span>' +
          '</button>' +
          '<button class="pvp-btn pb-feint ' + (clearRead && eFnt.match ? "pvp-recommended" : "") + '" onclick="SL.core.pvp.doPvpMove(\'feint\')">' +
            '<span class="pvp-btn-ico">🗡</span><span class="pvp-btn-lbl">Финт</span>' +
            '<span class="pvp-btn-dmg">~' + eFnt.min + '–' + eFnt.max + '</span><span class="pvp-btn-sub">против Блока</span>' +
          '</button>' +
          '<button class="pvp-btn pb-parry ' + (clearRead && ePar.match ? "pvp-recommended" : "") + '" onclick="SL.core.pvp.doPvpMove(\'parry\')">' +
            '<span class="pvp-btn-ico">🛡</span><span class="pvp-btn-lbl">Парировать</span>' +
            '<span class="pvp-btn-dmg">' + (ePar.min > 0 ? ("~" + ePar.min + "–" + ePar.max) : "Щит -50%") + '</span><span class="pvp-btn-sub">против Натиска</span>' +
          '</button>' +
        '</div>' +
      '</div>';
    };

    // Связь PvP-приёмов с Комбо-цепочками и статусами Боёвки 3.0!
    var origDoPvp = SL.core.pvp.doPvpMove;
    SL.core.pvp.doPvpMove = function(moveId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var intentSnap = (c && c.pvp) ? c.pvp.nextIntent : null;
      var ret = origDoPvp.call(this, moveId);
      if (s && s.combat && s.combat.enemy && s.combat.enemy.hp > 0 && SL.core.combatTactics) {
        var t = SL.core.combatTactics.ensureCombatTactics(s.combat);
        if (moveId === "parry") t.lastAction = "guard";       // → след. Быстрый удар = КОМБО КРИТ!
        else if (moveId === "feint") {
          t.lastAction = "heavy";                              // → след. Навык = КОМБО +25%!
          if (intentSnap === "guard") SL.core.combatTactics.applyArmorBreak(s.combat, 1);
        } else if (moveId === "interrupt") {
          t.lastAction = "attack";                             // → след. Силовой = КОМБО +18%!
          if (intentSnap === "tech") t.statuses.shockTurns = Math.max(t.statuses.shockTurns || 0, 2);
        } else if (moveId === "finisher") {
          t.lastAction = "skill";
          SL.core.combatTactics.addBleedStack(s.combat, 2);
        }
      }
      return ret;
    };
  }

  // 6. ДОБАВЛЯЕМ ВХОД В «👑 ТРОН 9 МОНАРХОВ» В ХАБ 🌍 МИР И ВО ВКЛАДКУ 🌀 ВРАТА!
  var origTabWorldM = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorldM.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.uiHubs && !SL.core.uiHubs.worldView) {
      SL.core.monarchs.ensureFields(s);
      var cnt = s.defeatedMonarchs.length;
      var mRow = SL.core.uiHubs.renderHubRow({
        ico: "👑", title: "Трон 9 Канонических Монархов",
        sub: "Баран, Кереша, Силлад, Ракан, Легия, Тарнак, Йогмунт, Ашборн, Антарес",
        badge: cnt + "/9", badgeCls: cnt >= 9 ? "pill-gold" : "pill-violet",
        cls: "hub-violet",
        onclick: "SL.core.monarchs.openHallModal()"
      });
      var anchor = "SL.core.uiHubs.openWorld('endgame')";
      var idx = html.indexOf(anchor);
      if (idx !== -1) {
        var btnStart = html.lastIndexOf('<button class="hub-item', idx);
        if (btnStart !== -1) html = html.slice(0, btnStart) + mRow + html.slice(btnStart);
      }
    }
    return html;
  };

  var origTabGatesM = SL.ui.tabGates;
  SL.ui.tabGates = function() {
    var html = origTabGatesM.call(this);
    var s = SL.core.state.run;
    if (s) {
      SL.core.monarchs.ensureFields(s);
      var cnt = s.defeatedMonarchs.length;
      var mBtn = '<button class="btn btn-violet" onclick="SL.core.monarchs.openHallModal()">👑 Трон 9 Канонических Монархов (' + cnt + '/9 повержено) ▸</button>';
      var anchor = '</div><div class="stack">';
      var idx = html.indexOf(anchor);
      if (idx !== -1) html = html.slice(0, idx) + mBtn + html.slice(idx);
    }
    return html;
  };

  // Подзаголовок Главного Меню v0.7.9
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.8 • Боёвка 3.0 (ФИНАЛ): Парные Ульты, Свита, Фазы Боссов, Гранаты и MVP",
      "v0.7.9 • 9 Канонических Монархов и PvP Plus (Прогнозы, Комбо и Стили Титанов)"
    );
  };
})();
