window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.1 (ЧАСТЬ 2): 9 МОНАРХОВ — НАСТОЯЩИЕ ЛЕЙТ-БОССЫ
// ==========================================
(function() {
  if (!SL.data || !SL.data.canonicalMonarchs || !SL.core || !SL.core.monarchs) return;

  var lateOverrides = {
    mon_baran: {
      rank: "S", recLevel: 24, reqDefeated: 0,
      hp: 78000, atk: 680, def: 320, crit: 24, poise: 420,
      gold: 6500, won: 450000, rep: 550, essence: 120, drainResist: 0.45,
      worldDebuff: { id: "power_grid", incomePenalty: 0.12, desc: "⚡ Сбой энергосети Сеула (-12% дохода цепочек)" }
    },
    mon_queresha: {
      rank: "S", recLevel: 26, reqDefeated: 0,
      hp: 105000, atk: 760, def: 370, crit: 25, poise: 460,
      gold: 8000, won: 620000, rep: 680, essence: 150, drainResist: 0.72,
      worldDebuff: { id: "plague_wave", desc: "🪲 Эпидемия чумы: повышенный риск в Сеуле" }
    },
    mon_sillad: {
      rank: "S", recLevel: 29, reqDefeated: 1,
      hp: 158000, atk: 980, def: 490, crit: 28, poise: 540,
      gold: 11500, won: 950000, rep: 900, essence: 210, drainResist: 0.55,
      worldDebuff: { id: "frost_seoul", desc: "❄️ Вечная зима: повышенные расходы Сеула" }
    },
    mon_rakan: {
      rank: "S", recLevel: 31, reqDefeated: 2,
      hp: 198000, atk: 1220, def: 520, crit: 32, poise: 580,
      gold: 14000, won: 1250000, rep: 1100, essence: 260, drainResist: 0.58,
      worldDebuff: { id: "beast_frenzy", desc: "🐺 Звериная ярость: усиление врагов Врат" }
    },
    mon_legia: {
      rank: "SS", recLevel: 34, reqDefeated: 3,
      hp: 275000, atk: 1380, def: 740, crit: 24, poise: 780,
      gold: 18500, won: 1800000, rep: 1400, essence: 320, drainResist: 0.60,
      worldDebuff: { id: "titan_quake", desc: "🗿 Землетрясения: ослабление баррикад Сеула" }
    },
    mon_tarnak: {
      rank: "SS", recLevel: 36, reqDefeated: 4,
      hp: 345000, atk: 1560, def: 960, crit: 26, poise: 860,
      gold: 23000, won: 2400000, rep: 1700, essence: 390, drainResist: 0.62,
      worldDebuff: { id: "iron_curtain", desc: "⚙️ Железный занавес: +15% брони боссам" }
    },
    mon_yogumunt: {
      rank: "SS", recLevel: 39, reqDefeated: 5,
      hp: 460000, atk: 1880, def: 880, crit: 32, poise: 840,
      gold: 30000, won: 3600000, rep: 2200, essence: 520, drainResist: 0.68,
      worldDebuff: { id: "rift_chaos", desc: "🌀 Искажение пространства на Бирже" }
    },
    mon_ashborn: {
      rank: "SS", recLevel: 42, reqDefeated: 6,
      hp: 640000, atk: 2350, def: 1080, crit: 35, poise: 980,
      gold: 42000, won: 5500000, rep: 3000, essence: 760, drainResist: 0.72,
      worldDebuff: { id: "shadow_trial", desc: "🌑 Испытание Тени (Чертоги)" }
    },
    mon_antares: {
      rank: "SS", recLevel: 45, reqDefeated: 7,
      hp: 960000, atk: 3100, def: 1380, crit: 40, poise: 1250,
      gold: 75000, won: 12000000, rep: 5000, essence: 1350, drainResist: 0.78,
      worldDebuff: { id: "dragon_apocalypse", incomePenalty: 0.18, desc: "🐉 АПОКАЛИПСИС ДРАКОНА (-18% дохода Сеула!)" }
    }
  };

  SL.data.canonicalMonarchs.forEach(function(m) {
    if (lateOverrides[m.id]) Object.assign(m, lateOverrides[m.id]);
  });

  SL.core.monarchs.getActiveWorldDebuffs = function(s) {
    var out = { incomePenalty: 0, list: [] };
    if (!s) return out;
    this.ensureFields(s);
    SL.data.canonicalMonarchs.forEach(function(m) {
      if (s.level >= m.recLevel && s.defeatedMonarchs.indexOf(m.id) === -1 && m.worldDebuff) {
        out.list.push({ monarch: m.name, desc: m.worldDebuff.desc });
        if (m.worldDebuff.incomePenalty) out.incomePenalty += m.worldDebuff.incomePenalty;
      }
    });
    out.incomePenalty = Math.min(0.45, out.incomePenalty);
    return out;
  };

  var origChallenge130 = SL.core.monarchs.challenge;
  SL.core.monarchs.challenge = function(monarchId, isSolo) {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Трон Монархов")) return;
    var s = SL.core.state.run;
    var m = this.getMonarchById(monarchId);
    if (s && m && s.level < Math.max(15, m.recLevel - 5)) {
      SL.ui.toast("Для Лейт-Монарха " + m.name + " нужен минимум Ур." + Math.max(15, m.recLevel - 5) + " (реком. Ур." + m.recLevel + "+)!", "danger");
      return;
    }
    var ret = origChallenge130.call(this, monarchId, isSolo);
    if (s && s.combat && s.combat.isMonarch && m) {
      var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
      s.combat.drainResist130 = m.drainResist || 0.55;
      s.combat.lastPlayerAction130 = null;
      if (ng > 0 && s.combat.enemy) {
        var mult = 1 + ng * 0.55;
        s.combat.enemy.maxHp = Math.round(s.combat.enemy.maxHp * mult);
        s.combat.enemy.hp = s.combat.enemy.maxHp;
        s.combat.enemy.atk = Math.round(s.combat.enemy.atk * (1 + ng * 0.42));
        s.combat.enemy.def = Math.round(s.combat.enemy.def * (1 + ng * 0.35));
        SL.core.combat.addCLog("bad", "🔥 [NG+" + ng + "] Монарх усилен Кубком Возрождения!");
      }
    }
    return ret;
  };

  var origTickM130 = SL.core.monarchs.tickMonarchPhases;
  SL.core.monarchs.tickMonarchPhases = function(s, c) {
    origTickM130.call(this, s, c);
    if (!s || !c || !c.isMonarch || !c.enemy || c.enemy.hp <= 0) return;
    var m = this.getMonarchById(c.monarchId);
    if (!m) return;
    var e = c.enemy;
    var pct = e.hp / Math.max(1, e.maxHp);

    if (m.id === "mon_queresha" && c.turn % 3 === 0) {
      c.blightTurns130 = 2;
      SL.core.combat.addCLog("bad", "☠️ [Кереша • Поле Скверны] Лечение и вампиризм заблокированы на 2 хода!");
    }
    if (m.id === "mon_sillad" && c.cooldowns && ((c.monarchPhase1 && !c._silladCd1) || (c.monarchPhase2 && !c._silladCd2))) {
      if (c.monarchPhase1 && !c._silladCd1) c._silladCd1 = true;
      else c._silladCd2 = true;
      Object.keys(c.cooldowns).forEach(function(k) { c.cooldowns[k] = (c.cooldowns[k] || 0) + 2; });
      SL.core.combat.addCLog("bad", "❄️ [Силлад • Абсолютный Ноль] КД всех навыков +2 хода!");
    }
    if (m.id === "mon_rakan") {
      e.atk = Math.round(e.atk * 1.06);
      if (c.turn % 2 === 0) SL.core.combat.addCLog("bad", "🐺 [Ракан • Жажда Крови] АТК выросла до " + e.atk + "!");
    }
    if (m.id === "mon_yogumunt" && pct <= 0.40 && !c._yogReset) {
      c._yogReset = true;
      c.momentum = 0;
      SL.core.combat.addCLog("bad", "🌀 [Йогмунт • Кража Пространства] Ваш Импульс обнулён!");
    }
    if (m.id === "mon_antares") {
      if (c.monarchPhase1 && !c._antBurn1) {
        c._antBurn1 = true;
        s.maxHp = Math.max(200, Math.round(s.maxHp * 0.90));
        s.hp = Math.min(s.hp, s.maxHp);
        SL.core.combat.addCLog("bad", "🐉 [ДЫХАНИЕ АНТАРЕСА] Ваш MaxHP сожжён на -10% до конца боя!");
      }
      if (c.monarchPhase2 && !c._antBurn2) {
        c._antBurn2 = true;
        s.maxHp = Math.max(200, Math.round(s.maxHp * 0.88));
        s.hp = Math.min(s.hp, s.maxHp);
        SL.core.combat.addCLog("bad", "🔥 [ПЛАМЯ РАЗРУШЕНИЯ] Ваш MaxHP сожжён ещё на -12% до конца боя!");
      }
    }
  };

  var origActMon130 = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var actKey = action + ":" + (skillId || "");
    if (s && c && c.isMonarch && c.monarchId === "mon_baran" && c.lastPlayerAction130 === actKey && action !== "guard") {
      var shock = Math.max(40, Math.floor(s.maxHp * 0.12));
      s.hp = Math.max(1, s.hp - shock);
      this.addCLog("bad", "⚡ [Баран • Перегрузка] Повтор приёма наказан разрядом (-" + shock + " HP)!");
    }
    var preEnemyHp = (c && c.enemy) ? c.enemy.hp : 0;
    var ret = origActMon130.call(this, action, skillId);
    if (s && c && c.isMonarch) {
      c.lastPlayerAction130 = actKey;
      if (c.monarchId === "mon_tarnak" && (action === "attack" || action === "heavy") && !(c.acidOilTurns130 > 0)) {
        var dealt = Math.max(0, preEnemyHp - (c.enemy ? c.enemy.hp : 0));
        var ref = Math.min(Math.floor(s.maxHp * 0.22), Math.floor(dealt * 0.25));
        if (ref > 0 && s.hp > 1) {
          s.hp = Math.max(1, s.hp - ref);
          this.addCLog("bad", "⚙️ [Панцирь Тарнака] Отражено -" + ref + " HP! (Пей Кислотное Масло!)");
        }
      }
    }
    return ret;
  };

  var origMonVic130 = SL.core.monarchs.onMonarchVictory;
  SL.core.monarchs.onMonarchVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var m = (c && c.monarchId) ? this.getMonarchById(c.monarchId) : null;
    var isSolo = !!(c && c.isSoloMonarch);
    if (s && m && SL.core.balance130) {
      SL.core.balance130.ensureFields(s);
      var ess = Math.round((m.essence || 150) * (isSolo ? 1.3 : 1.0));
      s.bal130.riftEssence += ess;
      s.bal130.reforgeCrystals += 25;
      SL.core.state.addLog("sys", "✦ За победу над " + m.name + " получено +" + ess + " Эссенции Разлома и +25 💎!");
    }
    var ret = origMonVic130.call(this);
    SL.core.state.recalcDerived(false);
    return ret;
  };

  // Восстановление MaxHP также при отступлении от Антареса
  var origMonRet130 = SL.core.monarchs.onMonarchRetreat;
  if (origMonRet130) {
    SL.core.monarchs.onMonarchRetreat = function() {
      var ret = origMonRet130.call(this);
      SL.core.state.recalcDerived(false);
      return ret;
    };
  }

  var origHall130 = SL.core.monarchs.openHallModal;
  SL.core.monarchs.openHallModal = function() {
    origHall130.call(this);
    var box = document.getElementById("modal-box");
    var s = SL.core.state.run;
    if (!box || !s) return;
    var deb = this.getActiveWorldDebuffs(s);
    if (deb.list.length > 0) {
      var banner = document.createElement("div");
      banner.className = "card";
      banner.style.borderColor = "rgba(239,68,68,0.6)";
      banner.style.fontSize = "11.5px";
      banner.innerHTML = '<b class="txt-danger">⚠ АКТИВНЫЕ ПРОКЛЯТИЯ ЖИВЫХ МОНАРХОВ НА СЕУЛ:</b>' +
        deb.list.map(function(x) { return '<div>• <b>' + x.monarch + ':</b> ' + x.desc + '</div>'; }).join("");
      var stack = box.querySelector(".stack");
      if (stack && stack.children[1]) stack.insertBefore(banner, stack.children[2]);
    }
  };
})();
