window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// UI-ЭТАП 2/3 (v0.6.12): ПЕРЕРАБОТКА БОЯ, ДАНЖЕЙ И ЛОББИ +
// СБАЛАНСИРОВАННОЕ ОСЛАБЛЕНИЕ ВРАГОВ В ДАНЖАХ (ЗОЛОТАЯ СЕРЕДИНА!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.12";
}

// ==========================================
// 1. ЗОЛОТАЯ СЕРЕДИНА БАЛАНСА ВРАГОВ В ДАНЖАХ
// (убираем перебор v0.6.10: бои тактические 3–6 ходов, но 100% проходимые!)
// ==========================================
(function() {
  if (SL.core.dungeons && SL.core.dungeons.RANK_SCALES) {
    SL.core.dungeons.RANK_SCALES = {
      E:  { mobHp: 70,    mobAtk: 13,   mobDef: 4,    mobGold: 26,    mobExp: 32,    mobSt: 1,   mbHp: 220,    mbAtk: 23,   mbDef: 8,    bHp: 320,     bAtk: 26,   bDef: 10,   bGold: 105,   bExp: 115,   bSt: 6 },
      D:  { mobHp: 220,   mobAtk: 34,   mobDef: 12,   mobGold: 75,    mobExp: 90,    mobSt: 2,   mbHp: 720,    mbAtk: 56,   mbDef: 22,   bHp: 1100,    bAtk: 64,   bDef: 28,   bGold: 310,   bExp: 290,   bSt: 15 },
      C:  { mobHp: 780,   mobAtk: 88,   mobDef: 34,   mobGold: 220,   mobExp: 230,   mobSt: 6,   mbHp: 2500,   mbAtk: 145,  mbDef: 58,   bHp: 4200,    bAtk: 172,  bDef: 72,   bGold: 920,   bExp: 740,   bSt: 34 },
      B:  { mobHp: 2500,  mobAtk: 210,  mobDef: 82,   mobGold: 590,   mobExp: 560,   mobSt: 12,  mbHp: 7900,   mbAtk: 340,  mbDef: 138,  bHp: 13500,   bAtk: 410,  bDef: 175,  bGold: 2550,  bExp: 1800,  bSt: 76 },
      A:  { mobHp: 7500,  mobAtk: 470,  mobDef: 195,  mobGold: 1650,  mobExp: 1350,  mobSt: 26,  mbHp: 24000,  mbAtk: 760,  mbDef: 320,  bHp: 42000,   bAtk: 920,  bDef: 410,  bGold: 7200,  bExp: 4500,  bSt: 175 },
      S:  { mobHp: 22000, mobAtk: 1080, mobDef: 450,  mobGold: 5200,  mobExp: 3400,  mobSt: 60,  mbHp: 70000,  mbAtk: 1750, mbDef: 740,  bHp: 125000,  bAtk: 2150, bDef: 940,  bGold: 23500, bExp: 11500, bSt: 420 },
      SS: { mobHp: 62000, mobAtk: 2350, mobDef: 980,  mobGold: 17500, mobExp: 9200,  mobSt: 150, mbHp: 195000, mbAtk: 3800, mbDef: 1650, bHp: 340000,  bAtk: 4700, bDef: 2100, bGold: 78000, bExp: 34000, bSt: 1150 }
    };
  }

  if (SL.data.honestHordeConfig) {
    SL.data.honestHordeConfig = {
      E:  { minCount: 2,  maxCount: 5,  unitHpBase: 44,    atkPerRank: 1.04 },
      D:  { minCount: 4,  maxCount: 8,  unitHpBase: 130,   atkPerRank: 1.10 },
      C:  { minCount: 6,  maxCount: 12, unitHpBase: 360,   atkPerRank: 1.16 },
      B:  { minCount: 8,  maxCount: 16, unitHpBase: 980,   atkPerRank: 1.22 },
      A:  { minCount: 10, maxCount: 22, unitHpBase: 2650,  atkPerRank: 1.28 },
      S:  { minCount: 14, maxCount: 30, unitHpBase: 7200,  atkPerRank: 1.35 },
      SS: { minCount: 18, maxCount: 40, unitHpBase: 18500, atkPerRank: 1.42 }
    };
  }

  // Смягчаем коэффициенты высоких сложностей Врат, чтобы Смертельные и Супер-Тяжёлые были честным вызовом, а не стеной!
  if (Array.isArray(SL.data.gateDifficulties)) {
    var patchDiff = {
      easy:       { hpMult: 0.72, atkMult: 0.78, defMult: 0.78, countMult: 0.65, poiseMult: 0.85 },
      normal:     { hpMult: 1.00, atkMult: 1.00, defMult: 1.00, countMult: 1.00, poiseMult: 1.00 },
      hard:       { hpMult: 1.20, atkMult: 1.14, defMult: 1.10, countMult: 1.20, poiseMult: 1.12 },
      deadly:     { hpMult: 1.42, atkMult: 1.28, defMult: 1.20, countMult: 1.38, poiseMult: 1.24 },
      super_hard: { hpMult: 1.68, atkMult: 1.45, defMult: 1.32, countMult: 1.60, poiseMult: 1.38 }
    };
    SL.data.gateDifficulties.forEach(function(d) {
      if (patchDiff[d.id]) Object.assign(d, patchDiff[d.id]);
    });
  }

  // Чистая пересборка buildHordeEnemy БЕЗ двойного наложения с events_balance.js!
  SL.core.raid.buildHordeEnemy = function(template, rank, isBoss) {
    var s = SL.core.state.run;
    var g = s ? s.currentGate : null;
    var diff = (g && g.diffId && !g.isCrisis && SL.core.dungeonDiff) ? SL.core.dungeonDiff.getById(g.diffId) : { hpMult: 1, atkMult: 1, defMult: 1, countMult: 1, poiseMult: 1, rewardMult: 1 };
    var biome = (g && g.biomeId && SL.core.dungeons) ? SL.core.dungeons.getBiomeById(g.biomeId) : null;
    var bEf = biome ? (biome.effect || {}) : {};
    var cfg = SL.core.raid.getGateConfig(rank);
    var squad = SL.core.world.getActiveSquadMembers();

    // Мягкий скейлинг от доп. союзников (макс. +55% HP и +20% ATK — напарники реально усиливают, а не наказывают!)
    var minAllies = Math.max(0, (cfg.minTeam || 1) - 1);
    var extraAllies = Math.max(0, squad.length - minAllies);
    var squadHpMult = Math.min(1.55, 1 + extraAllies * 0.11);
    var squadAtkMult = Math.min(1.20, 1 + extraAllies * 0.04);

    // Мягкий адаптивный пол ТОЛЬКО по HP (чтобы не убивать за 1–2 удара, но атака врага остаётся честной и не ваншотит!)
    var myRankIdx = s ? SL.core.state.getRankIndex(s.rank || "E") : 0;
    var gateRankIdx = SL.core.state.getRankIndex(rank || "E");
    var adaptiveHpFloor = 0;
    if (s && g && !g.isCrisis && gateRankIdx >= myRankIdx) {
      var wAtk = SL.core.state.getWeapon().atk || 0;
      var passF = SL.core.state.getPassiveTotals ? SL.core.state.getPassiveTotals() : { atkPct: 0, magicPct: 0 };
      var dmgBonusM = 1 + Math.max(passF.atkPct || 0, passF.magicPct || 0) / 100;
      var estPlayerHit = Math.max(20, (Math.max(s.stats.str, s.stats.int, s.stats.agi) * 1.9 + wAtk) * dmgBonusM * 1.95);
      var estAlliesHit = 0;
      squad.forEach(function(m) { estAlliesHit += Math.max(8, (m.atk || 12) * 0.85); });
      var targetTurns = isBoss ? 5.5 : (template.isMiniboss ? 4.0 : 2.8);
      adaptiveHpFloor = Math.round((estPlayerHit + estAlliesHit) * targetTurns * Math.min(1.45, diff.hpMult || 1));
    }

    var enemy = Object.assign({}, template);
    var hpM = (diff.hpMult || 1.0) * squadHpMult;
    var atkM = (diff.atkMult || 1.0) * squadAtkMult;
    var defM = diff.defMult || 1.0;
    var rewM = diff.rewardMult || 1.0;

    if (isBoss || enemy.isMiniboss) {
      enemy.isHorde = false;
      enemy.count = 1;
      enemy.maxCount = 1;
      var bHp = Math.max(35, Math.round(enemy.hp * hpM), adaptiveHpFloor);
      enemy.hp = bHp;
      enemy.unitHp = bHp;
      enemy.maxHp = bHp;
      enemy.atk = Math.max(6, Math.round(enemy.atk * atkM));
      enemy.baseAtk = enemy.atk;
      enemy.def = Math.max(1, Math.round(enemy.def * defM));
      enemy.gold = Math.max(5, Math.round(enemy.gold * rewM));
      enemy.exp = Math.max(10, Math.round(enemy.exp * rewM));
      enemy.stones = Math.max(1, Math.round(enemy.stones * (1 + (rewM - 1) * 0.75)));
      enemy.diffPoiseMult = diff.poiseMult || 1.0;
      enemy.hardcorePoiseBonus = isBoss ? 1.28 : 1.18;
      return enemy;
    }

    // Честная орда (Кол-во × HP одного монстра)
    var hc = SL.data.honestHordeConfig[rank] || SL.data.honestHordeConfig.E;
    var countScale = (diff.countMult || 1.0) * (bEf.hordeCountMult || 1.0);
    var minC = Math.max(2, Math.round(hc.minCount * countScale));
    var maxC = Math.max(minC + 1, Math.round(hc.maxCount * countScale));
    var count = minC + Math.floor(Math.random() * (maxC - minC + 1));

    var rankRef = (SL.core.dungeons && SL.core.dungeons.RANK_SCALES[rank]) ? SL.core.dungeons.RANK_SCALES[rank].mobHp : 60;
    var creatureFactor = Math.max(0.78, Math.min(1.32, (enemy.hp || rankRef) / Math.max(1, rankRef)));
    var unitHp = Math.max(12, Math.round(hc.unitHpBase * creatureFactor * hpM));
    if (adaptiveHpFloor > unitHp * count) {
      unitHp = Math.ceil(adaptiveHpFloor / Math.max(1, count));
    }
    var totalHp = count * unitHp;

    var hordeFactor = Math.max(1.0, count / Math.max(1, hc.minCount));
    var totalRewardMult = rewM * (0.85 + 0.35 * Math.sqrt(hordeFactor));

    enemy.isHorde = true;
    enemy.baseName = enemy.name;
    enemy.name = "Орда: " + enemy.name + " ×" + count;
    enemy.count = count;
    enemy.maxCount = count;
    enemy.unitHp = unitHp;
    enemy.hp = totalHp;
    enemy.maxHp = totalHp;
    enemy.baseAtk = Math.max(4, Math.round(enemy.atk * hc.atkPerRank * atkM * (0.90 + Math.min(0.28, count * 0.008))));
    enemy.atk = enemy.baseAtk;
    enemy.def = Math.max(1, Math.round(enemy.def * defM));
    enemy.exp = Math.max(12, Math.round(enemy.exp * totalRewardMult));
    enemy.gold = Math.max(8, Math.round(enemy.gold * totalRewardMult));
    enemy.stones = Math.max(1, Math.round(enemy.stones * (0.85 + 0.45 * Math.sqrt(hordeFactor)) * (1 + (rewM - 1) * 0.65)));
    enemy.diffPoiseMult = diff.poiseMult || 1.0;
    enemy.hardcorePoiseBonus = 1.12;
    return enemy;
  };

  // Смягчаем Фазу Ярости Босса (убираем нечестную -30% стену брони и мгновенный залп)
  var origEnemyTurn = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (c && c.mode === "gate" && e && e.hp > 0 && (c.isBoss || e.isMiniboss)) {
      if (!e.enragedPhase && (e.hp / Math.max(1, e.maxHp)) <= 0.45) {
        // Помечаем enragedPhase ДО вызова events_balance, чтобы сработала наша мягкая версия ярости!
        e.enragedPhase = true;
        e.enrageArmorTurns = 0;
        e.atk = Math.round(e.atk * 1.14);
        e.poise = Math.max(e.poise || 0, Math.round((e.maxPoise || 140) * 0.45));
        e.brokenTurns = 0;
        SL.ui.triggerShake();
        SL.ui.spawnFloatText("🔥 ЯРОСТЬ БОССА!", "#f59e0b");
        this.addCLog("warn", "🔥 ЯРОСТЬ (" + e.name + "): Босс ускоряется (Атака +14%, часть Стойки восстановлена)!");
      }
      e.enrageArmorTurns = 0;
    }
    return origEnemyTurn.call(this, extraCounter);
  };
})();

// ==========================================
// 2. УМНОЕ ЗЕЛЬЕ ВНУТРИ ВРАТ (ПЬЁТ ЛЮБОЕ ДОСТУПНОЕ ЛЕЧЕБНОЕ ЗЕЛЬЕ)
// ==========================================
SL.core.uiCombatHelper = {
  getBestHealPotionId: function(s) {
    if (!s || !s.inventory) return null;
    var order = ["p_hp_small", "p_hp_big", "p_full_kit", "p_hp_royal", "p_elixir_s"];
    for (var i = 0; i < order.length; i++) {
      if ((s.inventory[order[i]] || 0) > 0) return order[i];
    }
    return null;
  },

  countHealPotions: function(s) {
    if (!s || !s.inventory) return 0;
    return (s.inventory.p_hp_small || 0) + (s.inventory.p_hp_big || 0) +
           (s.inventory.p_full_kit || 0) + (s.inventory.p_hp_royal || 0) +
           (s.inventory.p_elixir_s || 0);
  },

  useAnyHealPotionInGate: function() {
    var s = SL.core.state.run;
    var pid = this.getBestHealPotionId(s);
    if (!pid) { SL.ui.toast("В сумке нет лечебных зелий!", "danger"); return; }
    SL.ui.useConsumable(pid);
  },

  renderInteractiveAllyCards: function(c) {
    if (!c || c.mode !== "gate" || !SL.core.combat.getActiveAllies) return "";
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    var squad = (g && Array.isArray(g.raidSquad)) ? g.raidSquad : [];
    if (!squad.length) return "";
    if (SL.core.compSkills) SL.core.compSkills.ensureCombatFields(c);

    var usedTurn = (c.allySkillUsedTurn === c.turn);
    var cards = squad.map(function(m) {
      var dead = (m.alive === false || m.fled);
      var hpP = dead ? 0 : Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100)));
      var rel = SL.core.compSkills ? SL.core.compSkills.getAllyRel(m) : 0;
      var ready = !dead && !usedTurn && SL.core.compSkills && SL.core.compSkills.hasReadySkill(c, m);
      var locked = m.isRandom || rel < 15;
      var badge = dead
        ? '<span class="pill pill-danger">' + (m.fled ? "🏃 Сбежал" : "☠ Пал") + '</span>'
        : (ready
          ? '<span class="pill pill-gold">⚡ НАВЫК</span>'
          : (locked
            ? '<span class="pill">🔒 Отн.15+</span>'
            : (usedTurn ? '<span class="pill">⏳ Ход</span>' : '<span class="pill">⏳ КД</span>')));

      var clickAttr = dead ? "" : ' onclick="SL.core.compSkills.openAllySkillModal(\'' + m.id + '\')"';
      return '<div class="ally-card-interactive ' + (dead ? "is-dead" : (ready ? "skill-ready" : "")) + '"' + clickAttr + '>' +
        '<div class="row-between" style="gap:4px;"><span class="ally-card-name">' + m.name.split(" ")[0] + '</span>' + badge + '</div>' +
        '<div class="ally-card-meta"><span>' + m.role + ' [' + m.rank + ']</span><span class="txt-mono">' + (dead ? "0" : m.hp) + '/' + m.maxHp + '</span></div>' +
        '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-hp" style="width:' + hpP + '%"></div></div>' +
      '</div>';
    }).join("");

    return '<div class="stack" style="gap:6px;">' +
      '<div class="row-between" style="font-size:11.5px;padding:0 2px;"><b class="txt-gold">👥 ОТРЯД (Нажми на бойца → Навык)</b><span class="txt-dim">' + (usedTurn ? "Приказ в ходу отдан" : "1 приказ/ход • бесплатно") + '</span></div>' +
      '<div class="ally-grid">' + cards + '</div>' +
    '</div>';
  }
};

// ==========================================
// 3. ПОЛНАЯ ПЕРЕРАБОТКА ЭКРАНА КОМНАТ ДАНЖА (viewGate 2.0)
// ==========================================
(function() {
  // Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.6.12";
    return s;
  };

  SL.ui.viewGate = function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!s || !g) return "";
    var cfg = SL.core.raid.getGateConfig(g.rank);
    var isBossNext = g.room >= g.roomsTotal;
    var mRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms : cfg.minibossRooms;
    var isMiniNext = !isBossNext && mRooms.indexOf(g.room) !== -1;
    var squad = Array.isArray(g.raidSquad) ? g.raidSquad : [];
    var aliveSquad = squad.filter(function(m) { return m.alive !== false && !m.fled; });
    var hasScout = SL.core.world.getPartyBonuses().hasScout;

    var hpP = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
    var mpP = Math.max(0, Math.min(100, Math.round((s.mp / Math.max(1, s.maxMp)) * 100)));
    var potCnt = SL.core.uiCombatHelper.countHealPotions(s);
    var tpCnt = s.inventory.p_teleport || 0;
    var healer = SL.core.compSkills ? SL.core.compSkills.getFieldHealer(g) : null;
    var healOnCd = healer && (typeof g.lastFieldHealRoom === "number" && (g.room - g.lastFieldHealRoom) < 2);

    var diffObj = (g.diffId && SL.core.dungeonDiff) ? SL.core.dungeonDiff.getById(g.diffId) : null;
    var depthLbl = (hasScout || isBossNext)
      ? ("Зал " + g.room + " из " + g.roomsTotal)
      : ("Зал " + g.room + " • Глубина: ???");

    var nextBtnLbl = isBossNext
      ? "☠ ВОЙТИ В ЗАЛ ФИНАЛЬНОГО БОССА"
      : (isMiniNext
        ? (hasScout ? "🔥 ЗАЛ ПРЕДБОССА (" + g.room + "/" + g.roomsTotal + ")" : "🔥 ИДТИ ВГЛУБЬ (Опасная аура!)")
        : (hasScout ? "▶ ИДТИ ДАЛЬШЕ (" + g.room + "/" + g.roomsTotal + ")" : "▶ ИДТИ ВГЛУБЬ (Зал " + g.room + ")"));
    var nextBtnCls = (isBossNext || isMiniNext) ? "btn-danger pulse-alert" : "btn-primary";

    // Биом и сложность
    var biomeInfoHtml = "";
    if (g.biomeId || diffObj) {
      biomeInfoHtml = '<div class="card stack" style="border-color:' + (g.isRed ? "var(--danger)" : "var(--accent)") + ';gap:5px;">' +
        (g.biomeId ? '<div class="row-between"><b style="font-size:14px;">' + g.biomeIcon + ' ' + g.biomeName + '</b>' + (diffObj ? '<span class="pill ' + diffObj.badgeCls + '">' + diffObj.label + '</span>' : '') + '</div>' : '') +
        (g.biomeEffectDesc ? '<div class="txt-dim">' + g.biomeEffectDesc + '</div>' : '') +
        (diffObj ? '<div class="row-between" style="font-size:12px;"><span class="txt-dim">Множитель наград разлома:</span><b class="txt-gold">×' + diffObj.rewardMult.toFixed(2) + '</b></div>' : '') +
      '</div>';
    }

    // Состав отряда с живыми HP-барами
    var squadCardsHtml = "";
    if (squad.length > 0) {
      var shareP = SL.core.world.getPartyLootSharePct();
      var cards = squad.map(function(m) {
        var dead = (m.alive === false || m.fled);
        var mHpP = dead ? 0 : Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100)));
        return '<div class="ally-card-interactive ' + (dead ? "is-dead" : "") + '" style="cursor:default;">' +
          '<div class="row-between"><span class="ally-card-name">' + (dead ? "☠ " : "") + m.name.split(" ")[0] + '</span><span class="pill ' + (m.isRandom ? "pill-gold" : "") + '">' + m.rank + '</span></div>' +
          '<div class="ally-card-meta"><span>' + m.role + '</span><span class="txt-mono">' + (dead ? "0" : m.hp) + '/' + m.maxHp + '</span></div>' +
          '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-hp" style="width:' + mHpP + '%"></div></div>' +
        '</div>';
      }).join("");
      squadCardsHtml = '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 👥 СОСТАВ РЕЙДА: ' + (1 + aliveSquad.length) + '/' + (1 + squad.length) + ' ]</span><span class="pill pill-gold">Доля: ' + shareP + '%</span></div>' +
        '<div class="ally-grid">' + cards + '</div>' +
      '</div>';
    }

    return '<div class="main-content" style="padding-bottom:28px;">' +
      this.renderBanner(
        g.isRed ? "gate_boss.jpg" : "gate_blue.jpg",
        g.isRed ? "red" : "blue",
        (g.isRed ? "🚨 КРАСНЫЕ ВРАТА • " : "ВРАТА • ") + g.rank + "-РАНГ",
        "Район " + g.district,
        depthLbl + " • Бойцов: " + (1 + aliveSquad.length) + "/8"
      ) +
      '<div class="sys-panel pad stack">' +
        '<div class="gate-stats-strip">' +
          '<div class="gate-stat-pill"><div class="gate-stat-lbl">HP ГЕРОЯ</div><div class="gate-stat-val txt-danger">' + s.hp + '/' + s.maxHp + '</div><div class="bar-wrap" style="height:5px;margin-top:4px;"><div class="bar-fill bar-hp" style="width:' + hpP + '%"></div></div></div>' +
          '<div class="gate-stat-pill"><div class="gate-stat-lbl">MP ГЕРОЯ</div><div class="gate-stat-val txt-accent">' + s.mp + '/' + s.maxMp + '</div><div class="bar-wrap" style="height:5px;margin-top:4px;"><div class="bar-fill bar-mp" style="width:' + mpP + '%"></div></div></div>' +
          '<div class="gate-stat-pill"><div class="gate-stat-lbl">ДОБЫЧА</div><div class="gate-stat-val txt-gold">🪙' + g.lootGold + '</div><div style="font-size:11px;color:#cbd5e1;font-weight:800;">◆ ' + g.lootStones + ' камн.</div></div>' +
        '</div>' +
        biomeInfoHtml +
        '<div class="card" style="font-size:13.5px;line-height:1.48;border-color:rgba(56,189,248,0.35);">' + g.roomText + '</div>' +
        '<button class="btn gate-cta-btn ' + nextBtnCls + '" onclick="SL.core.world.exploreGateRoom()">' + nextBtnLbl + '</button>' +
        '<div class="action-tile-grid">' +
          '<button class="action-tile ' + (potCnt > 0 ? "tile-green" : "") + '" ' + (potCnt <= 0 ? "disabled" : "") + ' onclick="SL.core.uiCombatHelper.useAnyHealPotionInGate()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🧪</span><span class="action-tile-tag">' + potCnt + ' шт.</span></div>' +
            '<div class="action-tile-title">Выпить зелье</div>' +
            '<div class="action-tile-sub">' + (potCnt > 0 ? "Восстановить HP" : "Зелья кончились") + '</div>' +
          '</button>' +
          (healer
            ? '<button class="action-tile ' + (healOnCd ? "" : "tile-blue") + '" ' + (healOnCd ? "disabled" : "") + ' onclick="SL.core.compSkills.castFieldHeal()">' +
                '<div class="action-tile-top"><span class="action-tile-ico">✚</span><span class="action-tile-tag">' + (healOnCd ? "КД " + (2 - (g.room - g.lastFieldHealRoom)) + " з." : "Готов") + '</span></div>' +
                '<div class="action-tile-title">Полевой хил</div>' +
                '<div class="action-tile-sub">' + healer.name.split(" ")[0] + ' лечит отряд</div>' +
              '</button>'
            : (tpCnt > 0
              ? '<button class="action-tile tile-violet" onclick="SL.ui.useConsumable(\'p_teleport\')">' +
                  '<div class="action-tile-top"><span class="action-tile-ico">🌀</span><span class="action-tile-tag">' + tpCnt + ' шт.</span></div>' +
                  '<div class="action-tile-title">Телепорт</div>' +
                  '<div class="action-tile-sub">Выход с лутом</div>' +
                '</button>'
              : '<button class="action-tile ' + (g.isRed ? "tile-danger" : "") + '" ' + (g.isRed ? "disabled" : "") + ' onclick="SL.core.world.leaveGateEarly()">' +
                  '<div class="action-tile-top"><span class="action-tile-ico">' + (g.isRed ? "🔒" : "↩️") + '</span><span class="action-tile-tag">' + (g.isRed ? "Ловушка" : "Выход") + '</span></div>' +
                  '<div class="action-tile-title">' + (g.isRed ? "Запечатано" : "Отступить") + '</div>' +
                  '<div class="action-tile-sub">' + (g.isRed ? "Убей Босса!" : "Забрать долю лута") + '</div>' +
                '</button>')) +
        '</div>' +
        ((healer && tpCnt > 0) ? '<button class="btn btn-violet" onclick="SL.ui.useConsumable(\'p_teleport\')">🌀 Камень Возврата — мгновенный выход с добычей (' + tpCnt + ')</button>' : '') +
        ((healer || tpCnt > 0) ? '<button class="btn btn-ghost" ' + (g.isRed ? "disabled" : "") + ' onclick="SL.core.world.leaveGateEarly()">' + (g.isRed ? "🔒 ВЫХОД ЗАПЕЧАТАН (КРАСНЫЕ ВРАТА)" : "↩ Отступить из Врат с добычей") + '</button>' : '') +
      '</div>' +
      squadCardsHtml +
    '</div>';
  };

  // ==========================================
  // 4. УЛУЧШЕНИЕ ЭКРАНА БОЯ (viewCombat 2.0):
  // - Интерактивные кликабельные карточки союзников (заменяют дублирующую панель + старую сетку!)
  // - Крупные 2-строчные тактические плитки ударов!
  // - Компактный скроллируемый лог боя!
  // ==========================================
  var origViewCombat = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return html;

    // 1. Заменяем дублирующуюся панель «НАВЫКИ КОМПАНЬОНОВ» + старую «.ally-grid» на ЕДИНУЮ интерактивную сетку карточек бойцов!
    if (c.mode === "gate") {
      var unifiedAllies = SL.core.uiCombatHelper.renderInteractiveAllyCards(c);
      if (unifiedAllies) {
        // Удаляем старую панель кнопок компаньонов из companion_skills.js
        html = html.replace(/<div class="card stack" style="padding:6px 8px;border-color:rgba\(251,191,36,0\.5\);background:rgba\(251,191,36,0\.06\);">[\s\S]*?<\/div><\/div>/, "");
        // Заменяем старый .ally-grid на интерактивные карточки
        var agIdx = html.indexOf('<div class="ally-grid">');
        if (agIdx !== -1) {
          // Ищем конец блока .ally-grid (закрывается перед следующим крупным блоком — обычно <div class="log-box" или <div class="grid-2")
          var endLog = html.indexOf('<div class="log-box"', agIdx);
          var endGrid = html.indexOf('<div class="grid-2"', agIdx);
          var cutPos = (endLog !== -1 && (endGrid === -1 || endLog < endGrid)) ? endLog : endGrid;
          if (cutPos !== -1) {
            html = html.slice(0, agIdx) + unifiedAllies + html.slice(cutPos);
          }
        }
      }
    }

    // 2. Компактный класс для лога боя (чтобы кнопки ударов всегда были рядом без скролла!)
    html = html.replace('<div class="log-box">', '<div class="log-box combat-log-compact">');

    // 3. Превращаем 4 базовые кнопки боя в крупные 2-строчные интерактивные боевые плитки!
    var potCnt = SL.core.uiCombatHelper.countHealPotions(s);
    html = html.replace(
      /<button class="btn btn-primary" onclick="SL\.core\.combat\.playerAction\('attack'\)">.*?<\/button>/,
      '<button class="combat-tile ct-atk" onclick="SL.core.combat.playerAction(\'attack\')"><span class="combat-tile-main">⚔️ Быстрый удар</span><span class="combat-tile-sub">100% точность • +Импульс</span></button>'
    );
    html = html.replace(
      /<button class="btn btn-danger" onclick="SL\.core\.combat\.playerAction\('heavy'\)">.*?<\/button>/,
      '<button class="combat-tile ct-heavy" onclick="SL.core.combat.playerAction(\'heavy\')"><span class="combat-tile-main">💥 Силовой удар</span><span class="combat-tile-sub">×1.5 урона • Пробой Стойки</span></button>'
    );
    html = html.replace(
      /<button class="btn" onclick="SL\.core\.combat\.playerAction\('guard'\)">.*?<\/button>/,
      '<button class="combat-tile ct-guard" onclick="SL.core.combat.playerAction(\'guard\')"><span class="combat-tile-main">🛡 Защита / Контр</span><span class="combat-tile-sub">-60% урона • +7 MP</span></button>'
    );
    html = html.replace(
      /<button class="btn btn-gold" (disabled )?onclick="SL\.core\.combat\.playerAction\('potion'\)">.*?<\/button>/,
      '<button class="combat-tile ct-heal" ' + (potCnt <= 0 ? 'disabled ' : '') + 'onclick="SL.core.combat.playerAction(\'potion\')"><span class="combat-tile-main">🧪 Зелье (' + potCnt + ')</span><span class="combat-tile-sub">' + (potCnt > 0 ? 'Мгновенное лечение' : 'Зелья кончились') + '</span></button>'
    );

    // 4. Крупная полоса HP врага
    html = html.replace('class="bar-wrap" style="height:10px;"', 'class="bar-wrap combat-hp-bar-lg"');

    return html;
  };

  // Подзаголовок Главного Меню v0.6.12
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.11 (UI 1/3) • Премиум-Интерфейс, Крупные Плитки и Авто-Еда в Сеуле",
      "v0.6.12 (UI 2/3) • Боевой UI 2.0, Экран Данжа и Сбалансированные Врата"
    );
  };
})();


// ==========================================
// 5. ФИКС СТРОЯ (ТЫЛ/АВАНГАРД СОХРАНЯЕТСЯ МЕЖДУ БОЯМИ),
// ВЫБОР ЛЮБЫХ ЗЕЛИЙ В БОЮ (HP/MP/БИНТЫ/ЭЛИКСИРЫ) И ЛИПКАЯ ШАПКА БОЯ!
// ==========================================
SL.core.combatUX = {
  ensureFields: function(s) {
    if (!s) return;
    if (s.preferredLine !== "rear" && s.preferredLine !== "vanguard") s.preferredLine = "vanguard";
    if (!s.preferredOrder) s.preferredOrder = "balanced";
  },

  syncLinePreference: function(s, c) {
    if (!s || !c) return;
    this.ensureFields(s);
    if (!c._lineInitialized) {
      // Новый бой: применяем сохранённую позицию игрока (Тыл или Авангард) и приказ!
      c.playerLine = s.preferredLine;
      if (c.mode === "gate" && s.preferredOrder) c.order = s.preferredOrder;
      c._lineInitialized = true;
    } else {
      // Игрок переключил линию или приказ во время боя — запоминаем для всех следующих боёв!
      if (c.playerLine === "rear" || c.playerLine === "vanguard") {
        if (s.preferredLine !== c.playerLine) {
          s.preferredLine = c.playerLine;
          SL.core.state.saveRun();
        }
      }
      if (c.mode === "gate" && c.order && s.preferredOrder !== c.order) {
        s.preferredOrder = c.order;
        SL.core.state.saveRun();
      }
    }
  },

  getUsableConsumables: function(s, inCombat) {
    if (!s || !s.inventory) return [];
    var all = (SL.data && SL.data.items && Array.isArray(SL.data.items.consumables)) ? SL.data.items.consumables : [];
    var out = [];
    all.forEach(function(item) {
      var qty = s.inventory[item.id] || 0;
      if (qty <= 0) return;
      // Камень Возврата доступен только внутри Врат
      if (item.escapeGate && !s.currentGate) return;
      // Сыворотка Берсерка — только в бою
      if (item.id === "p_berserk_serum" && !inCombat) return;
      out.push({ item: item, qty: qty });
    });
    return out;
  },

  countAllUsable: function(s, inCombat) {
    var list = this.getUsableConsumables(s, inCombat);
    var sum = 0;
    list.forEach(function(x) { sum += x.qty; });
    return sum;
  },

  getPotionVisual: function(item) {
    if (item.id === "p_berserk_serum") return { ico: "💉", cls: "pot-special", btnCls: "btn-danger" };
    if (item.escapeGate) return { ico: "🌀", cls: "pot-special", btnCls: "btn-violet" };
    if ((item.healMp || item.healMpPct) && !(item.healHp || item.healHpPct)) return { ico: "💧", cls: "pot-mp", btnCls: "btn-primary" };
    if (item.healHp || item.healHpPct) return { ico: "❤️", cls: "pot-hp", btnCls: "btn-success-ui" };
    if (item.cureInjury || item.cureAllInjuries) return { ico: "🩹", cls: "pot-hp", btnCls: "btn-gold" };
    return { ico: "⚡", cls: "pot-special", btnCls: "btn-gold" };
  },

  openPotionModal: function(inCombat) {
    var s = SL.core.state.run;
    if (!s) return;
    var c = s.combat;
    var list = this.getUsableConsumables(s, !!inCombat);

    var rows = !list.length
      ? '<div class="card txt-dim" style="text-align:center;">В сумке нет доступных зелий и препаратов! Купи их во вкладке «🛍 Рынок».</div>'
      : list.map(function(entry) {
        var it = entry.item;
        var vis = SL.core.combatUX.getPotionVisual(it);
        var alreadyBerserk = (it.id === "p_berserk_serum" && c && c.berserkActive);
        return '<div class="potion-pick-card ' + vis.cls + '">' +
          '<div style="flex:1;min-width:0;">' +
            '<div style="font-size:14px;font-weight:900;">' + vis.ico + ' ' + it.name + ' <span class="pill pill-gold">×' + entry.qty + '</span></div>' +
            '<div class="txt-dim" style="margin-top:3px;">' + it.desc + '</div>' +
          '</div>' +
          '<button class="btn ' + vis.btnCls + '" style="width:auto;min-width:96px;min-height:44px;padding:8px 12px;font-size:13px;" ' + (alreadyBerserk ? "disabled" : "") + ' onclick="SL.core.combatUX.useSelectedPotion(\'' + it.id + '\',' + (inCombat ? "true" : "false") + ')">' +
            (alreadyBerserk ? "Активно" : "Выпить") +
          '</button>' +
        '</div>';
      }).join("");

    var injTxt = (s.injuries && s.injuries.length) ? '<div class="txt-danger" style="font-size:12px;">⚠ Травмы: <b>' + s.injuries.join(", ") + '</b></div>' : '';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🧪 СУМКА ЗЕЛИЙ И ПРЕПАРАТОВ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:12.5px;">' +
          '<span>HP: <b class="txt-danger">' + s.hp + '/' + s.maxHp + '</b></span>' +
          '<span>MP: <b class="txt-accent">' + s.mp + '/' + s.maxMp + '</b></span>' +
          '<span>Уст.: <b class="txt-gold">' + s.fatigue + '%</b></span>' +
        '</div>' +
        injTxt +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  },

  useSelectedPotion: function(itemId, inCombat) {
    var s = SL.core.state.run;
    if (!s || (s.inventory[itemId] || 0) <= 0) {
      SL.ui.toast("Это зелье закончилось!", "danger");
      return;
    }
    var item = (SL.data.items.consumables || []).find(function(x) { return x.id === itemId; });
    if (!item) return;

    SL.ui.closeModal();

    // Вне боя (экран комнат данжа) — стандартное применение без вражеского хода
    if (!inCombat || !s.combat) {
      SL.ui.useConsumable(itemId);
      return;
    }

    var c = s.combat, e = c.enemy;

    // 1. Сыворотка Берсерка (не тратит ход)
    if (item.id === "p_berserk_serum") {
      SL.core.combat.playerAction("berserk_serum");
      return;
    }

    // 2. Камень Возврата (телепорт из Врат прямо из боя!)
    if (item.escapeGate) {
      SL.ui.useConsumable(itemId);
      return;
    }

    // 3. Применение любого зелья (HP / MP / Энергия / Бинт / Эликсир) в бою!
    s.inventory[itemId] -= 1;
    c.guarding = false;
    c.shieldPct = 0;

    var effectsLog = [];
    var floatTxt = "";
    var floatColor = "#10b981";

    var hpGain = 0;
    if (item.healHp) hpGain += item.healHp;
    if (item.healHpPct) hpGain += Math.floor(s.maxHp * item.healHpPct);
    if (hpGain > 0) {
      s.hp = Math.min(s.maxHp, s.hp + hpGain);
      effectsLog.push("+" + hpGain + " HP");
      floatTxt = "+" + hpGain + " HP";
      floatColor = "#10b981";
    }

    var mpGain = 0;
    if (item.healMp) mpGain += item.healMp;
    if (item.healMpPct) mpGain += Math.floor(s.maxMp * item.healMpPct);
    if (mpGain > 0) {
      s.mp = Math.min(s.maxMp, s.mp + mpGain);
      effectsLog.push("+" + mpGain + " MP");
      if (!floatTxt) { floatTxt = "+" + mpGain + " MP"; floatColor = "#38bdf8"; }
      else floatTxt += " +" + mpGain + " MP";
    }

    if (item.fatDelta) {
      s.fatigue = Math.max(0, Math.min(100, s.fatigue + item.fatDelta));
      effectsLog.push((item.fatDelta > 0 ? "+" : "") + item.fatDelta + "% уст.");
      if (!floatTxt) { floatTxt = item.fatDelta + "% УСТ."; floatColor = "#fbbf24"; }
    }

    if (item.hunger) {
      s.hunger = Math.min(100, s.hunger + item.hunger);
      effectsLog.push("+" + item.hunger + "% сыт.");
    }

    if (item.cureAllInjuries) {
      if (s.injuries.length > 0) effectsLog.push("все травмы сняты");
      s.injuries = [];
      if (!floatTxt) { floatTxt = "🩹 ОЧИЩЕНО!"; floatColor = "#10b981"; }
    } else if (item.cureInjury && s.injuries.length > 0) {
      var cured = s.injuries.shift();
      effectsLog.push("снято: " + cured);
      if (!floatTxt) { floatTxt = "🩹 " + cured; floatColor = "#10b981"; }
    }

    SL.ui.spawnFloatText(floatTxt || item.name, floatColor);
    SL.core.combat.addCLog("good", "🧪 " + item.name + (effectsLog.length ? " (" + effectsLog.join(", ") + ")" : "") + "!");

    // Тик кровотечения цели -> ход отряда -> ход врага
    if (e && e.hp > 0 && e.bleedTurns > 0) {
      var dot = Math.max(4, Math.floor(e.maxHp * 0.06));
      e.hp -= dot; e.bleedTurns -= 1;
      SL.core.combat.addCLog("warn", "Кровотечение цели: -" + dot + " HP.");
    }
    if (e && e.isHorde) SL.core.combat.syncHordeState(e);
    if (e && e.hp <= 0) { SL.core.combat.onVictory(); return; }

    if (c.mode === "gate" && SL.core.combat.alliesTurn) {
      SL.core.combat.alliesTurn();
      if (e && e.hp <= 0) { SL.core.combat.onVictory(); return; }
    }
    SL.core.combat.enemyTurn(false);
  },

  renderStickyCombatHud: function(s, c) {
    var e = c.enemy;
    var eHp = Math.max(0, e.hp);
    var eMax = Math.max(1, e.maxHp);
    var eP = Math.max(0, Math.min(100, Math.round((eHp / eMax) * 100)));
    var poiseMax = Math.max(1, e.maxPoise || 120);
    var poiseCur = e.brokenTurns > 0 ? 0 : Math.max(0, e.poise || 0);
    var poiseP = Math.max(0, Math.min(100, Math.round((poiseCur / poiseMax) * 100)));
    var pP = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
    var mP = Math.max(0, Math.min(100, Math.round((s.mp / Math.max(1, s.maxMp)) * 100)));
    var mom = Math.max(0, Math.min(100, Math.round(c.momentum || 0)));
    var lineBadge = c.playerLine === "rear"
      ? '<span class="pill" style="font-size:10px;padding:2px 6px;">🛡 Тыл</span>'
      : '<span class="pill pill-gold" style="font-size:10px;padding:2px 6px;">⚔️ Аванг.</span>';

    var statusBadges = "";
    if (e.charging) statusBadges += '<span class="pill pill-danger pulse-alert" style="font-size:10px;padding:2px 6px;">⚠ УЛЬТА!</span>';
    if (e.brokenTurns > 0) statusBadges += '<span class="pill pill-gold" style="font-size:10px;padding:2px 6px;">⚡ ПРОБИТ</span>';
    if (e.stunned) statusBadges += '<span class="pill" style="font-size:10px;padding:2px 6px;">❄️ СТАН</span>';
    if (e.bleedTurns > 0) statusBadges += '<span style="font-size:11px;">🩸</span>';

    var hordeStrip = e.isHorde
      ? '<div class="csh-horde-strip"><span>👹 Орда: <b>' + e.count + ' / ' + e.maxCount + '</b> живых</span><span>' + (e.unitHp || 0).toLocaleString("ru-RU") + ' HP/шт • АТК ' + e.atk + '</span></div>'
      : '';

    return '<div class="combat-sticky-hud ' + (e.charging ? "is-charging" : "") + '">' +
      '<div class="csh-top">' +
        '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' +
          '<span class="rank-badge rank-' + (e.rank || "E") + '" style="height:20px;min-width:20px;font-size:10.5px;">' + (e.rank || "E") + '</span>' +
          '<span class="csh-enemy-name">' + (e.isHorde ? (e.baseName || e.name) : e.name) + '</span>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">' + statusBadges + '<span class="txt-mono txt-dim" style="font-size:10.5px;">Х' + (c.turn || 1) + '</span></div>' +
      '</div>' +
      hordeStrip +
      '<div class="csh-bars-row">' +
        '<div>' +
          '<div class="csh-mini-lbl"><span class="txt-danger">HP ВРАГА (' + eP + '%)</span><span class="txt-mono">' + eHp.toLocaleString("ru-RU") + '/' + eMax.toLocaleString("ru-RU") + '</span></div>' +
          '<div class="bar-wrap" style="height:9px;"><div class="bar-fill bar-enemy" style="width:' + eP + '%"></div></div>' +
        '</div>' +
        '<div>' +
          '<div class="csh-mini-lbl"><span class="txt-gold">' + (e.brokenTurns > 0 ? "СЛОМАН!" : "СТОЙКА") + '</span><span class="txt-mono">' + poiseCur + '</span></div>' +
          '<div class="bar-wrap" style="height:9px;"><div class="bar-fill bar-poise" style="width:' + poiseP + '%"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="csh-hero-row">' +
        '<div>' +
          '<div class="csh-mini-lbl"><span>❤️ HP</span><span class="txt-mono">' + s.hp + '/' + s.maxHp + '</span></div>' +
          '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-hp" style="width:' + pP + '%"></div></div>' +
        '</div>' +
        '<div>' +
          '<div class="csh-mini-lbl"><span>💧 MP</span><span class="txt-mono">' + s.mp + '/' + s.maxMp + '</span></div>' +
          '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-mp" style="width:' + mP + '%"></div></div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px;">' +
          lineBadge +
          '<span class="txt-mono txt-accent" style="font-size:10px;font-weight:800;">⚡ ' + mom + '%</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
};

(function() {
  // 1. Миграция preferredLine / preferredOrder
  var origMigUX = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMigUX.call(this, raw);
    SL.core.combatUX.ensureFields(s);
    return s;
  };

  // 2. Авто-перехват ЛЮБОЙ функции смены линии/приказа на SL.core.combat
  Object.keys(SL.core.combat).forEach(function(fnName) {
    if (typeof SL.core.combat[fnName] !== "function") return;
    if (/line|order/i.test(fnName)) {
      var origFn = SL.core.combat[fnName];
      SL.core.combat[fnName] = function() {
        var r = origFn.apply(this, arguments);
        var s = SL.core.state.run;
        if (s && s.combat) {
          s.combat._lineInitialized = true;
          SL.core.combatUX.syncLinePreference(s, s.combat);
        }
        return r;
      };
    }
  });

  // 3. При старте боя (любого!) — сразу применяем сохранённый строй (Тыл / Авангард)!
  var origStartUX = SL.core.combat.start;
  SL.core.combat.start = function(template, isBoss) {
    origStartUX.call(this, template, isBoss);
    var s = SL.core.state.run;
    if (s && s.combat) {
      SL.core.combatUX.syncLinePreference(s, s.combat);
      SL.core.state.saveRun();
    }
  };

  var origStartHUX = SL.core.combat.startHunterBattle;
  SL.core.combat.startHunterBattle = function(hunterId, lethal) {
    origStartHUX.call(this, hunterId, lethal);
    var s = SL.core.state.run;
    if (s && s.combat) {
      SL.core.combatUX.syncLinePreference(s, s.combat);
      SL.core.state.saveRun();
    }
  };

  // 4. Кнопка «Выпить зелье» в viewGate теперь открывает полную Сумку Зелий (HP/MP/Бинты/Эликсиры)!
  SL.core.uiCombatHelper.useAnyHealPotionInGate = function() {
    SL.core.combatUX.openPotionModal(false);
  };

  var origGateUX = SL.ui.viewGate;
  SL.ui.viewGate = function() {
    var html = origGateUX.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    var allCnt = SL.core.combatUX.countAllUsable(s, false);
    if (allCnt > 0) {
      html = html.replace(
        /<button class="action-tile[^"]*"[^>]*onclick="SL\.core\.uiCombatHelper\.useAnyHealPotionInGate\(\)">[\s\S]*?<\/button>/,
        '<button class="action-tile tile-green" onclick="SL.core.combatUX.openPotionModal(false)">' +
          '<div class="action-tile-top"><span class="action-tile-ico">🧪</span><span class="action-tile-tag">' + allCnt + ' шт.</span></div>' +
          '<div class="action-tile-title">Зелья / Сумка</div>' +
          '<div class="action-tile-sub">HP, MP, бинты, эликсиры</div>' +
        '</button>'
      );
    }
    return html;
  };

  // 5. Интеграция в viewCombat:
  // - Синхронизация строя (Тыл/Авангард)
  // - Липкая шапка боя (.combat-sticky-hud) сверху экрана (следует за скроллом!)
  // - Кнопка 🧪 Зелья открывает модалку выбора ЛЮБЫХ зелий (HP, MP, бинты, эликсиры, сыворотка, телепорт)!
  var origViewCombatUX = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c) {
      SL.core.combatUX.syncLinePreference(s, c);
    }
    var html = origViewCombatUX.call(this);
    if (!s || !c || !c.enemy) return html;

    // Заменяем кнопку зелья в бою на открытие модалки выбора всех зелий!
    var usableCnt = SL.core.combatUX.countAllUsable(s, true);
    html = html.replace(
      /<button class="combat-tile ct-heal"[^>]*onclick="SL\.core\.combat\.playerAction\('potion'\)">[\s\S]*?<\/button>/,
      '<button class="combat-tile ct-heal" ' + (usableCnt <= 0 ? 'disabled ' : '') + 'onclick="SL.core.combatUX.openPotionModal(true)"><span class="combat-tile-main">🧪 Зелья (' + usableCnt + ')</span><span class="combat-tile-sub">' + (usableCnt > 0 ? 'Выбор: HP, MP, бинты...' : 'Сумка пуста') + '</span></button>'
    );

    // Добавляем липкую шапку боя прямо перед .main-content!
    var stickyHud = SL.core.combatUX.renderStickyCombatHud(s, c);
    return stickyHud + html;
  };

  // 6. Автоматическая подстройка отступа .main-content под .combat-sticky-hud после каждого render()
  var origRenderUX = SL.ui.render;
  SL.ui.render = function() {
    var s = SL.core.state.run;
    if (s && s.combat && s.combat._lineInitialized) {
      SL.core.combatUX.syncLinePreference(s, s.combat);
    }
    origRenderUX.call(this);
    var cHud = document.querySelector(".combat-sticky-hud");
    var cMain = document.querySelector(".combat-sticky-hud + .main-content");
    if (cHud && cMain && cHud.offsetHeight > 40) {
      cMain.style.setProperty("padding-top", (cHud.offsetHeight + 10) + "px", "important");
    }
  };
})();
