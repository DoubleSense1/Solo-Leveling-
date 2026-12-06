window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// СОСТОЯНИЕ ИГРОКА, СЛОТЫ, КАРМА И РЕПУТАЦИЯ
// ==========================================
SL.core.state = {
  KEY: "sl_rpg_run_v031",
  SLOTS_KEY: "sl_rpg_slots_v031",
  VERSION: "0.3.7",
  run: null,
  screen: "title", // title | create | saves | loads | profile | bank | main | gate | combat | defeat | exited
  tab: "city",
  lastDefeat: null,

  init: function() {
    var saved = this.loadRun();
    if (saved) {
      this.run = this.migrateRun(saved);
      this.saveRun();
    } else {
      this.run = null;
    }
    this.screen = "title";
    this.applyTheme();
  },

  migrateRun: function(raw) {
    var s = Object.assign({
      version: this.VERSION,
      alive: true,
      name: "Безымянный",
      origin: "porter",
      rank: "E",
      level: 1,
      exp: 0,
      expNext: 155,
      statPoints: 0,
      baseStats: { str: 4, agi: 4, vit: 4, int: 4, per: 4 },
      stats: { str: 5, agi: 5, vit: 5, int: 5, per: 5 },
      hp: 80, maxHp: 80,
      mp: 30, maxMp: 30,
      fatigue: 0,
      hunger: 90,
      injuries: [],
      won: 35000,
      gold: 40,
      debt: 0,
      loans: [], // [{ id, name, lender, principal, owed, dailyRate, daysLeft }]
      stones: 0,
      karma: 0,
      reputation: 0,
      jinwooRelation: 0,
      jinwooDead: false,
      deadHunters: [],
      hunterRelations: {},
      party: [], // До 7 напарников + сам игрок = отряд до 8 бойцов!
      day: 1,
      phase: 0,
      lastCityEventDay: 0, // Событие города 1 раз в день!
      bmPassDay: 0,
      stonePrice: 17500,
      zoneId: "zone_slums",
      housingId: "h_basement",
      clothesId: "c_rags",
      weaponId: "w_none",
      armorId: "a_none",
      ringId: null,
      amuletId: null,
      runeId: null,
      inventory: { p_hp_small: 1, p_bandage: 1 },
      ownedSkills: [],    // Все купленные навыки
      equippedSkills: [], // Навыки, вставленные в ячейки профиля!
      gatesCleared: 0,
      bossesKilled: 0,
      monstersKilled: 0,
      defeats: 0,
      guild: null,
      activeGates: [],
      seenEvents: [],
      triggeredCanon: [],
      news: [],
      log: [],
      currentGate: null,
      combat: null
    }, raw);

    s.alive = true; // Нет конечной смерти игрока!
    if (typeof raw.gold !== "number" && typeof raw.sp === "number") s.gold = Math.max(40, raw.sp * 4);
    if (!SL.data.zones.find(function(z) { return z.id === s.zoneId; })) s.zoneId = SL.data.zones[0].id;
    if (!SL.data.housing.find(function(h) { return h.id === s.housingId; })) s.housingId = SL.data.housing[0].id;
    if (!SL.data.clothes.find(function(c) { return c.id === s.clothesId; })) s.clothesId = SL.data.clothes[0].id;
    var allW = this.getAllWeapons(s);
    var allA = this.getAllArmors(s);
    var arts = this.getAllArtifacts(s);
    var mythList = (s.endgame130 && Array.isArray(s.endgame130.mythicsCrafted)) ? s.endgame130.mythicsCrafted : [];
    var hasMyth = function(id) { return !!id && mythList.some(function(x) { return x && x.id === id; }); };
    if (!allW.find(function(w) { return w.id === s.weaponId; }) && !hasMyth(s.weaponId)) s.weaponId = SL.data.items.weapons[0].id;
    if (!allA.find(function(a) { return a.id === s.armorId; }) && !hasMyth(s.armorId)) s.armorId = SL.data.items.armors[0].id;
    if (s.ringId && !arts.find(function(x) { return x.id === s.ringId; }) && !hasMyth(s.ringId)) s.ringId = null;
    if (s.amuletId && !arts.find(function(x) { return x.id === s.amuletId; }) && !hasMyth(s.amuletId)) s.amuletId = null;
    if (s.runeId && !arts.find(function(x) { return x.id === s.runeId; }) && !hasMyth(s.runeId)) s.runeId = null;
    if (typeof s.bmPassDay !== "number") s.bmPassDay = 0;

    // Миграция старого массива skills -> ownedSkills + equippedSkills
    if (!Array.isArray(s.ownedSkills) || (s.ownedSkills.length === 0 && Array.isArray(raw.skills) && raw.skills.length > 0)) {
      s.ownedSkills = Array.isArray(raw.skills) ? raw.skills.slice() : [];
    }
    s.ownedSkills = s.ownedSkills.filter(function(id) { return !!SL.data.skills.find(function(k) { return k.id === id; }); });
    if (!Array.isArray(s.equippedSkills) || (s.equippedSkills.length === 0 && s.ownedSkills.length > 0 && !Array.isArray(raw.equippedSkills))) {
      s.equippedSkills = s.ownedSkills.slice(0, this.getSkillLimit(s.level));
    }
    s.equippedSkills = s.equippedSkills.filter(function(id) { return s.ownedSkills.indexOf(id) !== -1; });
    var lim = this.getSkillLimit(s.level);
    if (s.equippedSkills.length > lim) s.equippedSkills = s.equippedSkills.slice(0, lim);

    if (!s.baseStats) s.baseStats = { str: 4, agi: 4, vit: 4, int: 4, per: 4 };
    if (!Array.isArray(s.loans)) s.loans = [];
    if (!Array.isArray(s.injuries)) s.injuries = [];
    if (!Array.isArray(s.activeGates)) s.activeGates = [];
    if (!Array.isArray(s.seenEvents)) s.seenEvents = [];
    if (!Array.isArray(s.triggeredCanon)) s.triggeredCanon = [];
    if (!Array.isArray(s.news)) s.news = [];
    if (!Array.isArray(s.log)) s.log = [];
    if (!Array.isArray(s.deadHunters)) s.deadHunters = [];
    if (!s.hunterRelations || typeof s.hunterRelations !== "object") s.hunterRelations = {};
    if (s.jinwooDead && s.deadHunters.indexOf("kr_jinwoo") === -1) s.deadHunters.push("kr_jinwoo");
    if (!Array.isArray(s.party)) s.party = [];
    s.party = s.party.filter(function(pid) {
      if (s.deadHunters.indexOf(pid) !== -1) return false;
      return !!(SL.data.hunters || []).find(function(x) { return x.id === pid; });
    }).slice(0, 7);
    if (typeof s.lastCityEventDay !== "number") s.lastCityEventDay = 0;
    if (typeof s.phase !== "number" || s.phase < 0 || s.phase >= 4) s.phase = 0;

    s.expNext = this.getExpForLevel(s.level);
    s.version = this.VERSION;
    if (s.currentGate && typeof s.currentGate.lootGold !== "number") s.currentGate.lootGold = 0;
    if (s.combat && !s.combat.cooldowns) s.combat.cooldowns = {};

    var prev = this.run;
    this.run = s;
    this.recalcDerived(false);
    SL.core.world.ensureGates();
    SL.core.world.checkCanonEvents();
    this.run = prev;
    return s;
  },

  loadRun: function() {
    try {
      var raw = localStorage.getItem(this.KEY) || localStorage.getItem("sl_rpg_run_v021") || localStorage.getItem("sl_rpg_run_v02");
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  },

  saveRun: function() {
    if (!this.run) return;
    try {
      this.run.savedAt = new Date().toLocaleString("ru-RU");
      localStorage.setItem(this.KEY, JSON.stringify(this.run));
    } catch (e) {}
  },

  clearRun: function() {
    this.run = null;
    try {
      localStorage.removeItem(this.KEY);
      localStorage.removeItem("sl_rpg_run_v021");
      localStorage.removeItem("sl_rpg_run_v02");
    } catch (e) {}
  },

  getSlots: function() {
    try {
      var raw = localStorage.getItem(this.SLOTS_KEY) || localStorage.getItem("sl_rpg_slots_v021");
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length === 3) return arr;
      }
    } catch (e) {}
    return [null, null, null];
  },

  saveSlotsArr: function(arr) {
    try { localStorage.setItem(this.SLOTS_KEY, JSON.stringify(arr)); } catch (e) {}
  },

  saveToSlot: function(slotIdx) {
    if (!this.run) { SL.ui.toast("Нет активной игры!", "danger"); return; }
    var slots = this.getSlots();
    var copy = JSON.parse(JSON.stringify(this.run));
    copy.savedAt = new Date().toLocaleString("ru-RU");
    slots[slotIdx] = copy;
    this.saveSlotsArr(slots);
    this.saveRun();
    SL.ui.toast("Сохранено в Слот #" + (slotIdx + 1) + "!", "gold");
    SL.ui.render();
  },

  loadFromSlot: function(slotIdx) {
    var slots = this.getSlots();
    var target = slots[slotIdx];
    if (!target) { SL.ui.toast("Слот пуст!", "danger"); return; }
    this.run = this.migrateRun(JSON.parse(JSON.stringify(target)));
    this.saveRun();
    this.applyTheme();
    this.screen = this.run.combat ? "combat" : (this.run.currentGate ? "gate" : "main");
    SL.ui.toast("Загружен Слот #" + (slotIdx + 1) + " (v" + this.VERSION + ")", "gold");
    SL.ui.render();
  },

  deleteSlot: function(slotIdx) {
    var slots = this.getSlots();
    slots[slotIdx] = null;
    this.saveSlotsArr(slots);
    SL.ui.toast("Слот #" + (slotIdx + 1) + " очищен.");
    SL.ui.render();
  },

  loadAutosave: function() {
    var saved = this.loadRun();
    if (!saved) { SL.ui.toast("Автосохранение не найдено!", "danger"); return; }
    this.run = this.migrateRun(saved);
    this.saveRun();
    this.applyTheme();
    this.screen = this.run.combat ? "combat" : (this.run.currentGate ? "gate" : "main");
    SL.ui.render();
  },

  hardResetAll: function() {
    this.clearRun();
    try {
      localStorage.removeItem(this.SLOTS_KEY);
      localStorage.removeItem("sl_rpg_slots_v021");
    } catch (e) {}
    this.screen = "title";
    this.applyTheme();
    SL.ui.closeModal();
    SL.ui.toast("Все сохранения полностью удалены!", "danger");
    SL.ui.render();
  },

  getSkillLimit: function(level) {
    // Ячейки навыков в Профиле: Ур.1-2 = 2, Ур.3-4 = 3, Ур.5-6 = 4 ... до 16 ячеек
    return Math.min(16, 2 + Math.floor((level - 1) / 2));
  },

  getRankIndex: function(rank) {
    var idx = SL.data.rankOrder.indexOf(rank);
    return idx === -1 ? 0 : idx;
  },

  getExpForLevel: function(lvl) {
    return Math.floor(110 * Math.pow(lvl, 1.55) + lvl * 45);
  },

  getRespecCost: function() {
    var s = this.run;
    if (!s) return 1000;
    return 1000 + (s.level - 1) * 350;
  },

  respecStats: function() {
    var s = this.run;
    if (!s) return;
    var cost = this.getRespecCost();
    if (s.gold < cost) { SL.ui.toast("Недостаточно Золота Системы! Нужно " + cost.toLocaleString("ru-RU") + " 🪙", "danger"); return; }
    var refund = 0;
    var keys = ["str", "agi", "vit", "int", "per"];
    keys.forEach(function(k) {
      var base = (s.baseStats && typeof s.baseStats[k] === "number") ? s.baseStats[k] : 4;
      if (s.stats[k] > base) {
        refund += (s.stats[k] - base);
        s.stats[k] = base;
      }
    });
    if (refund <= 0) { SL.ui.toast("Все характеристики уже на базовом минимуме!", "warn"); return; }
    s.gold -= cost;
    s.statPoints += refund;
    this.recalcDerived(false);
    this.addLog("sys", "СБРОС ХАРАКТЕРИСТИК: Возвращено +" + refund + " очков статов за -" + cost.toLocaleString("ru-RU") + " 🪙.");
    SL.ui.toast("Сброшено! Доступно очков: " + s.statPoints, "gold");
    this.saveRun();
    SL.ui.render();
  },

  // === ТЁМНЫЕ ПЛЮШКИ И ЦЕНА КАРМЫ ===
  getKarmaEffects: function() {
    var k = this.run ? this.run.karma : 0;
    if (k <= -45) {
      return {
        tier: "Чёрный Злодей",
        atkPct: 18, crit: 12, goldPct: 20, darkPayMult: 1.25,
        repReqMult: 1.75, clinicMult: 2.0, taxMult: 1.45, repGainMult: 0.7,
        legalHighBlocked: true,
        pros: "+18% урона, +12% крита, +20% Золота с монстров, +25% доход тёмных дел",
        cons: "Переоценка требует +75% Репутации, клиника x2, налоги +45%, закрыты элитные легальные работы и дешёвые кредиты"
      };
    }
    if (k <= -15) {
      return {
        tier: "Ящер-Циник",
        atkPct: 8, crit: 5, goldPct: 8, darkPayMult: 1.12,
        repReqMult: 1.35, clinicMult: 1.4, taxMult: 1.25, repGainMult: 0.85,
        legalHighBlocked: (k <= -30),
        pros: "+8% урона, +5% крита, +8% Золота, +12% доход тёмных дел, доступ к теневым займам",
        cons: "Переоценка требует +35% Репутации, клиника +40%, налоги +25%" + (k <= -30 ? ", закрыты элитные работы (Ур.7+)" : "")
      };
    }
    if (k >= 45) {
      return {
        tier: "Светлый Герой",
        atkPct: 0, crit: 0, goldPct: 0, darkPayMult: 1.0,
        repReqMult: 0.85, clinicMult: 0.75, taxMult: 0.85, repGainMult: 1.25,
        legalHighBlocked: false,
        pros: "+25% к Репутации, -15% требований переоценки, клиника -25%, налоги -15%, элитные кредиты",
        cons: "Закрыты тёмные навыки и подпольные дела"
      };
    }
    if (k >= 15) {
      return {
        tier: "Добродушный",
        atkPct: 0, crit: 0, goldPct: 0, darkPayMult: 1.0,
        repReqMult: 0.92, clinicMult: 0.85, taxMult: 0.92, repGainMult: 1.12,
        legalHighBlocked: false,
        pros: "+12% к Репутации, скидка -15% в клинике, доступ к светлым навыкам и кредитам Банка",
        cons: "Нет тёмных бонусов урона и подпольных схем"
      };
    }
    return {
      tier: "Прагматик",
      atkPct: 0, crit: 0, goldPct: 0, darkPayMult: 1.0,
      repReqMult: 1.0, clinicMult: 1.0, taxMult: 1.0, repGainMult: 1.0,
      legalHighBlocked: false,
      pros: "Нейтральный баланс без штрафов Ассоциации",
      cons: "Нет ни светлых скидок, ни тёмных боевых бонусов"
    };
  },

  createNewRun: function(cfg) {
    var orig = SL.data.origins.find(function(o) { return o.id === cfg.origin; }) || SL.data.origins[0];
    var md = orig.mods || {};
    var startInv = { p_hp_small: 1, p_bandage: 1 };
    if (md.inv) Object.keys(md.inv).forEach(function(k) { startInv[k] = md.inv[k]; });

    var baseSt = {
      str: 4 + (md.str || 0),
      agi: 4 + (md.agi || 0),
      vit: 4 + (md.vit || 0),
      int: 4 + (md.int || 0),
      per: 4 + (md.per || 0)
    };

    var s = {
      version: this.VERSION,
      alive: true,
      name: (cfg.name || "").trim() || "Безымянный",
      origin: orig.id,
      rank: "E",
      level: 1,
      exp: 0,
      expNext: this.getExpForLevel(1),
      statPoints: 0,
      baseStats: baseSt,
      stats: {
        str: cfg.stats.str + (md.str || 0),
        agi: cfg.stats.agi + (md.agi || 0),
        vit: cfg.stats.vit + (md.vit || 0),
        int: cfg.stats.int + (md.int || 0),
        per: cfg.stats.per + (md.per || 0)
      },
      hp: 80, maxHp: 80,
      mp: 30, maxMp: 30,
      fatigue: 0,
      hunger: typeof md.hunger === "number" ? md.hunger : 90,
      injuries: [],
      won: Math.max(0, 35000 + (md.won || 0)),
      gold: 30 + (md.gold || 0),
      debt: md.debt || 0,
      loans: [],
      stones: md.stones || 0,
      karma: md.karma || 0,
      reputation: md.rep || 0,
      jinwooRelation: 0,
      jinwooDead: false,
      deadHunters: [],
      hunterRelations: {},
      party: [],
      day: 1,
      phase: 0,
      lastCityEventDay: 0,
      bmPassDay: 0,
      stonePrice: 17500,
      zoneId: "zone_slums",
      housingId: "h_basement",
      clothesId: md.clothesId || "c_rags",
      weaponId: md.weaponId || "w_none",
      armorId: "a_none",
      ringId: null,
      amuletId: null,
      runeId: null,
      inventory: startInv,
      ownedSkills: [],
      equippedSkills: [],
      gatesCleared: 0,
      bossesKilled: 0,
      monstersKilled: 0,
      defeats: 0,
      guild: null,
      activeGates: [],
      seenEvents: [],
      triggeredCanon: [],
      news: [],
      log: [],
      currentGate: null,
      combat: null
    };

    this.run = s;
    this.recalcDerived(true);
    SL.core.world.checkCanonEvents();
    SL.core.world.ensureGates();
    this.addLog("sys", "ПРОБУЖДЕНИЕ («" + orig.name + "»): Активирован Магазин Системы (" + SL.data.skills.length + " навыков).");
    this.addLog("warn", "ПРАВИЛА: Опыт идёт ТОЛЬКО за монстров. Купленные навыки вставляй в Ячейки в своём Профиле (клик по имени сверху)!");
    this.saveRun();
    this.applyTheme();
    this.screen = "main";
    this.tab = "city";
  },

  getAllWeapons: function() {
    var bm = (SL.data.blackMarket && SL.data.blackMarket.weapons) ? SL.data.blackMarket.weapons : [];
    return SL.data.items.weapons.concat(bm);
  },
  getAllArmors: function() {
    var bm = (SL.data.blackMarket && SL.data.blackMarket.armors) ? SL.data.blackMarket.armors : [];
    return SL.data.items.armors.concat(bm);
  },
  getAllArtifacts: function() {
    var bm = (SL.data.blackMarket && SL.data.blackMarket.artifacts) ? SL.data.blackMarket.artifacts : [];
    return (SL.data.artifacts || []).concat(bm);
  },

  getSkillMinPower: function(sk) {
    if (!sk) return 0;
    if (sk.requiresJinWooDead || sk.isSoloMythic || sk.isLootboxMythic) return 0;
    if (typeof sk.minPower === "number") return sk.minPower;
    var byRank = { E: 0, D: 190, C: 440, B: 860, A: 1550, S: 2700, SS: 4800 };
    return (byRank[sk.rank] !== undefined) ? byRank[sk.rank] : 0;
  },

  getMinPowerFromLegacyLevel: function(lv) {
    if (!lv || lv <= 1) return 0;
    var tbl = { 2: 110, 3: 160, 4: 220, 5: 280, 6: 350, 7: 420, 8: 500, 9: 590, 10: 680, 12: 860, 14: 1100, 16: 1350, 18: 1650, 20: 1950, 22: 2250 };
    if (tbl[lv] !== undefined) return tbl[lv];
    return Math.round(lv * 95);
  },

  // Работают ТОЛЬКО навыки в ячейках Профиля + надетые Артефакты и бонусы/проклятия снаряжения!
  getArtifact: function(slot) {
    if (!this.run) return null;
    var id = slot === "ring" ? this.run.ringId : (slot === "amulet" ? this.run.amuletId : this.run.runeId);
    if (!id) return null;
    return this.getAllArtifacts().find(function(a) { return a.id === id; }) || null;
  },

  unequipArtifact: function(slot) {
    if (!this.run) return;
    if (slot === "ring") this.run.ringId = null;
    else if (slot === "amulet") this.run.amuletId = null;
    else if (slot === "rune") this.run.runeId = null;
    this.recalcDerived(false);
    this.saveRun();
    SL.ui.toast("Артефакт снят.");
    SL.ui.render();
  },

  getPassiveTotals: function() {
    var s = this.run;
    var p = {
      atkPct: 0, magicPct: 0, crit: 0, hpPct: 0, mpPct: 0, def: 0, dodge: 0, injRes: 0, flee: 0, per: 0,
      goldPct: 0, lifesteal: 0, str: 0, agi: 0, vit: 0, int: 0, mpFlat: 0,
      selfHpTurnPct: 0, defPenalty: 0, hpPenaltyPct: 0, mpPenaltyPct: 0, extraFatigue: 0
    };
    if (!s) return p;
    s.equippedSkills.forEach(function(id) {
      var sk = SL.core.state.findSkill(id);
      if (!sk || sk.type !== "passive" || !sk.effect) return;
      var e = sk.effect;
      if (e.passAtkPct) p.atkPct += e.passAtkPct;
      if (e.passMagicPct) p.magicPct += e.passMagicPct;
      if (e.passCrit) p.crit += e.passCrit;
      if (e.passHpPct) p.hpPct += e.passHpPct;
      if (e.passMpPct) p.mpPct += e.passMpPct;
      if (e.passDef) p.def += e.passDef;
      if (e.passDodge) p.dodge += e.passDodge;
      if (e.passInjRes) p.injRes += e.passInjRes;
      if (e.passFlee) p.flee += e.passFlee;
      if (e.passPer) p.per += e.passPer;
      if (e.passGoldPct) p.goldPct += e.passGoldPct;
    });
    function applyCurse(c) {
      if (!c) return;
      if (c.selfHpTurnPct) p.selfHpTurnPct += c.selfHpTurnPct;
      if (c.defPenalty) p.defPenalty += c.defPenalty;
      if (c.hpPenaltyPct) p.hpPenaltyPct += c.hpPenaltyPct;
      if (c.mpPenaltyPct) p.mpPenaltyPct += c.mpPenaltyPct;
      if (c.extraFatigue) p.extraFatigue += c.extraFatigue;
    }
    var w = this.getWeapon(), a = this.getArmor();
    if (w.bonusStr) p.str += w.bonusStr;
    if (w.bonusAgi) p.agi += w.bonusAgi;
    if (w.bonusVit) p.vit += w.bonusVit;
    if (w.bonusInt) p.int += w.bonusInt;
    if (w.bonusPer) p.per += w.bonusPer;
    if (w.mp) p.mpFlat += w.mp;
    if (w.lifesteal) p.lifesteal += w.lifesteal;
    applyCurse(w.curse);

    if (a.mp) p.mpFlat += a.mp;
    if (a.dodge) p.dodge += a.dodge;
    if (a.lifesteal) p.lifesteal += a.lifesteal;
    applyCurse(a.curse);

    ["ring", "amulet", "rune"].forEach(function(sl) {
      var art = SL.core.state.getArtifact(sl);
      if (!art) return;
      var m = art.mods || {};
      if (m.atkPct) p.atkPct += m.atkPct;
      if (m.magicPct) p.magicPct += m.magicPct;
      if (m.crit) p.crit += m.crit;
      if (m.hpPct) p.hpPct += m.hpPct;
      if (m.mpPct) p.mpPct += m.mpPct;
      if (m.def) p.def += m.def;
      if (m.dodge) p.dodge += m.dodge;
      if (m.injRes) p.injRes += m.injRes;
      if (m.flee) p.flee += m.flee;
      if (m.per) p.per += m.per;
      if (m.goldPct) p.goldPct += m.goldPct;
      if (m.lifesteal) p.lifesteal += m.lifesteal;
      applyCurse(art.curse);
    });
    var pb = SL.core.world.getPartyBonuses();
    p.atkPct += pb.atkPct;
    p.def += Math.floor(pb.defPct * 0.5);
    p.hpPct += pb.hpPct;
    p.mpPct += pb.mpPct;
    p.crit += pb.crit;
    p.dodge += pb.dodge;
    p.goldPct += pb.goldPct;
    p.flee += pb.flee;
    return p;
  },

  findSkill: function(id) { return SL.data.skills.find(function(k) { return k.id === id; }); },
  getWeapon: function() { var id = this.run ? this.run.weaponId : "w_none"; return this.getAllWeapons().find(function(w) { return w.id === id; }) || SL.data.items.weapons[0]; },
  getArmor: function() { var id = this.run ? this.run.armorId : "a_none"; return this.getAllArmors().find(function(a) { return a.id === id; }) || SL.data.items.armors[0]; },
  getClothes: function() { var id = this.run ? this.run.clothesId : "c_rags"; return SL.data.clothes.find(function(c) { return c.id === id; }) || SL.data.clothes[0]; },
  getHousing: function() { var id = this.run ? this.run.housingId : "h_basement"; return SL.data.housing.find(function(h) { return h.id === id; }) || SL.data.housing[0]; },
  getZone: function() { var id = this.run ? this.run.zoneId : "zone_slums"; return SL.data.zones.find(function(z) { return z.id === id; }) || SL.data.zones[0]; },
  getStyleScore: function() { return this.run ? (this.getClothes().style + this.getHousing().styleBonus) : 0; },

  recalcDerived: function(fullRestore) {
    var s = this.run; if (!s) return;
    var armor = this.getArmor(), pass = this.getPassiveTotals();
    var hpMult = Math.max(0.4, 1 + (pass.hpPct - pass.hpPenaltyPct) / 100);
    var mpMult = Math.max(0.35, 1 + (pass.mpPct - pass.mpPenaltyPct) / 100);
    s.maxHp = Math.max(30, Math.floor((55 + (s.stats.vit + pass.vit) * 8 + armor.hp) * hpMult));
    s.maxMp = Math.max(10, Math.floor((18 + (s.stats.int + pass.int) * 5 + pass.mpFlat) * mpMult));
    if (fullRestore) { s.hp = s.maxHp; s.mp = s.maxMp; }
    else {
      if (s.hp > s.maxHp) s.hp = s.maxHp;
      if (s.mp > s.maxMp) s.mp = s.maxMp;
    }
  },

  getPowerRating: function() {
    var s = this.run; if (!s) return 0;
    var w = this.getWeapon(), a = this.getArmor(), pass = this.getPassiveTotals();
    var artCnt = (s.ringId ? 1 : 0) + (s.amuletId ? 1 : 0) + (s.runeId ? 1 : 0);
    return Math.floor(
      (s.stats.str + pass.str + s.stats.agi + pass.agi + s.stats.vit + pass.vit + s.stats.int + pass.int + s.stats.per + pass.per) * 2.4 +
      w.atk * 2.6 + (a.def + pass.def) * 2.6 + s.equippedSkills.length * 18 + artCnt * 22 + s.level * 12 + SL.core.world.getPartyBonuses().partyPower
    );
  },

  getDailyPassiveCosts: function() {
    var s = this.run; if (!s) return { total: 0, rent: 0, living: 0, tax: 0, gear: 0, guild: 0, wages: 0 };
    var kEff = this.getKarmaEffects();
    var rent = this.getHousing().dailyRent;
    var living = 8000 + s.level * 2500; // Коммуналка, транспорт, связь
    var taxMap = { E: 6000, D: 22000, C: 65000, B: 180000, A: 480000, S: 1250000, SS: 3200000 };
    var tax = Math.floor((taxMap[s.rank] || 6000) * kEff.taxMult);
    var artPrice = (this.getArtifact("ring") ? this.getArtifact("ring").price : 0) +
                   (this.getArtifact("amulet") ? this.getArtifact("amulet").price : 0) +
                   (this.getArtifact("rune") ? this.getArtifact("rune").price : 0);
    var gear = Math.floor((this.getWeapon().price + this.getArmor().price + artPrice * 0.5) * 0.01);
    var guild = s.guild ? s.guild.level * 90000 : 0;
    var wages = SL.core.world.getPartyDailyWages();
    return { rent: rent, living: living, tax: tax, gear: gear, guild: guild, wages: wages, total: rent + living + tax + gear + guild + wages };
  },

  getAlignment: function(karma) {
    if (karma >= 45) return { title: "Светлый Герой", css: "txt-success" };
    if (karma >= 15) return { title: "Добродушный", css: "txt-accent" };
    if (karma > -15) return { title: "Прагматик", css: "txt-dim" };
    if (karma > -45) return { title: "Ящер-Циник", css: "txt-warn" };
    return { title: "Чёрный Злодей", css: "txt-danger" };
  },

  applyTheme: function() {
    document.body.classList.remove("theme-blue", "theme-crimson", "theme-violet");
    if (this.run && this.run.ownedSkills.indexOf("shadow_extraction") !== -1) document.body.classList.add("theme-violet");
    else if (this.run && this.run.karma <= -25) document.body.classList.add("theme-crimson");
    else document.body.classList.add("theme-blue");
  },

  addReputation: function(delta) {
    if (!this.run || !delta) return;
    if (delta > 0) {
      var kEff = this.getKarmaEffects();
      delta = Math.max(1, Math.round(delta * kEff.repGainMult));
    }
    this.run.reputation += delta;
  },

  // Опыт начисляется ТОЛЬКО за убийство монстров!
  addExp: function(amount) {
    var s = this.run;
    if (!s || amount <= 0) return;
    s.exp += amount;
    while (s.exp >= s.expNext) {
      s.exp -= s.expNext;
      s.level += 1;
      s.statPoints += 2;
      s.expNext = this.getExpForLevel(s.level);
      this.recalcDerived(false);
      s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.25));
      s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.25));
      var lim = this.getSkillLimit(s.level);
      this.addLog("sys", "УРОВЕНЬ ПОВЫШЕН → Ур. " + s.level + "! (+2 очка статов • Ячеек навыков: " + lim + ")");
      SL.ui.toast("НОВЫЙ УРОВЕНЬ: " + s.level + "! (+2 стата)", "gold");
      SL.ui.spawnFloatText("LEVEL UP!", "#fbbf24");
    }
  },

  addKarma: function(delta) {
    if (!delta) return;
    this.run.karma = Math.max(-100, Math.min(100, this.run.karma + delta));
    this.applyTheme();
  },

  addLog: function(type, text) {
    if (!this.run) return;
    var pNames = ["Утро", "День", "Вечер", "Ночь"];
    this.run.log.unshift({ stamp: "Д" + this.run.day + " " + (pNames[this.run.phase] || "Утро"), type: type, text: text });
    if (this.run.log.length > 45) this.run.log.pop();
  },

  // ПОРАЖЕНИЕ БЕЗ КОНЕЧНОЙ СМЕРТИ: Эвакуация, падение Репутации, потеря лута рейда, травма и счёт за скорую!
  triggerDefeat: function(cause, repPenalty) {
    var s = this.run;
    if (!s) return;
    var pen = typeof repPenalty === "number" ? repPenalty : (20 + this.getRankIndex(s.rank) * 12);
    var lostGold = s.currentGate ? s.currentGate.lootGold : 0;
    var lostStones = s.currentGate ? s.currentGate.lootStones : 0;
    var medBill = 40000 + this.getRankIndex(s.rank) * 35000;

    s.reputation -= pen;
    s.defeats = (s.defeats || 0) + 1;
    s.currentGate = null;
    s.combat = null;
    if (typeof s.phase !== "number" || s.phase < 0 || s.phase >= 4) s.phase = 0;
    s.hp = Math.max(1, Math.floor(s.maxHp * 0.25));
    s.mp = Math.max(0, Math.floor(s.maxMp * 0.25));
    s.fatigue = Math.min(100, Math.max(60, s.fatigue));
    if (s.hunger <= 0) s.hunger = 25; // Врачи прокапали глюкозу
    if (s.injuries.indexOf("Тяжёлое истощение") === -1) s.injuries.push("Тяжёлое истощение");

    if (s.won >= medBill) s.won -= medBill;
    else {
      var diff = medBill - s.won;
      s.won = 0;
      s.debt += diff;
    }

    this.lastDefeat = {
      cause: cause,
      repLost: pen,
      lostGold: lostGold,
      lostStones: lostStones,
      medBill: medBill
    };
    this.addLog("bad", "ПОРАЖЕНИЕ: " + cause + " Эвакуация в госпиталь: Репутация -" + pen + ", счёт -" + medBill.toLocaleString("ru-RU") + " ₩.");
    this.saveRun();
    this.screen = "defeat";
    SL.ui.render();
  },

  exportSaveCode: function() {
    return btoa(unescape(encodeURIComponent(JSON.stringify({ run: this.run, slots: this.getSlots() }))));
  },

  importSaveCode: function(code) {
    try {
      var bundle = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      if (bundle.slots && Array.isArray(bundle.slots)) this.saveSlotsArr(bundle.slots);
      if (bundle.run) {
        this.run = this.migrateRun(bundle.run);
        this.saveRun();
      } else this.clearRun();
      this.applyTheme();
      this.screen = "title";
      SL.ui.toast("Данные загружены и синхронизированы!", "gold");
      SL.ui.render();
    } catch (e) { SL.ui.toast("Неверный код сохранения!", "danger"); }
  }
};

// ==========================================
// КАЛЕНДАРЬ, ЖЁСТКИЙ ГОЛОД (-30% HP/ХОД), ДОЛГИ И КРЕДИТЫ
// ==========================================
SL.core.time = {
  PHASES: ["Утро", "День", "Вечер", "Ночь"],

  advancePhase: function(steps, extraHunger) {
    var s = SL.core.state.run;
    if (!s) return;
    steps = steps || 1;
    var hLoss = extraHunger || 12;

    for (var i = 0; i < steps; i++) {
      s.phase += 1;
      var rolledNewDay = false;
      if (s.phase >= 4) {
        s.phase = 0;
        s.day += 1;
        rolledNewDay = true;
      }
      s.hunger = Math.max(0, s.hunger - hLoss);

      // ИСПРАВЛЕННЫЙ ГОЛОД: при 0% сытости КАЖДЫЙ ХОД снимается 30% от макс. HP!
      if (s.hunger <= 0) {
        var starveDmg = Math.max(1, Math.ceil(s.maxHp * 0.30));
        s.hp -= starveDmg;
        s.fatigue = Math.min(100, s.fatigue + 15);
        SL.core.triggerStarveFX && SL.core.triggerStarveFX();
        SL.ui.triggerShake();
        SL.core.state.addLog("bad", "КРИТИЧЕСКИЙ ГОЛОД! Отнято -30% макс. HP (-" + starveDmg + " HP) и +15% усталости! Сон не спасёт — срочно поешь!");
        if (s.hp <= 0) {
          SL.core.state.triggerDefeat("Голодный обморок и истощение на улицах Сеула.", 25);
          return;
        }
      }

      if (s.injuries.indexOf("Кровотечение") !== -1) {
        s.hp -= 9;
        SL.core.state.addLog("bad", "Кровотечение отнимает 9 HP!");
        if (s.hp <= 0) {
          SL.core.state.triggerDefeat("Потерял сознание от кровопотери.", 20);
          return;
        }
      }

      if (rolledNewDay) {
        this.onNewDay();
        if (SL.core.state.screen === "defeat") return;
      }
    }
    SL.core.state.saveRun();
  },

  onNewDay: function() {
    var s = SL.core.state.run, h = SL.core.state.getHousing();

    // НОЧНОЙ СОН: не спасает при голоде (<=20%) и НЕ работает дома, если есть ДОЛГ!
    if (!s.currentGate) {
      if (s.debt > 0) {
        s.fatigue = Math.min(100, s.fatigue + 12);
        SL.core.state.addLog("bad", "Арендодатель не пустил тебя в квартиру из-за долга! Ночёвка на улице (+12% уст., нет лечения).");
      } else if (s.hunger <= 20) {
        SL.core.state.addLog("bad", "Из-за сильного голода ты не смог уснуть ночью — HP и усталость НЕ восстановились!");
      } else {
        s.fatigue = Math.max(0, s.fatigue - Math.floor(h.restFat * 0.55));
        s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.4));
        if (s.injuries.length === 0) s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * h.restHpPct * 0.5));
      }
    }

    // Ежедневные проценты и сроки по активным КРЕДИТАМ
    var activeLoans = [];
    s.loans.forEach(function(ln) {
      ln.owed = Math.floor(ln.owed * (1 + ln.dailyRate));
      ln.daysLeft -= 1;
      if (ln.daysLeft <= 0) {
        s.debt += ln.owed;
        s.reputation -= 18;
        SL.core.state.addLog("bad", "ПРОСРОЧЕН КРЕДИТ «" + ln.name + "»! Сумма " + ln.owed.toLocaleString("ru-RU") + " ₩ переведена в жёсткий Долг, Репутация -18!");
      } else {
        activeLoans.push(ln);
      }
    });
    s.loans = activeLoans;

    // Доход своей гильдии
    var costs = SL.core.state.getDailyPassiveCosts();
    if (s.guild) {
      var gIncome = s.guild.level * 145000 + s.guild.members * 32000;
      s.won += gIncome;
      SL.core.state.addLog("good", "Гильдия «" + s.guild.name + "» принесла доход: +" + gIncome.toLocaleString("ru-RU") + " ₩.");
    }

    // Пассивные ежедневные расходы
    if (s.won >= costs.total) {
      s.won -= costs.total;
      SL.core.state.addLog("warn", "Ежедневные расходы: -" + costs.total.toLocaleString("ru-RU") + " ₩.");
    } else {
      var shortfall = costs.total - s.won;
      s.won = 0; s.debt += shortfall; s.reputation -= 4;
      SL.core.state.addLog("bad", "ДОЛГ! Не хватило Вон на аренду, налоги и зарплаты: +" + shortfall.toLocaleString("ru-RU") + " ₩ в долг! Арендодатель заблокировал дверь.");
      if (costs.wages > 0 && Array.isArray(s.party) && s.party.length > 0) {
        var deserters = [];
        s.party.forEach(function(pid) {
          var h = SL.core.world.getHunterById(pid);
          if (!h) return;
          var nr = (s.hunterRelations[pid] || 0) - 7;
          s.hunterRelations[pid] = nr;
          if ((h.traitKey === "greedy" || h.traitKey === "psycho") && nr <= -12) {
            deserters.push(h);
          }
        });
        if (deserters.length > 0) {
          deserters.forEach(function(d) {
            s.party = s.party.filter(function(pid) { return pid !== d.id; });
            SL.core.state.addLog("bad", "ЗАБАСТОВКА: Напарник " + d.name + " покинул твой отряд из-за невыплаты зарплаты!");
          });
          SL.core.state.recalcDerived(false);
        } else {
          SL.core.state.addLog("warn", "Задержка зарплаты напарникам! Отношения со всем отрядом -7.");
        }
      }
    }

    if (s.debt > 0) {
      s.debt = Math.floor(s.debt * 1.10);
      if (s.debt >= 150000 && Math.random() < 0.35) {
        s.hp = Math.max(1, s.hp - 22); s.fatigue = Math.min(100, s.fatigue + 15);
        SL.core.state.addLog("bad", "КОЛЛЕКТОРЫ подкараулили тебя из-за просроченного долга! (-22 HP)");
      }
    }

    var swing = Math.floor((Math.random() - 0.48) * 7500);
    s.stonePrice = Math.max(11500, Math.min(38000, s.stonePrice + swing));
    SL.core.world.tickGates();
    SL.core.world.checkCanonEvents();
  }
};

// ==========================================
// МИР, БАНК/КРЕДИТЫ, РЕЙТИНГИ, ВРАТА (С ДОПУСКОМ ПО РАНГУ)
// ==========================================
SL.core.world = {
  DISTRICTS: ["Каннам", "Мапо", "Сонпа", "Йонсан", "Чонно", "Хондэ", "Промзона", "Порт Инчхон"],

  checkCanonEvents: function() {
    var s = SL.core.state.run; if (!s || s.jinwooDead) return;
    SL.data.canonTimeline.forEach(function(ev) {
      if (s.day >= ev.day && s.triggeredCanon.indexOf(ev.id) === -1) {
        s.triggeredCanon.push(ev.id);
        s.news.unshift({ day: s.day, headline: ev.headline, jinwooStatus: ev.jinwooStatus });
        SL.core.state.addLog("sys", "ХРОНИКА ДНЯ " + s.day + ": " + ev.headline);
      }
    });
  },

  getCurrentJinWoo: function() {
    var s = SL.core.state.run;
    if (s && s.jinwooDead) return { jinwooStatus: "☠ УБИТ ВТОРЫМ ИГРОКОМ (Канон сломан!)", jinwooPower: 0 };
    var cur = SL.data.canonTimeline[0];
    if (!s) return cur;
    SL.data.canonTimeline.forEach(function(ev) { if (s.day >= ev.day) cur = ev; });
    return cur;
  },

  getHunterSnapshot: function(h) {
    var s = SL.core.state.run, copy = Object.assign({}, h);
    copy.isDead = s && s.deadHunters.indexOf(h.id) !== -1;
    copy.relation = (s && s.hunterRelations && typeof s.hunterRelations[h.id] === "number")
      ? s.hunterRelations[h.id] : (h.isJinWoo && s ? s.jinwooRelation : 0);
    if (h.isJinWoo && s) {
      var jw = this.getCurrentJinWoo();
      copy.power = jw.jinwooPower; copy.bio = jw.jinwooStatus + ". " + h.bio;
      copy.officialRank = (s.day >= 70 && !s.jinwooDead) ? "S" : "E";
      var scale = Math.max(1, copy.power / 12);
      copy.hp = Math.floor(55 * Math.pow(scale, 0.85));
      copy.atk = Math.floor(13 * Math.pow(scale, 0.72));
      copy.def = Math.floor(4 * Math.pow(scale, 0.72));
      copy.gold = Math.min(50000, Math.floor(40 * Math.pow(scale, 0.9)));
      copy.won = Math.min(25000000, Math.floor(50000 * Math.pow(scale, 0.85)));
      copy.exp = Math.min(8000, Math.floor(25 * Math.pow(scale, 0.8)));
    } else copy.officialRank = h.rank;
    return copy;
  },

  getHunterById: function(id) {
    var raw = SL.data.hunters.find(function(x) { return x.id === id; });
    return raw ? this.getHunterSnapshot(raw) : null;
  },

  // === КОМАНДА И ОТНОШЕНИЯ С NPC (ЭТАП 3Б) ===
  MAX_COMPANIONS: 7, // +1 Игрок = максимум 8 бойцов в отряде

  getPartyMembers: function() {
    var s = SL.core.state.run;
    if (!s || !Array.isArray(s.party)) return [];
    var self = this;
    return s.party.map(function(id) { return self.getHunterById(id); }).filter(function(h) { return h && !h.isDead; });
  },

  // Ежедневная зарплата нанятого напарника (случайные охотники у Врат зарплату не берут — только долю в рейде!)
  getCompanionWage: function(h) {
    if (!h) return 0;
    var base = Math.max(5000, Math.round(((h.hireFee || 25000) * 0.14) / 1000) * 1000);
    var rel = h.relation || 0;
    if (h.traitKey === "greedy" && rel < 10) base = Math.round((base * 1.25) / 1000) * 1000;
    else if (rel >= 50) base = Math.round((base * 0.70) / 1000) * 1000;
    else if (rel >= 25) base = Math.round((base * 0.85) / 1000) * 1000;
    return Math.max(4000, base);
  },

  getPartyDailyWages: function() {
    var members = this.getPartyMembers(), self = this, total = 0;
    members.forEach(function(m) { total += self.getCompanionWage(m); });
    return total;
  },

  // Внутри Врат учитывается фактический состав рейда (личная команда + случайные охотники), в городе — личный отряд!
  getActiveSquadMembers: function() {
    var s = SL.core.state.run;
    if (s && s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
      return s.currentGate.raidSquad.filter(function(m) { return m.alive !== false; });
    }
    return this.getPartyMembers();
  },

  getPartyLootSharePct: function() {
    var members = this.getActiveSquadMembers();
    var sum = 0;
    members.forEach(function(m) {
      if (m.isRandom) {
        sum += (m.lootShare || 15);
      } else {
        var rel = m.relation || 0;
        var disc = rel >= 50 ? 0.65 : (rel >= 25 ? 0.82 : 1.0);
        sum += Math.max(4, Math.round((m.lootShare || 12) * disc));
      }
    });
    return Math.min(80, sum);
  },

  getPartyBonuses: function() {
    var members = this.getActiveSquadMembers();
    var b = {
      partyPower: 0, atkPct: 0, defPct: 0, hpPct: 0, mpPct: 0,
      crit: 0, dodge: 0, goldPct: 0, expPct: 0, flee: 0, healAfterPct: 0,
      hasHealer: false, hasTank: false, hasScout: false, traitorRisk: 0
    };
    members.forEach(function(m) {
      b.partyPower += (m.power || 0);
      var rk = m.roleKey || "fighter";
      var tk = m.traitKey || "brave";
      var rel = m.relation || 0;
      if (rk === "tank") { b.hasTank = true; b.defPct += 12; b.hpPct += 8; }
      else if (rk === "healer") { b.hasHealer = true; b.healAfterPct += 0.14; }
      else if (rk === "mage") { b.atkPct += 10; b.mpPct += 10; }
      else if (rk === "assassin") { b.atkPct += 12; b.crit += 8; }
      else if (rk === "ranger") { b.crit += 10; b.atkPct += 6; }
      else if (rk === "scout") { b.hasScout = true; b.goldPct += 8; b.flee += 10; }
      else { b.atkPct += 8; }

      if (tk === "loyal") { b.hpPct += 5; }
      else if (tk === "brave") { b.atkPct += 5; }
      else if (tk === "tactical") { b.dodge += 5; b.flee += 6; }
      else if (tk === "psycho") { b.crit += 7; if (rel < 20) b.traitorRisk += 0.08; }
      else if (tk === "greedy") { b.goldPct += 6; if (rel < 15) b.traitorRisk += 0.12; }
      else if (tk === "coward") { b.flee += 8; if (rel < 10) b.traitorRisk += 0.10; }
    });
    b.traitorRisk = Math.min(0.45, b.traitorRisk);
    return b;
  },

  hireCompanion: function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (!s || !h) return;
    if (h.isDead) { SL.ui.toast("Этот охотник мёртв!", "danger"); return; }
    if (s.party.indexOf(hunterId) !== -1) { SL.ui.toast(h.name + " уже в твоём отряде!", "warn"); return; }
    if (s.party.length >= this.MAX_COMPANIONS) { SL.ui.toast("Отряд полон (макс. 7 напарников + ты = 8)!", "danger"); return; }
    var myIdx = SL.core.state.getRankIndex(s.rank);
    var rawRank = h.officialRank || h.rank;
    var hIdx = rawRank === "S+" ? SL.data.rankOrder.length - 1 : SL.core.state.getRankIndex(rawRank);
    if (hIdx > myIdx + 2) {
      SL.ui.toast("Слишком высокий ранг для твоего статуса (нужен ранг не ниже " + SL.data.rankOrder[Math.max(0, hIdx - 2)] + ")!", "danger");
      return;
    }
    var rel = h.relation || 0;
    var actualFee = h.hireFee || 25000;
    if (h.traitKey === "greedy" && rel < -10) actualFee = Math.floor(actualFee * 1.5);
    else if (rel >= 40) actualFee = Math.floor(actualFee * 0.75);
    if (s.won < actualFee) { SL.ui.toast("Недостаточно Вон для найма (" + actualFee.toLocaleString("ru-RU") + " ₩)!", "danger"); return; }

    s.won -= actualFee;
    s.party.push(hunterId);
    s.hunterRelations[hunterId] = rel + 10;
    if (h.isJinWoo) s.jinwooRelation = rel + 10;
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("good", "НАЁМ: " + h.name + " [" + rawRank + ", " + h.role + "] вступил в твой отряд (-" + actualFee.toLocaleString("ru-RU") + " ₩, доля лута " + (h.lootShare || 12) + "%).");
    SL.ui.toast(h.name + " теперь в команде!", "gold");
    SL.core.state.saveRun();
    SL.ui.showHunterDossier(hunterId);
    SL.ui.render();
  },

  dismissCompanion: function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (!s || !h) return;
    s.party = s.party.filter(function(id) { return id !== hunterId; });
    var nextRel = (s.hunterRelations[hunterId] || 0) - 8;
    s.hunterRelations[hunterId] = nextRel;
    if (h.isJinWoo) s.jinwooRelation = nextRel;
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("warn", h.name + " покинул твой отряд (Отношения -8).");
    SL.ui.toast(h.name + " ушёл из отряда.");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  },

  giftCompanion: function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (!s || !h || h.isDead) return;
    var giftCost = Math.max(25000, Math.floor((h.hireFee || 30000) * 0.25));
    if (s.won < giftCost) { SL.ui.toast("Нужно " + giftCost.toLocaleString("ru-RU") + " ₩ на подарок/премию!", "danger"); return; }
    s.won -= giftCost;
    var prevRel = s.hunterRelations[hunterId] || 0;
    var nextRel = Math.min(100, prevRel + 18);
    s.hunterRelations[hunterId] = nextRel;
    if (h.isJinWoo) s.jinwooRelation = nextRel;
    SL.core.state.addLog("good", "Ты выплатил премию/подарок " + h.name + " (-" + giftCost.toLocaleString("ru-RU") + " ₩) → Отношения " + nextRel + "!");
    SL.ui.toast("Отношения с " + h.name + ": " + nextRel + "!", "gold");
    SL.core.state.saveRun();
    if (!document.getElementById("modal-overlay").classList.contains("hidden")) {
      SL.ui.showHunterDossier(hunterId);
    }
    SL.ui.render();
  },

  ensureGates: function() {
    var s = SL.core.state.run; if (!s) return;
    // Всегда гарантируем хотя бы 1 врата текущего ранга игрока, чтобы можно было качаться
    var hasOwn = s.activeGates.some(function(g) { return g.rank === s.rank; });
    if (!hasOwn) this.spawnGate(s.rank);
    while (s.activeGates.length < 4) this.spawnGate();
  },

  spawnGate: function(forcedRank) {
    var s = SL.core.state.run, rank = forcedRank || "E";
    if (!forcedRank) {
      var rIdx = SL.core.state.getRankIndex(s.rank);
      var pool = ["E"];
      if (rIdx >= 0) pool.push("D");
      if (rIdx >= 1) pool.push("C");
      if (rIdx >= 2) pool.push("B");
      if (rIdx >= 3) pool.push("A");
      if (rIdx >= 4) pool.push("S");
      if (rIdx >= 5) pool.push("SS");
      rank = pool[Math.floor(Math.random() * pool.length)];
    }
    var cfg = SL.core.raid.getGateConfig(rank);
    var dist = this.DISTRICTS[Math.floor(Math.random() * this.DISTRICTS.length)];
    s.activeGates.push({
      id: "g_" + Date.now() + "_" + Math.floor(Math.random() * 99999),
      rank: rank, district: dist, daysLeft: 5 + Math.floor(Math.random() * 3),
      roomsTotal: cfg.rooms, entryFee: cfg.fee,
      minTeam: cfg.minTeam, maxTeam: cfg.maxTeam,
      minibossRooms: cfg.minibossRooms.slice(),
      isRed: (rank !== "E" && Math.random() < 0.14)
    });
  },

  tickGates: function() {
    var s = SL.core.state.run, rem = [];
    s.activeGates.forEach(function(g) {
      g.daysLeft -= 1;
      if (g.daysLeft <= 0) {
        s.stonePrice = Math.min(42000, s.stonePrice + 3000);
        var msg = "ПРОРЫВ ВРАТ [" + g.rank + "-ранг] в районе " + g.district + "! Цены на камни взлетели.";
        s.news.unshift({ day: s.day, headline: msg });
        SL.core.state.addLog("bad", msg);
      } else rem.push(g);
    });
    s.activeGates = rem;
    this.ensureGates();
  },

  // === БАНК И КРЕДИТЫ ===
  takeLoan: function(offerId) {
    var s = SL.core.state.run;
    var off = SL.data.loanOffers.find(function(x) { return x.id === offerId; });
    if (!off) return;
    if (s.loans.length >= 2) { SL.ui.toast("Нельзя иметь больше 2 активных кредитов одновременно!", "danger"); return; }
    if (s.loans.some(function(l) { return l.id === off.id; })) { SL.ui.toast("Этот кредит уже оформлен!", "danger"); return; }
    if (s.reputation < off.minRep) { SL.ui.toast("Отказ! Нужна Репутация ≥ " + off.minRep, "danger"); return; }
    if (s.karma < off.minKarma) { SL.ui.toast("Отказ банка из-за дурной Кармы (нужна ≥ " + off.minKarma + ")", "danger"); return; }
    if (typeof off.maxKarma === "number" && s.karma > off.maxKarma) { SL.ui.toast("Синдикат работает только со злодеями (Карма ≤ " + off.maxKarma + ")", "danger"); return; }
    if (SL.core.state.getRankIndex(s.rank) < off.minRankIdx) { SL.ui.toast("Отказ! Слишком низкий ранг охотника.", "danger"); return; }

    s.won += off.amount;
    s.loans.push({
      id: off.id, name: off.name, lender: off.lender,
      principal: off.amount, owed: off.amount,
      dailyRate: off.dailyRate, daysLeft: off.termDays
    });
    SL.core.state.addLog("warn", "Оформлен кредит «" + off.name + "»: +" + off.amount.toLocaleString("ru-RU") + " ₩ (" + Math.round(off.dailyRate * 100) + "%/день, " + off.termDays + " дн.).");
    SL.ui.toast("Получено +" + off.amount.toLocaleString("ru-RU") + " ₩!", "gold");
    SL.core.state.saveRun(); SL.ui.render();
  },

  repayLoan: function(loanIdx, full) {
    var s = SL.core.state.run;
    var ln = s.loans[loanIdx];
    if (!ln || s.won <= 0) return;
    var toPay = full ? Math.min(ln.owed, s.won) : Math.min(ln.owed, Math.min(s.won, Math.ceil(ln.owed * 0.25)));
    if (toPay <= 0) return;
    s.won -= toPay;
    ln.owed -= toPay;
    if (ln.owed <= 0) {
      s.loans.splice(loanIdx, 1);
      SL.core.state.addReputation(5);
      SL.core.state.addLog("good", "Кредит «" + ln.name + "» полностью закрыт! (+5 Реп.)");
      SL.ui.toast("Кредит полностью погашен!", "gold");
    } else {
      SL.core.state.addLog("neutral", "Внесён платёж по кредиту «" + ln.name + "»: -" + toPay.toLocaleString("ru-RU") + " ₩ (остаток " + ln.owed.toLocaleString("ru-RU") + " ₩).");
      SL.ui.toast("Платёж внесён!", "gold");
    }
    SL.core.state.saveRun(); SL.ui.render();
  },

  travelZone: function(zoneId) {
    var s = SL.core.state.run, z = SL.data.zones.find(function(x) { return x.id === zoneId; });
    if (!z) return;
    var zPow = SL.core.state.getMinPowerFromLegacyLevel(z.minLevel); if (SL.core.state.getPowerRating() < zPow) { SL.ui.toast("Зона закрыта! Нужна Мощь ≥ " + zPow.toLocaleString("ru-RU"), "danger"); return; }
    if (SL.core.state.getStyleScore() < z.minStyle) { SL.ui.toast("Нужен Стиль ≥ " + z.minStyle, "danger"); return; }
    s.zoneId = z.id;
    SL.core.state.addLog("neutral", "Переход в район: " + z.name + ".");
    SL.ui.toast("Район: " + z.name);
    SL.core.state.saveRun(); SL.ui.render();
  },

  // Подработки НЕ дают опыт (опыт строго за монстров!)
  doJob: function(jobId, isDark) {
    var s = SL.core.state.run, list = isDark ? SL.data.darkJobs : SL.data.jobs;
    var j = list.find(function(x) { return x.id === jobId; });
    if (!j) return;
    var kEff = SL.core.state.getKarmaEffects();
    var jPow = SL.core.state.getMinPowerFromLegacyLevel(j.minLevel); if (SL.core.state.getPowerRating() < jPow) { SL.ui.toast("Закрыто до Мощи " + jPow.toLocaleString("ru-RU") + "!", "danger"); return; }
    if (!isDark && SL.core.state.getStyleScore() < (j.minStyle || 0)) { SL.ui.toast("Нужен Стиль ≥ " + j.minStyle + "!", "danger"); return; }
    if (!isDark && j.minLevel >= 7 && kEff.legalHighBlocked) { SL.ui.toast("Элитные заказчики не нанимают отъявленных злодеев (Карма ≤ -30)!", "danger"); return; }
    if (isDark && s.karma > j.maxKarma) { SL.ui.toast("Нужна Карма ≤ " + j.maxKarma + "!", "danger"); return; }
    if (s.fatigue >= 88) { SL.ui.toast("Слишком устал! Сначала отдохни.", "danger"); return; }

    s.fatigue = Math.min(100, s.fatigue + j.fat);
    var pay = Math.floor((j.payMin + Math.random() * (j.payMax - j.payMin)) * SL.core.state.getClothes().payMult * (isDark ? kEff.darkPayMult : 1));
    if (!isDark) {
      s.won += pay;
      SL.core.state.addReputation(j.rep);
      SL.core.state.addLog("good", "Подработка «" + j.name + "»: +" + pay.toLocaleString("ru-RU") + " ₩, +" + j.rep + " Реп. (Опыт дают только монстры).");
      SL.ui.spawnFloatText("+" + Math.floor(pay / 1000) + "к ₩", "#fbbf24");
    } else {
      SL.core.state.addKarma(j.karma); s.reputation -= 4;
      if (Math.random() < j.risk) {
        s.hp -= j.riskDmg; var halfPay = Math.floor(pay * 0.45); s.won += halfPay; SL.ui.triggerShake();
        SL.core.state.addLog("bad", "Провал «" + j.name + "»! -" + j.riskDmg + " HP, +" + halfPay.toLocaleString("ru-RU") + " ₩.");
        if (s.hp <= 0) { SL.core.state.triggerDefeat("Избит и брошен во время тёмного дела «" + j.name + "».", 25); return; }
      } else {
        s.won += pay; var gMsg = "";
        if (j.goldBonus) { s.gold += j.goldBonus; gMsg = ", +" + j.goldBonus + " 🪙"; }
        SL.core.state.addLog("warn", "Тёмное дело «" + j.name + "» чисто: +" + pay.toLocaleString("ru-RU") + " ₩" + gMsg + ".");
        SL.ui.spawnFloatText("+" + Math.floor(pay / 1000) + "к ₩", "#f43f5e");
      }
    }
    SL.core.time.advancePhase(1, j.hunger); SL.ui.render();
  },

  // Тренировка НЕ даёт опыт — только шанс прокачать характеристику!
  doTrain: function(statKey) {
    var s = SL.core.state.run;
    if (s.fatigue >= 85) { SL.ui.toast("Слишком устал!", "danger"); return; }
    var inDojo = (s.zoneId === "zone_dojo"), cost = inDojo ? 25000 : 0;
    if (s.won < cost) { SL.ui.toast("Додзё Мапо стоит 25 000 ₩!", "danger"); return; }
    s.won -= cost;
    var labels = { str: "Сила", agi: "Ловкость", vit: "Живучесть", int: "Интеллект", per: "Восприятие" };
    s.fatigue = Math.min(100, s.fatigue + 25);
    var chance = Math.max(0.14, (inDojo ? 0.56 : 0.36) - s.stats[statKey] * 0.014);
    if (Math.random() < chance) {
      s.stats[statKey] += 1; SL.core.state.recalcDerived(false);
      SL.core.state.addLog("good", "Тренировка: " + labels[statKey] + " +1!");
      SL.ui.spawnFloatText(labels[statKey] + " +1", "#38bdf8");
    } else SL.core.state.addLog("neutral", "Тяжёлая тренировка, но прорыва не случилось (опыт дают только монстры).");
    SL.core.time.advancePhase(1, 16); SL.ui.render();
  },

  doRest: function(hospital) {
    var s = SL.core.state.run;
    var kEff = SL.core.state.getKarmaEffects();
    if (hospital) {
      var baseCost = 55000 + s.injuries.length * 25000;
      var cost = Math.floor(baseCost * kEff.clinicMult);
      if (s.won < cost) { SL.ui.toast("Клиника стоит " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }
      s.won -= cost; s.hp = s.maxHp; s.mp = s.maxMp; s.fatigue = 0; s.injuries = [];
      SL.core.state.addLog("good", "Клиника: полное исцеление (-" + cost.toLocaleString("ru-RU") + " ₩).");
      SL.ui.spawnFloatText("FULL HEAL", "#10b981");
      SL.core.time.advancePhase(1, 8); SL.ui.render();
      return;
    }

    // БЛОКИРОВКА ОТДЫХА ДОМА ПРИ ДОЛГЕ!
    if (s.debt > 0) {
      SL.ui.toast("Арендодатель не пускает в квартиру из-за долга! Погаси долг.", "danger");
      SL.core.state.addLog("bad", "Дверь заперта: пока висит долг (" + s.debt.toLocaleString("ru-RU") + " ₩), отдыхать дома нельзя!");
      SL.ui.render();
      return;
    }

    // БЛОКИРОВКА ЭФФЕКТА СНА ПРИ ГОЛОДЕ!
    if (s.hunger <= 20) {
      SL.ui.toast("Ты слишком голоден — сон не спасёт! Сначала поешь!", "danger");
      SL.core.state.addLog("bad", "Попытка уснуть на голодный желудок провалилась — сначала купи еду!");
      SL.ui.render();
      return;
    }

    var h = SL.core.state.getHousing();
    s.fatigue = Math.max(0, s.fatigue - h.restFat);
    s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * h.restHpPct));
    s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.45));
    SL.core.state.addLog("neutral", "Отдых («" + h.name + "»): -" + h.restFat + "% уст.");
    SL.core.time.advancePhase(1, 8); SL.ui.render();
  },

  // === ЧЁРНЫЙ РЫНОК (ЭТАП 2Б) ===
  hasBlackMarketAccess: function() {
    var s = SL.core.state.run;
    if (!s) return false;
    return s.karma <= -10 || s.bmPassDay === s.day;
  },

  buyBlackMarketPass: function() {
    var s = SL.core.state.run;
    var cost = 45000;
    if (s.won < cost) { SL.ui.toast("На взятку нужно 45 000 ₩!", "danger"); return; }
    s.won -= cost;
    s.bmPassDay = s.day;
    SL.core.state.addKarma(-8);
    SL.core.state.addLog("warn", "Ты сунул взятку вышибале (-45 000 ₩, -8 Кармы) и получил пропуск на Чёрный Рынок до конца дня.");
    SL.ui.toast("Проход на Чёрный Рынок открыт!", "gold");
    SL.core.state.saveRun(); SL.ui.render();
  },

  checkSupervisorRaid: function(baseRisk) {
    var s = SL.core.state.run, pass = SL.core.state.getPassiveTotals();
    var perReduce = Math.min(0.08, (s.stats.per + pass.per) * 0.003);
    var chance = Math.max(0.05, (baseRisk || 0.16) - perReduce);
    if (Math.random() < chance) {
      SL.ui.showRaidModal();
      return true;
    }
    return false;
  },

  resolveRaid: function(choice) {
    var s = SL.core.state.run;
    SL.ui.closeModal();
    if (choice === "bribe") {
      var bribe = 80000;
      if (s.won < bribe) { SL.ui.toast("Не хватает денег на взятку!", "danger"); this.resolveRaid("protocol"); return; }
      s.won -= bribe;
      SL.core.state.addKarma(-5);
      SL.core.state.addLog("warn", "ОБЛАВА НАДЗОРА: Ты откупился от патруля (-80 000 ₩, -5 Кармы).");
      SL.ui.toast("Откупился от Надзора (-80к ₩)", "warn");
    } else if (choice === "run") {
      s.fatigue = Math.min(100, s.fatigue + 22);
      s.hp = Math.max(1, s.hp - 20);
      SL.ui.triggerShake();
      SL.core.state.addLog("bad", "ОБЛАВА НАДЗОРА: Ты ушёл по крышам Хондэ, ободравшись (-20 HP, +22% усталости).");
      SL.ui.toast("Ушёл от облавы (-20 HP)!", "danger");
    } else {
      s.reputation -= 18;
      SL.core.state.addKarma(-8);
      SL.core.state.addLog("bad", "ОБЛАВА НАДЗОРА: Инспекторы зафиксировали тебя на Чёрном Рынке! Репутация -18, Карма -8.");
      SL.ui.toast("Протокол Надзора: Репутация -18!", "danger");
    }
    SL.core.state.saveRun(); SL.ui.render();
  },

  sellBloodStones: function() {
    var s = SL.core.state.run;
    if (s.stones <= 0) return;
    var rate = Math.floor(s.stonePrice * 0.38);
    var gain = s.stones * rate;
    var cnt = s.stones;
    s.won += gain; s.stones = 0;
    SL.core.state.addKarma(-6);
    SL.core.state.addLog("warn", "ЧЁРНЫЙ РЫНОК: Сбыто " + cnt + " камней в обход налога (38% на руки): +" + gain.toLocaleString("ru-RU") + " ₩ (-6 Кармы).");
    SL.ui.spawnFloatText("+" + Math.floor(gain / 1000) + "к ₩", "#f43f5e");
    SL.core.state.saveRun(); SL.ui.render();
    this.checkSupervisorRaid(0.16);
  },

  buyBlackService: function(srvId) {
    var s = SL.core.state.run;
    var srv = SL.data.blackMarket.services.find(function(x) { return x.id === srvId; });
    if (!srv || s.won < srv.price) return;
    s.won -= srv.price;
    SL.core.state.addKarma(srv.karma || 0);
    if (srv.goldMin) {
      var gGain = srv.goldMin + Math.floor(Math.random() * (srv.goldMax - srv.goldMin + 1));
      s.gold += gGain;
      SL.core.state.addLog("sys", "ЧЁРНЫЙ РЫНОК: Разбито «" + srv.name + "» → +" + gGain + " 🪙 Золота Системы!");
      SL.ui.spawnFloatText("+" + gGain + " 🪙", "#fbbf24");
    } else if (srv.repGain) {
      s.reputation += srv.repGain;
      SL.core.state.addLog("warn", "ЧЁРНЫЙ РЫНОК: Проведён «" + srv.name + "» → +" + srv.repGain + " Репутации (" + srv.karma + " Кармы).");
      SL.ui.toast("Репутация +" + srv.repGain + "!", "gold");
    } else if (srv.itemId) {
      s.inventory[srv.itemId] = (s.inventory[srv.itemId] || 0) + 1;
      SL.core.state.addLog("warn", "ЧЁРНЫЙ РЫНОК: Куплен нелегальный препарат «" + srv.name + "».");
      SL.ui.toast("В сумке: " + srv.name, "gold");
    }
    SL.core.state.saveRun(); SL.ui.render();
    this.checkSupervisorRaid(srv.risk || 0.16);
  },

  buyBlackGear: function(kind, id) {
    var s = SL.core.state.run;
    var list = kind === "weapon" ? SL.data.blackMarket.weapons : (kind === "armor" ? SL.data.blackMarket.armors : SL.data.blackMarket.artifacts);
    var item = list.find(function(x) { return x.id === id; });
    if (!item || s.won < item.price) return;
    s.won -= item.price;
    SL.core.state.addKarma(item.karmaCost || -8);
    if (kind === "weapon") s.weaponId = item.id;
    else if (kind === "armor") s.armorId = item.id;
    else {
      if (item.slot === "ring") s.ringId = item.id;
      else if (item.slot === "amulet") s.amuletId = item.id;
      else s.runeId = item.id;
    }
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("bad", "ПРОКЛЯТАЯ СДЕЛКА: Экипировано «" + item.name + "» (" + (item.karmaCost || -8) + " Кармы)!");
    SL.ui.toast("Проклятый предмет надет!", "danger");
    SL.core.state.saveRun(); SL.ui.render();
    this.checkSupervisorRaid(0.18);
  },

  payDebt: function() {
    var s = SL.core.state.run; if (s.debt <= 0 || s.won <= 0) return;
    var paid = Math.min(s.debt, s.won); s.won -= paid; s.debt -= paid;
    SL.core.state.addLog("good", "Погашен долг: -" + paid.toLocaleString("ru-RU") + " ₩." + (s.debt === 0 ? " Арендодатель вернул ключи!" : ""));
    SL.ui.toast(s.debt === 0 ? "Долг закрыт! Квартира открыта." : "Долг уменьшен!", "gold");
    SL.core.state.saveRun(); SL.ui.render();
  },

  getNextRankInfo: function() {
    var s = SL.core.state.run; if (!s) return null;
    var idx = SL.core.state.getRankIndex(s.rank);
    var nextRank = SL.data.rankOrder[idx + 1];
    if (!nextRank || !SL.data.rankReqs[nextRank]) return null;
    var base = SL.data.rankReqs[nextRank];
    var kEff = SL.core.state.getKarmaEffects();
    return {
      rank: nextRank,
      level: base.level,
      power: base.power,
      rep: Math.ceil(base.rep * kEff.repReqMult),
      fee: base.fee
    };
  },

  doRetestRank: function() {
    var s = SL.core.state.run;
    var req = this.getNextRankInfo();
    if (!req) { SL.ui.toast("Ты уже достиг вершины рангов!", "gold"); return; }
    var p = SL.core.state.getPowerRating();
    if (p < req.power || s.reputation < req.rep || s.won < req.fee) {
      SL.ui.toast("Для " + req.rank + "-ранга нужно: Мощь " + req.power.toLocaleString("ru-RU") + ", Реп. " + req.rep + ", Пошлина " + req.fee.toLocaleString("ru-RU") + " ₩!", "danger");
      return;
    }
    s.won -= req.fee;
    s.rank = req.rank;
    SL.core.state.addReputation(25);
    SL.core.state.addLog("sys", "ПЕРЕОЦЕНКА ПРОЙДЕНА! Твой официальный ранг: " + req.rank + "! Открыт допуск во Врата " + req.rank + "-ранга!");
    SL.ui.spawnFloatText("РАНГ " + req.rank + "!", "#c084fc");
    SL.core.state.saveRun(); SL.ui.render();
  },

  foundGuild: function(name) {
    var s = SL.core.state.run, gName = (name || "").trim();
    var kEff = SL.core.state.getKarmaEffects();
    var reqRep = Math.ceil(150 * kEff.repReqMult);
    if (!gName) { SL.ui.toast("Введи название гильдии!", "danger"); return; }
    if (SL.core.state.getPowerRating() < 650) { SL.ui.toast("Нужна Мощь ≥ 650!", "danger"); return; }
    if (s.reputation < reqRep) { SL.ui.toast("Не хватает Репутации! Нужно ≥ " + reqRep, "danger"); return; }
    if (s.won < 2500000) { SL.ui.toast("Нужно 2 500 000 ₩!", "danger"); return; }
    s.won -= 2500000;
    s.guild = { name: gName, level: 1, members: 2, prestige: 120 };
    SL.core.state.addLog("sys", "ОСНОВАНА ГИЛЬДИЯ: «" + gName + "»!");
    SL.ui.toast("Гильдия основана!", "gold");
    SL.core.state.saveRun(); SL.ui.render();
  },

  upgradeGuild: function() {
    var s = SL.core.state.run; if (!s.guild) return;
    var cost = s.guild.level * 1800000;
    if (s.won < cost) { SL.ui.toast("Нужно " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }
    s.won -= cost; s.guild.level += 1; s.guild.members += 3; s.guild.prestige += 250 * s.guild.level;
    SL.core.state.addLog("good", "Гильдия «" + s.guild.name + "» улучшена до Ур." + s.guild.level + "!");
    SL.core.state.saveRun(); SL.ui.render();
  },

  // СОБЫТИЕ ГОРОДА СТРОГО 1 РАЗ В ДЕНЬ!
  triggerCityEvent: function() {
    var s = SL.core.state.run;
    if (s.lastCityEventDay === s.day) {
      SL.ui.toast("Событие города доступно 1 раз в день! Приходи завтра.", "danger");
      return;
    }
    var pool = SL.data.cityEvents.filter(function(ev) {
      if (ev.once && s.seenEvents.indexOf(ev.id) !== -1) return false;
      if (ev.maxDay && s.day > ev.maxDay) return false;
      return true;
    });
    if (!pool.length) { SL.ui.toast("Сегодня в городе спокойно."); return; }
    var ev = pool[Math.floor(Math.random() * pool.length)];
    if (ev.once) s.seenEvents.push(ev.id);
    s.lastCityEventDay = s.day;
    SL.core.time.advancePhase(1, 8);
    if (SL.core.state.screen === "defeat") return;
    SL.ui.showEventModal(ev);
  },

  enterGate: function(gateId) {
    SL.core.raid.openLobby(gateId);
  },

  exploreGateRoom: function() {
    var s = SL.core.state.run, g = s.currentGate; if (!g) return;
    var cfg = SL.core.raid.getGateConfig(g.rank);
    var mPool = SL.data.monsters[g.rank] || SL.data.monsters.E;

    // Финальный зал Босса
    if (g.room >= g.roomsTotal) {
      SL.core.combat.start(mPool.boss, true);
      return;
    }

    // Проверка на ПРЕДБОССА (для S-ранга ходы 10, 20; для SS-ранга ходы 10, 20, 30)
    var mRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms : cfg.minibossRooms;
    if (mRooms.indexOf(g.room) !== -1 && mPool.minibosses && mPool.minibosses.length > 0) {
      var mbIdx = mRooms.indexOf(g.room) % mPool.minibosses.length;
      SL.core.combat.start(mPool.minibosses[mbIdx], false);
      return;
    }

    var roll = Math.random();
    if (roll < 0.62) {
      var mobs = mPool.mobs;
      SL.core.combat.start(mobs[Math.floor(Math.random() * mobs.length)], false);
    } else if (roll < 0.82 && SL.core.raid.triggerRaidEvent()) {
      return;
    } else if (roll < 0.92) {
      var pb = SL.core.world.getPartyBonuses();
      var found = Math.round(cfg.stoneFind * (pb.hasScout ? 1.35 : 1.0));
      g.lootStones += found;
      g.roomText = "Жила кристаллов! Отряд добыл +" + found + " магических камней" + (pb.hasScout ? " (Разведчик нашёл скрытую жилу!)" : ".");
      g.room += 1; s.fatigue = Math.min(100, s.fatigue + 3);
      SL.core.state.saveRun(); SL.ui.render();
    } else {
      var pass = SL.core.state.getPassiveTotals(), pbT = SL.core.world.getPartyBonuses();
      if (pbT.hasScout || (s.stats.per + pass.per + Math.random() * 10 >= 15)) {
        g.lootGold += cfg.trapGold;
        g.roomText = (pbT.hasScout ? "Разведчик отряда" : "Твоё Восприятие") + " вскрыл ловушку маны! +" + cfg.trapGold + " 🪙 Золота.";
      } else {
        var dmg = cfg.trapDmg; s.hp -= dmg; SL.ui.triggerShake();
        g.roomText = "ЛОВУШКА МАНЫ полоснула тебя на -" + dmg + " HP!";
        if (s.hp <= 0) { SL.core.state.triggerDefeat("Тяжело ранен в ловушке внутри Врат " + g.rank + "-ранга."); return; }
      }
      g.room += 1; SL.core.state.saveRun(); SL.ui.render();
    }
  },

  leaveGateEarly: function() {
    var s = SL.core.state.run, g = s.currentGate; if (!g) return;
    if (g.isRed) { SL.ui.toast("КРАСНЫЕ ВРАТА ЗАПЕЧАТАНЫ!", "danger"); return; }
    var shP = SL.core.world.getPartyLootSharePct();
    var mySt = Math.floor(g.lootStones * (1 - shP / 100));
    var myGd = Math.floor(g.lootGold * (1 - shP / 100));
    s.stones += mySt; s.gold += myGd;
    SL.core.state.addLog("warn", "Отступление из Врат: твоя доля +" + mySt + " камн., +" + myGd + " 🪙" + (shP > 0 ? " (доля отряда " + shP + "%)." : "."));
    s.currentGate = null; SL.core.state.screen = "main";
    SL.core.time.advancePhase(1, 14); SL.ui.render();
  }
};

// ==========================================
// БОЁВКА (РАБОТАЮТ НАВЫКИ ИЗ ЯЧЕЕК ПРОФИЛЯ + ТЁМНЫЕ ПЛЮШКИ)
// ==========================================
SL.core.combat = {
  start: function(template, isBoss) {
    var s = SL.core.state.run;
    var gRank = (s.currentGate && s.currentGate.rank) ? s.currentGate.rank : (template.rank || "E");
    var enemy = SL.core.raid.buildHordeEnemy(template, gRank, isBoss);
    enemy.charging = false; enemy.stunned = false; enemy.bleedTurns = 0;
    var openMsg = enemy.isHorde
      ? "👹 НАСТУПАЕТ ОРДА (" + enemy.count + " врагов): " + enemy.baseName + " [" + enemy.rank + "-ранг]!"
      : "ВРАГ: " + enemy.name + " [" + enemy.rank + "-ранг]!";
    s.combat = {
      mode: "gate", enemy: enemy, isBoss: isBoss, turn: 1, guarding: false, dodgeNext: false, shieldPct: 0, cooldowns: {},
      log: [{ type: (isBoss || enemy.isMiniboss) ? "bad" : "warn", text: openMsg }]
    };
    SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
  },

  syncHordeState: function(e) {
    if (!e || !e.isHorde) return 0;
    var prev = e.count;
    e.count = Math.max(0, Math.ceil(Math.max(0, e.hp) / Math.max(1, e.unitHp)));
    var killed = Math.max(0, prev - e.count);
    var ratio = e.maxCount > 0 ? (e.count / e.maxCount) : 0;
    e.atk = Math.max(2, Math.round((e.baseAtk || e.atk) * (0.45 + 0.55 * ratio)));
    e.name = "Орда: " + e.baseName + " ×" + e.count;
    return killed;
  },

  startHunterBattle: function(hunterId, lethal) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!h || h.isDead) { SL.ui.toast("Этот охотник уже мёртв!", "danger"); return; }
    if (s.fatigue >= 90) { SL.ui.toast("Ты слишком устал!", "danger"); return; }
    SL.ui.closeModal();

    var enemy = {
      id: h.id, name: h.name, rank: h.officialRank || h.rank,
      hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit,
      gold: h.gold, won: h.won, exp: 0, stones: 0,
      telegraph: h.name + " готовит технику: «" + h.signature + "»!",
      specialMult: 1.95, injuryChance: lethal ? 75 : 25, bleedChance: lethal ? 45 : 0,
      charging: false, stunned: false, bleedTurns: 0, isJinWoo: !!h.isJinWoo
    };

    s.combat = {
      mode: lethal ? "hunter_kill" : "hunter_duel", hunterId: h.id,
      enemy: enemy, isBoss: true, turn: 1, guarding: false, dodgeNext: false, shieldPct: 0, cooldowns: {},
      log: [{ type: lethal ? "bad" : "sys", text: lethal ? "☠ СМЕРТЕЛЬНАЯ ЗАСАДА против " + h.name + "!" : "⚔ ДУЭЛЬ против " + h.name + "!" }]
    };
    SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
  },

  addCLog: function(type, text) {
    var c = SL.core.state.run.combat; if (!c) return;
    c.log.unshift({ type: type, text: text }); if (c.log.length > 20) c.log.pop();
  },

  calcDamage: function(opts) {
    var s = SL.core.state.run, w = SL.core.state.getWeapon(), pass = SL.core.state.getPassiveTotals();
    var kEff = SL.core.state.getKarmaEffects(), e = s.combat.enemy;
    var statName = opts.stat || "str";
    var statVal = (s.stats[statName] || s.stats.str) + (pass[statName] || 0);
    var raw = (statVal * 1.9 + w.atk) * (opts.dmgMult || 1.0);
    raw *= (1 + (pass.atkPct + kEff.atkPct + (s.combat && s.combat.berserkActive ? 35 : 0)) / 100);
    if (opts.ignoreArmor) raw *= (1 + pass.magicPct / 100);
    if (s.fatigue >= 75) raw *= 0.84;
    if (s.hunger <= 15) raw *= 0.80;
    if (opts.execMult && (e.hp / e.maxHp) <= 0.45) raw *= opts.execMult;
    var armor = opts.ignoreArmor ? 0 : (opts.pierce ? e.def * 0.35 : e.def);
    var dmg = Math.max(2, Math.floor(raw - armor * 0.68));
    var critChance = 5 + w.crit + Math.floor((s.stats.per + pass.per) * 0.55) + pass.crit + kEff.crit + (opts.bonusCrit || 0);
    var isCrit = (Math.random() * 100) < critChance;
    if (isCrit) dmg = Math.floor(dmg * 1.68);
    return { dmg: dmg, isCrit: isCrit };
  },

  playerAction: function(action, skillId) {
    var s = SL.core.state.run, c = s.combat; if (!c) return;
    var e = c.enemy;
    c.guarding = false; c.shieldPct = 0;

    if (action === "attack") {
      var res = this.calcDamage({ dmgMult: 1.0, stat: "str" });
      e.hp -= res.dmg; SL.ui.playSlash("blue");
      SL.ui.spawnFloatText((res.isCrit ? "КРИТ -" : "-") + res.dmg, res.isCrit ? "#fbbf24" : "#38bdf8");
      var passAtk = SL.core.state.getPassiveTotals();
      if (passAtk.lifesteal > 0) {
        var pls = Math.max(1, Math.floor(res.dmg * passAtk.lifesteal));
        s.hp = Math.min(s.maxHp, s.hp + pls);
        this.addCLog("good", (res.isCrit ? "КРИТ! " : "") + "Удар: -" + res.dmg + " HP (Вампиризм артефакта +" + pls + " HP).");
      } else {
        this.addCLog("good", (res.isCrit ? "КРИТ! " : "") + "Удар: -" + res.dmg + " HP.");
      }
    } else if (action === "heavy") {
      if (Math.random() * 100 < Math.min(90, 66 + s.stats.agi * 1.1)) {
        var hRes = this.calcDamage({ dmgMult: 1.48, stat: "str", bonusCrit: 8 });
        e.hp -= hRes.dmg; SL.ui.playSlash("red");
        SL.ui.spawnFloatText((hRes.isCrit ? "КРИТ -" : "-") + hRes.dmg, "#f59e0b");
        this.addCLog("good", (hRes.isCrit ? "СОКРУШИТЕЛЬНЫЙ КРИТ! " : "") + "Силовой: -" + hRes.dmg + " HP.");
      } else {
        SL.ui.spawnFloatText("ПРОМАХ!", "#f43f5e"); this.addCLog("bad", "ПРОМАХ! Контратака врага!");
        this.enemyTurn(true); return;
      }
    } else if (action === "guard") {
      c.guarding = true; s.mp = Math.min(s.maxMp, s.mp + 7);
      SL.ui.spawnFloatText("БЛОК +7 MP", "#38bdf8"); this.addCLog("sys", "Защита (-60% урона, +7 MP).");
    } else if (action === "skill") {
      var sk = SL.core.state.findSkill(skillId); if (!sk) return;
      if ((c.cooldowns[skillId] || 0) > 0) { SL.ui.toast("Перезарядка!", "danger"); return; }
      if (s.mp < sk.mpCost) { SL.ui.toast("Мало маны!", "danger"); return; }
      s.mp -= sk.mpCost; if (sk.cd > 0) c.cooldowns[skillId] = sk.cd + 1;
      var eff = sk.effect || {};
      if (eff.selfHpPct) {
        var selfLoss = Math.max(1, Math.floor(s.maxHp * eff.selfHpPct));
        s.hp = Math.max(1, s.hp - selfLoss); this.addCLog("warn", "Жертва крови: -" + selfLoss + " HP.");
      }
      if (eff.healPct) {
        var heal = Math.floor(s.maxHp * eff.healPct); s.hp = Math.min(s.maxHp, s.hp + heal);
        if (eff.cureBleed) s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; });
        SL.ui.spawnFloatText("+" + heal + " HP", "#10b981"); this.addCLog("sys", "[" + sk.name + "] +" + heal + " HP!");
      } else {
        var sRes = this.calcDamage(eff); e.hp -= sRes.dmg;
        SL.ui.playSlash(sk.school.indexOf("Тьма") !== -1 || sk.school.indexOf("Тень") !== -1 ? "violet" : "blue");
        SL.ui.spawnFloatText((sRes.isCrit ? "КРИТ -" : "-") + sRes.dmg, "#c084fc");
        if (eff.dodgeNext) c.dodgeNext = true;
        if (eff.shieldPct) c.shieldPct = eff.shieldPct;
        if (eff.bleed && Math.random() * 100 < eff.bleed) { e.bleedTurns = 3; this.addCLog("warn", "Кровотечение цели (3 хода)!"); }
        if (eff.lifesteal) {
          var ls = Math.max(1, Math.floor(sRes.dmg * eff.lifesteal)); s.hp = Math.min(s.maxHp, s.hp + ls);
          this.addCLog("sys", "[" + sk.name + "] -" + sRes.dmg + " HP, вампиризм +" + ls + " HP!");
        } else this.addCLog("sys", "[" + sk.name + "] " + (sRes.isCrit ? "КРИТ! " : "") + "-" + sRes.dmg + " HP.");
        if (eff.stunChance && Math.random() * 100 < eff.stunChance) { e.stunned = true; this.addCLog("good", "Противник ОГЛУШЁН!"); }
      }
    } else if (action === "potion") {
      var potOrder = ["p_hp_small", "p_hp_big", "p_full_kit", "p_hp_royal", "p_elixir_s"];
      var usedId = potOrder.find(function(pid) { return (s.inventory[pid] || 0) > 0; });
      if (!usedId) { SL.ui.toast("Нет лечебных зелий!", "danger"); return; }
      var pItem = SL.data.items.consumables.find(function(x) { return x.id === usedId; });
      s.inventory[usedId] -= 1;
      var hAmt = pItem.healHp || 0;
      if (pItem.healHpPct) hAmt = Math.floor(s.maxHp * pItem.healHpPct);
      s.hp = Math.min(s.maxHp, s.hp + hAmt);
      if (pItem.healMpPct) s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * pItem.healMpPct));
      if (pItem.cureAllInjuries) s.injuries = [];
      SL.ui.spawnFloatText("+" + hAmt + " HP", "#10b981");
      this.addCLog("good", pItem.name + " (+" + hAmt + " HP)!");
    } else if (action === "berserk_serum") {
      if ((s.inventory.p_berserk_serum || 0) <= 0) { SL.ui.toast("Нет Сыворотки Берсерка!", "danger"); return; }
      if (c.berserkActive) { SL.ui.toast("Сыворотка уже действует!", "warn"); return; }
      s.inventory.p_berserk_serum -= 1;
      c.berserkActive = true;
      SL.ui.spawnFloatText("БЕРСЕРК +35%!", "#f43f5e");
      this.addCLog("bad", "ВВЕДЕНА СЫВОРОТКА БЕРСЕРКА! +35% к урону до конца боя, но получаемый урон +25%!");
      SL.core.state.saveRun(); SL.ui.render(); return;
    } else if (action === "flee") {
      if (s.currentGate && s.currentGate.isRed) { SL.ui.toast("Из Красных Врат нет побега!", "danger"); return; }
      var pass = SL.core.state.getPassiveTotals();
      if (Math.random() * 100 < (42 + s.stats.agi * 1.8 + pass.flee - (c.isBoss ? 18 : 0))) {
        SL.core.state.addLog("warn", "Ты сбежал из боя с " + e.name + "!");
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.core.time.advancePhase(1, 12); SL.ui.render(); return;
      } else { this.addCLog("bad", "Побег сорвался! Удар в спину!"); this.enemyTurn(true); return; }
    }

    if (e.hp > 0 && e.bleedTurns > 0) {
      var dot = Math.max(4, Math.floor(e.maxHp * 0.06));
      e.hp -= dot; e.bleedTurns -= 1; this.addCLog("warn", "Кровотечение цели: -" + dot + " HP.");
    }
    var killedNow = this.syncHordeState(e);
    if (killedNow > 0 && e.hp > 0) {
      this.addCLog("sys", "⚔ Срезано тварей орды: -" + killedNow + " (осталось " + e.count + "/" + e.maxCount + ")!");
    }
    if (e.hp <= 0) { this.onVictory(); return; }
    this.enemyTurn(false);
  },

  enemyTurn: function(extraCounter) {
    var s = SL.core.state.run, c = s.combat, e = c.enemy;
    var pass = SL.core.state.getPassiveTotals(), armor = SL.core.state.getArmor(), clothes = SL.core.state.getClothes();
    Object.keys(c.cooldowns).forEach(function(k) { if (c.cooldowns[k] > 0) c.cooldowns[k] -= 1; });

    if (e.stunned && !extraCounter) { e.stunned = false; this.addCLog("warn", e.name + " оглушён!"); }
    else if (c.dodgeNext) { c.dodgeNext = false; SL.ui.spawnFloatText("УКЛОНЕНИЕ!", "#38bdf8"); this.addCLog("good", "Полное уклонение!"); }
    else {
      var mult = e.charging ? (e.specialMult || 1.8) : 1.0;
      if (extraCounter) mult *= 1.15;
      if (!extraCounter && Math.random() * 100 < Math.min(42, s.stats.agi * 0.8 + pass.dodge)) {
        SL.ui.spawnFloatText("УВОРОТ", "#38bdf8"); this.addCLog("good", "Ловкий уворот!");
      } else {
        var totalDef = Math.max(0, armor.def + clothes.def + pass.def - pass.defPenalty + s.stats.vit * 0.35);
        var dmg = Math.max(3, Math.floor(e.atk * mult - totalDef * 0.72));
        if (c.berserkActive) dmg = Math.floor(dmg * 1.25);
        if (c.guarding) dmg = Math.max(1, Math.floor(dmg * 0.4));
        if (c.shieldPct > 0) dmg = Math.max(1, Math.floor(dmg * (1 - c.shieldPct)));
        s.hp -= dmg; SL.ui.triggerShake();
        this.addCLog("bad", (e.charging ? "КОРОННЫЙ УДАР! " : "") + e.name + ": -" + dmg + " HP!");
        var injRes = Math.min(0.85, pass.injRes / 100);
        if (e.bleedChance && !c.guarding && Math.random() * 100 < e.bleedChance * (1 - injRes) && s.injuries.indexOf("Кровотечение") === -1) {
          s.injuries.push("Кровотечение"); this.addCLog("bad", "ТРАВМА: Кровотечение!");
        }
        if (e.charging && e.injuryChance && !c.guarding && Math.random() * 100 < e.injuryChance * (1 - injRes) && s.injuries.indexOf("Трещина ребра") === -1) {
          s.injuries.push("Трещина ребра"); this.addCLog("bad", "ТЯЖЁЛАЯ ТРАВМА: Трещина ребра!");
        }
      }
      e.charging = false;
    }

    if (s.hp <= 0) {
      if (c.mode === "hunter_duel") {
        s.hp = 1; s.fatigue = Math.min(100, s.fatigue + 30); s.reputation -= 8;
        SL.core.state.addLog("bad", "ПОРАЖЕНИЕ В ДУЭЛИ против " + e.name + "! Нокаут (-8 Реп.).");
        SL.ui.toast("Поражение в дуэли (-8 Реп.)!", "danger");
        s.combat = null; SL.core.state.screen = "main";
        SL.core.time.advancePhase(1, 14); SL.ui.render(); return;
      }
      SL.core.state.triggerDefeat(
        c.mode === "hunter_kill"
          ? "Разгромлен в схватке охотником " + e.name + " [" + e.rank + "]."
          : "Поражение во Вратах против " + e.name + " [" + e.rank + "]."
      );
      return;
    }

    if (pass.selfHpTurnPct > 0 && s.hp > 1) {
      var burn = Math.max(1, Math.floor(s.maxHp * pass.selfHpTurnPct));
      s.hp = Math.max(1, s.hp - burn);
      this.addCLog("bad", "☠ Проклятие экипировки сжигает -" + burn + " HP!");
    }
    c.turn += 1;
    if (c.turn % 3 === 0 || (c.isBoss && Math.random() < 0.36)) {
      e.charging = true; this.addCLog("warn", "⚠ " + e.telegraph);
    }
    SL.core.state.saveRun(); SL.ui.render();
  },

  onVictory: function() {
    var s = SL.core.state.run, c = s.combat, e = c.enemy;
    var pass = SL.core.state.getPassiveTotals(), kEff = SL.core.state.getKarmaEffects();
    var goldMult = 1 + (pass.goldPct + kEff.goldPct) / 100;

    if (c.mode === "hunter_duel") {
      var wonPrize = Math.floor((e.won || 30000) * 0.45);
      s.won += wonPrize; SL.core.state.addReputation(15); s.fatigue = Math.min(100, s.fatigue + 20);
      s.hunterRelations[c.hunterId] = (s.hunterRelations[c.hunterId] || 0) + 12;
      if (e.isJinWoo) s.jinwooRelation += 12;
      SL.core.state.addLog("good", "ПОБЕДА В ДУЭЛИ над " + e.name + "! +" + wonPrize.toLocaleString("ru-RU") + " ₩, +15 Реп.");
      SL.ui.toast("Дуэль выиграна!", "gold");
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 14); SL.ui.render(); return;
    }

    if (c.mode === "hunter_kill") {
      var gLoot = Math.round((e.gold || 30) * goldMult), wLoot = e.won || 50000;
      s.gold += gLoot; s.won += wLoot; s.fatigue = Math.min(100, s.fatigue + 25);
      if (s.deadHunters.indexOf(c.hunterId) === -1) s.deadHunters.push(c.hunterId);
      s.party = (s.party || []).filter(function(pid) { return pid !== c.hunterId; });
      SL.core.state.addKarma(-28); s.reputation -= 25;
      var killHeadline = "ШОК: Охотник " + e.name + " [" + e.rank + "] найден мёртвым!";
      if (e.isJinWoo) {
        s.jinwooDead = true;
        if (s.ownedSkills.indexOf("shadow_extraction") === -1) s.ownedSkills.push("shadow_extraction");
        SL.core.state.applyTheme();
        killHeadline = "СЛОМ КАНОНА: Сон Джин-Ву убит! Ядро Монарха Теней поглощено Вторым Игроком!";
        SL.core.state.addLog("sys", "ЯДРО МОНАРХА ПОГЛОЩЕНО! «Извлечение Тени [ВОССТАНЬ]» добавлено в твой Профиль!");
        SL.ui.toast("СОН ДЖИН-ВУ ПОВЕРЖЕН! ТЕНЬ ТЕПЕРЬ ТВОЯ!", "gold");
      } else {
        SL.core.state.addLog("bad", "УБИЙСТВО: " + e.name + " мёртв! +" + gLoot + " 🪙, +" + wLoot.toLocaleString("ru-RU") + " ₩ (-28 Кармы, -25 Реп.).");
        SL.ui.toast(e.name + " убит!", "danger");
      }
      s.news.unshift({ day: s.day, headline: killHeadline });
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 16); SL.ui.render(); return;
    }

    // ПОБЕДА НАД МОНСТРОМ ВО ВРАТАХ — ЕДИНСТВЕННЫЙ ИСТОЧНИК ОПЫТА!
    var g = s.currentGate;
    var goldGain = Math.max(5, Math.round(e.gold * goldMult));
    var stonesGain = e.stones;
    s.monstersKilled += (e.isHorde ? (e.maxCount || 1) : 1);
    s.fatigue = Math.min(100, s.fatigue + (c.isBoss ? 14 : 6) + (pass.extraFatigue || 0));
    SL.core.state.addExp(e.exp);

    if (c.isBoss) {
      var rawGold = g.lootGold + goldGain, rawStones = g.lootStones + stonesGain;
      var sharePct = SL.core.world.getPartyLootSharePct();
      var pb = SL.core.world.getPartyBonuses();
      var stolenNote = "";
      if (pb.traitorRisk > 0 && Math.random() < pb.traitorRisk) {
        var extraSteal = Math.min(25, Math.round(sharePct * 0.5 + 10));
        sharePct = Math.min(85, sharePct + extraSteal);
        stolenNote = " (⚠ Ненадёжный напарник припрятал часть добычи!)";
      }
      var totalGold = Math.max(1, Math.round(rawGold * (1 - sharePct / 100)));
      var totalStones = Math.max(1, Math.round(rawStones * (1 - sharePct / 100)));
      s.gold += totalGold; s.stones += totalStones;
      if (sharePct > 0) {
        SL.core.state.addLog("warn", "Делёж добычи с отрядом (" + sharePct + "%): твоя доля +" + totalGold + " 🪙, +" + totalStones + " камн." + stolenNote);
      }
      if (pb.healAfterPct > 0) {
        var hHeal = Math.floor(s.maxHp * pb.healAfterPct);
        s.hp = Math.min(s.maxHp, s.hp + hHeal);
        SL.core.state.addLog("good", "Целитель отряда восстановил +" + hHeal + " HP после боя!");
      }
      s.gatesCleared += 1; s.bossesKilled += 1;
      var repMap = { E: 8, D: 18, C: 35, B: 65, A: 120, S: 250, SS: 600 };
      SL.core.state.addReputation(repMap[g.rank] || 8);
      s.activeGates = s.activeGates.filter(function(item) { return item.id !== g.id; });
      SL.core.world.ensureGates();
      SL.core.state.addLog("good", "ВРАТА ЗАКРЫТЫ! Босс " + e.name + " пал! +" + totalGold + " 🪙, +" + totalStones + " камн., +" + (repMap[g.rank] || 8) + " Реп.");
      SL.ui.toast("ВРАТА ЗАКРЫТЫ! +" + totalGold + " 🪙", "gold");
      s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 16);
    } else {
      g.lootGold += goldGain; g.lootStones += stonesGain; g.room += 1;
      if (e.isMiniboss) {
        g.roomText = "🔥 ПРЕДБОСС ПОВЕРЖЕН (" + e.name + ")! +" + e.exp + " EXP, +" + goldGain + " 🪙, +" + stonesGain + " камн.! Путь глубже открыт.";
        SL.ui.toast("ПРЕДБОСС УНИЧТОЖЕН!", "gold");
      } else {
        g.roomText = (e.isHorde ? "Орда (" + e.maxCount + "× " + e.baseName + ") уничтожена! +" : "Монстр " + e.name + " убит! +") + e.exp + " EXP, +" + goldGain + " 🪙, +" + stonesGain + " камн.";
      }
      s.combat = null; SL.core.state.screen = "gate"; SL.core.state.saveRun();
    }
    SL.ui.render();
  }
};

// ==========================================
// ИНТЕРФЕЙС: ПРОФИЛЬ С ЯЧЕЙКАМИ, БАНК, РЕЙТИНГИ, ГЛАВНОЕ МЕНЮ
// ==========================================
SL.ui = {
  createDraft: null,
  _activeEvent: null,
  skillFilter: { rank: "E", type: "all", search: "", page: 1 },
  shopTab: "food",
  shopRank: "ALL",
  worldTab: "kr_hunters",
  krRankFilter: "S",
  npcRankFilter: "E",
  npcRoleFilter: "all",

  initParticles: function() {
    var box = document.getElementById("mana-particles"); if (!box) return;
    var html = "";
    for (var i = 0; i < 18; i++) {
      var left = Math.floor(Math.random() * 100), dur = (6 + Math.random() * 9).toFixed(1), del = (Math.random() * 8).toFixed(1), size = 2 + Math.floor(Math.random() * 3);
      html += '<div class="mana-dot" style="left:' + left + '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + dur + 's;animation-delay:-' + del + 's;"></div>';
    }
    box.innerHTML = html;
  },

  playSlash: function(color) {
    var el = document.createElement("div"); el.className = "slash-line " + (color || "");
    document.body.appendChild(el); setTimeout(function() { el.remove(); }, 380);
  },

  spawnFloatText: function(text, color) {
    var el = document.createElement("div"); el.className = "float-dmg"; el.style.color = color || "#38bdf8"; el.textContent = text;
    document.body.appendChild(el); setTimeout(function() { el.remove(); }, 880);
  },

  triggerShake: function() {
    var app = document.getElementById("app"); if (!app) return;
    app.classList.remove("shake-screen"); void app.offsetWidth; app.classList.add("shake-screen");
  },

  toast: function(msg, variant) {
    var box = document.getElementById("toast-container"); if (!box) return;
    var el = document.createElement("div"); el.className = "toast " + (variant || ""); el.textContent = msg;
    box.appendChild(el);
    setTimeout(function() { el.style.opacity = "0"; el.style.transition = "opacity 0.28s"; setTimeout(function() { el.remove(); }, 280); }, 2500);
  },

  openModal: function(html) { document.getElementById("modal-box").innerHTML = html; document.getElementById("modal-overlay").classList.remove("hidden"); },
  closeModal: function() { document.getElementById("modal-overlay").classList.add("hidden"); },
  goScreen: function(name) { SL.core.state.screen = name; this.render(); },
  goTab: function(id) { SL.core.state.tab = id; SL.core.state.screen = "main"; this.render(); },
  setShopTab: function(id) { this.shopTab = id; this.render(); },
  setShopRank: function(r) { this.shopRank = r; this.render(); },
  setWorldTab: function(id) { this.worldTab = id; this.render(); },
  setKrRank: function(r) { this.krRankFilter = r; this.render(); },
  setNpcRank: function(r) { this.npcRankFilter = r; this.render(); },
  setNpcRole: function(role) { this.npcRoleFilter = role; this.render(); },
  setSkillRank: function(r) { this.skillFilter.rank = r; this.skillFilter.page = 1; this.render(); },
  setSkillType: function(t) { this.skillFilter.type = t; this.skillFilter.page = 1; this.render(); },
  setSkillSearch: function(val) { this.skillFilter.search = val; this.skillFilter.page = 1; this.renderSkillListOnly(); },
  moreSkills: function() { this.skillFilter.page += 1; this.render(); },

  copySaveCode: function() {
    var box = document.getElementById("save-export-box"); if (!box) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value);
      else { box.select(); document.execCommand("copy"); }
      this.toast("Код скопирован!", "gold");
    } catch (e) { box.select(); this.toast("Скопируй код вручную", "warn"); }
  },

  loadSaveFromModal: function() {
    var inp = document.getElementById("save-import-box");
    if (inp) SL.core.state.importSaveCode(inp.value);
    this.closeModal();
  },

  renderBanner: function(imgFile, svgType, topBadge, title, subtitle) {
    var svg = "";
    if (svgType === "city") {
      svg = '<svg class="scene-svg-fallback" viewBox="0 0 400 140" preserveAspectRatio="none"><defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#040b1d"/><stop offset="100%" stop-color="#0b1f42"/></linearGradient><radialGradient id="gPortal" cx="76%" cy="38%" r="28%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.9"/><stop offset="45%" stop-color="#0284c7" stop-opacity="0.45"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0"/></radialGradient></defs><rect width="400" height="140" fill="url(#gSky)"/><circle cx="304" cy="52" r="54" fill="url(#gPortal)"/><ellipse cx="304" cy="52" rx="14" ry="26" fill="#030712" stroke="#7dd3fc" stroke-width="2"/><path d="M0 140 L0 88 L26 88 L26 62 L52 62 L52 96 L84 96 L84 52 L116 52 L116 90 L145 90 L145 72 L182 72 L182 102 L220 102 L220 66 L248 66 L248 95 L290 95 L290 80 L340 80 L340 58 L372 58 L372 90 L400 90 L400 140 Z" fill="#060c1a"/></svg>';
    } else if (svgType === "red") {
      svg = '<svg class="scene-svg-fallback" viewBox="0 0 400 140" preserveAspectRatio="none"><defs><radialGradient id="gRed" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#f43f5e" stop-opacity="0.58"/><stop offset="100%" stop-color="#09030a"/></radialGradient></defs><rect width="400" height="140" fill="url(#gRed)"/><polygon points="0,140 70,50 140,140" fill="#14060d"/><polygon points="240,140 325,35 400,140" fill="#14060d"/><ellipse cx="200" cy="68" rx="22" ry="42" fill="#090207" stroke="#fb7185" stroke-width="2.5"/></svg>';
    } else {
      svg = '<svg class="scene-svg-fallback" viewBox="0 0 400 140" preserveAspectRatio="none"><defs><radialGradient id="gGate" cx="50%" cy="48%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.52"/><stop offset="100%" stop-color="#050a18"/></radialGradient></defs><rect width="400" height="140" fill="url(#gGate)"/><polygon points="0,140 85,40 150,140" fill="#060d1f"/><polygon points="255,140 330,45 400,140" fill="#060d1f"/><ellipse cx="200" cy="68" rx="22" ry="42" fill="#030712" stroke="#38bdf8" stroke-width="2.5"/></svg>';
    }
    return '<div class="scene-banner">' + svg +
      '<img class="scene-img" src="assets/img/' + imgFile + '" onload="this.classList.add(\'loaded\')" onerror="if(!this.dataset.alt){this.dataset.alt=1;this.src=\'' + imgFile + '\';}else{this.remove();}" alt="" />' +
      '<div class="scene-banner-overlay">' +
        '<div class="row-between"><span class="pill">' + topBadge + '</span><span class="txt-mono txt-dim" style="font-size:10px;">v' + SL.core.state.VERSION + '</span></div>' +
        '<div><div style="font-size:16px;font-weight:900;text-shadow:0 2px 10px #000;">' + title + '</div>' +
        '<div style="font-size:11px;color:#cbd5e1;">' + subtitle + '</div></div>' +
      '</div></div>';
  },

  render: function() {
    var root = document.getElementById("screen-root");
    var scr = SL.core.state.screen;
    if (scr === "title") root.innerHTML = this.viewTitle();
    else if (scr === "create") root.innerHTML = this.viewCreate();
    else if (scr === "saves") root.innerHTML = this.viewSlots("save");
    else if (scr === "loads") root.innerHTML = this.viewSlots("load");
    else if (scr === "profile") root.innerHTML = this.viewProfile();
    else if (scr === "bank") root.innerHTML = this.viewBank();
    else if (scr === "exited") root.innerHTML = this.viewExited();
    else if (scr === "main") root.innerHTML = this.viewMain();
    else if (scr === "gate_lobby") root.innerHTML = SL.core.raid.viewLobby();
    else if (scr === "gate") root.innerHTML = this.viewGate();
    else if (scr === "combat") root.innerHTML = this.viewCombat();
    else if (scr === "defeat") root.innerHTML = this.viewDefeat();
  },

  // === ГЛАВНОЕ МЕНЮ (БЕЗ МАГАЗИНА ОСКОЛКОВ) ===
  viewTitle: function() {
    var r = SL.core.state.run, hasRun = !!r;
    var slotsCount = SL.core.state.getSlots().filter(function(x) { return !!x; }).length;
    return '<div class="main-content" style="padding-bottom:24px;">' +
      this.renderBanner("city_seoul.jpg", "city", "СИСТЕМА ВТОРОГО ИГРОКА", "SOLO LEVELING: HARDCORE", "Этап 4Б • Орды 64+ монстров, События рейдов, Ежедневная зарплата напарников") +
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ГЛАВНОЕ МЕНЮ ]</span><span class="pill">v' + SL.core.state.VERSION + '</span></div>' +
        '<div class="stack" style="gap:8px;margin-top:4px;">' +
          (hasRun ? '<button class="menu-btn primary" onclick="SL.core.state.loadAutosave()"><div>▶ ПРОДОЛЖИТЬ<span class="menu-sub">' + r.name + ' • [' + r.rank + '] Ур.' + r.level + ' • День ' + r.day + ' • Реп.' + r.reputation + '</span></div><span>▸</span></button>' : '') +
          '<button class="menu-btn ' + (hasRun ? '' : 'primary') + '" onclick="SL.ui.confirmNewGame()"><div>✦ НОВАЯ ИГРА<span class="menu-sub">10 предысторий на выбор • Старт на свежих данных</span></div><span>▸</span></button>' +
          '<button class="menu-btn" ' + (hasRun ? '' : 'disabled') + ' onclick="SL.ui.goScreen(\'saves\')"><div>💾 СОХРАНЕНИЕ<span class="menu-sub">Записать игру в слот (занято: ' + slotsCount + '/3)</span></div><span>▸</span></button>' +
          '<button class="menu-btn" onclick="SL.ui.goScreen(\'loads\')"><div>📂 ЗАГРУЗКА<span class="menu-sub">Слоты сохранения и код (авто-обновление)</span></div><span>▸</span></button>' +
          '<button class="menu-btn exit" onclick="SL.ui.doExit()"><div>⏻ ВЫХОД<span class="menu-sub">Отключить терминал Системы</span></div><span>✕</span></button>' +
        '</div></div></div>';
  },

  confirmNewGame: function() {
    if (SL.core.state.run) {
      this.openModal('<div class="stack"><div class="sys-title"><span>[ НОВАЯ ИГРА? ]</span></div>' +
        '<div class="txt-dim" style="font-size:12.5px;">Есть активная игра (<b>' + SL.core.state.run.name + '</b>, Ур.' + SL.core.state.run.level + '). Запиши её в слот, если хочешь сохранить!</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.startCreate()">✦ Да, новая игра</button>' +
        '<button class="btn btn-gold" onclick="SL.ui.closeModal();SL.ui.goScreen(\'saves\')">💾 Сначала сохранить в слот</button>' +
        '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button></div>');
    } else this.startCreate();
  },

  doExit: function() {
    if (SL.core.state.run) SL.core.state.saveRun();
    if (SL.core.audio && SL.core.audio.stopMusicLoop) {
      SL.core.audio.stopMusicLoop();
      SL.core.audio._currentTrack = null;
    }
    SL.core.state.screen = "exited";
    this.render();
    setTimeout(function() {
      try {
        var capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
        if (capApp && typeof capApp.exitApp === "function") {
          capApp.exitApp();
          return;
        }
      } catch (e) {}
      try {
        if (navigator.app && typeof navigator.app.exitApp === "function") {
          navigator.app.exitApp();
          return;
        }
      } catch (e) {}
      try { window.close(); } catch (e) {}
    }, 120);
  },

  viewExited: function() {
    var isNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
    return '<div class="main-content" style="justify-content:center;min-height:92vh;padding-bottom:24px;"><div class="sys-panel pad stack" style="text-align:center;gap:10px;">' +
      '<div class="txt-accent txt-mono" style="font-size:12px;letter-spacing:2px;">[ ТЕРМИНАЛ ОТКЛЮЧЁН ]</div>' +
      '<div style="font-size:20px;font-weight:900;">Прогресс надёжно сохранён</div>' +
      '<div class="txt-dim" style="font-size:12px;">' + (isNative ? 'Закрытие приложения...' : 'В браузере вкладку нужно закрыть вручную (браузеры блокируют автозакрытие). Все сохранения записаны.') + '</div>' +
      '<button class="btn btn-primary" onclick="SL.ui.goScreen(\'title\')">▶ Вернуться в Главное Меню</button>' +
      (isNative ? '<button class="btn btn-danger" onclick="SL.ui.doExit()">🚪 Закрыть приложение</button>' : '') +
      '</div></div>';
  },

  viewSlots: function(mode) {
    var isSave = (mode === "save"), slots = SL.core.state.getSlots(), r = SL.core.state.run;
    var autoCard = !isSave ? '<div class="card stack" style="border-color:var(--accent);"><div class="row-between"><b>⚡ АВТОСОХРАНЕНИЕ</b>' + (r ? '<span class="pill">Активно</span>' : '<span class="pill pill-danger">Пусто</span>') + '</div>' +
      (r ? '<div class="txt-dim" style="font-size:11.5px;">' + r.name + ' [' + r.rank + '] • Ур.' + r.level + ' • Д' + r.day + ' • Реп.' + r.reputation + '</div><button class="btn btn-primary" onclick="SL.core.state.loadAutosave()">▶ Загрузить</button>' : '<div class="txt-dim" style="font-size:11.5px;">Пусто</div>') + '</div>' : '';
    var slotCards = slots.map(function(sl, idx) {
      var info = sl ? '<div class="txt-dim" style="font-size:11.5px;"><b>' + sl.name + '</b> [' + sl.rank + '] • Ур.' + sl.level + ' • Д' + sl.day + ' • ₩' + (sl.won || 0).toLocaleString("ru-RU") + '<br>Записано: ' + (sl.savedAt || "—") + '</div>' : '<div class="txt-dim" style="font-size:11.5px;">Свободный слот</div>';
      var actions = isSave
        ? '<button class="btn btn-gold" onclick="SL.core.state.saveToSlot(' + idx + ')">💾 ' + (sl ? "Перезаписать #" + (idx + 1) : "Сохранить в #" + (idx + 1)) + '</button>'
        : '<div class="grid-2"><button class="btn btn-primary" ' + (sl ? '' : 'disabled') + ' onclick="SL.core.state.loadFromSlot(' + idx + ')">📂 Загрузить</button><button class="btn btn-danger" ' + (sl ? '' : 'disabled') + ' onclick="SL.core.state.deleteSlot(' + idx + ')">🗑 Удалить</button></div>';
      return '<div class="card stack"><div class="row-between"><b>СЛОТ #' + (idx + 1) + '</b><span class="pill">' + (sl ? "Занят" : "Пуст") + '</span></div>' + info + actions + '</div>';
    }).join("");
    return '<div class="main-content" style="padding-bottom:24px;"><div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ ' + (isSave ? "СОХРАНЕНИЕ" : "ЗАГРУЗКА") + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.backFromSlots()">✕ Назад</button></div>' +
      autoCard + slotCards + '<div class="sys-divider"></div>' +
      '<button class="btn btn-ghost" onclick="SL.ui.showSaveModal()">📋 Экспорт / Импорт кода</button>' +
      (!isSave ? '<button class="btn btn-danger" onclick="SL.ui.confirmHardReset()">⚠ Полный сброс всех данных</button>' : '') + '</div></div>';
  },

  backFromSlots: function() {
    if (this._returnToGame && SL.core.state.run) {
      this._returnToGame = false;
      SL.core.state.screen = SL.core.state.run.combat ? "combat" : (SL.core.state.run.currentGate ? "gate" : "main");
    } else SL.core.state.screen = "title";
    this.render();
  },

  openPauseMenu: function() {
    var s = SL.core.state.run;
    this.openModal('<div class="stack"><div class="sys-title"><span>[ МЕНЮ СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
      '<div class="txt-dim" style="font-size:12px;">' + s.name + ' [' + s.rank + '] • Ур.' + s.level + ' • День ' + s.day + '</div>' +
      '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.goScreen(\'profile\')">👤 Профиль и Ячейки навыков</button>' +
      '<button class="btn btn-gold" onclick="SL.ui.closeModal();SL.ui._returnToGame=true;SL.ui.goScreen(\'saves\')">💾 Сохранить в слот</button>' +
      '<button class="btn" onclick="SL.ui.closeModal();SL.ui._returnToGame=true;SL.ui.goScreen(\'loads\')">📂 Загрузить слот</button>' +
      '<button class="btn btn-ghost" onclick="SL.ui.closeModal();SL.core.state.saveRun();SL.ui.goScreen(\'title\')">🏠 В Главное Меню</button>' +
      '<button class="btn btn-danger" onclick="SL.ui.closeModal();SL.ui.doExit()">⏻ Выход</button></div>');
  },

  confirmHardReset: function() {
    this.openModal('<div class="stack"><div class="sys-title"><span class="txt-danger">[ СТЕРЕТЬ ВСЁ? ]</span></div>' +
      '<div class="txt-dim" style="font-size:12.5px;">Удалит все слоты и автосохранение.</div>' +
      '<button class="btn btn-danger" onclick="SL.core.state.hardResetAll()">☠ ДА, СБРОСИТЬ ВСЁ</button>' +
      '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button></div>');
  },

  // === СОЗДАНИЕ ОХОТНИКА ===
  startCreate: function() {
    this.createDraft = { name: "", origin: SL.data.origins[0].id, pointsLeft: 6, stats: { str: 4, agi: 4, vit: 4, int: 4, per: 4 } };
    SL.core.state.screen = "create"; this.render();
  },

  viewCreate: function() {
    var d = this.createDraft;
    var origHtml = SL.data.origins.map(function(o, i) {
      var act = d.origin === o.id ? "border-color:var(--accent);box-shadow:0 0 12px var(--accent-glow);background:rgba(14,165,233,0.14);" : "";
      return '<div class="card" style="cursor:pointer;' + act + '" onclick="SL.ui.selectOrigin(\'' + o.id + '\')">' +
        '<div class="row-between"><b>' + (i + 1) + '. ' + o.name + '</b><span class="pill">' + o.tag + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;margin:4px 0;">' + o.bio + '</div>' +
        '<div class="txt-gold" style="font-size:11px;font-weight:700;">✦ ' + o.bonusText + '</div></div>';
    }).join("");
    var labels = { str: "Сила (физ. урон)", agi: "Ловкость (уворот)", vit: "Живучесть (HP)", int: "Интеллект (магия/MP)", per: "Восприятие (крит)" };
    var statsHtml = Object.keys(labels).map(function(k) {
      return '<div class="stat-row"><span>' + labels[k] + '</span><div style="display:flex;align-items:center;gap:8px;">' +
        '<button class="mini-btn" onclick="SL.ui.adjDraftStat(\'' + k + '\',-1)" ' + (d.stats[k] <= 3 ? "disabled" : "") + '>−</button>' +
        '<b class="txt-mono txt-accent" style="min-width:20px;text-align:center;">' + d.stats[k] + '</b>' +
        '<button class="mini-btn" onclick="SL.ui.adjDraftStat(\'' + k + '\',1)" ' + (d.pointsLeft <= 0 ? "disabled" : "") + '>+</button></div></div>';
    }).join("");
    return '<div class="main-content" style="padding-bottom:24px;"><div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ РЕГИСТРАЦИЯ ОХОТНИКА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.goScreen(\'title\')">✕ Назад</button></div>' +
      '<input class="sys-input" placeholder="Имя Охотника (например, Кан Мин Хо)" value="' + d.name.replace(/"/g, "&quot;") + '" oninput="SL.ui.createDraft.name=this.value" />' +
      '<div class="sys-title"><span>Прошлое (10 стартов)</span></div>' +
      '<div class="stack" style="max-height:280px;overflow-y:auto;padding-right:2px;">' + origHtml + '</div>' +
      '<div class="sys-title"><span>Характеристики</span><span class="txt-gold">Свободно: ' + d.pointsLeft + '</span></div>' +
      '<div class="stack">' + statsHtml + '</div>' +
      '<button class="btn btn-primary" onclick="SL.ui.finishCreate()">✦ ПРОБУДИТЬСЯ В СЕУЛЕ</button></div></div>';
  },

  selectOrigin: function(id) { this.createDraft.origin = id; this.render(); },
  adjDraftStat: function(k, delta) {
    var d = this.createDraft;
    if (delta > 0 && d.pointsLeft <= 0) return;
    if (delta < 0 && d.stats[k] <= 3) return;
    d.stats[k] += delta; d.pointsLeft -= delta; this.render();
  },
  finishCreate: function() {
    SL.core.state.createNewRun({ name: this.createDraft.name, origin: this.createDraft.origin, stats: Object.assign({}, this.createDraft.stats) });
    this.render();
  },

  // === ПОЛНОЦЕННЫЙ ЭКРАН ПРОФИЛЯ (СТАТЫ, СБРОС ЗА ЗОЛОТО, ЯЧЕЙКИ НАВЫКОВ, КАРМА) ===
  viewProfile: function() {
    var s = SL.core.state.run, align = SL.core.state.getAlignment(s.karma), kEff = SL.core.state.getKarmaEffects();
    var costs = SL.core.state.getDailyPassiveCosts(), lim = SL.core.state.getSkillLimit(s.level);
    var orig = SL.data.origins.find(function(o) { return o.id === s.origin; });
    var respecCost = SL.core.state.getRespecCost();
    var nextReq = SL.core.world.getNextRankInfo();

    var map = { str: "Сила (физ. урон)", agi: "Ловкость (уворот)", vit: "Живучесть (HP)", int: "Интеллект (магия/MP)", per: "Восприятие (крит)" };
    var statRows = Object.keys(map).map(function(k) {
      return '<div class="stat-row"><span>' + map[k] + '</span><div style="display:flex;align-items:center;gap:8px;"><b class="txt-accent txt-mono">' + s.stats[k] + '</b>' +
        (s.statPoints > 0 ? '<button class="mini-btn" onclick="SL.ui.spendStatProfile(\'' + k + '\')">+</button>' : '') + '</div></div>';
    }).join("");

    // Ячейки навыков (открытые + 2 ближайшие закрытые для наглядности)
    var slotCards = "";
    var totalShown = Math.min(16, lim + 2);
    for (var i = 0; i < totalShown; i++) {
      if (i < lim) {
        var skId = s.equippedSkills[i];
        var sk = skId ? SL.core.state.findSkill(skId) : null;
        if (sk) {
          slotCards += '<div class="skill-slot" onclick="SL.ui.openSlotPicker(' + i + ')">' +
            '<div class="row-between"><span class="rank-badge rank-' + sk.rank + '">' + sk.rank + '</span><span class="pill ' + (sk.type === "passive" ? "pill-gold" : "pill-violet") + '">' + (sk.type === "passive" ? "Пассив" : sk.mpCost + "MP") + '</span></div>' +
            '<div style="font-weight:800;font-size:12px;">' + sk.name + '</div>' +
            '<div class="txt-dim" style="font-size:10px;">Нажми, чтобы сменить / снять</div></div>';
        } else {
          slotCards += '<div class="skill-slot empty" onclick="SL.ui.openSlotPicker(' + i + ')"><b class="txt-accent">+ Ячейка #' + (i + 1) + '</b><span class="txt-dim" style="font-size:10px;">Выбрать навык</span></div>';
        }
      } else {
        var unlockLvl = (i - 1) * 2 + 1;
        slotCards += '<div class="skill-slot locked"><b>🔒 Ячейка #' + (i + 1) + '</b><span class="txt-dim" style="font-size:10px;">Откроется на Ур.' + unlockLvl + '</span></div>';
      }
    }

    return '<div class="main-content" style="padding-bottom:24px;">' +
      this.renderBanner("system_shop.jpg", "blue", "ЛИЧНЫЙ ПРОФИЛЬ ОХОТНИКА", s.name + " [" + s.rank + "-ранг • Ур." + s.level + "]", "Прошлое: " + (orig ? orig.name : "—") + " • Сила маны: " + SL.core.state.getPowerRating()) +
      '<button class="btn btn-primary" onclick="SL.ui.goScreen(\'main\')">← Вернуться в игру</button>' +

      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ЯЧЕЙКИ НАВЫКОВ (' + s.equippedSkills.length + '/' + lim + ') ]</span><span class="txt-dim" style="font-size:10.5px;">Куплено: ' + s.ownedSkills.length + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">В бою и в пассивках работают <b>только навыки, вставленные в ячейки ниже</b>. Нажми на любую ячейку, чтобы экипировать купленный навык.</div>' +
        '<div class="slot-grid">' + slotCards + '</div>' +
      '</div>' +

      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ХАРАКТЕРИСТИКИ ]</span><span class="txt-gold">Свободно: ' + s.statPoints + '</span></div>' +
        '<div class="stack">' + statRows + '</div>' +
        '<button class="btn btn-gold" ' + (s.gold < respecCost ? "disabled" : "") + ' onclick="SL.ui.confirmRespec()">🔄 Сбросить характеристики за 🪙 ' + respecCost.toLocaleString("ru-RU") + ' Золота</button>' +
      '</div>' +

      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ КАРМА И РЕПУТАЦИЯ ]</span><span class="' + align.css + '">' + align.title + ' (' + s.karma + ')</span></div>' +
        '<div class="card stack" style="font-size:11.5px;">' +
          '<div class="row-between"><span>Репутация Ассоциации:</span><b class="txt-accent">' + s.reputation + '</b></div>' +
          (nextReq ? '<div class="row-between"><span>Для переоценки на ' + nextReq.rank + '-ранг:</span><b>Мощь ' + nextReq.power.toLocaleString("ru-RU") + ' • Реп.' + nextReq.rep + '</b></div>' : '') +
          '<div class="sys-divider"></div>' +
          '<div class="txt-success"><b>Плюсы кармы:</b> ' + kEff.pros + '</div>' +
          '<div class="txt-danger"><b>Цена пути:</b> ' + kEff.cons + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ЭКИПИРОВКА И БЫТ ]</span></div>' +
        '<div class="card stack" style="font-size:12px;">' +
          '<div class="row-between"><span class="txt-dim">Оружие:</span><b>' + SL.core.state.getWeapon().name + ' [' + SL.core.state.getWeapon().rank + ']</b></div>' +
          '<div class="row-between"><span class="txt-dim">Броня:</span><b>' + SL.core.state.getArmor().name + ' [' + SL.core.state.getArmor().rank + ']</b></div>' +
          '<div class="row-between"><span class="txt-dim">💍 Кольцо:</span><span><b class="txt-violet">' + (SL.core.state.getArtifact("ring") ? SL.core.state.getArtifact("ring").name + '</b> <button class="mini-btn" style="width:auto;height:20px;padding:0 5px;font-size:10px;" onclick="SL.core.state.unequipArtifact(\'ring\')">✕</button>' : 'Пусто</b>') + '</span></div>' +
          '<div class="row-between"><span class="txt-dim">📿 Амулет:</span><span><b class="txt-violet">' + (SL.core.state.getArtifact("amulet") ? SL.core.state.getArtifact("amulet").name + '</b> <button class="mini-btn" style="width:auto;height:20px;padding:0 5px;font-size:10px;" onclick="SL.core.state.unequipArtifact(\'amulet\')">✕</button>' : 'Пусто</b>') + '</span></div>' +
          '<div class="row-between"><span class="txt-dim">🔮 Руна Ядра:</span><span><b class="txt-violet">' + (SL.core.state.getArtifact("rune") ? SL.core.state.getArtifact("rune").name + '</b> <button class="mini-btn" style="width:auto;height:20px;padding:0 5px;font-size:10px;" onclick="SL.core.state.unequipArtifact(\'rune\')">✕</button>' : 'Пусто</b>') + '</span></div>' +
          (function(){ var cp = SL.core.state.getPassiveTotals(); var cs = []; if(cp.selfHpTurnPct) cs.push("-"+Math.round(cp.selfHpTurnPct*100)+"% HP/ход"); if(cp.defPenalty) cs.push("-"+cp.defPenalty+" защиты"); if(cp.hpPenaltyPct) cs.push("-"+cp.hpPenaltyPct+"% макс.HP"); if(cp.mpPenaltyPct) cs.push("-"+cp.mpPenaltyPct+"% макс.MP"); if(cp.extraFatigue) cs.push("+"+cp.extraFatigue+"% уст./бой"); return cs.length ? '<div class="txt-danger" style="font-size:11px;margin-top:3px;">☠ <b>Активные проклятия:</b> ' + cs.join(" • ") + '</div>' : ''; })() +
          '<div class="row-between"><span class="txt-dim">Одежда / Стиль:</span><b>' + SL.core.state.getClothes().name + ' (Стиль ' + SL.core.state.getStyleScore() + ')</b></div>' +
          '<div class="row-between"><span class="txt-dim">Жильё:</span><b>' + SL.core.state.getHousing().name + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Ежедневные траты и налоги:</span><b class="txt-danger">-' + costs.total.toLocaleString("ru-RU") + ' ₩/день</b></div>' +
          '<div class="txt-dim" style="font-size:10.5px;">Аренда ' + (costs.rent / 1000) + 'к • Быт ' + (costs.living / 1000) + 'к • Налог ' + (costs.tax / 1000) + 'к • Уход ' + (costs.gear / 1000) + 'к' + (costs.wages ? ' • ЗП отряда ' + (costs.wages / 1000) + 'к' : '') + (costs.guild ? ' • Гильдия ' + (costs.guild / 1000) + 'к' : '') + '</div>' +
          '<div class="row-between"><span class="txt-dim">Монстров / Врат / Поражений:</span><b>' + s.monstersKilled + ' / ' + s.gatesCleared + ' / ' + (s.defeats || 0) + '</b></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  },

  spendStatProfile: function(k) {
    var s = SL.core.state.run; if (s.statPoints <= 0) return;
    s.statPoints -= 1; s.stats[k] += 1; SL.core.state.recalcDerived(false); SL.core.state.saveRun();
    this.render();
  },

  confirmRespec: function() {
    var cost = SL.core.state.getRespecCost();
    this.openModal('<div class="stack"><div class="sys-title"><span>[ СБРОС ХАРАКТЕРИСТИК ]</span></div>' +
      '<div class="txt-dim" style="font-size:12.5px;">Сбросить все вложенные очки характеристик обратно в свободный пул за <b>🪙 ' + cost.toLocaleString("ru-RU") + ' Золота Системы</b>?</div>' +
      '<button class="btn btn-gold" onclick="SL.ui.closeModal();SL.core.state.respecStats()">🔄 Да, сбросить (-' + cost.toLocaleString("ru-RU") + ' 🪙)</button>' +
      '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button></div>');
  },

  openSlotPicker: function(slotIdx) {
    var s = SL.core.state.run;
    var curId = s.equippedSkills[slotIdx] || null;
    var ownedObjs = s.ownedSkills.map(function(id) { return SL.core.state.findSkill(id); }).filter(Boolean);

    var unequipBtn = curId
      ? '<button class="btn btn-danger" onclick="SL.ui.setSkillInSlot(' + slotIdx + ', null)">✕ Очистить ячейку #' + (slotIdx + 1) + '</button>'
      : '';

    var listHtml = !ownedObjs.length
      ? '<div class="card txt-dim" style="font-size:12px;">У тебя пока нет купленных навыков! Купи их за Золото Системы (🪙) во вкладке «Навыки».</div>'
      : ownedObjs.map(function(sk) {
        var inOther = s.equippedSkills.indexOf(sk.id) !== -1 && sk.id !== curId;
        var isThis = sk.id === curId;
        return '<div class="card stack">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + sk.rank + '">' + sk.rank + '</span> <b>' + sk.name + '</b></div>' +
          '<span class="pill">' + (sk.type === "passive" ? "Пассив" : sk.mpCost + " MP") + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + sk.desc + '</div>' +
          '<button class="btn ' + (isThis ? "btn-ghost" : "btn-primary") + '" style="padding:6px;font-size:11.5px;" ' + (inOther || isThis ? "disabled" : "") + ' onclick="SL.ui.setSkillInSlot(' + slotIdx + ',\'' + sk.id + '\')">' +
          (isThis ? "Уже в этой ячейке" : (inOther ? "Занят в другой ячейке" : "Вставить в Ячейку #" + (slotIdx + 1))) + '</button></div>';
      }).join("");

    this.openModal('<div class="stack"><div class="sys-title"><span>[ ЯЧЕЙКА НАВЫКА #' + (slotIdx + 1) + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
      unequipBtn + listHtml + '</div>');
  },

  setSkillInSlot: function(slotIdx, skillId) {
    var s = SL.core.state.run;
    if (!skillId) {
      s.equippedSkills.splice(slotIdx, 1);
    } else {
      if (slotIdx < s.equippedSkills.length) s.equippedSkills[slotIdx] = skillId;
      else s.equippedSkills.push(skillId);
    }
    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
    this.closeModal();
    this.render();
  },

  // === БАНК И СИСТЕМА КРЕДИТОВ ===
  viewBank: function() {
    var s = SL.core.state.run;
    var activeLoansHtml = !s.loans.length
      ? '<div class="card txt-dim" style="font-size:12px;">Активных кредитов нет.</div>'
      : s.loans.map(function(ln, idx) {
        return '<div class="card card-danger stack">' +
          '<div class="row-between"><b>' + ln.name + '</b><span class="pill pill-danger">Срок: ' + ln.daysLeft + ' дн.</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">Кредитор: ' + ln.lender + ' • Ставка: +' + Math.round(ln.dailyRate * 100) + '%/день</div>' +
          '<div style="font-size:13px;">Остаток к возврату: <b class="txt-danger">' + ln.owed.toLocaleString("ru-RU") + ' ₩</b></div>' +
          '<div class="grid-2">' +
            '<button class="btn" ' + (s.won <= 0 ? "disabled" : "") + ' onclick="SL.core.world.repayLoan(' + idx + ', false)">Внести часть (25%)</button>' +
            '<button class="btn btn-gold" ' + (s.won < ln.owed ? "disabled" : "") + ' onclick="SL.core.world.repayLoan(' + idx + ', true)">Закрыть полностью</button>' +
          '</div></div>';
      }).join("");

    var offersHtml = SL.data.loanOffers.map(function(o) {
      var taken = s.loans.some(function(l) { return l.id === o.id; });
      return '<div class="card stack">' +
        '<div class="row-between"><b>' + o.name + '</b><span class="pill pill-gold">+' + Math.round(o.dailyRate * 100) + '%/день • ' + o.termDays + ' дн.</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + o.desc + '</div>' +
        '<button class="btn btn-primary" ' + (taken || s.loans.length >= 2 ? "disabled" : "") + ' onclick="SL.core.world.takeLoan(\'' + o.id + '\')">' +
        (taken ? "УЖЕ ОФОРМЛЕН" : "Взять +" + o.amount.toLocaleString("ru-RU") + " ₩") + '</button></div>';
    }).join("");

    return '<div class="main-content" style="padding-bottom:24px;">' +
      this.renderBanner("guild_district.jpg", "city", "ФИНАНСОВАЯ СИСТЕМА СЕУЛА", "Банк Ассоциации и Ростовщики", "Наличные: ₩ " + s.won.toLocaleString("ru-RU") + " • Жёсткий долг: ₩ " + s.debt.toLocaleString("ru-RU")) +
      '<button class="btn btn-primary" onclick="SL.ui.goScreen(\'main\')">← Вернуться в Сеул</button>' +
      (s.debt > 0 ? '<div class="card card-danger row-between"><span>💳 <b>Жёсткий долг:</b> ' + s.debt.toLocaleString("ru-RU") + ' ₩ (блокирует жильё!)</span><button class="btn btn-gold" style="width:auto;padding:6px 10px;" onclick="SL.core.world.payDebt()">Погасить</button></div>' : '') +
      '<div class="sys-panel pad stack"><div class="sys-title"><span>[ МОИ АКТИВНЫЕ КРЕДИТЫ (' + s.loans.length + '/2) ]</span></div>' + activeLoansHtml + '</div>' +
      '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ДОСТУПНЫЕ КРЕДИТЫ ]</span></div>' + offersHtml + '</div>' +
    '</div>';
  },

  // === ЭКРАН ПОРАЖЕНИЯ (БЕЗ ПЕРМАСМЕРТИ!) ===
  viewDefeat: function() {
    var d = SL.core.state.lastDefeat;
    return '<div class="main-content" style="padding-bottom:24px;"><div class="sys-panel pad stack" style="border-color:var(--danger);text-align:center;">' +
      '<div class="txt-danger txt-mono" style="font-size:11px;letter-spacing:2px;">[ ЭКСТРЕННАЯ ЭВАКУАЦИЯ АССОЦИАЦИИ ]</div>' +
      '<div style="font-size:24px;font-weight:900;color:#fda4af;">ПОРАЖЕНИЕ</div>' +
      '<div class="card card-danger" style="font-size:13px;">⚠ ' + d.cause + '</div>' +
      '<div class="card stack" style="text-align:left;font-size:12.5px;">' +
        '<div class="row-between"><span>Падение Репутации:</span><b class="txt-danger">-' + d.repLost + '</b></div>' +
        '<div class="row-between"><span>Счёт за скорую помощь:</span><b class="txt-warn">-' + d.medBill.toLocaleString("ru-RU") + ' ₩</b></div>' +
        '<div class="row-between"><span>Потерянная добыча рейда:</span><b>🪙' + d.lostGold + ' • ◆' + d.lostStones + '</b></div>' +
        '<div class="row-between"><span>Статус:</span><b class="txt-warn">Госпиталь (25% HP, Тяжёлое истощение)</b></div>' +
      '</div>' +
      '<div class="txt-dim" style="font-size:11.5px;">Твой герой выжил, но репутация серьёзно пострадала — пробиться на переоценку ранга и основать гильдию теперь сложнее.</div>' +
      '<button class="btn btn-primary" onclick="SL.ui.goScreen(\'main\')">▶ Вернуться в Сеул</button>' +
    '</div></div>';
  },

  // === ОСНОВНОЙ ЭКРАН С КЛИКАБЕЛЬНЫМ ПРОФИЛЕМ В HUD ===
  viewMain: function() {
    var s = SL.core.state.run, tab = SL.core.state.tab, align = SL.core.state.getAlignment(s.karma), pName = SL.core.time.PHASES[s.phase] || "Утро";
    var hpP = Math.max(0, Math.min(100, Math.round((s.hp / s.maxHp) * 100))), mpP = Math.max(0, Math.min(100, Math.round((s.mp / s.maxMp) * 100))), expP = Math.max(0, Math.min(100, Math.round((s.exp / s.expNext) * 100)));

    var hud = '<div class="top-hud">' +
      '<div class="hud-row-1">' +
        '<button class="hud-hero-btn" onclick="SL.ui.goScreen(\'profile\')"><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span><span>👤 ' + s.name + '</span><span class="txt-accent" style="font-size:11px;">Ур.' + s.level + '</span></button>' +
        '<div style="display:flex;align-items:center;gap:5px;"><div class="hud-time">Д' + s.day + ' • ' + pName.toUpperCase() + '</div><button class="hud-menu-btn" onclick="SL.ui.openPauseMenu()">☰</button></div>' +
      '</div>' +
      '<div class="hud-bars">' +
        '<div class="hud-bar-item"><div class="hud-bar-label"><span>HP</span><span>' + s.hp + '/' + s.maxHp + '</span></div><div class="bar-wrap"><div class="bar-fill bar-hp" style="width:' + hpP + '%"></div></div></div>' +
        '<div class="hud-bar-item"><div class="hud-bar-label"><span>MP</span><span>' + s.mp + '/' + s.maxMp + '</span></div><div class="bar-wrap"><div class="bar-fill bar-mp" style="width:' + mpP + '%"></div></div></div>' +
        '<div class="hud-bar-item"><div class="hud-bar-label"><span>Сыт.</span><span class="' + (s.hunger <= 20 ? "txt-danger" : "") + '">' + s.hunger + '%</span></div><div class="bar-wrap"><div class="bar-fill bar-hun" style="width:' + s.hunger + '%"></div></div></div>' +
        '<div class="hud-bar-item"><div class="hud-bar-label"><span>Уст.</span><span>' + s.fatigue + '%</span></div><div class="bar-wrap"><div class="bar-fill bar-fat" style="width:' + s.fatigue + '%"></div></div></div>' +
      '</div><div class="bar-wrap" style="height:4px;margin-bottom:5px;"><div class="bar-fill bar-exp" style="width:' + expP + '%"></div></div>' +
      '<div class="hud-currencies"><span class="txt-gold"><b>🪙 ' + s.gold.toLocaleString("ru-RU") + '</b></span><span class="txt-success"><b>₩ ' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-accent">★ Реп.' + s.reputation + '</span><span class="' + align.css + '" style="font-weight:700;">' + align.title + '</span></div></div>';

    var body = "";
    if (tab === "city") body = this.tabCity();
    else if (tab === "jobs") body = this.tabJobs();
    else if (tab === "gates") body = this.tabGates();
    else if (tab === "skills") body = this.tabSkills();
    else if (tab === "shop") body = this.tabShop();
    else if (tab === "world") body = this.tabWorld();

    var nav = '<div class="bottom-nav">' +
      this.navBtn("city", "🏙", "Сеул") + this.navBtn("jobs", "💼", "Дела") + this.navBtn("gates", "🌀", "Врата") +
      this.navBtn("skills", "⚡", "Навыки") + this.navBtn("shop", "🛍", "Рынок") + this.navBtn("world", "🌍", "Мир") + '</div>';

    return hud + '<div class="main-content">' + body + '</div>' + nav;
  },

  navBtn: function(id, ico, label) {
    return '<button class="nav-btn ' + (SL.core.state.tab === id ? "active" : "") + '" onclick="SL.ui.goTab(\'' + id + '\')"><span class="nav-ico">' + ico + '</span><span>' + label + '</span></button>';
  },

  tabCity: function() {
    var s = SL.core.state.run, z = SL.core.state.getZone(), costs = SL.core.state.getDailyPassiveCosts();
    var kEff = SL.core.state.getKarmaEffects(), nextReq = SL.core.world.getNextRankInfo();
    var clinicCost = Math.floor((55000 + s.injuries.length * 25000) * kEff.clinicMult);
    var evUsed = (s.lastCityEventDay === s.day);
    var restBlocked = (s.debt > 0 || s.hunger <= 20);
    var restLabel = s.debt > 0 ? "🔒 Дом (Долг!)" : (s.hunger <= 20 ? "🔒 Дом (Голод!)" : "🛏 Отдых дома");

    var logs = s.log.slice(0, 8).map(function(l) { return '<div class="log-entry ' + l.type + '"><span class="txt-dim txt-mono">[' + l.stamp + ']</span> ' + l.text + '</div>'; }).join("");
    var warnings = "";
    if (s.injuries.length > 0) warnings += '<div class="card card-danger" style="font-size:12px;">⚠ <b>Травмы:</b> ' + s.injuries.join(", ") + '</div>';
    if (s.hunger <= 20) warnings += '<div class="card card-danger" style="font-size:12px;">🍖 <b>' + (s.hunger <= 0 ? 'КРИТИЧЕСКИЙ ГОЛОД (-30% HP каждый ход)!' : 'СИЛЬНЫЙ ГОЛОД! Сон не спасает!') + '</b> Купи еду во вкладке «Рынок»!</div>';
    if (s.debt > 0) warnings += '<div class="card card-danger row-between" style="font-size:12px;"><span>🔒 <b>Долг:</b> ' + s.debt.toLocaleString("ru-RU") + ' ₩ (арендодатель закрыл дом!)</span><button class="btn btn-gold" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.core.world.payDebt()">Погасить</button></div>';

    var zonesHtml = SL.data.zones.map(function(zn) {
      var zPow = SL.core.state.getMinPowerFromLegacyLevel(zn.minLevel);
      var cur = zn.id === s.zoneId, locked = SL.core.state.getPowerRating() < zPow || SL.core.state.getStyleScore() < zn.minStyle;
      return '<div class="card ' + (locked ? "card-locked" : "") + '" style="' + (cur ? "border-color:var(--accent);" : "") + '">' +
        '<div class="row-between"><b>' + (locked ? "🔒 " : "📍 ") + zn.name + '</b>' +
        (cur ? '<span class="pill">ВЫ ЗДЕСЬ</span>' : '<span class="pill ' + (locked ? "pill-danger" : "") + '">' + (zPow > 0 ? ('Мощь ' + zPow) : 'Свободно') + (zn.minStyle ? ' • Стиль ' + zn.minStyle : '') + '</span>') + '</div>' +
        '<div class="txt-dim" style="font-size:11px;margin:3px 0 6px 0;">' + zn.desc + '</div>' +
        (!cur ? '<button class="btn ' + (locked ? "btn-ghost" : "") + '" style="padding:6px;font-size:11.5px;" ' + (locked ? "disabled" : "") + ' onclick="SL.core.world.travelZone(\'' + zn.id + '\')">' + (locked ? "ЗАКРЫТАЯ ЗОНА" : "Перейти") + '</button>' : '') + '</div>';
    }).join("");

    return this.renderBanner(z.img, z.svg, "ЛОКАЦИЯ • СТИЛЬ " + SL.core.state.getStyleScore(), z.name, "EXP: " + s.exp + "/" + s.expNext + " • Расходы: -" + costs.total.toLocaleString("ru-RU") + " ₩/день") +
      warnings +
      (s.statPoints > 0 ? '<button class="btn btn-gold pulse-alert" onclick="SL.ui.goScreen(\'profile\')">✦ СВОБОДНЫЕ ОЧКИ СТАТОВ: ' + s.statPoints + ' (Открыть Профиль)</button>' : '') +
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ДЕЙСТВИЯ В РАЙОНЕ ]</span><button class="btn-ghost" style="border:none;font-size:11px;cursor:pointer;" onclick="SL.ui.goScreen(\'profile\')">👤 Профиль ▸</button></div>' +
        '<div class="grid-2">' +
          '<button class="btn ' + (evUsed ? "btn-ghost" : "btn-primary") + '" ' + (evUsed ? "disabled" : "") + ' onclick="SL.core.world.triggerCityEvent()">' + (evUsed ? "🎲 Событие (завтра)" : "🎲 Событие (1/день)") + '</button>' +
          '<button class="btn" onclick="SL.ui.showTrainModal()">🏋 Тренировка' + (s.zoneId === "zone_dojo" ? " (Додзё)" : "") + '</button>' +
          '<button class="btn ' + (restBlocked ? "btn-danger" : "") + '" onclick="SL.core.world.doRest(false)">' + restLabel + '</button>' +
          '<button class="btn btn-gold" onclick="SL.core.world.doRest(true)">✚ Клиника (-' + Math.round(clinicCost / 1000) + 'к ₩)</button>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn" onclick="SL.ui.goScreen(\'bank\')">🏦 Банк и Кредиты' + (s.loans.length ? ' (' + s.loans.length + ')' : '') + '</button>' +
          '<button class="btn btn-violet" onclick="SL.core.world.doRetestRank()">🏛 Переоценка' + (nextReq ? ' → ' + nextReq.rank : '') + '</button>' +
        '</div>' +
        (s.zoneId === "zone_alley" ? '<button class="btn btn-danger" onclick="SL.ui.shopTab=\'black\';SL.ui.goTab(\'shop\')">☠ Войти на Чёрный Рынок Хондэ</button>' : '') +
        (nextReq ? '<div class="txt-dim" style="font-size:10.5px;text-align:center;">Для ' + nextReq.rank + '-ранга: Мощь ' + nextReq.power.toLocaleString("ru-RU") + ' (твоя ' + SL.core.state.getPowerRating().toLocaleString("ru-RU") + ') • Реп.' + nextReq.rep + ' (твоя ' + s.reputation + ') • ' + (nextReq.fee / 1000) + 'к ₩</div>' : '') +
      '</div>' +
      '<div class="sys-panel pad stack"><div class="sys-title"><span>[ РАЙОНЫ СЕУЛА ]</span></div>' + zonesHtml + '</div>' +
      '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ЖУРНАЛ ]</span></div><div class="log-box">' + logs + '</div></div>';
  },

  tabJobs: function() {
    var s = SL.core.state.run, style = SL.core.state.getStyleScore(), payM = SL.core.state.getClothes().payMult, kEff = SL.core.state.getKarmaEffects();
    var legalHtml = SL.data.jobs.map(function(j) {
      var karmaLock = (j.minLevel >= 7 && kEff.legalHighBlocked);
      var jPow = SL.core.state.getMinPowerFromLegacyLevel(j.minLevel);
      var locked = SL.core.state.getPowerRating() < jPow || style < (j.minStyle || 0) || karmaLock;
      return '<div class="card stack ' + (locked ? "card-locked" : "") + '">' +
        '<div class="row-between"><b>' + (locked ? "🔒 " : "") + j.name + '</b><span class="pill">' + (jPow > 0 ? ('Мощь ' + jPow) : 'Старт') + (j.minStyle ? ' • Стиль ' + j.minStyle : '') + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + j.desc + '</div>' +
        '<div class="row-between" style="font-size:11px;"><span class="txt-success">₩ ' + Math.floor(j.payMin * payM).toLocaleString("ru-RU") + '–' + Math.floor(j.payMax * payM).toLocaleString("ru-RU") + ' • +' + j.rep + ' Реп.</span><span class="txt-dim">Уст.+' + j.fat + '% • Голод -' + j.hunger + '%</span></div>' +
        '<button class="btn ' + (locked ? "btn-ghost" : "btn-primary") + '" style="padding:7px;" ' + (locked ? "disabled" : "") + ' onclick="SL.core.world.doJob(\'' + j.id + '\',false)">' + (karmaLock ? "ЗАКРЫТО (Слишком злая Карма!)" : (locked ? "ЗАКРЫТО" : "Выполнить смену")) + '</button></div>';
    }).join("");
    var darkHtml = SL.data.darkJobs.map(function(j) {
      var jPow = SL.core.state.getMinPowerFromLegacyLevel(j.minLevel);
      var locked = SL.core.state.getPowerRating() < jPow || s.karma > j.maxKarma;
      var dM = payM * kEff.darkPayMult;
      return '<div class="card card-danger stack ' + (locked ? "card-locked" : "") + '">' +
        '<div class="row-between"><b>' + (locked ? "🔒 " : "☠ ") + j.name + '</b><span class="pill pill-danger">' + (jPow > 0 ? ('Мощь ' + jPow) : 'Старт') + (j.maxKarma < 100 ? ' • Карма ≤' + j.maxKarma : '') + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + j.desc + '</div>' +
        '<div class="row-between" style="font-size:11px;"><span class="txt-gold">₩ ' + Math.floor(j.payMin * dM).toLocaleString("ru-RU") + '–' + Math.floor(j.payMax * dM).toLocaleString("ru-RU") + (j.goldBonus ? ' + 🪙' + j.goldBonus : '') + '</span><span class="txt-danger">Риск ' + Math.round(j.risk * 100) + '% • Карма ' + j.karma + '</span></div>' +
        '<button class="btn ' + (locked ? "btn-ghost" : "btn-danger") + '" style="padding:7px;" ' + (locked ? "disabled" : "") + ' onclick="SL.core.world.doJob(\'' + j.id + '\',true)">' + (locked ? "ЗАКРЫТО" : "Взяться за дело") + '</button></div>';
    }).join("");
    return this.renderBanner("dark_alley.jpg", "red", "БИРЖА ТРУДА И ПОДПОЛЬЕ", "Подработки и Тёмные Дела", "Только Воны и Репутация (Опыт идёт строго за монстров!)") +
      '<div class="sys-title" style="padding:2px 4px;"><span>Легальные подработки</span></div><div class="stack">' + legalHtml + '</div>' +
      '<div class="sys-title" style="padding:6px 4px 2px 4px;"><span class="txt-danger">Тёмные дела подполья (Бонус злодея: x' + kEff.darkPayMult.toFixed(2) + ')</span></div><div class="stack">' + darkHtml + '</div>';
  },

  tabGates: function() {
    var s = SL.core.state.run, myRankIdx = SL.core.state.getRankIndex(s.rank);
    var list = s.activeGates.map(function(g) {
      var cfg = SL.core.raid.getGateConfig(g.rank);
      var rankLocked = SL.core.state.getRankIndex(g.rank) > myRankIdx;
      var danger = (g.isRed || (g.rank !== "E" && g.rank !== "D"));
      var teamBadge = cfg.soloAllowed ? '<span class="pill">Соло / Отряд</span>' : '<span class="pill pill-gold">👥 Команда ' + cfg.minTeam + '–8</span>';
      var miniTxt = cfg.minibossRooms.length ? ' • <b class="txt-danger">Предбоссы: ' + cfg.minibossRooms.length + '</b>' : '';
      return '<div class="card stack ' + (rankLocked ? "card-locked" : (danger ? "card-danger" : "")) + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>' + (rankLocked ? "🔒 " : "") + (g.isRed ? "КРАСНЫЕ ВРАТА • " : "Врата • ") + g.district + '</b></div>' +
        '<span class="pill ' + (g.daysLeft <= 2 ? "pill-danger" : "") + '">Прорыв: ' + g.daysLeft + ' дн.</span></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span class="txt-dim">Ходов: <b>' + (g.roomsTotal || cfg.rooms) + '</b>' + miniTxt + ' • Лиц.: ' + (g.entryFee ? (g.entryFee >= 1000000 ? (g.entryFee / 1000000).toFixed(1) + "М ₩" : (g.entryFee / 1000) + "к ₩") : "Бесплатно") + '</span>' + teamBadge + '</div>' +
        (rankLocked
          ? '<button class="btn btn-ghost" disabled>🔒 НУЖНА ПЕРЕОЦЕНКА НА ' + g.rank + '-РАНГ</button>'
          : '<button class="btn ' + (danger ? "btn-danger" : "btn-primary") + '" onclick="SL.core.raid.openLobby(\'' + g.id + '\')">📋 РЕГИСТРАЦИЯ В РЕЙД (' + (cfg.soloAllowed ? "1–8" : cfg.minTeam + "–8") + ' чел.)</button>') +
      '</div>';
    }).join("");
    return this.renderBanner("gate_blue.jpg", "blue", "РАДАР МАНЫ • ДОПУСК: " + s.rank + "-РАНГ", "Активные Врата Сеула (E–SS)", "Выше E нужна команда (до 8) • E=5, D=10, C=15, B=20, A=25, S=30, SS=40 ходов") + '<div class="stack">' + list + '</div>';
  },

  tabSkills: function() {
    var s = SL.core.state.run, f = this.skillFilter, limit = SL.core.state.getSkillLimit(s.level);
    var rankChips = ["ALL", "E", "D", "C", "B", "A", "S", "SHADOW"].map(function(r) {
      return '<button class="chip ' + (f.rank === r ? "active" : "") + '" onclick="SL.ui.setSkillRank(\'' + r + '\')">' + (r === "ALL" ? "Все" : (r === "SHADOW" ? "Тень" : r)) + '</button>';
    }).join("");
    var typeChips = [{ id: "all", lbl: "Все" }, { id: "owned", lbl: "Купленные (" + s.ownedSkills.length + ")" }, { id: "active", lbl: "Активные" }, { id: "passive", lbl: "Пассивные" }].map(function(t) {
      return '<button class="chip ' + (f.type === t.id ? "active" : "") + '" onclick="SL.ui.setSkillType(\'' + t.id + '\')">' + t.lbl + '</button>';
    }).join("");
    return this.renderBanner("system_shop.jpg", "blue", "МАГАЗИН СИСТЕМЫ • " + SL.data.skills.length + " НАВЫКОВ", "Каталог Второго Игрока", "Золото: 🪙 " + s.gold.toLocaleString("ru-RU") + " • В ячейках: " + s.equippedSkills.length + "/" + limit) +
      '<div class="sys-panel pad stack">' +
        '<div class="row-between"><span class="txt-dim" style="font-size:11px;">Купленные навыки вставляй в Ячейки Профиля</span><button class="btn btn-violet" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.ui.goScreen(\'profile\')">👤 Ячейки (' + s.equippedSkills.length + '/' + limit + ')</button></div>' +
        '<input class="sys-input" placeholder="Поиск среди ' + SL.data.skills.length + ' навыков..." value="' + f.search.replace(/"/g, "&quot;") + '" oninput="SL.ui.setSkillSearch(this.value)" />' +
        '<div class="chip-row">' + rankChips + '</div><div class="chip-row">' + typeChips + '</div>' +
      '</div><div id="skills-list-container" class="stack">' + this.buildSkillsListHtml() + '</div>';
  },

  renderSkillListOnly: function() { var box = document.getElementById("skills-list-container"); if (box) box.innerHTML = this.buildSkillsListHtml(); },

  buildSkillsListHtml: function() {
    var s = SL.core.state.run, f = this.skillFilter, q = (f.search || "").trim().toLowerCase();
    var filtered = SL.data.skills.filter(function(sk) {
      if (f.rank === "SHADOW") { if (!sk.requiresJinWooDead) return false; }
      else if (f.rank !== "ALL" && sk.rank !== f.rank) return false;
      if (f.type === "owned" && s.ownedSkills.indexOf(sk.id) === -1) return false;
      if (f.type === "active" && sk.type !== "active") return false;
      if (f.type === "passive" && sk.type !== "passive") return false;
      if (q && sk.name.toLowerCase().indexOf(q) === -1 && sk.desc.toLowerCase().indexOf(q) === -1 && sk.school.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var shown = filtered.slice(0, f.page * 20);
    if (!shown.length) return '<div class="card txt-dim">Ничего не найдено.</div>';
    var html = '<div class="txt-dim" style="font-size:11px;padding:0 4px;">Найдено: <b>' + filtered.length + '</b> (показано ' + shown.length + ')</div>';
    html += shown.map(function(sk) {
      var owned = s.ownedSkills.indexOf(sk.id) !== -1;
      var equipped = s.equippedSkills.indexOf(sk.id) !== -1;
      var lockedJW = sk.requiresJinWooDead && !s.jinwooDead;
      var reqPow = SL.core.state.getSkillMinPower(sk); var lvlOk = SL.core.state.getPowerRating() >= reqPow, karmaOk = s.karma >= sk.minKarma && s.karma <= sk.maxKarma;
      var btn = "";
      if (owned) {
        btn = '<div class="row-between"><span class="pill">' + (equipped ? "⚡ В ЯЧЕЙКЕ" : "✔ КУПЛЕНО (в запасе)") + '</span>' +
          '<button class="btn btn-primary" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.ui.goScreen(\'profile\')">Настроить в Профиле</button></div>';
      } else if (lockedJW) btn = '<button class="btn btn-violet" disabled>🔒 ТОЛЬКО ПОСЛЕ УБИЙСТВА СОН ДЖИН-ВУ</button>';
      else if (!lvlOk) btn = '<button class="btn btn-ghost" disabled>🔒 Нужна Мощь ' + reqPow.toLocaleString("ru-RU") + '</button>';
      else if (!karmaOk) btn = '<button class="btn btn-ghost" disabled>🔒 Неподходящая Карма</button>';
      else btn = '<button class="btn btn-gold" ' + (s.gold >= sk.costGold ? "" : "disabled") + ' onclick="SL.ui.buySkill(\'' + sk.id + '\')">КУПИТЬ ЗА 🪙 ' + sk.costGold.toLocaleString("ru-RU") + '</button>';
      return '<div class="card ' + (sk.requiresJinWooDead ? "card-violet" : "") + ' stack">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + sk.rank + '">' + sk.rank + '</span> <b>' + sk.name + '</b></div>' +
        '<span class="pill ' + (sk.type === "passive" ? "pill-gold" : "pill-violet") + '">' + (sk.type === "passive" ? "Пассив" : sk.mpCost + " MP" + (sk.cd ? " • КД " + sk.cd : "")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:10.5px;">' + sk.school + (reqPow > 0 ? (' • Мощь ' + reqPow.toLocaleString("ru-RU") + '+') : '') + '</div>' +
        '<div style="font-size:12px;color:#cbd5e1;">' + sk.desc + '</div>' + btn + '</div>';
    }).join("");
    if (shown.length < filtered.length) html += '<button class="btn btn-primary" onclick="SL.ui.moreSkills()">Показать ещё (' + (filtered.length - shown.length) + ')</button>';
    return html;
  },

  buySkill: function(id) {
    var s = SL.core.state.run, sk = SL.core.state.findSkill(id);
    if (!sk || s.ownedSkills.indexOf(id) !== -1) return;
    if (s.gold < sk.costGold) { SL.ui.toast("Мало Золота!", "danger"); return; }
    s.gold -= sk.costGold;
    s.ownedSkills.push(id);
    // Если есть свободная ячейка в Профиле — сразу экипируем автоматически!
    var lim = SL.core.state.getSkillLimit(s.level);
    var autoEq = false;
    if (s.equippedSkills.length < lim) { s.equippedSkills.push(id); autoEq = true; }
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "Куплен навык [" + sk.rank + "]: " + sk.name + (autoEq ? " (вставлен в ячейку!)" : " (в запасе — выбери в Профиле)."));
    SL.ui.spawnFloatText("НАВЫК КУПЛЕН!", "#c084fc");
    SL.core.state.saveRun(); this.render();
  },

  tabShop: function() {
    var s = SL.core.state.run, st = this.shopTab, sr = this.shopRank;
    var chips = [
      { id: "food", lbl: "🍖 Еда/Зелья" },
      { id: "gear", lbl: "⚔ Оружие/Броня" },
      { id: "artifacts", lbl: "💍 Артефакты" },
      { id: "black", lbl: "☠ Чёрный рынок" },
      { id: "clothes", lbl: "🧥 Одежда" },
      { id: "house", lbl: "🏠 Жильё" }
    ].map(function(c) {
      return '<button class="chip ' + (st === c.id ? "active" : "") + '" onclick="SL.ui.setShopTab(\'' + c.id + '\')">' + c.lbl + '</button>';
    }).join("");

    var rankFilterHtml = (st === "gear" || st === "artifacts")
      ? '<div class="chip-row" style="margin-top:5px;">' + ["ALL", "E", "D", "C", "B", "A", "S", "SS"].map(function(r) {
          return '<button class="chip ' + (sr === r ? "active" : "") + '" onclick="SL.ui.setShopRank(\'' + r + '\')">' + (r === "ALL" ? "Все ранги" : r) + '</button>';
        }).join("") + '</div>'
      : '';

    var content = "";
    if (st === "food") {
      content = '<div class="sys-title" style="padding:2px 4px;"><span>Еда (спасает от голода)</span></div>' +
        SL.data.food.map(function(f) {
          return '<div class="card row-between"><div><b>' + f.name + '</b><div class="txt-dim" style="font-size:11px;">' + f.desc + ' (Сыт.+' + f.hunger + '%, HP+' + f.hp + ')</div></div>' +
            '<button class="btn btn-gold" style="width:auto;min-width:90px;padding:7px;font-size:11px;" ' + (s.won < f.price ? "disabled" : "") + ' onclick="SL.ui.buyFood(\'' + f.id + '\')">' + f.price.toLocaleString("ru-RU") + ' ₩</button></div>';
        }).join("") + '<div class="sys-title" style="padding:6px 4px 2px 4px;"><span>Зелья и Расходники (10 видов)</span></div>' +
        SL.data.items.consumables.filter(function(c) { return !c.blackOnly || (s.inventory[c.id] || 0) > 0; }).map(function(c) {
          var qty = s.inventory[c.id] || 0;
          return '<div class="card row-between"><div><span class="rank-badge rank-' + (c.rank || "E") + '">' + (c.rank || "E") + '</span> <b>' + c.name + '</b> <span class="txt-accent">(' + qty + ')</span><div class="txt-dim" style="font-size:11px;">' + c.desc + '</div></div>' +
            '<div style="display:flex;flex-direction:column;gap:4px;min-width:92px;"><button class="btn" style="padding:6px;font-size:11px;" ' + (s.won < c.price ? "disabled" : "") + ' onclick="SL.ui.buyConsumable(\'' + c.id + '\')">' + (c.price >= 1000000 ? (c.price / 1000000).toFixed(1) + 'М' : (c.price / 1000) + 'к') + ' ₩</button>' +
            (qty > 0 && !c.escapeGate ? '<button class="btn btn-ghost" style="padding:4px;font-size:10.5px;" onclick="SL.ui.useConsumable(\'' + c.id + '\')">Применить</button>' : '') + '</div></div>';
        }).join("");
    } else if (st === "clothes") {
      content = SL.data.clothes.map(function(cl) {
        var eq = s.clothesId === cl.id;
        return '<div class="card row-between"><div><b>' + cl.name + '</b> <span class="pill">Стиль ' + cl.style + '</span><div class="txt-dim" style="font-size:11px;">' + cl.desc + '</div></div>' +
          '<button class="btn ' + (eq ? "btn-ghost" : "btn-primary") + '" style="width:auto;min-width:96px;padding:7px;font-size:11px;" ' + (eq || s.won < cl.price ? "disabled" : "") + ' onclick="SL.ui.buyClothes(\'' + cl.id + '\')">' + (eq ? "Надето" : (cl.price / 1000) + "к ₩") + '</button></div>';
      }).join("");
    } else if (st === "gear") {
      var weaps = SL.data.items.weapons.slice(1).filter(function(w) { return sr === "ALL" || w.rank === sr; });
      var arms = SL.data.items.armors.slice(1).filter(function(a) { return sr === "ALL" || a.rank === sr; });
      content = '<div class="sys-title" style="padding:2px 4px;"><span>Оружие (' + weaps.length + ')</span></div>' +
        weaps.map(function(w) {
          var eq = s.weaponId === w.id;
          var pLbl = w.price >= 1000000 ? (w.price / 1000000).toFixed(1) + "М ₩" : (w.price / 1000) + "к ₩";
          return '<div class="card row-between"><div><span class="rank-badge rank-' + w.rank + '">' + w.rank + '</span> <b>' + w.name + '</b> <span class="txt-dim" style="font-size:10px;">[' + (w.kind || "Оружие") + ']</span><div class="txt-dim" style="font-size:11px;">Атака +' + w.atk + ' • Крит +' + w.crit + '% • ' + w.desc + '</div></div>' +
            '<button class="btn ' + (eq ? "btn-ghost" : "btn-primary") + '" style="width:auto;min-width:94px;padding:7px;font-size:11px;" ' + (eq || s.won < w.price ? "disabled" : "") + ' onclick="SL.ui.buyEquip(\'weapon\',\'' + w.id + '\')">' + (eq ? "Надето" : pLbl) + '</button></div>';
        }).join("") + '<div class="sys-title" style="padding:6px 4px 2px 4px;"><span>Броня (' + arms.length + ')</span></div>' +
        arms.map(function(a) {
          var eq = s.armorId === a.id;
          var pLbl = a.price >= 1000000 ? (a.price / 1000000).toFixed(1) + "М ₩" : (a.price / 1000) + "к ₩";
          return '<div class="card row-between"><div><span class="rank-badge rank-' + a.rank + '">' + a.rank + '</span> <b>' + a.name + '</b> <span class="txt-dim" style="font-size:10px;">[' + (a.kind || "Броня") + ']</span><div class="txt-dim" style="font-size:11px;">Защита +' + a.def + ' • HP +' + a.hp + (a.mp ? ' • MP +' + a.mp : '') + (a.dodge ? ' • Увор.+' + a.dodge + '%' : '') + '</div></div>' +
            '<button class="btn ' + (eq ? "btn-ghost" : "btn-primary") + '" style="width:auto;min-width:94px;padding:7px;font-size:11px;" ' + (eq || s.won < a.price ? "disabled" : "") + ' onclick="SL.ui.buyEquip(\'armor\',\'' + a.id + '\')">' + (eq ? "Надето" : pLbl) + '</button></div>';
        }).join("");
    } else if (st === "artifacts") {
      var arts = (SL.data.artifacts || []).filter(function(x) { return sr === "ALL" || x.rank === sr; });
      var slotLbls = { ring: "💍 Кольцо", amulet: "📿 Амулет", rune: "🔮 Руна Ядра" };
      content = '<div class="card card-violet" style="font-size:11.5px;"><b>Твои слоты:</b> 💍 ' + (SL.core.state.getArtifact("ring") ? SL.core.state.getArtifact("ring").name : "Пусто") + ' • 📿 ' + (SL.core.state.getArtifact("amulet") ? SL.core.state.getArtifact("amulet").name : "Пусто") + ' • 🔮 ' + (SL.core.state.getArtifact("rune") ? SL.core.state.getArtifact("rune").name : "Пусто") + '</div>' +
        arts.map(function(art) {
          var curId = art.slot === "ring" ? s.ringId : (art.slot === "amulet" ? s.amuletId : s.runeId);
          var eq = curId === art.id;
          var pLbl = art.price >= 1000000 ? (art.price / 1000000).toFixed(1) + "М ₩" : (art.price / 1000) + "к ₩";
          return '<div class="card card-violet row-between"><div><span class="rank-badge rank-' + art.rank + '">' + art.rank + '</span> <b>' + art.name + '</b> <span class="pill pill-violet">' + slotLbls[art.slot] + '</span><div class="txt-dim" style="font-size:11px;margin-top:2px;">' + art.desc + '</div></div>' +
            '<button class="btn ' + (eq ? "btn-ghost" : "btn-violet") + '" style="width:auto;min-width:94px;padding:7px;font-size:11px;" ' + (eq || s.won < art.price ? "disabled" : "") + ' onclick="SL.ui.buyArtifact(\'' + art.id + '\')">' + (eq ? "Надето" : pLbl) + '</button></div>';
        }).join("");
    } else if (st === "black") {
      var hasAccess = SL.core.world.hasBlackMarketAccess();
      var bm = SL.data.blackMarket;
      var bloodRate = Math.floor(s.stonePrice * 0.38);
      if (!hasAccess) {
        content = this.renderBanner("dark_alley.jpg", "red", "ПОДПОЛЬЕ ХОНДЭ • ЗАКРЫТО", "Чёрный Рынок Охотников", "Пропуск: Карма ≤ -10 либо взятка 45 000 ₩") +
          '<div class="sys-panel pad stack card-danger">' +
            '<div style="font-size:13px;">Вышибала в плаще преграждает путь в подвал: <i>«Чистеньким героям тут не место. Либо докажи, что не брезгуешь грязной работой (Карма ≤ -10), либо плати за вход.»</i></div>' +
            '<button class="btn btn-danger" ' + (s.won < 45000 ? "disabled" : "") + ' onclick="SL.core.world.buyBlackMarketPass()">💰 Сунуть взятку (-45 000 ₩, -8 Кармы — вход на 1 день)</button>' +
          '</div>';
      } else {
        var bmSrv = bm.services.map(function(sv) {
          var pLbl = sv.price >= 1000000 ? (sv.price / 1000000).toFixed(1) + "М ₩" : (sv.price / 1000) + "к ₩";
          return '<div class="card card-danger row-between"><div><b>☠ ' + sv.name + '</b><div class="txt-dim" style="font-size:11px;">' + sv.desc + ' (Карма ' + sv.karma + ', риск ' + Math.round(sv.risk * 100) + '%)</div></div>' +
            '<button class="btn btn-danger" style="width:auto;min-width:92px;padding:7px;font-size:11px;" ' + (s.won < sv.price ? "disabled" : "") + ' onclick="SL.core.world.buyBlackService(\'' + sv.id + '\')">' + pLbl + '</button></div>';
        }).join("");

        var bmWeap = bm.weapons.map(function(w) {
          var eq = s.weaponId === w.id;
          var pLbl = w.price >= 1000000 ? (w.price / 1000000).toFixed(1) + "М ₩" : (w.price / 1000) + "к ₩";
          return '<div class="card card-danger row-between"><div><span class="rank-badge rank-' + w.rank + '">' + w.rank + '</span> <b>' + w.name + '</b><div class="txt-dim" style="font-size:11px;">Атака +' + w.atk + ' • Крит +' + w.crit + '% • ' + w.desc + '</div></div>' +
            '<button class="btn ' + (eq ? "btn-ghost" : "btn-danger") + '" style="width:auto;min-width:92px;padding:7px;font-size:11px;" ' + (eq || s.won < w.price ? "disabled" : "") + ' onclick="SL.core.world.buyBlackGear(\'weapon\',\'' + w.id + '\')">' + (eq ? "Надето" : pLbl) + '</button></div>';
        }).join("");

        var bmArm = bm.armors.map(function(a) {
          var eq = s.armorId === a.id;
          var pLbl = a.price >= 1000000 ? (a.price / 1000000).toFixed(1) + "М ₩" : (a.price / 1000) + "к ₩";
          return '<div class="card card-danger row-between"><div><span class="rank-badge rank-' + a.rank + '">' + a.rank + '</span> <b>' + a.name + '</b><div class="txt-dim" style="font-size:11px;">Защита +' + a.def + ' • HP +' + a.hp + ' • ' + a.desc + '</div></div>' +
            '<button class="btn ' + (eq ? "btn-ghost" : "btn-danger") + '" style="width:auto;min-width:92px;padding:7px;font-size:11px;" ' + (eq || s.won < a.price ? "disabled" : "") + ' onclick="SL.core.world.buyBlackGear(\'armor\',\'' + a.id + '\')">' + (eq ? "Надето" : pLbl) + '</button></div>';
        }).join("");

        var slotLblsB = { ring: "💍 Кольцо", amulet: "📿 Амулет", rune: "🔮 Руна" };
        var bmArt = bm.artifacts.map(function(art) {
          var curId = art.slot === "ring" ? s.ringId : (art.slot === "amulet" ? s.amuletId : s.runeId);
          var eq = curId === art.id;
          var pLbl = art.price >= 1000000 ? (art.price / 1000000).toFixed(1) + "М ₩" : (art.price / 1000) + "к ₩";
          return '<div class="card card-violet row-between" style="border-color:var(--danger);"><div><span class="rank-badge rank-' + art.rank + '">' + art.rank + '</span> <b>' + art.name + '</b> <span class="pill pill-danger">' + slotLblsB[art.slot] + '</span><div class="txt-dim" style="font-size:11px;">' + art.desc + '</div></div>' +
            '<button class="btn ' + (eq ? "btn-ghost" : "btn-danger") + '" style="width:auto;min-width:92px;padding:7px;font-size:11px;" ' + (eq || s.won < art.price ? "disabled" : "") + ' onclick="SL.core.world.buyBlackGear(\'artifact\',\'' + art.id + '\')">' + (eq ? "Надето" : pLbl) + '</button></div>';
        }).join("");

        content = this.renderBanner("dark_alley.jpg", "red", "ЧЁРНЫЙ РЫНОК • РИСК ОБЛАВЫ", "Запретная Лавка Хондэ", "Проклятые реликвии мощнее обычных, но требуют цену • Скупщик: 38% за камни (вместо 20% в Ассоциации)") +
          '<div class="card card-danger stack"><div class="row-between"><b>🩸 Сбыт камней в обход налога (38% на руки)</b><span class="txt-gold">' + bloodRate.toLocaleString("ru-RU") + ' ₩/шт</span></div>' +
          '<button class="btn btn-danger" ' + (s.stones <= 0 ? "disabled" : "") + ' onclick="SL.core.world.sellBloodStones()">Продать ' + s.stones + ' камн. (+' + (s.stones * bloodRate).toLocaleString("ru-RU") + ' ₩, -4 Кармы)</button></div>' +
          '<div class="sys-title" style="padding:4px;"><span class="txt-danger">Контрабанда и Запрещённые услуги</span></div>' + bmSrv +
          '<div class="sys-title" style="padding:4px;"><span class="txt-danger">Проклятые Артефакты (9)</span></div>' + bmArt +
          '<div class="sys-title" style="padding:4px;"><span class="txt-danger">Проклятое Оружие (6)</span></div>' + bmWeap +
          '<div class="sys-title" style="padding:4px;"><span class="txt-danger">Проклятая Броня (5)</span></div>' + bmArm;
      }
    } else if (st === "house") {
      content = SL.data.housing.map(function(h) {
        var cur = s.housingId === h.id;
        return '<div class="card stack"><div class="row-between"><b>' + h.name + '</b><span class="pill pill-danger">-' + (h.dailyRent / 1000) + 'к ₩/день</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + h.desc + ' (Отдых: -' + h.restFat + '% уст.)</div>' +
          '<button class="btn ' + (cur ? "btn-ghost" : "btn-gold") + '" style="padding:7px;" ' + (cur || s.won < h.buyCost ? "disabled" : "") + ' onclick="SL.ui.buyHousing(\'' + h.id + '\')">' + (cur ? "ТЕКУЩЕЕ ЖИЛЬЁ" : "Переехать (" + h.buyCost.toLocaleString("ru-RU") + " ₩)") + '</button></div>';
      }).join("");
    }
    return '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ БИРЖА КАМНЕЙ (ДОЛЯ ОХОТНИКА: 20%) ]</span><span class="txt-gold">' + s.stonePrice.toLocaleString("ru-RU") + ' ₩/шт</span></div>' +
      '<div class="txt-dim" style="font-size:11px;">80% забирает Ассоциация и налоги государства. Тебе на руки: <b>' + Math.floor(s.stonePrice * 0.20).toLocaleString("ru-RU") + ' ₩/шт</b></div>' +
      '<button class="btn btn-gold" ' + (s.stones <= 0 ? "disabled" : "") + ' onclick="SL.ui.sellAllStones()">💰 Сдать ' + s.stones + ' камн. (+' + Math.floor(s.stones * s.stonePrice * 0.20).toLocaleString("ru-RU") + ' ₩ на руки)</button>' +
      '<div class="chip-row" style="margin-top:4px;">' + chips + '</div>' + rankFilterHtml + '</div><div class="stack">' + content + '</div>';
  },

  sellAllStones: function() {
    var s = SL.core.state.run; if (s.stones <= 0) return;
    var gross = s.stones * s.stonePrice;
    var net = Math.floor(gross * 0.20);
    var taxCut = gross - net;
    var cnt = s.stones;
    s.won += net; s.stones = 0;
    SL.core.state.addLog("good", "Сдано " + cnt + " камн. в Ассоциацию: на руки +" + net.toLocaleString("ru-RU") + " ₩ (20%), удержано налогом -" + taxCut.toLocaleString("ru-RU") + " ₩ (80%).");
    SL.ui.spawnFloatText("+" + Math.floor(net / 1000) + "к ₩", "#10b981");
    SL.core.state.saveRun(); this.render();
  },
  buyFood: function(id) {
    var s = SL.core.state.run, f = SL.data.food.find(function(x) { return x.id === id; });
    if (!f || s.won < f.price) return;
    s.won -= f.price; s.hunger = Math.min(100, s.hunger + f.hunger); s.hp = Math.min(s.maxHp, s.hp + f.hp);
    if (f.mp) s.mp = Math.min(s.maxMp, s.mp + f.mp); s.fatigue = Math.max(0, s.fatigue + f.fat);
    SL.ui.toast("Поел: " + f.name + " (Сытость " + s.hunger + "%)", "gold"); SL.core.state.saveRun(); this.render();
  },
  buyClothes: function(id) {
    var s = SL.core.state.run, c = SL.data.clothes.find(function(x) { return x.id === id; });
    if (!c || s.won < c.price) return;
    s.won -= c.price; s.clothesId = id; SL.ui.toast("Надето: " + c.name, "gold"); SL.core.state.saveRun(); this.render();
  },
  buyHousing: function(id) {
    var s = SL.core.state.run, h = SL.data.housing.find(function(x) { return x.id === id; });
    if (!h || s.won < h.buyCost) return;
    s.won -= h.buyCost; s.housingId = id; SL.ui.toast("Новое жильё: " + h.name, "gold"); SL.core.state.saveRun(); this.render();
  },
  buyConsumable: function(id) {
    var s = SL.core.state.run, item = SL.data.items.consumables.find(function(c) { return c.id === id; });
    if (!item || s.won < item.price) return;
    s.won -= item.price; s.inventory[id] = (s.inventory[id] || 0) + 1; SL.core.state.saveRun(); this.render();
  },
  useConsumable: function(id) {
    var s = SL.core.state.run; if ((s.inventory[id] || 0) <= 0) return;
    var item = SL.data.items.consumables.find(function(c) { return c.id === id; });
    if (!item) return;
    if (item.escapeGate) {
      if (!s.currentGate) { SL.ui.toast("Используется только внутри Врат!", "warn"); return; }
      s.inventory[id] -= 1;
      s.stones += s.currentGate.lootStones; s.gold += s.currentGate.lootGold;
      SL.core.state.addLog("sys", "КАМЕНЬ ВОЗВРАТА: Мгновенный выход из Врат с добычей (+" + s.currentGate.lootGold + " 🪙, +" + s.currentGate.lootStones + " камн.)!");
      s.currentGate = null; s.combat = null; SL.core.state.screen = "main";
      SL.ui.toast("Успешный телепорт в Сеул!", "gold");
      SL.core.state.saveRun(); this.render(); return;
    }
    s.inventory[id] -= 1;
    if (item.healHp) s.hp = Math.min(s.maxHp, s.hp + item.healHp);
    if (item.healHpPct) s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * item.healHpPct));
    if (item.healMp) s.mp = Math.min(s.maxMp, s.mp + item.healMp);
    if (item.healMpPct) s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * item.healMpPct));
    if (item.fatDelta) s.fatigue = Math.max(0, s.fatigue + item.fatDelta);
    if (item.hunger) s.hunger = Math.min(100, s.hunger + item.hunger);
    if (item.cureAllInjuries) s.injuries = [];
    else if (item.cureInjury && s.injuries.length > 0) s.injuries.shift();
    SL.ui.toast("Применено: " + item.name, "gold"); SL.core.state.saveRun(); this.render();
  },
  buyEquip: function(slot, id) {
    var s = SL.core.state.run, list = slot === "weapon" ? SL.data.items.weapons : SL.data.items.armors;
    var item = list.find(function(x) { return x.id === id; });
    if (!item || s.won < item.price) return;
    s.won -= item.price; if (slot === "weapon") s.weaponId = id; else s.armorId = id;
    SL.core.state.recalcDerived(false); SL.ui.toast("Экипировано: " + item.name, "gold"); SL.core.state.saveRun(); this.render();
  },
  buyArtifact: function(id) {
    var s = SL.core.state.run, art = (SL.data.artifacts || []).find(function(x) { return x.id === id; });
    if (!art || s.won < art.price) return;
    s.won -= art.price;
    if (art.slot === "ring") s.ringId = art.id;
    else if (art.slot === "amulet") s.amuletId = art.id;
    else s.runeId = art.id;
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "Экипирован артефакт [" + art.rank + "]: " + art.name + "!");
    SL.ui.toast("Артефакт надет: " + art.name, "gold");
    SL.core.state.saveRun(); this.render();
  },

  tabWorld: function() {
    var s = SL.core.state.run, wt = this.worldTab, myP = SL.core.state.getPowerRating(), kEff = SL.core.state.getKarmaEffects();
    var subChips = [
      { id: "my_party", lbl: "👥 Отряд (" + (1 + SL.core.world.getPartyMembers().length) + "/8)" },
      { id: "npcs", lbl: "🤝 Биржа NPC" },
      { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
      { id: "world_hunters", lbl: "🏆 Топ Мира" },
      { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
      { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
      { id: "canon", lbl: "📜 Хроника" }
    ].map(function(t) { return '<button class="chip ' + (wt === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>'; }).join("");

    var body = "";
    if (wt === "my_party") {
      var pMembers = SL.core.world.getPartyMembers();
      var pBon = SL.core.world.getPartyBonuses();
      var shareP = SL.core.world.getPartyLootSharePct();
      var summaryCard = '<div class="sys-panel pad stack" style="border-color:var(--accent);">' +
        '<div class="sys-title"><span>[ СОСТАВ ОТРЯДА: ' + (1 + pMembers.length) + ' / 8 ]</span><span class="pill pill-gold">Доля отряда: ' + shareP + '%</span></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Ежедневная зарплата отряда:</span><b class="txt-danger">-' + SL.core.world.getPartyDailyWages().toLocaleString("ru-RU") + ' ₩/день</b></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Бонусы команды: Атака <b>+' + pBon.atkPct + '%</b> • Защита <b>+' + pBon.defPct + '%</b> • HP <b>+' + pBon.hpPct + '%</b> • Крит <b>+' + pBon.crit + '%</b> • Золото <b>+' + pBon.goldPct + '%</b></div>' +
        '<div class="row-between" style="font-size:11px;"><span>Мощь напарников: <b class="txt-accent">' + pBon.partyPower.toLocaleString("ru-RU") + '</b></span>' +
        (pBon.traitorRisk > 0 ? '<span class="txt-danger">⚠ Риск срыва/кражи лута: ' + Math.round(pBon.traitorRisk * 100) + '%</span>' : '<span class="txt-success">✓ Команда стабильна</span>') + '</div>' +
        '<button class="btn btn-primary" style="padding:7px;font-size:11.5px;" onclick="SL.ui.setWorldTab(\'npcs\')">+ Найти и нанять охотников на Бирже NPC</button>' +
      '</div>';

      var leaderCard = '<div class="card" style="border-color:var(--gold);background:rgba(251,191,36,0.10);">' +
        '<div class="row-between"><b>👑 ' + s.name + ' (Командир)</b><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">Ур.' + s.level + ' • HP ' + s.hp + '/' + s.maxHp + ' • Сила с отрядом ' + myP.toLocaleString("ru-RU") + '</div></div>';

      var compCards = !pMembers.length
        ? '<div class="card txt-dim" style="font-size:12px;">В твоём отряде пока только ты. Зайди во вкладку <b>🤝 Биржа NPC</b> и завербуй до 7 напарников!</div>'
        : pMembers.map(function(m) {
          var rel = m.relation || 0;
          var disc = rel >= 50 ? 0.65 : (rel >= 25 ? 0.82 : 1.0);
          var effShare = Math.max(4, Math.round((m.lootShare || 12) * disc));
          var gCost = Math.max(25000, Math.floor((m.hireFee || 30000) * 0.25));
          return '<div class="card stack">' +
            '<div class="row-between"><div style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + m.id + '\')"><span class="rank-badge rank-' + (m.officialRank || m.rank) + '">' + (m.officialRank || m.rank) + '</span> <b>' + m.name + '</b> <span class="pill">' + m.role + '</span></div>' +
            '<span class="pill pill-gold">Доля ' + effShare + '%</span></div>' +
            '<div class="txt-dim" style="font-size:11px;">Характер: <b>' + m.trait + '</b> • Отн.: <b>' + rel + '</b> • ЗП: <b class="txt-danger">-' + (SL.core.world.getCompanionWage(m) / 1000) + 'к ₩/д</b></div>' +
            '<div class="txt-accent" style="font-size:11px;">✦ ' + m.companionPerk + '</div>' +
            '<div class="grid-2">' +
              '<button class="btn btn-gold" style="padding:5px;font-size:11px;" onclick="SL.core.world.giftCompanion(\'' + m.id + '\')">🎁 Премия (-' + Math.round(gCost / 1000) + 'к ₩)</button>' +
              '<button class="btn btn-danger" style="padding:5px;font-size:11px;" onclick="SL.core.world.dismissCompanion(\'' + m.id + '\')">✕ Исключить</button>' +
            '</div></div>';
        }).join("");

      body = summaryCard + leaderCard + compCards;
    } else if (wt === "world_guilds") {
      var wgList = SL.data.worldGuilds.slice();
      if (s.guild && (s.guild.prestige + myP) >= 10000) wgList.push({ name: "★ " + s.guild.name + " (Твоя)", country: "Южная Корея", flag: "🇰🇷", rank: s.rank, sRanks: s.rank === "S" ? 1 : 0, national: 0, leader: s.name, power: s.guild.prestige + myP, desc: "Твоя гильдия." });
      wgList.sort(function(a, b) { return b.power - a.power; });
      body = wgList.map(function(g, idx) {
        return '<div class="card stack"><div class="row-between"><b>#' + (idx + 1) + ' ' + g.flag + ' ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
          '<div class="row-between" style="font-size:11.5px;"><span>Страна: <b>' + g.country + '</b></span><span class="pill pill-violet">S-рангов: ' + g.sRanks + (g.national ? ' (Нац.: ' + g.national + ')' : '') + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Глава: ' + g.leader + ' • Мощь: <b class="txt-gold">' + g.power.toLocaleString("ru-RU") + '</b><br>' + g.desc + '</div></div>';
      }).join("");
    } else if (wt === "kr_guilds") {
      var reqGuildRep = Math.ceil(150 * kEff.repReqMult);
      var guildBox = !s.guild
        ? '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ОСНОВАТЬ ГИЛЬДИЮ ]</span><span class="pill">Мощь 650 • Реп.' + reqGuildRep + ' • 2.5М ₩</span></div>' +
          '<input id="new-guild-name" class="sys-input" placeholder="Название гильдии..." />' +
          '<button class="btn btn-gold" ' + (myP >= 650 && s.reputation >= reqGuildRep && s.won >= 2500000 ? "" : "disabled") + ' onclick="SL.core.world.foundGuild(document.getElementById(\'new-guild-name\').value)">🏛 Основать гильдию (2 500 000 ₩)</button></div>'
        : '<div class="sys-panel pad stack" style="border-color:var(--gold);"><div class="sys-title"><span>[ ГИЛЬДИЯ: ' + s.guild.name + ' ]</span><span class="txt-gold">Ур.' + s.guild.level + '</span></div>' +
          '<div class="row-between" style="font-size:12px;"><span>Рейдеров: <b>' + s.guild.members + '</b></span><span>Престиж: <b class="txt-accent">' + s.guild.prestige + '</b></span></div>' +
          '<button class="btn btn-gold" ' + (s.won < s.guild.level * 1800000 ? "disabled" : "") + ' onclick="SL.core.world.upgradeGuild()">⬆ Улучшить (' + (s.guild.level * 1800000).toLocaleString("ru-RU") + ' ₩)</button></div>';
      var kgList = SL.data.koreanGuilds.slice();
      if (s.guild) kgList.push({ name: "★ " + s.guild.name + " (Твоя)", city: "Сеул", rank: s.rank, sRanks: s.rank === "S" ? 1 : 0, leader: s.name, power: s.guild.prestige + myP, desc: "Твоя гильдия." });
      kgList.sort(function(a, b) { return b.power - a.power; });
      body = guildBox + kgList.map(function(g, idx) {
        return '<div class="card stack"><div class="row-between"><b>#' + (idx + 1) + ' ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
          '<div class="row-between" style="font-size:11.5px;"><span>Город: <b>' + g.city + '</b></span><span class="pill ' + (g.sRanks > 0 ? "pill-violet" : "") + '">S-рангов: ' + g.sRanks + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Глава: ' + g.leader + ' • Мощь: <b class="txt-accent">' + g.power.toLocaleString("ru-RU") + '</b><br>' + g.desc + '</div></div>';
      }).join("");
    } else if (wt === "world_hunters") {
      var listW = SL.data.hunters.filter(function(h) { return h.region === "world"; }).map(function(h) { return SL.core.world.getHunterSnapshot(h); });
      var jwSnap = SL.core.world.getHunterById("kr_jinwoo");
      if (jwSnap && !jwSnap.isDead && s.day >= 70) listW.push(jwSnap);
      listW.push({ isPlayer: true, name: "★ " + s.name + " (ТЫ)", flag: "🇰🇷", country: "Южная Корея", rank: s.rank, role: "Второй Игрок", guild: s.guild ? s.guild.name : "Одиночка", power: myP });
      listW.sort(function(a, b) { return (b.isDead ? -1 : b.power) - (a.isDead ? -1 : a.power); });
      body = listW.slice(0, 10).map(function(h, idx) { return this.renderHunterRow(h, idx + 1); }.bind(this)).join("");
    } else if (wt === "kr_hunters") {
      var rf = this.krRankFilter;
      var rChips = ["S", "A", "B", "C", "D", "E"].map(function(r) { return '<button class="chip ' + (rf === r ? "active" : "") + '" onclick="SL.ui.setKrRank(\'' + r + '\')">Ранг ' + r + '</button>'; }).join("");
      var listK = SL.data.hunters.filter(function(h) { return h.region === "kr"; }).map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) { return h.officialRank === rf; });
      if (s.rank === rf) listK.push({ isPlayer: true, name: "★ " + s.name + " (ТЫ)", flag: "🇰🇷", country: "Южная Корея", rank: s.rank, role: "Второй Игрок", guild: s.guild ? s.guild.name : "Одиночка", power: myP });
      listK.sort(function(a, b) { return (b.isDead ? -1 : b.power) - (a.isDead ? -1 : a.power); });
      body = '<div class="sys-panel pad stack"><div class="sys-title"><span>[ РЕЙТИНГ КОРЕИ: РАНГ ' + rf + ' (ТОП-10) ]</span></div><div class="chip-row">' + rChips + '</div></div>' +
        listK.slice(0, 10).map(function(h, idx) { return this.renderHunterRow(h, idx + 1); }.bind(this)).join("");
    } else if (wt === "npcs") {
      var nrf = this.npcRankFilter, nrole = this.npcRoleFilter;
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
        var rk = h.officialRank || h.rank;
        if (nrf === "SS") { if (rk !== "SS" && rk !== "S+") return false; }
        else if (rk !== nrf) return false;
        if (nrole !== "all" && h.roleKey !== nrole) return false;
        return true;
      });
      poolN.sort(function(a, b) { return (b.isDead ? -1 : b.power) - (a.isDead ? -1 : a.power); });

      body = '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ БИРЖА НАЁМНИКОВ — ' + SL.data.hunters.length + ' ОХОТНИКОВ ]</span><span class="pill">Найдено: ' + poolN.length + '</span></div>' +
        '<div class="chip-row">' + nrChips + '</div>' +
        '<div class="chip-row">' + roleOpts + '</div>' +
        '<div class="txt-dim" style="font-size:11px;">Нажми на любого охотника для Досье (цена найма, доля лута, характер). Нажми на охотника, чтобы нанять в отряд (до 8 бойцов), выдать премию или вызвать на дуэль.</div>' +
      '</div>' + poolN.map(function(h, idx) {
        var deadCls = h.isDead ? "card-locked" : (h.isJinWoo ? "card-violet" : "");
        var feeLbl = h.hireFee ? (h.hireFee >= 1000000 ? (h.hireFee / 1000000).toFixed(1) + "М ₩" : (h.hireFee / 1000) + "к ₩") : "—";
        return '<div class="card ' + deadCls + '" style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">' +
          '<div class="row-between"><div><b>' + h.flag + ' ' + h.name + '</b> ' + (h.isDead ? '<span class="pill pill-danger">☠ ПОГИБ</span>' : ((s.party && s.party.indexOf(h.id) !== -1 ? '<span class="pill pill-gold">★ В ОТРЯДЕ</span> ' : '') + '<span class="pill">' + h.role + '</span>')) + '</div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span></div>' +
          '<div class="row-between txt-dim" style="font-size:11px;margin-top:3px;"><span>Характер: <b>' + h.trait + '</b> • Сила: ' + h.power + '</span><span class="txt-gold">Найм: ' + feeLbl + ' • ЗП ' + Math.round(SL.core.world.getCompanionWage(h) / 1000) + 'к/д • ' + (h.lootShare || 12) + '%</span></div></div>';
      }).join("");
    } else {
      var jw = SL.core.world.getCurrentJinWoo();
      var newsHtml = s.news.slice(0, 12).map(function(n) { return '<div class="card" style="font-size:11.5px;"><span class="pill">ДЕНЬ ' + n.day + '</span><div style="margin-top:4px;">' + n.headline + '</div></div>'; }).join("");
      body = '<div class="sys-panel pad stack card-violet"><div class="sys-title"><span>[ СОН ДЖИН-ВУ ]</span><button class="btn btn-violet" style="width:auto;padding:4px 9px;font-size:10.5px;" onclick="SL.ui.showHunterDossier(\'kr_jinwoo\')">Досье ▸</button></div>' +
        '<div style="font-size:12.5px;"><b>Статус:</b> ' + jw.jinwooStatus + '</div><div class="row-between txt-dim" style="font-size:12px;"><span>Сила Джин-Ву: <b class="txt-danger">' + jw.jinwooPower + '</b></span><span>Твоя сила: <b class="txt-accent">' + myP + '</b></span></div></div>' +
        '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ХРОНИКА МИРА ]</span></div>' + newsHtml + '</div>';
    }
    return this.renderBanner("guild_district.jpg", "city", "МИРОВАЯ АССОЦИАЦИЯ ОХОТНИКОВ", "Гильдии, Рейтинги и Досье", SL.data.hunters.length + " охотников • Отряд: " + (1 + SL.core.world.getPartyMembers().length) + "/8") +
      '<div class="chip-row">' + subChips + '</div><div class="stack">' + body + '</div>';
  },

  renderHunterRow: function(h, place) {
    if (h.isPlayer) {
      return '<div class="card" style="border-color:var(--gold);background:rgba(251,191,36,0.12);"><div class="row-between"><b>#' + place + ' ' + h.name + '</b><span class="rank-badge rank-' + h.rank + '">' + h.rank + '</span></div>' +
        '<div class="row-between txt-dim" style="font-size:11.5px;"><span>' + h.role + ' • ' + h.guild + '</span><b class="txt-gold">Сила: ' + h.power.toLocaleString("ru-RU") + '</b></div></div>';
    }
    var deadCls = h.isDead ? "card-locked" : (h.isJinWoo ? "card-violet" : "");
    return '<div class="card ' + deadCls + '" style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">' +
      '<div class="row-between"><div><b>#' + place + ' ' + h.flag + ' ' + h.name + '</b> ' + (h.isDead ? '<span class="pill pill-danger">☠ ПОГИБ</span>' : '') + '</div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span></div>' +
      '<div class="row-between txt-dim" style="font-size:11.5px;margin-top:3px;"><span>' + h.role + ' • ' + h.guild + '</span><span>Сила: <b class="' + (h.isDead ? "txt-dim" : "txt-accent") + '">' + (h.isDead ? "—" : h.power.toLocaleString("ru-RU")) + '</b> • Досье ▸</span></div></div>';
  },

  showHunterDossier: function(hunterId) {
    var h = SL.core.world.getHunterById(hunterId); if (!h) return;
    var myP = SL.core.state.getPowerRating(), sRun = SL.core.state.run;
    var dangerHint = h.power > myP * 1.45 ? '<span class="txt-danger">☠ Сильнее тебя</span>' : (h.power < myP * 0.8 ? '<span class="txt-success">Ты сильнее</span>' : '<span class="txt-warn">Равный бой</span>');
    var inParty = sRun && Array.isArray(sRun.party) && sRun.party.indexOf(h.id) !== -1;
    var rel = h.relation || 0;
    var fee = (rel >= 40) ? Math.floor((h.hireFee || 25000) * 0.75) : (h.hireFee || 25000);
    var giftCost = Math.max(25000, Math.floor((h.hireFee || 30000) * 0.25));

    this.openModal('<div class="stack"><div class="sys-title"><span>[ ДОСЬЕ ОХОТНИКА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
      '<div class="row-between"><div style="font-size:16px;font-weight:900;">' + h.flag + ' ' + h.name + '</div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span></div>' +
      '<div class="card stack" style="font-size:12px;">' +
        '<div class="row-between"><span class="txt-dim">Статус:</span><b class="' + (h.isDead ? "txt-danger" : "txt-success") + '">' + (h.isDead ? "☠ ПОГИБ" : "● Жив") + '</b></div>' +
        '<div class="row-between"><span class="txt-dim">Страна / Гильдия:</span><b>' + h.country + ' • ' + h.guild + '</b></div>' +
        '<div class="row-between"><span class="txt-dim">Класс / Характер:</span><b>' + h.role + ' • ' + h.trait + '</b></div>' +
        '<div class="row-between"><span class="txt-dim">Сила:</span><b>' + h.power.toLocaleString("ru-RU") + ' (' + dangerHint + ')</b></div>' +
        '<div class="row-between"><span class="txt-dim">Найм / ЗП/день / Доля:</span><b class="txt-gold">' + (h.hireFee ? (h.hireFee >= 1000000 ? (h.hireFee / 1000000).toFixed(1) + 'М' : (h.hireFee / 1000) + 'к') + ' ₩' : '—') + ' • ' + (SL.core.world.getCompanionWage(h) / 1000) + 'к/д • ' + (h.lootShare || 12) + '%</b></div>' +
      '</div>' +
      '<div class="card" style="font-size:12px;"><b class="txt-accent">Техника:</b> ' + h.signature + '<div class="sys-divider"></div>' + h.bio + '</div>' +
      '<div class="card card-violet" style="font-size:11.5px;"><b>Перк в отряде:</b> ' + h.companionPerk + ' <span class="txt-dim">• Отношения: <b>' + rel + '</b></span></div>' +
      (h.isDead ? '<div class="card card-danger" style="text-align:center;font-size:12px;">☠ Погиб навсегда.</div>' :
        '<div class="stack">' +
          (inParty
            ? '<button class="btn btn-danger" onclick="SL.core.world.dismissCompanion(\'' + h.id + '\')">✕ Исключить из отряда (' + h.name + ')</button>'
            : '<button class="btn btn-gold" onclick="SL.core.world.hireCompanion(\'' + h.id + '\')">🤝 Взять в отряд (' + fee.toLocaleString("ru-RU") + ' ₩)</button>') +
          '<button class="btn" onclick="SL.core.world.giftCompanion(\'' + h.id + '\')">🎁 Дать премию/подарок (-' + giftCost.toLocaleString("ru-RU") + ' ₩, +18 Отн.)</button>' +
          '<button class="btn btn-primary" onclick="SL.core.combat.startHunterBattle(\'' + h.id + '\', false)">⚔ Бросить вызов (Дуэль)</button>' +
          '<button class="btn btn-danger" onclick="SL.ui.confirmKillHunter(\'' + h.id + '\')">☠ Попытаться убить' + (h.isJinWoo ? ' (Ядро Тени!)' : '') + '</button>' +
        '</div>') + '</div>');
  },

  confirmKillHunter: function(hunterId) {
    var h = SL.core.world.getHunterById(hunterId); if (!h) return;
    this.openModal('<div class="stack"><div class="sys-title"><span class="txt-danger">[ ЗАСАДА НАСМЕРТЬ? ]</span></div>' +
      '<div class="txt-dim" style="font-size:12.5px;">Атаковать <b>' + h.name + '</b> насмерть (HP ' + h.hp + ', Атака ' + h.atk + ')? При победе охотник умрёт навсегда (-28 Кармы, -25 Реп.).</div>' +
      '<button class="btn btn-danger" onclick="SL.core.combat.startHunterBattle(\'' + h.id + '\', true)">☠ НАПАСТЬ</button>' +
      '<button class="btn btn-ghost" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')">Отступить</button></div>');
  },

  viewGate: function() {
    var s = SL.core.state.run, g = s.currentGate, cfg = SL.core.raid.getGateConfig(g.rank);
    var isBossNext = g.room >= g.roomsTotal;
    var mRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms : cfg.minibossRooms;
    var isMiniNext = !isBossNext && mRooms.indexOf(g.room) !== -1;
    var squad = Array.isArray(g.raidSquad) ? g.raidSquad : [];
    var aliveSquad = squad.filter(function(m) { return m.alive !== false; });
    var squadHtml = squad.length
      ? '<div class="card stack" style="font-size:11px;"><div class="row-between"><b>👥 Состав рейда (' + (1 + aliveSquad.length) + '/' + (1 + squad.length) + ')</b><span class="txt-gold">Доля отряда: ' + SL.core.world.getPartyLootSharePct() + '%</span></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + squad.map(function(m) {
          return '<span class="pill ' + (m.alive === false ? "pill-danger" : (m.isRandom ? "pill-gold" : "")) + '">' + (m.alive === false ? "☠ " : "") + m.name + ' [' + m.rank + ']</span>';
        }).join("") + '</div></div>'
      : '';

    var nextBtnLbl = isBossNext ? "☠ ЗАЛ ФИНАЛЬНОГО БОССА" : (isMiniNext ? "🔥 ЗАЛ ПРЕДБОССА (" + g.room + "/" + g.roomsTotal + ")" : "▶ ИДТИ ДАЛЬШЕ (" + g.room + "/" + g.roomsTotal + ")");
    var nextBtnCls = (isBossNext || isMiniNext) ? "btn-danger pulse-alert" : "btn-primary";

    return '<div class="main-content" style="padding-bottom:24px;">' +
      this.renderBanner(g.isRed ? "gate_boss.jpg" : "gate_blue.jpg", g.isRed ? "red" : "blue", (g.isRed ? "КРАСНЫЕ ВРАТА • " : "ВРАТА • ") + g.rank + "-РАНГ", "Район " + g.district, "Ход " + g.room + " из " + g.roomsTotal + " • Бойцов: " + (1 + aliveSquad.length) + "/8") +
      '<div class="sys-panel pad stack">' +
        '<div class="row-between" style="font-size:12px;"><span>HP: <b class="txt-danger">' + s.hp + '/' + s.maxHp + '</b></span><span>MP: <b class="txt-accent">' + s.mp + '/' + s.maxMp + '</b></span><span>Добыча: <b class="txt-gold">🪙' + g.lootGold + ' ◆' + g.lootStones + '</b></span></div>' +
        squadHtml +
        '<div class="sys-divider"></div><div style="font-size:13px;">' + g.roomText + '</div>' +
        '<button class="btn ' + nextBtnCls + '" onclick="SL.core.world.exploreGateRoom()">' + nextBtnLbl + '</button>' +
        ((s.inventory.p_hp_small || 0) > 0 ? '<button class="btn" onclick="SL.ui.useConsumable(\'p_hp_small\')">🧪 Зелье крови (' + s.inventory.p_hp_small + ')</button>' : '') +
        ((s.inventory.p_teleport || 0) > 0 ? '<button class="btn btn-violet" onclick="SL.ui.useConsumable(\'p_teleport\')">🌀 Камень Возврата (' + s.inventory.p_teleport + ')</button>' : '') +
        '<button class="btn btn-ghost" ' + (g.isRed ? "disabled" : "") + ' onclick="SL.core.world.leaveGateEarly()">' + (g.isRed ? "🔒 ВЫХОД ЗАПЕЧАТАН" : "↩ Отступить с добычей") + '</button>' +
      '</div></div>';
  },

  viewCombat: function() {
    var s = SL.core.state.run, c = s.combat, e = c.enemy;
    var eP = Math.max(0, Math.round((e.hp / e.maxHp) * 100)), pP = Math.max(0, Math.round((s.hp / s.maxHp) * 100)), mP = Math.max(0, Math.round((s.mp / s.maxMp) * 100));
    var potCnt = (s.inventory.p_hp_small || 0) + (s.inventory.p_hp_big || 0) + (s.inventory.p_full_kit || 0) + (s.inventory.p_hp_royal || 0) + (s.inventory.p_elixir_s || 0);
    // В бою доступны ТОЛЬКО активные навыки из ячеек Профиля!
    var activeSkills = s.equippedSkills.map(function(id) { return SL.core.state.findSkill(id); }).filter(function(sk) { return sk && sk.type === "active"; });
    var skBtns = activeSkills.map(function(sk) {
      var cd = c.cooldowns[sk.id] || 0;
      return '<button class="btn btn-violet" style="font-size:11.5px;padding:8px;" ' + (cd > 0 || s.mp < sk.mpCost ? "disabled" : "") + ' onclick="SL.core.combat.playerAction(\'skill\',\'' + sk.id + '\')">⚡ ' + sk.name + (cd > 0 ? ' [КД ' + cd + ']' : ' (' + sk.mpCost + ' MP)') + '</button>';
    }).join("");
    var logs = c.log.map(function(l) { return '<div class="log-entry ' + l.type + '">' + l.text + '</div>'; }).join("");
    var modeBadge = c.mode === "hunter_duel" ? "ДУЭЛЬ ОХОТНИКОВ" : (c.mode === "hunter_kill" ? "☠ СМЕРТЕЛЬНАЯ СХВАТКА" : "БОЙ • ХОД " + c.turn);

    return '<div class="main-content" style="padding-bottom:24px;">' +
      this.renderBanner(c.isBoss ? "gate_boss.jpg" : "gate_blue.jpg", c.isBoss ? "red" : "blue", modeBadge, e.name, "Атака: " + e.atk + " • Броня: " + e.def) +
      '<div class="sys-panel pad stack">' +
        (e.isHorde ? '<div class="card card-danger row-between" style="padding:6px 9px;font-size:12px;"><span>👹 <b>ЧИСЛЕННОСТЬ ОРДЫ:</b></span><b class="txt-gold txt-mono" style="font-size:14px;">' + e.count + ' / ' + e.maxCount + ' врагов</b></div>' : '') +
        '<div><div class="row-between" style="font-size:12px;margin-bottom:3px;"><b class="txt-danger">' + e.name + (e.bleedTurns ? " 🩸" : "") + '</b><span class="txt-mono">' + Math.max(0, e.hp) + '/' + e.maxHp + '</span></div>' +
        '<div class="bar-wrap" style="height:10px;"><div class="bar-fill bar-enemy" style="width:' + eP + '%"></div></div></div>' +
        (e.charging ? '<div class="card card-danger pulse-alert" style="font-size:12px;">⚠ <b>МОЩНАЯ АТАКА!</b><br>' + e.telegraph + '</div>' : '') +
        '<div class="grid-2">' +
          '<div><div class="row-between" style="font-size:11px;"><span>HP</span><span>' + s.hp + '/' + s.maxHp + '</span></div><div class="bar-wrap"><div class="bar-fill bar-hp" style="width:' + pP + '%"></div></div></div>' +
          '<div><div class="row-between" style="font-size:11px;"><span>MP</span><span>' + s.mp + '/' + s.maxMp + '</span></div><div class="bar-wrap"><div class="bar-fill bar-mp" style="width:' + mP + '%"></div></div></div>' +
        '</div>' +
        '<div class="log-box">' + logs + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" onclick="SL.core.combat.playerAction(\'attack\')">⚔ Быстрый удар</button>' +
          '<button class="btn btn-danger" onclick="SL.core.combat.playerAction(\'heavy\')">💥 Силовой (риск)</button>' +
          '<button class="btn" onclick="SL.core.combat.playerAction(\'guard\')">🛡 Защита (+7 MP)</button>' +
          '<button class="btn btn-gold" ' + (potCnt <= 0 ? "disabled" : "") + ' onclick="SL.core.combat.playerAction(\'potion\')">🧪 Зелье (' + potCnt + ')</button>' +
        '</div>' +
        (skBtns ? '<div class="grid-2">' + skBtns + '</div>' : '<div class="txt-dim" style="font-size:11px;text-align:center;">Вставь купленные навыки в Ячейки Профиля!</div>') +
        ((s.inventory.p_berserk_serum || 0) > 0 && !c.berserkActive ? '<button class="btn btn-danger" onclick="SL.core.combat.playerAction(\'berserk_serum\')">💉 Сыворотка Берсерка (' + s.inventory.p_berserk_serum + ')</button>' : '') +
        '<button class="btn btn-ghost" onclick="SL.core.combat.playerAction(\'flee\')">🏃 Сбежать</button>' +
      '</div></div>';
  },

  showEventModal: function(ev) {
    var s = SL.core.state.run; this._activeEvent = ev;
    var btns = ev.choices.map(function(ch, idx) {
      return '<button class="btn" ' + (ch.reqWon && s.won < ch.reqWon ? "disabled" : "") + ' onclick="SL.ui.resolveEvent(' + idx + ')">' + ch.label + '</button>';
    }).join("");
    this.openModal('<div class="stack"><div class="sys-title"><span>[ СОБЫТИЕ ДНЯ ]</span></div><div style="font-size:15px;font-weight:800;">' + ev.title + '</div><div style="font-size:12.5px;color:#cbd5e1;">' + ev.text + '</div><div class="sys-divider"></div>' + btns + '</div>');
  },

  resolveEvent: function(idx) {
    var ev = this._activeEvent, ch = ev.choices[idx], s = SL.core.state.run;
    if (ch.karma) SL.core.state.addKarma(ch.karma);
    if (ch.rep) SL.core.state.addReputation(ch.rep);
    var res = ch.run(s);
    SL.core.state.addLog(res.type, res.msg); SL.core.state.saveRun();
    this.openModal('<div class="stack"><div class="sys-title"><span>[ ИТОГ ]</span></div><div style="font-size:13px;">' + res.msg + '</div><button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Продолжить</button></div>');
  },

  showTrainModal: function() {
    var inDojo = SL.core.state.run.zoneId === "zone_dojo";
    this.openModal('<div class="stack"><div class="sys-title"><span>[ ТРЕНИРОВКА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
      '<div class="txt-dim" style="font-size:12px;">' + (inDojo ? "Додзё Мапо (-25 000 ₩): выше шанс стата! (Без опыта)" : "Улица (бесплатно): шанс +1 к стату. Опыт дают только монстры!") + '</div>' +
      '<button class="btn" onclick="SL.ui.closeModal();SL.core.world.doTrain(\'str\')">💪 Сила</button>' +
      '<button class="btn" onclick="SL.ui.closeModal();SL.core.world.doTrain(\'agi\')">⚡ Ловкость</button>' +
      '<button class="btn" onclick="SL.ui.closeModal();SL.core.world.doTrain(\'vit\')">🛡 Живучесть</button>' +
      '<button class="btn" onclick="SL.ui.closeModal();SL.core.world.doTrain(\'int\')">🔮 Интеллект</button>' +
      '<button class="btn" onclick="SL.ui.closeModal();SL.core.world.doTrain(\'per\')">👁 Восприятие</button></div>');
  },

  showRaidModal: function() {
    var s = SL.core.state.run;
    this.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ⚠ ОБЛАВА ОТДЕЛА НАДЗОРА! ]</span></div>' +
        '<div style="font-size:13px;">Синие вспышки сирен у входа в подвал! Патруль Отдела Надзора Ассоциации оцепил переулок Хондэ. Как действуешь?</div>' +
        '<button class="btn btn-gold" ' + (s.won < 80000 ? "disabled" : "") + ' onclick="SL.core.world.resolveRaid(\'bribe\')">💰 Сунуть взятку инспектору (-80 000 ₩, -5 Кармы)</button>' +
        '<button class="btn btn-danger" onclick="SL.core.world.resolveRaid(\'run\')">🏃 Уйти по крышам (-20 HP, +22% усталости)</button>' +
        '<button class="btn btn-ghost" onclick="SL.core.world.resolveRaid(\'protocol\')">📄 Подписать протокол (-18 Репутации, -8 Кармы)</button>' +
      '</div>'
    );
  },

  showSaveModal: function() {
    var code = SL.core.state.exportSaveCode();
    this.openModal('<div class="stack"><div class="sys-title"><span>[ КОД СОХРАНЕНИЯ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
      '<textarea id="save-export-box" class="sys-input txt-mono" rows="3" style="font-size:10.5px;">' + code + '</textarea>' +
      '<button class="btn" onclick="SL.ui.copySaveCode()">📋 Скопировать код</button><div class="sys-divider"></div>' +
      '<input id="save-import-box" class="sys-input" placeholder="Вставь код сохранения..." />' +
      '<button class="btn btn-gold" onclick="SL.ui.loadSaveFromModal()">⬇ Загрузить по коду</button></div>');
  }
};

window.addEventListener("DOMContentLoaded", function() {
  SL.ui.initParticles();
  SL.core.state.init();
  SL.ui.render();
});
