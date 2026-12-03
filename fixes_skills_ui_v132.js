
window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.2: КОМПЛЕКСНЫЙ ФИКС БАЛАНСА НАВЫКОВ, SS-УСЛОВИЙ, 48 ТОЧЕК БАНДЫ И СТАРЫХ МОДУЛЕЙ
// ==========================================
(function() {
  function ruStatsText(txt) {
    if (!txt || typeof txt !== "string") return txt;
    return txt
      .replace(/\bmaxHP\b/g, "макс. ОЗ")
      .replace(/\bmaxMP\b/g, "макс. Маны")
      .replace(/Сила\s*\(STR\)/g, "Сила")
      .replace(/Ловкость\s*\(AGI\)/g, "Ловкость")
      .replace(/Живучесть\s*\(VIT\)/g, "Живучесть")
      .replace(/Интеллект\s*\(INT\)/g, "Интеллект")
      .replace(/Восприятие\s*\(PER\)/g, "Восприятие")
      .replace(/\bSTR\b/g, "Силы")
      .replace(/\bAGI\b/g, "Ловкости")
      .replace(/\bVIT\b/g, "Живучести")
      .replace(/\bINT\b/g, "Интеллекта")
      .replace(/\bPER\b/g, "Восприятия");
  }

  // 1. ХАРДКОРНЫЙ РЕБАЛАНС 14 УНИКАЛЬНЫХ SS-НАВЫКОВ
  var ssRebalance = {
    ss_war_horizon_split: {
      minLevel: 34, costGold: 42000, cd: 5,
      desc: "Сокрушающий разрез (×4.2 от Силы, пробитие брони, ×2.2 по Ордам). Ломает 100% Стойки обычных врагов (55% на Монархах)!",
      unlockDesc: "Совершить ≥ 120 Пробитий Стойки в боях и достичь ранга S",
      unlockProgress: function(s) {
        var br = (s.questStats && s.questStats.poiseBreaks) ? s.questStats.poiseBreaks : 0;
        var rkOk = SL.core.state.getRankIndex(s.rank || "E") >= 5;
        return { cur: Math.min(120, br), max: 120, extraNeed: rkOk ? null : "Нужен ранг S+" };
      },
      extraCheck: function(s) { return SL.core.state.getRankIndex(s.rank || "E") >= 5; }
    },
    ss_war_titan_heart: {
      minLevel: 35, costGold: 48000,
      desc: "+22% физ. урона, +20% макс. ОЗ. УНИКАЛЬНО: чем ниже ОЗ в бою, тем сильнее удары (до +45% урона на грани гибели!).",
      unlockDesc: "Закрыть ≥ 8 Супер-Тяжёлых Врат И уничтожить ≥ 1 200 монстров",
      unlockProgress: function(s) {
        var a = Math.min(8, s.superHardCleared || 0);
        var b = Math.min(1200, s.monstersKilled || 0);
        return { cur: a * 100 + Math.floor(b / 12), max: 900 };
      },
      extraCheck: function(s) { return (s.superHardCleared || 0) >= 8 && (s.monstersKilled || 0) >= 1200; }
    },
    ss_tank_aegis_mirror: {
      minLevel: 34, costGold: 44000, cd: 5,
      desc: "Барьер -70% входящего урона на ход + отражает 80% атаки врага обратно (кап 8% макс. ОЗ босса).",
      unlockDesc: "Закрыть ≥ 65 Врат Сеула И повергнуть ≥ 2 Монархов",
      unlockProgress: function(s) {
        var g = Math.min(65, s.gatesCleared || 0);
        var m = Math.min(2, (s.defeatedMonarchs || []).length);
        return { cur: g + m * 10, max: 85 };
      },
      extraCheck: function(s) { return (s.gatesCleared || 0) >= 65 && (s.defeatedMonarchs || []).length >= 2; }
    },
    ss_tank_living_bastion: {
      minLevel: 36, costGold: 52000,
      desc: "+55 защиты, +30% макс. ОЗ, +80% защиты от травм. УНИКАЛЬНО: авто-регенерация +4% ОЗ каждый ход (блокируется Скверной)!",
      unlockDesc: "Поднять Живучесть ≥ 75 И закрыть ≥ 4 Мировых Кризиса",
      unlockProgress: function(s) {
        var v = Math.min(75, (s.stats && s.stats.vit) || 0);
        var cr = Math.min(4, (s.clearedCrises || []).length);
        return { cur: v + cr * 10, max: 115 };
      },
      extraCheck: function(s) { return ((s.stats && s.stats.vit) || 0) >= 75 && (s.clearedCrises || []).length >= 4; }
    },
    ss_mage_singularity: {
      minLevel: 36, costGold: 54000, cd: 5,
      desc: "Сжигает 40% оставшейся маны в чистую магию (×4.1 Интеллекта + 2.5 урона за 1 ману, по Ордам ×2.6) + 35% Импульса!",
      unlockDesc: "Исследовать ≥ 18 биомов Врат И открыть ≥ 200 существ в Бестиарии",
      unlockProgress: function(s) {
        var b = Math.min(18, (s.seenBiomes || []).length);
        var c = Math.min(200, (s.seenCreatures || []).length);
        return { cur: b * 10 + c, max: 380 };
      },
      extraCheck: function(s) { return (s.seenBiomes || []).length >= 18 && (s.seenCreatures || []).length >= 200; }
    },
    ss_mage_chrono_res: {
      minLevel: 38, costGold: 62000,
      desc: "+28% маг. урона, +35% макс. маны. УНИКАЛЬНО: 18% шанс каждый ход сократить все КД навыков на -2 хода!",
      unlockDesc: "Изучить ≥ 30 навыков (минимум 5 S-ранга) И повергнуть ≥ 3 Монархов",
      unlockProgress: function(s) {
        var owned = s.ownedSkills || [];
        var sCnt = owned.filter(function(id) { var sk = SL.core.state.findSkill(id); return sk && (sk.rank === "S" || sk.rank === "SS"); }).length;
        var m = Math.min(3, (s.defeatedMonarchs || []).length);
        return { cur: Math.min(30, owned.length) + Math.min(5, sCnt) * 4 + m * 10, max: 80 };
      },
      extraCheck: function(s) {
        var owned = s.ownedSkills || [];
        var sCnt = owned.filter(function(id) { var sk = SL.core.state.findSkill(id); return sk && (sk.rank === "S" || sk.rank === "SS"); }).length;
        return owned.length >= 30 && sCnt >= 5 && (s.defeatedMonarchs || []).length >= 3;
      }
    },
    ss_heal_time_rewind: {
      minLevel: 34, costGold: 46000, cd: 6,
      desc: "Восстанавливает +65% ОЗ, +35% Маны, снимает все травмы, лечит отряд (+55%) и срывает зарядку обычной ульты!",
      unlockDesc: "Достичь Светлой Кармы ≥ 80 И Репутации ≥ 1 000",
      unlockProgress: function(s) {
        var k = Math.min(80, Math.max(0, s.karma || 0));
        var r = Math.min(1000, Math.max(0, s.reputation || 0));
        return { cur: k + Math.floor(r / 10), max: 180 };
      },
      extraCheck: function(s) { return (s.karma || 0) >= 80 && (s.reputation || 0) >= 1000; }
    },
    ss_heal_undying_oath: {
      minLevel: 36, costGold: 55000,
      desc: "+22% макс. ОЗ, +22% макс. маны. УНИКАЛЬНО: 1 раз за бой спасает от смертельного удара (35% ОЗ + щит -60%)!",
      unlockDesc: "Довести отношения до ≥ 90 с 6 охотниками И повергнуть ≥ 2 Монархов",
      unlockProgress: function(s) {
        var hr = s.hunterRelations || {};
        var cnt = Object.keys(hr).filter(function(k) { return hr[k] >= 90; }).length;
        var m = Math.min(2, (s.defeatedMonarchs || []).length);
        return { cur: Math.min(6, cnt) + m, max: 8 };
      },
      extraCheck: function(s) {
        var hr = s.hunterRelations || {};
        var cnt = Object.keys(hr).filter(function(k) { return hr[k] >= 90; }).length;
        return cnt >= 6 && (s.defeatedMonarchs || []).length >= 2;
      }
    },
    ss_ass_between_seconds: {
      minLevel: 36, costGold: 54000, cd: 5,
      desc: "Мгновенный рывок (×4.1 Ловкости, игнор брони, 100% Крит), Кровотечение на 4 хода и уклонение от ответной атаки!",
      unlockDesc: "Победить ≥ 15 охотников / заказных целей И достичь Ур. 36+",
      unlockProgress: function(s) {
        var k = Math.max(s.humansKilled || 0, s.hitsCompleted || 0);
        return { cur: Math.min(15, k), max: 15 };
      },
      extraCheck: function(s) { return Math.max(s.humansKilled || 0, s.hitsCompleted || 0) >= 15 && (s.level || 1) >= 36; }
    },
    ss_ass_blood_moon: {
      minLevel: 35, costGold: 50000,
      desc: "+18% крита, +14% уворота. УНИКАЛЬНО: +8% вампиризма и мгновенная контратака при каждом Увороте!",
      unlockDesc: "Одержать ≥ 50 побед на Арене И выиграть ≥ 2 Гранд-Турнира",
      unlockProgress: function(s) {
        var a = s.arenaState || {};
        return { cur: Math.min(50, a.wins || 0) + Math.min(2, a.tourneyTitles || 0) * 15, max: 80 };
      },
      extraCheck: function(s) { var a = s.arenaState || {}; return (a.wins || 0) >= 50 && (a.tourneyTitles || 0) >= 2; }
    },
    ss_rng_starfall: {
      minLevel: 35, costGold: 49000, cd: 5,
      desc: "Небесный шквал (×4.0 Ловкости, по Ордам ×3.0), накладывает Метку (3 х.) и сбивает -90 Стойки!",
      unlockDesc: "Уничтожить ≥ 1 500 монстров И закрыть ≥ 40 Врат Сеула",
      unlockProgress: function(s) {
        return { cur: Math.min(1500, s.monstersKilled || 0) + Math.min(40, s.gatesCleared || 0) * 20, max: 2300 };
      },
      extraCheck: function(s) { return (s.monstersKilled || 0) >= 1500 && (s.gatesCleared || 0) >= 40; }
    },
    ss_rng_absolute_eye: {
      minLevel: 36, costGold: 52000,
      desc: "+20% крита, +8 Восприятия. УНИКАЛЬНО: множитель всех твоих Критов усилен до ×2.15!",
      unlockDesc: "Достичь Репутации ≥ 1 500 И получить ранг S / SS",
      unlockProgress: function(s) {
        var r = Math.min(1500, Math.max(0, s.reputation || 0));
        var rk = SL.core.state.getRankIndex(s.rank || "E") >= 5 ? 500 : 0;
        return { cur: r + rk, max: 2000 };
      },
      extraCheck: function(s) { return (s.reputation || 0) >= 1500 && SL.core.state.getRankIndex(s.rank || "E") >= 5; }
    },
    ss_sct_system_hack: {
      minLevel: 38, costGold: 58000, cd: 6,
      desc: "Срезает 14% ОЗ обычного врага (до 4% ОЗ на Боссах/Монархах), -180 Стойки, Метка (3 х.) и Золото с цели ×2!",
      unlockDesc: "40 диалогов + 180 существ в Бестиарии + 3 поверженных Монарха",
      unlockProgress: function(s) {
        var t = Math.min(40, (s.questStats && s.questStats.talksCount) || 0);
        var c = Math.min(180, (s.seenCreatures || []).length);
        var m = Math.min(3, (s.defeatedMonarchs || []).length);
        return { cur: t + c + m * 20, max: 280 };
      },
      extraCheck: function(s) {
        return ((s.questStats && s.questStats.talksCount) || 0) >= 40 &&
               (s.seenCreatures || []).length >= 180 &&
               (s.defeatedMonarchs || []).length >= 3;
      }
    },
    ss_sct_golden_emperor: {
      minLevel: 35, costGold: 48000,
      desc: "+45% Золота с монстров, +25% побега, +6 Восприятия. УНИКАЛЬНО: 30% шанс найти тайник с 🪙 после боя!",
      unlockDesc: "Накопить ≥ 35 000 000 ₩ И владеть Гильдией (или ≥ 15 точками Сеула)",
      unlockProgress: function(s) {
        var w = Math.min(35, Math.floor((s.won || 0) / 1000000));
        var pts = (SL.core.seoulMap && SL.core.seoulMap.getGangDistricts) ? SL.core.seoulMap.getGangDistricts(s, "player").length : 0;
        var hasOrg = (s.guild || pts >= 15) ? 15 : Math.min(15, pts);
        return { cur: w + hasOrg, max: 50 };
      },
      extraCheck: function(s) {
        var pts = (SL.core.seoulMap && SL.core.seoulMap.getGangDistricts) ? SL.core.seoulMap.getGangDistricts(s, "player").length : 0;
        return (s.won || 0) >= 35000000 && (!!s.guild || pts >= 15);
      }
    }
  };

  function applyAllSkillRebalances() {
    if (!Array.isArray(SL.data.skills)) return;

    (SL.data.uniqueSSSkills || []).forEach(function(u) {
      var rb = ssRebalance[u.id];
      if (!rb) return;
      u.minLevel = rb.minLevel;
      u.costGold = rb.costGold;
      if (rb.cd) u.cd = rb.cd;
      if (rb.desc) u.desc = rb.desc;
      u.unlockDesc = rb.unlockDesc;
      u.unlockProgress = rb.unlockProgress;
      u._extraCheck132 = rb.extraCheck;
      if (u.id === "ss_war_titan_heart" && u.effect) u.effect.passAtkPct = 22;
      if (u.id === "ss_tank_living_bastion" && u.effect) u.effect.passHpPct = 30;
      if (u.id === "ss_mage_chrono_res" && u.effect) { u.effect.passMagicPct = 28; u.effect.passMpPct = 35; }
      if (u.id === "ss_ass_blood_moon" && u.effect) { u.effect.passCrit = 18; u.effect.passDodge = 14; }
      if (u.id === "ss_rng_absolute_eye" && u.effect) u.effect.passCrit = 20;
      if (u.id === "ss_sct_golden_emperor" && u.effect) u.effect.passGoldPct = 45;
    });

    var dmgCaps = { E: 1.85, D: 2.35, C: 2.85, B: 3.35, A: 3.95, S: 4.60, SS: 5.20 };
    var minLvByRank = { E: 1, D: 5, C: 11, B: 18, A: 26, S: 34 };

    SL.data.skills.forEach(function(sk) {
      if (sk.id === "sk_blades_a_4") {
        sk.name = "Танец Смерти A-класса";
      }
      if (sk.desc) sk.desc = ruStatsText(sk.desc);
      if (sk.isUniqueSS || sk.isEliteSS || sk.isSoloMythic || sk.isLootboxMythic) return;

      var eff = sk.effect || {};
      var rk = sk.rank || "E";

      if (minLvByRank[rk] && sk.minLevel < minLvByRank[rk] && sk.id.indexOf("shadow_") !== 0) {
        sk.minLevel = minLvByRank[rk];
      }

      if (eff.dmgMult && dmgCaps[rk] && eff.dmgMult > dmgCaps[rk]) {
        var origDm = eff.dmgMult;
        eff.dmgMult = Number(dmgCaps[rk].toFixed(2));
        if (sk.desc) sk.desc = sk.desc.replace("×" + origDm, "×" + eff.dmgMult);
      }

      if (sk.type === "active" && eff.dmgMult) {
        if (eff.dmgMult >= 4.2 && (sk.cd || 0) < 3) sk.cd = 3;
        else if (eff.dmgMult >= 3.2 && (sk.cd || 0) < 2) sk.cd = 2;
        else if (eff.dmgMult >= 2.4 && (sk.cd || 0) < 1) sk.cd = 1;
      }

      if (eff.shieldPct && eff.shieldPct > 0.65) {
        eff.shieldPct = 0.65;
        if ((sk.cd || 0) < 3) sk.cd = 3;
      }
      if (eff.dodgeNext && (sk.cd || 0) < 3) {
        sk.cd = 3;
      }

      if (eff.stunChance && eff.stunChance > 55) {
        eff.stunChance = 55;
        if ((sk.cd || 0) < 3) sk.cd = 3;
      }

      if (sk.type === "passive") {
        if (eff.passAtkPct && eff.passAtkPct > 24 && sk.id !== "shadow_domain") eff.passAtkPct = 24;
        if (eff.passHpPct && eff.passHpPct > 35) eff.passHpPct = 35;
        if (eff.passMpPct && eff.passMpPct > 40) eff.passMpPct = 40;
        if (eff.passMagicPct && eff.passMagicPct > 24) eff.passMagicPct = 24;
      }
    });
  }

  applyAllSkillRebalances();

  if (SL.core.skillsReform) {
    SL.core.skillsReform.checkSSUnlock = function(sk, s) {
      if (!sk || !sk.isUniqueSS || typeof sk.unlockProgress !== "function") return { ok: true, cur: 1, max: 1, extraNeed: null };
      var pr = sk.unlockProgress(s) || { cur: 0, max: 1 };
      var extraOk = sk._extraCheck132 ? !!sk._extraCheck132(s) : true;
      return {
        ok: (pr.cur >= pr.max) && extraOk,
        cur: pr.cur,
        max: pr.max,
        extraNeed: pr.extraNeed || (!extraOk ? "Не выполнены доп. условия" : null)
      };
    };
    SL.core.skillsReform.isUniqueSSUnlocked = function(s, sk) {
      if (!s || !sk) return false;
      if (sk.minLevel && (s.level || 1) < sk.minLevel) return false;
      return SL.core.skillsReform.checkSSUnlock(sk, s).ok;
    };
  }

  // 2. МЯГКИЕ КАПЫ СТАКИНГА ПАССИВОК + ЗАЩИТА МОНАРХОВ ОТ СЛУЧАЙНОГО СТАНА
  // Капы пассивок перенесены в patch_v133_skills_balance.js с разделением базы и Перековки/NG+
  var origPass132 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass132.call(this);
    if (!p) return p;
    if (p.dodge > 42) p.dodge = 42;
    if (p.lifesteal > 0.28) p.lifesteal = 0.28;
    return p;
  };

  var origEnTurnStun132 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (e && e.stunned && (c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130) && !(e.brokenTurns > 0)) {
      e.stunned = false;
      this.addCLog("warn", "👑 [Иммунитет Владыки] " + e.name + " сбросил случайное оглушение! (Оглушить можно только Пробитием Стойки!)");
    }
    return origEnTurnStun132.call(this, extraCounter);
  };

  // 3. СИНХРОНИЗАЦИЯ БАНДЫ (0/8 РАЙОНОВ -> X/48 ТОЧЕК СЕУЛА) И 32 ГИЛЬДИЙ
  function getRealSeoulPointsCount(s) {
    if (s && s.seoulMap24 && SL.core.seoulMap && SL.core.seoulMap.getGangDistricts) {
      return SL.core.seoulMap.getGangDistricts(s, "player").length;
    }
    return 0;
  }

  function getRealSeoulTotalPoints() {
    return (SL.data && Array.isArray(SL.data.seoulDistricts24)) ? SL.data.seoulDistricts24.length : 48;
  }

  function patchLegacyTerritoryTexts(html, s) {
    if (!html || typeof html !== "string") return html;
    var cnt = getRealSeoulPointsCount(s);
    var tot = getRealSeoulTotalPoints();
    return html
      .replace(/Районов:\s*<b[^>]*>\d+\/8<\/b>/g, 'Точек Сеула: <b class="txt-gold">' + cnt + '/' + tot + '</b>')
      .replace(/☠️ Районов:\s*<b>\d+\/8<\/b>/g, '☠️ Точек Сеула: <b>' + cnt + '/' + tot + '</b>')
      .replace(/🏴 Районов:\s*<b>\d+\/8<\/b>/g, '🏴 Точек Сеула: <b>' + cnt + '/' + tot + '</b>')
      .replace(/<span class="pill pill-danger">\d+\/8<\/span>/g, '<span class="pill pill-danger">' + cnt + '/' + tot + '</span>')
      .replace(/8 районов Сеула/g, tot + ' точек Сеула')
      .replace(/захват 8 районов/gi, 'захват ' + tot + ' точек Сеула')
      .replace(/🗺 8 Районов/g, '🗺 Карта (' + cnt + '/' + tot + ')')
      .replace(/Открыть карту 8 районов/g, 'Открыть карту ' + tot + ' точек')
      .replace(/24 района/g, tot + ' точек')
      .replace(/24 районов/g, tot + ' точек')
      .replace(/\/24 р-н/g, '/' + tot + ' тчк')
      .replace(/\/24<\/b>/g, '/' + tot + '</b>')
      .replace(/30 гильдий/g, '32 гильдии');
  }

  if (SL.core.gangs) {
    var origGetOwned132 = SL.core.gangs.getOwnedCount;
    SL.core.gangs.getOwnedCount = function(s) {
      if (s && s.seoulMap24 && SL.core.seoulMap && SL.core.seoulMap.getGangDistricts) {
        return SL.core.seoulMap.getGangDistricts(s, "player").length;
      }
      return origGetOwned132 ? origGetOwned132.call(this, s) : 0;
    };

    SL.core.gangs.getGangTierLabel = function(ownedCnt) {
      if (ownedCnt >= 48) return "👑 Император Ночного Сеула (48/48)";
      if (ownedCnt >= 30) return "🌑 Теневой Синдикат";
      if (ownedCnt >= 15) return "☠️ Картель Сеула";
      if (ownedCnt >= 5)  return "🐺 Боевой Клан";
      return "🗡 Уличная Шайка";
    };

    var origGangInc132 = SL.core.gangs.getTotalGangIncome;
    SL.core.gangs.getTotalGangIncome = function(s) {
      var oldInc = origGangInc132 ? origGangInc132.call(this, s) : { won: 0, gold: 0, stones: 0 };
      if (s && s.seoulMap24 && SL.core.seoulMap && SL.core.seoulMap.calcDailyMapIncome) {
        var mapInc = SL.core.seoulMap.calcDailyMapIncome(s) || { won: 0, gold: 0, stones: 0 };
        if ((mapInc.won || 0) > (oldInc.won || 0)) {
          return { won: mapInc.won || 0, gold: mapInc.gold || 0, stones: mapInc.stones || 0 };
        }
      }
      return oldInc;
    };

    var origDarkScreen132 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      return patchLegacyTerritoryTexts(origDarkScreen132.call(this), SL.core.state.run);
    };
  }

  if (SL.core.empire && SL.core.empire.renderEmpireTab) {
    var origRenderEmp132 = SL.core.empire.renderEmpireTab;
    SL.core.empire.renderEmpireTab = function() {
      return patchLegacyTerritoryTexts(origRenderEmp132.call(this), SL.core.state.run);
    };
  }

  if (SL.ui && SL.ui.tabWorld) {
    var origTabWorld132 = SL.ui.tabWorld;
    SL.ui.tabWorld = function() {
      return patchLegacyTerritoryTexts(origTabWorld132.call(this), SL.core.state.run);
    };
  }

  if (SL.ui && SL.ui.openModal) {
    var origOpenModal132 = SL.ui.openModal;
    SL.ui.openModal = function(html) {
      return origOpenModal132.call(this, patchLegacyTerritoryTexts(html, SL.core.state.run));
    };
  }

  // 4. ФИКС ПРОФИЛЯ (s.origin = s.originId) И ВЕРСИИ v1.3.2
  var origCreate132 = SL.core.state.createNewRun;
  if (origCreate132) {
    SL.core.state.createNewRun = function(cfg) {
      var r = origCreate132.call(this, cfg);
      if (r && r.originId && !r.origin) r.origin = r.originId;
      return r;
    };
  }

  var origMig132 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig132.call(this, raw);
    if (s) {
      if (s.originId && !s.origin) s.origin = s.originId;
      if (s.motivationId && !s.motivation) s.motivation = s.motivationId;
      s.version = "1.3.2";
    }
    return s;
  };
  SL.core.state.VERSION = "1.3.2";

  if (SL.ui && SL.ui.viewTitle) {
    var origTitle132 = SL.ui.viewTitle;
    var verRe132 = new RegExp("v[01]\\.\\d+\\.\\d+[^<\"]*");
    SL.ui.viewTitle = function() {
      return origTitle132.call(this).replace(
        verRe132,
        "v1.3.2 • Баланс 25ч, Ребаланс 624 Навыков & SS, Лейт-Монархи, 48 Точек, Экономика 2.0+"
      );
    };
  }
})();
