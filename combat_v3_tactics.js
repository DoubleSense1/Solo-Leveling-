window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БОЁВКА 3.0 — ЭТАП 2 (v0.7.7): ТАКТИКА И СТАТУСЫ
// № 9.  Комбо-цепочки действий (подсветка ⚡ КОМБО на кнопках + бонусы)
// № 10. Три боевые стойки игрока (⚔️ Берсерк / ⚖️ Баланс / 🛡 Крепость)
// № 11. Идеальный Блок / Парирование при защите в ход ульты врага (-85% урона, +20% MP, контр ×1.5)
// № 12. Кнопка Казни при пробитии Стойки (💥 РАЗРЫВ СТОЙКИ ×2.4, 0 MP)
// № 13. Мгновенная Казнь раненых (☠ ДОБИТЬ при ≤15% HP без ответа +10% MP)
// № 14. Уязвимости и резисты биомов/существ (влияют на бой и прогнозы!)
// № 15. Интерактивные объекты зала (Кристалл маны / Обвал свода / Колонна укрытия)
// № 16. Тактическая Перегруппировка (-1 КД всех навыков, +25% MP, снятие травмы, щит -30%)
// № 24–30. Глубокие статусы: стаки Кровотока (×1..×5 → Взрыв крови), Заморозка + Раскол льда (×1.5),
//          Пробой брони (-30%/-55%), Шок (осечка 25%), Токсин (-65% хила врага), Ослепление (-40% точности),
//          Второе Дыхание (Адреналин ≤25% HP на 2 хода)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.7";
}

SL.core.combatTactics = {
  STANCES: {
    berserk:  { id: "berserk",  ico: "⚔️", name: "Берсерк",  sub: "+25% ур • +15% по тебе", dmgMult: 1.25, takenMult: 1.15, poiseMult: 1.00 },
    balanced: { id: "balanced", ico: "⚖️", name: "Баланс",   sub: "Стандартная стойка",     dmgMult: 1.00, takenMult: 1.00, poiseMult: 1.00 },
    fortress: { id: "fortress", ico: "🛡", name: "Крепость", sub: "-25% по тебе • +20% Ст.", dmgMult: 0.94, takenMult: 0.75, poiseMult: 1.20 }
  },

  // Таблица уязвимостей и резистов по 20 биомам!
  BIOME_TRAITS: {
    b_crystal_mines:   { physMult: 0.72, magicMult: 1.35, pierceMult: 1.25, weakLbl: "Магия +35%",  resLbl: "Физ. -28%" },
    b_ancient_temple:  { physMult: 0.75, magicMult: 1.30, pierceMult: 1.25, weakLbl: "Магия +30%",  resLbl: "Физ. -25%" },
    b_crimson_fort:    { physMult: 0.80, magicMult: 1.20, pierceMult: 1.35, weakLbl: "Пробой +35%", resLbl: "Физ. -20%" },
    b_giant_valley:    { physMult: 0.82, magicMult: 1.25, pierceMult: 1.30, weakLbl: "Пробой +30%", resLbl: "Физ. -18%" },
    b_cursed_crypt:    { physMult: 0.90, magicMult: 1.32, pierceMult: 1.05, weakLbl: "Магия +32%",  resLbl: "Нежить" },
    b_mist_city:       { physMult: 0.78, magicMult: 1.38, pierceMult: 1.10, weakLbl: "Магия +38%",  resLbl: "Физ. -22%" },
    b_ice_wastes:      { physMult: 1.05, magicMult: 1.25, pierceMult: 1.15, weakLbl: "Магия +25%",  resLbl: "Холод" },
    b_lava_caldera:    { physMult: 1.15, magicMult: 0.82, pierceMult: 1.20, weakLbl: "Пробой +20%", resLbl: "Магия -18%" },
    b_demon_castle:    { physMult: 1.12, magicMult: 0.85, pierceMult: 1.25, weakLbl: "Пробой +25%", resLbl: "Магия -15%" },
    b_chaos_dragons:   { physMult: 0.82, magicMult: 1.15, pierceMult: 1.35, weakLbl: "Пробой +35%", resLbl: "Чешуя -18%" },
    b_goblin_forest:   { physMult: 1.18, magicMult: 1.15, pierceMult: 1.05, weakLbl: "Физ. +18%",   resLbl: "" },
    b_predator_jungle: { physMult: 1.15, magicMult: 1.22, pierceMult: 1.05, weakLbl: "Магия +22%",  resLbl: "" },
    b_spider_cavern:   { physMult: 1.12, magicMult: 1.25, pierceMult: 1.10, weakLbl: "Магия +25%",  resLbl: "" },
    b_venom_swamp:     { physMult: 1.15, magicMult: 1.15, pierceMult: 1.10, weakLbl: "Физ./Маг. +15%", resLbl: "" },
    b_sand_desert:     { physMult: 1.10, magicMult: 1.20, pierceMult: 1.15, weakLbl: "Магия +20%",  resLbl: "" },
    b_ant_nest:        { physMult: 0.88, magicMult: 1.30, pierceMult: 1.20, weakLbl: "Магия +30%",  resLbl: "Хитин -12%" },
    b_high_orcs:       { physMult: 1.05, magicMult: 1.22, pierceMult: 1.15, weakLbl: "Магия +22%",  resLbl: "" },
    b_storm_peak:      { physMult: 1.22, magicMult: 0.85, pierceMult: 1.15, weakLbl: "Физ. +22%",   resLbl: "Магия -15%" },
    b_sunken_ruins:    { physMult: 1.05, magicMult: 1.28, pierceMult: 1.10, weakLbl: "Магия +28%",  resLbl: "" },
    b_blood_labyrinth: { physMult: 1.10, magicMult: 1.25, pierceMult: 1.15, weakLbl: "Магия +25%",  resLbl: "" }
  },

  ARENA_OBJECTS: [
    { id: "mana_crystal", ico: "💎", name: "Кристалл Маны",    sub: "+40% MP • +15% Имп. (бесплатно)" },
    { id: "loose_vault",  ico: "🪨", name: "Нестабильный Свод",sub: "Обвал по врагу/орде (-45 Ст.)" },
    { id: "cover_pillar", ico: "🏛", name: "Колонна Укрытия",  sub: "Щит -70% урона • +10% HP" }
  ],

  ensureCombatTactics: function(c) {
    if (!c) return null;
    if (!c.tact) {
      var s = SL.core.state.run;
      var g = s ? s.currentGate : null;
      var biomeId = (c.mode === "gate" && g && g.biomeId) ? g.biomeId : null;
      var obj = (c.mode === "gate") ? this.ARENA_OBJECTS[Math.floor(Math.random() * this.ARENA_OBJECTS.length)] : null;
      c.tact = {
        stance: "balanced",    // berserk | balanced | fortress
        stanceCd: 0,
        lastAction: null,      // attack | heavy | guard | skill
        breakExecUsed: false,  // Кнопка 💥 РАЗРЫВ СТОЙКИ (обновляется при новом пробитии!)
        regroupCd: 0,
        arenaObj: obj ? Object.assign({}, obj, { used: false }) : null,
        biomeId: biomeId,
        secondWindUsed: false,
        secondWindTurns: 0,
        statuses: {
          bleedStacks: 0,      // 0..5 (5 → Разрыв крови!)
          frozenTurns: 0,      // пропуск хода + Раскол Льда ×1.5!
          armorBreakLvl: 0,    // 0..2 (-30% / -55% DEF)
          armorBreakTurns: 0,
          shockTurns: 0,       // +25% по Стойке + 25% осечка атаки врага!
          toxinTurns: 0,       // -65% хила врага + яд
          blindTurns: 0        // 40% промах врага!
        }
      };
    }
    return c.tact;
  },

  getBiomeTrait: function(c) {
    if (!c || !c.tact || !c.tact.biomeId) return null;
    return this.BIOME_TRAITS[c.tact.biomeId] || null;
  },

  // Расчёт активного Комбо-бонуса для конкретного действия
  getComboFor: function(c, targetAction) {
    if (!c || !c.tact) return null;
    var prev = c.tact.lastAction;
    if (prev === "heavy" && targetAction === "skill") {
      return { tag: "⚡ КОМБО +25%", dmgMult: 1.25, critAdd: 0, poiseMult: 1.0, mpRefund: 0 };
    }
    if (prev === "guard" && targetAction === "attack") {
      return { tag: "⚡ КОМБО КРИТ!", dmgMult: 1.15, critAdd: 100, poiseMult: 1.15, mpRefund: 0 };
    }
    if (prev === "attack" && targetAction === "heavy") {
      return { tag: "⚡ КОМБО +18% / СТ+", dmgMult: 1.18, critAdd: 10, poiseMult: 1.35, mpRefund: 0 };
    }
    if (prev === "skill" && targetAction === "attack") {
      return { tag: "⚡ КОМБО +15% MP", dmgMult: 1.15, critAdd: 10, poiseMult: 1.0, mpRefund: 0.15 };
    }
    return null;
  },

  canMercyExecute: function(c) {
    if (!c || !c.enemy || c.enemy.hp <= 0) return false;
    var pct = c.enemy.hp / Math.max(1, c.enemy.maxHp);
    if (c.isBoss || c.enemy.isMiniboss) return pct <= 0.08;
    return pct <= 0.15;
  },

  // === СМЕНА СТОЙКИ ИГРОКА (БЕСПЛАТНО, КД 2 ХОДА) ===
  setStance: function(stanceId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !this.STANCES[stanceId]) return;
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var t = this.ensureCombatTactics(c);
    if (t.stance === stanceId) return;
    if (t.stanceCd > 0) {
      SL.ui.toast("Смена стойки на перезарядке (" + t.stanceCd + " х.)!", "warn");
      return;
    }
    t.stance = stanceId;
    t.stanceCd = 2;
    var st = this.STANCES[stanceId];
    SL.core.combat.addCLog("sys", st.ico + " Смена стойки → «" + st.name + "» (" + st.sub + ").");
    if (SL.core.combat3) SL.core.combat3.spawnPopup(st.ico + " " + st.name.toUpperCase(), st.sub, "pop-dodge", "zone-hero");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === НАЛОЖЕНИЕ ГЛУБОКИХ СТАТУСОВ + ВЗРЫВ 5 СТАКОВ КРОВОТОКА ===
  addBleedStack: function(c, count) {
    var t = this.ensureCombatTactics(c);
    if (!t || !c.enemy || c.enemy.hp <= 0) return;
    t.statuses.bleedStacks = Math.min(5, (t.statuses.bleedStacks || 0) + (count || 1));
    c.enemy.bleedTurns = Math.max(c.enemy.bleedTurns || 0, 3);

    // 5 СТАКОВ КРОВОТОКА → МГНОВЕННЫЙ ВЗРЫВ КРОВИ!
    if (t.statuses.bleedStacks >= 5) {
      t.statuses.bleedStacks = 1;
      var burst = Math.max(25, Math.min(Math.floor(c.enemy.maxHp * 0.18), Math.floor(c.enemy.hp * 0.24)));
      c.enemy.hp -= burst;
      if (c.enemy.isHorde) SL.core.combat.syncHordeState(c.enemy);
      SL.core.combat.addCLog("sys", "💥🩸 [РАЗРЫВ КРОВИ • 5 СТАКОВ!] Взрыв кровотока нанёс -" + burst.toLocaleString("ru-RU") + " чистого урона!");
      if (SL.core.combat3 && !SL.core.combat3._capturing) {
        SL.core.combat3.spawnPopup("💥🩸 -" + burst, "Разрыв Крови (×5)!", "pop-crit", "zone-enemy");
      }
    }
  },

  applyArmorBreak: function(c, lvlAdd) {
    var t = this.ensureCombatTactics(c);
    if (!t) return;
    var prev = t.statuses.armorBreakLvl || 0;
    t.statuses.armorBreakLvl = Math.min(2, prev + (lvlAdd || 1));
    t.statuses.armorBreakTurns = 3;
    if (t.statuses.armorBreakLvl > prev) {
      SL.core.combat.addCLog("good", "🛡↘ Пробой брони (Ур." + t.statuses.armorBreakLvl + "): защита врага срезана на -" + (t.statuses.armorBreakLvl === 2 ? "55%" : "30%") + " (3 х.)!");
    }
  },

  // === № 12: КНОПКА КАЗНИ ПРИ ПРОБИТИИ СТОЙКИ (💥 РАЗРЫВ СТОЙКИ ×2.4, 0 MP) ===
  doBreakExecute: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var t = this.ensureCombatTactics(c);
    if (!(e.brokenTurns > 0) || t.breakExecUsed) {
      SL.ui.toast("Разрыв доступен только при пробитой Стойке врага!", "warn");
      return;
    }

    SL.core.combat3.beginCapture(s, c, "break_execute");
    try {
      t.breakExecUsed = true;
      c.guarding = false; c.shieldPct = 0;
      e.charging = false; e.enrageArmorTurns = 0;
      var res = SL.core.combat.calcDamage({ dmgMult: 2.45, stat: "str", pierce: true, bonusCrit: 35 });
      e.hp -= res.dmg;
      this.applyArmorBreak(c, 1);
      if (e.isHorde) SL.core.combat.syncHordeState(e);
      SL.core.combat.addCLog("sys", "💥 [РАЗРЫВ СТОЙКИ • 0 MP] Казнь по сломанному врагу: -" + res.dmg.toLocaleString("ru-RU") + " HP! Баффы и ульта сорваны, броня пробита!");
      t.lastAction = "skill";
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      if (c.mode === "gate" && SL.core.combat.alliesTurn) {
        SL.core.combat.alliesTurn();
        if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      }
      SL.core.combat.enemyTurn(false);
    } finally {
      SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
    }
  },

  // === № 13: МГНОВЕННАЯ КАЗНЬ РАНЕНЫХ (☠ ДОБИТЬ ПРИ ≤15% HP БЕЗ ОТВЕТА +10% MP) ===
  doMercyExecute: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || !this.canMercyExecute(c)) return;
    if (SL.core.combat3 && SL.core.combat3._playing) return;

    SL.core.combat3.beginCapture(s, c, "mercy_execute");
    try {
      var dmg = Math.max(1, e.hp);
      e.hp = 0;
      if (e.isHorde) SL.core.combat.syncHordeState(e);
      var mpBack = Math.max(6, Math.floor(s.maxMp * 0.10));
      s.mp = Math.min(s.maxMp, s.mp + mpBack);
      SL.core.combat.addCLog("sys", "☠️ [МГНОВЕННАЯ КАЗНЬ] Добивающий удар (-" + dmg.toLocaleString("ru-RU") + " HP)! Враг уничтожен без ответного хода (+" + mpBack + " MP)!");
      SL.core.combat.onVictory();
    } finally {
      SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
    }
  },

  // === № 15: ИНТЕРАКТИВНЫЙ ОБЪЕКТ ЗАЛА (БЕСПЛАТНО, НЕ ТРАТИТ ХОД!) ===
  useArenaObject: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var t = this.ensureCombatTactics(c);
    var obj = t.arenaObj;
    if (!obj || obj.used) return;
    obj.used = true;

    if (obj.id === "mana_crystal") {
      var mpAdd = Math.max(12, Math.floor(s.maxMp * 0.40));
      s.mp = Math.min(s.maxMp, s.mp + mpAdd);
      if (SL.core.combat.addMomentum) SL.core.combat.addMomentum(15);
      SL.core.combat.addCLog("sys", "💎 [ОБЪЕКТ ЗАЛА • Кристалл Маны] Разбит кристалл: +" + mpAdd + " MP и +15% Импульса (ход не потрачен)!");
      SL.core.combat3.spawnPopup("💎 +" + mpAdd + " MP", "+15% Импульса", "pop-dodge", "zone-hero");
    } else if (obj.id === "loose_vault") {
      var dmg = Math.max(25, Math.floor(e.maxHp * (e.isHorde ? 0.24 : 0.14)));
      e.hp = Math.max(0, e.hp - dmg);
      SL.core.combat.damagePoise(e, 45);
      if (e.isHorde) SL.core.combat.syncHordeState(e);
      SL.core.combat.addCLog("sys", "🪨 [ОБЪЕКТ ЗАЛА • Обвал Свода] Каменная глыба накрыла врага: -" + dmg.toLocaleString("ru-RU") + " HP и -45 Стойки (ход не потрачен)!");
      SL.core.combat3.spawnPopup("🪨 ОБВАЛ -" + dmg.toLocaleString("ru-RU"), "-45 Стойки", "pop-crit", "zone-enemy");
      if (SL.ui.triggerShake) SL.ui.triggerShake();
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
    } else if (obj.id === "cover_pillar") {
      c.shieldPct = Math.max(c.shieldPct || 0, 0.70);
      var hpAdd = Math.max(10, Math.floor(s.maxHp * 0.10));
      s.hp = Math.min(s.maxHp, s.hp + hpAdd);
      SL.core.combat.addCLog("sys", "🏛 [ОБЪЕКТ ЗАЛА • Колонна Укрытия] Укрытие дало щит -70% урона на ход и +" + hpAdd + " HP (ход не потрачен)!");
      SL.core.combat3.spawnPopup("🏛 ЩИТ -70% • +" + hpAdd + " HP", "Колонна укрытия", "pop-heal", "zone-hero");
    }

    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === № 16: ТАКТИЧЕСКАЯ ПЕРЕГРУППИРОВКА (КД 4 ХОДА) ===
  doRegroup: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    if (SL.core.combat3 && SL.core.combat3._playing) return;
    var t = this.ensureCombatTactics(c);
    if (t.regroupCd > 0) {
      SL.ui.toast("Перегруппировка на КД (" + t.regroupCd + " х.)!", "warn");
      return;
    }

    SL.core.combat3.beginCapture(s, c, "regroup");
    try {
      t.regroupCd = 4;
      t.lastAction = "guard";
      c.guarding = false;
      c.shieldPct = Math.max(c.shieldPct || 0, 0.30);
      var mpAdd = Math.max(10, Math.floor(s.maxMp * 0.25));
      s.mp = Math.min(s.maxMp, s.mp + mpAdd);
      // Снимаем 1 ход КД со всех навыков игрока
      Object.keys(c.cooldowns || {}).forEach(function(k) {
        if (c.cooldowns[k] > 0) c.cooldowns[k] = Math.max(0, c.cooldowns[k] - 1);
      });
      var curedTxt = "";
      if (s.injuries && s.injuries.length > 0) {
        curedTxt = ", снята травма «" + s.injuries.shift() + "»";
      }
      SL.core.combat.addCLog("sys", "🔄 [ПЕРЕГРУППИРОВКА] КД всех навыков -1 ход, +" + mpAdd + " MP, щит -30%" + curedTxt + "!");
      if (c.mode === "gate" && SL.core.combat.alliesTurn) {
        SL.core.combat.alliesTurn();
        if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      }
      SL.core.combat.enemyTurn(false);
    } finally {
      SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
    }
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ТАКТИКИ И СТАТУСОВ В БОЁВКУ 3.0 (v0.7.7)
// ==========================================
(function() {
  // 1. Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.7.7";
    return s;
  };

  // 2. Учитываем Стойку, Комбо, Уязвимость биома, Пробой брони, Раскол льда и Второе дыхание в calcDamage!
  var origCalcT = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return origCalcT.call(this, opts);
    var t = SL.core.combatTactics.ensureCombatTactics(c);
    var st = SL.core.combatTactics.STANCES[t.stance] || SL.core.combatTactics.STANCES.balanced;
    var o = Object.assign({}, opts || {});

    // Второе Дыхание: +30% крита!
    if (t.secondWindTurns > 0) o.bonusCrit = (o.bonusCrit || 0) + 30;

    // Активное Комбо-действие (если выставлено)
    var actCombo = c._activeComboObj || null;
    if (actCombo && actCombo.critAdd) o.bonusCrit = (o.bonusCrit || 0) + actCombo.critAdd;

    // Пробой брони врага (временно снижаем e.def на время расчёта!)
    var savedDef = e.def;
    if (t.statuses.armorBreakTurns > 0 && t.statuses.armorBreakLvl > 0) {
      var cut = t.statuses.armorBreakLvl >= 2 ? 0.55 : 0.30;
      e.def = Math.max(0, Math.floor(savedDef * (1 - cut)));
    }

    var out;
    try {
      out = origCalcT.call(this, o);
    } finally {
      e.def = savedDef;
    }

    var mult = st.dmgMult || 1.0;
    if (actCombo && actCombo.dmgMult) mult *= actCombo.dmgMult;
    if (t.secondWindTurns > 0) mult *= 1.15;

    // Уязвимость / Резист биома!
    var bt = SL.core.combatTactics.getBiomeTrait(c);
    if (bt) {
      var isMagic = !!(o.ignoreArmor || o.stat === "int");
      var isPierce = !!(o.pierce && !isMagic);
      if (isMagic && bt.magicMult) mult *= bt.magicMult;
      else if (isPierce && bt.pierceMult) mult *= bt.pierceMult;
      else if (!isMagic && bt.physMult) mult *= bt.physMult;
    }

    // ❄️ РАСКОЛ ЛЬДА: если враг заморожен и удар физический/силовой → ×1.5 урона!
    if (t.statuses.frozenTurns > 0 && !(o.ignoreArmor && o.stat === "int")) {
      mult *= 1.50;
      t.statuses.frozenTurns = 0;
      SL.core.combat.addCLog("sys", "❄️💥 [РАСКОЛ ЛЬДА ×1.5!] Замороженный враг раскололся от мощного удара!");
    }

    out.dmg = Math.max(2, Math.floor(out.dmg * mult));
    return out;
  };

  // 3. Обновляем estimateDamageRange и estimateEnemyIncoming в combat_v3.js, чтобы ПРОГНОЗ НА КНОПКАХ учитывал ВСЕ новые механики!
  if (SL.core.combat3 && SL.core.combat3.estimateDamageRange) {
    var origEstDmg = SL.core.combat3.estimateDamageRange;
    SL.core.combat3.estimateDamageRange = function(s, c, opts) {
      var t = SL.core.combatTactics.ensureCombatTactics(c);
      var st = t ? (SL.core.combatTactics.STANCES[t.stance] || SL.core.combatTactics.STANCES.balanced) : { dmgMult: 1 };
      var e = c ? c.enemy : null;

      var savedDef = e ? e.def : 0;
      if (e && t && t.statuses.armorBreakTurns > 0 && t.statuses.armorBreakLvl > 0) {
        e.def = Math.max(0, Math.floor(savedDef * (1 - (t.statuses.armorBreakLvl >= 2 ? 0.55 : 0.30))));
      }
      var res;
      try { res = origEstDmg.call(this, s, c, opts); }
      finally { if (e) e.def = savedDef; }

      var mult = st.dmgMult || 1.0;
      if (t && t.secondWindTurns > 0) { mult *= 1.15; res.critChance = Math.min(100, res.critChance + 30); }
      if (opts && opts._comboKey) {
        var cb = SL.core.combatTactics.getComboFor(c, opts._comboKey);
        if (cb) { mult *= (cb.dmgMult || 1.0); res.critChance = Math.min(100, res.critChance + (cb.critAdd || 0)); }
      }
      var bt = SL.core.combatTactics.getBiomeTrait(c);
      if (bt && opts) {
        var isMagic = !!(opts.ignoreArmor || opts.stat === "int");
        var isPierce = !!(opts.pierce && !isMagic);
        if (isMagic && bt.magicMult) mult *= bt.magicMult;
        else if (isPierce && bt.pierceMult) mult *= bt.pierceMult;
        else if (!isMagic && bt.physMult) mult *= bt.physMult;
      }
      if (t && t.statuses.frozenTurns > 0 && !(opts && opts.ignoreArmor && opts.stat === "int")) {
        mult *= 1.50;
      }

      res.min = Math.max(2, Math.floor(res.min * mult));
      res.max = Math.max(res.min + 1, Math.ceil(res.max * mult));
      return res;
    };
  }

  if (SL.core.combat3 && SL.core.combat3.estimateEnemyIncoming) {
    var origEstInc = SL.core.combat3.estimateEnemyIncoming;
    SL.core.combat3.estimateEnemyIncoming = function(s, c) {
      var res = origEstInc.call(this, s, c);
      var t = SL.core.combatTactics.ensureCombatTactics(c);
      if (!t || res.stunned || res.dodged) return res;
      var st = SL.core.combatTactics.STANCES[t.stance] || SL.core.combatTactics.STANCES.balanced;
      res.min = Math.max(2, Math.floor(res.min * st.takenMult));
      res.max = Math.max(res.min + 1, Math.ceil(res.max * st.takenMult));
      return res;
    };
  }

  // 4. Сброс флага 💥 Разрыва Стойки при новом пробитии + бонус стойки Крепость (+20%) и Шока (+25%) к урону по Стойке!
  var origPoiseT = SL.core.combat.damagePoise;
  SL.core.combat.damagePoise = function(e, amount) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var adj = amount;
    var t = c ? SL.core.combatTactics.ensureCombatTactics(c) : null;
    if (t) {
      var st = SL.core.combatTactics.STANCES[t.stance];
      if (st && st.poiseMult) adj = Math.round(adj * st.poiseMult);
      if (t.statuses.shockTurns > 0) adj = Math.round(adj * 1.25);
      if (c._activeComboObj && c._activeComboObj.poiseMult) adj = Math.round(adj * c._activeComboObj.poiseMult);
    }
    var broke = origPoiseT.call(this, e, adj);
    if (broke && t) {
      t.breakExecUsed = false; // Открываем бесплатную кнопку 💥 РАЗРЫВ СТОЙКИ!
    }
    return broke;
  };

  // 5. Перехват playerAction:
  // - Комбо-цепочка + возврат MP
  // - Силовой удар (55% Пробой брони) + навыки накладывают стаки Кровотока / Заморозки / Шока / Токсина / Ослепления!
  // - № 11: ИДЕАЛЬНЫЙ БЛОК (Защита в ход заряженной ульты врага → -85% урона, +20% MP, контр ×1.5)!
  var origActT = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return origActT.call(this, action, skillId);
    var t = SL.core.combatTactics.ensureCombatTactics(c);

    // Идеальный блок при защите против ульты врага!
    if (action === "guard" && e.charging) {
      c._perfectParryArmed = true;
    } else {
      c._perfectParryArmed = false;
    }

    // Определяем Комбо для текущего действия
    var cbKey = (action === "attack" || action === "heavy" || action === "guard" || action === "skill") ? action : null;
    var cb = cbKey ? SL.core.combatTactics.getComboFor(c, cbKey) : null;
    c._activeComboObj = cb;
    if (cb) {
      this.addCLog("sys", "⚡ [КОМБО-СВЯЗКА] " + cb.tag + " активировано!");
      if (cb.mpRefund > 0) {
        var mpR = Math.max(5, Math.floor(s.maxMp * cb.mpRefund));
        s.mp = Math.min(s.maxMp, s.mp + mpR);
      }
    }

    var bleedBefore = e.bleedTurns || 0;
    var stunBefore = !!e.stunned;

    var ret = origActT.call(this, action, skillId);

    // Пост-эффекты статусов (если бой ещё идёт)
    if (s.combat && s.combat.enemy && s.combat.enemy.hp > 0) {
      var en = s.combat.enemy;
      if (action === "heavy" && Math.random() < 0.55) {
        SL.core.combatTactics.applyArmorBreak(s.combat, 1);
      }
      if ((en.bleedTurns || 0) > bleedBefore) {
        SL.core.combatTactics.addBleedStack(s.combat, 1);
      }
      if (action === "skill" && skillId) {
        var sk = SL.core.state.findSkill(skillId);
        var skTxt = sk ? ((sk.name || "") + " " + (sk.desc || "")).toLowerCase() : "";
        if (/лёд|лед|мороз|замороз|холод/.test(skTxt) && Math.random() < 0.65) {
          t.statuses.frozenTurns = 1; en.stunned = true;
          this.addCLog("sys", "❄️ Враг ЗАМОРОЖЕН (след. физ. удар вызовет Раскол Льда ×1.5)!");
        }
        if (/молни|гром|шок|разряд|гроз/.test(skTxt) && Math.random() < 0.65) {
          t.statuses.shockTurns = 2;
          this.addCLog("sys", "⚡ Наложен ШОК (2 х.): +25% по Стойке и 25% шанс осечки атаки врага!");
        }
        if (/яд|токсин|кислот|чум|проклят/.test(skTxt) && Math.random() < 0.65) {
          t.statuses.toxinTurns = 3;
          this.addCLog("sys", "☠️ Наложен ТОКСИН (3 х.): лечение врага -65% + ядовитый урон!");
        }
        if (/дым|ослеп|тень|тьм|вспыш/.test(skTxt) && Math.random() < 0.55) {
          t.statuses.blindTurns = 2;
          this.addCLog("sys", "🌫 Враг ОСЛЕПЛЁН (2 х.): 40% шанс промаха его атак!");
        }
        if (sk && sk.effect && sk.effect.pierce && Math.random() < 0.60) {
          SL.core.combatTactics.applyArmorBreak(s.combat, 1);
        }
      }
      if (cbKey) t.lastAction = cbKey;
      s.combat._activeComboObj = null;
    }
    return ret;
  };

  // 6. Учёт Стойки (Берсерк +15% / Крепость -25%), Идеального Парирования (-85% + контр ×1.5),
  //    Ослепления (40% промах), Шока (25% осечка) и Второго Дыхания (≤25% HP) в applyEnemyHitToPlayer!
  var origHitT = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !e) return origHitT.call(this, e, mult, extraCounter, pass, armor, clothes);
    var t = SL.core.combatTactics.ensureCombatTactics(c);
    var st = SL.core.combatTactics.STANCES[t.stance] || SL.core.combatTactics.STANCES.balanced;

    // 1. Ослепление (40% промах врага!)
    if (t.statuses.blindTurns > 0 && Math.random() < 0.40) {
      this.addCLog("good", "🌫 [ОСЛЕПЛЕНИЕ] " + e.name + " промахнулся мимо тебя в дыму!");
      return;
    }
    // 2. Шок (25% осечка атаки!)
    if (t.statuses.shockTurns > 0 && Math.random() < 0.25) {
      this.addCLog("good", "⚡ [ШОК] Разряд сбил замах " + e.name + " — атака сорвалась!");
      return;
    }
    // 3. Второе Дыхание (+20% доп. уворота!)
    if (t.secondWindTurns > 0 && Math.random() < 0.20) {
      this.addCLog("sys", "🔥 [ВТОРОЕ ДЫХАНИЕ] Адреналин позволил идеально уйти от удара!");
      return;
    }

    var adjM = (mult || 1.0) * (st.takenMult || 1.0);

    // 4. Идеальное Парирование в ход ульты врага!
    var didPerfectParry = false;
    if (c._perfectParryArmed && c.guarding) {
      didPerfectParry = true;
      c._perfectParryArmed = false;
      c.shieldPct = Math.max(c.shieldPct || 0, 0.85);
      var mpPar = Math.max(10, Math.floor(s.maxMp * 0.20));
      s.mp = Math.min(s.maxMp, s.mp + mpPar);
      this.addCLog("sys", "🛡✨ [ИДЕАЛЬНОЕ ПАРИРОВАНИЕ УЛЬТЫ!] Урон срезан на -85%, +" + mpPar + " MP!");
    }

    origHitT.call(this, e, adjM, extraCounter, pass, armor, clothes);

    if (didPerfectParry && e.hp > 0 && s.hp > 0) {
      var ctr = this.calcDamage({ dmgMult: 1.50, stat: "str", pierce: true, bonusCrit: 30 });
      e.hp -= ctr.dmg;
      this.damagePoise(e, 55);
      if (e.isHorde) this.syncHordeState(e);
      this.addCLog("sys", "⚔️ Контрудар Идеального Парирования: -" + ctr.dmg.toLocaleString("ru-RU") + " HP и -55 Стойки!");
    }

    // 5. Второе Дыхание (Адреналин ≤ 25% HP, 1 раз за бой!)
    if (s.hp > 0 && !t.secondWindUsed && (s.hp / Math.max(1, s.maxHp)) <= 0.25) {
      t.secondWindUsed = true;
      t.secondWindTurns = 2;
      this.addCLog("sys", "🔥 [ВТОРОЕ ДЫХАНИЕ!] На грани гибели пробуждается Адреналин: +30% крита, +20% уворота, +15% урона на 2 хода!");
    }
  };

  // 7. Тик всех глубоких статусов и КД стоек/перегруппировки в конце хода врага!
  var origEnTurnT = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    var t = c ? SL.core.combatTactics.ensureCombatTactics(c) : null;
    var hpEnemyPre = (e && e.hp) ? e.hp : 0;

    origEnTurnT.call(this, extraCounter);

    if (!s || !c || !e || !t || e.hp <= 0 || SL.core.state.screen !== "combat") return;

    // Токсин режет лечение врага на 65% (если враг подлечился за ход) + яд!
    if (t.statuses.toxinTurns > 0) {
      if (e.hp > hpEnemyPre) {
        var healed = e.hp - hpEnemyPre;
        var cutH = Math.floor(healed * 0.65);
        e.hp = Math.max(1, e.hp - cutH);
        this.addCLog("good", "☠️ Токсин срезал лечение врага на -" + cutH + " HP!");
      }
      var toxDot = Math.max(5, Math.floor(e.maxHp * 0.035));
      e.hp -= toxDot;
      t.statuses.toxinTurns -= 1;
      this.addCLog("good", "☠️ Токсин разъедает цель: -" + toxDot + " HP.");
    }

    // Доп. тик стаков кровотока (×2..×4)
    if (t.statuses.bleedStacks > 1 && e.hp > 0) {
      var extraB = Math.max(4, Math.floor(e.maxHp * 0.022 * (t.statuses.bleedStacks - 1)));
      e.hp -= extraB;
      this.addCLog("warn", "🩸 Глубокое кровотечение (×" + t.statuses.bleedStacks + "): -" + extraB + " HP.");
    }
    if ((e.bleedTurns || 0) <= 0) t.statuses.bleedStacks = 0;

    // Тик счётчиков статусов и КД
    if (t.statuses.armorBreakTurns > 0) {
      t.statuses.armorBreakTurns -= 1;
      if (t.statuses.armorBreakTurns <= 0) t.statuses.armorBreakLvl = 0;
    }
    if (t.statuses.shockTurns > 0) t.statuses.shockTurns -= 1;
    if (t.statuses.blindTurns > 0) t.statuses.blindTurns -= 1;
    if (t.statuses.frozenTurns > 0) t.statuses.frozenTurns -= 1;
    if (t.stanceCd > 0) t.stanceCd -= 1;
    if (t.regroupCd > 0) t.regroupCd -= 1;
    if (t.secondWindTurns > 0) t.secondWindTurns -= 1;

    if (e.isHorde) this.syncHordeState(e);
    if (e.hp <= 0) this.onVictory();
  };

  // 8. ОТОБРАЖЕНИЕ ВСЕХ НОВЫХ ТАКТИЧЕСКИХ ЭЛЕМЕНТОВ НА ЭКРАНЕ БОЯ (viewCombat)
  var origViewCombatT = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombatT.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return html;
    var t = SL.core.combatTactics.ensureCombatTactics(c);
    var bt = SL.core.combatTactics.getBiomeTrait(c);

    // 8а. Чипы уязвимостей биома и глубоких статусов врага
    var pills = [];
    if (bt && bt.weakLbl) pills.push('<span class="c3-st-pill sp-weak">⚡ Слабость: ' + bt.weakLbl + '</span>');
    if (bt && bt.resLbl)  pills.push('<span class="c3-st-pill sp-res">🛡 Резист: ' + bt.resLbl + '</span>');
    if (t.statuses.bleedStacks > 0) pills.push('<span class="c3-st-pill sp-bleed">🩸 Кровоток ×' + t.statuses.bleedStacks + '/5</span>');
    if (t.statuses.frozenTurns > 0) pills.push('<span class="c3-st-pill sp-frost">❄️ Заморозка (×1.5 физ.)</span>');
    if (t.statuses.armorBreakTurns > 0) pills.push('<span class="c3-st-pill sp-break">🛡↘ Броня -' + (t.statuses.armorBreakLvl >= 2 ? "55%" : "30%") + ' (' + t.statuses.armorBreakTurns + 'х)</span>');
    if (t.statuses.shockTurns > 0) pills.push('<span class="c3-st-pill sp-shock">⚡ Шок (' + t.statuses.shockTurns + 'х)</span>');
    if (t.statuses.toxinTurns > 0) pills.push('<span class="c3-st-pill sp-toxin">☠️ Токсин (' + t.statuses.toxinTurns + 'х)</span>');
    if (t.statuses.blindTurns > 0) pills.push('<span class="c3-st-pill sp-blind">🌫 Слепота (' + t.statuses.blindTurns + 'х)</span>');

    var statusBarHtml = pills.length ? '<div class="c3-status-bar">' + pills.join("") + '</div>' : '';

    // 8б. Баннер Второго Дыхания (Адреналина)
    var adrHtml = t.secondWindTurns > 0
      ? '<div class="c3-adrenaline-banner pulse-alert">🔥 ВТОРОЕ ДЫХАНИЕ АКТИВНО (' + t.secondWindTurns + ' х.): +30% Крит • +20% Уворот • +15% Урон!</div>'
      : '';

    // 8в. Панель 3 боевых стоек игрока
    var stanceHtml = '<div class="c3-stance-row">' +
      ["berserk", "balanced", "fortress"].map(function(k) {
        var st = SL.core.combatTactics.STANCES[k];
        var act = (t.stance === k);
        var dis = (!act && t.stanceCd > 0) ? "disabled" : "";
        return '<button class="c3-stance-btn ' + (act ? ("st-active st-" + k) : "") + '" ' + dis + ' onclick="SL.core.combatTactics.setStance(\'' + k + '\')">' +
          '<span class="c3-st-title">' + st.ico + ' ' + st.name + (act ? ' ✔' : (t.stanceCd > 0 ? ' (' + t.stanceCd + ')' : '')) + '</span>' +
          '<span class="c3-st-sub">' + st.sub + '</span>' +
        '</button>';
      }).join("") + '</div>';

    // 8г. Кнопка 💥 РАЗРЫВ СТОЙКИ (если Стойка сломана!)
    var breakBtnHtml = (e.brokenTurns > 0 && !t.breakExecUsed)
      ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.combatTactics.doBreakExecute()">💥 РАЗРЫВ СТОЙКИ (×2.45 • 0 MP • Пробой брони!)</button>'
      : '';

    // 8д. Кнопки Интерактивного Объекта Зала + Перегруппировки
    var obj = t.arenaObj;
    var objBtn = obj
      ? '<button class="c3-tact-card-btn tact-arena-obj" ' + (obj.used ? "disabled" : "") + ' onclick="SL.core.combatTactics.useArenaObject()">' +
          '<span style="font-size:12.5px;font-weight:900;">' + obj.ico + ' ' + obj.name + '</span>' +
          '<span style="font-size:10.5px;color:#fde68a;">' + (obj.used ? "Использовано" : obj.sub) + '</span>' +
        '</button>'
      : '<button class="c3-tact-card-btn" disabled><span style="font-size:12px;font-weight:800;">🏟 Чистая арена</span><span style="font-size:10.5px;color:#94a3b8;">Объекты только в Вратах</span></button>';

    var regroupBtn = '<button class="c3-tact-card-btn" ' + (t.regroupCd > 0 ? "disabled" : "") + ' onclick="SL.core.combatTactics.doRegroup()">' +
      '<span style="font-size:12.5px;font-weight:900;">🔄 Перегруппировка</span>' +
      '<span style="font-size:10.5px;color:#cbd5e1;">' + (t.regroupCd > 0 ? ("КД: " + t.regroupCd + " х.") : "КД -1 • +25% MP • Щит -30%") + '</span>' +
    '</button>';

    var extraBarHtml = '<div class="c3-tactics-extra">' + objBtn + regroupBtn + '</div>';

    // 8е. Подсветка комбо / Идеального Парирования / Мгновенной Казни прямо на базовых плитках!
    var cbAtk = SL.core.combatTactics.getComboFor(c, "attack");
    var cbHvy = SL.core.combatTactics.getComboFor(c, "heavy");
    var cbSkl = SL.core.combatTactics.getComboFor(c, "skill");

    if (SL.core.combatTactics.canMercyExecute(c)) {
      html = html.replace(
        /<button class="combat-tile ct-atk" onclick="SL\.core\.combat\.playerAction\('attack'\)">[\s\S]*?<\/button>/,
        '<button class="combat-tile ct-heavy c3-combo-glow pulse-alert" onclick="SL.core.combatTactics.doMercyExecute()"><span class="combat-tile-main">☠️ ДОБИТЬ ВРАГА!</span><span class="combat-tile-sub">Мгновенная казнь • +10% MP • 0 ответа</span></button>'
      );
    } else if (cbAtk) {
      var estA2 = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 1.0, stat: "str", _comboKey: "attack" });
      html = html.replace(
        /<button class="combat-tile ct-atk" onclick="SL\.core\.combat\.playerAction\('attack'\)">[\s\S]*?<\/button>/,
        '<button class="combat-tile ct-atk c3-combo-glow" onclick="SL.core.combat.playerAction(\'attack\')"><span class="combat-tile-main">⚔️ Быстрый удар <span class="c3-combo-badge">' + cbAtk.tag + '</span></span><span class="combat-tile-sub">~' + estA2.min + '–' + estA2.max + ' • Крит ' + estA2.critChance + '%</span></button>'
      );
    }

    if (cbHvy) {
      var estH2 = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 1.5, stat: "str", bonusCrit: 10, _comboKey: "heavy" });
      html = html.replace(
        /<button class="combat-tile ct-heavy" onclick="SL\.core\.combat\.playerAction\('heavy'\)">[\s\S]*?<\/button>/,
        '<button class="combat-tile ct-heavy c3-combo-glow" onclick="SL.core.combat.playerAction(\'heavy\')"><span class="combat-tile-main">💥 Силовой удар <span class="c3-combo-badge">' + cbHvy.tag + '</span></span><span class="combat-tile-sub">~' + estH2.min + '–' + estH2.max + ' • Пробой брони</span></button>'
      );
    }

    if (e.charging) {
      html = html.replace(
        /<button class="combat-tile ct-guard" onclick="SL\.core\.combat\.playerAction\('guard'\)">[\s\S]*?<\/button>/,
        '<button class="combat-tile ct-guard c3-combo-glow pulse-alert" onclick="SL.core.combat.playerAction(\'guard\')"><span class="combat-tile-main">🛡 ПАРИРОВАНИЕ!</span><span class="combat-tile-sub">-85% от ульты • +20% MP • Контр ×1.5</span></button>'
      );
    }

    if (cbSkl) {
      html = html.replace(/class="btn btn-violet c3-skill-btn"/g, 'class="btn btn-violet c3-skill-btn c3-combo-glow"');
    }

    // Вставляем статус-бар, Второе дыхание, стойки, Разрыв стойки и Объект зала в панель боя!
    var c3IntentPos = html.indexOf('<div class="c3-intent-strip');
    if (c3IntentPos !== -1) {
      html = html.slice(0, c3IntentPos) + statusBarHtml + adrHtml + stanceHtml + breakBtnHtml + extraBarHtml + html.slice(c3IntentPos);
    }
    return html;
  };

  // Расставляем новые элементы аккуратно в reorderCombatDOM
  if (SL.core.uiHubs && SL.core.uiHubs.reorderCombatDOM) {
    var origReT = SL.core.uiHubs.reorderCombatDOM;
    SL.core.uiHubs.reorderCombatDOM = function() {
      origReT.call(this);
      var panel = document.querySelector("#screen-root .main-content .sys-panel");
      if (!panel) return;
      var hdrAct = Array.prototype.slice.call(panel.children).find(function(el) {
        return el.classList.contains("combat-section-hdr") && el.textContent.indexOf("БОЕВЫЕ КНОПКИ") !== -1;
      });
      if (!hdrAct) return;
      // Статус-бар и Адреналин — над заголовком кнопок (в зоне врага/инфо)
      [".c3-status-bar", ".c3-adrenaline-banner"].forEach(function(sel) {
        var el = panel.querySelector(sel);
        if (el) panel.insertBefore(el, hdrAct);
      });
      // Стойки, Разрыв Стойки и Объект зала — сразу под заголовком БОЕВЫЕ КНОПКИ!
      var afterHdr = hdrAct.nextSibling;
      [".c3-stance-row", ".c3-tactics-extra"].forEach(function(sel) {
        var el = panel.querySelector(sel);
        if (el) panel.insertBefore(el, afterHdr);
      });
    };
  }

  // Подзаголовок Главного Меню v0.7.7
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.6 • Боёвка 3.0 (Этап 1): Темп хода, Вампиризм +HP, Прогнозы и Разбор смерти",
      "v0.7.7 • Боёвка 3.0 (Этап 2): Стойки, Комбо, Парирование, Казни и Глубокие Статусы"
    );
  };
})();
