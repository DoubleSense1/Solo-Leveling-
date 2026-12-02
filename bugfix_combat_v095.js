window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v0.9.5 (ЧАСТЬ 1/2):
// 1. ИСПРАВЛЕНИЕ 10 БАГОВ ЛОГИКИ (v0.9.0–v0.9.4):
//    - Восстановлены звуки Лут-боксов и Мифического дропа
//    - Починен найм 41..45 боевиков на 10-м уровне банды
//    - Сохранена фанфара победы/поражения и защита от двойного конца боя в v0.9.3/v0.9.4
//    - Исключён ложный вызов «Добить/Ограбить» в матчах Турнира 32 Гильдий
//    - Всплывающее окно «⚡ ДВОЙНОЙ УДАР!» от Ловкости + защита при s.hp <= 0
// 2. КОМПАКТНЫЙ БОЙ 3.5 БЕЗ СКРОЛЛА:
//    Враг + Твои HP/MP + 4 главные кнопки хода + Навыки видны СРАЗУ на одном экране!
//    Отряд, Тактика/Стойки/Гранаты и Лог боя аккуратно свёрнуты в 3 компактные вкладки под кнопками!
// 3. ПРЕДАТЕЛЬСТВО И ОГРАБЛЕНИЕ ОТ РАНДОМОВ С НИЗКОЙ КАРМОЙ ВО ВРАТАХ:
//    У каждого случайного спутника во Вратах есть Карма; тёмные рандомы (< -15)
//    могут напасть и попытаться ограбить игрока прямо внутри Врат!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.5";
}

// ==========================================
// 1. КОМПАКТНАЯ РАСКЛАДКА БОЯ 3.5 (БЕЗ СКРОЛЛА)
// ==========================================
SL.core.combatLayout35 = {
  _drawer: "none", // "none" | "squad" | "tactics" | "log"

  setDrawer: function(tab) {
    this._drawer = (this._drawer === tab) ? "none" : tab;
    this.applyCombatLayout();
  },

  applyCombatLayout: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var root = document.getElementById("screen-root");
    if (!root) return;
    if (SL.core.state.screen !== "combat" || !s || !c || !c.enemy) {
      root.classList.remove("c35-combat-screen");
      return;
    }
    root.classList.add("c35-combat-screen");

    var panel = root.querySelector(".main-content .sys-panel");
    if (!panel) return;

    // 1. Вставляем компактную строку HP / MP героя прямо ПОД карточкой врага (чтобы не скроллить!)
    var enemyCard = panel.querySelector(".combat-enemy-card");
    var heroStrip = panel.querySelector(".c35-hero-compact-bar");
    if (enemyCard && !heroStrip) {
      var hpP = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
      var mpP = Math.max(0, Math.min(100, Math.round((s.mp / Math.max(1, s.maxMp)) * 100)));
      heroStrip = document.createElement("div");
      heroStrip.className = "c35-hero-compact-bar";
      heroStrip.innerHTML =
        '<div>' +
          '<div class="csh-mini-lbl"><span style="color:#6ee7b7;">❤️ ТВОЁ HP</span><span>' + s.hp + '/' + s.maxHp + (c.shieldPct > 0 ? (' 🛡' + Math.round(c.shieldPct * 100) + '%') : '') + '</span></div>' +
          '<div class="bar-wrap" style="height:7px;"><div class="bar-fill bar-hp" style="width:' + hpP + '%"></div></div>' +
        '</div>' +
        '<div>' +
          '<div class="csh-mini-lbl"><span style="color:#7dd3fc;">💧 МАНА MP</span><span>' + s.mp + '/' + s.maxMp + ' • ⚡' + (c.momentum || 0) + '%</span></div>' +
          '<div class="bar-wrap" style="height:7px;"><div class="bar-fill bar-mp" style="width:' + mpP + '%"></div></div>' +
        '</div>';
      if (enemyCard.nextSibling) panel.insertBefore(heroStrip, enemyCard.nextSibling);
      else panel.appendChild(heroStrip);
    }

    // 2. Выстраиваем приоритетный порядок СВЕРХУ ВНИЗ:
    //    (1) Тулбар + Карточка Врага + Твои HP/MP + Намерение врага + Цели Свиты
    //    (2) БОЕВЫЕ КНОПКИ + Навыки + Ульта Компаньона + PvP-панель (ВСЁ НА 1-М ЭКРАНЕ!)
    //    (3) 3 компактные вкладки-переключатели: [👥 Отряд] [🎯 Тактика] [📜 Лог]
    var children = Array.prototype.slice.call(panel.children);
    var squadEls = [];
    var tacticsEls = [];
    var logEls = [];
    var primaryEls = [];

    children.forEach(function(el) {
      if (el.classList.contains("c35-drawer-tabs")) return;
      var txt = el.textContent || "";
      if (el.classList.contains("combat-log-compact") || (el.classList.contains("combat-section-hdr") && /ЖУРНАЛ|ЛОГ/i.test(txt))) {
        logEls.push(el);
      } else if (el.classList.contains("ally-grid") || el.classList.contains("c3-morale-box") || (el.classList.contains("combat-section-hdr") && /ОТРЯД|СОЮЗНИК/i.test(txt))) {
        squadEls.push(el);
      } else if (el.classList.contains("c3-stance-row") || el.classList.contains("c3-tactics-extra") || el.classList.contains("tactic-row") || (el.classList.contains("combat-section-hdr") && /ТАКТИК|СТОЙК|СТРОЙ/i.test(txt))) {
        tacticsEls.push(el);
      } else {
        primaryEls.push(el);
      }
    });

    // Создаём/обновляем панель 3 вкладок-переключателей под главными кнопками боя
    var drawerTabs = panel.querySelector(".c35-drawer-tabs");
    if (!drawerTabs) {
      drawerTabs = document.createElement("div");
      drawerTabs.className = "c35-drawer-tabs";
      panel.appendChild(drawerTabs);
    }

    var allyCnt = (s.currentGate && Array.isArray(s.currentGate.raidSquad)) ? s.currentGate.raidSquad.filter(function(m) { return m.alive !== false && !m.fled; }).length : 0;
    var cur = this._drawer;
    drawerTabs.innerHTML =
      '<button class="chip ' + (cur === "squad" ? "active" : "") + '" onclick="SL.core.combatLayout35.setDrawer(\'squad\')">👥 Отряд (' + allyCnt + ')</button>' +
      '<button class="chip ' + (cur === "tactics" ? "active" : "") + '" onclick="SL.core.combatLayout35.setDrawer(\'tactics\')">🎯 Стойки/Такт.</button>' +
      '<button class="chip ' + (cur === "log" ? "active" : "") + '" onclick="SL.core.combatLayout35.setDrawer(\'log\')">📜 Лог (' + (c.log ? c.log.length : 0) + ')</button>';

    // Показываем только выбранную подсекцию (экономим ~420px вертикали — 0 скролла!)
    squadEls.forEach(function(el) { el.classList.toggle("c35-drawer-hidden", cur !== "squad"); panel.appendChild(el); });
    tacticsEls.forEach(function(el) { el.classList.toggle("c35-drawer-hidden", cur !== "tactics"); panel.appendChild(el); });
    logEls.forEach(function(el) { el.classList.toggle("c35-drawer-hidden", cur !== "log"); panel.appendChild(el); });
  }
};

// ==========================================
// 2. ПРЕДАТЕЛЬСТВО И ОГРАБЛЕНИЕ ОТ РАНДОМОВ С НИЗКОЙ КАРМОЙ ВО ВРАТАХ
// ==========================================
SL.core.gateBetrayal = {
  // Присваиваем Карму всем случайным напарникам (isRandom) при входе во Врата!
  assignRandomsKarma: function(s) {
    if (!s || !s.currentGate || !Array.isArray(s.currentGate.raidSquad)) return;
    var g = s.currentGate;
    if (g.isMonarch || g.isBizDefense || g.isGangWar || g.isGuildSiege || g.isAssocBattle || g.isGangGateAmbush || g.isGangMapEvent || g.isPrisonFight) return;

    g.raidSquad.forEach(function(m) {
      if (!m || !m.isRandom) return;
      if (typeof m.npcKarma === "number") return;
      // 42% рандомов у Врат — подозрительные типы с отрицательной кармой (-75..-15), остальные нейтралы/светлые
      var r = Math.random();
      if (r < 0.42) m.npcKarma = -(18 + Math.floor(Math.random() * 62));
      else if (r < 0.72) m.npcKarma = -10 + Math.floor(Math.random() * 25);
      else m.npcKarma = 20 + Math.floor(Math.random() * 55);
    });
  },

  getDarkRandoms: function(s) {
    if (!s || !s.currentGate || !Array.isArray(s.currentGate.raidSquad)) return [];
    return s.currentGate.raidSquad.filter(function(m) {
      return m && m.isRandom && m.alive !== false && !m.fled && typeof m.npcKarma === "number" && m.npcKarma <= -15;
    });
  },

  // Проверка шанса ограбления внутри Врат при шаге по залам!
  maybeTriggerBetrayal: function(s) {
    if (!s || !s.currentGate) return false;
    var g = s.currentGate;
    if (g._betrayalTriggered || g.isMonarch || g.isBizDefense || g.isGangWar || g.isGuildSiege || g.isAssocBattle || g.isGangGateAmbush || g.isGangMapEvent || g.isPrisonFight) return false;
    this.assignRandomsKarma(s);
    var darks = this.getDarkRandoms(s);
    if (!darks.length) return false;

    // Шанс ограбления: 18% за каждого тёмного рандома (до 55%), Восприятие (PER) помогает вовремя их остудить!
    var per = (s.stats && s.stats.per) ? s.stats.per : 5;
    var chance = Math.min(55, darks.length * 18) - Math.min(15, Math.floor(per * 0.25));
    if (Math.random() * 100 >= Math.max(10, chance)) return false;

    g._betrayalTriggered = true;
    var names = darks.map(function(m) { return m.name + " (☠️ " + m.npcKarma + ")"; }).join(", ");
    var robWon = Math.min(s.won, Math.max(35000, Math.round(s.won * 0.25)));
    var robStones = Math.max(0, Math.floor((g.lootStones || 0) * 0.65) + Math.min(s.stones, 4));
    var myP = SL.core.state.getPowerRating();
    var darkP = darks.reduce(function(acc, m) { return acc + (m.power || (m.atk * 5) || 120); }, 0);
    var intimCh = Math.max(18, Math.min(88, Math.round(40 + ((myP - darkP) / Math.max(100, darkP)) * 35 + per * 0.6)));

    if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
    SL.core.state.addLog("bad", "🗡️ [ПРЕДАТЕЛЬСТВО ВО ВРАТАХ!] Тёмные рандомы (" + darks.length + " чел.) с низкой кармой повернули оружие против тебя!");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🗡️ ПРЕДАТЕЛЬСТВО РАНДОМОВ ВО ВРАТАХ! ]</span></div>' +
        '<div class="card card-danger">' +
          '<b>«Врата всё спишут, парень! Выворачивай карманы и камни!»</b><br>' +
          '<div class="txt-dim" style="margin-top:4px;font-size:12px;">Тёмные случайные напарники с низкой кармой окружили тебя в зале подземелья:<br><b style="color:#fecdd3;">' + names + '</b></div>' +
        '</div>' +
        '<button class="btn btn-danger" onclick="SL.core.gateBetrayal.resolveBetrayal(\'fight\',' + robWon + ',' + robStones + ',' + intimCh + ')">⚔️ ДАТЬ БОЙ ПРЕДАТЕЛЯМ (Забрать их лут, без Розыска внутри Врат!)</button>' +
        '<button class="btn btn-violet" onclick="SL.core.gateBetrayal.resolveBetrayal(\'intimidate\',' + robWon + ',' + robStones + ',' + intimCh + ')">👁️ ЗАПУГАТЬ АУРОЙ СИЛЫ (Шанс ' + intimCh + '% → отступят и отдадут откуп!)</button>' +
        '<button class="btn btn-ghost" onclick="SL.core.gateBetrayal.resolveBetrayal(\'pay\',' + robWon + ',' + robStones + ',' + intimCh + ')">💸 Отдать ₩' + robWon.toLocaleString("ru-RU") + ' и ' + robStones + ' 💎 (они сбегут из Врат)</button>' +
      '</div>'
    );
    return true;
  },

  resolveBetrayal: function(choice, robWon, robStones, intimCh) {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (!s || !g) { SL.ui.closeModal(); return; }
    var darks = this.getDarkRandoms(s);
    if (!darks.length) { SL.ui.closeModal(); return; }

    // Убираем предателей из отряда
    var darkIds = {};
    darks.forEach(function(m) { darkIds[m.id] = true; });

    if (choice === "pay") {
      s.won = Math.max(0, s.won - robWon);
      s.stones = Math.max(0, s.stones - Math.min(s.stones, robStones));
      g.lootStones = Math.max(0, Math.floor((g.lootStones || 0) * 0.35));
      g.raidSquad = g.raidSquad.filter(function(m) { return !darkIds[m.id]; });
      SL.core.state.addLog("bad", "💸 Тебя ограбили тёмные рандомы прямо во Вратах (-₩" + robWon.toLocaleString("ru-RU") + ", -" + robStones + " 💎) и сбежали к порталу!");
      SL.ui.toast("💸 Рандомы ограбили тебя и сбежали!", "danger");
      SL.ui.closeModal();
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    if (choice === "intimidate") {
      if (Math.random() * 100 < intimCh) {
        var tribute = Math.max(45000, Math.round(robWon * 0.45));
        s.won += tribute;
        g.raidSquad = g.raidSquad.filter(function(m) { return !darkIds[m.id]; });
        SL.core.state.addLog("good", "👁️ Твоя жажда убийства парализовала предателей! Они бросили ₩" + tribute.toLocaleString("ru-RU") + " и в ужасе бежали из Врат!");
        SL.ui.toast("👁️ Предатели струсили и бросили +₩" + tribute.toLocaleString("ru-RU") + "!", "gold");
        SL.ui.closeModal();
        SL.core.state.saveRun();
        SL.ui.render();
        return;
      } else {
        SL.ui.toast("😠 Предатели не испугались — начинается бой!", "danger");
        choice = "fight";
      }
    }

    // БОЙ С ПРЕДАТЕЛЯМИ ПРЯМО ВНУТРИ ВРАТ!
    g.raidSquad = g.raidSquad.filter(function(m) { return !darkIds[m.id]; });
    var totHp = darks.reduce(function(acc, m) { return acc + Math.max(120, m.hp || 180); }, 0);
    var maxAtk = darks.reduce(function(acc, m) { return Math.max(acc, m.atk || 25); }, 25);
    var lead = darks[0];
    var eHp = Math.max(240, Math.round(totHp * 1.15));
    var eAtk = Math.max(26, Math.round(maxAtk * (1 + (darks.length - 1) * 0.16)));

    s.combat = {
      mode: "gate", isBoss: false, isBetrayalFight: true,
      betrayalCount: darks.length,
      betrayalRank: g.rank || "D",
      enemy: {
        id: "betrayers_" + Date.now(),
        name: "🗡️ Предатели-рандомы («" + lead.name + "» и ко • ×" + darks.length + ")",
        baseName: lead.name, rank: lead.rank || g.rank || "D",
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: Math.round(eAtk * 0.35), crit: 18,
        gold: 35 * darks.length, won: 95000 * darks.length, exp: 80 * darks.length, stones: 3 * darks.length,
        isHorde: darks.length > 1, count: darks.length, maxCount: darks.length,
        poise: 145, maxPoise: 145, brokenTurns: 0,
        telegraph: "Предатели заходят со спины с ядовитыми кинжалами!", specialMult: 1.9,
        injuryChance: 15, bleedChance: 22, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 25, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🗡️ [САМООБОРОНА ВО ВРАТАХ] Предатели-рандомы напали ради грабежа — покажи им, на кого они нарвались!" }]
    };

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// 3. ПАТЧ 10 БАГОВ + ИНТЕГРАЦИЯ БОЯ 3.5 И ПРЕДАТЕЛЬСТВА (v0.9.5)
// ==========================================
(function() {
  // ФИКС 1: Восстанавливаем аудио Лут-боксов и Мифического дропа (после patch_v090_ui_karma.js!)
  if (SL.core.repSolo && SL.core.repSolo.openLootbox) {
    var origBox95 = SL.core.repSolo.openLootbox;
    SL.core.repSolo.openLootbox = function() {
      var s = SL.core.state.run;
      var hadBoxes = s ? (s.systemLootboxes || 0) : 0;
      var prevStands = (s && s.ownedStands) ? s.ownedStands.length : 0;
      var prevSkills = (s && s.ownedSkills) ? s.ownedSkills.length : 0;
      if (hadBoxes > 0 && SL.core.audio) SL.core.audio.playSfx("lootbox_open");
      var ret = origBox95.call(this);
      if (s && hadBoxes > 0 && ((s.ownedStands && s.ownedStands.length > prevStands) || (s.ownedSkills && s.ownedSkills.length > prevSkills))) {
        setTimeout(function() { if (SL.core.audio) SL.core.audio.playSfx("mythic_drop"); }, 340);
      }
      return ret;
    };
  }

  // ФИКС 2: Разблокируем кнопку найма боевиков до реального лимита 10-го уровня банды (45)!
  if (SL.core.gangs && SL.core.gangs.renderDarkSideScreen) {
    var origDark95 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      var html = origDark95.call(this);
      var s = SL.core.state.run;
      if (s && s.gangState && s.gangState.created && SL.core.gangsV2) {
        var cfg = SL.core.gangsV2.getLevelCfg(s.gangState.level);
        if (s.gangState.fighters < cfg.maxFighters && s.won >= 90000) {
          html = html.replace(/disabled\s+onclick="SL\.core\.gangs\.hireFighters\(2\)"/g, 'onclick="SL.core.gangs.hireFighters(2)"');
        }
      }
      return html;
    };
  }

  // ФИКС 3 & 4: Безопасная обёртка onVictory (звук победы + блок при смерти + блок «Добить» в Турнире 32 + лут с Предателей!)
  var origVic95 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return origVic95.call(this);
    if (s.hp <= 0 || (SL.core.combat3 && SL.core.combat3._pendingDefeat)) return;

    var wasTourney = !!(c.isTourneyMatch || (s.arenaState && s.arenaState.activeTourney && s.arenaState.activeTourney.currentMatch));
    if (wasTourney && c.mode === "guild_arena") {
      c.isTourneyMatch = true; // Гарантируем, что в Турнире 32 не вылезет уличное «Добить/Ограбить»!
    }

    if (c.isBetrayalFight) {
      var bCnt = c.betrayalCount || 1;
      var finishBetray = function() {
        var wG = 110000 * bCnt, gG = 40 * bCnt, stG = 4 * bCnt;
        s.won += wG; s.gold += gG; s.stones += stG;
        s.combat = null;
        SL.core.state.screen = "gate";
        if (SL.core.audio) SL.core.audio.playSfx("victory");
        SL.core.state.addLog("good", "⚔️ ПРЕДАТЕЛИ РАЗБИТЫ ВНУТРИ ВРАТ! Ты забрал их трофеи: +₩" + wG.toLocaleString("ru-RU") + ", +" + gG + " 🪙, +" + stG + " 💎 (0 Розыска — самооборона внутри Врат)!");
        SL.ui.toast("⚔️ Предатели наказаны: +₩" + wG.toLocaleString("ru-RU") + "!", "gold");
        SL.core.state.saveRun();
        SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic95.call(this);
        SL.core.combat3._pendingVictory = finishBetray;
        return;
      }
      finishBetray();
      return;
    }

    var isCap = !!(SL.core.combat3 && SL.core.combat3._capturing);
    var ret = origVic95.call(this);
    // Гарантируем фанфару победы даже для новых боёв v0.9.3 / v0.9.4!
    if (isCap && SL.core.combat3 && typeof SL.core.combat3._pendingVictory === "function" && !SL.core.combat3._pendingVictory._v95Sfx) {
      var pv = SL.core.combat3._pendingVictory;
      var wr = function() {
        if (SL.core.audio) SL.core.audio.playSfx("victory");
        pv();
      };
      wr._v95Sfx = true;
      SL.core.combat3._pendingVictory = wr;
    }
    return ret;
  };

  // ФИКС 5: Присваиваем Карму рандомам при входе во Врата + проверяем предательство при шаге!
  if (SL.core.raid) {
    if (SL.core.raid.enterGate) {
      var origEnter95 = SL.core.raid.enterGate;
      SL.core.raid.enterGate = function() {
        var r = origEnter95.apply(this, arguments);
        var s = SL.core.state.run;
        if (s && s.currentGate) SL.core.gateBetrayal.assignRandomsKarma(s);
        return r;
      };
    }
    if (SL.core.raid.stepRoom) {
      var origStep95 = SL.core.raid.stepRoom;
      SL.core.raid.stepRoom = function() {
        var r = origStep95.apply(this, arguments);
        var s = SL.core.state.run;
        if (s && s.currentGate && SL.core.state.screen === "gate") {
          SL.core.gateBetrayal.maybeTriggerBetrayal(s);
        }
        return r;
      };
    }
  }

  // Показываем предупреждение о тёмных рандомах на экране Врат (viewGate)
  if (SL.ui.viewGate) {
    var origVG95 = SL.ui.viewGate;
    SL.ui.viewGate = function() {
      var s = SL.core.state.run;
      if (s && s.currentGate) SL.core.gateBetrayal.assignRandomsKarma(s);
      var html = origVG95.call(this);
      if (s && s.currentGate && !s.currentGate._betrayalTriggered) {
        var darks = SL.core.gateBetrayal.getDarkRandoms(s);
        if (darks.length > 0) {
          var warn = '<div class="card card-danger" style="padding:8px 10px;font-size:11.5px;">⚠️ <b>Ненадёжные спутники:</b> в твоём отряде <b>' + darks.length + ' рандом(а) с низкой Кармой</b> (' + darks.map(function(m) { return m.name + " " + m.npcKarma; }).join(", ") + ') — берегись удара в спину и грабежа!</div>';
          var mPos = html.indexOf('<div class="main-content"');
          if (mPos !== -1) {
            var te = html.indexOf('>', mPos);
            html = html.slice(0, te + 1) + warn + html.slice(te + 1);
          }
        }
      }
      return html;
    };
  }

  // ФИКС 6: Авто-раскладка Компактного Боя 3.5 (0 скролла!) + сброс скролла вверх при появлении нового врага!
  var _lastCombatEnemyId = null;
  var origRender95 = SL.ui.render;
  SL.ui.render = function() {
    origRender95.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;
    SL.core.combatLayout35.applyCombatLayout();

    var s = SL.core.state.run, c = s ? s.combat : null;
    if (SL.core.state.screen === "combat" && c && c.enemy) {
      var eid = (c.enemy.id || c.enemy.name) + "_" + (c.turn || 1);
      if (c.turn === 1 && _lastCombatEnemyId !== (c.enemy.id || c.enemy.name)) {
        _lastCombatEnemyId = c.enemy.id || c.enemy.name;
        SL.core.combatLayout35._drawer = "none";
        SL.core.combatLayout35.applyCombatLayout();
        window.scrollTo(0, 0);
      }
    } else {
      _lastCombatEnemyId = null;
    }
  };
})();
