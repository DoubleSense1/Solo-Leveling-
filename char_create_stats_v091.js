window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 2 (v0.9.1):
// 1. 4-ЭТАПНОЕ СОЗДАНИЕ ПЕРСОНАЖА («НОВАЯ ИГРА»):
//    Шаг 1: Имя → Шаг 2: Происхождение (8 вариантов, отображается в Статусе!) →
//    Шаг 3: Мотивация → Шаг 4: Распределение Характеристик (10 очков)
// 2. ПЕРЕРАБОТКА ХАРАКТЕРИСТИК:
//    - Ловкость (AGI): Шанс уворота % + Шанс Двойной Атаки % (живой 2-й удар в бою!)
//    - Восприятие (PER): Шанс Крита % + Крит-урон % + Поиск Скрытых Кладов во Вратах %
// 3. СКРЫТЫЕ КЛАДЫ ВО ВРАТАХ:
//    6 типов тайников, зависят от PER (обнаружение при шаге + кнопка «👁 Осмотреть зал»,
//    вскрытие с проверкой Восприятия или взлом силой!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.1";
}

// 1. 8 ПРОИСХОЖДЕНИЙ МИРА SOLO LEVELING
window.SL.data.origins = [
  {
    id: "orig_double_dungeon", ico: "🗿", name: "Выживший из Двойного Подземелья",
    tag: "Баланс / Выживание",
    desc: "Ты чудом пережил Храм Картенона и получил второе пробуждение на грани смерти.",
    bonusText: "+2 Живучести, +2 Восприятия • +15% макс. ОЗ, +12% крит-урона • Старт: 55к ₩",
    statBonus: { vit: 2, per: 2 },
    passiveMods: { hpPct: 15 },
    critDmgAdd: 12,
    startWon: 55000, startKarma: 0, startRep: 15
  },
  {
    id: "orig_seoul_student", ico: "🎓", name: "Студент Сеульского Университета",
    tag: "Магия / Мана",
    desc: "Светлый ум и блестящая память помогли тебе быстрее других понять законы маны.",
    bonusText: "+3 Интеллекта, +1 Восприятия • +14% макс. Маны, +8% маг. урона • Карма +5 • Старт: 75к ₩",
    statBonus: { int: 3, per: 1 },
    passiveMods: { mpPct: 14, magicPct: 8 },
    startWon: 75000, startKarma: 5, startRep: 10
  },
  {
    id: "orig_hongdae_fighter", ico: "🥊", name: "Уличный боец из Хондэ",
    tag: "Скорость / Двойной удар",
    desc: "Вырос в подпольных боях и ночных переулках. Бьёшь быстрее, чем враг успевает моргнуть.",
    bonusText: "+2 Силы, +2 Ловкости • +8% Двойной атаки, +5% Уворота • Карма -8 • Старт: 50к ₩",
    statBonus: { str: 2, agi: 2 },
    passiveMods: { atkPct: 6 },
    doubleAtkAdd: 8, dodgeAdd: 5,
    startWon: 50000, startKarma: -8, startRep: 0
  },
  {
    id: "orig_gangnam_heir", ico: "💎", name: "Наследник семьи из Каннама",
    tag: "Богатство / Связи",
    desc: "Элитное воспитание, связи в гильдиях и серьёзный стартовый капитал для бизнеса.",
    bonusText: "+1 Интеллекта, +1 Восприятия • Старт: 350 000 ₩, +45 Репутации • +12% Золота • Карма +8",
    statBonus: { int: 1, per: 1 },
    passiveMods: { goldPct: 12 },
    startWon: 350000, startKarma: 8, startRep: 45
  },
  {
    id: "orig_specops", ico: "🎖️", name: "Ветеран спецназа Кореи",
    tag: "Танк / Стойкость",
    desc: "Армейская дисциплина, хладнокровие под давлением и жёсткая рукопашная школа.",
    bonusText: "+2 Силы, +2 Живучести • +14 защиты, +10% физ. урона • Карма +6 • Старт: 85к ₩",
    statBonus: { str: 2, vit: 2 },
    passiveMods: { def: 14, atkPct: 10 },
    startWon: 85000, startKarma: 6, startRep: 20
  },
  {
    id: "orig_gate_stalker", ico: "🕵️", name: "Сталкер-разведчик Врат",
    tag: "Клады / Крит",
    desc: "Ещё до пробуждения ты собирал кристаллы на краю подземелий и видишь тайники за версту.",
    bonusText: "+2 Ловкости, +2 Восприятия • +16% поиска кладов во Вратах, +6% Уворота • Старт: 65к ₩",
    statBonus: { agi: 2, per: 2 },
    passiveMods: { crit: 5 },
    treasureAdd: 16, dodgeAdd: 6,
    startWon: 65000, startKarma: -4, startRep: 5
  },
  {
    id: "orig_assoc_alchemist", ico: "🧪", name: "Лаборант Ассоциации Охотников",
    tag: "Алхимия / Поддержка",
    desc: "Изучал эссенции монстров в лабораториях Сеула и пришёл во Врата с запасом сывороток.",
    bonusText: "+2 Интеллекта, +2 Живучести • Старт: 3 зелья ОЗ, 3 Маны, +50 🪙, 90к ₩ • Карма +10",
    statBonus: { int: 2, vit: 2 },
    passiveMods: { hpPct: 8, mpPct: 10 },
    startWon: 90000, startGold: 50, startPotions: true, startKarma: 10, startRep: 20
  },
  {
    id: "orig_underworld_outcast", ico: "☠️", name: "Отступник Ночного Сеула",
    tag: "Путь Тени / Банды",
    desc: "Тебя предали в первом же рейде. Теперь ты рассчитываешь только на клинок и власть улиц.",
    bonusText: "+2 Силы, +1 Ловкости, +1 Восприятия • +16% крит-урона • Старт: Карма -18, 120к ₩",
    statBonus: { str: 2, agi: 1, per: 1 },
    passiveMods: { atkPct: 8 },
    critDmgAdd: 16,
    startWon: 120000, startKarma: -18, startRep: 0
  }
];

// Резервный список мотиваций (если SL.data.motivations недоступен)
window.SL.data.fallbackMotivations = [
  { id: "m_family", ico: "❤️", name: "Спасти семью", desc: "Оплатить лечение близких и защитить тех, кто дорог. (+2 Живучести, +6 Кармы)", bonus: { vit: 2 }, karma: 6 },
  { id: "m_power",  ico: "⚔️", name: "Вершина Силы", desc: "Превзойти Национальных охотников и Монархов. (+2 Силы, +1 Ловкости)", bonus: { str: 2, agi: 1 }, karma: 0 },
  { id: "m_wealth", ico: "💰", name: "Империя Богатства", desc: "Построить финансовую монополию и скупить Сеул. (+120к ₩, +1 Восприятия)", bonus: { per: 1 }, won: 120000, karma: 0 },
  { id: "m_truth",  ico: "🌌", name: "Тайна Системы", desc: "Раскрыть, кто создал Систему и зачем открываются Врата. (+2 Интеллекта, +1 Восприятия)", bonus: { int: 2, per: 1 }, karma: 2 },
  { id: "m_revenge",ico: "🔥", name: "Месть и Власть", desc: "Стереть в порошок лицемерные гильдии и захватить город. (+2 Силы, +1 Восприятия, -10 Кармы)", bonus: { str: 2, per: 1 }, karma: -10 }
];

// 6 ТИПОВ СКРЫТЫХ КЛАДОВ ВО ВРАТАХ
window.SL.data.gateTreasures = [
  { id: "tr_mana_chest", ico: "📦", name: "Сундук Древней Маны",       desc: "Замаскированный рунный ларь в расщелине каменной стены." },
  { id: "tr_crystal_vein",ico: "💎", name: "Жила Чистых Кристаллов",    desc: "Скрытая друза высокочистых магических камней за обвалом." },
  { id: "tr_fallen_pack", ico: "🎒", name: "Рюкзак павшего A-охотника", desc: "Брошенное снаряжение, золотые жетоны и редкие зелья." },
  { id: "tr_mage_altar",  ico: "🔮", name: "Алтарь Забытого Мага",      desc: "Пульсирующий пьедестал с концентрированным Золотом Системы." },
  { id: "tr_smuggle_box", ico: "🗝️", name: "Тайник Контрабандистов",    desc: "Боевые гранаты, пачки Вон и нелегальные припасы рейдеров." },
  { id: "tr_reliquary",   ico: "👑", name: "Запечатанный Реликварий",   desc: "Редчайшая сокровищница — пахнет мифической аурой!" }
];

// ==========================================
// 2. ЯДРО РАСШИРЕННЫХ ХАРАКТЕРИСТИК И СКРЫТЫХ КЛАДОВ (SL.core.statsV2)
// ==========================================
SL.core.statsV2 = {
  getOriginById: function(id) {
    if (!id) return null;
    return (SL.data.origins || []).find(function(o) { return o.id === id; }) || null;
  },

  // Полный расчёт производных статов от Ловкости (AGI) и Восприятия (PER)
  getDerived: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s || !s.stats) return { agiTotal: 4, perTotal: 4, dodgePct: 2, doubleAtkPct: 6, critChancePct: 8, critDmgMult: 1.65, critDmgBonusPct: 5, treasurePct: 12 };

    var pass = SL.core.state.getPassiveTotals ? SL.core.state.getPassiveTotals() : {};
    var orig = this.getOriginById(s.originId);
    var agi = (s.stats.agi || 4) + (pass.agi || 0);
    var per = (s.stats.per || 4) + (pass.per || 0);

    // Ловкость -> Уворот % + Двойная атака %
    var dodgePct = Math.min(52, Math.round(agi * 0.45 + (pass.dodge || 0) + (orig && orig.dodgeAdd ? orig.dodgeAdd : 0)));
    var doubleAtkPct = Math.min(48, Math.round(3 + agi * 0.42 + (orig && orig.doubleAtkAdd ? orig.doubleAtkAdd : 0)));

    // Восприятие -> Шанс Крита % + Крит-урон % + Поиск кладов во Вратах %
    var critChancePct = Math.min(75, Math.round(6 + per * 0.55 + (pass.crit || 0)));
    var critDmgBonusPct = Math.min(120, Math.round(per * 1.15 + (orig && orig.critDmgAdd ? orig.critDmgAdd : 0)));
    var critDmgMult = Math.round((1.55 + critDmgBonusPct / 100) * 100) / 100;
    var treasurePct = Math.min(75, Math.round(10 + per * 0.72 + (orig && orig.treasureAdd ? orig.treasureAdd : 0)));

    return {
      agiTotal: agi,
      perTotal: per,
      dodgePct: dodgePct,
      doubleAtkPct: doubleAtkPct,
      critChancePct: critChancePct,
      critDmgBonusPct: critDmgBonusPct,
      critDmgMult: critDmgMult,
      treasurePct: treasurePct
    };
  },

  // === СКРЫТЫЕ КЛАДЫ ВО ВРАТАХ ===
  rollRoomTreasure: function(s, manualScan) {
    if (!s || !s.currentGate) return false;
    var g = s.currentGate;
    // Не спавним клады в PvP, Монархах, защите бизнеса, войнах банд и штурмах гильдий
    if (g.isMonarch || g.isBizDefense || g.isGangWar || g.isGuildSiege) return false;
    if (g.hiddenTreasure) return true;
    var roomKey = "r_" + (g.room || 1);
    if (!g._treasureChecked) g._treasureChecked = {};
    if (g._treasureChecked[roomKey]) {
      if (manualScan) SL.ui.toast("Ты уже осмотрел этот зал — новых тайников нет.", "warn");
      return false;
    }
    g._treasureChecked[roomKey] = true;

    var d = this.getDerived(s);
    var chance = manualScan ? Math.min(82, d.treasurePct + 10) : d.treasurePct;
    if (Math.random() * 100 < chance) {
      var tpl = SL.data.gateTreasures[Math.floor(Math.random() * SL.data.gateTreasures.length)];
      g.hiddenTreasure = {
        id: tpl.id, ico: tpl.ico, name: tpl.name, desc: tpl.desc,
        rank: g.rank || "E", opened: false
      };
      SL.core.state.addLog("sys", "✨ [ВОСПРИЯТИЕ PER " + d.perTotal + "] В зале обнаружен скрытый клад: " + tpl.ico + " «" + tpl.name + "»!");
      if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      if (manualScan) {
        SL.ui.toast("✨ Восприятие сработало! Найден: " + tpl.name + "!", "gold");
        SL.core.state.saveRun();
        SL.ui.render();
      }
      return true;
    } else if (manualScan) {
      SL.ui.toast("👁 Ты осмотрел зал (шанс " + chance + "%) — тайников не обнаружено.");
      SL.core.state.saveRun();
      SL.ui.render();
    }
    return false;
  },

  openHiddenTreasure: function(method) {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!s || !g || !g.hiddenTreasure || g.hiddenTreasure.opened) return;

    var tr = g.hiddenTreasure;
    tr.opened = true;
    var d = this.getDerived(s);
    var rIdx = SL.core.state.getRankIndex(tr.rank === "S+" ? "S" : (tr.rank || "E"));
    var mult = 1.0;
    var note = "";

    if (method === "careful") {
      var safeCh = Math.min(94, 48 + d.perTotal * 1.4);
      if (Math.random() * 100 < safeCh) {
        mult = 1.45;
        note = "✨ Идеальное вскрытие (Восприятие " + d.perTotal + " — ×1.45 добычи!)";
      } else {
        var dmgC = Math.max(8, Math.floor(s.maxHp * 0.06));
        s.hp = Math.max(1, s.hp - dmgC);
        mult = 0.90;
        note = "⚠ Скрытая руна-ловушка задела тебя (-" + dmgC + " HP), но добыча твоя!";
      }
    } else {
      if (Math.random() < 0.35) {
        var dmgF = Math.max(12, Math.floor(s.maxHp * 0.10));
        s.hp = Math.max(1, s.hp - dmgF);
        note = "💥 Взлом силой активировал ловушку (-" + dmgF + " HP), добыча собрана!";
      } else {
        note = "💪 Замок сорван силой без единой царапины!";
      }
    }

    var wonGain = Math.round(((42000 + rIdx * 72000) * mult) / 1000) * 1000;
    var goldGain = Math.round((24 + rIdx * 28) * mult);
    var stoneGain = Math.max(1, Math.round((2 + rIdx * 1.6) * mult));
    s.won += wonGain;
    s.gold += goldGain;
    s.stones += stoneGain;

    var extras = [];
    if (Math.random() < 0.45) {
      s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 1;
      extras.push("+1 Бол. зелье HP");
    }
    if (Math.random() < 0.35) {
      s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;
      extras.push("+1 Бомба брони");
    }
    if (mult > 1.2 && rIdx >= 2 && Math.random() < 0.22) {
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      extras.push("+1 🎁 Лут-бокс Системы!");
    } else if (mult > 1.2 && Math.random() < 0.14) {
      s.statPoints = (s.statPoints || 0) + 1;
      extras.push("+1 ⚡ Очко характеристик!");
    }

    g.hiddenTreasure = null;
    if (SL.core.audio) SL.core.audio.playSfx(mult > 1.2 ? "safe_unlock" : "coin");
    SL.core.state.addLog("good", tr.ico + " СКРЫТЫЙ КЛАД «" + tr.name + "»: +₩" + wonGain.toLocaleString("ru-RU") + ", +" + goldGain + " 🪙, +" + stoneGain + " 💎" + (extras.length ? (" • " + extras.join(", ")) : "") + "!");

    SL.core.state.saveRun();
    SL.ui.render();

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ' + tr.ico + ' СКРЫТЫЙ КЛАД ОТКРЫТ! ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
          '<b style="font-size:15px;">' + tr.name + '</b>' +
          '<div class="txt-dim" style="margin:5px 0;">' + note + '</div>' +
          '<div style="font-size:14px;font-weight:900;color:#6ee7b7;">+₩' + wonGain.toLocaleString("ru-RU") + ' • +' + goldGain + ' 🪙 • +' + stoneGain + ' 💎</div>' +
          (extras.length ? '<div style="margin-top:5px;color:#fde047;font-weight:900;">' + extras.join(" • ") + '</div>' : '') +
        '</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal()">Забрать добычу</button>' +
      '</div>'
    );
  }
};

// ==========================================
// 3. 4-ЭТАПНЫЙ МАСТЕР СОЗДАНИЯ ПЕРСОНАЖА (SL.core.charWizard)
// ==========================================
SL.core.charWizard = {
  NAME_PRESETS: ["Кан Джин Хо", "Ли Сон У", "Пак Тхэ Юн", "Чхве Мин Джэ", "Юн Ха Рыль", "Со До Хён"],
  START_POINTS: 10,
  BASE_STATS: { str: 5, agi: 5, vit: 5, int: 5, per: 5 },

  state: {
    step: 1, // 1=Имя, 2=Происхождение, 3=Мотивация, 4=Характеристики
    name: "",
    originId: "orig_double_dungeon",
    motivationId: null,
    pointsLeft: 10,
    alloc: { str: 0, agi: 0, vit: 0, int: 0, per: 0 }
  },
  _origCreateHtml: "",
  _pendingApply: null,

  reset: function() {
    var mots = this.getMotivationsList();
    this.state = {
      step: 1,
      name: "",
      originId: SL.data.origins[0].id,
      motivationId: mots[0] ? mots[0].id : "m_family",
      pointsLeft: this.START_POINTS,
      alloc: { str: 0, agi: 0, vit: 0, int: 0, per: 0 }
    };
  },

  getMotivationsList: function() {
    var raw = SL.data.motivations;
    if (Array.isArray(raw) && raw.length) return raw;
    if (raw && typeof raw === "object") {
      var arr = Object.keys(raw).map(function(k) {
        var o = raw[k];
        return (o && typeof o === "object") ? Object.assign({ id: o.id || k }, o) : null;
      }).filter(Boolean);
      if (arr.length) return arr;
    }
    return SL.data.fallbackMotivations;
  },

  setName: function(val) {
    this.state.name = val;
  },

  pickPresetName: function(n) {
    this.state.name = n;
    SL.ui.render();
  },

  pickOrigin: function(id) {
    this.state.originId = id;
    SL.ui.render();
  },

  pickMotivation: function(id) {
    this.state.motivationId = id;
    SL.ui.render();
  },

  adjStat: function(key, delta) {
    var st = this.state;
    if (delta > 0) {
      var add = Math.min(delta, st.pointsLeft);
      if (add <= 0) return;
      st.alloc[key] += add;
      st.pointsLeft -= add;
    } else if (delta < 0) {
      var sub = Math.min(-delta, st.alloc[key]);
      if (sub <= 0) return;
      st.alloc[key] -= sub;
      st.pointsLeft += sub;
    }
    SL.ui.render();
  },

  resetStats: function() {
    this.state.pointsLeft = this.START_POINTS;
    this.state.alloc = { str: 0, agi: 0, vit: 0, int: 0, per: 0 };
    SL.ui.render();
  },

  nextStep: function() {
    if (this.state.step === 1) {
      var inp = document.getElementById("cw-name-input");
      if (inp) this.state.name = inp.value.trim();
      if (!this.state.name) this.state.name = "Кан Джин Хо";
    }
    if (this.state.step < 4) {
      this.state.step += 1;
      SL.ui.render();
      window.scrollTo(0, 0);
    }
  },

  prevStep: function() {
    if (this.state.step > 1) {
      this.state.step -= 1;
      SL.ui.render();
      window.scrollTo(0, 0);
    } else {
      SL.ui.goScreen("title");
    }
  },

  // Построение гарантированного чистого забега (если движок использует нестандартный конструктор)
  buildFallbackRun: function(snap) {
    var base = {
      version: SL.core.state.VERSION || "0.9.6",
      name: snap.name || "Кан Джин Хо",
      day: 1,
      timeSlot: 0,
      rank: "E",
      level: 1,
      exp: 0,
      expNext: 155,
      statPoints: 0,
      stats: { str: 5, agi: 5, vit: 5, int: 5, per: 5 },
      hp: 95, maxHp: 95,
      mp: 65, maxMp: 65,
      hunger: 100,
      fatigue: 0,
      won: 50000,
      gold: 75,
      stones: 0,
      bloodStones: 0,
      stonePrice: 12000,
      reputation: 0,
      karma: 0,
      originId: snap.originId || "orig_double_dungeon",
      motivationId: snap.motivationId || "m_family",
      motivation: snap.motivationId || "m_family",
      weaponId: null,
      armorId: null,
      ringId: null,
      amuletId: null,
      runeId: null,
      clothesId: null,
      housingId: null,
      inventory: { p_hp_small: 2, p_mp_small: 1 },
      ownedSkills: [],
      equippedSkills: [],
      evolvingSkills: {},
      party: [],
      deadHunters: [],
      relations: {},
      guildRelations: {},
      guild: null,
      joinedGuild: null,
      activeGates: [],
      currentGate: null,
      combat: null,
      injuries: [],
      quests: [],
      completedQuests: [],
      unlockedTitles: [],
      equippedTitle: null,
      news: [{ day: 1, tag: "ПРОБУЖДЕНИЕ", kind: "personal", headline: "В Сеуле зарегистрирован новый пробуждённый охотник E-ранга: " + (snap.name || "Охотник") + "!" }],
      log: [{ day: 1, type: "sys", text: "⚡ [СИСТЕМА] Добро пожаловать, Второй Игрок! Твоё пробуждение завершено." }],
      notifications: [],
      monstersKilled: 0,
      gatesCleared: 0,
      worldCrisis: null,
      epilogueUnlocked: false,
      autoEatEnabled: false,
      preferredLine: "vanguard",
      preferredOrder: "balanced"
    };
    if (typeof SL.core.state.migrateRun === "function") {
      try { base = SL.core.state.migrateRun(base); } catch (e) {}
    }
    return base;
  },

  // Применение всех выборов 4-этапного мастера на свежесозданный run!
  applyChoicesToRun: function(s, snap) {
    if (!s || !snap || s._v91OriginApplied) return;
    s._v91OriginApplied = true;
    s.name = snap.name || s.name || "Охотник";
    s.originId = snap.originId;
    s.motivationId = snap.motivationId;
    s.motivation = snap.motivationId;
    if (!s.stats) s.stats = { str: 5, agi: 5, vit: 5, int: 5, per: 5 };
    if (!s.inventory) s.inventory = {};

    var orig = SL.core.statsV2.getOriginById(snap.originId);
    var mots = this.getMotivationsList();
    var mot = mots.find(function(m) { return m.id === snap.motivationId; }) || null;

    // Устанавливаем базовые статы + распределение игрока + бонусы Происхождения и Мотивации
    var base = this.BASE_STATS;
    ["str", "agi", "vit", "int", "per"].forEach(function(k) {
      var val = (base[k] || 5) + (snap.alloc[k] || 0);
      if (orig && orig.statBonus && orig.statBonus[k]) val += orig.statBonus[k];
      if (mot && mot.bonus && mot.bonus[k]) val += mot.bonus[k];
      s.stats[k] = val;
    });

    if (snap.pointsLeft > 0) {
      s.statPoints = (s.statPoints || 0) + snap.pointsLeft;
    }

    if (orig) {
      if (orig.startWon) s.won = Math.max(s.won || 0, orig.startWon);
      if (orig.startGold) s.gold = (s.gold || 0) + orig.startGold;
      if (orig.startRep) s.reputation = (s.reputation || 0) + orig.startRep;
      if (orig.startKarma) s.karma = Math.max(-100, Math.min(100, (s.karma || 0) + orig.startKarma));
      if (orig.startPotions) {
        s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 3;
        s.inventory.p_mp_small = (s.inventory.p_mp_small || 0) + 3;
      }
    }
    if (mot) {
      if (mot.won) s.won = (s.won || 0) + mot.won;
      if (mot.karma) s.karma = Math.max(-100, Math.min(100, (s.karma || 0) + mot.karma));
    }

    // Гарантируем, что в городе сразу есть Врата и стартовые квесты
    try {
      if ((!s.activeGates || !s.activeGates.length) && SL.core.raid) {
        if (typeof SL.core.raid.generateDailyGates === "function") SL.core.raid.generateDailyGates();
        else if (typeof SL.core.raid.refreshGates === "function") SL.core.raid.refreshGates();
      }
      if ((!s.activeGates || !s.activeGates.length) && SL.core.world && typeof SL.core.world.refreshGates === "function") {
        SL.core.world.refreshGates();
      }
      if (SL.core.quests && typeof SL.core.quests.ensureDailyQuests === "function") SL.core.quests.ensureDailyQuests();
    } catch (eInit) {}

    if (typeof SL.core.state.recalcDerived === "function") SL.core.state.recalcDerived(true);
    s.hp = s.maxHp || 95;
    s.mp = s.maxMp || 65;
    if (typeof SL.core.state.addLog === "function") {
      SL.core.state.addLog("sys", "🧬 ПРОИСХОЖДЕНИЕ: " + (orig ? (orig.ico + " " + orig.name) : "Охотник") + " • Статы пробуждены!");
    }
    if (typeof SL.core.state.saveRun === "function") SL.core.state.saveRun();
  },

  finishCreation: function() {
    var snap = JSON.parse(JSON.stringify(this.state));
    if (!snap.name || snap.name.length < 1) snap.name = "Кан Джин Хо";
    this._pendingApply = snap;

    var st = SL.core.state;
    st.run = null; // Сбрасываем старый run, чтобы точно создать свежий!

    // 1. Ищем штатный конструктор нового забега в SL.core.state (включая нестандартные имена!)
    var stateNames = ["startNewRun", "createNewRun", "newRun", "createRun", "initNewRun", "initRun", "startRun", "makeNewRun", "newGame", "createGame"];
    Object.keys(st).forEach(function(k) {
      if (typeof st[k] === "function" && /^(new|create|start|init|make|build).*run/i.test(k) && stateNames.indexOf(k) === -1) {
        stateNames.push(k);
      }
    });
    for (var i = 0; i < stateNames.length && !st.run; i++) {
      var fnName = stateNames[i];
      if (typeof st[fnName] === "function") {
        try {
          var res = st[fnName](snap.name, snap.motivationId);
          if (!st.run && res && typeof res === "object" && (res.stats || res.name)) {
            st.run = res;
          }
        } catch (e1) {}
      }
    }

    // 2. Пробуем реальный клик по кнопке запуска из скрытой оригинальной формы viewCreate!
    if (!st.run && this._origCreateHtml) {
      var bridge = document.createElement("div");
      bridge.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none;";
      bridge.innerHTML = this._origCreateHtml;
      document.body.appendChild(bridge);
      try {
        var inputs = bridge.querySelectorAll("input");
        for (var j = 0; j < inputs.length; j++) {
          if (inputs[j].type !== "radio" && inputs[j].type !== "checkbox") {
            inputs[j].value = snap.name;
            inputs[j].dispatchEvent(new Event("input", { bubbles: true }));
            inputs[j].dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
        if (SL.ui) {
          SL.ui.createName = snap.name;
          SL.ui.selectedMotivation = snap.motivationId;
        }
        // Находим кнопку подтверждения (исключая «Назад» / «Отмена» / goScreen('title'))
        var btns = Array.prototype.slice.call(bridge.querySelectorAll("button"));
        var submitBtn = btns.find(function(b) {
          var oc = b.getAttribute("onclick") || "";
          var tx = (b.textContent || "").toLowerCase();
          if (/title|назад|отмен/i.test(oc + " " + tx)) return false;
          return /начать|создать|пробуд|старт|играть|подтверд|вперёд/i.test(tx) || /btn-primary|btn-gold/.test(b.className || "");
        });
        if (submitBtn) submitBtn.click();
      } catch (e2) {}
      bridge.remove();
    }

    // 3. Пробуем UI-функции старта (doCreate / startNewGame / confirmCreate и др.)
    if (!st.run && SL.ui) {
      var uiNames = ["doCreate", "confirmCreate", "submitCreate", "startNewGame", "startRun", "createHero", "finishCreate"];
      for (var u = 0; u < uiNames.length && !st.run; u++) {
        if (typeof SL.ui[uiNames[u]] === "function") {
          try { SL.ui[uiNames[u]](snap.name, snap.motivationId); } catch (e3) {}
        }
      }
    }

    // 4. 100% ГАРАНТИРОВАННЫЙ РЕЗЕРВ: создаём полноценный забег напрямую через migrateRun!
    if (!st.run) {
      st.run = this.buildFallbackRun(snap);
    }

    // Применяем Происхождение, Мотивацию и Характеристики и открываем Сеул!
    this.applyChoicesToRun(st.run, snap);
    this._pendingApply = null;
    st.screen = "main";
    st.tab = "city";
    if (SL.core.audio) SL.core.audio.playSfx("level_up");
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  renderCreateScreen: function() {
    var st = this.state;
    var step = st.step;
    var orig = SL.core.statsV2.getOriginById(st.originId) || SL.data.origins[0];
    var mots = this.getMotivationsList();
    var self = this;

    var stepsBar = '<div class="cw-steps-bar">' +
      '<div class="cw-step-pill ' + (step === 1 ? "cw-active" : "cw-done") + '">1. Имя</div>' +
      '<div class="cw-step-pill ' + (step === 2 ? "cw-active" : (step > 2 ? "cw-done" : "")) + '">2. Истоки</div>' +
      '<div class="cw-step-pill ' + (step === 3 ? "cw-active" : (step > 3 ? "cw-done" : "")) + '">3. Цель</div>' +
      '<div class="cw-step-pill ' + (step === 4 ? "cw-active" : "") + '">4. Статы</div>' +
    '</div>';

    var body = "";

    if (step === 1) {
      var presets = '<div class="cw-name-presets">' + this.NAME_PRESETS.map(function(n) {
        return '<button class="chip ' + (st.name === n ? "active" : "") + '" style="text-align:center;" onclick="SL.core.charWizard.pickPresetName(\'' + n + '\')">' + n + '</button>';
      }).join("") + '</div>';
      body =
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span class="txt-accent">[ ЭТАП 1/4 • ИМЯ ПРОБУЖДЁННОГО ]</span></div>' +
          '<div class="txt-dim">Система регистрирует Второго Игрока. Введи своё имя или выбери готовое:</div>' +
          '<input id="cw-name-input" class="sys-input" maxlength="22" placeholder="Введи имя охотника..." value="' + (st.name || "") + '" oninput="SL.core.charWizard.setName(this.value)" />' +
          '<div style="font-size:12px;font-weight:800;color:#94a3b8;">Быстрый выбор имени:</div>' +
          presets +
        '</div>';
    } else if (step === 2) {
      var origCards = SL.data.origins.map(function(o) {
        var sel = (st.originId === o.id);
        return '<button class="cw-choice-card ' + (sel ? "selected" : "") + '" onclick="SL.core.charWizard.pickOrigin(\'' + o.id + '\')">' +
          '<div class="row-between" style="width:100%;"><b>' + o.ico + ' ' + o.name + '</b><span class="pill ' + (sel ? "pill-gold" : "") + '">' + (sel ? "✔ ВЫБРАНО" : o.tag) + '</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + o.desc + '</div>' +
          '<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✦ ' + o.bonusText + '</div>' +
        '</button>';
      }).join("");

      body =
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span class="txt-gold">[ ЭТАП 2/4 • ПРОИСХОЖДЕНИЕ ]</span></div>' +
          '<div class="txt-dim">Твоё прошлое до пробуждения. Отображается в окне Статуса и даёт постоянный пассивный талант:</div>' +
          '<div class="stack">' + origCards + '</div>' +
        '</div>';
    } else if (step === 3) {
      var motCards = mots.map(function(m) {
        var sel = (st.motivationId === m.id);
        var mIco = m.ico || m.icon || "🎯";
        var mTitle = m.name || m.title || m.id;
        var mDesc = m.desc || m.text || m.summary || "Определяет характер и цели твоего пути.";
        return '<button class="cw-choice-card ' + (sel ? "selected" : "") + '" onclick="SL.core.charWizard.pickMotivation(\'' + m.id + '\')">' +
          '<div class="row-between" style="width:100%;"><b>' + mIco + ' ' + mTitle + '</b>' + (sel ? '<span class="pill pill-gold">✔ ВЫБРАНО</span>' : '') + '</div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + mDesc + '</div>' +
        '</button>';
      }).join("");

      body =
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span class="txt-violet">[ ЭТАП 3/4 • МОТИВАЦИЯ ОХОТНИКА ]</span></div>' +
          '<div class="txt-dim">Ради чего ты входишь во Врата каждый день?</div>' +
          '<div class="stack">' + motCards + '</div>' +
        '</div>';
    } else {
      // Шаг 4: Распределение 10 очков характеристик с превью реальных формул!
      var motObj = mots.find(function(m) { return m.id === st.motivationId; }) || {};
      var statDefs = [
        { k: "str", ico: "💪", name: "Сила",         hint: "Физ. урон и мощь тяжёлых ударов" },
        { k: "agi", ico: "💨", name: "Ловкость",     hint: "Уворот % + Шанс Двойной Атаки %" },
        { k: "vit", ico: "❤️", name: "Живучесть",    hint: "Макс. здоровье (ОЗ) и физическая защита" },
        { k: "int", ico: "🔮", name: "Интеллект",    hint: "Макс. мана и урон магических навыков" },
        { k: "per", ico: "👁️", name: "Восприятие",   hint: "Крит % + Крит-урон % + Скрытые клады Врат" }
      ];

      function totalStatVal(k) {
        return (self.BASE_STATS[k] || 5) + (st.alloc[k] || 0) + ((orig.statBonus && orig.statBonus[k]) || 0) + ((motObj.bonus && motObj.bonus[k]) || 0);
      }

      var curAgi = totalStatVal("agi");
      var curPer = totalStatVal("per");
      var prevDodge = Math.round(curAgi * 0.45 + (orig.dodgeAdd || 0));
      var prevDouble = Math.round(3 + curAgi * 0.42 + (orig.doubleAtkAdd || 0));
      var prevCrit = Math.round(6 + curPer * 0.55);
      var prevCritDmg = Math.round(155 + curPer * 1.15 + (orig.critDmgAdd || 0));
      var prevTreas = Math.round(10 + curPer * 0.72 + (orig.treasureAdd || 0));

      var rows = statDefs.map(function(sd) {
        var tv = totalStatVal(sd.k);
        var added = st.alloc[sd.k] || 0;
        return '<div class="cw-stat-alloc-row">' +
          '<div style="flex:1;min-width:0;">' +
            '<b>' + sd.ico + ' ' + sd.name + '</b> <b class="txt-gold" style="font-size:15px;">' + tv + '</b>' + (added > 0 ? (' <span class="txt-success">(+' + added + ')</span>') : '') +
            '<div class="txt-dim" style="font-size:11px;">' + sd.hint + '</div>' +
          '</div>' +
          '<div class="cw-stat-ctrl">' +
            '<button class="mini-btn" ' + (added <= 0 ? "disabled" : "") + ' onclick="SL.core.charWizard.adjStat(\'' + sd.k + '\',-1)">−</button>' +
            '<button class="mini-btn" ' + (st.pointsLeft <= 0 ? "disabled" : "") + ' onclick="SL.core.charWizard.adjStat(\'' + sd.k + '\',1)">+</button>' +
          '</div>' +
        '</div>';
      }).join("");

      body =
        '<div class="sys-panel pad stack">' +
          '<div class="sys-title"><span class="txt-success">[ ЭТАП 4/4 • ХАРАКТЕРИСТИКИ ]</span><span class="pill pill-gold">Очков: ' + st.pointsLeft + '</span></div>' +
          '<div class="card" style="font-size:12px;">' +
            '<b>' + (st.name || "Охотник") + '</b> • ' + orig.ico + ' ' + orig.name +
          '</div>' +
          '<div class="stack" style="gap:7px;">' + rows + '</div>' +
          '<div class="derived-stats-grid">' +
            '<div class="derived-stat-cell">💨 Уворот: <b class="txt-accent">' + prevDodge + '%</b><br>⚡ Двойной удар: <b class="txt-gold">' + prevDouble + '%</b></div>' +
            '<div class="derived-stat-cell">💥 Крит: <b class="txt-danger">' + prevCrit + '%</b> (×' + (prevCritDmg / 100).toFixed(2) + ')<br>🗺 Клады Врат: <b class="txt-success">' + prevTreas + '%</b></div>' +
          '</div>' +
          '<button class="btn btn-ghost" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.charWizard.resetStats()">↺ Сбросить очки</button>' +
        '</div>';
    }

    var navBtns = step < 4
      ? '<div class="grid-2"><button class="btn btn-ghost" onclick="SL.core.charWizard.prevStep()">← Назад</button><button class="btn btn-primary" onclick="SL.core.charWizard.nextStep()">Далее (' + (step + 1) + '/4) ▸</button></div>'
      : '<div class="grid-2"><button class="btn btn-ghost" onclick="SL.core.charWizard.prevStep()">← Назад</button><button class="btn btn-gold" onclick="SL.core.charWizard.finishCreation()">⚡ НАЧАТЬ ИГРУ</button></div>';

    return '<div class="main-content" style="padding-top:16px !important;">' +
      '<div class="stack">' +
        '<div style="text-align:center;"><b style="font-size:17px;letter-spacing:1px;color:#7dd3fc;">[ ПРОБУЖДЕНИЕ ВТОРОГО ИГРОКА ]</b></div>' +
        stepsBar + body + navBtns +
      '</div>' +
    '</div>';
  }
};

// ==========================================
// 4. ИНТЕГРАЦИЯ ВСЕХ ХУКОВ ЭТАПА 2 (v0.9.1)
// ==========================================
(function() {
  // 1. Миграция
  var origMig91 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig91.call(this, raw);
    if (!s.originId) s.originId = "orig_double_dungeon";
    s.version = "0.9.1";
    return s;
  };

  // Сброс 4-этапного мастера при переходе на экран 'create'
  var origGoScr91 = SL.ui.goScreen;
  SL.ui.goScreen = function(scr) {
    if (scr === "create") {
      SL.core.charWizard.reset();
    }
    return origGoScr91.call(this, scr);
  };

  // Заменяем экран создания персонажа на 4-этапный мастер (с сохранением моста к оригинальному обработчику)
  if (SL.ui.viewCreate) {
    var origViewCreate91 = SL.ui.viewCreate;
    SL.ui.viewCreate = function() {
      if (!SL.core.charWizard._origCreateHtml) {
        try { SL.core.charWizard._origCreateHtml = origViewCreate91.call(this); } catch (e) {}
      }
      return SL.core.charWizard.renderCreateScreen();
    };
  }

  // 2. Пассивные бонусы Происхождения в getPassiveTotals!
  var origPass91 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass91.call(this);
    var s = this.run;
    if (!s) return p;
    var orig = SL.core.statsV2.getOriginById(s.originId);
    if (orig && orig.passiveMods) {
      Object.keys(orig.passiveMods).forEach(function(k) {
        p[k] = (p[k] || 0) + orig.passiveMods[k];
      });
    }
    return p;
  };

  // 3. ВОСПРИЯТИЕ (PER) -> КРИТ-ШАНС И КРИТ-УРОН в calcDamage!
  var origCalc91 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var s = SL.core.state.run;
    var o = Object.assign({}, opts || {});
    var d = s ? SL.core.statsV2.getDerived(s) : null;
    if (d) {
      // Доп. шанс крита от высокого Восприятия
      var extraCrit = Math.max(0, Math.round(d.perTotal * 0.25));
      if (extraCrit > 0) o.bonusCrit = (o.bonusCrit || 0) + extraCrit;
    }
    var out = origCalc91.call(this, o);
    if (out && out.isCrit && d && d.critDmgBonusPct > 0) {
      var bonusMult = 1 + (d.critDmgBonusPct / 100) * 0.55; // Реальное ощутимое усиление крит-урона!
      out.dmg = Math.round(out.dmg * bonusMult);
    }
    return out;
  };

  // 4. ЛОВКОСТЬ (AGI) -> ШАНС УВОРОТА в applyEnemyHitToPlayer!
  var origHit91 = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && e) {
      var d = SL.core.statsV2.getDerived(s);
      // Проверяем доп. уворот от Ловкости (мягкий кап чтобы не ломать баланс, но отлично чувствуется!)
      var agiEvadeCh = Math.min(36, Math.round(d.agiTotal * 0.38 + ((SL.core.statsV2.getOriginById(s.originId) || {}).dodgeAdd || 0)));
      if (agiEvadeCh > 0 && Math.random() * 100 < agiEvadeCh) {
        this.addCLog("good", "💨 [ЛОВКОСТЬ AGI " + d.agiTotal + "] Молниеносный уворот — удар " + e.name + " прошёл мимо (0 урона)!");
        return;
      }
    }
    return origHit91.call(this, e, mult, extraCounter, pass, armor, clothes);
  };

  // 5. ЛОВКОСТЬ (AGI) -> ШАНС ДВОЙНОЙ АТАКИ после хода игрока (в snapshotAfterPlayer Боёвки 3.0)!
  if (SL.core.combat3 && SL.core.combat3.snapshotAfterPlayer) {
    var origSnap91 = SL.core.combat3.snapshotAfterPlayer;
    SL.core.combat3.snapshotAfterPlayer = function(s, c) {
      var cap = this._cap;
      var e = c ? c.enemy : null;
      if (cap && cap.eHpAfterPlayer === null && s && c && e && e.hp > 0) {
        var act = cap.actionLabel || "";
        var canDouble = (act === "attack" || act === "heavy" || (act !== "guard" && act !== "heal" && act !== "potion" && act !== "stand_ult"));
        var dmgDealt = Math.max(0, cap.eHpStart - e.hp);
        if (canDouble && dmgDealt > 0) {
          var d = SL.core.statsV2.getDerived(s);
          if (Math.random() * 100 < d.doubleAtkPct) {
            var dblDmg = Math.max(5, Math.round(dmgDealt * 0.55));
            e.hp = Math.max(0, e.hp - dblDmg);
            if (e.isHorde && SL.core.combat.syncHordeState) SL.core.combat.syncHordeState(e);
            SL.core.combat.addCLog("sys", "⚡ [ДВОЙНАЯ АТАКА • ЛОВКОСТЬ " + d.agiTotal + "!] Второй молниеносный удар: -" + dblDmg.toLocaleString("ru-RU") + " HP!");
            if (e.hp <= 0 && !c._v87VictoryQueued) {
              SL.core.combat.onVictory();
            }
          }
        }
      }
      return origSnap91.call(this, s, c);
    };
  }

  // 6. ОТОБРАЖЕНИЕ ПРОИСХОЖДЕНИЯ И ПРОИЗВОДНЫХ СТАТОВ (AGI/PER) В ОКНЕ СТАТУСА (viewProfile)!
  var origProf91 = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProf91.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    var orig = SL.core.statsV2.getOriginById(s.originId) || SL.data.origins[0];
    var d = SL.core.statsV2.getDerived(s);

    var block =
      '<div class="profile-origin-box">' +
        '<div class="row-between"><b class="txt-gold" style="font-size:13px;">🧬 Происхождение: ' + orig.ico + ' ' + orig.name + '</b><span class="pill pill-gold">' + orig.tag + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + orig.bonusText + '</div>' +
        '<div class="derived-stats-grid">' +
          '<div class="derived-stat-cell">💨 Уворот (AGI ' + d.agiTotal + '): <b class="txt-accent">' + d.dodgePct + '%</b><br>⚡ Двойная атака: <b class="txt-gold">' + d.doubleAtkPct + '%</b></div>' +
          '<div class="derived-stat-cell">💥 Крит (PER ' + d.perTotal + '): <b class="txt-danger">' + d.critChancePct + '%</b> (×' + d.critDmgMult + ')<br>🗺 Скрытые клады: <b class="txt-success">' + d.treasurePct + '%</b></div>' +
        '</div>' +
      '</div>';

    var kPos = html.indexOf('<button class="karma-pill-btn');
    if (kPos !== -1) {
      html = html.slice(0, kPos) + block + html.slice(kPos);
    } else {
      var mPos = html.indexOf('<div class="main-content"');
      if (mPos !== -1) {
        var te = html.indexOf('>', mPos);
        html = html.slice(0, te + 1) + block + html.slice(te + 1);
      }
    }
    return html;
  };

  // 7. СКРЫТЫЕ КЛАДЫ ВО ВРАТАХ (stepRoom + viewGate)!
  if (SL.core.raid && SL.core.raid.stepRoom) {
    var origStep91 = SL.core.raid.stepRoom;
    SL.core.raid.stepRoom = function() {
      var ret = origStep91.apply(this, arguments);
      var s = SL.core.state.run;
      if (s && s.currentGate && SL.core.state.screen === "gate") {
        SL.core.statsV2.rollRoomTreasure(s, false);
        SL.core.state.saveRun();
        SL.ui.render();
      }
      return ret;
    };
  }

  if (SL.ui.viewGate) {
    var origViewGate91 = SL.ui.viewGate;
    SL.ui.viewGate = function() {
      var html = origViewGate91.call(this);
      var s = SL.core.state.run, g = s ? s.currentGate : null;
      if (!s || !g || g.isMonarch || g.isBizDefense || g.isGangWar || g.isGuildSiege) return html;

      var d = SL.core.statsV2.getDerived(s);
      var roomKey = "r_" + (g.room || 1);
      var checked = !!(g._treasureChecked && g._treasureChecked[roomKey]);
      var inject = "";

      if (g.hiddenTreasure && !g.hiddenTreasure.opened) {
        var tr = g.hiddenTreasure;
        var safeCh = Math.min(94, Math.round(48 + d.perTotal * 1.4));
        inject = '<div class="gate-treasure-box">' +
          '<div class="row-between"><b class="txt-gold">✨ СКРЫТЫЙ КЛАД: ' + tr.ico + ' ' + tr.name + '</b><span class="pill pill-gold">PER ' + d.perTotal + '</span></div>' +
          '<div class="txt-dim" style="font-size:12px;">' + tr.desc + '</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-gold" onclick="SL.core.statsV2.openHiddenTreasure(\'careful\')">🔑 Вскрыть (PER ' + safeCh + '% • ×1.45)</button>' +
            '<button class="btn btn-primary" onclick="SL.core.statsV2.openHiddenTreasure(\'force\')">💥 Сломать силой</button>' +
          '</div>' +
        '</div>';
      } else if (!checked) {
        inject = '<button class="btn btn-violet" style="min-height:44px;padding:9px;" onclick="SL.core.statsV2.rollRoomTreasure(SL.core.state.run,true)">👁 Осмотреть зал на Скрытый Клад (Восприятие ' + d.perTotal + ' • шанс ' + Math.min(82, d.treasurePct + 10) + '%)</button>';
      }

      if (inject) {
        var mPos = html.indexOf('<div class="main-content"');
        if (mPos !== -1) {
          var te = html.indexOf('>', mPos);
          html = html.slice(0, te + 1) + inject + html.slice(te + 1);
        }
      }
      return html;
    };
  }

  // Версия v0.9.1 на Титульном экране
  var origViewTitle91 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle91.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.1 • 4-этапная Новая Игра, Происхождение, AGI/PER и Скрытые Клады Врат"
    );
  };
})();
