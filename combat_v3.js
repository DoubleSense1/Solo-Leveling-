window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БОЁВКА 3.0 — ЭТАП 1 (v0.7.6):
// 1. Пошаговая медленная хореография хода (Твой удар → Вампиризм → Отряд → Общий урон → Ответ врага)
// 2. Переключатель темпа (×1 Кинематограф / ×2 Быстрый) + окно «ⓘ Мои статы боя»
// 3. Крупные всплывающие цифры по зонам (+HP Вампиризма, Урон отряда, Урон врага)
// 4. Точный прогноз урона и эффектов прямо на КАЖДОЙ кнопке атаки и навыка
// 5. Индикатор намерения врага (ожидаемый урон / ульта / стан) + видимая полоска Щита
// 6. Сводка общего урона команды (Ты + Отряд) и Суммарная АТК отряда
// 7. Экран разбора смерти (Kill Recap): кто убил, чем, сколько срезала броня и точный фатальный урон!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.6";
}

SL.core.combat3 = {
  SPEED_KEY: "sl_combat3_speed_v1",
  _capturing: false,
  _playing: false,
  _cap: null,
  _pendingVictory: null,
  _pendingDefeat: null,
  _timers: [],
  _lastTurnSummary: "",

  getSpeed: function() {
    try {
      var v = localStorage.getItem(this.SPEED_KEY);
      if (v === "2") return 2;
    } catch (e) {}
    return 1; // По умолчанию ×1 (медленный читаемый темп)
  },

  toggleSpeed: function() {
    var nxt = this.getSpeed() === 1 ? 2 : 1;
    try { localStorage.setItem(this.SPEED_KEY, String(nxt)); } catch (e) {}
    SL.ui.toast(nxt === 1 ? "🎬 Темп боя: ×1 (Кинематограф)" : "⏩ Темп боя: ×2 (Быстрый)", "gold");
    SL.ui.render();
  },

  stepMs: function(baseMs) {
    return this.getSpeed() === 2 ? Math.round(baseMs * 0.45) : baseMs;
  },

  clearTimers: function() {
    this._timers.forEach(function(id) { clearTimeout(id); });
    this._timers = [];
  },

  getStage: function() {
    var el = document.getElementById("c3-fx-stage");
    if (!el) {
      el = document.createElement("div");
      el.id = "c3-fx-stage";
      document.body.appendChild(el);
    }
    return el;
  },

  spawnPopup: function(text, subText, cls, zone) {
    var stage = this.getStage();
    var div = document.createElement("div");
    div.className = "c3-pop " + (cls || "pop-player") + " " + (zone || "zone-enemy");
    // Небольшой случайный сдвиг по X, чтобы 2 цифры рядом не слипались
    var dx = Math.round((Math.random() - 0.5) * 34);
    div.style.marginLeft = dx + "px";
    div.innerHTML = text + (subText ? '<span class="c3-pop-sub">' + subText + '</span>' : '');
    stage.appendChild(div);
    setTimeout(function() { if (div.parentNode) div.parentNode.removeChild(div); }, 1750);
  },

  flashRedScreen: function() {
    var v = document.createElement("div");
    v.className = "c3-red-vignette";
    document.body.appendChild(v);
    setTimeout(function() { if (v.parentNode) v.parentNode.removeChild(v); }, 600);
  },

  setTicker: function(txt) {
    this._lastTurnSummary = txt;
    var el = document.querySelector(".c3-ticker-txt");
    if (el) el.textContent = txt;
  },

  // Плавное обновление DOM-баров HP во время пошагового проигрывания (без резкого прыжка!)
  animateDomBars: function(eHp, eMax, pHp, pMax, eCount, eMaxCount) {
    if (typeof eHp === "number" && eMax > 0) {
      var ep = Math.max(0, Math.min(100, Math.round((Math.max(0, eHp) / eMax) * 100)));
      var eBars = document.querySelectorAll(".bar-enemy");
      for (var i = 0; i < eBars.length; i++) eBars[i].style.width = ep + "%";
    }
    if (typeof pHp === "number" && pMax > 0) {
      var pp = Math.max(0, Math.min(100, Math.round((Math.max(0, pHp) / pMax) * 100)));
      var hBars = document.querySelectorAll(".combat-sticky-hud .bar-hp, .sys-panel .bar-hp");
      for (var j = 0; j < hBars.length; j++) {
        // Не трогаем бары внутри .ally-grid (это HP напарников!)
        if (!hBars[j].closest || !hBars[j].closest(".ally-grid")) {
          hBars[j].style.width = pp + "%";
        }
      }
    }
  },

  // ==========================================
  // 1. ТОЧНЫЙ ПРОГНОЗ УРОНА И ЭФФЕКТОВ НА КНОПКАХ (БЕЗ МУТАЦИИ СОСТОЯНИЯ!)
  // ==========================================
  getEffectiveCritChance: function(s, pass, bonusCrit) {
    var w = SL.core.state.getWeapon();
    var per = (s.stats.per || 4) + (pass.per || 0);
    return Math.min(100, Math.round(6 + per * 1.15 + (w.crit || 0) + (pass.crit || 0) + (bonusCrit || 0)));
  },

  estimateDamageRange: function(s, c, opts) {
    opts = opts || {};
    var e = c ? c.enemy : null;
    if (!s || !e) return { min: 10, max: 14, critChance: 10, lsEst: 0 };
    var w = SL.core.state.getWeapon();
    var pass = SL.core.state.getPassiveTotals();
    var statKey = opts.stat || "str";
    var stVal = (s.stats[statKey] || s.stats.str || 5) + (pass[statKey] || 0);
    var isMagic = !!(opts.ignoreArmor || statKey === "int");

    var baseRaw = stVal * 2.15 + (w.atk || 0) * (isMagic ? 0.85 : 1.0);
    var mult = (opts.dmgMult || 1.0);
    mult *= isMagic ? (1 + (pass.magicPct || 0) / 100) : (1 + (pass.atkPct || 0) / 100);

    // Боевые модификаторы
    if (c.berserkActive) mult *= 1.45;
    if (c.markedTurns > 0) mult *= 1.25;
    if (e.brokenTurns > 0) mult *= 1.35;
    if (c.chronoAmpMult && c.chronoAmpMult > 1) mult *= c.chronoAmpMult;
    if (c.playerLine === "rear" && !isMagic) mult *= 0.88;

    // Командная синергия + перки 50/80/100 во Вратах
    if (c.mode === "gate") {
      var allies = SL.core.combat.getActiveAllies ? SL.core.combat.getActiveAllies() : [];
      if (allies.length && SL.core.relations) {
        var syn = SL.core.relations.getSquadSynergy(allies);
        mult *= (syn.dmgMult || 1.0);
        if (e.isHorde) mult *= (syn.hordeMult || 1.0);
      }
      if (allies.length && SL.core.compPerks) {
        var pk = SL.core.compPerks.getActiveSquadPerkTotals(allies);
        if (e.isHorde && pk.hordePct > 0) mult *= (1 + pk.hordePct / 100);
        if (pk.execPct > 0 && (e.hp / Math.max(1, e.maxHp)) <= 0.45) mult *= (1 + pk.execPct / 100);
        if (pk.markBonusPct > 0 && c.markedTurns > 0) mult *= (1 + pk.markBonusPct / 100);
        if (pk.lowHpFury && (s.hp / Math.max(1, s.maxHp)) < 0.50) mult *= 1.25;
      }
      // Эффект биома
      if (s.currentGate && s.currentGate.biomeId && SL.core.dungeons) {
        var ef = SL.core.dungeons.getBiomeById(s.currentGate.biomeId).effect || {};
        if (isMagic && ef.playerMagicMult) mult *= ef.playerMagicMult;
        if (!isMagic && ef.playerPhysMult) mult *= ef.playerPhysMult;
      }
    }

    // Усталость > 75% режет урон
    if (s.fatigue >= 75) mult *= 0.82;
    if (opts.hordeMult && e.isHorde) mult *= opts.hordeMult;
    if (opts.execMult && (e.hp / Math.max(1, e.maxHp)) <= 0.40) mult *= opts.execMult;

    var rawDmg = baseRaw * mult;
    var defPen = opts.ignoreArmor ? 1.0 : (opts.pierce ? 0.50 : 0.0);
    var effDef = Math.max(0, (e.def || 0) * (1 - defPen));
    var netMid = Math.max(4, rawDmg - effDef * 0.62);

    // Кап анти-ваншота на боссах (32% maxHp)
    if (c.mode === "gate" && (c.isBoss || e.isMiniboss) && (e.hp / Math.max(1, e.maxHp)) > 0.20) {
      var cap = Math.max(30, Math.floor(e.maxHp * 0.32));
      if (netMid > cap) netMid = cap;
    }

    var minD = Math.max(2, Math.floor(netMid * 0.90));
    var maxD = Math.max(minD + 1, Math.ceil(netMid * 1.12));
    var critCh = this.getEffectiveCritChance(s, pass, opts.bonusCrit || 0);
    var lsRate = (pass.lifesteal || 0) + (opts.lifesteal || 0);
    var lsEst = lsRate > 0 ? Math.max(1, Math.floor(((minD + maxD) / 2) * lsRate)) : 0;

    return { min: minD, max: maxD, critChance: critCh, lsEst: lsEst };
  },

  describeSkillPreview: function(s, c, sk) {
    var e = c ? c.enemy : null;
    if (!sk || !s || !e) return "";
    var ef = sk.effect || {};
    var parts = [];

    // 1. Мифические растущие навыки (Соло-Данж)
    if (ef.evoSpecial) {
      var lv = SL.core.repSolo ? SL.core.repSolo.getEvoLevel(sk.id) : 1;
      var sp = ef.evoSpecial;
      if (sp === "boss_echo") {
        var bAtk = Math.max(25, Math.round((SL.core.state.getPowerRating() * 0.16) * (1.0 + lv * 0.18)));
        parts.push("👑 Фантом ~" + Math.round(bAtk * 1.4) + " + " + bAtk + "/х • Щит -" + Math.min(45, Math.round(20 + lv * 2.5)) + "%");
      } else if (sp === "mirror_twin") {
        parts.push("🪞 Клон " + (3 + Math.floor(lv / 3)) + "х • Повтор ударов " + Math.min(115, Math.round(45 + (lv - 1) * 7.8)) + "% • Спас от смерти");
      } else if (sp === "chrono_seal") {
        parts.push("⏳ СТАН • КД -2 • +" + Math.floor(s.maxHp * (0.18 + lv * 0.03)) + " HP • След. удар ×" + (1.40 + (lv - 1) * 0.09).toFixed(2));
      } else if (sp === "soul_devour") {
        var rS = this.estimateDamageRange(s, c, { dmgMult: 2.6 + (lv - 1) * 0.25, stat: "str", ignoreArmor: true });
        var lsS = Math.min(85, 40 + (lv - 1) * 5);
        parts.push("🩸 ~" + rS.min + "–" + rS.max + " чист. • Хил " + lsS + "% • +Души");
      } else if (sp === "thunder_domain") {
        var rT = this.estimateDamageRange(s, c, { dmgMult: 1.9 + lv * 0.20, stat: "int", ignoreArmor: true, hordeMult: 2.2 + lv * 0.22 });
        parts.push("⚡ ~" + rT.min + "–" + rT.max + " • Домен " + (4 + Math.floor(lv / 4)) + "х • AOE + Стан");
      } else if (sp === "void_devourer") {
        var pctCut = Math.min(22, Math.round(10 + (lv - 1) * 1.3));
        var cutD = Math.max(25, Math.floor(e.hp * pctCut / 100));
        parts.push("🌌 -" + cutD + " (" + pctCut + "% HP) • Щит -" + Math.min(95, Math.round(80 + (lv - 1) * 1.7)) + "% • Отраж ×" + (2.2 + (lv - 1) * 0.2).toFixed(1));
      }
      return "[Ур." + lv + "/10] " + parts.join(" • ");
    }

    // 2. Уникальные SS-навыки (skills_reform.js)
    if (ef.ssSpecial) {
      var ssp = ef.ssSpecial;
      if (ssp === "horizon_split") {
        var r1 = this.estimateDamageRange(s, c, { dmgMult: 3.6, stat: "str", pierce: true, hordeMult: 2.2 });
        return "⚔️ ~" + r1.min + "–" + r1.max + " • СЛОМ Стойки 100% • ❄️ СТАН";
      }
      if (ssp === "aegis_mirror") return "🛡 Щит -85% урона • Отражение 140% атаки врага";
      if (ssp === "singularity") {
        var burnMp = Math.floor(Math.max(0, s.mp - sk.mpCost) * 0.40);
        var r3 = this.estimateDamageRange(s, c, { dmgMult: 3.8, stat: "int", ignoreArmor: true, hordeMult: 3.0 });
        var add = Math.round(burnMp * 2.5 * (e.isHorde ? 3.0 : 1.0));
        return "🌌 ~" + (r3.min + add) + "–" + (r3.max + add) + " чист. • +35% Имп.";
      }
      if (ssp === "time_rewind") return "✚ +" + Math.floor(s.maxHp * 0.70) + " HP • +40% MP • Снятие травм • Срыв ульты";
      if (ssp === "between_seconds") {
        var r5 = this.estimateDamageRange(s, c, { dmgMult: 3.9, stat: "agi", ignoreArmor: true, bonusCrit: 100 });
        return "🗡 КРИТ ~" + Math.floor(r5.min * 1.65) + "–" + Math.floor(r5.max * 1.65) + " • 🩸4х • 💨 Уворот";
      }
      if (ssp === "starfall") {
        var r6 = this.estimateDamageRange(s, c, { dmgMult: 3.5, stat: "agi", pierce: true, bonusCrit: 25, hordeMult: 3.2 });
        return "🌠 ~" + r6.min + "–" + r6.max + (e.isHorde ? " (AOE!)" : "") + " • 🎯 Метка 3х • -75 Ст.";
      }
      if (ssp === "system_hack") {
        return "👁 -" + Math.max(25, Math.floor(e.hp * 0.18)) + " (18% HP) • ❄️ СТАН • 🎯 Метка • 🪙×2";
      }
    }

    // 3. Обычные активные навыки (skills.js)
    if (ef.dmgMult) {
      var r = this.estimateDamageRange(s, c, ef);
      var rngTxt = "⚔️ ~" + r.min + "–" + r.max;
      if (ef.ignoreArmor) rngTxt += " (чист.)";
      else if (ef.pierce) rngTxt += " (пробой)";
      parts.push(rngTxt);
      if (r.lsEst > 0) parts.push("+" + r.lsEst + " HP 🩸");
    }
    if (ef.healPct) parts.push("✚ +" + Math.floor(s.maxHp * ef.healPct) + " HP");
    if (ef.shieldPct) parts.push("🛡 Щит -" + Math.round(ef.shieldPct * 100) + "%");
    if (ef.dodgeNext) parts.push("💨 Уклонение");
    if (ef.stunChance) parts.push("❄️ Стан " + ef.stunChance + "%");
    if (ef.bleed) parts.push("🩸 Кровоток");
    if (ef.cureBleed) parts.push("🩹 Очищение");
    if (ef.bonusCrit) parts.push("Крит +" + ef.bonusCrit + "%");
    if (ef.execMult) parts.push("☠ Казнь ×" + ef.execMult);

    return parts.join(" • ") || sk.desc.slice(0, 56);
  },

  // Прогноз входящего удара врага на следующий ход
  estimateEnemyIncoming: function(s, c) {
    var e = c ? c.enemy : null;
    if (!s || !e) return { stunned: false, charging: false, min: 0, max: 0 };
    if (e.stunned) return { stunned: true, charging: false, min: 0, max: 0 };

    var armor = SL.core.state.getArmor();
    var pass = SL.core.state.getPassiveTotals();
    var mult = e.charging ? (e.specialMult || 1.9) : 1.0;
    var raw = (e.atk || 15) * mult;
    var totalDef = (armor.def || 0) + (pass.def || 0);
    var afterDef = Math.max(4, raw - totalDef * 0.58);

    if (c.playerLine === "rear") afterDef *= 0.72;
    if (c.guarding) afterDef *= 0.40;
    if (c.shieldPct > 0) afterDef *= (1 - Math.min(0.95, c.shieldPct));
    if (c.dodgeNext) return { stunned: false, charging: !!e.charging, min: 0, max: 0, dodged: true };

    return {
      stunned: false,
      charging: !!e.charging,
      min: Math.max(2, Math.floor(afterDef * 0.88)),
      max: Math.max(4, Math.ceil(afterDef * 1.12))
    };
  },

  // Суммарная атака команды (Ты + живые союзники)
  getSquadFirepower: function(s, c) {
    var rBasic = this.estimateDamageRange(s, c, { dmgMult: 1.0, stat: "str" });
    var myEst = Math.round((rBasic.min + rBasic.max) / 2);
    var allies = (c && c.mode === "gate" && SL.core.combat.getActiveAllies) ? SL.core.combat.getActiveAllies() : [];
    var alliesAtkSum = 0;
    allies.forEach(function(m) {
      var mult = m.roleKey === "healer" ? 0.55 : (m.roleKey === "mage" || m.roleKey === "assassin" ? 1.15 : 0.95);
      alliesAtkSum += Math.max(6, Math.round((m.atk || 12) * mult));
    });
    return { myEst: myEst, alliesEst: alliesAtkSum, totalEst: myEst + alliesAtkSum, alliesCount: allies.length };
  },

  // Окно «ⓘ Статы боя»
  openCombatStatsModal: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return;
    var w = SL.core.state.getWeapon(), a = SL.core.state.getArmor();
    var pass = SL.core.state.getPassiveTotals();
    var crit = this.getEffectiveCritChance(s, pass, 0);
    var dodge = Math.min(65, Math.round(5 + (s.stats.agi + pass.agi) * 0.85 + (a.dodge || 0) + (pass.dodge || 0)));
    var lsPct = Math.round((pass.lifesteal || 0) * 100);
    var fp = this.getSquadFirepower(s, c);

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ ⓘ БОЕВЫЕ ПОКАЗАТЕЛИ СЕЙЧАС ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card stack" style="gap:5px;">' +
          '<div class="row-between"><span class="txt-dim">Оружие / Броня:</span><b>' + w.name + ' (+' + w.atk + ') • Защ. ' + ((a.def || 0) + (pass.def || 0)) + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Бонус физ. / магии:</span><b class="txt-accent">+' + Math.round(pass.atkPct || 0) + '% / +' + Math.round(pass.magicPct || 0) + '%</b></div>' +
          '<div class="row-between"><span class="txt-dim">Шанс Крита / Уворота:</span><b class="txt-gold">' + crit + '% / ' + dodge + '%</b></div>' +
          '<div class="row-between"><span class="txt-dim">🩸 Вампиризм (отхил с удара):</span><b class="' + (lsPct > 0 ? "txt-success" : "txt-dim") + '">' + lsPct + '% от урона</b></div>' +
          '<div class="row-between"><span class="txt-dim">Позиция / Активный щит:</span><b>' + (c.playerLine === "rear" ? "🛡 Тыл (-28% урона по тебе)" : "⚔️ Авангард") + (c.shieldPct > 0 ? (" • Щит -" + Math.round(c.shieldPct * 100) + "%") : "") + '</b></div>' +
          (fp.alliesCount > 0 ? '<div class="row-between"><span class="txt-dim">👥 Суммарный залп команды:</span><b class="txt-gold">~' + fp.totalEst.toLocaleString("ru-RU") + ' / ход (Ты ' + fp.myEst + ' + Отряд ' + fp.alliesEst + ')</b></div>' : '') +
        '</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal()">Вернуться в бой</button>' +
      '</div>'
    );
  },

  // ==========================================
  // 2. ЭКРАН РАЗБОРА СМЕРТИ (KILL RECAP MODAL)
  // ==========================================
  openKillRecapModal: function(recap, onProceed) {
    var advice = [];
    if (recap.wasCharging) advice.push("Босс заряжал мощную ульту — в такой ход жми 🛡 Защиту, сбивай Стойку или используй оглушение Мага/Танка.");
    if (recap.hpBefore < Math.floor(recap.maxHp * 0.40)) advice.push("Ты встретил удар с низким HP (" + recap.hpBefore + "/" + recap.maxHp + ") — пей 🧪 Зелье или жми полевой хил Целителя заранее.");
    if (recap.wasRear === false && recap.inGate) advice.push("В тяжёлых Вратах переходи в 🛡 Тыл (-28% урона по тебе), если в отряде есть Танк.");
    if (!advice.length) advice.push("Прокачай броню, купи защитные артефакты или возьми сильного Танка и Целителя в отряд.");

    var logLines = (recap.recentLogs || []).map(function(l) {
      return '<div class="log-entry ' + (l.type || "") + '">' + l.text + '</div>';
    }).join("");

    SL.core.combat3._killRecapProceed = onProceed;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ☠️ РАЗБОР ПОРАЖЕНИЯ (KILL RECAP) ]</span></div>' +
        '<div class="c3-death-hero">' +
          '<div style="font-size:12px;font-weight:800;color:#fecdd3;">ФАТАЛЬНЫЙ УДАР НАНЁС: ' + recap.attackerName + '</div>' +
          '<div class="c3-death-dmg">-' + recap.finalDmg.toLocaleString("ru-RU") + ' HP</div>' +
          '<div style="font-size:12px;color:#e2e8f0;">' + recap.attackType + ' • У тебя оставалось <b>' + recap.hpBefore + ' / ' + recap.maxHp + ' HP</b></div>' +
        '</div>' +
        '<div class="card stack" style="gap:4px;font-size:12.5px;">' +
          '<div class="row-between"><span class="txt-dim">Базовая атака врага:</span><b class="txt-danger">' + recap.rawAtk + (recap.wasCharging ? " × ульта" : "") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Твоя защита (броня + пассивы):</span><b class="txt-accent">' + recap.playerDef + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Позиция / Щит в момент удара:</span><b>' + (recap.wasRear ? "🛡 Тыл" : "⚔️ Авангард") + (recap.shieldPct > 0 ? (" • Щит -" + Math.round(recap.shieldPct * 100) + "%") : " • без щита") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Смертельный урон прошёл:</span><b class="txt-danger">-' + recap.finalDmg.toLocaleString("ru-RU") + ' HP (HP → 0)</b></div>' +
        '</div>' +
        '<div class="card card-violet" style="font-size:12px;"><b>💡 Совет Системы:</b> ' + advice[0] + '</div>' +
        (logLines ? '<div class="log-box" style="max-height:110px;">' + logLines + '</div>' : '') +
        '<button class="btn btn-danger" onclick="SL.core.combat3.confirmKillRecap()">Продолжить →</button>' +
      '</div>'
    );
  },

  confirmKillRecap: function() {
    SL.ui.closeModal();
    var fn = this._killRecapProceed;
    this._killRecapProceed = null;
    if (typeof fn === "function") fn();
  },

  // ==========================================
  // 3. ЗАХВАТ ХОДА И ПОШАГОВОЕ МЕДЛЕННОЕ ПРОИГРЫВАНИЕ
  // ==========================================
  beginCapture: function(s, c, actionLabel) {
    if (!s || !c || !c.enemy) return null;
    var pass = SL.core.state.getPassiveTotals();
    this._capturing = true;
    this._pendingVictory = null;
    this._pendingDefeat = null;
    this._cap = {
      actionLabel: actionLabel || "Ход",
      eName: c.enemy.name,
      eMaxHp: Math.max(1, c.enemy.maxHp),
      eHpStart: Math.max(0, c.enemy.hp),
      eHpAfterPlayer: null,
      eHpAfterAllies: null,
      eCountStart: c.enemy.count || 1,
      eMaxCount: c.enemy.maxCount || 1,
      pMaxHp: Math.max(1, s.maxHp),
      pHpStart: s.hp,
      pHpAfterPlayer: null,
      pHpAfterAllies: null,
      pHpBeforeEnemy: null,
      pHpAfterEnemy: null,
      playerLifesteal: 0,
      playerHeal: 0,
      playerDmg: 0,
      alliesDmg: 0,
      alliesHeal: 0,
      enemyDmg: 0,
      enemyActed: false,
      enemyWasCharging: !!c.enemy.charging,
      enemyWasStunned: !!c.enemy.stunned,
      shieldBeforeEnemy: 0,
      guardBeforeEnemy: false,
      dodgeBeforeEnemy: false,
      enemyAtkSnap: c.enemy.atk || 15,
      passLifesteal: pass.lifesteal || 0,
      logStartLen: (c.log && c.log.length) ? c.log.length : 0,
      isCritPlayer: false,
      enemyCritHit: false,
      enemyDodged: false
    };
    return this._cap;
  },

  snapshotAfterPlayer: function(s, c) {
    var cap = this._cap;
    if (!cap || cap.eHpAfterPlayer !== null || !s || !c || !c.enemy) return;
    cap.eHpAfterPlayer = Math.max(0, c.enemy.hp);
    cap.pHpAfterPlayer = Math.max(0, s.hp);
    cap.playerDmg = Math.max(0, cap.eHpStart - cap.eHpAfterPlayer);
    var hpGain = Math.max(0, cap.pHpAfterPlayer - cap.pHpStart);
    if (cap.playerDmg > 0 && hpGain > 0) {
      cap.playerLifesteal = hpGain;
      // Дописываем явную строчку в лог боя, если вампиризм сработал, чтобы игрок видел точный отхил!
      var recentTxt = (c.log || []).slice(0, 3).map(function(x) { return x.text; }).join(" ");
      if (recentTxt.indexOf("Вампиризм") === -1 && recentTxt.indexOf("+" + hpGain + " HP") === -1) {
        SL.core.combat.addCLog("good", "🩸 Вампиризм восстановил +" + hpGain + " HP!");
      }
    } else if (hpGain > 0) {
      cap.playerHeal = hpGain;
    }
    // Проверяем, был ли крит игрока по свежим записям лога
    var newLogs = (c.log || []).slice(0, Math.max(1, (c.log || []).length - cap.logStartLen));
    cap.isCritPlayer = newLogs.some(function(x) { return /КРИТ|крита/i.test(x.text || ""); });
  },

  finishAndPlay: function(s, c, origRenderFn) {
    this._capturing = false;
    var cap = this._cap;
    this._cap = null;

    // Если игрок сбежал / бой мгновенно закрыт без pending victory/defeat — просто рендерим!
    if (!cap || (!this._pendingVictory && !this._pendingDefeat && (!s || !s.combat || SL.core.state.screen !== "combat"))) {
      this._playing = false;
      document.body.classList.remove("c3-playing");
      origRenderFn.call(SL.ui);
      return;
    }

    // Финализируем пропущенные снимки (если был соло-бой без alliesTurn/enemyTurn)
    if (cap.eHpAfterPlayer === null && c && c.enemy) {
      cap.eHpAfterPlayer = Math.max(0, c.enemy.hp);
      cap.pHpAfterPlayer = Math.max(0, s.hp);
      cap.playerDmg = Math.max(0, cap.eHpStart - cap.eHpAfterPlayer);
      var dg = Math.max(0, cap.pHpAfterPlayer - cap.pHpStart);
      if (cap.playerDmg > 0 && dg > 0) cap.playerLifesteal = dg;
      else if (dg > 0) cap.playerHeal = dg;
    }
    if (cap.eHpAfterAllies === null) {
      cap.eHpAfterAllies = cap.eHpAfterPlayer;
      cap.pHpAfterAllies = cap.pHpAfterPlayer;
    }

    // Собираем очередь фаз (beats) с читаемыми паузами!
    var self = this;
    var beats = [];

    // ФАЗА 1: ТВОЙ УДАР / ДЕЙСТВИЕ
    if (cap.playerDmg > 0) {
      beats.push({
        delay: 40,
        run: function() {
          self.setTicker(cap.isCritPlayer ? ("💥 ТВОЙ КРИТ: -" + cap.playerDmg + " HP!") : ("⚔️ Твой удар: -" + cap.playerDmg + " HP"));
          self.spawnPopup(
            (cap.isCritPlayer ? "💥 КРИТ -" : "⚔️ -") + cap.playerDmg.toLocaleString("ru-RU"),
            cap.eName.slice(0, 26),
            cap.isCritPlayer ? "pop-crit" : "pop-player",
            "zone-enemy"
          );
          self.animateDomBars(cap.eHpAfterPlayer, cap.eMaxHp, cap.pHpStart, cap.pMaxHp);
        }
      });
    } else if (cap.playerHeal > 0) {
      beats.push({
        delay: 40,
        run: function() {
          self.setTicker("✚ Исцеление: +" + cap.playerHeal + " HP!");
          self.spawnPopup("✚ +" + cap.playerHeal + " HP", "Восстановление", "pop-heal", "zone-hero");
          self.animateDomBars(cap.eHpAfterPlayer, cap.eMaxHp, cap.pHpAfterPlayer, cap.pMaxHp);
        }
      });
    } else if (cap.guardBeforeEnemy || cap.shieldBeforeEnemy > 0 || cap.dodgeBeforeEnemy) {
      beats.push({
        delay: 40,
        run: function() {
          var lbl = cap.dodgeBeforeEnemy ? "💨 УКЛОНЕНИЕ ГОТОВО" : ("🛡 ЩИТ -" + Math.round(Math.max(cap.guardBeforeEnemy ? 0.6 : 0, cap.shieldBeforeEnemy) * 100) + "%");
          self.setTicker(lbl);
          self.spawnPopup(lbl, "Защитная стойка", "pop-dodge", "zone-hero");
        }
      });
    }

    // ФАЗА 1Б: ВАМПИРИЗМ (ПОКАЗЫВАЕМ ОТДЕЛЬНО ЗЕЛЁНЫМ +HP 🩸!)
    if (cap.playerLifesteal > 0) {
      beats.push({
        delay: self.stepMs(360),
        run: function() {
          self.setTicker("🩸 Вампиризм восстановил +" + cap.playerLifesteal + " HP!");
          self.spawnPopup("+" + cap.playerLifesteal + " HP 🩸", "Вампиризм", "pop-heal", "zone-hero");
          self.animateDomBars(cap.eHpAfterPlayer, cap.eMaxHp, cap.pHpAfterPlayer, cap.pMaxHp);
        }
      });
    } else if (cap.playerDmg > 0 && cap.passLifesteal > 0 && cap.pHpStart >= cap.pMaxHp) {
      var potLs = Math.max(1, Math.floor(cap.playerDmg * cap.passLifesteal));
      beats.push({
        delay: self.stepMs(320),
        run: function() {
          self.spawnPopup("+" + potLs + " HP 🩸", "Вампиризм (HP полн.)", "pop-heal", "zone-hero");
        }
      });
    }

    // ФАЗА 2: ЗАЛП КОМАНДЫ + ОБЩАЯ СУММА УРОНА ОТРЯДА!
    if (cap.alliesDmg > 0) {
      var totalTeamDmg = cap.playerDmg + cap.alliesDmg;
      // Добавляем итоговую строку в лог боя для полной прозрачности
      if (c && c.log) {
        SL.core.combat.addCLog("sys", "💥 ОБЩИЙ УРОН ОТРЯДА: -" + totalTeamDmg.toLocaleString("ru-RU") + " HP (Ты: " + cap.playerDmg + " + Отряд: " + cap.alliesDmg + ")");
      }
      beats.push({
        delay: self.stepMs(520),
        run: function() {
          self.setTicker("👥 Отряд: -" + cap.alliesDmg + " • 💥 ОБЩИЙ УРОН: " + totalTeamDmg.toLocaleString("ru-RU") + "!");
          self.spawnPopup("👥 ОТРЯД -" + cap.alliesDmg.toLocaleString("ru-RU"), "Совместный залп", "pop-squad", "zone-enemy");
          self.spawnPopup(
            "💥 ОБЩИЙ УРОН: " + totalTeamDmg.toLocaleString("ru-RU"),
            "Ты: " + cap.playerDmg.toLocaleString("ru-RU") + " + Команда: " + cap.alliesDmg.toLocaleString("ru-RU"),
            "pop-total",
            "zone-mid"
          );
          self.animateDomBars(cap.eHpAfterAllies, cap.eMaxHp, cap.pHpAfterAllies, cap.pMaxHp);
        }
      });
    } else if (cap.alliesHeal > 0) {
      beats.push({
        delay: self.stepMs(420),
        run: function() {
          self.setTicker("✚ Целитель отряда восстановил +" + cap.alliesHeal + " HP!");
          self.spawnPopup("✚ +" + cap.alliesHeal + " HP", "Лечение отряда", "pop-heal", "zone-hero");
          self.animateDomBars(cap.eHpAfterAllies, cap.eMaxHp, cap.pHpAfterAllies, cap.pMaxHp);
        }
      });
    }

    // ФАЗА 3: ОТВЕТНЫЙ УДАР ВРАГА (МЕДЛЕННО И ПОНЯТНО!)
    if (cap.enemyActed) {
      beats.push({
        delay: self.stepMs(620),
        run: function() {
          if (cap.enemyDmg > 0) {
            var tag = cap.enemyWasCharging ? "🔥 УЛЬТА ВРАГА!" : (cap.guardBeforeEnemy || cap.shieldBeforeEnemy > 0 ? "🛡 ЧЕРЕЗ БЛОК" : "👹 Удар врага");
            self.setTicker(tag + ": по тебе -" + cap.enemyDmg.toLocaleString("ru-RU") + " HP!");
            self.spawnPopup("-" + cap.enemyDmg.toLocaleString("ru-RU") + " HP", tag, "pop-enemy", "zone-hero");
            self.flashRedScreen();
            if (SL.ui.triggerShake) SL.ui.triggerShake();
            self.animateDomBars(cap.eHpAfterAllies, cap.eMaxHp, cap.pHpAfterEnemy, cap.pMaxHp);
          } else if (cap.enemyWasStunned) {
            self.setTicker("❄️ Враг оглушён и пропустил ход (0 урона)!");
            self.spawnPopup("❄️ ОГЛУШЁН", "Враг пропустил ход", "pop-dodge", "zone-enemy");
          } else {
            self.setTicker("💨 Удар врага не прошёл (Уклонение / Щит / Перехват)!");
            self.spawnPopup("💨 0 УРОНА!", "Уклонение / Блок", "pop-dodge", "zone-hero");
          }
        }
      });
    }

    // Если фаз вообще нет — сразу рендерим
    if (!beats.length) {
      this._playing = false;
      document.body.classList.remove("c3-playing");
      this.finalizePendingEnd(origRenderFn);
      return;
    }

    // Запускаем пошаговую цепочку таймеров!
    this.clearTimers();
    this._playing = true;
    document.body.classList.add("c3-playing");

    var accMs = 0;
    beats.forEach(function(b) {
      accMs += b.delay;
      self._timers.push(setTimeout(b.run, accMs));
    });

    // Финальный шаг: разблокировка и рендер (или показ Kill Recap / Победы!)
    var endDelay = accMs + self.stepMs(560);
    this._timers.push(setTimeout(function() {
      self._playing = false;
      document.body.classList.remove("c3-playing");
      self.finalizePendingEnd(origRenderFn);
    }, endDelay));
  },

  finalizePendingEnd: function(origRenderFn) {
    if (this._pendingDefeat) {
      var defObj = this._pendingDefeat;
      this._pendingDefeat = null;
      this._pendingVictory = null;
      origRenderFn.call(SL.ui);
      this.openKillRecapModal(defObj.recap, function() {
        defObj.exec();
      });
      return;
    }
    if (this._pendingVictory) {
      var vicFn = this._pendingVictory;
      this._pendingVictory = null;
      vicFn();
      return;
    }
    origRenderFn.call(SL.ui);
  }
};

// ==========================================
// 4. ПОДКЛЮЧЕНИЕ ХУКОВ БОЁВКИ 3.0 (v0.7.6)
// ==========================================
(function() {
  // 1. Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.7.6";
    return s;
  };

  // 2. Подавляем промежуточные instant-render и старые накладывающиеся spawnFloatText во время захвата хода!
  var origRenderC3 = SL.ui.render;
  SL.ui.render = function() {
    if (SL.core.combat3._capturing) return;
    return origRenderC3.call(this);
  };

  var origFloatC3 = SL.ui.spawnFloatText;
  SL.ui.spawnFloatText = function(text, color) {
    if (SL.core.combat3._capturing) return;
    return origFloatC3.call(this, text, color);
  };

  // 3. Хук alliesTurn (захват урона игрока и урона команды)
  var origAlliesC3 = SL.core.combat.alliesTurn;
  SL.core.combat.alliesTurn = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (SL.core.combat3._capturing && s && c && c.enemy) {
      SL.core.combat3.snapshotAfterPlayer(s, c);
      var eBeforeA = Math.max(0, c.enemy.hp);
      var pBeforeA = Math.max(0, s.hp);
      var res = origAlliesC3.call(this);
      if (SL.core.combat3._cap && c.enemy) {
        SL.core.combat3._cap.eHpAfterAllies = Math.max(0, c.enemy.hp);
        SL.core.combat3._cap.pHpAfterAllies = Math.max(0, s.hp);
        SL.core.combat3._cap.alliesDmg = Math.max(0, eBeforeA - SL.core.combat3._cap.eHpAfterAllies);
        SL.core.combat3._cap.alliesHeal = Math.max(0, SL.core.combat3._cap.pHpAfterAllies - pBeforeA);
      }
      return res;
    }
    return origAlliesC3.call(this);
  };

  // 4. Хук enemyTurn (захват точного урона врага и данных для Kill Recap)
  var origEnemyTurnC3 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (SL.core.combat3._capturing && s && c && e) {
      SL.core.combat3.snapshotAfterPlayer(s, c);
      var cap = SL.core.combat3._cap;
      if (cap) {
        cap.enemyActed = true;
        cap.pHpBeforeEnemy = Math.max(0, s.hp);
        cap.enemyWasCharging = !!e.charging;
        cap.enemyWasStunned = !!e.stunned;
        cap.shieldBeforeEnemy = c.shieldPct || 0;
        cap.guardBeforeEnemy = !!c.guarding;
        cap.dodgeBeforeEnemy = !!c.dodgeNext;
        cap.enemyAtkSnap = e.atk || 15;
      }
      var res = origEnemyTurnC3.call(this, extraCounter);
      if (cap) {
        cap.pHpAfterEnemy = Math.max(0, s.hp);
        cap.enemyDmg = Math.max(0, cap.pHpBeforeEnemy - cap.pHpAfterEnemy);
      }
      return res;
    }
    return origEnemyTurnC3.call(this, extraCounter);
  };

  // 5. Отложенный onVictory (сначала проигрываем победный удар и сумму отряда!)
  var origVictoryC3 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (SL.core.combat3._capturing && SL.core.combat3._cap) {
      if (SL.core.combat3._cap.eHpAfterPlayer === null) {
        SL.core.combat3.snapshotAfterPlayer(s, c);
      }
      SL.core.combat3._pendingVictory = function() {
        origVictoryC3.call(SL.core.combat);
      };
      return;
    }
    return origVictoryC3.call(this);
  };

  // 6. Отложенный triggerDefeat → сначала показываем удар врага и экран Разбора Смерти (Kill Recap)!
  var origDefeatC3 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (SL.core.combat3._capturing && SL.core.combat3._cap && c && e) {
      var cap = SL.core.combat3._cap;
      var hpBefore = (typeof cap.pHpBeforeEnemy === "number") ? cap.pHpBeforeEnemy : Math.max(1, cap.pHpStart);
      var armor = SL.core.state.getArmor();
      var pass = SL.core.state.getPassiveTotals();
      var atkType = cap.enemyWasCharging ? "🔥 Заряженная Ульта врага" : "⚔️ Боевая атака врага";
      var recentLogs = (c.log || []).slice(0, 4).map(function(x) { return { type: x.type, text: x.text }; });
      if (recentLogs.some(function(x) { return /крит/i.test(x.text || ""); })) atkType = "💥 Критический удар врага";
      if (recentLogs.some(function(x) { return /Проклятие|Кровотечение/i.test(x.text || ""); }) && cap.enemyDmg === 0) {
        atkType = "☠️ Периодический урон (Кровотечение / Проклятие)";
      }

      // Если реальный урон прошёл через applyEnemyHitToPlayer — оценим точную цифру (не меньше hpBefore!)
      var estFatal = Math.max(hpBefore, cap.enemyDmg || Math.round((cap.enemyAtkSnap || 20) * (cap.enemyWasCharging ? (e.specialMult || 1.9) : 1.0) - ((armor.def || 0) + (pass.def || 0)) * 0.5));
      cap.pHpAfterEnemy = 0;
      cap.enemyDmg = estFatal;

      SL.core.combat3._pendingDefeat = {
        recap: {
          attackerName: e.name + " [" + (e.rank || "E") + "]",
          attackType: atkType,
          rawAtk: cap.enemyAtkSnap || e.atk || 15,
          playerDef: (armor.def || 0) + (pass.def || 0),
          wasCharging: !!cap.enemyWasCharging,
          wasRear: c.playerLine === "rear",
          inGate: c.mode === "gate",
          shieldPct: Math.max(cap.guardBeforeEnemy ? 0.60 : 0, cap.shieldBeforeEnemy || 0),
          hpBefore: hpBefore,
          maxHp: s.maxHp,
          finalDmg: estFatal,
          recentLogs: recentLogs
        },
        exec: function() {
          origDefeatC3.call(SL.core.state, cause, repPenalty);
        }
      };
      return;
    }
    return origDefeatC3.call(this, cause, repPenalty);
  };

  // 7. Оборачиваем основные боевые точки входа (playerAction, PvP doPvpMove, castInCombat, useSelectedPotion)!
  function wrapCombatAction(obj, methodName) {
    if (!obj || typeof obj[methodName] !== "function") return;
    var orig = obj[methodName];
    obj[methodName] = function() {
      if (SL.core.combat3._playing) return;
      var s = SL.core.state.run, c = s ? s.combat : null;
      if (!s || !c || !c.enemy || SL.core.combat3._capturing) {
        return orig.apply(this, arguments);
      }
      // Переключение линии / приказа / побег / сыворотка не требуют пошаговой паузы
      var act0 = arguments[0];
      if (methodName === "playerAction" && (act0 === "berserk_serum" || act0 === "flee")) {
        return orig.apply(this, arguments);
      }
      SL.core.combat3.beginCapture(s, c, act0 || methodName);
      var ret;
      try {
        ret = orig.apply(this, arguments);
      } finally {
        SL.core.combat3.finishAndPlay(s, c, origRenderC3);
      }
      return ret;
    };
  }

  wrapCombatAction(SL.core.combat, "playerAction");
  if (SL.core.pvp) wrapCombatAction(SL.core.pvp, "doPvpMove");
  if (SL.core.compSkills) wrapCombatAction(SL.core.compSkills, "castInCombat");
  if (SL.core.combatUX) wrapCombatAction(SL.core.combatUX, "useSelectedPotion");

  // 8. ОБОГАЩЕНИЕ ЭКРАНА БОЯ (viewCombat):
  // - Прогнозы урона и вампиризма на ⚔️ Быстрый удар, 💥 Силовой удар, 🛡 Защита
  // - Прогнозы урона и эффектов на КАЖДОЙ кнопке активного навыка!
  // - Индикатор намерения врага (ожидаемый входящий урон) + видимая полоска Щита
  // - Панель живого тикера + переключатель темпа ×1/×2 + кнопка «ⓘ Статы»
  // - Суммарная огневая мощь команды в заголовке Отряда!
  var origViewCombatC3 = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombatC3.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return html;

    // 1. Точные прогнозы на 3 базовых плитках ударов/защиты
    var estAtk = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 1.0, stat: "str" });
    var estHvy = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 1.5, stat: "str", bonusCrit: 10 });
    var estCtr = SL.core.combat3.estimateDamageRange(s, c, { dmgMult: 0.75, stat: "str" });

    var atkSub = "~" + estAtk.min + "–" + estAtk.max + " • Крит " + estAtk.critChance + "%" + (estAtk.lsEst > 0 ? (" • +" + estAtk.lsEst + "🩸") : "");
    var hvySub = "~" + estHvy.min + "–" + estHvy.max + " • -Стойка" + (estHvy.lsEst > 0 ? (" • +" + estHvy.lsEst + "🩸") : "");
    var grdSub = "Щит -60% • Контр ~" + estCtr.min + " • +7 MP";

    html = html.replace(
      '<span class="combat-tile-sub">100% точность • +Импульс</span>',
      '<span class="combat-tile-sub">' + atkSub + '</span>'
    );
    html = html.replace(
      '<span class="combat-tile-sub">×1.5 урона • Пробой Стойки</span>',
      '<span class="combat-tile-sub">' + hvySub + '</span>'
    );
    html = html.replace(
      '<span class="combat-tile-sub">-60% урона • +7 MP</span>',
      '<span class="combat-tile-sub">' + grdSub + '</span>'
    );

    // 2. Прогноз урона и эффектов на КАЖДОЙ кнопке активного навыка!
    html = html.replace(
      /<button class="btn btn-violet"[^>]*onclick="SL\.core\.combat\.playerAction\('skill','([^']+)'\)">([\s\S]*?)<\/button>/g,
      function(match, skId) {
        var sk = SL.core.state.findSkill(skId);
        if (!sk) return match;
        var cd = (c.cooldowns && c.cooldowns[sk.id]) ? c.cooldowns[sk.id] : 0;
        var dis = (cd > 0 || s.mp < sk.mpCost) ? "disabled" : "";
        var costTag = cd > 0 ? ("⏳ КД " + cd) : (sk.mpCost + " MP");
        var preview = SL.core.combat3.describeSkillPreview(s, c, sk);
        return '<button class="btn btn-violet c3-skill-btn" ' + dis + ' onclick="SL.core.combat.playerAction(\'skill\',\'' + sk.id + '\')">' +
          '<div class="c3-sk-head"><span>⚡ ' + sk.name + '</span><span class="pill ' + (cd > 0 ? "pill-danger" : "pill-violet") + '">' + costTag + '</span></div>' +
          '<div class="c3-sk-meta">' + preview + '</div>' +
        '</button>';
      }
    );

    // 3. Индикатор намерения врага + полоска активного щита + панель темпа/статов!
    var inc = SL.core.combat3.estimateEnemyIncoming(s, c);
    var intentCls = inc.stunned ? "int-stun" : (inc.charging ? "int-ult pulse-alert" : "");
    var intentTxt = inc.stunned
      ? "❄️ Враг ОГЛУШЁН — пропустит ход (0 урона)"
      : (inc.dodged
        ? "💨 Активно полное УКЛОНЕНИЕ (0 урона от след. атаки)"
        : (inc.charging
          ? ("🔥 УЛЬТА ВРАГА: ~" + inc.min + "–" + inc.max + " по тебе! (Жми 🛡 Защиту!)")
          : ("👹 Ожидаемый ответ врага: ~" + inc.min + "–" + inc.max + " HP")));

    var shieldPctTotal = Math.max(c.guarding ? 60 : 0, Math.round((c.shieldPct || 0) * 100));
    var shieldHtml = shieldPctTotal > 0
      ? '<div class="c3-shield-strip"><span>🛡 АКТИВНЫЙ ЩИТ / ЗАЩИТА</span><b>-' + shieldPctTotal + '% входящего урона</b></div>'
      : '';

    var spd = SL.core.combat3.getSpeed();
    var tickerTxt = SL.core.combat3._lastTurnSummary || ("Ход " + (c.turn || 1) + " • Выбери действие или навык");
    var toolbarHtml =
      '<div class="c3-toolbar">' +
        '<span class="c3-ticker-txt">' + tickerTxt + '</span>' +
        '<button class="c3-mini-chip" onclick="SL.core.combat3.toggleSpeed()">' + (spd === 1 ? "🎬 ×1" : "⏩ ×2") + '</button>' +
        '<button class="c3-mini-chip" onclick="SL.core.combat3.openCombatStatsModal()">ⓘ Статы</button>' +
      '</div>' +
      '<div class="c3-intent-strip ' + intentCls + '"><span>' + intentTxt + '</span></div>' +
      shieldHtml;

    var panelAnchor = '<div class="sys-panel pad stack">';
    var pIdx = html.indexOf(panelAnchor);
    if (pIdx !== -1) {
      html = html.slice(0, pIdx + panelAnchor.length) + toolbarHtml + html.slice(pIdx + panelAnchor.length);
    }

    // 4. Добавляем Суммарную АТК команды прямо в заголовок отряда!
    if (c.mode === "gate") {
      var fp = SL.core.combat3.getSquadFirepower(s, c);
      if (fp.alliesCount > 0) {
        html = html.replace(
          '👥 ОТРЯД (Нажми на бойца → Навык)',
          '👥 ОТРЯД • Залп ~' + fp.totalEst.toLocaleString("ru-RU") + ' (Ты ' + fp.myEst + ' + Отряд ' + fp.alliesEst + ')'
        );
      }
    }

    return html;
  };

  // Убеждаемся, что .c3-toolbar / .c3-intent-strip / .c3-shield-strip остаются прямо под окном врага в reorderCombatDOM!
  if (SL.core.uiHubs && SL.core.uiHubs.reorderCombatDOM) {
    var origReorder = SL.core.uiHubs.reorderCombatDOM;
    SL.core.uiHubs.reorderCombatDOM = function() {
      origReorder.call(this);
      var panel = document.querySelector("#screen-root .main-content .sys-panel");
      if (!panel) return;
      var hdrAct = Array.prototype.slice.call(panel.children).find(function(el) {
        return el.classList.contains("combat-section-hdr") && el.textContent.indexOf("БОЕВЫЕ КНОПКИ") !== -1;
      });
      if (!hdrAct) return;
      [".c3-intent-strip", ".c3-shield-strip", ".c3-toolbar"].forEach(function(sel) {
        var el = panel.querySelector(sel);
        if (el) panel.insertBefore(el, hdrAct);
      });
    };
  }

  // Подзаголовок Главного Меню v0.7.6
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.5 • Контракты Гильдий (≥25 дн.), Обязательные Рейды 8/8 и Анимированные Уведомления",
      "v0.7.6 • Боёвка 3.0 (Этап 1): Темп хода, Вампиризм +HP, Прогнозы и Разбор смерти"
    );
  };
})();
