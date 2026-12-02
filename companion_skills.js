window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 17/21 (v0.6.6): АКТИВНЫЕ НАВЫКИ КОМПАНЬОНОВ В ДАНЖЕ
// 21 классовый активный навык (7 классов × 3 уровня: Отн. 15 / 45 / 75).
// В бою нажимаешь на компаньона → применяешь его навык (1 приказ/ход, личный КД).
// Целители также умеют лечить отряд между комнатами данжа!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.6";
}

window.SL.data.companionActiveSkills = {
  healer: [
    {
      id: "cs_heal_1", reqRel: 15, cd: 3, icon: "✚",
      name: "Поток Света",
      desc: "Лечит игрока (+28% HP) и всех живых союзников (+25% HP), снимает Кровотечение.",
      kind: "support"
    },
    {
      id: "cs_heal_2", reqRel: 45, cd: 4, icon: "🛡",
      name: "Купол Очищения",
      desc: "Снимает ВСЕ травмы игрока, щит -45% урона на ход и +20% MP игроку.",
      kind: "support"
    },
    {
      id: "cs_heal_3", reqRel: 75, cd: 6, icon: "✨",
      name: "Чудо Возрождения",
      desc: "Мощное исцеление (+55% HP игроку, +50% HP всему отряду), +30% MP и +20% Импульса!",
      kind: "ultimate"
    }
  ],
  mage: [
    {
      id: "cs_mage_1", reqRel: 15, cd: 3, icon: "🔥",
      name: "Огненная Волна [AOE]",
      desc: "Магия в обход брони (×2.8 АТК, по Ордам ×2.2 урона!), -25 Стойки врага.",
      kind: "aoe"
    },
    {
      id: "cs_mage_2", reqRel: 45, cd: 4, icon: "❄️",
      name: "Ледяная Тюрьма",
      desc: "Магия (×2.2 АТК), ОГЛУШАЕТ врага (срывает ульту босса!) и сбивает -40 Стойки.",
      kind: "control"
    },
    {
      id: "cs_mage_3", reqRel: 75, cd: 5, icon: "☄️",
      name: "Метеоритный Шторм [УЛЬТА]",
      desc: "Сокрушительный AOE (×4.2 АТК, по Ордам ×3.0!), -70 Стойки и +25% Импульса!",
      kind: "ultimate"
    }
  ],
  tank: [
    {
      id: "cs_tank_1", reqRel: 15, cd: 3, icon: "🛡",
      name: "Провокация Бастиона",
      desc: "Щит на игрока -55% входящего урона на этот ход и лечение самого Танка (+22% HP).",
      kind: "defense"
    },
    {
      id: "cs_tank_2", reqRel: 45, cd: 4, icon: "🔨",
      name: "Удар Щитом",
      desc: "Таран (×2.0 АТК), сбивает -55 Стойки врага и имеет 65% шанс ОГЛУШИТЬ цель!",
      kind: "control"
    },
    {
      id: "cs_tank_3", reqRel: 75, cd: 5, icon: "🏰",
      name: "Несокрушимая Эгида",
      desc: "Барьер -75% урона на ход, +20% HP всему отряду, -65 Стойки врага и +20% Импульса!",
      kind: "ultimate"
    }
  ],
  assassin: [
    {
      id: "cs_ass_1", reqRel: 15, cd: 3, icon: "🗡",
      name: "Клинок из Тени",
      desc: "Пробивной крит-удар (×2.9 АТК, игнор 65% брони), Кровотечение цели на 3 хода.",
      kind: "burst"
    },
    {
      id: "cs_ass_2", reqRel: 45, cd: 4, icon: "⚡",
      name: "Танец Клинков",
      desc: "Серия ударов (×3.4 АТК; по раненым ≤50% HP урон ×1.5!) и -35 Стойки.",
      kind: "burst"
    },
    {
      id: "cs_ass_3", reqRel: 75, cd: 5, icon: "☠️",
      name: "Смертельный Приговор",
      desc: "Казнь в обход брони (×4.8 АТК; по целям ≤45% HP урон ×1.65!) и +20% Импульса!",
      kind: "ultimate"
    }
  ],
  ranger: [
    {
      id: "cs_rng_1", reqRel: 15, cd: 3, icon: "🏹",
      name: "Град Стрел [AOE]",
      desc: "Залп по площади (×2.5 АТК, по Ордам ×2.0!), накладывает Метку (+25% урона) на 2 хода.",
      kind: "aoe"
    },
    {
      id: "cs_rng_2", reqRel: 45, cd: 4, icon: "🎯",
      name: "Пронзающий Выстрел",
      desc: "Снайперский пробой (×3.2 АТК, игнор 80% брони) и -50 Стойки врага.",
      kind: "burst"
    },
    {
      id: "cs_rng_3", reqRel: 75, cd: 5, icon: "🌩",
      name: "Залп Тысячи Игл [УЛЬТА]",
      desc: "Шквал (×4.0 АТК, по Ордам ×2.6!), Метка на 3 хода, -60 Стойки и +20% Импульса!",
      kind: "ultimate"
    }
  ],
  fighter: [
    {
      id: "cs_fgt_1", reqRel: 15, cd: 3, icon: "⚔️",
      name: "Рассекающий Натиск",
      desc: "Мощный удар (×2.6 АТК, по Ордам ×1.4) и сокрушительные -45 Стойки врага.",
      kind: "burst"
    },
    {
      id: "cs_fgt_2", reqRel: 45, cd: 4, icon: "📯",
      name: "Боевой Клич",
      desc: "+28% Импульса Маны, +15% HP и +15% MP игроку, плюс удар по врагу (×1.8 АТК).",
      kind: "support"
    },
    {
      id: "cs_fgt_3", reqRel: 75, cd: 5, icon: "💥",
      name: "Сокрушение Титана",
      desc: "Разлом (×4.3 АТК), сбивает -95 Стойки (ломает защиту боссов!) и Кровотечение на 3 хода!",
      kind: "ultimate"
    }
  ],
  scout: [
    {
      id: "cs_sct_1", reqRel: 15, cd: 3, icon: "👁",
      name: "Анализ Слабости",
      desc: "Метка на 3 хода, -35 Стойки, удар ×2.0 АТК и +15% к добыче Золота в этом бою.",
      kind: "support"
    },
    {
      id: "cs_sct_2", reqRel: 45, cd: 4, icon: "💨",
      name: "Дымовая Завеса",
      desc: "Полное УКЛОНЕНИЕ игрока от следующей атаки врага +18% Импульса Маны!",
      kind: "defense"
    },
    {
      id: "cs_sct_3", reqRel: 75, cd: 5, icon: "💎",
      name: "Смертельный Капкан",
      desc: "Ловушка (×3.5 АТК), ОГЛУШАЕТ врага, -65 Стойки, Метка 3 хода и +2–4 маг. камня в лут!",
      kind: "ultimate"
    }
  ]
};

SL.core.compSkills = {
  ensureCombatFields: function(c) {
    if (!c) return;
    if (!c.allySkillCds || typeof c.allySkillCds !== "object") c.allySkillCds = {}; // { "allyId:skillId": turnsLeft }
    if (typeof c.allySkillUsedTurn !== "number") c.allySkillUsedTurn = 0;
  },

  getSkillsForRole: function(roleKey) {
    return SL.data.companionActiveSkills[roleKey || "fighter"] || SL.data.companionActiveSkills.fighter;
  },

  getAllyRel: function(ally) {
    if (!ally || ally.isRandom) return 0;
    return SL.core.relations ? SL.core.relations.getRel(ally.id) : (ally.relation || 0);
  },

  getCdKey: function(allyId, skillId) {
    return allyId + ":" + skillId;
  },

  getSkillCd: function(c, allyId, skillId) {
    if (!c || !c.allySkillCds) return 0;
    return c.allySkillCds[this.getCdKey(allyId, skillId)] || 0;
  },

  hasReadySkill: function(c, ally) {
    if (!c || !ally || ally.alive === false || ally.fled || ally.isRandom) return false;
    var rel = this.getAllyRel(ally);
    if (rel < 15) return false;
    var skills = this.getSkillsForRole(ally.roleKey);
    for (var i = 0; i < skills.length; i++) {
      if (rel >= skills[i].reqRel && this.getSkillCd(c, ally.id, skills[i].id) <= 0) return true;
    }
    return false;
  },

  tickCooldowns: function(c) {
    if (!c || !c.allySkillCds) return;
    Object.keys(c.allySkillCds).forEach(function(k) {
      if (c.allySkillCds[k] > 0) c.allySkillCds[k] -= 1;
    });
  },

  calcAllySkillPower: function(ally, mult, opts) {
    opts = opts || {};
    var s = SL.core.state.run, c = s.combat, e = c.enemy;
    var rel = this.getAllyRel(ally);
    var tier = SL.core.relations ? SL.core.relations.getTier(rel) : { dmgMult: 1.0 };
    var syn = SL.core.relations ? SL.core.relations.getSquadSynergy(SL.core.combat.getActiveAllies()) : { dmgMult: 1.0, hordeMult: 1.0 };
    var baseAtk = Math.max(12, ally.atk || 20);
    var raw = baseAtk * (mult || 2.0) * (tier.dmgMult || 1.0) * (syn.dmgMult || 1.0);
    if (e.isHorde && opts.hordeMult) raw *= opts.hordeMult * (syn.hordeMult || 1.0);
    if (opts.execPct && (e.hp / Math.max(1, e.maxHp)) <= opts.execPct) raw *= (opts.execMult || 1.5);
    if (c.markedTurns > 0) raw *= 1.25;
    if (e.brokenTurns > 0) raw *= 1.35;

    var armorPen = typeof opts.ignoreDef === "number" ? opts.ignoreDef : 0;
    var effDef = Math.max(0, (e.def || 0) * (1 - armorPen));
    return Math.max(6, Math.floor(raw - effDef * 0.55));
  },

  openAllySkillModal: function(allyId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || c.mode !== "gate") return;
    this.ensureCombatFields(c);
    var allies = SL.core.combat.getActiveAllies();
    var ally = allies.find(function(m) { return m.id === allyId; });
    if (!ally) { SL.ui.toast("Этот напарник не может действовать!", "warn"); return; }

    var rel = this.getAllyRel(ally);
    var skills = this.getSkillsForRole(ally.roleKey);
    var usedThisTurn = (c.allySkillUsedTurn === c.turn);
    var self = this;

    var lockBanner = ally.isRandom
      ? '<div class="card card-danger" style="font-size:11.5px;">⚠ Случайные добровольцы у Врат не подчиняются личным приказам на навыки. Нанимай постоянных напарников и развивай отношения (≥ 15)!</div>'
      : (rel < 15
        ? '<div class="card card-danger" style="font-size:11.5px;">🔒 Отношения с <b>' + ally.name + '</b> слишком низкие (<b>' + rel + '</b>). Подними отношения до <b>15 (💚 Доверие)</b>, чтобы отдавать приказы на навыки в бою!</div>'
        : (usedThisTurn
          ? '<div class="card" style="font-size:11.5px;border-color:var(--gold);">⏳ В этом ходу (Ход ' + c.turn + ') уже был отдан приказ компаньону. Следующий приказ — на следующем ходу!</div>'
          : '<div class="txt-accent" style="font-size:11px;">⚡ Приказ компаньону <b>не тратит твой ход</b> (лимит: 1 приказ отряду за ход).</div>'));

    var rows = skills.map(function(sk) {
      var unlocked = !ally.isRandom && rel >= sk.reqRel;
      var cdLeft = self.getSkillCd(c, ally.id, sk.id);
      var canUse = unlocked && cdLeft <= 0 && !usedThisTurn;
      return '<div class="card stack" style="' + (canUse ? "border-color:var(--gold);background:rgba(251,191,36,0.08);" : "opacity:0.65;") + '">' +
        '<div class="row-between"><b>' + sk.icon + ' ' + sk.name + '</b><span class="pill ' + (unlocked ? (cdLeft > 0 ? "pill-danger" : "pill-gold") : "") + '">' +
          (!unlocked ? "🔒 Отн. " + sk.reqRel + "+" : (cdLeft > 0 ? "⏳ КД " + cdLeft + " х." : "КД " + sk.cd + " х.")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + sk.desc + '</div>' +
        '<button class="btn ' + (canUse ? "btn-gold" : "btn-ghost") + '" style="padding:7px;font-size:11.5px;" ' + (canUse ? "" : "disabled") + ' onclick="SL.core.compSkills.castInCombat(\'' + ally.id + '\',\'' + sk.id + '\')">' +
          (!unlocked ? "Нужны отношения ≥ " + sk.reqRel : (cdLeft > 0 ? "Перезарядка (" + cdLeft + " х.)" : (usedThisTurn ? "Приказ в этом ходу уже отдан" : "⚡ ПРИМЕНИТЬ НАВЫК"))) +
        '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚡ НАВЫКИ: ' + ally.name.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Класс: <b>' + ally.role + '</b> • HP ' + ally.hp + '/' + ally.maxHp + ' • АТК ' + ally.atk + '</span><span class="pill pill-violet">Отн. ' + rel + '</span></div>' +
        lockBanner +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  },

  castInCombat: function(allyId, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || c.mode !== "gate") return;
    this.ensureCombatFields(c);
    if (c.allySkillUsedTurn === c.turn) { SL.ui.toast("В этом ходу приказ компаньону уже отдан!", "warn"); return; }

    var allies = SL.core.combat.getActiveAllies();
    var ally = allies.find(function(m) { return m.id === allyId; });
    if (!ally || ally.isRandom) return;
    var rel = this.getAllyRel(ally);
    var sk = this.getSkillsForRole(ally.roleKey).find(function(x) { return x.id === skillId; });
    if (!sk || rel < sk.reqRel) { SL.ui.toast("Навык ещё не открыт по отношениям!", "danger"); return; }
    if (this.getSkillCd(c, ally.id, sk.id) > 0) { SL.ui.toast("Навык на перезарядке!", "warn"); return; }

    SL.ui.closeModal();
    c.allySkillUsedTurn = c.turn;
    c.allySkillCds[this.getCdKey(ally.id, sk.id)] = sk.cd;

    var dmg = 0, msg = "";
    var biomeHealMult = 1.0;
    if (s.currentGate && s.currentGate.biomeId && SL.core.dungeons) {
      var bEf = SL.core.dungeons.getBiomeById(s.currentGate.biomeId).effect || {};
      if (bEf.healMult) biomeHealMult = bEf.healMult;
    }

    // === ИСПОЛНЕНИЕ ВСЕХ 21 КЛАССОВЫХ НАВЫКОВ ===
    if (skillId === "cs_heal_1") {
      var hpP = Math.max(12, Math.floor(s.maxHp * 0.28 * biomeHealMult));
      s.hp = Math.min(s.maxHp, s.hp + hpP);
      s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; });
      allies.forEach(function(m) { m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.25 * biomeHealMult)); });
      SL.ui.spawnFloatText("+" + hpP + " HP!", "#10b981");
      msg = "✚ " + ally.name + " применил [Поток Света]: +" + hpP + " HP тебе, +25% HP отряду, кровотечение снято!";
    } else if (skillId === "cs_heal_2") {
      s.injuries = [];
      c.shieldPct = Math.max(c.shieldPct || 0, 0.45);
      var mpAdd = Math.max(8, Math.floor(s.maxMp * 0.20));
      s.mp = Math.min(s.maxMp, s.mp + mpAdd);
      SL.ui.spawnFloatText("ЩИТ -45%!", "#38bdf8");
      msg = "🛡 " + ally.name + " раскрыл [Купол Очищения]: все травмы сняты, щит -45% урона, +" + mpAdd + " MP!";
    } else if (skillId === "cs_heal_3") {
      var hpU = Math.max(25, Math.floor(s.maxHp * 0.55 * biomeHealMult));
      var mpU = Math.max(12, Math.floor(s.maxMp * 0.30));
      s.hp = Math.min(s.maxHp, s.hp + hpU);
      s.mp = Math.min(s.maxMp, s.mp + mpU);
      s.injuries = [];
      allies.forEach(function(m) { m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.50 * biomeHealMult)); });
      SL.core.combat.addMomentum(20);
      SL.ui.spawnFloatText("✨ +" + hpU + " HP!", "#fbbf24");
      msg = "✨ " + ally.name + " сотворил [Чудо Возрождения]: +" + hpU + " HP, +" + mpU + " MP, +50% HP отряду и +20% Импульса!";
    } else if (skillId === "cs_mage_1") {
      dmg = this.calcAllySkillPower(ally, 2.8, { ignoreDef: 0.90, hordeMult: 2.2 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 25);
      SL.ui.playSlash("red"); SL.ui.spawnFloatText("🔥 -" + dmg, "#f59e0b");
      msg = "🔥 " + ally.name + " обрушил [Огненную Волну]: -" + dmg + " HP (игнор брони" + (e.isHorde ? ", AOE по орде!" : "") + ")!";
    } else if (skillId === "cs_mage_2") {
      dmg = this.calcAllySkillPower(ally, 2.2, { ignoreDef: 0.85, hordeMult: 1.3 });
      e.hp -= dmg; e.stunned = true; e.charging = false;
      SL.core.combat.damagePoise(e, 40);
      SL.ui.playSlash("blue"); SL.ui.spawnFloatText("❄️ ОГЛУШЁН!", "#38bdf8");
      msg = "❄️ " + ally.name + " сковал врага [Ледяной Тюрьмой]: -" + dmg + " HP, враг ОГЛУШЁН, -40 Стойки!";
    } else if (skillId === "cs_mage_3") {
      dmg = this.calcAllySkillPower(ally, 4.2, { ignoreDef: 0.95, hordeMult: 3.0 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 70); SL.core.combat.addMomentum(25);
      SL.ui.playSlash("violet"); SL.ui.triggerShake(); SL.ui.spawnFloatText("☄️ -" + dmg, "#c084fc");
      msg = "☄️ " + ally.name + " призвал [Метеоритный Шторм]: -" + dmg + " HP" + (e.isHorde ? " (РАЗГРОМ ОРДЫ!)" : "") + ", -70 Стойки, +25% Импульса!";
    } else if (skillId === "cs_tank_1") {
      c.shieldPct = Math.max(c.shieldPct || 0, 0.55);
      var tHeal = Math.max(10, Math.floor(ally.maxHp * 0.22));
      ally.hp = Math.min(ally.maxHp, ally.hp + tHeal);
      SL.ui.spawnFloatText("🛡 ЩИТ -55%", "#38bdf8");
      msg = "🛡 " + ally.name + " принял [Провокацию Бастиона]: щит -55% урона игроку, танк восстановил +" + tHeal + " HP!";
    } else if (skillId === "cs_tank_2") {
      dmg = this.calcAllySkillPower(ally, 2.0, { ignoreDef: 0.30 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 55);
      var st = Math.random() < 0.65;
      if (st) { e.stunned = true; e.charging = false; }
      SL.ui.playSlash("blue"); SL.ui.spawnFloatText(st ? "🔨 СТАН -" + dmg : "🔨 -" + dmg, "#38bdf8");
      msg = "🔨 " + ally.name + " нанёс [Удар Щитом]: -" + dmg + " HP, -55 Стойки" + (st ? " и ОГЛУШЕНИЕ цели!" : "!");
    } else if (skillId === "cs_tank_3") {
      c.shieldPct = Math.max(c.shieldPct || 0, 0.75);
      allies.forEach(function(m) { m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.20)); });
      s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.15));
      SL.core.combat.damagePoise(e, 65); SL.core.combat.addMomentum(20);
      SL.ui.spawnFloatText("🏰 ЭГИДА -75%!", "#fbbf24");
      msg = "🏰 " + ally.name + " поднял [Несокрушимую Эгиду]: щит -75%, отряд подлечен, -65 Стойки врага, +20% Импульса!";
    } else if (skillId === "cs_ass_1") {
      dmg = this.calcAllySkillPower(ally, 2.9, { ignoreDef: 0.65 });
      e.hp -= dmg; e.bleedTurns = Math.max(e.bleedTurns || 0, 3);
      SL.ui.playSlash("violet"); SL.ui.spawnFloatText("🗡 -" + dmg, "#c084fc");
      msg = "🗡 " + ally.name + " пронзил цель [Клинком из Тени]: -" + dmg + " HP + Кровотечение (3 х.)!";
    } else if (skillId === "cs_ass_2") {
      dmg = this.calcAllySkillPower(ally, 3.4, { ignoreDef: 0.70, execPct: 0.50, execMult: 1.50 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 35);
      SL.ui.playSlash("red"); SL.ui.spawnFloatText("⚡ -" + dmg, "#f43f5e");
      msg = "⚡ " + ally.name + " провёл [Танец Клинков]: -" + dmg + " HP, -35 Стойки!";
    } else if (skillId === "cs_ass_3") {
      dmg = this.calcAllySkillPower(ally, 4.8, { ignoreDef: 1.0, execPct: 0.45, execMult: 1.65 });
      e.hp -= dmg; SL.core.combat.addMomentum(20);
      SL.ui.playSlash("violet"); SL.ui.triggerShake(); SL.ui.spawnFloatText("☠️ -" + dmg, "#f43f5e");
      msg = "☠️ " + ally.name + " исполнил [Смертельный Приговор]: -" + dmg + " чистого урона, +20% Импульса!";
    } else if (skillId === "cs_rng_1") {
      dmg = this.calcAllySkillPower(ally, 2.5, { ignoreDef: 0.45, hordeMult: 2.0 });
      e.hp -= dmg; c.markedTurns = Math.max(c.markedTurns || 0, 2);
      SL.ui.playSlash("blue"); SL.ui.spawnFloatText("🏹 -" + dmg, "#fbbf24");
      msg = "🏹 " + ally.name + " обрушил [Град Стрел]: -" + dmg + " HP" + (e.isHorde ? " (AOE по орде!)" : "") + " + Метка (2 х.)!";
    } else if (skillId === "cs_rng_2") {
      dmg = this.calcAllySkillPower(ally, 3.2, { ignoreDef: 0.80 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 50);
      SL.ui.playSlash("red"); SL.ui.spawnFloatText("🎯 -" + dmg, "#fbbf24");
      msg = "🎯 " + ally.name + " сделал [Пронзающий Выстрел]: -" + dmg + " HP (игнор 80% брони), -50 Стойки!";
    } else if (skillId === "cs_rng_3") {
      dmg = this.calcAllySkillPower(ally, 4.0, { ignoreDef: 0.75, hordeMult: 2.6 });
      e.hp -= dmg; c.markedTurns = Math.max(c.markedTurns || 0, 3);
      SL.core.combat.damagePoise(e, 60); SL.core.combat.addMomentum(20);
      SL.ui.playSlash("violet"); SL.ui.triggerShake(); SL.ui.spawnFloatText("🌩 -" + dmg, "#fbbf24");
      msg = "🌩 " + ally.name + " выпустил [Залп Тысячи Игл]: -" + dmg + " HP, Метка (3 х.), -60 Стойки, +20% Импульса!";
    } else if (skillId === "cs_fgt_1") {
      dmg = this.calcAllySkillPower(ally, 2.6, { ignoreDef: 0.35, hordeMult: 1.4 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 45);
      SL.ui.playSlash("red"); SL.ui.spawnFloatText("⚔️ -" + dmg, "#f59e0b");
      msg = "⚔️ " + ally.name + " провёл [Рассекающий Натиск]: -" + dmg + " HP, -45 Стойки!";
    } else if (skillId === "cs_fgt_2") {
      dmg = this.calcAllySkillPower(ally, 1.8, { ignoreDef: 0.25 });
      e.hp -= dmg; SL.core.combat.addMomentum(28);
      var fHp = Math.floor(s.maxHp * 0.15), fMp = Math.floor(s.maxMp * 0.15);
      s.hp = Math.min(s.maxHp, s.hp + fHp); s.mp = Math.min(s.maxMp, s.mp + fMp);
      SL.ui.spawnFloatText("📯 +28% ИМПУЛЬС!", "#fbbf24");
      msg = "📯 " + ally.name + " издал [Боевой Клич]: -" + dmg + " HP врагу, +" + fHp + " HP, +" + fMp + " MP и +28% Импульса!";
    } else if (skillId === "cs_fgt_3") {
      dmg = this.calcAllySkillPower(ally, 4.3, { ignoreDef: 0.55, hordeMult: 1.5 });
      e.hp -= dmg; SL.core.combat.damagePoise(e, 95); e.bleedTurns = Math.max(e.bleedTurns || 0, 3);
      SL.ui.playSlash("red"); SL.ui.triggerShake(); SL.ui.spawnFloatText("💥 -" + dmg, "#f43f5e");
      msg = "💥 " + ally.name + " обрушил [Сокрушение Титана]: -" + dmg + " HP, -95 Стойки и Кровотечение!";
    } else if (skillId === "cs_sct_1") {
      dmg = this.calcAllySkillPower(ally, 2.0, { ignoreDef: 0.50 });
      e.hp -= dmg; c.markedTurns = Math.max(c.markedTurns || 0, 3);
      SL.core.combat.damagePoise(e, 35);
      e.gold = Math.round((e.gold || 10) * 1.15);
      SL.ui.spawnFloatText("👁 МЕТКА!", "#38bdf8");
      msg = "👁 " + ally.name + " провёл [Анализ Слабости]: -" + dmg + " HP, Метка (3 х.), -35 Стойки, +15% Золота с цели!";
    } else if (skillId === "cs_sct_2") {
      c.dodgeNext = true; SL.core.combat.addMomentum(18);
      SL.ui.spawnFloatText("💨 УКЛОНЕНИЕ!", "#38bdf8");
      msg = "💨 " + ally.name + " бросил [Дымовую Завесу]: полное уклонение от следующей атаки +18% Импульса!";
    } else if (skillId === "cs_sct_3") {
      dmg = this.calcAllySkillPower(ally, 3.5, { ignoreDef: 0.70 });
      e.hp -= dmg; e.stunned = true; e.charging = false;
      c.markedTurns = Math.max(c.markedTurns || 0, 3);
      SL.core.combat.damagePoise(e, 65);
      var stBonus = 2 + Math.floor(Math.random() * 3);
      if (s.currentGate) s.currentGate.lootStones += stBonus;
      SL.ui.playSlash("violet"); SL.ui.spawnFloatText("💎 СТАН -" + dmg, "#fbbf24");
      msg = "💎 " + ally.name + " захлопнул [Смертельный Капкан]: -" + dmg + " HP, враг ОГЛУШЁН, Метка (3 х.) и +" + stBonus + " камн.!";
    }

    SL.core.combat.addCLog("sys", msg);

    if (e.isHorde) {
      var cut = SL.core.combat.syncHordeState(e);
      if (cut > 0 && e.hp > 0) {
        SL.core.combat.addCLog("good", "⚔ Навык напарника срезал тварей орды: -" + cut + " (осталось " + e.count + "/" + e.maxCount + ")!");
      }
    }
    if (e.hp <= 0) {
      SL.core.combat.onVictory();
      return;
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ПОЛЕВОЙ ХИЛ ЦЕЛИТЕЛЯ МЕЖДУ ЗАЛАМИ ВНУТРИ ВРАТ (КД 2 ЗАЛА) ===
  getFieldHealer: function(g) {
    if (!g || !Array.isArray(g.raidSquad)) return null;
    var self = this;
    return g.raidSquad.find(function(m) {
      return m.alive !== false && !m.fled && !m.isRandom && m.roleKey === "healer" && self.getAllyRel(m) >= 15;
    }) || null;
  },

  castFieldHeal: function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!s || !g) return;
    var healer = this.getFieldHealer(g);
    if (!healer) { SL.ui.toast("В отряде нет живого Целителя с Отн. ≥ 15!", "warn"); return; }
    if (typeof g.lastFieldHealRoom === "number" && (g.room - g.lastFieldHealRoom) < 2) {
      SL.ui.toast("Полевой хил восстанавливается (доступен раз в 2 зала)!", "warn");
      return;
    }
    g.lastFieldHealRoom = g.room;
    var rel = this.getAllyRel(healer);
    var pct = rel >= 75 ? 0.45 : (rel >= 45 ? 0.35 : 0.28);
    var pHeal = Math.max(15, Math.floor(s.maxHp * pct));
    s.hp = Math.min(s.maxHp, s.hp + pHeal);
    s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; });
    (g.raidSquad || []).forEach(function(m) {
      if (m.alive !== false && !m.fled) {
        m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * pct));
      }
    });
    g.roomText = "✚ Целитель <b>" + healer.name + "</b> применил полевое исцеление: тебе +" + pHeal + " HP (и +" + Math.round(pct * 100) + "% HP всему отряду), кровотечение снято!";
    SL.ui.spawnFloatText("✚ +" + pHeal + " HP!", "#10b981");
    SL.ui.toast(healer.name + " подлечил весь отряд!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ АКТИВНЫХ НАВЫКОВ КОМПАНЬОНОВ В БОЙ, ДАНЖ И ДОСЬЕ (v0.6.6)
// ==========================================
(function() {
  // 1. Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.6.6";
    return s;
  };

  // 2. Тик перезарядок навыков компаньонов каждый ход врага
  var origEnemyTurn = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "gate") {
      SL.core.compSkills.tickCooldowns(c);
    }
    return origEnemyTurn.call(this, extraCounter);
  };

  // 3. Кликабельная панель «⚡ Навыки компаньонов» прямо на экране боя!
  var origViewCombat = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "gate") {
      SL.core.compSkills.ensureCombatFields(c);
      var allies = SL.core.combat.getActiveAllies();
      if (allies.length > 0) {
        var usedTurn = (c.allySkillUsedTurn === c.turn);
        var btns = allies.map(function(m) {
          var rel = SL.core.compSkills.getAllyRel(m);
          var ready = !usedTurn && SL.core.compSkills.hasReadySkill(c, m);
          var locked = m.isRandom || rel < 15;
          var statusTxt = locked ? "🔒 Отн.15+" : (usedTurn ? "⏳ Ход" : (ready ? "⚡ Готов" : "⏳ КД"));
          var cls = ready ? "btn-gold" : "btn-ghost";
          return '<button class="btn ' + cls + '" style="padding:5px 7px;font-size:10.5px;width:auto;flex:1 1 46%;justify-content:space-between;" onclick="SL.core.compSkills.openAllySkillModal(\'' + m.id + '\')">' +
            '<span>' + m.name.split(" ")[0] + ' <span class="txt-dim">(' + m.role.slice(0, 4) + '.)</span></span><b>' + statusTxt + '</b></button>';
        }).join("");

        var panel = '<div class="card stack" style="padding:6px 8px;border-color:rgba(251,191,36,0.5);background:rgba(251,191,36,0.06);">' +
          '<div class="row-between" style="font-size:10.5px;"><b class="txt-gold">⚡ НАВЫКИ КОМПАНЬОНОВ (Нажми на бойца)</b><span class="txt-dim">' + (usedTurn ? "Приказ в ходу отдан" : "1 приказ/ход • без траты хода") + '</span></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + btns + '</div>' +
        '</div>';

        var anchor = '<div class="ally-grid">';
        if (html.indexOf(anchor) !== -1) {
          html = html.replace(anchor, panel + anchor);
        }
      }
    }
    return html;
  };

  // 4. Кнопка «✚ Полевой хил Целителя» на экране прохождения комнат Врат (viewGate)!
  var origViewGate = SL.ui.viewGate;
  SL.ui.viewGate = function() {
    var html = origViewGate.call(this);
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!g) return html;
    var healer = SL.core.compSkills.getFieldHealer(g);
    if (healer) {
      var onCd = (typeof g.lastFieldHealRoom === "number" && (g.room - g.lastFieldHealRoom) < 2);
      var hBtn = '<button class="btn ' + (onCd ? "btn-ghost" : "btn-primary") + '" ' + (onCd ? "disabled" : "") + ' onclick="SL.core.compSkills.castFieldHeal()">' +
        (onCd ? "⏳ Полевой хил (" + healer.name + ") — готов через " + (2 - (g.room - g.lastFieldHealRoom)) + " зал." : "✚ Полевой хил: " + healer.name + " (лечит весь отряд!)") + '</button>';
      html = html.replace('onclick="SL.core.world.exploreGateRoom()">', 'onclick="SL.core.world.exploreGateRoom()">');
      var idxBtn = html.indexOf('<button class="btn btn-ghost"');
      if (idxBtn !== -1) {
        html = html.slice(0, idxBtn) + hBtn + html.slice(idxBtn);
      }
    }
    return html;
  };

  // 5. Показываем 3 активных навыка компаньона в его Досье!
  var origShowDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origShowDossier.call(this, hunterId);
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead || hunterId === "kr_jinwoo") return;
    var box = document.getElementById("modal-box");
    if (!box) return;

    var rel = SL.core.relations ? SL.core.relations.getRel(hunterId) : 0;
    var skills = SL.core.compSkills.getSkillsForRole(h.roleKey);
    var skRows = skills.map(function(sk) {
      var open = rel >= sk.reqRel;
      return '<div style="font-size:10.5px;margin-top:3px;padding:3px 6px;border-radius:4px;' + (open ? "background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.45);" : "opacity:0.55;background:rgba(255,255,255,0.03);") + '">' +
        '<div class="row-between"><b class="' + (open ? "txt-accent" : "txt-dim") + '">' + (open ? sk.icon + " " : "🔒 ") + sk.name + '</b><span class="pill">Отн. ' + sk.reqRel + '+ • КД ' + sk.cd + '</span></div>' +
        '<div class="txt-dim">' + sk.desc + '</div></div>';
    }).join("");

    var block = '<div class="card stack" style="border-color:rgba(56,189,248,0.45);font-size:11px;">' +
      '<div class="row-between"><b class="txt-accent">⚡ Активные навыки в данже (15 / 45 / 75)</b></div>' +
      skRows + '</div>';

    var html = box.innerHTML;
    var idx = html.lastIndexOf('<div class="stack">');
    if (idx !== -1) {
      box.innerHTML = html.slice(0, idx) + block + html.slice(idx);
    }
  };

  // 6. Подзаголовок Главного Меню v0.6.6
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.5 (Этап 16/21) • 5 Скрытых сложностей Врат и Честные Орды (Кол-во × HP)",
      "v0.6.6 (Этап 17/21) • Активные Навыки Компаньонов в Данже (клик в бою + полевой хил)"
    );
  };
})();
