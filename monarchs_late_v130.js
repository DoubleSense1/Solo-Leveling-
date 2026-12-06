window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.1 (ЧАСТЬ 2): 9 МОНАРХОВ — НАСТОЯЩИЕ ЛЕЙТ-БОССЫ
// ==========================================
(function() {
  if (!SL.data || !SL.data.canonicalMonarchs || !SL.core || !SL.core.monarchs) return;

  var lateOverrides = {
    mon_baran: {
      rank: "S", recLevel: 24, recPower: 3200, reqDefeated: 0,
      hp: 165000, atk: 1350, def: 620, crit: 24, poise: 560,
      gold: 14000, won: 1100000, rep: 550, essence: 140, drainResist: 0.45,
      worldDebuff: { id: "power_grid", incomePenalty: 0.12, desc: "⚡ Сбой энергосети Сеула (-12% дохода цепочек)" }
    },
    mon_queresha: {
      rank: "S", recLevel: 26, recPower: 4500, reqDefeated: 0,
      hp: 230000, atk: 1550, def: 720, crit: 25, poise: 640,
      gold: 18000, won: 1600000, rep: 680, essence: 180, drainResist: 0.72,
      worldDebuff: { id: "plague_wave", desc: "🪲 Эпидемия чумы: повышенный риск в Сеуле" }
    },
    mon_sillad: {
      rank: "S", recLevel: 29, recPower: 6200, reqDefeated: 1,
      hp: 340000, atk: 1950, def: 950, crit: 28, poise: 740,
      gold: 26000, won: 2400000, rep: 900, essence: 240, drainResist: 0.55,
      worldDebuff: { id: "frost_seoul", desc: "❄️ Вечная зима: повышенные расходы Сеула" }
    },
    mon_rakan: {
      rank: "S", recLevel: 31, recPower: 8000, reqDefeated: 2,
      hp: 440000, atk: 2400, def: 1050, crit: 32, poise: 840,
      gold: 34000, won: 3200000, rep: 1100, essence: 310, drainResist: 0.58,
      worldDebuff: { id: "beast_frenzy", desc: "🐺 Звериная ярость: усиление врагов Врат" }
    },
    mon_legia: {
      rank: "SS", recLevel: 34, recPower: 10500, reqDefeated: 3,
      hp: 620000, atk: 2800, def: 1450, crit: 26, poise: 1020,
      gold: 46000, won: 4800000, rep: 1400, essence: 390, drainResist: 0.60,
      worldDebuff: { id: "titan_quake", desc: "🗿 Землетрясения: ослабление баррикад Сеула" }
    },
    mon_tarnak: {
      rank: "SS", recLevel: 36, recPower: 13500, reqDefeated: 4,
      hp: 790000, atk: 3200, def: 1850, crit: 28, poise: 1160,
      gold: 60000, won: 6800000, rep: 1700, essence: 480, drainResist: 0.62,
      worldDebuff: { id: "iron_curtain", desc: "⚙️ Железный занавес: +15% брони боссам" }
    },
    mon_yogumunt: {
      rank: "SS", recLevel: 39, recPower: 17000, reqDefeated: 5,
      hp: 1050000, atk: 3850, def: 1750, crit: 34, poise: 1220,
      gold: 80000, won: 9800000, rep: 2200, essence: 640, drainResist: 0.68,
      worldDebuff: { id: "rift_chaos", desc: "🌀 Искажение пространства на Бирже" }
    },
    mon_ashborn: {
      rank: "SS", recLevel: 42, recPower: 22000, reqDefeated: 6,
      hp: 1480000, atk: 4800, def: 2150, crit: 36, poise: 1450,
      gold: 110000, won: 15000000, rep: 3000, essence: 920, drainResist: 0.72,
      worldDebuff: { id: "shadow_trial", desc: "🌑 Испытание Тени (Чертоги)" }
    },
    mon_antares: {
      rank: "SS", recLevel: 45, recPower: 30000, reqDefeated: 7,
      hp: 2200000, atk: 6400, def: 2800, crit: 42, poise: 1850,
      gold: 180000, won: 28000000, rep: 5000, essence: 1650, drainResist: 0.78,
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
      var curPowM = SL.core.state.getPowerRating();
      if (curPowM >= (m.recPower || 1600) && s.defeatedMonarchs.indexOf(m.id) === -1 && m.worldDebuff) {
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
    var minMPow = Math.round((m && m.recPower ? m.recPower : 1600) * 0.65);
    if (s && m && SL.core.state.getPowerRating() < minMPow) {
      SL.ui.toast("Для Лейт-Монарха " + m.name + " нужна минимум Мощь " + minMPow.toLocaleString("ru-RU") + " (реком. " + (m.recPower || 1600).toLocaleString("ru-RU") + "+)!", "danger");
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
