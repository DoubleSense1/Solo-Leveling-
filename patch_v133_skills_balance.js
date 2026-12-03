window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.3: 700 НАВЫКОВ (7×100 ПО ВСЕМ РАНГАМ), ВЫЖИВАЕМОСТЬ МАГОВ,
// РЕАЛЬНЫЕ МУЛЬТИХИТЫ, ФИКСЫ БАГОВ, КОНФЛИКТОВ И БАЛАНСА
// ==========================================
(function() {
  // 1. ВЫРАВНИВАНИЕ ЦЕН 14 УНИКАЛЬНЫХ SS-НАВЫКОВ (ЧТОБЫ SS БЫЛИ ДОРОЖЕ S, А НЕ ДЕШЕВЛЕ!)
  var ssGoldV133 = {
    ss_war_horizon_split: 98000,
    ss_war_titan_heart: 112000,
    ss_tank_aegis_mirror: 102000,
    ss_tank_living_bastion: 118000,
    ss_mage_singularity: 124000,
    ss_mage_chrono_res: 145000,
    ss_heal_time_rewind: 108000,
    ss_heal_undying_oath: 128000,
    ss_ass_between_seconds: 126000,
    ss_ass_blood_moon: 115000,
    ss_rng_starfall: 114000,
    ss_rng_absolute_eye: 122000,
    ss_sct_system_hack: 138000,
    ss_sct_golden_emperor: 110000
  };
  if (Array.isArray(SL.data.uniqueSSSkills)) {
    SL.data.uniqueSSSkills.forEach(function(u) {
      if (ssGoldV133[u.id]) u.costGold = ssGoldV133[u.id];
    });
  }

  // 2. ОБНОВЛЁННАЯ ВИТРИНА МАГАЗИНА НАВЫКОВ: ТОЧНО 700 НАВЫКОВ (7 × 100) + СЧЁТЧИКИ РАНГОВ
  if (SL.ui) {
    SL.ui.tabSkills = function() {
      var s = SL.core.state.run, f = this.skillFilter, limit = SL.core.state.getSkillLimit(s.level);
      if (!f.classKey) f.classKey = "ALL";
      if (!f.rank) f.rank = "ALL";

      var visibleAll = SL.data.skills.filter(function(sk) {
        return !sk.shadowShopRemoved && !sk.requiresJinWooDead;
      });
      var classScoped = f.classKey === "ALL"
        ? visibleAll
        : visibleAll.filter(function(sk) { return sk.classKey === f.classKey; });

      var classChips = SL.data.skillClasses.map(function(cl) {
        var cnt = cl.id === "ALL"
          ? visibleAll.length
          : visibleAll.filter(function(sk) { return sk.classKey === cl.id; }).length;
        return '<button class="chip ' + (f.classKey === cl.id ? "active" : "") + '" onclick="SL.ui.setSkillClass(\'' + cl.id + '\')">' + cl.ico + ' ' + cl.lbl + ' (' + cnt + ')</button>';
      }).join("");

      var ranksList = ["ALL", "E", "D", "C", "B", "A", "S", "SS"];
      if (s.jinwooDead) ranksList.push("SHADOW");
      var rankChips = ranksList.map(function(r) {
        var lbl;
        if (r === "ALL") lbl = "Все (" + classScoped.length + ")";
        else if (r === "SHADOW") lbl = "🌑 Тень (5)";
        else {
          var rCnt = classScoped.filter(function(sk) { return sk.rank === r; }).length;
          lbl = (r === "SS" ? "✦ SS" : r) + " (" + rCnt + ")";
        }
        return '<button class="chip ' + (f.rank === r ? "active" : "") + '" onclick="SL.ui.setSkillRank(\'' + r + '\')">' + lbl + '</button>';
      }).join("");

      var typeChips = [
        { id: "all", lbl: "Все" },
        { id: "owned", lbl: "Купленные (" + s.ownedSkills.length + ")" },
        { id: "active", lbl: "Активные" },
        { id: "passive", lbl: "Пассивные" }
      ].map(function(t) {
        return '<button class="chip ' + (f.type === t.id ? "active" : "") + '" onclick="SL.ui.setSkillType(\'' + t.id + '\')">' + t.lbl + '</button>';
      }).join("");

      return this.renderBanner("system_shop.jpg", "blue", "МАГАЗИН СИСТЕМЫ • 7 КЛАССОВ × 100 • " + visibleAll.length + " НАВЫКОВ", "Каталог Второго Игрока (E → SS)", "Золото: 🪙 " + s.gold.toLocaleString("ru-RU") + " • В ячейках: " + s.equippedSkills.length + "/" + limit) +
        '<div class="sys-panel pad stack">' +
          '<div class="row-between"><span class="txt-dim" style="font-size:11px;">По 100 навыков на класс • Новая защита Магов (Мана-Щит и Барьеры)</span><button class="btn btn-violet" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.ui.goScreen(\'profile\')">👤 Ячейки (' + s.equippedSkills.length + '/' + limit + ')</button></div>' +
          '<input class="sys-input" placeholder="Поиск среди ' + visibleAll.length + ' навыков..." value="' + (f.search || "").replace(/"/g, "&quot;") + '" oninput="SL.ui.setSkillSearch(this.value)" />' +
          '<div class="chip-row">' + classChips + '</div>' +
          '<div class="chip-row">' + rankChips + '</div>' +
          '<div class="chip-row">' + typeChips + '</div>' +
        '</div><div id="skills-list-container" class="stack">' + this.buildSkillsListHtml() + '</div>';
    };

    var origBuildList133 = SL.ui.buildSkillsListHtml;
    SL.ui.buildSkillsListHtml = function() {
      var s = SL.core.state.run, f = this.skillFilter, q = (f.search || "").trim().toLowerCase();
      var filtered = SL.data.skills.filter(function(sk) {
        if (sk.shadowShopRemoved) return false;
        if (f.rank === "SHADOW") { if (!sk.requiresJinWooDead) return false; }
        else {
          if (sk.requiresJinWooDead && f.type !== "owned") return false;
          if (f.rank !== "ALL" && sk.rank !== f.rank) return false;
        }
        if (f.classKey && f.classKey !== "ALL" && sk.classKey !== f.classKey) return false;
        if (f.type === "owned" && s.ownedSkills.indexOf(sk.id) === -1) return false;
        if (f.type === "active" && sk.type !== "active") return false;
        if (f.type === "passive" && sk.type !== "passive") return false;
        if (q && sk.name.toLowerCase().indexOf(q) === -1 && sk.desc.toLowerCase().indexOf(q) === -1 && (sk.school || "").toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      var shown = filtered.slice(0, f.page * 20);
      if (!shown.length) return '<div class="card txt-dim">В этой категории ничего не найдено.</div>';

      var html = '<div class="txt-dim" style="font-size:11px;padding:0 4px;">Найдено: <b>' + filtered.length + '</b> (показано ' + shown.length + ')</div>';
      html += shown.map(function(sk) {
        var owned = s.ownedSkills.indexOf(sk.id) !== -1;
        var equipped = s.equippedSkills.indexOf(sk.id) !== -1;
        var lockedJW = sk.requiresJinWooDead && !s.jinwooDead;
        var lvlOk = s.level >= sk.minLevel;
        var karmaOk = s.karma >= (typeof sk.minKarma === "number" ? sk.minKarma : -100) && s.karma <= (typeof sk.maxKarma === "number" ? sk.maxKarma : 100);
        var ssChk = SL.core.skillsReform.checkSSUnlock(sk, s);
        var clMeta = SL.core.skillsReform.getClassMeta(sk.classKey);

        var ssCondHtml = sk.isUniqueSS
          ? '<div style="font-size:10.5px;padding:4px 6px;border-radius:4px;background:' + (ssChk.ok ? "rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.45);" : "rgba(251,191,36,0.10);border:1px solid rgba(251,191,36,0.4);") + '">' +
              '<b>' + (ssChk.ok ? "✔ Легендарное условие выполнено: " : "🔒 Легендарное условие SS: ") + '</b>' + sk.unlockDesc +
              (!ssChk.ok ? ' <span class="txt-gold txt-mono">(' + ssChk.cur.toLocaleString("ru-RU") + '/' + ssChk.max.toLocaleString("ru-RU") + (ssChk.extraNeed ? " • " + ssChk.extraNeed : "") + ')</span>' : '') +
            '</div>'
          : '';

        var btn = "";
        if (owned) {
          btn = '<div class="row-between"><span class="pill">' + (equipped ? "⚡ В ЯЧЕЙКЕ" : "✔ КУПЛЕНО (в запасе)") + '</span>' +
            '<button class="btn btn-primary" style="width:auto;padding:5px 9px;font-size:11px;" onclick="SL.ui.goScreen(\'profile\')">Настроить в Профиле</button></div>';
        } else if (lockedJW) btn = '<button class="btn btn-violet" disabled>🔒 ТОЛЬКО ПОСЛЕ УБИЙСТВА СОН ДЖИН-ВУ</button>';
        else if (!ssChk.ok) btn = '<button class="btn btn-ghost" disabled>🔒 УСЛОВИЕ SS НЕ ВЫПОЛНЕНО</button>';
        else if (!lvlOk) btn = '<button class="btn btn-ghost" disabled>🔒 Нужен Уровень ' + sk.minLevel + '</button>';
        else if (!karmaOk) btn = '<button class="btn btn-ghost" disabled>🔒 Неподходящая Карма</button>';
        else btn = '<button class="btn btn-gold" ' + (s.gold >= sk.costGold ? "" : "disabled") + ' onclick="SL.ui.buySkill(\'' + sk.id + '\')">КУПИТЬ ЗА 🪙 ' + sk.costGold.toLocaleString("ru-RU") + '</button>';

        var cardCls = sk.isUniqueSS ? "card card-violet stack" : (sk.isEliteSS ? "card stack" : "card stack");
        var cardStyle = sk.isUniqueSS ? "border-color:var(--gold);" : (sk.isEliteSS ? "border-color:rgba(192,132,252,0.55);" : "");
        var ssBadge = sk.isUniqueSS ? ' <span class="pill pill-gold" style="font-size:9px;padding:1px 5px;">★ УНИКАЛЬНЫЙ</span>' : (sk.isEliteSS ? ' <span class="pill pill-violet" style="font-size:9px;padding:1px 5px;">✦ ЭЛИТА SS</span>' : '');

        return '<div class="' + cardCls + '" style="' + cardStyle + '">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + sk.rank + '">' + sk.rank + '</span> <b>' + sk.name + '</b>' + ssBadge + '</div>' +
          '<span class="pill ' + (sk.type === "passive" ? "pill-gold" : "pill-violet") + '">' + (sk.type === "passive" ? "Пассив" : sk.mpCost + " Маны" + (sk.cd ? " • КД " + sk.cd : "")) + '</span></div>' +
          '<div class="row-between txt-dim" style="font-size:10.5px;"><span>' + clMeta.ico + ' <b>' + clMeta.lbl + '</b> • ' + sk.school + '</span><span>Мин. Ур.' + sk.minLevel + '</span></div>' +
          '<div style="font-size:12px;color:#cbd5e1;">' + sk.desc + '</div>' +
          ssCondHtml + btn + '</div>';
      }).join("");

      if (shown.length < filtered.length) {
        html += '<button class="btn btn-primary" onclick="SL.ui.moreSkills()">Показать ещё (' + (filtered.length - shown.length) + ')</button>';
      }
      return html;
    };
  }

  // 3. СИСТЕМА ВЫЖИВАЕМОСТИ МАГОВ + РАЗДЕЛЕНИЕ КАПОВ ПАССИВОК И ПЕРЕКОВКИ/NG+
  function calcReforgeNgDelta(s) {
    var d = { atkPct: 0, magicPct: 0, hpPct: 0, crit: 0, def: 0 };
    if (!s) return d;
    if (SL.core.balance130 && SL.core.balance130.getReforgeLevel) {
      var rfW = SL.core.balance130.getReforgeLevel(s, s.weaponId);
      var rfA = SL.core.balance130.getReforgeLevel(s, s.armorId);
      var rfArt = SL.core.balance130.getReforgeLevel(s, s.ringId) +
                  SL.core.balance130.getReforgeLevel(s, s.amuletId) +
                  SL.core.balance130.getReforgeLevel(s, s.runeId);
      if (rfW > 0) { d.atkPct += rfW * 5; d.crit += Math.floor(rfW * 0.6); }
      if (rfA > 0) { d.hpPct += rfA * 5; d.def += rfA * 18; }
      if (rfArt > 0) { d.magicPct += rfArt * 3; d.atkPct += rfArt * 2; }
    }
    if (s.endgame130 && s.endgame130.ngPlusLevel > 0) {
      var ng = s.endgame130.ngPlusLevel;
      d.atkPct += ng * 14;
      d.hpPct += ng * 14;
      d.magicPct += ng * 14;
    }
    return d;
  }

  var origPass133 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass133.call(this);
    var s = this.run;
    if (!p) return p;

    p.manaShield = 0;
    p.intDefPct = 0;
    p.mpRegen = 0;

    if (s && Array.isArray(s.equippedSkills)) {
      s.equippedSkills.forEach(function(id) {
        var sk = SL.core.state.findSkill(id);
        if (!sk || sk.type !== "passive" || !sk.effect) return;
        var e = sk.effect;
        if (e.passManaShield) p.manaShield += e.passManaShield;
        if (e.passIntDefPct)  p.intDefPct += e.passIntDefPct;
        if (e.passMpRegen)    p.mpRegen += e.passMpRegen;
        if (e.passLifesteal)  p.lifesteal = (p.lifesteal || 0) + e.passLifesteal;
      });
    }

    // Разделяем капы пассивок/экипировки и бонусы Перековки (+15) / NG+, чтобы эндгейм-прогресс НЕ сгорал!
    var bonus = calcReforgeNgDelta(s);
    var baseAtk = Math.min(145, Math.max(0, (p.atkPct || 0) - bonus.atkPct));
    var baseMag = Math.min(145, Math.max(0, (p.magicPct || 0) - bonus.magicPct));
    var baseHp  = Math.min(165, Math.max(0, (p.hpPct || 0) - bonus.hpPct));
    var baseCrit = Math.min(65, Math.max(0, (p.crit || 0) - bonus.crit));

    p.atkPct = Math.min(265, baseAtk + bonus.atkPct);
    p.magicPct = Math.min(265, baseMag + bonus.magicPct);
    p.hpPct = Math.min(285, baseHp + bonus.hpPct);
    p.crit = Math.min(85, baseCrit + bonus.crit);
    if (p.dodge > 42) p.dodge = 42;
    if (p.lifesteal > 0.28) p.lifesteal = 0.28;
    if (p.manaShield > 45) p.manaShield = 45;
    if (p.intDefPct > 60) p.intDefPct = 60;
    if (p.mpRegen > 14) p.mpRegen = 14;
    return p;
  };

  function getIntMagicDefense(s, pass) {
    if (!s || !s.stats) return 0;
    var totalInt = (s.stats.int || 0) + ((pass && pass.int) || 0);
    var coef = 0.30 + (((pass && pass.intDefPct) || 0) / 100);
    return Math.floor(totalInt * coef);
  }

  function applyMageSkillDefense(s, c, eff) {
    if (!s || !c || !eff) return;
    var pass = SL.core.state.getPassiveTotals();
    if (eff.barrierHpPct) {
      var barMax = Math.round(s.maxHp * 0.48);
      var barVal = Math.min(barMax, Math.round(s.maxHp * eff.barrierHpPct + ((s.stats.int || 0) + (pass.int || 0)) * 1.4));
      c.arcaneBarrier = Math.max(c.arcaneBarrier || 0, barVal);
      c.arcaneBarrierTurns = 2;
      SL.core.combat.addCLog("good", "🛡 [Арканный Барьер] Поглощающий щит: " + c.arcaneBarrier.toLocaleString("ru-RU") + " ОЗ (2 хода)!");
      if (SL.core.combat3 && SL.core.combat3.spawnPop) {
        SL.core.combat3.spawnPop("🛡 БАРЬЕР +" + c.arcaneBarrier, "pop-dodge", "zone-hero", "2 хода");
      }
    }
    if (eff.manaShieldPct) {
      c.manaShieldBuffPct = Math.max(c.manaShieldBuffPct || 0, eff.manaShieldPct);
      c.manaShieldBuffTurns = 2;
      SL.core.combat.addCLog("good", "🔮 [Мана-Щит] +" + Math.round(eff.manaShieldPct * 100) + "% урона уходит в Ману (2 хода)!");
    }
  }

  // 4. ПРИВЯЗКА АРКАННЫХ ЭФФЕКТОВ К ЯДРУ combat.js (МУЛЬТИХИТЫ И ЩИТЫ РАБОТАЮТ ВНУТРИ БОЁВКИ 3.0!)
  SL.core.combat.applyArcaneSkillEffects = function(s, c, eff) {
    applyMageSkillDefense(s, c, eff);
  };

  // 5. ЗАЩИТА ИНТЕЛЛЕКТА + АРКАННЫЙ БАРЬЕР + МАНА-ЩИТ ПРИ УДАРЕ ВРАГА
  var origHitP133 = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return origHitP133.call(this, e, mult, extraCounter, pass, armor, clothes);

    var effPass = Object.assign({}, pass || SL.core.state.getPassiveTotals());
    var intDef = getIntMagicDefense(s, effPass);
    effPass.def = (effPass.def || 0) + intDef;

    var totalMshPct = Math.min(0.68, ((effPass.manaShield || 0) / 100) + (c.manaShieldBuffPct || 0));
    var hasArcaneProt = ((c.arcaneBarrier || 0) > 0) || (totalMshPct > 0 && s.mp > Math.floor(s.maxMp * 0.05));

    var hpBefore = s.hp;
    var savedOathUsed = c.ssOathUsed;
    if (hasArcaneProt) c.ssOathUsed = true; // Не тратим воскрешение до срабатывания Барьера/Мана-Щита!

    origHitP133.call(this, e, mult, extraCounter, effPass, armor, clothes);

    var rawLost = hpBefore - s.hp;
    if (rawLost > 0 && hasArcaneProt) {
      // 1) Арканный Барьер поглощает урон первым (работает даже под Скверной!)
      if ((c.arcaneBarrier || 0) > 0) {
        var bAbs = Math.min(c.arcaneBarrier, rawLost);
        c.arcaneBarrier -= bAbs;
        s.hp = Math.min(s.maxHp, s.hp + bAbs);
        rawLost -= bAbs;
        this.addCLog("good", "🛡 [Арканный Барьер] Поглотил " + bAbs.toLocaleString("ru-RU") + " урона" + (c.arcaneBarrier > 0 ? " (ост. " + c.arcaneBarrier + ")!" : " (рассеялся)!"));
      }
      // 2) Мана-Щит перенаправляет долю оставшегося урона в Ману (1 MP = 2.6 ОЗ)
      if (rawLost > 0 && totalMshPct > 0) {
        var mpRes = Math.floor(s.maxMp * 0.05);
        var availMp = Math.max(0, s.mp - mpRes);
        if (availMp > 0) {
          var wantAbs = Math.floor(rawLost * totalMshPct);
          var maxAbs = Math.floor(availMp * 2.6);
          var mAbs = Math.min(wantAbs, maxAbs);
          if (mAbs > 0) {
            var mpUsed = Math.max(1, Math.ceil(mAbs / 2.6));
            s.mp = Math.max(mpRes, s.mp - mpUsed);
            s.hp = Math.min(s.maxHp, s.hp + mAbs);
            rawLost -= mAbs;
            this.addCLog("good", "🔮 [Мана-Щит] Поглотил " + mAbs.toLocaleString("ru-RU") + " урона (-" + mpUsed + " Маны)!");
          }
        }
      }
    }

    // Восстанавливаем статус Клятвы Света и проверяем её только если HP реально <= 0 ПОСЛЕ всех щитов!
    if (hasArcaneProt) {
      c.ssOathUsed = savedOathUsed;
      if (s.hp <= 0 && !c.ssOathUsed && SL.core.skillsReform && SL.core.skillsReform.hasEquippedSSPassive("undying_oath")) {
        c.ssOathUsed = true;
        s.hp = Math.max(1, Math.floor(s.maxHp * 0.35));
        c.shieldPct = Math.max(c.shieldPct || 0, 0.60);
        SL.ui.spawnFloatText("✦ КЛЯТВА СВЕТА!", "#fbbf24");
        this.addCLog("sys", "✦ [SS • Клятва Бессмертного Света] Свет удержал тебя на пороге смерти (35% ОЗ + щит -60%)!");
      }
    }
  };

  // Ежеходовый тик: применяем отложенные эффекты каста ДО удара врага + реген Маны и тик Барьера ПОСЛЕ
  var origEnTurn133 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var ret = origEnTurn133.call(this, extraCounter);

    s = SL.core.state.run; c = s ? s.combat : null;
    if (s && c && SL.core.state.screen === "combat" && s.hp > 0) {
      if (c.arcaneBarrierTurns > 0) {
        c.arcaneBarrierTurns -= 1;
        if (c.arcaneBarrierTurns <= 0) c.arcaneBarrier = 0;
      }
      if (c.manaShieldBuffTurns > 0) {
        c.manaShieldBuffTurns -= 1;
        if (c.manaShieldBuffTurns <= 0) c.manaShieldBuffPct = 0;
      }
      var pass = SL.core.state.getPassiveTotals();
      if (pass.mpRegen > 0 && s.mp < s.maxMp) {
        var mpReg = Math.max(3, Math.floor(s.maxMp * (pass.mpRegen / 100)));
        s.mp = Math.min(s.maxMp, s.mp + mpReg);
        this.addCLog("good", "🔮 [Поток Маны] Регенерация +" + mpReg + " Маны.");
      }
    }
    return ret;
  };

  // 6. ФИКС ПОП-АПОВ ТАКТИЧЕСКОЙ СУМКИ (spawnPop -> spawnPopup) + ОБНОВЛЕНИЕ ПРЕВЬЮ И СТАТИСТИКИ БОЯ
  if (SL.core.combat3) {
    SL.core.combat3.spawnPop = function(text, cls, zone, subText) {
      return this.spawnPopup(text, subText || "", cls, zone);
    };

    var origDescPrev133 = SL.core.combat3.describeSkillPreview;
    SL.core.combat3.describeSkillPreview = function(s, c, sk) {
      var e = c ? c.enemy : null;
      if (!sk || !s || !e) return "";
      var ef = sk.effect || {};
      if (ef.ssSpecial) {
        var ssp = ef.ssSpecial;
        if (ssp === "horizon_split") {
          var r1 = this.estimateDamageRange(s, c, { dmgMult: 4.2, stat: "str", pierce: true, hordeMult: 2.2 });
          return "⚔️ ~" + r1.min + "–" + r1.max + " • СЛОМ Стойки • ❄️ СТАН";
        }
        if (ssp === "aegis_mirror") return "🛡 Щит -70% урона • Отражение 80% атаки (кап 8% ОЗ босса)";
        if (ssp === "singularity") {
          var burnMp = Math.floor(Math.max(0, s.mp - sk.mpCost) * 0.40);
          var r3 = this.estimateDamageRange(s, c, { dmgMult: 4.1, stat: "int", ignoreArmor: true, hordeMult: 2.6 });
          var add = Math.round(burnMp * 2.5 * (e.isHorde ? 2.6 : 1.0));
          return "🌌 ~" + (r3.min + add) + "–" + (r3.max + add) + " чист. • +35% Имп.";
        }
        if (ssp === "time_rewind") return "✚ +" + Math.floor(s.maxHp * 0.65) + " ОЗ • +35% Маны • Отряд +55% • Срыв ульты";
        if (ssp === "between_seconds") {
          var r5 = this.estimateDamageRange(s, c, { dmgMult: 4.1, stat: "agi", ignoreArmor: true, bonusCrit: 100 });
          return "🗡 КРИТ ~" + Math.floor(r5.min * 1.65) + "–" + Math.floor(r5.max * 1.65) + " • 🩸4х • 💨 Уворот";
        }
        if (ssp === "starfall") {
          var r6 = this.estimateDamageRange(s, c, { dmgMult: 4.0, stat: "agi", pierce: true, bonusCrit: 25, hordeMult: 3.0 });
          return "🌠 ~" + r6.min + "–" + r6.max + (e.isHorde ? " (AOE!)" : "") + " • 🎯 Метка 3х • -90 Ст.";
        }
        if (ssp === "system_hack") {
          var isL = !!(c.isBoss || c.isMonarch || c.isRift130 || c.isPantheon130 || c.isOuterRift130);
          var cut = isL ? Math.min(Math.floor(e.hp * 0.04), Math.max(250, SL.core.state.getPowerRating() * 4)) : Math.max(25, Math.floor(e.hp * 0.14));
          return "👁 -" + cut + " (" + (isL ? "4%" : "14%") + " ОЗ) • " + (isL ? "-180 Ст." : "❄️ СТАН") + " • 🪙×2";
        }
      }
      var baseTxt = origDescPrev133.call(this, s, c, sk);
      var extra = [];
      if (ef.hits && ef.hits > 1) extra.push("⚡" + ef.hits + " уд.");
      if (ef.barrierHpPct) extra.push("🛡 Барьер +" + Math.round(ef.barrierHpPct * 100) + "%");
      if (ef.manaShieldPct) extra.push("🔮 Мана-Щит " + Math.round(ef.manaShieldPct * 100) + "%");
      if (ef.mpRestorePct) extra.push("💧 +" + Math.round(ef.mpRestorePct * 100) + "% Маны");
      return extra.length ? (baseTxt + " • " + extra.join(" • ")) : baseTxt;
    };

    var origEstIn133 = SL.core.combat3.estimateEnemyIncoming;
    SL.core.combat3.estimateEnemyIncoming = function(s, c) {
      var res = origEstIn133.call(this, s, c);
      if (!res || res.dodged || res.stunned || !s) return res;
      var pass = SL.core.state.getPassiveTotals();
      var intDef = getIntMagicDefense(s, pass);
      var msh = Math.min(0.68, ((pass.manaShield || 0) / 100) + ((c && c.manaShieldBuffPct) || 0));
      var bar = (c && c.arcaneBarrier) ? c.arcaneBarrier : 0;
      var red = Math.floor(intDef * 0.72);
      var multMsh = (s.mp > Math.floor(s.maxMp * 0.05) && msh > 0) ? (1 - msh) : 1;
      res.min = Math.max(1, Math.floor(Math.max(1, res.min - red) * multMsh) - bar);
      res.max = Math.max(1, Math.floor(Math.max(1, res.max - red) * multMsh) - bar);
      return res;
    };

    var origStatsModal133 = SL.core.combat3.openCombatStatsModal;
    SL.core.combat3.openCombatStatsModal = function() {
      origStatsModal133.call(this);
      var box = document.getElementById("modal-box");
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (!box || !s || !c) return;
      var pass = SL.core.state.getPassiveTotals();
      var intDef = getIntMagicDefense(s, pass);
      var totMsh = Math.min(68, Math.round((pass.manaShield || 0) + ((c.manaShieldBuffPct || 0) * 100)));
      var card = box.querySelector(".card");
      if (card) {
        var row = document.createElement("div");
        row.className = "row-between";
        row.innerHTML = '<span class="txt-dim">🔮 Покров Интеллекта / Мана-Щит:</span><b class="txt-accent">+' + intDef + ' Защ. • ' + totMsh + '% в Ману' + (pass.mpRegen ? ' • +' + pass.mpRegen + '% MP/х' : '') + '</b>';
        card.appendChild(row);
        if (c.arcaneBarrier > 0) {
          var rowB = document.createElement("div");
          rowB.className = "row-between";
          rowB.innerHTML = '<span class="txt-dim">🛡 Арканный Барьер сейчас:</span><b class="txt-success">' + c.arcaneBarrier.toLocaleString("ru-RU") + ' ОЗ (' + (c.arcaneBarrierTurns || 1) + ' х.)</b>';
          card.appendChild(rowB);
        }
      }
    };
  }

  // Полоска Арканного Барьера и Мана-Щита в экране боя
  if (SL.ui && SL.ui.viewCombat) {
    var origViewCombat133 = SL.ui.viewCombat;
    SL.ui.viewCombat = function() {
      var html = origViewCombat133.call(this);
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (!s || !c) return html;
      var pass = SL.core.state.getPassiveTotals();
      var totMsh = Math.min(68, Math.round((pass.manaShield || 0) + ((c.manaShieldBuffPct || 0) * 100)));
      var bar = c.arcaneBarrier || 0;
      if (bar > 0 || totMsh > 0) {
        var strip = '<div class="card row-between" style="padding:5px 9px;margin-top:4px;border-color:rgba(56,189,248,0.55);background:rgba(14,165,233,0.10);font-size:11px;">' +
          '<span>🔮 <b>МАГ. ЗАЩИТА</b></span>' +
          '<span>' +
            (bar > 0 ? '<b class="txt-success">🛡 Барьер: ' + bar.toLocaleString("ru-RU") + ' ОЗ</b>' : '') +
            (bar > 0 && totMsh > 0 ? ' • ' : '') +
            (totMsh > 0 ? '<b class="txt-accent">Мана-Щит: ' + totMsh + '%</b>' : '') +
          '</span></div>';
        html = html + strip;
      }
      return html;
    };
  }

  // 7. ФИКС ПОКУПКИ КЛЮЧЕЙ СОЛО-ПОДЗЕМЕЛИЙ В ЗОЛОТОМ МАГАЗИНЕ (gold_shop_v092.js -> repSolo.grantSoloKey)
  if (SL.core.repSolo && !SL.core.repSolo.grantSoloKey) {
    SL.core.repSolo.grantSoloKey = function(s, forcedRank, customName) {
      if (!s) return null;
      this.ensureFields(s);
      var key = this.generateSoloKey(s);
      if (forcedRank) key.rank = forcedRank;
      if (customName && !key.customName) key.customName = customName;
      s.soloKeys.push(key);
      SL.core.state.addLog("sys", "🗝 Получен Ключ Соло-Подземелья [" + key.rank + "-ранг]: " + key.themeIco + " «" + key.themeName + "» (" + key.sizeLabel + ")!");
      return key;
    };
  }

  // 8. ГАРАНТИРОВАННОЕ ВОССТАНОВЛЕНИЕ maxHp ПОСЛЕ АНТАРЕСА (ПРИ ПОРАЖЕНИИ ИЛИ ПОБЕГЕ!)
  if (SL.core.state && SL.core.state.triggerDefeat) {
    var origDefeat133 = SL.core.state.triggerDefeat;
    SL.core.state.triggerDefeat = function(cause, repPenalty) {
      var ret = origDefeat133.call(this, cause, repPenalty);
      this.recalcDerived(false);
      return ret;
    };
  }
  if (SL.core.combat && SL.core.combat.flee) {
    var origFlee133 = SL.core.combat.flee;
    SL.core.combat.flee = function() {
      var ret = origFlee133.call(this);
      if (SL.core.state.run && !SL.core.state.run.combat) SL.core.state.recalcDerived(false);
      return ret;
    };
  }

  // 9. ФИКС ЦЕПОЧКИ tickDailyAI: УВАЖЕНИЕ ПОКРОВИТЕЛЬСТВА КЛАНА + УВЕДОМЛЕНИЯ НА 48 ТОЧКАХ
  if (SL.core.turfAI && SL.core.turfAI.tickDailyAI) {
    var origAi133 = SL.core.turfAI.tickDailyAI;
    SL.core.turfAI.tickDailyAI = function(s) {
      var ret = origAi133.call(this, s);
      if (!s || !s.seoulMap24) return ret;
      if (SL.core.greatClansCore && SL.core.greatClansCore.ensureFields) {
        SL.core.greatClansCore.ensureFields(s);
        var cs = s.clanState;
        if (cs && cs.patronId && s.seoulMap24.pendingDefense) {
          var atkG = SL.core.seoulMap && SL.core.seoulMap.getGangById ? SL.core.seoulMap.getGangById(s.seoulMap24.pendingDefense.attackerId) : null;
          if (atkG && atkG.clan === cs.patronId) {
            s.seoulMap24.pendingDefense = null;
          }
        }
      }
      if (SL.core.notify && s.gangState && s.gangState.created && !(SL.core.prison && SL.core.prison.isInPrison(s))) {
        var todayMoves = (s.seoulMap24.activeMoves || []).filter(function(mv) { return mv.day === s.day && mv.outcome === "captured"; });
        if (todayMoves.length > 0 && s._lastGangNotifyDay133 !== s.day) {
          s._lastGangNotifyDay133 = s.day;
          var hl = todayMoves[0];
          var gA = SL.core.seoulMap && SL.core.seoulMap.getGangById ? SL.core.seoulMap.getGangById(hl.atkId) : null;
          var tD = SL.core.seoulMap && SL.core.seoulMap.getDistrictById ? SL.core.seoulMap.getDistrictById(hl.toId) : null;
          SL.core.notify.push({
            tag: "ВОЙНА БАНД В СЕУЛЕ (48 ТОЧЕК)",
            ico: gA ? gA.ico : "⚔️",
            tone: "violet",
            title: (gA ? gA.name : "Банда") + " захватила " + (tD ? tD.name : "точку") + "!",
            text: (todayMoves.length > 1 ? ("Всего захватов за день: " + todayMoves.length + ". ") : "") + "Открой Карту Сеула!",
            action: "empire"
          });
        }
      }
      return ret;
    };
  }

  // 10. АППАРАТНАЯ КНОПКА «НАЗАД» НА ANDROID (CAPACITOR APP PLUGIN)
  (function initAndroidBackButton() {
    try {
      var capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (!capApp || typeof capApp.addListener !== "function") return;
      var lastBackTap = 0;
      capApp.addListener("backButton", function() {
        var mo = document.getElementById("modal-overlay");
        if (mo && !mo.classList.contains("hidden")) {
          SL.ui.closeModal();
          return;
        }
        var scr = SL.core.state ? SL.core.state.screen : "title";
        if (scr === "saves" || scr === "loads") {
          if (SL.ui.backFromSlots) SL.ui.backFromSlots();
          else SL.ui.goScreen("title");
          return;
        }
        if (scr === "profile" || scr === "bank" || scr === "create") {
          SL.ui.goScreen(scr === "create" ? "title" : "main");
          return;
        }
        if (scr === "main") {
          if (SL.ui.openPauseMenu) SL.ui.openPauseMenu();
          return;
        }
        if (scr === "title" || scr === "exited") {
          var now = Date.now();
          if (now - lastBackTap < 2000) {
            SL.ui.doExit();
          } else {
            lastBackTap = now;
            SL.ui.toast("Нажмите «Назад» ещё раз для выхода из игры", "gold");
          }
        }
      });
    } catch (e) {}
  })();

  // 11. ВЕРСИЯ v1.3.4
  if (SL.core && SL.core.state) {
    var origMig133 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig133.call(this, raw);
      if (s) s.version = "1.3.4";
      return s;
    };
    SL.core.state.VERSION = "1.3.4";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle133 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle133.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.3.4 • 700 Навыков (7×100), Выживаемость Магов, Боёвка 3.0 Мультихиты и Фикс Выхода"
      );
    };
  }
})();
