window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БОЁВКА 3.0 — ЭТАП 3 (v0.7.8): ЖИВОЙ ОТРЯД, УМНЫЕ БОССЫ, ГРАНАТЫ И MVP!
// № 17. Парные Командные Ульты (Link Attack при 100% Импульса — выбор напарника)
// № 18. Окно спасения павшего союзника (🩸 ПРИ СМЕРТИ • 2 хода, +15 Отн. за спасение!)
// № 19. Наглядный перехват Танка (🛡 АГРО -32% урона по игроку)
// № 20. Боевые ассисты по триггерам (Ассасин на Крит, Маг на Слом Стойки, Стрелок на Метку)
// № 21. Шкала Боевого Духа отряда (Мораль 0–100%)
// № 22. Стихийные реакции (🔥 Ожог от Мага → 💥 Детонация пламени +35% от удара игрока)
// № 23. Индивидуальный приказ каждому союзнику (⚔️ Атака / 🛡 Защита / ⚡ Копить КД и Импульс)
// № 31. Свита Босса и выбор цели тапом (Шаман-Целитель / Щитовик Свиты)
// № 32. Многофазные механики Боссов (60% Магический кокон / Контрстойка, 30% Токсичная волна)
// № 33. Паника остатка Орды (🏳 Принудить к сдаче при ≤25% и ≤3 врагах)
// № 34. Элитные аффиксы монстров (🩸 Вампирик / ⚡ Двойной удар / 🛡 Каменная кожа / 💥 Взрывной)
// № 35. 4 Боевых Инструмента без MP (Ослепляющая / Разрыв брони / Осколочная / Руна очищения)
// № 36. Бонус изучения Бестиария (3+/8+/15+ убийств вида)
// № 38. Послебоевая карточка MVP (★ MVP боя получает +3 Отн., полная статистика боя!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.8";
}

// ==========================================
// 1. ДОБАВЛЯЕМ 4 БОЕВЫХ ИНСТРУМЕНТА (ГРАНАТЫ) В МАГАЗИН РАСХОДНИКОВ
// ==========================================
(function() {
  if (SL.data && SL.data.items && Array.isArray(SL.data.items.consumables)) {
    var grenades = [
      { id: "g_flash",   name: "🌫 Ослепляющая граната",  price: 18000, isCombatTool: true, desc: "Бой (0 MP): Ослепление врага (2 х., 40% промах) и -25 Стойки!" },
      { id: "g_shred",   name: "💣 Бомба Разрыва Брони",  price: 24000, isCombatTool: true, desc: "Бой (0 MP): Пробой брони Ур.2 (-55% защ. на 3 х.) + урон!" },
      { id: "g_frag",    name: "💥 Осколочная граната",   price: 22000, isCombatTool: true, desc: "Бой (0 MP): AOE взрыв по Орде и Свите Босса + 🩸 Кровоток!" },
      { id: "g_cleanse", name: "✨ Руна Очищения",        price: 20000, isCombatTool: true, desc: "Бой (0 MP): Снимает ВСЕ травмы, снимает Кокон/Контрстойку босса, +15% Морали!" }
    ];
    grenades.forEach(function(gr) {
      if (!SL.data.items.consumables.some(function(x) { return x.id === gr.id; })) {
        SL.data.items.consumables.push(gr);
      }
    });
  }
})();

SL.core.combatSquadBoss = {
  AFFIXES: [
    { id: "vampiric",    ico: "🩸", name: "Вампирик",      desc: "Лечится на 35% от нанесённого урона" },
    { id: "double_hit",  ico: "⚡", name: "Двойной удар",  desc: "Атакует дважды (по 62% урона)" },
    { id: "stone_skin",  ico: "🛡", name: "Каменная кожа", desc: "Поглощает 70% первого полученного удара" },
    { id: "volatile",    ico: "💥", name: "Взрывной",      desc: "Взрывается при гибели (-10% HP герою, если не добить Казнью/Магией)" }
  ],

  LINK_ULTS: {
    tank:     { ico: "🛡", name: "Эгида Прорыва",     desc: "Сокрушительный удар (×2.8) + Щит -65% на ход + лечение отряда (+25% HP)!" },
    mage:     { ico: "☄️", name: "Стихийный Коллапс", desc: "AOE-шторм (×3.0, по Ордам ×2.6!), вешает 🔥 Ожог и ⚡ Шок (2 х.)!" },
    assassin: { ico: "🗡", name: "Двойная Казнь",     desc: "Чистый крит в обход брони (×3.4) + 2 стака Кровотока (🩸×2)!" },
    healer:   { ico: "✨", name: "Восход Феникса",    desc: "Удар светом (×2.2), поднимает павших напарников, снимает травмы, +40% HP всем!" },
    ranger:   { ico: "🏹", name: "Метка Приговора",   desc: "Залп (×2.7, AOE ×2.0) + 🎯 Метка (3 х.) + Пробой брони Ур.2!" },
    fighter:  { ico: "⚔️", name: "Сокрушение Титана", desc: "Разлом (×3.2) + мгновенный слом 100% Стойки и Оглушение!" },
    scout:    { ico: "💎", name: "Золотая Засада",    desc: "Удар (×2.5) + Оглушение + ×1.5 Золота с цели + 🌫 Ослепление!" }
  },

  ensurePlayerFields: function(s) {
    if (!s) return;
    if (!s.creatureKills || typeof s.creatureKills !== "object") s.creatureKills = {};
  },

  ensureCombatMeta: function(s, c) {
    if (!s || !c || !c.enemy) return null;
    this.ensurePlayerFields(s);
    if (!c.sb) {
      var e = c.enemy;
      var g = s.currentGate;
      var diffId = (g && g.diffId) ? g.diffId : "normal";

      // 1. Элитные аффиксы в Тяжёлых / Смертельных / Супер-Тяжёлых Вратах!
      var affixes = [];
      if (c.mode === "gate" && !g.isCrisis) {
        var affCnt = diffId === "super_hard" ? 2 : (diffId === "deadly" ? 1 : (diffId === "hard" && Math.random() < 0.55 ? 1 : 0));
        var pool = this.AFFIXES.slice();
        for (var i = 0; i < affCnt && pool.length; i++) {
          var pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
          affixes.push(Object.assign({}, pick, { shieldReady: pick.id === "stone_skin" }));
        }
      }

      // 2. Свита Босса (у Боссов D+ и Предбоссов C+ во Вратах!)
      var minions = [];
      var rIdx = SL.core.state.getRankIndex(e.rank || "E");
      if (c.mode === "gate" && ((c.isBoss && rIdx >= 1) || (e.isMiniboss && rIdx >= 2))) {
        var mHp = Math.max(45, Math.round(e.maxHp * 0.24));
        minions.push({
          id: "min_shaman", ico: "🧙", name: "Шаман Свиты", role: "healer",
          hp: mHp, maxHp: mHp, atk: Math.max(8, Math.round(e.atk * 0.40)), alive: true,
          desc: "Лечит Босса каждый ход (+7% maxHP)"
        });
        if (c.isBoss && rIdx >= 3) {
          var sHp = Math.max(60, Math.round(e.maxHp * 0.28));
          minions.push({
            id: "min_guard", ico: "🛡", name: "Щитовик Свиты", role: "tank",
            hp: sHp, maxHp: sHp, atk: Math.max(10, Math.round(e.atk * 0.45)), alive: true,
            desc: "Снижает урон по Боссу на -25%"
          });
        }
      }

      // 3. Бонус изучения из Бестиария (по creatureId или baseName)
      var studyKey = e.creatureId || e.baseName || e.name;
      var killsCnt = s.creatureKills[studyKey] || 0;
      var studyTier = killsCnt >= 15 ? { dmgPct: 18, dodgeAdd: 10, lbl: "Мастер (" + killsCnt + ")" }
        : (killsCnt >= 8 ? { dmgPct: 12, dodgeAdd: 6, lbl: "Знаток (" + killsCnt + ")" }
        : (killsCnt >= 3 ? { dmgPct: 6, dodgeAdd: 0, lbl: "Изучен (" + killsCnt + ")" } : null));

      c.sb = {
        morale: 55,           // Боевой дух отряда (0..100%)
        burnTurns: 0,         // 🔥 Ожог от Мага → Детонация +35% от твоего физ. удара!
        targetId: "boss",     // "boss" | minion.id
        minions: minions,
        affixes: affixes,
        studyKey: studyKey,
        studyTier: studyTier,
        // Многофазные механики Босса
        phase60Done: false,
        phase30Done: false,
        bossCocoonHits: 0,    // >0 → Магический кокон (режет физ. урон -50%, снимается магией или 3 ударами)
        bossCounterTurn: false,// true → Контрстойка на 1 ход (контратакует обычные физ. удары!)
        // Индивидуальные приказы союзникам: { allyId: "attack" | "defend" | "charge" }
        allyOrders: {},
        // Трекинг MVP статистики за бой
        stats: {
          playerDmg: 0,
          playerLsHeal: 0,
          shieldBlocked: 0,
          tankIntercepted: 0,
          allyDmg: {} // { allyId: { name, dmg } }
        }
      };
    }
    return c.sb;
  },

  shiftMorale: function(c, delta) {
    if (!c || !c.sb) return;
    c.sb.morale = Math.max(0, Math.min(100, (c.sb.morale || 55) + delta));
  },

  getMoraleMod: function(c) {
    if (!c || !c.sb) return { dmgMult: 1.0, critAdd: 0, label: "Ровный", cls: "" };
    var m = c.sb.morale;
    if (m >= 80) return { dmgMult: 1.15, critAdd: 10, label: "🔥 Подъём (+15% ур, +10% крит)", cls: "morale-high" };
    if (m <= 25) return { dmgMult: 0.88, critAdd: 0,  label: "⚠ Паника (-12% ур)", cls: "morale-low" };
    return { dmgMult: 1.0, critAdd: 0, label: "Стабильный", cls: "" };
  },

  getAllyOrder: function(c, allyId) {
    if (!c || !c.sb || !c.sb.allyOrders) return "attack";
    return c.sb.allyOrders[allyId] || "attack";
  },

  setAllyOrder: function(allyId, mode) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return;
    var sb = this.ensureCombatMeta(s, c);
    sb.allyOrders[allyId] = mode;
    var lbl = mode === "defend" ? "🛡 Защита" : (mode === "charge" ? "⚡ Копить силы" : "⚔️ Атака");
    SL.ui.toast("Приказ бойцу: " + lbl, "gold");
    SL.core.state.saveRun();
    if (SL.core.compSkills && SL.core.compSkills.openAllySkillModal) {
      SL.core.compSkills.openAllySkillModal(allyId);
    }
    SL.ui.render();
  },

  selectTarget: function(tgtId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.sb) return;
    if (tgtId !== "boss") {
      var m = c.sb.minions.find(function(x) { return x.id === tgtId && x.alive; });
      if (!m) return;
    }
    c.sb.targetId = tgtId;
    SL.core.state.saveRun();
    SL.ui.render();
  },

  getActiveMinionTarget: function(c) {
    if (!c || !c.sb || c.sb.targetId === "boss") return null;
    var m = c.sb.minions.find(function(x) { return x.id === c.sb.targetId && x.alive; });
    if (!m) { c.sb.targetId = "boss"; return null; }
    return m;
  },

  // === № 18: ОКНО СПАСЕНИЯ ПАВШЕГО СОЮЗНИКА («🩸 ПРИ СМЕРТИ • 2 ХОДА») ===
  openReviveAllyModal: function(allyId) {
    var s = SL.core.state.run, g = s ? s.currentGate : null, c = s ? s.combat : null;
    if (!s || !g || !c) return;
    var ally = (g.raidSquad || []).find(function(m) { return m.id === allyId && m.dyingTurns > 0; });
    if (!ally) return;

    var hasPot = SL.core.uiCombatHelper ? SL.core.uiCombatHelper.countHealPotions(s) > 0 : false;
    var aliveHealer = (g.raidSquad || []).find(function(m) { return m.id !== ally.id && m.alive !== false && !m.fled && !(m.dyingTurns > 0) && m.roleKey === "healer"; });

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🩸 СОЮЗНИК ПРИ СМЕРТИ! ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-danger"><b>' + ally.name + ' [' + ally.rank + ', ' + ally.role + ']</b> рухнул на колени! Осталось <b>' + ally.dyingTurns + ' х.</b> до гибели!<br>Спаси его — и он вернётся в строй (+15 к отношениям и +18% Морали!).</div>' +
        '<button class="btn btn-success-ui" ' + (hasPot ? "" : "disabled") + ' onclick="SL.core.combatSquadBoss.reviveAlly(\'' + ally.id + '\',\'potion\')">🧪 Отдать лечебное зелье (поднять с 45% HP, не тратит ход)</button>' +
        (aliveHealer ? '<button class="btn btn-primary" onclick="SL.core.combatSquadBoss.reviveAlly(\'' + ally.id + '\',\'healer\')">✚ Приказать ' + aliveHealer.name.split(" ")[0] + ' поднять светом (бесплатно, 40% HP!)</button>' : '') +
        '<button class="btn btn-gold" ' + (s.mp < 20 ? "disabled" : "") + ' onclick="SL.core.combatSquadBoss.reviveAlly(\'' + ally.id + '\',\'mana\')">✨ Влить 20 MP для стабилизации (поднять с 30% HP)</button>' +
      '</div>'
    );
  },

  reviveAlly: function(allyId, method) {
    var s = SL.core.state.run, g = s ? s.currentGate : null, c = s ? s.combat : null;
    if (!s || !g || !c) return;
    var ally = (g.raidSquad || []).find(function(m) { return m.id === allyId && m.dyingTurns > 0; });
    if (!ally) { SL.ui.closeModal(); return; }

    var pct = 0.35;
    if (method === "potion") {
      var pid = SL.core.uiCombatHelper.getBestHealPotionId(s);
      if (!pid) { SL.ui.toast("Нет лечебного зелья!", "danger"); return; }
      s.inventory[pid] -= 1;
      pct = 0.45;
    } else if (method === "mana") {
      if (s.mp < 20) { SL.ui.toast("Мало маны (нужно 20 MP)!", "danger"); return; }
      s.mp -= 20;
      pct = 0.30;
    } else if (method === "healer") {
      pct = 0.40;
    }

    ally.dyingTurns = 0;
    ally.alive = true;
    ally.hp = Math.max(15, Math.floor(ally.maxHp * pct));
    this.shiftMorale(c, 18);
    if (!ally.isRandom && SL.core.relations) SL.core.relations.addRel(ally.id, 15);
    SL.core.combat.addCLog("sys", "✚✨ [СПАСЕНИЕ!] Ты вытащил " + ally.name + " с порога смерти (" + ally.hp + " HP)! +15 Отн. и +18% Морали отряду!");
    if (SL.core.combat3) SL.core.combat3.spawnPopup("✚ " + ally.name.split(" ")[0] + " СПАСЁН!", "+15 Отн. • +18% Морали", "pop-heal", "zone-hero");
    SL.ui.closeModal();
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === № 17: ПАРНЫЕ КОМАНДНЫЕ УЛЬТЫ (LINK ATTACK ПРИ 100% ИМПУЛЬСА!) ===
  openLinkUltModal: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || c.mode !== "gate") return;
    if ((c.momentum || 0) < 100) { SL.ui.toast("Нужно 100% Импульса Маны!", "warn"); return; }
    var allies = (SL.core.combat.getActiveAllies ? SL.core.combat.getActiveAllies() : []).filter(function(m) { return !(m.dyingTurns > 0); });
    if (!allies.length) { SL.ui.toast("Нет живых союзников для Парной Ульты!", "warn"); return; }

    var self = this;
    var rows = allies.map(function(m) {
      var u = self.LINK_ULTS[m.roleKey || "fighter"] || self.LINK_ULTS.fighter;
      return '<div class="card stack" style="border-color:var(--gold);background:rgba(251,191,36,0.08);">' +
        '<div class="row-between"><b>' + u.ico + ' ' + u.name + ' <span class="pill">' + m.name.split(" ")[0] + '</span></b><span class="pill pill-gold">100% Имп.</span></div>' +
        '<div class="txt-dim">' + u.desc + '</div>' +
        '<button class="btn btn-gold" onclick="SL.core.combatSquadBoss.castLinkUlt(\'' + m.id + '\')">🤝 АКТИВИРОВАТЬ ПАРНУЮ УЛЬТУ</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🤝 ПАРНАЯ КОМАНДНАЯ УЛЬТА (100% ИМПУЛЬСА) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="txt-dim">Выбери союзника для совместного сокрушительного удара (0 MP, +5 Отн. с напарником!):</div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  },

  castLinkUlt: function(allyId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || (c.momentum || 0) < 100) return;
    var allies = SL.core.combat.getActiveAllies();
    var ally = allies.find(function(m) { return m.id === allyId && !(m.dyingTurns > 0); });
    if (!ally) return;

    SL.ui.closeModal();
    SL.core.combat3.beginCapture(s, c, "link_ult");
    try {
      c.momentum = 0;
      c.guarding = false; c.shieldPct = 0;
      var sb = this.ensureCombatMeta(s, c);
      var rk = ally.roleKey || "fighter";
      var u = this.LINK_ULTS[rk] || this.LINK_ULTS.fighter;
      var dmg = 0;

      if (rk === "tank") {
        dmg = SL.core.combat.calcDamage({ dmgMult: 2.8, stat: "str", pierce: true }).dmg;
        e.hp -= dmg; c.shieldPct = 0.65;
        allies.forEach(function(m) { m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.25)); });
        s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.20));
      } else if (rk === "mage") {
        var rM = SL.core.combat.calcDamage({ dmgMult: 3.0, stat: "int", ignoreArmor: true });
        dmg = e.isHorde ? Math.floor(rM.dmg * 2.6) : rM.dmg;
        e.hp -= dmg; sb.burnTurns = 2;
        if (c.tact) c.tact.statuses.shockTurns = 2;
        sb.minions.forEach(function(mn) { if (mn.alive) { mn.hp = Math.max(0, mn.hp - Math.floor(dmg * 0.65)); if (mn.hp <= 0) mn.alive = false; } });
      } else if (rk === "assassin") {
        dmg = SL.core.combat.calcDamage({ dmgMult: 3.4, stat: "agi", ignoreArmor: true, bonusCrit: 100 }).dmg;
        e.hp -= dmg;
        if (SL.core.combatTactics) SL.core.combatTactics.addBleedStack(c, 2);
      } else if (rk === "healer") {
        dmg = SL.core.combat.calcDamage({ dmgMult: 2.2, stat: "int", ignoreArmor: true }).dmg;
        e.hp -= dmg; s.injuries = [];
        s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.40));
        (s.currentGate.raidSquad || []).forEach(function(m) {
          if (m.dyingTurns > 0) { m.dyingTurns = 0; m.alive = true; m.hp = Math.floor(m.maxHp * 0.40); }
          else if (m.alive !== false && !m.fled) m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.40));
        });
      } else if (rk === "ranger") {
        var rR = SL.core.combat.calcDamage({ dmgMult: 2.7, stat: "agi", pierce: true });
        dmg = e.isHorde ? Math.floor(rR.dmg * 2.0) : rR.dmg;
        e.hp -= dmg; c.markedTurns = Math.max(c.markedTurns || 0, 3);
        if (SL.core.combatTactics) SL.core.combatTactics.applyArmorBreak(c, 2);
      } else if (rk === "scout") {
        dmg = SL.core.combat.calcDamage({ dmgMult: 2.5, stat: "agi", pierce: true }).dmg;
        e.hp -= dmg; e.stunned = true; e.charging = false;
        if (c.tact) c.tact.statuses.blindTurns = 2;
        if (!e._linkGoldBoost) { e._linkGoldBoost = true; e.gold = Math.round((e.gold || 20) * 1.5); }
      } else {
        dmg = SL.core.combat.calcDamage({ dmgMult: 3.2, stat: "str", pierce: true }).dmg;
        e.hp -= dmg; e.stunned = true; e.charging = false;
        SL.core.combat.damagePoise(e, (e.poise || 200) + 999);
      }

      if (!ally.isRandom && SL.core.relations) SL.core.relations.addRel(ally.id, 5);
      this.shiftMorale(c, 15);
      sb.stats.playerDmg += Math.round(dmg * 0.6);
      this.recordAllyDmg(sb, ally, Math.round(dmg * 0.4));
      SL.core.combat.addCLog("sys", "🤝 [ПАРНАЯ УЛЬТА • " + u.name + "] Ты + " + ally.name + ": -" + dmg.toLocaleString("ru-RU") + " HP! (+5 Отн., +15% Морали!)");
      if (e.isHorde) SL.core.combat.syncHordeState(e);
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      SL.core.combat.enemyTurn(false);
    } finally {
      SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
    }
  },

  // === № 33: ПАНИКА ОСТАТКА ОРДЫ (ПРИНУДИТЬ К СДАЧЕ) ===
  canForceHordeSurrender: function(c) {
    if (!c || !c.enemy || !c.enemy.isHorde || c.isBoss) return false;
    var e = c.enemy;
    return e.maxCount >= 4 && e.count <= 3 && (e.count / Math.max(1, e.maxCount)) <= 0.28;
  },

  forceHordeSurrender: function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || !this.canForceHordeSurrender(c)) return;
    SL.core.combat.addCLog("sys", "🏳 [ПАНИКА ОРДЫ!] Последние " + e.count + " монстра в ужасе бросили оружие и разбежались — трофеи ваши!");
    e.hp = 0; e.count = 0;
    SL.core.combat.onVictory();
  },

  // === № 35: ИСПОЛЬЗОВАНИЕ 4 БОЕВЫХ ГРАНАТ (0 MP, БЕЗ ТРАТЫ МАНЫ!) ===
  useCombatTool: function(itemId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || (s.inventory[itemId] || 0) <= 0) return false;
    var sb = this.ensureCombatMeta(s, c);
    s.inventory[itemId] -= 1;

    if (itemId === "g_flash") {
      if (c.tact) c.tact.statuses.blindTurns = 2;
      SL.core.combat.damagePoise(e, 25);
      SL.core.combat.addCLog("sys", "🌫 [Ослепляющая граната] Вспышка! Враг ослеплён (2 х., 40% промах) и -25 Стойки!");
    } else if (itemId === "g_shred") {
      var dS = Math.max(20, Math.floor(e.maxHp * 0.08));
      e.hp -= dS;
      if (SL.core.combatTactics) SL.core.combatTactics.applyArmorBreak(c, 2);
      SL.core.combat.addCLog("sys", "💣 [Бомба Разрыва Брони] -" + dS + " HP и Пробой брони Ур.2 (-55% защиты врага на 3 х.)!");
    } else if (itemId === "g_frag") {
      var dF = Math.max(30, Math.floor(e.maxHp * (e.isHorde ? 0.22 : 0.10)));
      e.hp -= dF;
      if (SL.core.combatTactics) SL.core.combatTactics.addBleedStack(c, 1);
      sb.minions.forEach(function(mn) { if (mn.alive) { mn.hp = Math.max(0, mn.hp - Math.floor(mn.maxHp * 0.50)); if (mn.hp <= 0) mn.alive = false; } });
      SL.core.combat.addCLog("sys", "💥 [Осколочная граната AOE] -" + dF + " HP по врагу/орде, -50% HP Свите и 🩸 Кровоток!");
    } else if (itemId === "g_cleanse") {
      s.injuries = [];
      sb.bossCocoonHits = 0;
      sb.bossCounterTurn = false;
      this.shiftMorale(c, 15);
      SL.core.combat.addCLog("sys", "✨ [Руна Очищения] Все травмы сняты, Кокон и Контрстойка босса рассеяны, +15% Морали!");
    }

    if (e.isHorde) SL.core.combat.syncHordeState(e);
    if (e.hp <= 0) { SL.core.combat.onVictory(); return true; }
    if (c.mode === "gate" && SL.core.combat.alliesTurn) {
      SL.core.combat.alliesTurn();
      if (e.hp <= 0) { SL.core.combat.onVictory(); return true; }
    }
    SL.core.combat.enemyTurn(false);
    return true;
  },

  recordAllyDmg: function(sb, ally, dmg) {
    if (!sb || !ally || dmg <= 0) return;
    if (!sb.stats.allyDmg[ally.id]) sb.stats.allyDmg[ally.id] = { id: ally.id, name: ally.name, isRandom: !!ally.isRandom, dmg: 0 };
    sb.stats.allyDmg[ally.id].dmg += dmg;
  },

  // === № 38: ПОСЛЕБОЕВАЯ КАРТОЧКА MVP (ПОСЛЕ БОССА ИЛИ КРУПНОЙ ОРДЫ) ===
  showMvpRecap: function(stats, enemyName, isBoss) {
    if (!stats) return;
    var bestAlly = null;
    var allyTotal = 0;
    Object.keys(stats.allyDmg || {}).forEach(function(k) {
      var rec = stats.allyDmg[k];
      allyTotal += rec.dmg;
      if (!bestAlly || rec.dmg > bestAlly.dmg) bestAlly = rec;
    });

    var mvpIsPlayer = !bestAlly || stats.playerDmg >= bestAlly.dmg;
    var mvpName = mvpIsPlayer ? (SL.core.state.run.name + " (ТЫ)") : bestAlly.name;
    var mvpDmg = mvpIsPlayer ? stats.playerDmg : bestAlly.dmg;

    // MVP-напарник получает +3 к отношениям!
    if (!mvpIsPlayer && bestAlly && !bestAlly.isRandom && SL.core.relations) {
      SL.core.relations.addRel(bestAlly.id, 3);
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ★ ИТОГИ БОЯ • MVP ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="c3-mvp-hero">' +
          '<div style="font-size:12px;font-weight:800;color:#fde68a;">★ MVP БОЯ ПРОТИВ «' + enemyName.slice(0, 28) + '»</div>' +
          '<div style="font-size:21px;font-weight:900;margin:4px 0;">👑 ' + mvpName + '</div>' +
          '<div style="font-size:13px;color:#e2e8f0;">Вклад урона: <b class="txt-gold">' + mvpDmg.toLocaleString("ru-RU") + ' HP</b>' + (!mvpIsPlayer ? ' • <span class="txt-success">+3 Отн.!</span>' : '') + '</div>' +
        '</div>' +
        '<div class="card stack" style="gap:5px;font-size:12.5px;">' +
          '<div class="row-between"><span class="txt-dim">Твой урон / Урон отряда:</span><b>' + stats.playerDmg.toLocaleString("ru-RU") + ' / ' + allyTotal.toLocaleString("ru-RU") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">🩸 Отхилено вампиризмом:</span><b class="txt-success">+' + (stats.playerLsHeal || 0).toLocaleString("ru-RU") + ' HP</b></div>' +
          '<div class="row-between"><span class="txt-dim">🛡 Перехвачено Танком:</span><b class="txt-accent">' + (stats.tankIntercepted || 0).toLocaleString("ru-RU") + ' урона</b></div>' +
        '</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Отлично!</button>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭТАПА 3 БОЁВКИ 3.0 (v0.7.8)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.combatSquadBoss.ensurePlayerFields(s);
    s.version = "0.7.8";
    return s;
  };

  // 2. Интеграция Боевых Гранат в Сумку Зелий (combatUX.useSelectedPotion)
  if (SL.core.combatUX && SL.core.combatUX.useSelectedPotion) {
    var origUsePot = SL.core.combatUX.useSelectedPotion;
    SL.core.combatUX.useSelectedPotion = function(itemId, inCombat) {
      var item = (SL.data.items.consumables || []).find(function(x) { return x.id === itemId; });
      if (item && item.isCombatTool) {
        if (!inCombat || !SL.core.state.run || !SL.core.state.run.combat) {
          SL.ui.toast("Боевые инструменты применяются только в бою!", "warn");
          return;
        }
        SL.ui.closeModal();
        SL.core.combatSquadBoss.useCombatTool(itemId);
        return;
      }
      return origUsePot.call(this, itemId, inCombat);
    };
  }

  // 3. Мораль, Изучение Бестиария, Детонация Ожога, Щитовик Свиты, Магический Кокон и Каменная Кожа в calcDamage!
  var origCalcSB = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return origCalcSB.call(this, opts);
    var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);
    var o = Object.assign({}, opts || {});
    var mor = SL.core.combatSquadBoss.getMoraleMod(c);
    if (mor.critAdd) o.bonusCrit = (o.bonusCrit || 0) + mor.critAdd;

    var out = origCalcSB.call(this, o);
    var mult = mor.dmgMult || 1.0;

    // Бонус изучения Бестиария
    if (sb.studyTier && sb.studyTier.dmgPct) mult *= (1 + sb.studyTier.dmgPct / 100);

    var isMagic = !!(o.ignoreArmor || o.stat === "int");

    // 🔥 ДЕТОНАЦИЯ ПЛАМЕНИ: если на враге Ожог от Мага и ты бьёшь физ. атакой → +35%!
    if (sb.burnTurns > 0 && !isMagic) {
      sb.burnTurns = 0;
      mult *= 1.35;
      this.addCLog("sys", "🔥💥 [ДЕТОНАЦИЯ ПЛАМЕНИ +35%!] Твой удар взорвал Ожог Мага!");
    }

    // Если выбран основной Босс — проверяем Щитовика Свиты (-25%) и Магический Кокон (-50% физ.)!
    if (sb.targetId === "boss") {
      var hasShieldMinion = sb.minions.some(function(mn) { return mn.alive && mn.role === "tank"; });
      if (hasShieldMinion) mult *= 0.75;

      if (sb.bossCocoonHits > 0) {
        if (isMagic) {
          sb.bossCocoonHits = 0;
          this.addCLog("sys", "🔮💥 Магия мгновенно разрушила Магический Кокон Босса!");
        } else {
          mult *= 0.50;
          sb.bossCocoonHits = Math.max(0, sb.bossCocoonHits - 1);
          this.addCLog("warn", "🔮 Кокон Босса поглотил 50% физ. урона (осталось ударов: " + sb.bossCocoonHits + ").");
        }
      }

      // Элитный аффикс «Каменная кожа» (поглощает 70% первого удара)
      var skinAff = sb.affixes.find(function(a) { return a.id === "stone_skin" && a.shieldReady; });
      if (skinAff) {
        skinAff.shieldReady = false;
        mult *= 0.30;
        this.addCLog("warn", "🛡 [Каменная кожа] Враг поглотил 70% первого удара — панцирь треснул!");
      }
    }

    out.dmg = Math.max(2, Math.floor(out.dmg * mult));
    return out;
  };

  // 4. Перенаправление удара на выбранного миньона Свиты + Контрстойка Босса + Боевые ассисты!
  var origActSB = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return origActSB.call(this, action, skillId);
    var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);

    // Если игрок тапнул по миньону Свиты и бьёт attack/heavy — урон идёт прямо в миньона!
    var minTgt = SL.core.combatSquadBoss.getActiveMinionTarget(c);
    if (minTgt && (action === "attack" || action === "heavy")) {
      c.guarding = false; c.shieldPct = 0;
      var multM = action === "heavy" ? 1.5 : 1.0;
      var rMin = this.calcDamage({ dmgMult: multM, stat: "str", bonusCrit: action === "heavy" ? 10 : 0 });
      minTgt.hp = Math.max(0, minTgt.hp - rMin.dmg);
      sb.stats.playerDmg += rMin.dmg;
      if (minTgt.hp <= 0) {
        minTgt.alive = false;
        sb.targetId = "boss";
        SL.core.combatSquadBoss.shiftMorale(c, 12);
        this.addCLog("sys", "⚔️ " + minTgt.ico + " " + minTgt.name + " УНИЧТОЖЕН (-" + rMin.dmg + " HP)! Цель переключена на Босса (+12% Морали)!");
      } else {
        this.addCLog("good", "⚔️ Удар по " + minTgt.name + ": -" + rMin.dmg + " HP (осталось " + minTgt.hp + "/" + minTgt.maxHp + ").");
      }
      if (c.mode === "gate" && this.alliesTurn) this.alliesTurn();
      this.enemyTurn(false);
      return;
    }

    var eHpPre = Math.max(0, e.hp);
    var sHpPre = s.hp;
    var wasCounter = !!sb.bossCounterTurn;
    var ret = origActSB.call(this, action, skillId);

    if (s.combat && s.combat.enemy) {
      var dealtP = Math.max(0, eHpPre - Math.max(0, s.combat.enemy.hp));
      sb.stats.playerDmg += dealtP;
      if (dealtP > 0 && s.hp > sHpPre) sb.stats.playerLsHeal += (s.hp - sHpPre);

      // Контрстойка Босса (если ударил обычной физ. атакой в ход контрстойки!)
      if (wasCounter && (action === "attack" || action === "heavy") && s.hp > 1 && s.combat.enemy.hp > 0) {
        sb.bossCounterTurn = false;
        var ctrD = Math.max(10, Math.floor(s.combat.enemy.atk * 0.75));
        s.hp = Math.max(1, s.hp - ctrD);
        this.addCLog("bad", "⚡ [КОНТРСТОЙКА БОССА!] Ты ударил в контрстойку и получил -" + ctrD + " HP в ответ!");
      }

      // Боевой ассист Ассасина при Крите игрока + Мораль!
      if (dealtP > 0 && s.combat.enemy.hp > 0 && SL.core.combat3 && SL.core.combat3._cap && SL.core.combat3._cap.isCritPlayer) {
        SL.core.combatSquadBoss.shiftMorale(s.combat, 8);
        var ass = (this.getActiveAllies ? this.getActiveAllies() : []).find(function(m) { return m.roleKey === "assassin" && !(m.dyingTurns > 0); });
        if (ass) {
          var aDmg = Math.max(10, Math.floor((ass.atk || 20) * 0.95));
          s.combat.enemy.hp = Math.max(1, s.combat.enemy.hp - aDmg);
          SL.core.combatSquadBoss.recordAllyDmg(sb, ass, aDmg);
          this.addCLog("sys", "🗡 [АССИСТ] " + ass.name.split(" ")[0] + " поддержал твой Крит: -" + aDmg + " HP!");
        }
      }
    }
    return ret;
  };

  // 5. Ассист Мага при Пробитии Стойки + повышение Морали!
  var origPoiseSB = SL.core.combat.damagePoise;
  SL.core.combat.damagePoise = function(e, amount) {
    var broke = origPoiseSB.call(this, e, amount);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (broke && s && c && c.mode === "gate" && e && e.hp > 0) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);
      SL.core.combatSquadBoss.shiftMorale(c, 14);
      var mage = (this.getActiveAllies ? this.getActiveAllies() : []).find(function(m) { return m.roleKey === "mage" && !(m.dyingTurns > 0); });
      if (mage) {
        var mDmg = Math.max(14, Math.floor((mage.atk || 24) * 1.15));
        e.hp = Math.max(1, e.hp - mDmg);
        sb.burnTurns = 2;
        SL.core.combatSquadBoss.recordAllyDmg(sb, mage, mDmg);
        this.addCLog("sys", "🔮 [АССИСТ ПО СЛОМУ] " + mage.name.split(" ")[0] + " поджёг сломанного врага (-" + mDmg + " HP, 🔥 Ожог → бей физ. для Детонации +35%!)");
      }
    }
    return broke;
  };

  // 6. Индивидуальные приказы союзникам (Защита / Копить), реакции Мага/Стрелка и учёт урона для MVP в alliesTurn!
  var origAlliesSB = SL.core.combat.alliesTurn;
  SL.core.combat.alliesTurn = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || c.mode !== "gate" || !e || e.hp <= 0) return origAlliesSB.call(this);
    var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);
    var squad = (s.currentGate && Array.isArray(s.currentGate.raidSquad)) ? s.currentGate.raidSquad : [];

    // Временно помечаем dying-союзников и тех, у кого приказ Защита/Копить, чтобы базовый alliesTurn не заставлял их атаковать!
    var paused = [];
    squad.forEach(function(m) {
      if (m.alive === false || m.fled) return;
      var ord = SL.core.combatSquadBoss.getAllyOrder(c, m.id);
      if (m.dyingTurns > 0 || ord === "defend" || ord === "charge") {
        paused.push({ m: m, ord: ord });
        m.fled = true;
      }
    });

    var eHpPre = Math.max(0, e.hp);
    try {
      origAlliesSB.call(this);
    } finally {
      paused.forEach(function(x) { x.m.fled = false; });
    }

    // Исполняем индивидуальные приказы Защита / Копить!
    paused.forEach(function(x) {
      if (x.m.dyingTurns > 0) return;
      if (x.ord === "defend") {
        var hSelf = Math.max(6, Math.floor(x.m.maxHp * 0.08));
        x.m.hp = Math.min(x.m.maxHp, x.m.hp + hSelf);
      } else if (x.ord === "charge") {
        if (SL.core.combat.addMomentum) SL.core.combat.addMomentum(12);
        if (c.allySkillCds) {
          Object.keys(c.allySkillCds).forEach(function(k) {
            if (k.indexOf(x.m.id + ":") === 0 && c.allySkillCds[k] > 0) c.allySkillCds[k] -= 1;
          });
        }
      }
    });

    // Распределяем суммарный урон отряда в трекер MVP + вешаем 🔥 Ожог от Мага!
    var dealtAllies = Math.max(0, eHpPre - Math.max(0, e.hp));
    var activeAttackers = squad.filter(function(m) {
      return m.alive !== false && !m.fled && !(m.dyingTurns > 0) && SL.core.combatSquadBoss.getAllyOrder(c, m.id) === "attack";
    });
    if (dealtAllies > 0 && activeAttackers.length > 0) {
      var sumAtk = 0;
      activeAttackers.forEach(function(m) { sumAtk += Math.max(1, m.atk || 10); });
      activeAttackers.forEach(function(m) {
        var share = Math.round(dealtAllies * ((m.atk || 10) / sumAtk));
        SL.core.combatSquadBoss.recordAllyDmg(sb, m, share);
      });
      if (activeAttackers.some(function(m) { return m.roleKey === "mage"; }) && Math.random() < 0.45 && sb.burnTurns <= 0) {
        sb.burnTurns = 2;
        this.addCLog("sys", "🔥 Маг отряда поджёг цель (Ожог) — ударь физ. атакой для Детонации +35%!");
      }
      // Ассист Стрелка по Метке!
      if (c.markedTurns > 0 && e.hp > 0) {
        var rng = activeAttackers.find(function(m) { return m.roleKey === "ranger"; });
        if (rng) {
          var sDmg = Math.max(10, Math.floor((rng.atk || 18) * 0.85));
          e.hp = Math.max(1, e.hp - sDmg);
          SL.core.combatSquadBoss.recordAllyDmg(sb, rng, sDmg);
          this.addCLog("sys", "🏹 [АССИСТ ПО МЕТКЕ] " + rng.name.split(" ")[0] + " выстрелил в уязвимую точку: -" + sDmg + " HP!");
        }
      }
    }
  };

  // 7. Наглядное Агро Танка (-32% урона по игроку), Бонус уворота Бестиария, Элитный Вампирик и Двойной удар в applyEnemyHitToPlayer!
  var origHitSB = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !e) return origHitSB.call(this, e, mult, extraCounter, pass, armor, clothes);
    var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);

    // Бонус уворота от изучения Бестиария
    if (sb.studyTier && sb.studyTier.dodgeAdd && Math.random() * 100 < sb.studyTier.dodgeAdd) {
      this.addCLog("good", "📖 [БЕСТИАРИЙ] Ты предугадал повадку существа и уклонился!");
      return;
    }

    // Агро живого Танка (забирает 32% урона на себя!)
    var adjM = mult || 1.0;
    var liveTank = (c.mode === "gate" && this.getActiveAllies)
      ? this.getActiveAllies().find(function(m) { return m.roleKey === "tank" && !(m.dyingTurns > 0); })
      : null;
    if (liveTank) {
      var intercepted = Math.max(4, Math.floor((e.atk || 15) * adjM * 0.32));
      sb.stats.tankIntercepted += intercepted;
      adjM *= 0.68;
      liveTank.hp = Math.max(1, liveTank.hp - Math.floor(intercepted * 0.45));
      this.addCLog("good", "🛡 [АГРО ТАНКА] " + liveTank.name.split(" ")[0] + " перехватил -" + intercepted + " урона на щит!");
    }

    // Двойной удар (элитный аффикс)
    var hasDouble = sb.affixes.some(function(a) { return a.id === "double_hit"; });
    var hpBefore = s.hp;
    if (hasDouble) {
      origHitSB.call(this, e, adjM * 0.62, extraCounter, pass, armor, clothes);
      if (s.hp > 0) {
        this.addCLog("warn", "⚡ [Двойной удар] Второй молниеносный выпад врага!");
        origHitSB.call(this, e, adjM * 0.62, false, pass, armor, clothes);
      }
    } else {
      origHitSB.call(this, e, adjM, extraCounter, pass, armor, clothes);
    }

    var dmgTaken = Math.max(0, hpBefore - s.hp);
    if (dmgTaken > Math.floor(s.maxHp * 0.22)) {
      SL.core.combatSquadBoss.shiftMorale(c, -8);
    }

    // Аффикс «Вампирик» (враг лечится на 35% от нанесённого урона!)
    if (dmgTaken > 0 && sb.affixes.some(function(a) { return a.id === "vampiric"; }) && e.hp > 0) {
      var vHeal = Math.max(8, Math.floor(dmgTaken * 0.35));
      e.hp = Math.min(e.maxHp, e.hp + vHeal);
      this.addCLog("bad", "🩸 [Вампирик] Враг выпил кровь и восстановил +" + vHeal + " HP!");
    }
  };

  // 8. Многофазные Боссы (60% Кокон/Контрстойка, 30% Токсичная волна), действия Свиты и перехват «🩸 ПРИ СМЕРТИ (2 х.)» в enemyTurn!
  var origEnTurnSB = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return origEnTurnSB.call(this, extraCounter);
    var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);

    // Запоминаем живых напарников ДО удара врага (чтобы перехватить их смерть в «При смерти • 2 хода»!)
    var squad = (c.mode === "gate" && s.currentGate && Array.isArray(s.currentGate.raidSquad)) ? s.currentGate.raidSquad : [];
    var aliveBefore = {};
    squad.forEach(function(m) { if (m.alive !== false && !m.fled && !(m.dyingTurns > 0)) aliveBefore[m.id] = true; });

    // Тик уже умирающих союзников!
    squad.forEach(function(m) {
      if (m.dyingTurns > 0) {
        m.dyingTurns -= 1;
        if (m.dyingTurns <= 0) {
          m.alive = false; m.hp = 0;
          SL.core.combatSquadBoss.shiftMorale(c, -22);
          SL.core.combat.addCLog("bad", "☠️ " + m.name + " истёк кровью — ты не успел спасти его за 2 хода (-22% Морали)!");
          if (!m.isRandom && SL.core.raid && SL.core.raid.killRaidNpcPermanently) {
            SL.core.raid.killRaidNpcPermanently(m.id, "не спасён в бою во Вратах");
          }
        }
      }
    });

    sb.bossCounterTurn = false;
    origEnTurnSB.call(this, extraCounter);

    if (!s.combat || !s.combat.enemy || s.combat.enemy.hp <= 0 || SL.core.state.screen !== "combat") return;

    // Перехватываем мгновенную смерть союзников в окно спасения «🩸 ПРИ СМЕРТИ • 2 хода»!
    squad.forEach(function(m) {
      if (aliveBefore[m.id] && (m.alive === false || m.hp <= 0)) {
        m.alive = true;
        m.hp = 1;
        m.dyingTurns = 2;
        // Откатываем пермасмерть из s.deadHunters, если движок успел туда записать!
        if (Array.isArray(s.deadHunters)) {
          var dIdx = s.deadHunters.indexOf(m.id);
          if (dIdx !== -1) s.deadHunters.splice(dIdx, 1);
        }
        SL.core.combatSquadBoss.shiftMorale(c, -12);
        SL.core.combat.addCLog("bad", "🩸 [ПРИ СМЕРТИ!] " + m.name + " тяжело ранен! У тебя есть 2 ХОДА — нажми на его карточку, чтобы спасти!");
      }
    });

    // Действия Свиты Босса (Шаман лечит Босса, Щитовик бьёт)
    sb.minions.forEach(function(mn) {
      if (!mn.alive) return;
      if (mn.role === "healer" && e.hp < e.maxHp) {
        var bHeal = Math.max(12, Math.floor(e.maxHp * 0.07));
        e.hp = Math.min(e.maxHp, e.hp + bHeal);
        SL.core.combat.addCLog("bad", "🧙 " + mn.name + " вылечил Босса на +" + bHeal + " HP! (Тапни по нему, чтобы убрать первым!)");
      } else if (mn.role === "tank" && s.hp > 1) {
        var mHit = Math.max(4, Math.floor(mn.atk * 0.45));
        s.hp = Math.max(1, s.hp - mHit);
        SL.core.combat.addCLog("warn", "🛡 " + mn.name + " задел тебя щитом (-" + mHit + " HP).");
      }
    });

    // Многофазные механики Босса (60% и 30% HP)
    if (c.isBoss && c.mode === "gate") {
      var hpPct = e.hp / Math.max(1, e.maxHp);
      if (!sb.phase60Done && hpPct <= 0.60) {
        sb.phase60Done = true;
        if (Math.random() < 0.55) {
          sb.bossCocoonHits = 3;
          SL.core.combat.addCLog("bad", "🔮 [ФАЗА БОССА 60%] Магический Кокон! Физ. урон по Боссу -50% (сбей магией, Руной очищения или 3 ударами)!");
        } else {
          sb.bossCounterTurn = true;
          SL.core.combat.addCLog("bad", "⚡ [ФАЗА БОССА 60%] КОНТРСТОЙКА на 1 ход! Не бей обычной физ. атакой — используй магию, защиту или Перегруппировку!");
        }
      } else if (!sb.phase30Done && hpPct <= 0.30) {
        sb.phase30Done = true;
        var waveDmg = Math.max(8, Math.floor(s.maxHp * 0.08));
        s.hp = Math.max(1, s.hp - waveDmg);
        SL.core.combat.addCLog("bad", "☠️ [ФАЗА БОССА 30%] Волна Отчаяния накрыла зал (-" + waveDmg + " HP)!");
      }
    }
  };

  // 9. Запись убийства в Бестиарий + Взрывной аффикс + Показ карточки MVP при победе!
  var origVicSB = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    var sb = (s && c && c.sb) ? c.sb : null;
    var wasBossOrBig = !!(c && c.mode === "gate" && (c.isBoss || (e && e.isHorde && e.maxCount >= 8)));
    var eNameSnap = e ? e.name : "";
    var statsCopy = sb ? JSON.parse(JSON.stringify(sb.stats)) : null;

    if (s && sb && sb.studyKey) {
      SL.core.combatSquadBoss.ensurePlayerFields(s);
      s.creatureKills[sb.studyKey] = (s.creatureKills[sb.studyKey] || 0) + 1;
    }

    // Взрывной аффикс при гибели врага
    if (s && sb && sb.affixes.some(function(a) { return a.id === "volatile"; }) && s.hp > 1) {
      var boom = Math.max(6, Math.floor(s.maxHp * 0.10));
      s.hp = Math.max(1, s.hp - boom);
      SL.core.state.addLog("warn", "💥 [Взрывной аффикс] Погибший монстр взорвался напоследок (-" + boom + " HP)!");
    }

    // Снимаем статус dyingTurns у выживших к концу боя (отряд перевязывает раненых после победы!)
    if (s && s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
      s.currentGate.raidSquad.forEach(function(m) {
        if (m.dyingTurns > 0) { m.dyingTurns = 0; m.hp = Math.max(10, Math.floor(m.maxHp * 0.20)); }
      });
    }

    origVicSB.call(this);

    if (wasBossOrBig && statsCopy && s && SL.core.state.screen !== "defeat") {
      setTimeout(function() {
        var ov = document.getElementById("modal-overlay");
        if (ov && ov.classList.contains("hidden")) {
          SL.core.combatSquadBoss.showMvpRecap(statsCopy, eNameSnap, true);
        }
      }, 260);
    }
  };

  // 10. Обновляем карточки союзников (При смерти 2х, Агро Танка, значок приказа) и добавляем выбор приказа в модалку компаньона!
  if (SL.core.uiCombatHelper && SL.core.uiCombatHelper.renderInteractiveAllyCards) {
    var origRenderAllies = SL.core.uiCombatHelper.renderInteractiveAllyCards;
    SL.core.uiCombatHelper.renderInteractiveAllyCards = function(c) {
      var html = origRenderAllies.call(this, c);
      var s = SL.core.state.run, g = s ? s.currentGate : null;
      if (!s || !g || !c || !Array.isArray(g.raidSquad)) return html;

      g.raidSquad.forEach(function(m) {
        if (m.dyingTurns > 0) {
          var re = new RegExp('<div class="ally-card-interactive[^"]*" onclick="SL\\.core\\.compSkills\\.openAllySkillModal\\(\'' + m.id + '\'\\)">[\\s\\S]*?<\\/div><\\/div><\\/div>');
          var dyingCard = '<div class="ally-card-interactive is-dying pulse-alert" onclick="SL.core.combatSquadBoss.openReviveAllyModal(\'' + m.id + '\')">' +
            '<div class="row-between"><span class="ally-card-name">🩸 ' + m.name.split(" ")[0] + '</span><span class="pill pill-danger">СПАСТИ (' + m.dyingTurns + 'х)</span></div>' +
            '<div class="ally-card-meta"><span>ПРИ СМЕРТИ!</span><span>Нажми ▸</span></div>' +
            '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-hp" style="width:3%"></div></div></div>';
          html = html.replace(re, dyingCard);
        } else if (m.alive !== false && !m.fled) {
          var ord = SL.core.combatSquadBoss.getAllyOrder(c, m.id);
          var tagExtra = (m.roleKey === "tank" ? " 🛡АГРО" : "") + (ord === "defend" ? " [Защ]" : (ord === "charge" ? " [Коп]" : ""));
          if (tagExtra) {
            html = html.replace('<span>' + m.role + ' [' + m.rank + ']</span>', '<span>' + m.role + tagExtra + '</span>');
          }
        }
      });
      return html;
    };
  }

  // Добавляем 3 кнопки индивидуального приказа прямо в модалку навыков компаньона!
  if (SL.core.compSkills && SL.core.compSkills.openAllySkillModal) {
    var origOpenAS = SL.core.compSkills.openAllySkillModal;
    SL.core.compSkills.openAllySkillModal = function(allyId) {
      origOpenAS.call(this, allyId);
      var s = SL.core.state.run, c = s ? s.combat : null;
      var box = document.getElementById("modal-box");
      if (!s || !c || !box) return;
      var curOrd = SL.core.combatSquadBoss.getAllyOrder(c, allyId);
      var ordRow = '<div class="card stack" style="gap:6px;padding:9px;">' +
        '<div style="font-size:11.5px;font-weight:800;color:#fde68a;">🎯 Личный приказ бойцу:</div>' +
        '<div class="font-switch-row">' +
          '<button class="chip ' + (curOrd === "attack" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.combatSquadBoss.setAllyOrder(\'' + allyId + '\',\'attack\')">⚔️ Атака</button>' +
          '<button class="chip ' + (curOrd === "defend" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.combatSquadBoss.setAllyOrder(\'' + allyId + '\',\'defend\')">🛡 Защита</button>' +
          '<button class="chip ' + (curOrd === "charge" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.combatSquadBoss.setAllyOrder(\'' + allyId + '\',\'charge\')">⚡ Копить</button>' +
        '</div>' +
      '</div>';
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + ordRow + box.innerHTML.slice(idx);
    };
  }

  // 11. ОТОБРАЖЕНИЕ ВСЕХ ЭЛЕМЕНТОВ ЭТАПА 3 НА ЭКРАНЕ БОЯ (viewCombat)!
  var origViewCombatSB = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombatSB.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return html;
    var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, c);

    var extraTop = "";

    // 1. Элитные аффиксы + Бонус Бестиария + 🔥 Ожог
    var afPills = sb.affixes.map(function(a) {
      return '<span class="c3-affix-pill" title="' + a.desc + '">' + a.ico + ' ' + a.name + '</span>';
    });
    if (sb.studyTier) afPills.push('<span class="c3-st-pill sp-weak">📖 Бестиарий: +' + sb.studyTier.dmgPct + '% ур.</span>');
    if (sb.burnTurns > 0) afPills.push('<span class="c3-st-pill sp-bleed">🔥 Ожог (бей физ. → +35%!)</span>');
    if (afPills.length) extraTop += '<div class="c3-status-bar c3-sb-affix">' + afPills.join("") + '</div>';

    // 2. Фазы Босса (Магический Кокон / Контрстойка)
    if (sb.bossCocoonHits > 0) {
      extraTop += '<div class="c3-phase-banner c3-sb-phase">🔮 МАГИЧЕСКИЙ КОКОН БОССА: физ. урон -50% • Пробей магией, Руной или ' + sb.bossCocoonHits + ' ударами!</div>';
    } else if (sb.bossCounterTurn) {
      extraTop += '<div class="c3-phase-banner c3-sb-phase pulse-alert" style="border-color:#fb7185;">⚡ КОНТРСТОЙКА БОССА НА 1 ХОД: не бей обычной атакой — жми магию / защиту / Перегруппировку!</div>';
    }

    // 3. Свита Босса (выбор цели тапом!)
    var aliveMinions = sb.minions.filter(function(m) { return m.alive; });
    if (aliveMinions.length > 0) {
      var bossSel = (sb.targetId === "boss");
      var chips = '<button class="c3-target-chip ' + (bossSel ? "tgt-selected" : "") + '" onclick="SL.core.combatSquadBoss.selectTarget(\'boss\')">' +
        '<div style="font-size:11.5px;font-weight:900;">' + (bossSel ? "🎯 " : "") + '👑 Босс</div>' +
        '<div style="font-size:10px;">HP ' + Math.max(0, e.hp) + '/' + e.maxHp + '</div></button>';
      sb.minions.forEach(function(mn) {
        var sel = (sb.targetId === mn.id && mn.alive);
        chips += '<button class="c3-target-chip ' + (sel ? "tgt-selected" : (!mn.alive ? "tgt-dead" : "")) + '" ' + (!mn.alive ? "disabled" : "") + ' onclick="SL.core.combatSquadBoss.selectTarget(\'' + mn.id + '\')">' +
          '<div style="font-size:11.5px;font-weight:900;">' + (sel ? "🎯 " : "") + mn.ico + ' ' + mn.name + '</div>' +
          '<div style="font-size:10px;">' + (mn.alive ? ("HP " + mn.hp + "/" + mn.maxHp) : "☠ Убит") + '</div></button>';
      });
      extraTop += '<div class="c3-target-row c3-sb-targets">' + chips + '</div>';
    }

    // 4. Кнопка Парной Командной Ульты (при 100% Импульса и наличии живых союзников!)
    var liveAl = (c.mode === "gate" && SL.core.combat.getActiveAllies) ? SL.core.combat.getActiveAllies().filter(function(m) { return !(m.dyingTurns > 0); }) : [];
    if (c.mode === "gate" && (c.momentum || 0) >= 100 && liveAl.length > 0) {
      extraTop += '<button class="btn btn-gold pulse-alert c3-sb-link" onclick="SL.core.combatSquadBoss.openLinkUltModal()">🤝 ПАРНАЯ КОМАНДНАЯ УЛЬТА (100% Импульса • Выбрать напарника ▸)</button>';
    }

    // 5. Кнопка Паники Орды (🏳 Принудить к сдаче)
    if (SL.core.combatSquadBoss.canForceHordeSurrender(c)) {
      extraTop += '<button class="btn btn-success-ui pulse-alert c3-sb-panic" onclick="SL.core.combatSquadBoss.forceHordeSurrender()">🏳 ОРДА В ПАНИКЕ! ПРИНУДИТЬ К СДАЧЕ (Мгновенная победа + весь лут!)</button>';
    }

    // 6. Шкала Боевого Духа (Мораль отряда) во Вратах с командой
    if (c.mode === "gate" && liveAl.length > 0) {
      var mm = SL.core.combatSquadBoss.getMoraleMod(c);
      extraTop += '<div class="c3-morale-box ' + mm.cls + ' c3-sb-morale">' +
        '<div class="row-between" style="font-size:11px;font-weight:800;"><span>🔥 БОЕВОЙ ДУХ ОТРЯДА: ' + sb.morale + '%</span><span>' + mm.label + '</span></div>' +
        '<div class="bar-wrap" style="height:6px;"><div class="bar-fill bar-morale" style="width:' + sb.morale + '%"></div></div>' +
      '</div>';
    }

    var anchor = '<div class="c3-intent-strip';
    var idx = html.indexOf(anchor);
    if (idx !== -1 && extraTop) {
      html = html.slice(0, idx) + extraTop + html.slice(idx);
    }
    return html;
  };

  // Аккуратная расстановка новых блоков в reorderCombatDOM
  if (SL.core.uiHubs && SL.core.uiHubs.reorderCombatDOM) {
    var origReSB = SL.core.uiHubs.reorderCombatDOM;
    SL.core.uiHubs.reorderCombatDOM = function() {
      origReSB.call(this);
      var panel = document.querySelector("#screen-root .main-content .sys-panel");
      if (!panel) return;
      var hdrAct = Array.prototype.slice.call(panel.children).find(function(el) {
        return el.classList.contains("combat-section-hdr") && el.textContent.indexOf("БОЕВЫЕ КНОПКИ") !== -1;
      });
      var hdrSq = Array.prototype.slice.call(panel.children).find(function(el) {
        return el.classList.contains("combat-section-hdr") && el.textContent.indexOf("ОКНО ОТРЯДА") !== -1;
      });
      if (hdrAct) {
        [".c3-sb-affix", ".c3-sb-phase", ".c3-sb-targets"].forEach(function(sel) {
          var el = panel.querySelector(sel);
          if (el) panel.insertBefore(el, hdrAct);
        });
        [".c3-sb-link", ".c3-sb-panic"].forEach(function(sel) {
          var el = panel.querySelector(sel);
          if (el) panel.insertBefore(el, hdrAct.nextSibling);
        });
      }
      if (hdrSq) {
        var morEl = panel.querySelector(".c3-sb-morale");
        if (morEl) panel.insertBefore(morEl, hdrSq.nextSibling);
      }
    };
  }

  // Подзаголовок Главного Меню v0.7.8
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.7 • Боёвка 3.0 (Этап 2): Стойки, Комбо, Парирование, Казни и Глубокие Статусы",
      "v0.7.8 • Боёвка 3.0 (ФИНАЛ): Парные Ульты, Свита, Фазы Боссов, Гранаты и MVP"
    );
  };
})();
