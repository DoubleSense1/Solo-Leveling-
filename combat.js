window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 5А + 5Б (v0.3.9): ГЛУБОКАЯ КОМАНДНАЯ БОЁВКА
// Формация (Авангард/Тыл), Стойка/Пробитие, Импульс Маны (AOE),
// Тактические приказы (Баланс / Штурм / Глухой щит / Фокус),
// Живые ходы отряда до 8 бойцов и ОКОНЧАТЕЛЬНАЯ СМЕРТЬ NPC В БОЮ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.3.9";
}

(function() {
  var VANGUARD_ROLES = { tank: true, fighter: true, assassin: true };
  var ROLE_ICONS = {
    tank: "🛡", healer: "✚", mage: "🔮", assassin: "🗡",
    ranger: "🏹", fighter: "⚔", scout: "👁"
  };

  var ORDERS = {
    balanced: {
      id: "balanced", label: "⚖ Баланс",
      hint: "Стандартный строй без бонусов и штрафов."
    },
    assault: {
      id: "assault", label: "⚔ Штурм",
      hint: "Отряд: +30% урона, +10% крита • Риск: +25% входящего урона!"
    },
    shield: {
      id: "shield", label: "🛡 Глухой щит",
      hint: "Отряд: -40% входящего урона, хил +35%, агро танков макс. • Урон -25%"
    },
    focus: {
      id: "focus", label: "🎯 Фокус",
      hint: "+60% по Стойке врага, +18% по Боссам/Предбоссам, +Импульс (без AOE)"
    }
  };

  function isVanguardRole(roleKey) {
    return !!VANGUARD_ROLES[roleKey || "fighter"];
  }

  function getRoleIcon(roleKey) {
    return ROLE_ICONS[roleKey || "fighter"] || "⚔";
  }

  SL.core.combat = {
    ORDERS: ORDERS,

    ensureFields: function(c) {
      if (!c) return;
      var e = c.enemy;
      if (!c.cooldowns) c.cooldowns = {};
      if (typeof c.momentum !== "number") c.momentum = 0;
      if (!c.playerLine) c.playerLine = "vanguard";
      if (!c.order || !ORDERS[c.order]) c.order = "balanced";
      if (typeof c.markedTurns !== "number") c.markedTurns = 0;
      if (typeof c.counterReady !== "boolean") c.counterReady = false;
      if (typeof c.allyDiedThisBattle !== "boolean") c.allyDiedThisBattle = false;
      if (e) {
        if (typeof e.maxPoise !== "number") {
          e.maxPoise = c.isBoss ? 180 : (e.isMiniboss ? 140 : 100);
          e.poise = e.maxPoise;
        }
        if (typeof e.poise !== "number") e.poise = e.maxPoise;
        if (typeof e.brokenTurns !== "number") e.brokenTurns = 0;
      }
      var s = SL.core.state.run;
      if (s && s.currentGate) {
        if (!Array.isArray(s.currentGate.fallenAllies)) s.currentGate.fallenAllies = [];
        if (Array.isArray(s.currentGate.raidSquad)) {
          s.currentGate.raidSquad.forEach(function(m) {
            if (typeof m.maxHp !== "number" || m.maxHp <= 0) m.maxHp = m.hp || 80;
            if (typeof m.hp !== "number") m.hp = m.maxHp;
            if (typeof m.alive !== "boolean") m.alive = true;
            if (typeof m.fled !== "boolean") m.fled = false;
            if (typeof m.lastStandUsed !== "boolean") m.lastStandUsed = false;
            if (!m.line) m.line = isVanguardRole(m.roleKey) ? "vanguard" : "rear";
          });
        }
      }
    },

    getSquad: function() {
      var s = SL.core.state.run;
      if (!s || !s.combat || s.combat.mode !== "gate") return [];
      if (!s.currentGate || !Array.isArray(s.currentGate.raidSquad)) return [];
      return s.currentGate.raidSquad;
    },

    getActiveAllies: function() {
      return this.getSquad().filter(function(m) {
        return m.alive !== false && !m.fled && m.hp > 0;
      });
    },

    setOrder: function(orderId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (!c || !ORDERS[orderId]) return;
      this.ensureFields(c);
      if (c.order === orderId) return;
      c.order = orderId;
      this.addCLog("sys", "📢 ПРИКАЗ ОТРЯДУ: «" + ORDERS[orderId].label + "» — " + ORDERS[orderId].hint);
      SL.core.state.saveRun();
      SL.ui.render();
    },

    start: function(template, isBoss) {
      var s = SL.core.state.run;
      var gRank = (s.currentGate && s.currentGate.rank) ? s.currentGate.rank : (template.rank || "E");
      var enemy = SL.core.raid.buildHordeEnemy(template, gRank, isBoss);
      enemy.charging = false;
      enemy.stunned = false;
      enemy.bleedTurns = 0;
      enemy.maxPoise = isBoss ? 180 : (enemy.isMiniboss ? 140 : 100);
      enemy.poise = enemy.maxPoise;
      enemy.brokenTurns = 0;

      // Сбрасываем одноразовый "Последний рубеж" союзникам в начале нового боя
      var sq = (s.currentGate && Array.isArray(s.currentGate.raidSquad)) ? s.currentGate.raidSquad : [];
      sq.forEach(function(m) { m.lastStandUsed = false; });

      var w = SL.core.state.getWeapon();
      var hasFrontAlly = sq.some(function(m) { return m.alive !== false && !m.fled && isVanguardRole(m.roleKey); });
      var startLine = (hasFrontAlly && (w.kind === "Посох" || w.kind === "Лук")) ? "rear" : "vanguard";

      var openMsg = enemy.isHorde
        ? "👹 НАСТУПАЕТ ОРДА (" + enemy.count + " врагов): " + enemy.baseName + " [" + enemy.rank + "-ранг]!"
        : "ВРАГ: " + enemy.name + " [" + enemy.rank + "-ранг]!";

      s.combat = {
        mode: "gate",
        enemy: enemy,
        isBoss: !!isBoss,
        turn: 1,
        guarding: false,
        counterReady: false,
        dodgeNext: false,
        shieldPct: 0,
        momentum: 0,
        playerLine: startLine,
        order: "balanced",
        markedTurns: 0,
        allyDiedThisBattle: false,
        cooldowns: {},
        log: [{ type: (isBoss || enemy.isMiniboss) ? "bad" : "warn", text: openMsg }]
      };
      this.ensureFields(s.combat);
      SL.core.state.screen = "combat";
      SL.core.state.saveRun();
      SL.ui.render();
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
        isHorde: false, count: 1, maxCount: 1,
        poise: 150, maxPoise: 150, brokenTurns: 0,
        telegraph: h.name + " готовит технику: «" + h.signature + "»!",
        specialMult: 1.95, injuryChance: lethal ? 75 : 25, bleedChance: lethal ? 45 : 0,
        charging: false, stunned: false, bleedTurns: 0, isJinWoo: !!h.isJinWoo
      };

      s.combat = {
        mode: lethal ? "hunter_kill" : "hunter_duel",
        hunterId: h.id,
        enemy: enemy,
        isBoss: true,
        turn: 1,
        guarding: false,
        counterReady: false,
        dodgeNext: false,
        shieldPct: 0,
        momentum: 0,
        playerLine: "vanguard",
        order: "balanced",
        markedTurns: 0,
        allyDiedThisBattle: false,
        cooldowns: {},
        log: [{ type: lethal ? "bad" : "sys", text: lethal ? "☠ СМЕРТЕЛЬНАЯ ЗАСАДА против " + h.name + "!" : "⚔ ДУЭЛЬ против " + h.name + "!" }]
      };
      SL.core.state.screen = "combat";
      SL.core.state.saveRun();
      SL.ui.render();
    },

    addCLog: function(type, text) {
      var c = SL.core.state.run.combat; if (!c) return;
      c.log.unshift({ type: type, text: text });
      if (c.log.length > 28) c.log.pop();
    },

    addMomentum: function(amount) {
      var c = SL.core.state.run.combat; if (!c) return;
      c.momentum = Math.max(0, Math.min(100, (c.momentum || 0) + amount));
    },

    damagePoise: function(e, amount) {
      if (!e || e.hp <= 0 || e.brokenTurns > 0 || amount <= 0) return false;
      e.poise = Math.max(0, e.poise - Math.round(amount));
      if (e.poise <= 0) {
        e.brokenTurns = 2;
        e.stunned = true;
        var canceled = e.charging;
        e.charging = false;
        SL.ui.spawnFloatText("ПРОБИТИЕ!", "#fbbf24");
        SL.ui.triggerShake();
        this.addCLog("sys", "💥 ПРОБИТИЕ СТОЙКИ! " + e.name + " оглушён и получает +45% урона (2 хода)" + (canceled ? " — коронная атака СОРВАНА!" : "!"));
        return true;
      }
      return false;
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

    togglePlayerLine: function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (!c) return;
      this.ensureFields(c);
      if (c.mode !== "gate" || this.getActiveAllies().length === 0) {
        SL.ui.toast("В одиночном бою ты всегда в Авангарде!", "warn");
        return;
      }
      c.playerLine = (c.playerLine === "vanguard") ? "rear" : "vanguard";
      this.addCLog("sys", c.playerLine === "vanguard"
        ? "🛡 Ты шагнул в АВАНГАРД (+15% ближний урон, +20% пробитие стойки, высокое агро)."
        : "🏹 Ты отошёл в ТЫЛ (-35% входящего урона, +18% магия/крит).");
      SL.core.state.saveRun();
      SL.ui.render();
    },

    calcDamage: function(opts) {
      var s = SL.core.state.run, c = s.combat, e = c.enemy;
      var w = SL.core.state.getWeapon(), pass = SL.core.state.getPassiveTotals();
      var kEff = SL.core.state.getKarmaEffects();
      var statName = opts.stat || "str";
      var statVal = (s.stats[statName] || s.stats.str) + (pass[statName] || 0);
      var raw = (statVal * 1.9 + w.atk) * (opts.dmgMult || 1.0);
      raw *= (1 + (pass.atkPct + kEff.atkPct + (c.berserkActive ? 35 : 0)) / 100);
      if (opts.ignoreArmor) raw *= (1 + pass.magicPct / 100);

      if (c.playerLine === "vanguard" && !opts.ignoreArmor) raw *= 1.15;
      if (c.playerLine === "rear" && (opts.ignoreArmor || statName === "int" || statName === "per" || w.kind === "Лук" || w.kind === "Посох")) {
        raw *= 1.18;
      }

      if (e.isHorde && opts.aoe && c.order !== "focus") raw *= 1.65;
      if (c.order === "focus" && (c.isBoss || e.isMiniboss)) raw *= 1.15;
      if (e.brokenTurns > 0) raw *= 1.45;
      if (c.markedTurns > 0) raw *= 1.15;

      if (s.fatigue >= 75) raw *= 0.84;
      if (s.hunger <= 15) raw *= 0.80;
      if (opts.execMult && (e.hp / e.maxHp) <= 0.45) raw *= opts.execMult;

      var armor = opts.ignoreArmor ? 0 : (opts.pierce ? e.def * 0.35 : e.def);
      var dmg = Math.max(2, Math.floor(raw - armor * 0.68));
      var critChance = 5 + w.crit + Math.floor((s.stats.per + pass.per) * 0.55) + pass.crit + kEff.crit + (opts.bonusCrit || 0);
      if (c.playerLine === "rear") critChance += 8;
      var isCrit = (Math.random() * 100) < critChance;
      if (isCrit) dmg = Math.floor(dmg * 1.68);
      return { dmg: dmg, isCrit: isCrit };
    },

    playerAction: function(action, skillId) {
      var s = SL.core.state.run, c = s.combat; if (!c) return;
      this.ensureFields(c);
      var e = c.enemy;
      if (e && e.hp <= 0) {
        c._v97VicLock = false; c._v97VicLockKey = null;
        c._v87VictoryQueued = false; c._v87VicLockKey = null;
        this.onVictory();
        return;
      }
      c.guarding = false;
      c.counterReady = false;
      c.shieldPct = 0;

      var poiseMult = ((c.playerLine === "vanguard") ? 1.20 : 0.90) * (c.order === "focus" ? 1.40 : 1.0);

      if (action === "attack") {
        var res = this.calcDamage({ dmgMult: 1.0, stat: "str" });
        e.hp -= res.dmg;
        SL.ui.playSlash("blue");
        SL.ui.spawnFloatText((res.isCrit ? "КРИТ -" : "-") + res.dmg, res.isCrit ? "#fbbf24" : "#38bdf8");
        this.addMomentum((res.isCrit ? 22 : 15) + (c.order === "focus" ? 6 : 0));
        this.damagePoise(e, (res.isCrit ? 22 : 14) * poiseMult);
        var passAtk = SL.core.state.getPassiveTotals();
        if (passAtk.lifesteal > 0) {
          var pls = Math.max(1, Math.floor(res.dmg * passAtk.lifesteal));
          s.hp = Math.min(s.maxHp, s.hp + pls);
          this.addCLog("good", (res.isCrit ? "КРИТ! " : "") + "Удар: -" + res.dmg + " HP (Вампиризм +" + pls + " HP).");
        } else {
          this.addCLog("good", (res.isCrit ? "КРИТ! " : "") + "Удар: -" + res.dmg + " HP.");
        }
      } else if (action === "heavy") {
        if (Math.random() * 100 < Math.min(92, 68 + s.stats.agi * 1.1)) {
          var hRes = this.calcDamage({ dmgMult: 1.50, stat: "str", bonusCrit: 8, pierce: true });
          e.hp -= hRes.dmg;
          SL.ui.playSlash("red");
          SL.ui.spawnFloatText((hRes.isCrit ? "КРИТ -" : "-") + hRes.dmg, "#f59e0b");
          this.addMomentum(25 + (c.order === "focus" ? 8 : 0));
          this.damagePoise(e, (hRes.isCrit ? 42 : 30) * poiseMult);
          this.addCLog("good", (hRes.isCrit ? "СОКРУШИТЕЛЬНЫЙ КРИТ! " : "") + "Пробой стойки: -" + hRes.dmg + " HP.");
        } else {
          SL.ui.spawnFloatText("ПРОМАХ!", "#f43f5e");
          this.addCLog("bad", "ПРОМАХ! Враг перехватывает инициативу!");
          this.alliesTurn();
          if (e.hp <= 0) { this.onVictory(); return; }
          this.enemyTurn(true);
          return;
        }
      } else if (action === "guard") {
        c.guarding = true;
        c.counterReady = true;
        var mpRec = Math.max(8, Math.floor(s.maxMp * 0.14));
        s.mp = Math.min(s.maxMp, s.mp + mpRec);
        this.addMomentum(20);
        SL.ui.spawnFloatText("СТОЙКА +" + mpRec + " MP", "#38bdf8");
        this.addCLog("sys", "Защитная стойка (-60% урона, контратака, +" + mpRec + " MP, +20% Импульса).");
      } else if (action === "surge") {
        if (c.momentum < 100) { SL.ui.toast("Нужно 100% Импульса Маны!", "warn"); return; }
        c.momentum = 0;
        var isH = !!e.isHorde;
        var surgeRes = this.calcDamage({
          dmgMult: isH ? 1.55 : 2.05,
          stat: s.stats.int > s.stats.str ? "int" : "str",
          aoe: isH,
          pierce: true,
          bonusCrit: 18
        });
        e.hp -= surgeRes.dmg;
        SL.ui.playSlash("violet");
        SL.ui.spawnFloatText((isH ? "AOE -" : "ПРОРЫВ -") + surgeRes.dmg, "#c084fc");
        this.damagePoise(e, Math.round(e.maxPoise * 0.55));
        this.addCLog("sys", "🌪 ВИХРЬ МАНЫ (" + (isH ? "массовый удар по орде" : "пробитие босса") + "): -" + surgeRes.dmg + " HP!");
      } else if (action === "skill") {
        var sk = SL.core.state.findSkill(skillId); if (!sk) return;
        if ((c.cooldowns[skillId] || 0) > 0) { SL.ui.toast("Перезарядка!", "danger"); return; }
        if (s.mp < sk.mpCost) { SL.ui.toast("Мало маны!", "danger"); return; }
        s.mp -= sk.mpCost;
        if (sk.cd > 0) c.cooldowns[skillId] = sk.cd + 1;
        var eff = Object.assign({}, sk.effect || {});
        if (eff.ignoreArmor || (sk.desc && (sk.desc.toLowerCase().indexOf("волн") !== -1 || sk.desc.toLowerCase().indexOf("вихр") !== -1 || sk.desc.toLowerCase().indexOf("масс") !== -1 || sk.desc.toLowerCase().indexOf("взрыв") !== -1))) {
          eff.aoe = true;
        }
        if (eff.selfHpPct) {
          var selfLoss = Math.max(1, Math.floor(s.maxHp * eff.selfHpPct));
          s.hp = Math.max(1, s.hp - selfLoss);
          this.addCLog("warn", "Жертва крови: -" + selfLoss + " HP.");
        }
        if (eff.healPct) {
          var heal = Math.floor(s.maxHp * eff.healPct);
          s.hp = Math.min(s.maxHp, s.hp + heal);
          if (eff.cureBleed) s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; });
          if (eff.dodgeNext) c.dodgeNext = true;
          if (eff.shieldPct) c.shieldPct = Math.max(c.shieldPct || 0, eff.shieldPct);
          this.getActiveAllies().forEach(function(a) {
            a.hp = Math.min(a.maxHp, a.hp + Math.floor(a.maxHp * eff.healPct * 0.45));
          });
          this.addMomentum(14);
          SL.ui.spawnFloatText("+" + heal + " ОЗ", "#10b981");
          this.addCLog("sys", "[" + sk.name + "] +" + heal + " ОЗ (+поддержка отряда)!");
        } else {
          var hitsN = (eff.hits && eff.hits > 1) ? eff.hits : 1;
          var totalDmg = 0, crits = 0, anyCrit = false;
          if (hitsN > 1) {
            var comboScale = 1 + (hitsN - 1) * 0.03;
            var perHitEff = Object.assign({}, eff, { dmgMult: (eff.dmgMult / hitsN) * comboScale });
            if (eff.ignoreArmor || (sk.desc && /волн|вихр|масс|взрыв|шквал|град|шторм/.test(sk.desc.toLowerCase()))) {
              perHitEff.aoe = true;
            }
            for (var hIdx = 0; hIdx < hitsN; hIdx++) {
              var hRes2 = this.calcDamage(perHitEff);
              totalDmg += hRes2.dmg;
              if (hRes2.isCrit) { crits += 1; anyCrit = true; }
            }
          } else {
            var sRes = this.calcDamage(eff);
            totalDmg = sRes.dmg;
            anyCrit = !!sRes.isCrit;
            if (anyCrit) crits = 1;
          }
          e.hp -= totalDmg;
          SL.ui.playSlash((sk.school || "").indexOf("Тьма") !== -1 || (sk.school || "").indexOf("Тень") !== -1 ? "violet" : "blue");
          if (hitsN > 1) {
            SL.ui.spawnFloatText((crits > 0 ? "⚡ КРИТ×" + crits + " -" : "⚡×" + hitsN + " -") + totalDmg, crits > 0 ? "#fbbf24" : "#c084fc");
          } else {
            SL.ui.spawnFloatText((anyCrit ? "КРИТ -" : "-") + totalDmg, "#c084fc");
          }
          this.addMomentum(18 + (hitsN > 1 ? hitsN : 0));
          this.damagePoise(e, ((eff.stunChance ? 38 : 22) + (hitsN - 1) * 6) * poiseMult);
          if (eff.dodgeNext) c.dodgeNext = true;
          if (eff.shieldPct) c.shieldPct = Math.max(c.shieldPct || 0, eff.shieldPct);
          if (eff.bleed && Math.random() * 100 < eff.bleed) { e.bleedTurns = 3; this.addCLog("warn", "🩸 Кровотечение цели (3 хода)!"); }
          var hitLabel = hitsN > 1 ? ("Серия " + hitsN + " уд." + (crits ? " (" + crits + " крит!) " : " ")) : (anyCrit ? "КРИТ! " : "");
          if (eff.lifesteal) {
            var ls = Math.max(1, Math.floor(totalDmg * eff.lifesteal));
            s.hp = Math.min(s.maxHp, s.hp + ls);
            this.addCLog("sys", "[" + sk.name + "] " + hitLabel + "-" + totalDmg + " ОЗ, вампиризм +" + ls + " ОЗ!");
          } else {
            this.addCLog("sys", "[" + sk.name + "] " + hitLabel + (eff.aoe && e.isHorde && c.order !== "focus" ? "(AOE) " : "") + "-" + totalDmg + " ОЗ.");
          }
          if (eff.stunChance && Math.random() * 100 < eff.stunChance) {
            e.stunned = true;
            e.charging = false;
            this.addCLog("good", "❄️ Противник ОГЛУШЁН!");
          }
        }
        if (SL.core.combat.applyArcaneSkillEffects) {
          SL.core.combat.applyArcaneSkillEffects(s, c, eff);
        }
        if (eff.mpRestorePct) {
          var mpBack = Math.max(5, Math.floor(s.maxMp * eff.mpRestorePct));
          s.mp = Math.min(s.maxMp, s.mp + mpBack);
          this.addCLog("good", "💧 +" + mpBack + " Маны восстановлено!");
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
          SL.core.state.addLog("warn", "Отряд отступил из боя с " + e.name + "!");
          s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
          SL.core.time.advancePhase(1, 12); SL.ui.render(); return;
        } else {
          this.addCLog("bad", "Побег сорвался! Удар в спину!");
          this.enemyTurn(true);
          return;
        }
      }

      if (e.hp > 0 && e.bleedTurns > 0) {
        var dot = Math.max(4, Math.floor(e.maxHp * 0.06));
        e.hp -= dot; e.bleedTurns -= 1;
        this.addCLog("warn", "Кровотечение цели: -" + dot + " HP.");
      }
      var killedP = this.syncHordeState(e);
      if (killedP > 0 && e.hp > 0) {
        this.addCLog("sys", "⚔ Ты срезал тварей орды: -" + killedP + " (осталось " + e.count + "/" + e.maxCount + ")!");
      }
      if (e.hp <= 0) { this.onVictory(); return; }

      this.alliesTurn();
      if (e.hp <= 0) { this.onVictory(); return; }

      this.enemyTurn(false);
    },

    alliesTurn: function() {
      var s = SL.core.state.run, c = s.combat, e = c.enemy;
      var allies = this.getActiveAllies();
      if (!allies.length || e.hp <= 0) return;

      var ord = c.order || "balanced";
      var orderDmgMult = (ord === "assault") ? 1.30 : ((ord === "shield") ? 0.75 : ((ord === "focus" && (c.isBoss || e.isMiniboss)) ? 1.18 : 1.0));
      var orderPoiseMult = (ord === "focus") ? 1.60 : ((ord === "assault") ? 1.15 : 1.0);
      var orderCritBonus = (ord === "assault") ? 10 : 0;
      var orderHealMult = (ord === "shield") ? 1.35 : 1.0;

      var totalAllyDmg = 0;
      var totalPoise = 0;
      var healNotes = [];
      var specialNotes = [];
      var self = this;

      allies.forEach(function(m) {
        if (e.hp <= 0) return;
        var rk = m.roleKey || "fighter";

        // ЦЕЛИТЕЛЬ: лечит самого просевшего живого бойца отряда (или игрока)
        if (rk === "healer") {
          var candidates = [{ isPlayer: true, name: s.name, hp: s.hp, maxHp: s.maxHp, pct: s.hp / s.maxHp }];
          allies.forEach(function(a) {
            candidates.push({ isPlayer: false, ref: a, name: a.name, hp: a.hp, maxHp: a.maxHp, pct: a.hp / a.maxHp });
          });
          candidates.sort(function(a, b) { return a.pct - b.pct; });
          var low = candidates[0];
          var threshold = (ord === "shield") ? 0.95 : 0.88;
          if (low && low.pct < threshold) {
            var hVal = Math.max(12, Math.floor(low.maxHp * 0.22 * orderHealMult));
            if (low.isPlayer) {
              s.hp = Math.min(s.maxHp, s.hp + hVal);
              if (s.injuries.indexOf("Кровотечение") !== -1) {
                s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; });
              }
            } else {
              low.ref.hp = Math.min(low.ref.maxHp, low.ref.hp + hVal);
            }
            healNotes.push(m.name.split(" ")[0] + "→" + low.name.split(" ")[0] + " +" + hVal);
            return;
          }
        }

        var mult = 0.85, ignoreArm = false, aoe = false, poiseHit = 6;
        if (rk === "tank") { mult = 0.68; poiseHit = 12; }
        else if (rk === "fighter") { mult = 0.92; poiseHit = 10; }
        else if (rk === "assassin") { mult = 1.05; poiseHit = 7; if ((e.hp / e.maxHp) <= 0.45 || e.brokenTurns > 0) mult *= 1.35; }
        else if (rk === "ranger") { mult = 0.92; poiseHit = 7; }
        else if (rk === "mage") { mult = 1.02; ignoreArm = true; aoe = (ord !== "focus"); poiseHit = 8; }
        else if (rk === "scout") { mult = 0.78; poiseHit = 6; if (c.markedTurns <= 0) { c.markedTurns = 2; specialNotes.push("👁 Метка (+15%)"); } self.addMomentum(6); }
        else if (rk === "healer") { mult = 0.50; ignoreArm = true; poiseHit = 4; }

        // Бонусы характеров в бою
        if (m.traitKey === "brave" && (c.isBoss || e.isMiniboss)) mult *= 1.12;
        if (m.traitKey === "loyal" && c.allyDiedThisBattle) mult *= 1.15;
        if (m.traitKey === "psycho" && (m.hp / m.maxHp) <= 0.40) mult *= 1.25;

        mult *= orderDmgMult;
        if (e.isHorde && aoe) mult *= 1.55;
        if (e.brokenTurns > 0) mult *= 1.45;
        if (c.markedTurns > 0) mult *= 1.15;

        var raw = (m.atk || 15) * mult;
        var arm = ignoreArm ? (e.def * 0.30) : (rk === "ranger" ? e.def * 0.65 : e.def);
        var dmg = Math.max(2, Math.floor(raw - arm * 0.52));
        var cr = (m.crit || 10) + orderCritBonus + (rk === "assassin" ? 16 : (rk === "ranger" ? 12 : 0));
        if (Math.random() * 100 < cr) dmg = Math.floor(dmg * 1.55);

        e.hp -= dmg;
        totalAllyDmg += dmg;
        totalPoise += poiseHit * orderPoiseMult;
      });

      if (totalPoise > 0) this.damagePoise(e, totalPoise);
      this.addMomentum(Math.min(22, allies.length * (ord === "focus" ? 4 : 3)));

      var killedA = this.syncHordeState(e);
      if (totalAllyDmg > 0) {
        this.addCLog("good", "👥 Отряд (" + allies.length + " • " + ORDERS[ord].label + ") нанёс -" + totalAllyDmg + " HP" + (killedA > 0 ? " (срезано -" + killedA + " из орды)" : "") + (specialNotes.length ? " • " + specialNotes[0] : "") + "!");
      }
      if (healNotes.length > 0) {
        this.addCLog("sys", "✚ Лечение: " + healNotes.join(", "));
      }
    },

    enemyTurn: function(extraCounter) {
      var s = SL.core.state.run, c = s.combat, e = c.enemy;
      var pass = SL.core.state.getPassiveTotals(), armor = SL.core.state.getArmor(), clothes = SL.core.state.getClothes();
      Object.keys(c.cooldowns).forEach(function(k) { if (c.cooldowns[k] > 0) c.cooldowns[k] -= 1; });
      if (c.markedTurns > 0) c.markedTurns -= 1;

      var ord = c.order || "balanced";
      var orderTakenMult = (ord === "assault") ? 1.25 : ((ord === "shield") ? 0.60 : 1.0);

      if (e.stunned && !extraCounter) {
        e.stunned = false;
        this.addCLog("warn", "💫 " + e.name + " оглушён и пропускает ход!");
      } else {
        var mult = e.charging ? (e.specialMult || 1.8) : 1.0;
        if (extraCounter) mult *= 1.15;

        var activeAllies = this.getActiveAllies();

        if (c.mode !== "gate" || activeAllies.length === 0) {
          this.applyEnemyHitToPlayer(e, mult, extraCounter, pass, armor, clothes);
        } else {
          var hitCount = (e.charging || (e.isHorde && e.count >= 8)) ? Math.min(3, 1 + activeAllies.length) : 1;
          var splashMult = hitCount > 1 ? 0.68 : 1.0;

          var pool = [];
          var hasFrontAllies = activeAllies.some(function(a) { return a.line === "vanguard"; });
          var pWeight = (c.playerLine === "vanguard") ? 2.2 : (hasFrontAllies ? 0.35 : 1.8);
          pool.push({ isPlayer: true, weight: pWeight });

          activeAllies.forEach(function(a) {
            var wgt = 1.0;
            if (a.roleKey === "tank") wgt = (ord === "shield") ? 6.5 : 4.6;
            else if (a.line === "vanguard") wgt = 2.0;
            else wgt = hasFrontAllies || c.playerLine === "vanguard" ? 0.45 : 1.4;
            pool.push({ isPlayer: false, ally: a, weight: wgt });
          });

          var chosen = [];
          for (var h = 0; h < hitCount && pool.length > 0; h++) {
            var sumW = 0;
            pool.forEach(function(x) { sumW += x.weight; });
            var r = Math.random() * sumW, acc = 0, pickIdx = 0;
            for (var j = 0; j < pool.length; j++) {
              acc += pool[j].weight;
              if (r <= acc) { pickIdx = j; break; }
            }
            chosen.push(pool.splice(pickIdx, 1)[0]);
          }

          var allyHitLogs = [];
          var self = this;
          chosen.forEach(function(t) {
            if (t.isPlayer) {
              self.applyEnemyHitToPlayer(e, mult * splashMult * orderTakenMult, extraCounter, pass, armor, clothes);
            } else {
              var a = t.ally;
              var aDef = (a.def || 5) + (a.roleKey === "tank" ? 12 : 0);
              var aDmg = Math.max(3, Math.floor((e.atk * mult * splashMult - aDef * 0.65) * orderTakenMult));
              if (a.roleKey === "tank") aDmg = Math.max(2, Math.floor(aDmg * 0.72));
              if (a.line === "rear") aDmg = Math.max(2, Math.floor(aDmg * 0.80));
              a.hp = Math.max(0, a.hp - aDmg);

              if (a.hp <= 0) {
                // ОДНОРАЗОВЫЙ "ПОСЛЕДНИЙ РУБЕЖ" (1 HP) ТОЛЬКО ДЛЯ ТАНКА ИЛИ ПОД ПРИКАЗОМ "ГЛУХОЙ ЩИТ"
                if (!a.lastStandUsed && (a.roleKey === "tank" || ord === "shield")) {
                  a.lastStandUsed = true;
                  a.hp = 1;
                  allyHitLogs.push("🔥 " + a.name + " устоял на 1 HP!");
                } else {
                  // ОКОНЧАТЕЛЬНАЯ СМЕРТЬ НАПАРНИКА НАВСЕГДА!
                  c.allyDiedThisBattle = true;
                  SL.core.raid.killRaidNpcPermanently(a.id, "пал в бою против " + e.name);
                  if (s.currentGate) {
                    if (!Array.isArray(s.currentGate.fallenAllies)) s.currentGate.fallenAllies = [];
                    s.currentGate.fallenAllies.push(a.name + " [" + a.rank + "]");
                  }
                  SL.ui.triggerShake();
                  SL.ui.spawnFloatText("☠ ПОГИБ: " + a.name.split(" ")[0], "#f43f5e");
                  allyHitLogs.push("☠ " + a.name + " ПОГИБ НАВСЕГДА!");
                  // Если погиб под безрассудным Штурмом — падает доверие остальных
                  if (ord === "assault") {
                    self.getActiveAllies().forEach(function(rem) {
                      s.hunterRelations[rem.id] = (s.hunterRelations[rem.id] || 0) - 8;
                    });
                  }
                }
              } else {
                allyHitLogs.push(a.name.split(" ")[0] + " -" + aDmg + " HP");
                // ПАНИКА ТРУСА: при HP < 25% без Глухого щита может сбежать из Врат (но остаться живым)
                if (a.traitKey === "coward" && (a.hp / a.maxHp) < 0.25 && ord !== "shield" && Math.random() < 0.35) {
                  a.fled = true;
                  allyHitLogs.push("🏃 " + a.name + " в панике сбежал из боя!");
                  SL.core.state.addLog("warn", "ПАНИКА: " + a.name + " [Трусливый] бросил отряд и сбежал из Врат!");
                }
              }
            }
          });
          if (allyHitLogs.length > 0) {
            this.addCLog("bad", (e.charging ? "🔥 МАСС-УДАР! " : "Враг бьёт по строю: ") + allyHitLogs.join(" • "));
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

      if (e.brokenTurns > 0) {
        e.brokenTurns -= 1;
        if (e.brokenTurns <= 0) {
          e.poise = e.maxPoise;
          this.addCLog("warn", e.name + " восстановил боевую стойку!");
        }
      }

      c.turn += 1;
      if (e.brokenTurns <= 0 && (c.turn % 3 === 0 || (c.isBoss && Math.random() < 0.36))) {
        e.charging = true;
        this.addCLog("warn", "⚠ " + e.telegraph + " (Жми 🛡 Парирование или уклонение!)");
      }
      SL.core.state.saveRun();
      SL.ui.render();
    },

    applyEnemyHitToPlayer: function(e, mult, extraCounter, pass, armor, clothes) {
      var s = SL.core.state.run, c = s.combat;
      if (c.dodgeNext) {
        c.dodgeNext = false;
        SL.ui.spawnFloatText("УКЛОНЕНИЕ!", "#38bdf8");
        this.addCLog("good", "Полное уклонение!");
        return;
      }
      if (!extraCounter && Math.random() * 100 < Math.min(45, s.stats.agi * 0.8 + pass.dodge)) {
        SL.ui.spawnFloatText("УВОРОТ", "#38bdf8");
        this.addCLog("good", "Ловкий уворот!");
        return;
      }
      var totalDef = Math.max(0, armor.def + clothes.def + pass.def - pass.defPenalty + s.stats.vit * 0.35);
      var dmg = Math.max(3, Math.floor(e.atk * mult - totalDef * 0.72));
      if (c.playerLine === "rear" && this.getActiveAllies().some(function(a) { return a.line === "vanguard"; })) {
        dmg = Math.max(2, Math.floor(dmg * 0.65));
      }
      if (c.berserkActive) dmg = Math.floor(dmg * 1.25);
      if (c.guarding) dmg = Math.max(1, Math.floor(dmg * 0.40));
      if (c.shieldPct > 0) dmg = Math.max(1, Math.floor(dmg * (1 - c.shieldPct)));
      s.hp -= dmg;
      SL.ui.triggerShake();
      this.addCLog("bad", (e.charging ? "КОРОННЫЙ УДАР! " : "") + e.name + " по тебе: -" + dmg + " HP!");

      if (c.counterReady && s.hp > 0 && e.hp > 0) {
        c.counterReady = false;
        var cntRes = this.calcDamage({ dmgMult: 0.65, stat: "str" });
        e.hp -= cntRes.dmg;
        this.damagePoise(e, 14);
        this.syncHordeState(e);
        this.addCLog("sys", "⚡ КОНТРАТАКА из стойки: -" + cntRes.dmg + " HP!");
      }

      var injRes = Math.min(0.85, pass.injRes / 100);
      if (e.bleedChance && !c.guarding && Math.random() * 100 < e.bleedChance * (1 - injRes) && s.injuries.indexOf("Кровотечение") === -1) {
        s.injuries.push("Кровотечение");
        this.addCLog("bad", "ТРАВМА: Кровотечение!");
      }
      if (e.charging && e.injuryChance && !c.guarding && Math.random() * 100 < e.injuryChance * (1 - injRes) && s.injuries.indexOf("Трещина ребра") === -1) {
        s.injuries.push("Трещина ребра");
        this.addCLog("bad", "ТЯЖЁЛАЯ ТРАВМА: Трещина ребра!");
      }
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

      var g = s.currentGate;
      var goldGain = Math.max(5, Math.round(e.gold * goldMult));
      var stonesGain = e.stones;
      s.monstersKilled += (e.isHorde ? (e.maxCount || 1) : 1);
      s.fatigue = Math.min(100, s.fatigue + (c.isBoss ? 14 : 5) + (pass.extraFatigue || 0));
      SL.core.state.addExp(e.exp);

      // Живых союзников после победы подлечивает Целитель (мёртвые остаются мёртвыми навсегда!)
      var hasHealer = this.getActiveAllies().some(function(a) { return a.roleKey === "healer"; });
      if (hasHealer) {
        this.getActiveAllies().forEach(function(m) {
          m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.22));
        });
      }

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
        var fallen = Array.isArray(g.fallenAllies) ? g.fallenAllies : [];
        if (fallen.length > 0) {
          SL.core.state.addLog("bad", "☠ ПОТЕРИ РЕЙДА (" + fallen.length + "): " + fallen.join(", ") + " погибли навсегда.");
        }
        s.gatesCleared += 1; s.bossesKilled += 1;
        var repMap = { E: 8, D: 18, C: 35, B: 65, A: 120, S: 250, SS: 600 };
        SL.core.state.addReputation(repMap[g.rank] || 8);
        s.activeGates = s.activeGates.filter(function(item) { return item.id !== g.id; });
        SL.core.world.ensureGates();
        SL.core.state.addLog("good", "ВРАТА ЗАКРЫТЫ! Босс " + e.name + " пал! +" + totalGold + " 🪙, +" + totalStones + " камн., +" + (repMap[g.rank] || 8) + " Реп.");
        SL.ui.toast("ВРАТА ЗАКРЫТЫ! +" + totalGold + " 🪙" + (fallen.length ? " (Потерь: " + fallen.length + ")" : ""), "gold");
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
  // ЭКРАН БОЯ v0.3.9 (ПРИКАЗЫ, СТРОЙ, СМЕРТНОСТЬ NPC)
  // ==========================================
  SL.ui.viewCombat = function() {
    var s = SL.core.state.run, c = s.combat, e = c.enemy;
    SL.core.combat.ensureFields(c);

    var eP = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    var poiseP = e.brokenTurns > 0 ? 0 : Math.max(0, Math.round((e.poise / e.maxPoise) * 100));
    var pP = Math.max(0, Math.round((s.hp / s.maxHp) * 100));
    var mP = Math.max(0, Math.round((s.mp / s.maxMp) * 100));
    var momP = Math.max(0, Math.min(100, c.momentum || 0));

    var potCnt = (s.inventory.p_hp_small || 0) + (s.inventory.p_hp_big || 0) + (s.inventory.p_full_kit || 0) + (s.inventory.p_hp_royal || 0) + (s.inventory.p_elixir_s || 0);
    var activeSkills = s.equippedSkills.map(function(id) { return SL.core.state.findSkill(id); }).filter(function(sk) { return sk && sk.type === "active"; });
    var skBtns = activeSkills.map(function(sk) {
      var cd = c.cooldowns[sk.id] || 0;
      return '<button class="btn btn-violet" style="font-size:11.5px;padding:8px;" ' + (cd > 0 || s.mp < sk.mpCost ? "disabled" : "") + ' onclick="SL.core.combat.playerAction(\'skill\',\'' + sk.id + '\')">⚡ ' + sk.name + (cd > 0 ? ' [КД ' + cd + ']' : ' (' + sk.mpCost + ' MP)') + '</button>';
    }).join("");

    var squad = SL.core.combat.getSquad();
    var activeAllies = SL.core.combat.getActiveAllies();
    var squadPanel = "";
    var orderPanel = "";

    if (squad.length > 0) {
      var allyCards = squad.map(function(m) {
        var isDead = (m.alive === false);
        var isFled = !!m.fled;
        var hpPct = (isDead || isFled) ? 0 : Math.max(0, Math.round((m.hp / m.maxHp) * 100));
        var stCls = isDead ? "dead" : (isFled ? "ko" : "");
        var statusTxt = isDead ? "☠ ПОГИБ" : (isFled ? "🏃 Сбежал" : (m.hp + "/" + m.maxHp));
        return '<div class="ally-mini ' + stCls + '">' +
          '<div class="row-between" style="font-size:10px;"><span>' + getRoleIcon(m.roleKey) + ' <b>' + m.name.split(" ")[0] + '</b></span><span class="' + (isDead ? "txt-danger" : (hpPct <= 30 ? "txt-warn" : "txt-dim")) + '">' + statusTxt + '</span></div>' +
          '<div class="bar-wrap" style="height:4px;margin-top:3px;"><div class="bar-fill bar-hp" style="width:' + hpPct + '%"></div></div>' +
        '</div>';
      }).join("");
      squadPanel = '<div class="stack" style="gap:4px;">' +
        '<div class="row-between" style="font-size:11px;"><span class="txt-accent"><b>👥 СТРОЙ ОТРЯДА (' + (1 + activeAllies.length) + '/' + (1 + squad.length) + ')</b></span>' +
        '<button class="chip active" style="padding:3px 8px;font-size:10px;" onclick="SL.core.combat.togglePlayerLine()">Ты: ' + (c.playerLine === "vanguard" ? "🛡 Авангард ⇄" : "🏹 Тыл ⇄") + '</button></div>' +
        '<div class="ally-grid">' + allyCards + '</div></div>';
    }

    if (activeAllies.length > 0) {
      var ordKeys = ["balanced", "assault", "shield", "focus"];
      var ordChips = ordKeys.map(function(k) {
        var o = ORDERS[k];
        return '<button class="chip ' + (c.order === k ? "active" : "") + '" onclick="SL.core.combat.setOrder(\'' + k + '\')">' + o.label + '</button>';
      }).join("");
      orderPanel = '<div class="card stack" style="padding:7px 8px;gap:5px;">' +
        '<div class="chip-row">' + ordChips + '</div>' +
        '<div class="txt-dim" style="font-size:10.5px;">' + ORDERS[c.order].hint + '</div>' +
      '</div>';
    }

    var logs = c.log.map(function(l) { return '<div class="log-entry ' + l.type + '">' + l.text + '</div>'; }).join("");
    var modeBadge = c.mode === "hunter_duel" ? "ДУЭЛЬ ОХОТНИКОВ" : (c.mode === "hunter_kill" ? "☠ СМЕРТЕЛЬНАЯ СХВАТКА" : "ТАКТИЧЕСКИЙ БОЙ • ХОД " + c.turn);

    var enemyStatuses = [];
    if (e.brokenTurns > 0) enemyStatuses.push('<span class="pill pill-gold">💥 ПРОБИТ (+45% урона, ' + e.brokenTurns + ' х.)</span>');
    if (c.markedTurns > 0) enemyStatuses.push('<span class="pill">👁 Метка (+15%)</span>');
    if (e.bleedTurns > 0) enemyStatuses.push('<span class="pill pill-danger">🩸 Кровоток</span>');

    return '<div class="main-content" style="padding-bottom:24px;">' +
      this.renderBanner(c.isBoss ? "gate_boss.jpg" : "gate_blue.jpg", c.isBoss ? "red" : "blue", modeBadge, e.name, "Атака: " + e.atk + " • Броня: " + e.def) +
      '<div class="sys-panel pad stack">' +
        (e.isHorde ? '<div class="card card-danger row-between" style="padding:6px 9px;font-size:12px;"><span>👹 <b>ЧИСЛЕННОСТЬ ОРДЫ:</b></span><b class="txt-gold txt-mono" style="font-size:14px;">' + e.count + ' / ' + e.maxCount + ' врагов</b></div>' : '') +
        '<div>' +
          '<div class="row-between" style="font-size:12px;margin-bottom:3px;"><b class="txt-danger">' + e.name + '</b><span class="txt-mono">' + Math.max(0, e.hp) + '/' + e.maxHp + '</span></div>' +
          '<div class="bar-wrap" style="height:10px;"><div class="bar-fill bar-enemy" style="width:' + eP + '%"></div></div>' +
          '<div class="row-between" style="font-size:10px;margin-top:4px;margin-bottom:2px;"><span class="txt-gold">⚡ Стойка врага</span><span class="txt-mono txt-gold">' + (e.brokenTurns > 0 ? "ПРОБИТА!" : e.poise + "/" + e.maxPoise) + '</span></div>' +
          '<div class="bar-wrap" style="height:5px;"><div class="bar-fill bar-poise" style="width:' + poiseP + '%"></div></div>' +
        '</div>' +
        (enemyStatuses.length ? '<div class="chip-row">' + enemyStatuses.join("") + '</div>' : '') +
        (e.charging ? '<div class="card card-danger pulse-alert" style="font-size:12px;">⚠ <b>МОЩНАЯ АТАКА!</b><br>' + e.telegraph + '</div>' : '') +
        squadPanel +
        orderPanel +
        '<div class="grid-2">' +
          '<div><div class="row-between" style="font-size:11px;"><span>Твои HP</span><span>' + s.hp + '/' + s.maxHp + '</span></div><div class="bar-wrap"><div class="bar-fill bar-hp" style="width:' + pP + '%"></div></div></div>' +
          '<div><div class="row-between" style="font-size:11px;"><span>Твои MP</span><span>' + s.mp + '/' + s.maxMp + '</span></div><div class="bar-wrap"><div class="bar-fill bar-mp" style="width:' + mP + '%"></div></div></div>' +
        '</div>' +
        '<div><div class="row-between" style="font-size:10.5px;margin-bottom:2px;"><span class="txt-violet"><b>🌪 Импульс Маны</b></span><span class="txt-mono txt-violet">' + momP + '%</span></div><div class="bar-wrap" style="height:5px;"><div class="bar-fill bar-mom" style="width:' + momP + '%"></div></div></div>' +
        '<div class="log-box">' + logs + '</div>' +
        (momP >= 100 ? '<button class="btn btn-violet pulse-alert" onclick="SL.core.combat.playerAction(\'surge\')">🌪 ВИХРЬ МАНЫ (100% ИМПУЛЬС • ' + (e.isHorde && c.order !== "focus" ? 'AOE ПО ОРДЕ' : 'ПРОБИТИЕ БОССА') + ')</button>' : '') +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" onclick="SL.core.combat.playerAction(\'attack\')">⚔ Быстрый удар</button>' +
          '<button class="btn btn-danger" onclick="SL.core.combat.playerAction(\'heavy\')">💥 Пробой стойки</button>' +
          '<button class="btn" onclick="SL.core.combat.playerAction(\'guard\')">🛡 Блок + Контра</button>' +
          '<button class="btn btn-gold" ' + (potCnt <= 0 ? "disabled" : "") + ' onclick="SL.core.combat.playerAction(\'potion\')">🧪 Зелье (' + potCnt + ')</button>' +
        '</div>' +
        (skBtns ? '<div class="grid-2">' + skBtns + '</div>' : '<div class="txt-dim" style="font-size:11px;text-align:center;">Вставь купленные навыки в Ячейки Профиля!</div>') +
        ((s.inventory.p_berserk_serum || 0) > 0 && !c.berserkActive ? '<button class="btn btn-danger" onclick="SL.core.combat.playerAction(\'berserk_serum\')">💉 Сыворотка Берсерка (' + s.inventory.p_berserk_serum + ')</button>' : '') +
        '<button class="btn btn-ghost" onclick="SL.core.combat.playerAction(\'flee\')">🏃 Сбежать</button>' +
      '</div></div>';
  };

  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "Этап 4Б • Орды 64+ монстров, События рейдов, Ежедневная зарплата напарников",
      "Этап 5Б • Тактические приказы отряду и окончательная смерть NPC в бою"
    );
  };
})();
