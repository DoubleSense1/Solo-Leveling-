window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 5 (v1.4.4): БОЛЬШОЙ ЛЕЙТ-ГЕЙМ (ПОСЛЕ 5+ ЧАСОВ)
// 1. 🏰 Башня Демонов (100 этажей с боссами каждые 10 эт. и быстрым подъёмом)
// 2. 🌍 Еженедельные Мировые Боссы S+ (ротация 4 боссов + вклад твоей Гильдии!)
// 3. 🛡️ Сеты Экипировки (5 комплектов с реальными бонусами за 2 / 3 / 5 вещей)
// 4. 🔥 Испытания Пробуждения (5 хардкорных челленджей с перманентными аурами)
// ==========================================

SL.data.demonTowerBosses144 = {
  10:  { name: "Цербер, Страж Врат Ада",            ico: "🐺", rank: "B",  hp: 26000,   atk: 460,  def: 190,  poise: 320,  ess: 60,   crys: 12, gold: 4500,   won: 900000,   box: 1, title: null },
  20:  { name: "Лорд Нижнего Клана Радис",          ico: "🗡️", rank: "A",  hp: 58000,   atk: 780,  def: 340,  poise: 440,  ess: 95,   crys: 18, gold: 8500,   won: 1800000,  box: 1, title: null },
  30:  { name: "Вулкан, Владыка Алчности",          ico: "👹", rank: "A",  hp: 105000,  atk: 1120, def: 490,  poise: 580,  ess: 140,  crys: 24, gold: 14000,  won: 3200000,  box: 1, title: null },
  40:  { name: "Метус, Повелитель Проклятых Душ",   ico: "💀", rank: "S",  hp: 175000,  atk: 1520, def: 670,  poise: 720,  ess: 195,  crys: 32, gold: 22000,  won: 5200000,  box: 2, title: null },
  50:  { name: "Авангард Эсил и Совет Демонов",     ico: "🔥", rank: "S",  hp: 270000,  atk: 1980, def: 880,  poise: 860,  ess: 280,  crys: 42, gold: 34000,  won: 8500000,  box: 2, title: "t_demon_tower_50" },
  60:  { name: "Генерал Белого Пламени Бельфегор",  ico: "⚡", rank: "S",  hp: 410000,  atk: 2550, def: 1150, poise: 1020, ess: 360,  crys: 54, gold: 48000,  won: 12000000, box: 2, title: null },
  70:  { name: "Архидемон Легиона Разрушения",      ico: "🪓", rank: "SS", hp: 620000,  atk: 3250, def: 1480, poise: 1200, ess: 460,  crys: 68, gold: 68000,  won: 17500000, box: 3, title: null },
  80:  { name: "Кайсел, Крылатый Демон-Виверн",     ico: "🐉", rank: "SS", hp: 920000,  atk: 4100, def: 1850, poise: 1400, ess: 620,  crys: 85, gold: 95000,  won: 24000000, box: 3, title: null },
  90:  { name: "Страж Престола Белых Молний",       ico: "👑", rank: "SS", hp: 1350000, atk: 5100, def: 2300, poise: 1650, ess: 850,  crys: 110,gold: 135000, won: 34000000, box: 4, title: null },
  100: { name: "Король Демонов Баран [100-й Этаж]", ico: "⚡👑",rank: "SS", hp: 2150000, atk: 6500, def: 2950, poise: 2000, ess: 1500, crys: 160,gold: 240000, won: 65000000, box: 6, title: "t_demon_tower_100" }
};

SL.data.worldBosses144 = [
  {
    id: "wb_kamish", ico: "🐉", name: "Камиш, Бедствие Человечества [S+]",
    title: "Древний Дракон Западного Побережья", rank: "S+",
    hp: 950000, atk: 3400, def: 1550, poise: 1350,
    telegraph: "Камиш вдыхает океан маны — Дыхание Уничтожения накроет всю линию!",
    specialMult: 2.35, ess: 420, crys: 55, gold: 55000, won: 14000000
  },
  {
    id: "wb_leviathan", ico: "🌊", name: "Левиафан Тихоокеанского Разлома [S+]",
    title: "Повелитель Глубин Измерений", rank: "S+",
    hp: 1250000, atk: 3900, def: 1750, poise: 1500,
    telegraph: "Цунами тёмной маны обрушивается на рейд, смывая щиты!",
    specialMult: 2.40, ess: 520, crys: 68, gold: 72000, won: 19000000
  },
  {
    id: "wb_solar_lord", ico: "☀️", name: "Владыка Пепельного Солнца [SS]",
    title: "Аномальный Колосс Красного Неба", rank: "SS",
    hp: 1650000, atk: 4700, def: 2100, poise: 1700,
    telegraph: "Корона Сверхновой вспыхивает над ареной — испепеляющий выброс!",
    specialMult: 2.45, ess: 680, crys: 82, gold: 98000, won: 26000000
  },
  {
    id: "wb_outer_herald", ico: "👁️", name: "Предвестник Внешних Богов [SS+]",
    title: "Авангард Итарима за Границей Миров", rank: "SS",
    hp: 2350000, atk: 5800, def: 2650, poise: 1950,
    telegraph: "Пространство трескается — Коллапс Измерений стирает всё живое!",
    specialMult: 2.55, ess: 950, crys: 115, gold: 145000, won: 40000000
  }
];

SL.data.equipSets144 = [
  {
    id: "set_abyss_mythic", ico: "🌌", name: "Сет Монарха Бездны (Кузница Мификов)",
    hint: "Любые синтезированные Мифики Кузницы (Клинок, Броня, Кольцо, Амулет, Руна Бездны)",
    matchFn: function(id) { return !!id && id.indexOf("myth_") === 0; },
    b2: { desc: "+18% физ./маг. урона, +15% макс. ОЗ", mods: { atkPct: 18, magicPct: 18, hpPct: 15 } },
    b3: { desc: "+12% крита, +20% Маны, +8% Мана-Щита", mods: { crit: 12, mpPct: 20, manaShield: 8 } },
    b5: { desc: "+35% всех атак, +120 Защ., +10% вампиризма, +15% урона по Боссам!", mods: { atkPct: 35, magicPct: 35, def: 120, lifesteal: 0.10, bossDmgPct: 15 } }
  },
  {
    id: "set_dragon_antares", ico: "🐉", name: "Сет Дракона Антареса",
    hint: "Клинок Антареса / Гнев Камиша • Доспех Императора / Чешуя Камиша • Перстень Дракона • Клык Камиша • Ядро Камиша",
    ids: ["gs_w20", "mw_antares_breath", "gs_w18", "w_kamish_wrath", "gs_a20", "gs_a16", "art_r_kamish", "gs_t16", "gs_u17"],
    b2: { desc: "+20% физ. урона, +10% крита", mods: { atkPct: 20, crit: 10 } },
    b3: { desc: "+22% макс. ОЗ, +15% урона критов", mods: { hpPct: 22, critDmgPct: 15 } },
    b5: { desc: "Дыхание Дракона: +32% физ./маг. урона и +18% урона по целям с кровотоком!", mods: { atkPct: 32, magicPct: 32, bleedDmgPct: 18 } }
  },
  {
    id: "set_shadow_monarch", ico: "🌑", name: "Сет Монарха Теней",
    hint: "Двуручник Игриса / Жало Беру • Плащ Теней / Шлем Игриса • Чёрное Сердце / Корона Ашборна • Руна «Восстань» / Знамя Теней",
    ids: ["gs_w11", "gs_w15", "gs_a08", "gs_a18", "gs_r18", "mart_ashborn_amulet", "gs_u18", "gs_t19", "gs_u09", "art_u_shadow_echo"],
    b2: { desc: "+18% магии, +20% Маны, +6% вампиризма", mods: { magicPct: 18, mpPct: 20, lifesteal: 0.06 } },
    b3: { desc: "+12% уворота, +14% крита, +5% регена Маны/ход", mods: { dodge: 12, crit: 14, mpRegen: 5 } },
    b5: { desc: "Власть Легиона: +30% всех атак и +25% Золота Системы!", mods: { atkPct: 30, magicPct: 30, goldPct: 25 } }
  },
  {
    id: "set_demon_baran", ico: "⚡", name: "Сет Короля Демонов (Баран)",
    hint: "Кинжалы/Меч Барана • Плащ Барана • Кольцо/Ожерелье/Серьга Дем. Монарха • Перстень Барана • Череп Барана",
    ids: ["gs_w13", "gs_w14", "w_demon_king_daggers", "gs_a14", "gs_r09", "gs_r10", "gs_r11", "mart_baran_ring", "gs_t14"],
    b2: { desc: "+16% физ./маг. урона, +15% Маны", mods: { atkPct: 16, magicPct: 16, mpPct: 15 } },
    b3: { desc: "+14% крита, +10% уворота", mods: { crit: 14, dodge: 10 } },
    b5: { desc: "Белые Молнии: +28% всех атак и 35% шанс наложить Шок при каждом ударе!", mods: { atkPct: 28, magicPct: 28, shockOnHit: 35 } }
  },
  {
    id: "set_archmage_system", ico: "🔮", name: "Сет Архимага Системы",
    hint: "Посох Каргалгана / Гримуар / Копьё Правителя • Мантия Архимага / Облачение Архитектора • Сфера Алчности / Око Правителя • Руна Прорыва / Ядро Абсолюта",
    ids: ["gs_w10", "gs_w16", "gs_w19", "w_void_codex", "gs_a12", "gs_a17", "gs_a19", "a_sovereign_shroud", "gs_r08", "gs_r19", "gs_r20", "gs_u19", "gs_u20", "art_u_architect", "art_a_ruler", "gs_t17"],
    b2: { desc: "+22% магии, +15% Интеллекта в Защиту", mods: { magicPct: 22, intDefPct: 15 } },
    b3: { desc: "+25% Маны, +12% Мана-Щита, +6% регена Маны/ход", mods: { mpPct: 25, manaShield: 12, mpRegen: 6 } },
    b5: { desc: "Власть Архитектора: +34% магии, +15% крита и Арканный Барьер (25% ОЗ) в начале боя!", mods: { magicPct: 34, crit: 15, startBarrierPct: 0.25 } }
  }
];

SL.data.awakeningTrials144 = [
  {
    id: "tr_blood_oath", ico: "🩸", name: "Испытание I: Клятва Крови",
    rule: "Лечение и вампиризм полностью заблокированы (0 отхила за весь бой)!",
    reqPow: 3500,
    enemy: { name: "🩸 Алый Палач Испытания", rank: "S", hp: 165000, atk: 1380, def: 620, poise: 520 },
    reward: { ess: 350, crys: 35, gold: 28000, boxes: 2, titleId: "t_trial_blood", auraTxt: "+12% физ./маг. урона, +15% макс. ОЗ" },
    auraMods: { atkPct: 12, magicPct: 12, hpPct: 15 }
  },
  {
    id: "tr_solo_legion", ico: "⚔️", name: "Испытание II: Один против Легиона",
    rule: "Строго СОЛО (без отряда) против 3 волн элитных боссов подряд!",
    reqPow: 6500,
    waves: [
      { name: "⚔️ Волна 1/3: Маршал Ледяных Рыцарей", rank: "S",  hp: 150000, atk: 1480, def: 650, poise: 480 },
      { name: "⚔️ Волна 2/3: Генерал Высших Орков",    rank: "S",  hp: 210000, atk: 1850, def: 820, poise: 580 },
      { name: "⚔️ Волна 3/3: Верховный Командир Теней",rank: "SS", hp: 310000, atk: 2400, def: 1050,poise: 720 }
    ],
    reward: { ess: 520, crys: 45, gold: 45000, boxes: 3, titleId: "t_trial_legion", auraTxt: "+15% урона, +8% крита, +8% уворота" },
    auraMods: { atkPct: 15, magicPct: 15, crit: 8, dodge: 8 }
  },
  {
    id: "tr_one_hp", ico: "💀", name: "Испытание III: На Грани Гибели (1 ОЗ)",
    rule: "Ты начинаешь бой с 1 ОЗ (хил отключён — спасут щиты, уворот, Мана-Щит и стан), но твой урон ×2.0!",
    reqPow: 9500,
    enemy: { name: "💀 Жнец Небытия [1 HP Вызов]", rank: "SS", hp: 380000, atk: 2100, def: 900, poise: 620 },
    reward: { ess: 680, crys: 55, gold: 65000, boxes: 3, titleId: "t_trial_edge", auraTxt: "+12% уворота, +14% крита, +10% Мана-Щита" },
    auraMods: { dodge: 12, crit: 14, manaShield: 10 }
  },
  {
    id: "tr_mana_silence", ico: "🔥", name: "Испытание IV: Тишина Маны",
    rule: "Расход Маны навыков ×2 (управление ресурсом!), но твои криты усилены на ×1.35!",
    reqPow: 13500,
    enemy: { name: "🔥 Пожиратель Эфира", rank: "SS", hp: 560000, atk: 2950, def: 1350, poise: 880 },
    reward: { ess: 820, crys: 68, gold: 88000, boxes: 4, titleId: "t_trial_mana", auraTxt: "+25% макс. Маны, +6% регена Маны/ход, +18% магии" },
    auraMods: { mpPct: 25, mpRegen: 6, magicPct: 18 }
  },
  {
    id: "tr_architect_abs", ico: "👑", name: "Испытание V: Абсолют Архитектора",
    rule: "Двухфазный Аватар Архитектора (+40% к мощи, иммунитет к случайному стану — только Пробитие Стойки)!",
    reqPow: 19000,
    waves: [
      { name: "👑 Фаза 1/2: Статуя Абсолюта",          rank: "SS", hp: 720000,  atk: 3800, def: 1750, poise: 1150 },
      { name: "👑 Фаза 2/2: Истинный Архитектор",      rank: "SS", hp: 1050000, atk: 4950, def: 2250, poise: 1450 }
    ],
    reward: { ess: 1350, crys: 110, gold: 160000, boxes: 6, titleId: "t_trial_absolute", auraTxt: "+20% атак/магии, +20% ОЗ, +100 Защ., +25% Золота" },
    auraMods: { atkPct: 20, magicPct: 20, hpPct: 20, def: 100, goldPct: 25 }
  }
];

// Регистрируем новые титулы Этапа 5 в SL.data.titles
(function() {
  SL.data.titles = SL.data.titles || {};
  var newTitles = {
    t_demon_tower_50:  { id: "t_demon_tower_50",  name: "Покоритель Замка Демонов (50 эт.)", mods: { atkPct: 14, magicPct: 14, hpPct: 12 }, desc: "Пройдено 50 этажей Башни Демонов (+14% атак/магии, +12% ОЗ)." },
    t_demon_tower_100: { id: "t_demon_tower_100", name: "Владыка Башни Демонов (100 эт.)",   mods: { atkPct: 26, magicPct: 26, hpPct: 22, crit: 12, goldPct: 20 }, desc: "Покорены ВСЕ 100 этажей Башни Демонов (+26% атак/магии, +22% ОЗ, +12% крита, +20% 🪙)!" },
    t_world_boss_top:  { id: "t_world_boss_top",  name: "Защитник Планеты (Топ-1 Рейда)",    mods: { atkPct: 18, magicPct: 18, def: 60, hpPct: 15 }, desc: "Занято 1-е место по вкладу против Еженедельного Мирового Босса S+!" },
    t_trial_blood:     { id: "t_trial_blood",     name: "Железная Кровь",                    mods: { atkPct: 8, hpPct: 10 }, desc: "Пройдено Испытание «Клятва Крови» без отхила." },
    t_trial_legion:    { id: "t_trial_legion",    name: "Армия в Одном Лице",                mods: { atkPct: 10, crit: 6 }, desc: "Пройдено Испытание «Один против Легиона» (3 босса соло)." },
    t_trial_edge:      { id: "t_trial_edge",      name: "Танцующий со Смертью",              mods: { dodge: 8, crit: 10 }, desc: "Пройдено Испытание «1 ОЗ»." },
    t_trial_mana:      { id: "t_trial_mana",      name: "Повелитель Пустоты",                mods: { magicPct: 14, mpPct: 16 }, desc: "Пройдено Испытание «Тишина Маны»." },
    t_trial_absolute:  { id: "t_trial_absolute",  name: "Наследник Абсолюта",                mods: { atkPct: 16, magicPct: 16, hpPct: 16, def: 70 }, desc: "Повержен Истинный Аватар Архитектора!" }
  };
  Object.keys(newTitles).forEach(function(k) { SL.data.titles[k] = newTitles[k]; });
})();

SL.core.endgameV144 = {
  hubSubTab: "tower", // tower | worldboss | sets | trials

  ensureFields: function(s) {
    if (!s) return null;
    if (!s.eg144 || typeof s.eg144 !== "object") {
      s.eg144 = {
        towerFloor: 0,           // 0..100 (макс. пройденный этаж)
        towerClaimed: [],        // [10, 20, ...]
        wbLastWeek: -1,          // Math.floor((s.day - 1) / 7)
        wbClears: 0,
        wbLastRank: null,
        trialsCleared: []        // ["tr_blood_oath", ...]
      };
    }
    if (!Array.isArray(s.eg144.towerClaimed)) s.eg144.towerClaimed = [];
    if (!Array.isArray(s.eg144.trialsCleared)) s.eg144.trialsCleared = [];
    return s.eg144;
  },

  // ==========================================
  // 1. РАСЧЁТ АКТИВНЫХ СЕТОВ ЭКИПИРОВКИ (2 / 3 / 5)
  // ==========================================
  getEquippedIds: function(s) {
    if (!s) return [];
    return [s.weaponId, s.armorId, s.ringId, s.amuletId, s.runeId].filter(function(id) {
      return id && id !== "w_none" && id !== "a_none";
    });
  },

  getActiveSets: function(s) {
    var eqIds = this.getEquippedIds(s);
    var out = [];
    (SL.data.equipSets144 || []).forEach(function(setDef) {
      var matched = eqIds.filter(function(id) {
        if (typeof setDef.matchFn === "function") return setDef.matchFn(id);
        return Array.isArray(setDef.ids) && setDef.ids.indexOf(id) !== -1;
      });
      var cnt = matched.length;
      if (cnt > 0) {
        var activeMods = {};
        function merge(m) {
          if (!m) return;
          Object.keys(m).forEach(function(k) { activeMods[k] = (activeMods[k] || 0) + m[k]; });
        }
        if (cnt >= 2) merge(setDef.b2.mods);
        if (cnt >= 3) merge(setDef.b3.mods);
        if (cnt >= 5) merge(setDef.b5.mods);
        out.push({ def: setDef, count: cnt, activeMods: activeMods });
      }
    });
    return out;
  },

  getCombinedSetAndTrialMods: function(s) {
    var m = {
      atkPct: 0, magicPct: 0, hpPct: 0, mpPct: 0, def: 0, crit: 0, dodge: 0, goldPct: 0,
      lifesteal: 0, manaShield: 0, intDefPct: 0, mpRegen: 0,
      bossDmgPct: 0, critDmgPct: 0, bleedDmgPct: 0, shockOnHit: 0, startBarrierPct: 0
    };
    if (!s) return m;
    this.ensureFields(s);

    // 1. Сеты экипировки
    this.getActiveSets(s).forEach(function(st) {
      Object.keys(st.activeMods).forEach(function(k) {
        if (typeof m[k] === "number") m[k] += st.activeMods[k];
      });
    });

    // 2. Перманентные ауры пройденных Испытаний Пробуждения
    (s.eg144.trialsCleared || []).forEach(function(tid) {
      var tr = (SL.data.awakeningTrials144 || []).find(function(x) { return x.id === tid; });
      if (!tr || !tr.auraMods) return;
      Object.keys(tr.auraMods).forEach(function(k) {
        if (typeof m[k] === "number") m[k] += tr.auraMods[k];
      });
    });
    return m;
  },

  // ==========================================
  // 2. 🏰 БАШНЯ ДЕМОНОВ (100 ЭТАЖЕЙ)
  // ==========================================
  getTowerFloorStats: function(fl, ng) {
    var ngM = 1 + (ng || 0) * 0.45;
    var bossDef = SL.data.demonTowerBosses144[fl];
    if (bossDef) {
      return {
        isBossFloor: true,
        name: bossDef.ico + " [Эт." + fl + "/100] " + bossDef.name,
        rank: bossDef.rank,
        hp: Math.round(bossDef.hp * ngM),
        atk: Math.round(bossDef.atk * (1 + (ng || 0) * 0.35)),
        def: Math.round(bossDef.def * (1 + (ng || 0) * 0.30)),
        poise: bossDef.poise,
        ess: bossDef.ess, crys: bossDef.crys, gold: bossDef.gold, won: bossDef.won,
        box: bossDef.box || 0, title: bossDef.title || null,
        recPow: Math.round(1200 + fl * fl * 2.4)
      };
    }
    var scale = Math.pow(1.045, fl) * ngM;
    var mobs = ["Демон-Страж", "Огненный Бес-Рыцарь", "Адский Гончий", "Палач Клана Радис", "Рыцарь Багрового Пепла", "Демонический Архимаг"];
    var nm = mobs[fl % mobs.length];
    return {
      isBossFloor: false,
      name: "🔥 [Башня Эт." + fl + "/100] " + nm,
      rank: fl >= 70 ? "SS" : (fl >= 40 ? "S" : (fl >= 20 ? "A" : "B")),
      hp: Math.round(9500 * scale),
      atk: Math.round(210 * Math.pow(1.033, fl) * (1 + (ng || 0) * 0.35)),
      def: Math.round(95 * Math.pow(1.033, fl) * (1 + (ng || 0) * 0.30)),
      poise: Math.round(220 + fl * 9),
      ess: Math.round(8 + fl * 1.4),
      crys: Math.max(2, Math.round(2 + fl * 0.25)),
      gold: Math.round(700 + fl * 240),
      won: Math.round(140000 + fl * 45000),
      box: 0, title: null,
      recPow: Math.round(900 + fl * fl * 1.8)
    };
  },

  startDemonTowerFloor: function(floorNum, isFarm) {
    var s = SL.core.state.run; if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Башня Демонов")) return;
    this.ensureFields(s);
    if (s.currentGate || s.combat) { SL.ui.toast("Заверши текущие Врата или бой!", "danger"); return; }
    var fl = Math.max(1, Math.min(100, floorNum || (s.eg144.towerFloor + 1)));
    var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
    var st = this.getTowerFloorStats(fl, ng);

    var mates = (SL.core.world.getPartyMembers ? SL.core.world.getPartyMembers() : []).filter(function(h) { return h && !h.isDead; }).map(function(h) {
      return {
        id: h.id, name: h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey || "fighter",
        trait: h.trait, traitKey: h.traitKey || "brave", power: h.power, hp: h.hp, maxHp: h.hp,
        atk: h.atk, def: h.def, crit: h.crit, lootShare: 0, relation: h.relation || 0, isRandom: false, alive: true
      };
    });

    s.currentGate = { id: "dtower_" + fl, isCrisis: true, rank: st.rank, district: "🏰 БАШНЯ ДЕМОНОВ • ЭТ." + fl, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: mates, lootGold: 0, lootStones: 0 };
    SL.core.state.recalcDerived(false);
    s.combat = {
      mode: "gate", isBoss: true, isDemonTower144: true, towerFloor: fl, towerIsFarm: !!isFarm,
      towerReward: st, drainResist130: st.isBossFloor ? 0.50 : 0.30,
      enemy: {
        id: "dt_en_" + fl, name: st.name, baseName: st.name, rank: st.rank,
        hp: st.hp, maxHp: st.hp, atk: st.atk, baseAtk: st.atk, def: st.def, crit: 24 + Math.floor(fl / 8),
        gold: st.gold, won: st.won, exp: Math.round(1200 + fl * 280), stones: 10 + Math.floor(fl / 2),
        isHorde: false, count: 1, maxCount: 1, poise: st.poise, maxPoise: st.poise, brokenTurns: 0,
        telegraph: "Пламя Замка Демонов сгущается для сокрушительного удара!", specialMult: st.isBossFloor ? 2.2 : 1.95,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🏰 БАШНЯ ДЕМОНОВ • ЭТАЖ " + fl + "/100! " + (st.isBossFloor ? "⚠️ ХРАНИТЕЛЬ ДЕСЯТКА ЭТАЖЕЙ!" : "Прорвись к вершине!") }]
    };
    if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
    SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
  },

  quickClimbToNextBoss: function() {
    var s = SL.core.state.run; if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Башня Демонов")) return;
    this.ensureFields(s);
    if (SL.core.balance130) SL.core.balance130.ensureFields(s);
    var cur = s.eg144.towerFloor || 0;
    if (cur >= 100) { SL.ui.toast("Башня Демонов (100/100) уже покорена!", "gold"); return; }
    var nextBoss = Math.min(100, (Math.floor(cur / 10) + 1) * 10);
    var stopAt = nextBoss - 1;
    if (cur >= stopAt) {
      SL.ui.toast("Следующий этаж " + nextBoss + " — Босс! Брось ему вызов в бою!", "gold");
      return;
    }
    var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
    var reqPow = Math.round(this.getTowerFloorStats(stopAt, ng).recPow * 1.45);
    var myP = SL.core.state.getPowerRating();
    if (myP < reqPow) {
      SL.ui.toast("Для быстрого подъёма до Эт." + stopAt + " нужна Мощь ≥ " + reqPow.toLocaleString("ru-RU") + "!", "danger");
      return;
    }
    var sumEss = 0, sumCrys = 0, sumGold = 0, sumWon = 0, skipped = 0;
    for (var fl = cur + 1; fl <= stopAt; fl++) {
      var st = this.getTowerFloorStats(fl, ng);
      sumEss += st.ess; sumCrys += st.crys; sumGold += st.gold; sumWon += st.won; skipped += 1;
    }
    s.eg144.towerFloor = stopAt;
    s.gold += sumGold; s.won += sumWon;
    s.bal130.riftEssence += sumEss; s.bal130.reforgeCrystals += sumCrys;
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.core.state.addLog("sys", "⚡ [БЫСТРЫЙ ПОДЪЁМ БАШНИ] Пройдено " + skipped + " эт. до Эт." + stopAt + "! +" + sumEss + " ✦, +" + sumCrys + " 💎, +" + sumGold.toLocaleString("ru-RU") + " 🪙!");
    SL.ui.toast("⚡ Подъём до Эт." + stopAt + ": +" + sumEss + " ✦, +" + sumCrys + " 💎!", "gold");
    SL.core.state.saveRun();
    this.openLateGameHub("tower");
  },

  // ==========================================
  // 3. 🌍 ЕЖЕНЕДЕЛЬНЫЕ МИРОВЫЕ БОССЫ S+
  // ==========================================
  getWeeklyBossInfo: function(s) {
    var weekIdx = Math.floor(((s ? s.day : 1) - 1) / 7);
    var boss = SL.data.worldBosses144[weekIdx % SL.data.worldBosses144.length];
    var eg = this.ensureFields(s);
    var doneThisWeek = eg && eg.wbLastWeek === weekIdx;
    var daysLeft = 7 - (((s ? s.day : 1) - 1) % 7);
    return { weekIdx: weekIdx, boss: boss, doneThisWeek: doneThisWeek, daysLeft: daysLeft };
  },

  startWeeklyWorldBoss: function() {
    var s = SL.core.state.run; if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Мировой Босс")) return;
    this.ensureFields(s);
    if (s.currentGate || s.combat) { SL.ui.toast("Заверши текущие Врата или бой!", "danger"); return; }
    var info = this.getWeeklyBossInfo(s);
    if (info.doneThisWeek) {
      SL.ui.toast("Мировой Босс этой недели уже повержен! Следующий через " + info.daysLeft + " дн.", "warn");
      return;
    }
    var b = info.boss;
    var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
    var ngM = 1 + ng * 0.45;
    var hp = Math.round(b.hp * ngM);

    // Вклад Моей Гильдии: начальный арт-удар состава гильдии по Мировому Боссу!
    var guildStrike = 0;
    if (s.guild && SL.core.guildLife142 && SL.core.guildLife142.getTotalGuildPower) {
      var gp = SL.core.guildLife142.getTotalGuildPower(s);
      guildStrike = Math.min(Math.round(hp * 0.24), Math.round(gp * 6.5));
    }

    var mates = (SL.core.world.getPartyMembers ? SL.core.world.getPartyMembers() : []).filter(function(h) { return h && !h.isDead; }).map(function(h) {
      return {
        id: h.id, name: h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey || "fighter",
        trait: h.trait, traitKey: h.traitKey || "brave", power: h.power, hp: h.hp, maxHp: h.hp,
        atk: h.atk, def: h.def, crit: h.crit, lootShare: 0, relation: h.relation || 0, isRandom: false, alive: true
      };
    });

    s.currentGate = { id: "wb_" + b.id, isCrisis: true, rank: "SS", district: "🌍 МИРОВОЙ БОСС: " + b.name, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: mates, lootGold: 0, lootStones: 0 };
    SL.core.state.recalcDerived(false);
    s.combat = {
      mode: "gate", isBoss: true, isWorldBoss144: true, wbWeekIdx: info.weekIdx, wbObj: b,
      wbGuildDmg: guildStrike, wbTotalPlayerDmg: guildStrike, drainResist130: 0.65,
      enemy: {
        id: b.id, name: b.ico + " " + b.name, baseName: b.name, rank: b.rank,
        hp: Math.max(1000, hp - guildStrike), maxHp: hp,
        atk: Math.round(b.atk * (1 + ng * 0.35)), baseAtk: Math.round(b.atk * (1 + ng * 0.35)),
        def: Math.round(b.def * (1 + ng * 0.30)), crit: 32,
        gold: b.gold, won: b.won, exp: 25000, stones: 120,
        isHorde: false, count: 1, maxCount: 1, poise: b.poise, maxPoise: b.poise, brokenTurns: 0,
        telegraph: b.telegraph, specialMult: b.specialMult, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [
        { type: "sys", text: "🌍 ЕЖЕНЕДЕЛЬНОЕ МИРОВОЕ ВТОРЖЕНИЕ: " + b.ico + " " + b.name + "!" }
      ].concat(guildStrike > 0 ? [{ type: "good", text: "👑 [ЗАЛП ТВОЕЙ ГИЛЬДИИ «" + s.guild.name + "»] Твой состав нанёс -" + guildStrike.toLocaleString("ru-RU") + " ОЗ вклада на старте!" }] : [])
    };
    if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
    SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
  },

  finishWorldBossRaid: function(s, c, defeatedBoss) {
    this.ensureFields(s);
    if (SL.core.balance130) SL.core.balance130.ensureFields(s);
    var b = c.wbObj || SL.data.worldBosses144[0];
    var dealt = Math.max(0, (c.enemy.maxHp - Math.max(0, c.enemy.hp)));
    var guildBonus = c.wbGuildDmg || 0;
    var myScore = Math.round(dealt + guildBonus * 0.6);

    // Таблица вклада мировых гильдий
    var rivals = [
      { name: "🇺🇸 Гильдия «Падальщики»", score: Math.round(c.enemy.maxHp * 0.88) },
      { name: "🇨🇳 Бюро Семи Звёзд",       score: Math.round(c.enemy.maxHp * 0.76) },
      { name: "🇰🇷 Гильдия «Охотники»",     score: Math.round(c.enemy.maxHp * 0.58) },
      { name: "🇯🇵 «Обнажённый Меч»",       score: Math.round(c.enemy.maxHp * 0.46) },
      { name: "🇩🇪 Гильдия «Рихтер»",       score: Math.round(c.enemy.maxHp * 0.34) },
      { name: "🇰🇷 Гильдия «Белый Тигр»",   score: Math.round(c.enemy.maxHp * 0.22) }
    ];
    var myLabel = s.guild ? ("👑 " + s.guild.name + " (Твоя)") : ("★ " + s.name + " (Соло)");
    rivals.push({ name: myLabel, score: myScore, isPlayer: true });
    rivals.sort(function(x, y) { return y.score - x.score; });
    var place = rivals.findIndex(function(x) { return x.isPlayer; }) + 1;

    var mult = defeatedBoss ? (place === 1 ? 1.45 : (place <= 3 ? 1.15 : 1.0)) : Math.max(0.25, Math.min(0.75, dealt / Math.max(1, c.enemy.maxHp)));
    var essG = Math.round(b.ess * mult);
    var crysG = Math.round(b.crys * mult);
    var goldG = Math.round(b.gold * mult);
    var wonG = Math.round((b.won * mult) / 1000) * 1000;
    var boxG = defeatedBoss ? (place === 1 ? 3 : (place <= 3 ? 2 : 1)) : 0;

    s.eg144.wbLastWeek = c.wbWeekIdx;
    s.eg144.wbLastRank = place;
    if (defeatedBoss) s.eg144.wbClears = (s.eg144.wbClears || 0) + 1;

    s.gold += goldG; s.won += wonG;
    s.bal130.riftEssence += essG; s.bal130.reforgeCrystals += crysG;
    if (boxG > 0) {
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + boxG;
    }
    if (s.guild) s.guild.prestige = (s.guild.prestige || 0) + (place === 1 ? 850 : (place <= 3 ? 450 : 220));
    if (defeatedBoss && place === 1 && SL.core.endgame) SL.core.endgame.awardTitle("t_world_boss_top");

    s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
    if (!defeatedBoss) s.hp = Math.max(20, Math.floor(s.maxHp * 0.35));
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🌍 [МИРОВОЙ БОСС • #" + place + " МЕСТО] " + b.name + ": +" + essG + " ✦, +" + crysG + " 💎, +" + goldG.toLocaleString("ru-RU") + " 🪙" + (boxG ? ", +" + boxG + " 🎁!" : "!"));
    SL.core.state.saveRun(); SL.ui.render();

    var boardHtml = rivals.map(function(r, i) {
      return '<div class="row-between" style="font-size:11.5px;padding:3px 6px;border-radius:6px;' + (r.isPlayer ? 'background:rgba(251,191,36,0.16);border:1px solid var(--gold);font-weight:900;' : '') + '"><span>#' + (i + 1) + ' ' + r.name + '</span><b class="txt-accent">' + r.score.toLocaleString("ru-RU") + '</b></div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🌍 ИТОГИ МИРОВОГО РЕЙДА • #' + place + ' МЕСТО ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet" style="text-align:center;"><b>' + (defeatedBoss ? "🏆 МИРОВОЙ БОСС ПОВЕРЖЕН!" : "⚔️ ВКЛАД ЗАСЧИТАН (ОТСТУПЛЕНИЕ)") + '</b><div class="txt-dim" style="font-size:11.5px;">' + b.ico + ' ' + b.name + '</div></div>' +
        '<div class="card stack" style="gap:4px;">' + boardHtml + '</div>' +
        '<div class="card row-between" style="font-size:12px;"><b class="txt-gold">+' + essG + ' ✦</b><b class="txt-accent">+' + crysG + ' 💎</b><b class="txt-success">+' + goldG.toLocaleString("ru-RU") + ' 🪙</b>' + (boxG ? '<b class="txt-violet">+' + boxG + ' 🎁</b>' : '') + '</div>' +
        '<button class="btn btn-gold" onclick="SL.ui.closeModal()">Забрать награду</button>' +
      '</div>'
    );
  },

  // ==========================================
  // 4. 🔥 ИСПЫТАНИЯ ПРОБУЖДЕНИЯ (ЧЕЛЛЕНДЖИ)
  // ==========================================
  startTrial: function(trialId) {
    var s = SL.core.state.run; if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Испытания Пробуждения")) return;
    this.ensureFields(s);
    if (s.currentGate || s.combat) { SL.ui.toast("Заверши текущие Врата или бой!", "danger"); return; }
    var tr = (SL.data.awakeningTrials144 || []).find(function(x) { return x.id === trialId; });
    if (!tr) return;

    var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
    var ngM = 1 + ng * 0.40;
    var firstSpec = tr.waves ? tr.waves[0] : tr.enemy;
    var hp = Math.round(firstSpec.hp * ngM);

    var soloOnly = (tr.id === "tr_solo_legion" || tr.id === "tr_one_hp");
    var mates = soloOnly ? [] : (SL.core.world.getPartyMembers ? SL.core.world.getPartyMembers() : []).filter(function(h) { return h && !h.isDead; }).map(function(h) {
      return {
        id: h.id, name: h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey || "fighter",
        trait: h.trait, traitKey: h.traitKey || "brave", power: h.power, hp: h.hp, maxHp: h.hp,
        atk: h.atk, def: h.def, crit: h.crit, lootShare: 0, relation: h.relation || 0, isRandom: false, alive: true
      };
    });

    s.currentGate = { id: "trial_" + tr.id, isCrisis: true, rank: "SS", district: "🔥 ИСПЫТАНИЕ: " + tr.name, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: mates, lootGold: 0, lootStones: 0 };
    SL.core.state.recalcDerived(false);
    if (tr.id === "tr_one_hp") {
      s.hp = 1;
    }

    s.combat = {
      mode: "gate", isBoss: true, isTrial144: true, trialId: tr.id, trialWaveIdx: 0,
      isRift130: (tr.id === "tr_architect_abs"), // включает иммунитет к случайному стану
      drainResist130: (tr.id === "tr_blood_oath" || tr.id === "tr_one_hp") ? 1.0 : 0.45,
      blightTurns130: (tr.id === "tr_blood_oath" || tr.id === "tr_one_hp") ? 99 : 0,
      enemy: {
        id: "tr_en_" + tr.id + "_0", name: firstSpec.name, baseName: firstSpec.name, rank: firstSpec.rank || "SS",
        hp: hp, maxHp: hp, atk: Math.round(firstSpec.atk * (1 + ng * 0.30)), baseAtk: Math.round(firstSpec.atk * (1 + ng * 0.30)),
        def: Math.round(firstSpec.def * (1 + ng * 0.25)), crit: 28,
        gold: 10000, won: 2000000, exp: 15000, stones: 50,
        isHorde: false, count: 1, maxCount: 1, poise: firstSpec.poise || 600, maxPoise: firstSpec.poise || 600, brokenTurns: 0,
        telegraph: "Испытание Пробуждения проверяет твои пределы!", specialMult: 2.25,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🔥 [" + tr.name.toUpperCase() + "] Правило: " + tr.rule }]
    };
    if (tr.id === "tr_one_hp") {
      s.combat.dodgeNext = true; // 1-й ход стартовое уклонение, чтобы дать шанс на тактику!
      s.combat.log.push({ type: "good", text: "💀 [1 ОЗ ВЫЗОВ] Твой урон ×2.0, на 1-й ход дано Уклонение!" });
    }
    if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
    SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
  },

  // ==========================================
  // 5. ЕДИНЫЙ ХАБ БОЛЬШОГО ЛЕЙТ-ГЕЙМА v1.4.4
  // ==========================================
  openLateGameHub: function(tab) {
    var s = SL.core.state.run; if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Большой Лейт-Гейм")) return;
    this.ensureFields(s);
    if (SL.core.balance130) SL.core.balance130.ensureFields(s);
    if (SL.core.endgame130) SL.core.endgame130.ensureFields(s);
    if (tab) this.hubSubTab = tab;

    var eg = s.eg144;
    var t = this.hubSubTab || "tower";
    var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;

    var tabsHtml = [
      { id: "tower",     lbl: "🏰 Башня (" + eg.towerFloor + "/100)" },
      { id: "worldboss", lbl: "🌍 Мир-Босс" },
      { id: "sets",      lbl: "🛡️ Сеты (" + this.getActiveSets(s).filter(function(x){return x.count>=2;}).length + ")" },
      { id: "trials",    lbl: "🔥 Испытания (" + eg.trialsCleared.length + "/5)" }
    ].map(function(tb) {
      return '<button class="chip ' + (t === tb.id ? "active" : "") + '" onclick="SL.core.endgameV144.openLateGameHub(\'' + tb.id + '\')">' + tb.lbl + '</button>';
    }).join("");

    var body = "";

    if (t === "tower") {
      var curFl = eg.towerFloor || 0;
      var nextFl = Math.min(100, curFl + 1);
      var stNext = this.getTowerFloorStats(nextFl, ng);
      var nextBossFl = Math.min(100, (Math.floor(curFl / 10) + 1) * 10);
      var canQuick = curFl < (nextBossFl - 1);

      var bossGrid = [10,20,30,40,50,60,70,80,90,100].map(function(bf) {
        var b = SL.data.demonTowerBosses144[bf];
        var cleared = curFl >= bf;
        return '<div class="card row-between" style="font-size:11.5px;padding:6px 8px;' + (cleared ? 'border-color:rgba(16,185,129,0.5);' : 'opacity:0.82;') + '">' +
          '<div><b>' + b.ico + ' Эт.' + bf + ': ' + b.name + '</b>' +
          '<div class="txt-dim" style="font-size:10.5px;">+' + b.ess + '✦ • +' + b.crys + '💎 • +' + b.gold.toLocaleString("ru-RU") + '🪙' + (b.box ? ' • +' + b.box + '🎁' : '') + '</div></div>' +
          (cleared
            ? '<button class="btn btn-ghost" style="width:auto;padding:4px 8px;font-size:10.5px;" onclick="SL.core.endgameV144.startDemonTowerFloor(' + bf + ',true)">🔁 Фарм</button>'
            : '<span class="pill">🔒 Эт.' + bf + '</span>') +
        '</div>';
      }).join("");

      body =
        '<div class="card card-violet stack" style="gap:6px;">' +
          '<div class="row-between"><b>🏰 Башня Демонов (100 Этажей)</b><span class="pill pill-gold">Пройдено: ' + curFl + '/100</span></div>' +
          '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-poise" style="width:' + curFl + '%"></div></div>' +
          '<div class="txt-dim" style="font-size:11px;">Канонический штурм Замка Демонов! Боссы на каждом 10-м этаже, уникальные титулы на Эт.50 и Эт.100.</div>' +
          (curFl < 100
            ? '<div class="grid-2">' +
                '<button class="btn btn-violet" onclick="SL.core.endgameV144.startDemonTowerFloor(' + nextFl + ',false)">⚔️ Штурм Эт.' + nextFl + (stNext.isBossFloor ? ' (БОСС!)' : '') + '</button>' +
                '<button class="btn btn-gold" ' + (canQuick ? '' : 'disabled') + ' onclick="SL.core.endgameV144.quickClimbToNextBoss()">⚡ Быстрый подъём → Эт.' + (nextBossFl - 1) + '</button>' +
              '</div>'
            : '<div class="txt-gold" style="text-align:center;font-weight:900;">👑 ВСЕ 100 ЭТАЖЕЙ БАШНИ ДЕМОНОВ ПОКОРЕНЫ!</div>') +
        '</div>' +
        '<div style="font-size:12px;font-weight:800;color:#fda4af;">🔥 Боссы Десятков Этажей</div>' +
        '<div class="stack" style="gap:5px;">' + bossGrid + '</div>';

    } else if (t === "worldboss") {
      var wbInfo = this.getWeeklyBossInfo(s);
      var b = wbInfo.boss;
      var gPow = (s.guild && SL.core.guildLife142 && SL.core.guildLife142.getTotalGuildPower) ? SL.core.guildLife142.getTotalGuildPower(s) : 0;
      body =
        '<div class="card card-violet stack" style="gap:6px;border-color:var(--gold);">' +
          '<div class="row-between"><b>' + b.ico + ' ' + b.name + '</b><span class="pill pill-danger">⏳ ' + wbInfo.daysLeft + ' дн. до смены</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + b.title + ' • Еженедельный рейд гильдий планеты (таблица вклада Топ-7, за Топ-1 — ×1.45 наград и 3 🎁 Лут-бокса!).</div>' +
          '<div class="row-between" style="font-size:11.5px;"><span>ОЗ: <b class="txt-danger">' + Math.round(b.hp * (1 + ng * 0.45)).toLocaleString("ru-RU") + '</b> • АТК <b>' + b.atk + '</b></span><span class="txt-gold">+' + b.ess + ' ✦ • +' + b.crys + ' 💎</span></div>' +
          (s.guild ? '<div class="txt-success" style="font-size:11.5px;">👑 Твоя гильдия «' + s.guild.name + '» (Мощь ' + gPow.toLocaleString("ru-RU") + ') нанесёт стартовый арт-удар!</div>' : '<div class="txt-dim" style="font-size:11px;">Совет: с собственной Гильдией твой вклад в рейд значительно выше!</div>') +
          '<button class="btn ' + (wbInfo.doneThisWeek ? "btn-ghost" : "btn-danger") + '" ' + (wbInfo.doneThisWeek ? "disabled" : "") + ' onclick="SL.core.endgameV144.startWeeklyWorldBoss()">' +
            (wbInfo.doneThisWeek ? ("✔ Пройдено на этой неделе (#" + (eg.wbLastRank || 1) + " место • новый через " + wbInfo.daysLeft + " дн.)") : "🌍 ВСТУПИТЬ В МИРОВОЙ РЕЙД S+") +
          '</button>' +
        '</div>' +
        '<div class="card row-between" style="font-size:11.5px;"><span>Всего мировых рейдов пройдено:</span><b class="txt-gold">' + (eg.wbClears || 0) + '</b></div>';

    } else if (t === "sets") {
      var activeMap = {};
      this.getActiveSets(s).forEach(function(st) { activeMap[st.def.id] = st.count; });
      body = '<div class="txt-dim" style="font-size:11.5px;">Надевай 2, 3 или 5 предметов одного комплекта (Оружие, Броня, Кольцо, Амулет, Руна) для мощнейших Сет-Бонусов поверх базовых капов!</div>' +
        SL.data.equipSets144.map(function(sd) {
          var cnt = activeMap[sd.id] || 0;
          return '<div class="card stack" style="gap:4px;' + (cnt >= 2 ? 'border-color:var(--gold);background:rgba(251,191,36,0.06);' : '') + '">' +
            '<div class="row-between"><b>' + sd.ico + ' ' + sd.name + '</b><span class="pill ' + (cnt >= 2 ? "pill-gold" : "") + '">' + cnt + '/5 надето</span></div>' +
            '<div class="txt-dim" style="font-size:10.5px;">' + sd.hint + '</div>' +
            '<div style="font-size:11px;color:' + (cnt >= 2 ? "#6ee7b7" : "#94a3b8") + ';"><b>(2)</b> ' + sd.b2.desc + '</div>' +
            '<div style="font-size:11px;color:' + (cnt >= 3 ? "#6ee7b7" : "#94a3b8") + ';"><b>(3)</b> ' + sd.b3.desc + '</div>' +
            '<div style="font-size:11px;color:' + (cnt >= 5 ? "#fde047" : "#94a3b8") + ';"><b>(5)</b> ' + sd.b5.desc + '</div>' +
          '</div>';
        }).join("");

    } else if (t === "trials") {
      body = '<div class="txt-dim" style="font-size:11.5px;">Особые испытания с жёсткими правилами. Каждое пройденное испытание навсегда даёт <b>Ауру Пробуждения</b>, Титул и Лут-боксы! Поражение нелетально.</div>' +
        SL.data.awakeningTrials144.map(function(tr) {
          var done = eg.trialsCleared.indexOf(tr.id) !== -1;
          return '<div class="card stack" style="gap:5px;' + (done ? 'border-color:var(--success);' : 'border-color:rgba(244,63,94,0.45);') + '">' +
            '<div class="row-between"><b>' + tr.ico + ' ' + tr.name + '</b><span class="pill ' + (done ? "pill-gold" : "pill-danger") + '">' + (done ? "✔ ПРОЙДЕНО" : ("Мощь ~" + tr.reqPow.toLocaleString("ru-RU"))) + '</span></div>' +
            '<div style="font-size:11px;color:#fda4af;">⚠ ' + tr.rule + '</div>' +
            '<div style="font-size:11px;color:#6ee7b7;">✦ Аура навсегда: <b>' + tr.reward.auraTxt + '</b></div>' +
            '<div class="txt-dim" style="font-size:10.5px;">1-я награда: +' + tr.reward.ess + ' ✦ • +' + tr.reward.crys + ' 💎 • +' + tr.reward.gold.toLocaleString("ru-RU") + ' 🪙 • +' + tr.reward.boxes + ' 🎁</div>' +
            '<button class="btn ' + (done ? "btn-ghost" : "btn-danger") + '" style="padding:6px;font-size:11.5px;" onclick="SL.core.endgameV144.startTrial(\'' + tr.id + '\')">' + (done ? "🔁 Перепройти (тренировка)" : "🔥 Принять Испытание") + '</button>' +
          '</div>';
        }).join("");
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🏰 БОЛЬШОЙ ЛЕЙТ-ГЕЙМ: БАШНЯ, РЕЙДЫ И СЕТЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:11.5px;"><span>✦ Эссенция: <b class="txt-gold">' + (s.bal130 ? s.bal130.riftEssence : 0) + '</b> • 💎 ' + (s.bal130 ? s.bal130.reforgeCrystals : 0) + '</span><button class="btn btn-violet" style="width:auto;padding:3px 8px;font-size:10.5px;" onclick="SL.core.endgame130.openEndgameHubModal()">🌌 Бездна / NG+ ▸</button></div>' +
        '<div class="chip-row">' + tabsHtml + '</div>' +
        body +
      '</div>'
    );
  }
};

// ==========================================
// 6. ИНТЕГРАЦИЯ ЭТАПА 5 (v1.4.4) В БОЁВКУ, ПАССИВКИ, ПРОФИЛЬ И МИР
// ==========================================
(function() {
  // 6а. Бонусы Сетов Экипировки + Аур Испытаний Пробуждения (работают ПОВЕРХ базового капа пассивок!)
  var origPass144 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass144.call(this);
    var s = this.run;
    if (!s || !p) return p;
    var bonus = SL.core.endgameV144.getCombinedSetAndTrialMods(s);
    p.atkPct = (p.atkPct || 0) + bonus.atkPct;
    p.magicPct = (p.magicPct || 0) + bonus.magicPct;
    p.hpPct = (p.hpPct || 0) + bonus.hpPct;
    p.mpPct = (p.mpPct || 0) + bonus.mpPct;
    p.def = (p.def || 0) + bonus.def;
    p.crit = Math.min(92, (p.crit || 0) + bonus.crit);
    p.dodge = Math.min(54, (p.dodge || 0) + bonus.dodge);
    p.goldPct = (p.goldPct || 0) + bonus.goldPct;
    p.lifesteal = Math.min(0.36, (p.lifesteal || 0) + bonus.lifesteal);
    p.manaShield = Math.min(58, (p.manaShield || 0) + bonus.manaShield);
    p.intDefPct = Math.min(80, (p.intDefPct || 0) + bonus.intDefPct);
    p.mpRegen = Math.min(20, (p.mpRegen || 0) + bonus.mpRegen);
    return p;
  };

  // 6б. Боевые спецэффекты Сетов (урон по Боссам/Кровотоку/Криту, Шок Барана, Барьер Архимага) + модификаторы Испытаний
  var origCalc144 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc144.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !out || out.dmg <= 0) return out;
    var bonus = SL.core.endgameV144.getCombinedSetAndTrialMods(s);

    if (bonus.bossDmgPct > 0 && (c.isBoss || c.isMonarch || c.isWorldBoss144 || c.isDemonTower144 || c.isRift130)) {
      out.dmg = Math.round(out.dmg * (1 + bonus.bossDmgPct / 100));
    }
    if (bonus.critDmgPct > 0 && out.isCrit) {
      out.dmg = Math.round(out.dmg * (1 + bonus.critDmgPct / 100));
    }
    if (bonus.bleedDmgPct > 0 && e && e.bleedTurns > 0) {
      out.dmg = Math.round(out.dmg * (1 + bonus.bleedDmgPct / 100));
    }
    if (c.isTrial144 && c.trialId === "tr_one_hp") {
      out.dmg = Math.round(out.dmg * 2.0);
    }
    if (c.isTrial144 && c.trialId === "tr_mana_silence" && out.isCrit) {
      out.dmg = Math.round(out.dmg * 1.35);
    }
    if (bonus.shockOnHit > 0 && c.tact && c.tact.statuses && Math.random() * 100 < bonus.shockOnHit) {
      c.tact.statuses.shockTurns = Math.max(c.tact.statuses.shockTurns || 0, 2);
    }
    return out;
  };

  // Стартовый Арканный Барьер (Сет Архимага 5/5) + Расход Маны ×2 в Испытании «Тишина Маны»
  var origAct144 = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c) {
      if (!c._setStartApplied144) {
        c._setStartApplied144 = true;
        var bonus = SL.core.endgameV144.getCombinedSetAndTrialMods(s);
        if (bonus.startBarrierPct > 0) {
          var bVal = Math.round(s.maxHp * bonus.startBarrierPct);
          c.arcaneBarrier = Math.max(c.arcaneBarrier || 0, bVal);
          c.arcaneBarrierTurns = Math.max(c.arcaneBarrierTurns || 0, 3);
          this.addCLog("good", "🔮 [Сет Архимага 5/5] Стартовый Арканный Барьер: +" + bVal.toLocaleString("ru-RU") + " ОЗ (3 х.)!");
        }
      }
      if (c.isTrial144 && c.trialId === "tr_mana_silence" && action === "skill" && skillId) {
        var sk = SL.core.state.findSkill(skillId);
        if (sk && sk.mpCost > 0) {
          if (s.mp < sk.mpCost * 2) {
            SL.ui.toast("🔥 Тишина Маны: нужно " + (sk.mpCost * 2) + " Маны (×2)!", "danger");
            return;
          }
          s.mp -= sk.mpCost; // ещё 1× спишет сам combat.js → итого ровно ×2!
        }
      }
    }
    return origAct144.call(this, action, skillId);
  };

  // 6в. Победа и нелетальное поражение в Башне Демонов, Мировом Боссе и Испытаниях Пробуждения!
  var origVic144 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;

    // 1. Многоволновые Испытания (Легион 3 волны, Архитектор 2 волны)
    if (s && c && c.isTrial144) {
      var tr = (SL.data.awakeningTrials144 || []).find(function(x) { return x.id === c.trialId; });
      if (tr && Array.isArray(tr.waves) && (c.trialWaveIdx || 0) < tr.waves.length - 1) {
        var spawnNextTrialWave = function() {
          c.trialWaveIdx = (c.trialWaveIdx || 0) + 1;
          var wSpec = tr.waves[c.trialWaveIdx];
          var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
          var hp2 = Math.round(wSpec.hp * (1 + ng * 0.40));
          c.enemy.id = "tr_en_" + tr.id + "_" + c.trialWaveIdx;
          c.enemy.name = wSpec.name; c.enemy.baseName = wSpec.name;
          c.enemy.hp = hp2; c.enemy.maxHp = hp2;
          c.enemy.atk = Math.round(wSpec.atk * (1 + ng * 0.30));
          c.enemy.baseAtk = c.enemy.atk;
          c.enemy.def = Math.round(wSpec.def * (1 + ng * 0.25));
          c.enemy.poise = wSpec.poise; c.enemy.maxPoise = wSpec.poise;
          c.enemy.charging = false; c.enemy.stunned = false;
          c.turn = 1;
          c._v97VicLock = false; c._v97VicLockKey = null;
          c._v87VictoryQueued = false; c._v87VicLockKey = null;
          if (tr.id !== "tr_one_hp" && tr.id !== "tr_blood_oath") {
            s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.20));
            s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.25));
          }
          SL.core.combat.addCLog("bad", "🔥 СЛЕДУЮЩАЯ ВОЛНА ИСПЫТАНИЯ: " + wSpec.name + "!");
          SL.ui.toast("🔥 Новая волна: " + wSpec.name + "!", "gold");
          SL.core.state.saveRun(); SL.ui.render();
        };
        if (SL.core.combat3 && SL.core.combat3._capturing) {
          origVic144.call(this);
          SL.core.combat3._pendingVictory = spawnNextTrialWave;
          return;
        }
        spawnNextTrialWave();
        return;
      }

      var finishTrial = function() {
        SL.core.endgameV144.ensureFields(s);
        if (SL.core.balance130) SL.core.balance130.ensureFields(s);
        var firstClear = tr && s.eg144.trialsCleared.indexOf(tr.id) === -1;
        var msg = "";
        if (tr && firstClear) {
          s.eg144.trialsCleared.push(tr.id);
          s.bal130.riftEssence += tr.reward.ess;
          s.bal130.reforgeCrystals += tr.reward.crys;
          s.gold += tr.reward.gold;
          if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
          s.systemLootboxes = (s.systemLootboxes || 0) + tr.reward.boxes;
          if (SL.core.endgame && tr.reward.titleId) SL.core.endgame.awardTitle(tr.reward.titleId);
          msg = "🔥 ИСПЫТАНИЕ ПРОЙДЕНО: " + tr.name + "! Получена Аура (" + tr.reward.auraTxt + "), +" + tr.reward.ess + " ✦, +" + tr.reward.crys + " 💎, +" + tr.reward.boxes + " 🎁!";
        } else {
          s.bal130.reforgeCrystals += 15;
          msg = "🔥 Повторная победа в испытании: +15 💎 Перековки!";
        }
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.core.state.recalcDerived(false);
        SL.core.state.addLog("sys", msg); SL.ui.toast(msg, "gold");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic144.call(this);
        SL.core.combat3._pendingVictory = finishTrial;
        return;
      }
      finishTrial();
      return;
    }

    // 2. Победа на этаже Башни Демонов
    if (s && c && c.isDemonTower144) {
      var finishTower = function() {
        SL.core.endgameV144.ensureFields(s);
        if (SL.core.balance130) SL.core.balance130.ensureFields(s);
        var fl = c.towerFloor || 1;
        var rw = c.towerReward || SL.core.endgameV144.getTowerFloorStats(fl, 0);
        var firstFloor = fl > (s.eg144.towerFloor || 0);
        var farmK = c.towerIsFarm ? 0.55 : 1.0;

        var essG = Math.round(rw.ess * farmK);
        var crysG = Math.max(1, Math.round(rw.crys * farmK));
        var goldG = Math.round(rw.gold * farmK);
        var wonG = Math.round((rw.won * farmK) / 1000) * 1000;
        var boxG = (firstFloor && rw.box) ? rw.box : 0;

        if (firstFloor) s.eg144.towerFloor = fl;
        s.gold += goldG; s.won += wonG;
        s.bal130.riftEssence += essG; s.bal130.reforgeCrystals += crysG;
        SL.core.state.addExp(Math.round(1200 + fl * 280));
        if (boxG > 0) {
          if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
          s.systemLootboxes = (s.systemLootboxes || 0) + boxG;
        }
        if (firstFloor && rw.title && SL.core.endgame) SL.core.endgame.awardTitle(rw.title);

        var msg = "🏰 Башня Демонов Эт." + fl + "/100 зачищен! +" + essG + " ✦, +" + crysG + " 💎, +" + goldG.toLocaleString("ru-RU") + " 🪙" + (boxG ? ", +" + boxG + " 🎁!" : "!");
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.core.state.addLog("sys", msg); SL.ui.toast(msg, "gold");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic144.call(this);
        SL.core.combat3._pendingVictory = finishTower;
        return;
      }
      finishTower();
      return;
    }

    // 3. Победа над Еженедельным Мировым Боссом S+
    if (s && c && c.isWorldBoss144) {
      var finishWb = function() { SL.core.endgameV144.finishWorldBossRaid(s, c, true); };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic144.call(this);
        SL.core.combat3._pendingVictory = finishWb;
        return;
      }
      finishWb();
      return;
    }

    return origVic144.call(this);
  };

  // Нелетальное поражение в Башне Демонов, Мировом Боссе и Испытаниях
  var origDef144 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (s && c && (c.isDemonTower144 || c.isWorldBoss144 || c.isTrial144)) {
      var retreat144 = function() {
        if (c.isWorldBoss144) {
          SL.core.endgameV144.finishWorldBossRaid(s, c, false);
          return;
        }
        s.hp = Math.max(20, Math.floor(s.maxHp * 0.35));
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.core.state.recalcDerived(false);
        SL.ui.toast("Отступление в Сеул (без потери сейва).", "danger");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef144.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = retreat144;
        return;
      }
      retreat144();
      return;
    }
    return origDef144.call(this, cause, repPenalty);
  };

  // 6г. Кнопка «🏰 Большой Лейт-Гейм: Башня Демонов, Мировые Боссы и Сеты» во вкладке 🌍 Мир
  var origTabWorld144 = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld144.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.uiHubs && !SL.core.uiHubs.worldView) {
      SL.core.endgameV144.ensureFields(s);
      var wb = SL.core.endgameV144.getWeeklyBossInfo(s);
      var setsCnt = SL.core.endgameV144.getActiveSets(s).filter(function(x) { return x.count >= 2; }).length;
      var row = SL.core.uiHubs.renderHubRow({
        ico: "🏰",
        title: "Башня Демонов (100 эт.), Мировые Боссы и Сеты",
        sub: "Этаж: " + s.eg144.towerFloor + "/100 • Испытания: " + s.eg144.trialsCleared.length + "/5 • Сеты: " + setsCnt + (wb.doneThisWeek ? "" : " • 🌍 РЕЙД ОТКРЫТ!"),
        badge: wb.doneThisWeek ? (s.eg144.towerFloor + "/100") : "🌍 S+ БОСС",
        badgeCls: wb.doneThisWeek ? "pill-violet" : "pill-danger",
        cls: wb.doneThisWeek ? "hub-violet" : "hub-gold",
        onclick: "SL.core.endgameV144.openLateGameHub('tower')"
      });
      var anchor = "SL.core.endgame130.openEndgameHubModal()";
      var idx = html.indexOf(anchor);
      if (idx !== -1) {
        var btnEnd = html.indexOf("</button>", idx);
        if (btnEnd !== -1) html = html.slice(0, btnEnd + 9) + row + html.slice(btnEnd + 9);
      } else {
        html = row + html;
      }
    }
    return html;
  };

  // 6д. Отображение активных Сетов Экипировки и Аур Пробуждения прямо в Профиле!
  if (SL.ui && SL.ui.viewProfile) {
    var origProf144 = SL.ui.viewProfile;
    SL.ui.viewProfile = function() {
      var html = origProf144.call(this);
      var s = SL.core.state.run;
      if (!s) return html;
      var activeSets = SL.core.endgameV144.getActiveSets(s).filter(function(x) { return x.count >= 2; });
      var eg = SL.core.endgameV144.ensureFields(s);
      if (activeSets.length || (eg && eg.trialsCleared.length)) {
        var setsLines = activeSets.map(function(st) {
          var bonuses = [];
          if (st.count >= 2) bonuses.push("(2) " + st.def.b2.desc);
          if (st.count >= 3) bonuses.push("(3) " + st.def.b3.desc);
          if (st.count >= 5) bonuses.push("(5) " + st.def.b5.desc);
          return '<div style="font-size:11px;color:#fde68a;"><b>' + st.def.ico + ' ' + st.def.name + ' (' + st.count + '/5):</b> ' + bonuses.join(" • ") + '</div>';
        }).join("");
        var auraLines = (eg.trialsCleared || []).map(function(tid) {
          var tr = (SL.data.awakeningTrials144 || []).find(function(x) { return x.id === tid; });
          return tr ? '<div style="font-size:11px;color:#6ee7b7;"><b>' + tr.ico + ' Аура «' + tr.name.replace(/^Испытание [IVX]+:\s*/, "") + '»:</b> ' + tr.reward.auraTxt + '</div>' : '';
        }).join("");
        var block = '<div class="sys-panel pad stack" style="border-color:rgba(251,191,36,0.5);">' +
          '<div class="sys-title"><span class="txt-gold">[ 🛡️ АКТИВНЫЕ СЕТЫ И АУРЫ ПРОБУЖДЕНИЯ ]</span><button class="btn-ghost" style="border:none;font-size:11px;cursor:pointer;color:var(--accent);" onclick="SL.core.endgameV144.openLateGameHub(\'sets\')">Все сеты ▸</button></div>' +
          setsLines + auraLines +
        '</div>';
        var lastDiv = html.lastIndexOf("</div>");
        if (lastDiv !== -1) html = html.slice(0, lastDiv) + block + html.slice(lastDiv);
      }
      return html;
    };
  }

  // 6е. Миграция и версия v1.4.4 (Финал 5/5)
  var origMig144 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig144.call(this, raw);
    if (s) {
      SL.core.endgameV144.ensureFields(s);
      s.version = "1.4.4";
    }
    return s;
  };
  if (SL.core && SL.core.state) SL.core.state.VERSION = "1.4.4";

  if (SL.ui && SL.ui.viewTitle) {
    var origTitle144 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle144.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.4.4 (Финал 5/5) • Башня Демонов (100 эт.), Мировые Боссы S+, Сеты и Испытания"
      );
    };
  }
})();
