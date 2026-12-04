window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3 (v1.1.2):
// 1. ФИКС БАГА РОЗЫСКА ЗА УБИЙСТВО ЧЕРЕЗ ПРОФИЛЬ («ПОПЫТАТЬСЯ УБИТЬ»):
//    - Универсальный наблюдатель за убийствами охотников (deadHunters / humansKilled)
//      + прямой перехват модуля покушений (assassins): любое убийство человека вне Врат
//      с вероятностью 100% гарантированно повышает уровень Розыска (0->1, 1->2, 2->3)!
// 2. ЖИВЫЕ ИИ-БОТЫ ВСЕХ 20 БАНД СЕУЛА:
//    - Каждые 1–2 дня ИИ-банды сами двигают отряды, атакуют соседей, перекрашивают карту,
//      укрепляют оборону, теряют/нанимают бойцов и качают свой уровень (1–10)!
//    - Без общих уровней сложности: сила, агрессия и состав ИИ зависят ТОЛЬКО от уровня самой банды!
//    - Банды одного Клана (🐉 Дракон / 🦊 Лисы) действуют как союзники и бьют вражеский Клан.
//    - Соседние ИИ-банды могут пойти маршем на пограничный район игрока (живая оборона в бою)!
// 3. АНИМАЦИИ ДЕЙСТВИЙ И ЗАХВАТОВ НА КАРТЕ СЕУЛА:
//    - Бегущие цветные стрелки маршей, летящие отряды, ударные волны и вспышки боёв прямо на карте!
//    - Кликабельная «📰 Лента Фронта» и укрепление обороны своих районов.
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.1.2";
}

// ==========================================
// 1. ЖЕЛЕЗНЫЙ НАБЛЮДАТЕЛЬ УБИЙСТВ ДЛЯ СИСТЕМЫ РОЗЫСКА (ФИКС «ПОПЫТАТЬСЯ УБИТЬ»)
// ==========================================
SL.core.murderWantedFix = {
  syncSnapshot: function(s) {
    if (!s || !SL.core.assoc) return;
    SL.core.assoc.ensureFields(s);
    var a = s.assocState;
    var deadArr = Array.isArray(s.deadHunters) ? s.deadHunters : [];
    a._seenDeadIds = deadArr.slice();
    a._seenHumanKills = (s.humansKilled || 0) + (s.huntersKilled || 0) + (s.killsHumans || 0);
  },

  markNonPlayerDeath: function(s, npcId) {
    if (!s || !npcId || !SL.core.assoc) return;
    SL.core.assoc.ensureFields(s);
    var a = s.assocState;
    if (!Array.isArray(a._seenDeadIds)) a._seenDeadIds = [];
    if (a._seenDeadIds.indexOf(npcId) === -1) a._seenDeadIds.push(npcId);
  },

  checkNewMurders: function(s, sourceLabel) {
    if (!s || !SL.core.assoc) return;
    SL.core.assoc.ensureFields(s);
    var a = s.assocState;
    if (!Array.isArray(a._seenDeadIds) || typeof a._seenHumanKills !== "number") {
      this.syncSnapshot(s);
      return;
    }

    var deadArr = Array.isArray(s.deadHunters) ? s.deadHunters : [];
    var newDead = deadArr.filter(function(id) { return a._seenDeadIds.indexOf(id) === -1; });
    var curKills = (s.humansKilled || 0) + (s.huntersKilled || 0) + (s.killsHumans || 0);
    var killDelta = curKills - (a._seenHumanKills || 0);

    // ФИКС v1.3.6: Фоновая гибель NPC в прорыве Врат (rankings.js) или гибель союзника от монстров (raids.js)
    // добавляет id в s.deadHunters, но НЕ увеличивает s.humansKilled! Игрок не виноват — просто обновляем снимок!
    if (killDelta <= 0) {
      if (newDead.length > 0) a._seenDeadIds = deadArr.slice();
      return;
    }

    // Обновляем снимок сразу, чтобы не сработать дважды!
    this.syncSnapshot(s);

    // Если убийство только что уже было зафиксировано через reportCrime("murder") (например, добивание/штурм) — не дублируем!
    var now = Date.now();
    if (a._lastMurderReportTs && (now - a._lastMurderReportTs) < 1800) return;

    // Если игрок внутри обычных Врат (самооборона от предателей) или в Тюрьме — не вешаем уличный розыск
    var c = s.combat, g = s.currentGate;
    if (c && (c.isBetrayalFight || c.isPrisonFight || c.isMonarch)) return;
    if (g && g.isPrisonFight) return;

    // Определяем имя жертвы (из newDead или последнего добавленного в deadHunters)
    var victimId = newDead.length > 0 ? newDead[0] : (deadArr.length > 0 ? deadArr[deadArr.length - 1] : null);
    var victimName = "охотника";
    if (victimId && Array.isArray(SL.data.hunters)) {
      var vObj = SL.data.hunters.find(function(h) { return h && h.id === victimId; });
      if (vObj && vObj.name) victimName = vObj.name;
    }

    // 100% ГАРАНТИРОВАННОЕ ПОВЫШЕНИЕ РОЗЫСКА ТОЛЬКО ЗА РЕАЛЬНОЕ УБИЙСТВО ЧЕЛОВЕКА ИГРОКОМ!
    SL.core.assoc.reportCrime("murder", (sourceLabel || ("убийство " + victimName + " через покушение в Сеуле (100%)")));
  }
};

// ==========================================
// 2. ЖИВЫЕ ИИ-БОТЫ 20 БАНД И АНИМАЦИИ КАРТЫ СЕУЛА (SL.core.turfAI)
// ==========================================
SL.core.turfAI = {
  _animKey: 1,

  ensureFields: function(s) {
    if (!s || !SL.core.seoulMap) return;
    SL.core.seoulMap.ensureFields(s);
    var m = s.seoulMap24;
    if (!Array.isArray(m.activeMoves)) m.activeMoves = []; // [{ id, day, fromId, toId, atkId, defId, color, ico, outcome, msg }]
    if (typeof m.lastAiTickDay !== "number") m.lastAiTickDay = s.day || 1;
    if (typeof m.lastPlayerAttackedDay !== "number") m.lastPlayerAttackedDay = -99;
    if (typeof m.pendingDefense === "undefined") m.pendingDefense = null;
    if (!m.fortifiedDay) m.fortifiedDay = {};
  },

  // Актуальный живой уровень и состав любой ИИ-банды (зависит от её побед и захватов!)
  getLiveGangData: function(s, gangId) {
    var base = SL.core.seoulMap.getGangById(gangId);
    if (!base) return null;
    if (gangId === "player") return base;
    this.ensureFields(s);
    var st = s.seoulMap24.gangStats[gangId] || { members: base.members, level: base.lv, wins: 0, losses: 0 };
    return Object.assign({}, base, {
      lv: Math.max(1, Math.min(10, st.level || base.lv)),
      members: Math.max(8, Math.min(48, st.members || base.members)),
      wins: st.wins || 0,
      losses: st.losses || 0
    });
  },

  // === ЕЖЕДНЕВНЫЙ ХОД ЖИВЫХ ИИ-БОТОВ (20 БАНД ВОЮЮТ И ПЕРЕКРАШИВАЮТ КАРТУ!) ===
  tickDailyAI: function(s) {
    if (!s || !SL.core.seoulMap) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    var self = this;

    // 1. Проверяем просроченное нападение ИИ-банды на район игрока!
    if (m.pendingDefense && s.day > m.pendingDefense.dueDay) {
      var pd = m.pendingDefense;
      var tDist = SL.core.seoulMap.getDistrictById(pd.targetDistId);
      var atkG = this.getLiveGangData(s, pd.attackerId);
      if (m.owners[pd.targetDistId] === "player") {
        m.owners[pd.targetDistId] = pd.attackerId;
        m.defense[pd.targetDistId] = 55 + (atkG ? atkG.lv * 8 : 20);
        m.lastWarFeed.unshift("Д" + s.day + ": ☠️ «" + (atkG ? atkG.name : "Банда") + "» отобрала у тебя " + (tDist ? tDist.name : "район") + " без боя!");
        SL.core.state.addLog("bad", "☠️ [ПОТЕРЯ РАЙОНА] Ты не вышел на оборону «" + (tDist ? tDist.name : "района") + "» — банда «" + (atkG ? atkG.name : "враги") + "» захватила территорию!");
        if (SL.core.notify) {
          SL.core.notify.push({
            tag: "РАЙОН ПОТЕРЯН!", ico: "☠️", tone: "danger",
            title: "Банда отобрала «" + (tDist ? tDist.name : "район") + "»!",
            text: "Ты пропустил оборону — район перекрасился под «" + (atkG ? atkG.name : "врага") + "».",
            action: "empire"
          });
        }
      }
      m.pendingDefense = null;
    }

    // 2. Чистим старые анимации маршей (держим на карте последние 2 дня, чтобы игрок успел всё увидеть!)
    m.activeMoves = m.activeMoves.filter(function(mv) { return (s.day - mv.day) <= 1; });

    // 3. Собираем все живые ИИ-банды (у которых ≥ 1 района)
    var aliveIds = SL.data.seoulGangs20
      .map(function(g) { return g.id; })
      .filter(function(gid) { return SL.core.seoulMap.getGangDistricts(s, gid).length > 0; });

    if (!aliveIds.length) return;

    // Каждые 1–2 дня двигаются 2–4 ИИ-банды!
    var movesBudget = (s.day % 2 === 0) ? (3 + Math.floor(Math.random() * 2)) : (1 + Math.floor(Math.random() * 2));
    var shuffled = aliveIds.slice().sort(function() { return Math.random() - 0.5; });
    var movesDone = 0;

    for (var i = 0; i < shuffled.length && movesDone < movesBudget; i++) {
      var gid = shuffled[i];
      var gang = this.getLiveGangData(s, gid);
      if (!gang) continue;
      var myDists = SL.core.seoulMap.getGangDistricts(s, gid);
      if (!myDists.length) continue;

      // Постепенное пополнение бойцов в зависимости от уровня банды и числа её районов
      var stObj = m.gangStats[gid];
      var maxCap = Math.min(48, 14 + gang.lv * 3 + myDists.length * 2);
      if (stObj && stObj.members < maxCap) {
        stObj.members = Math.min(maxCap, stObj.members + 1 + Math.floor(gang.lv / 4));
      }

      // Ищем пограничные цели для ИИ-атаки (исключая союзников своего Клана!)
      var candidates = [];
      myDists.forEach(function(fromD) {
        (fromD.adj || []).forEach(function(nbId) {
          var defOwner = m.owners[nbId];
          if (!defOwner || defOwner === gid) return;
          if (defOwner === "player") return; // На игрока — отдельная система живого нападения ниже!
          var defG = self.getLiveGangData(s, defOwner);
          if (!defG) return;
          // Союзники одного Великого Клана НЕ воюют друг с другом!
          if (gang.clan && defG.clan && gang.clan === defG.clan) return;

          var nbD = SL.core.seoulMap.getDistrictById(nbId);
          // ИИ оценивает привлекательность цели строго по своему уровню против уровня врага!
          var lvDiff = gang.lv - defG.lv;
          // Слабая банда не пойдёт самоубийственно в лоб на Ур.10, если разница > 3 уровней
          if (lvDiff < -3) return;
          var score = 20 + lvDiff * 14 + (nbD && nbD.tier === "rich" ? 18 : (nbD && nbD.tier === "mid" ? 10 : 4));
          // Враждебные кланы ненавидят друг друга — приоритет войны!
          if (gang.clan && defG.clan && gang.clan !== defG.clan) score += 26;
          candidates.push({ fromD: fromD, toD: nbD, defId: defOwner, defG: defG, score: score });
        });
      });

      if (!candidates.length) {
        // Нет врагов рядом — укрепляет случайный свой район
        var fd = myDists[Math.floor(Math.random() * myDists.length)];
        m.defense[fd.id] = Math.min(160, (m.defense[fd.id] || 60) + 12);
        continue;
      }

      // 20% шанс укрепить оборону вместо атаки (более расчётливый ИИ на высоких уровнях)
      if (Math.random() < 0.20) {
        var fortD = myDists[Math.floor(Math.random() * myDists.length)];
        m.defense[fortD.id] = Math.min(160, (m.defense[fortD.id] || 60) + 15 + gang.lv * 2);
        continue;
      }

      candidates.sort(function(a, b) { return b.score - a.score; });
      var pick = candidates[Math.floor(Math.random() * Math.min(2, candidates.length))];

      // === СИМУЛЯЦИЯ БОЯ ИИ vs ИИ (СЛОЖНОСТЬ = УРОВЕНЬ БАНДЫ!) ===
      var atkPower = gang.lv * 16 + gang.members * 1.15 + Math.random() * 28;
      var defPower = pick.defG.lv * 16 + pick.defG.members * 1.15 + ((m.defense[pick.toD.id] || 60) * 0.22) + Math.random() * 26;
      var won = atkPower > defPower;

      var atkSt = m.gangStats[gid];
      var defSt = m.gangStats[pick.defId];
      var feedLine = "";

      if (won) {
        m.owners[pick.toD.id] = gid;
        m.defense[pick.toD.id] = 48 + gang.lv * 8;
        if (atkSt) {
          atkSt.wins = (atkSt.wins || 0) + 1;
          atkSt.members = Math.max(10, atkSt.members - (1 + Math.floor(Math.random() * 3)) + 2);
          // Рост уровня сильной ИИ-банды за серию побед!
          if (atkSt.wins % 3 === 0 && atkSt.level < 10) {
            atkSt.level += 1;
            m.lastWarFeed.unshift("Д" + s.day + ": 🔥 «" + gang.name + "» усилилась до Ур." + atkSt.level + "!");
          }
        }
        if (defSt) {
          defSt.losses = (defSt.losses || 0) + 1;
          defSt.members = Math.max(8, defSt.members - (2 + Math.floor(Math.random() * 4)));
        }
        var defLeft = SL.core.seoulMap.getGangDistricts(s, pick.defId).length;
        feedLine = "Д" + s.day + ": " + gang.ico + " «" + gang.name + "» захватила " + pick.toD.name + " у «" + pick.defG.name + "»" + (defLeft === 0 ? " (☠️ БАНДА ВЫБИТА!)" : "!");
      } else {
        m.defense[pick.toD.id] = Math.max(25, (m.defense[pick.toD.id] || 60) - 12);
        if (atkSt) atkSt.members = Math.max(8, atkSt.members - (2 + Math.floor(Math.random() * 3)));
        if (defSt) {
          defSt.wins = (defSt.wins || 0) + 1;
          defSt.members = Math.max(8, defSt.members - (1 + Math.floor(Math.random() * 2)));
        }
        feedLine = "Д" + s.day + ": 🛡️ «" + pick.defG.name + "» отбила штурм «" + gang.name + "» на " + pick.toD.name + "!";
      }

      m.activeMoves.push({
        id: "mv_" + s.day + "_" + i + "_" + Math.floor(Math.random() * 999),
        day: s.day,
        fromId: pick.fromD.id,
        toId: pick.toD.id,
        atkId: gid,
        defId: pick.defId,
        color: gang.color,
        ico: gang.ico,
        outcome: won ? "captured" : "repelled",
        msg: feedLine
      });
      m.lastWarFeed.unshift(feedLine);
      movesDone += 1;
    }

    if (m.lastWarFeed.length > 14) m.lastWarFeed.length = 14;
    if (m.activeMoves.length > 7) m.activeMoves = m.activeMoves.slice(-7);

    // 4. ЖИВОЕ НАПАДЕНИЕ ИИ-БАНДЫ НА ПОГРАНИЧНЫЙ РАЙОН ИГРОКА!
    var inPrison = !!(SL.core.prison && SL.core.prison.isInPrison(s));
    var myPlayerDists = SL.core.seoulMap.getGangDistricts(s, "player");
    if (!inPrison && s.gangState && s.gangState.created && myPlayerDists.length > 0 && !m.pendingDefense && (s.day - (m.lastPlayerAttackedDay || -99)) >= 4) {
      var borderThreats = [];
      myPlayerDists.forEach(function(pd) {
        (pd.adj || []).forEach(function(nbId) {
          var ow = m.owners[nbId];
          if (!ow || ow === "player") return;
          var eg = self.getLiveGangData(s, ow);
          if (!eg) return;
          // Шанс ниже, если район игрока хорошо укреплён!
          var fort = m.defense[pd.id] || 70;
          var weight = 22 + eg.lv * 4 - Math.floor(fort * 0.15);
          if (weight > 8) borderThreats.push({ fromId: nbId, targetId: pd.id, enemyId: ow, enemy: eg, weight: weight });
        });
      });

      if (borderThreats.length > 0 && Math.random() < 0.28) {
        var tr = borderThreats[Math.floor(Math.random() * borderThreats.length)];
        var tD = SL.core.seoulMap.getDistrictById(tr.targetId);
        var fD = SL.core.seoulMap.getDistrictById(tr.fromId);
        m.pendingDefense = {
          fromDistId: tr.fromId,
          targetDistId: tr.targetId,
          attackerId: tr.enemyId,
          attackerLv: tr.enemy.lv,
          startDay: s.day,
          dueDay: s.day + 2
        };
        m.lastPlayerAttackedDay = s.day;
        var alertMsg = "Д" + s.day + ": 🚨 «" + tr.enemy.name + "» [Ур." + tr.enemy.lv + "] идёт штурмом из " + (fD ? fD.name : "соседа") + " на твой район " + (tD ? tD.name : "") + "!";
        m.lastWarFeed.unshift(alertMsg);
        SL.core.state.addLog("bad", "🚨 [ТРЕВОГА НА КАРТЕ СЕУЛА!] " + alertMsg + " Успей отбить атаку за 2 дня!");
        if (SL.core.notify) {
          SL.core.notify.push({
            tag: "ШТУРМ ТВОЕГО РАЙОНА!", ico: "🚨", tone: "danger",
            title: "«" + tr.enemy.name + "» атакует " + (tD ? tD.name : "твой район") + "!",
            text: "Открой «⚖️ Путь → Карта Сеула» и выйди на оборону до Дня " + (s.day + 2) + "!",
            action: "empire"
          });
        }
      }
    }
  },

  // === УКРЕПЛЕНИЕ ОБОРОНЫ СВОЕГО РАЙОНА ===
  fortifyDistrict: function(distId) {
    var s = SL.core.state.run;
    if (!s || !SL.core.seoulMap) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    if (m.owners[distId] !== "player") return;
    var cur = m.defense[distId] || 70;
    if (cur >= 150) { SL.ui.toast("🛡️ Район уже максимально укреплён (150%)!", "warn"); return; }
    var cost = 85000;
    if (s.won < cost) { SL.ui.toast("Нужно ₩85 000 на баррикады и посты!", "danger"); return; }

    s.won -= cost;
    m.defense[distId] = Math.min(150, cur + 25);
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.ui.toast("🛡️ Оборона района укреплена до " + m.defense[distId] + "%!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ОБОРОНА СВОЕГО РАЙОНА ОТ ИИ-БАНДЫ (БОЙ!) ===
  startDefenseBattle: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Оборона района")) return;
    var pd = s.seoulMap24.pendingDefense;
    var d = SL.core.seoulMap.getDistrictById(pd.targetDistId);
    var atkG = this.getLiveGangData(s, pd.attackerId);
    var lv = atkG ? atkG.lv : (pd.attackerLv || 2);
    var fortPct = Math.min(30, Math.floor(((s.seoulMap24.defense[pd.targetDistId] || 60) - 50) * 0.28)); // Баррикады режут HP/ATK врага до -30%!
    var fortMult = Math.max(0.70, 1 - fortPct / 100);

    var rankByLv = ["E", "E", "D", "D", "C", "C", "B", "B", "A", "S", "S"][Math.min(10, lv)];
    var hpScale = Math.round([0, 480, 860, 1450, 2700, 4500, 6900, 10800, 17500, 27500, 42000][Math.min(10, lv)] * fortMult);
    var atkScale = Math.round([0, 32, 48, 74, 118, 175, 245, 340, 490, 700, 960][Math.min(10, lv)] * fortMult);
    var squad = (SL.core.gangs && SL.core.gangs.buildGangBattleSquad) ? SL.core.gangs.buildGangBattleSquad(s) : [];

    s.currentGate = {
      id: "seoul_def_" + pd.targetDistId + "_" + Date.now(), isSeoulDefenseWar: true, isCrisis: true,
      rank: rankByLv, district: "🛡️ Оборона: " + (d ? d.name : "Район") + " vs " + (atkG ? atkG.name : "Банда"),
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: squad,
      lootGold: 0, lootStones: 0, roomText: "Оборона района " + (d ? d.name : "")
    };
    s.combat = {
      mode: "gate", isBoss: lv >= 6, isSeoulDefenseWar: true,
      defDistId: pd.targetDistId, defAttackerId: pd.attackerId, defGangLv: lv,
      enemy: {
        id: "def_invader_" + pd.attackerId,
        name: "🚨 Штурмовики «" + (atkG ? atkG.name : "Банды") + "» [Ур." + lv + "]",
        baseName: atkG ? atkG.leader : "Налётчик",
        rank: rankByLv, hp: hpScale, maxHp: hpScale, atk: atkScale, baseAtk: atkScale,
        def: Math.round(atkScale * 0.38), crit: 14 + lv,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: true, count: Math.min(7, Math.max(3, Math.floor((atkG ? atkG.members : 16) / 4))), maxCount: Math.min(7, Math.max(3, Math.floor((atkG ? atkG.members : 16) / 4))),
        poise: 135 + lv * 20, maxPoise: 135 + lv * 20, brokenTurns: 0,
        telegraph: "Вражеская банда прорывает твои баррикады!", specialMult: 1.85,
        injuryChance: 10 + lv, bleedChance: 14, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 25, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🛡️ [ОБОРОНА " + (d ? d.name.toUpperCase() : "РАЙОНА") + "] Твои укрепления ослабили штурмовиков на -" + Math.max(0, fortPct) + "%! Отбей атаку!" }]
    };

    if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  payOffDefense: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    var pd = s.seoulMap24.pendingDefense;
    var fee = Math.max(90000, (pd.attackerLv || 2) * 85000);
    if (s.won < fee) { SL.ui.toast("На откуп нужно ₩" + fee.toLocaleString("ru-RU") + "!", "danger"); return; }
    s.won -= fee;
    s.seoulMap24.pendingDefense = null;
    SL.core.state.addLog("warn", "💸 Откуп выплачен (-₩" + fee.toLocaleString("ru-RU") + ") — вражеская банда отвела штурмовиков.");
    SL.ui.toast("💸 Атака остановлена откупом (-₩" + fee.toLocaleString("ru-RU") + ")", "warn");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onDefenseVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isSeoulDefenseWar) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    var d = SL.core.seoulMap.getDistrictById(c.defDistId);
    var atkG = this.getLiveGangData(s, c.defAttackerId);
    var lv = c.defGangLv || 2;

    m.pendingDefense = null;
    if (m.gangStats[c.defAttackerId]) {
      m.gangStats[c.defAttackerId].members = Math.max(8, m.gangStats[c.defAttackerId].members - 5);
      m.gangStats[c.defAttackerId].losses = (m.gangStats[c.defAttackerId].losses || 0) + 1;
    }
    var lootW = Math.round((85000 + lv * 95000) / 1000) * 1000;
    var lootG = 25 + lv * 14;
    s.won += lootW; s.gold += lootG;
    if (s.gangState) s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 6);
    m.lastWarFeed.unshift("Д" + s.day + ": 🛡️ Ты разгромил штурм «" + (atkG ? atkG.name : "банды") + "» на " + (d ? d.name : "районе") + "!");

    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main"; SL.core.state.tab = "empire";
    SL.core.state.addLog("good", "🛡️ ОБОРОНА УСПЕШНА! Район «" + (d ? d.name : "") + "» удержан, трофеи: +₩" + lootW.toLocaleString("ru-RU") + ", +" + lootG + " 🪙!");
    SL.ui.toast("🛡️ Район удержан! +₩" + lootW.toLocaleString("ru-RU"), "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onDefenseLoss: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isSeoulDefenseWar) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    var d = SL.core.seoulMap.getDistrictById(c.defDistId);
    var atkG = this.getLiveGangData(s, c.defAttackerId);

    m.owners[c.defDistId] = c.defAttackerId;
    m.defense[c.defDistId] = 55 + (c.defGangLv || 2) * 8;
    m.pendingDefense = null;
    s.hp = Math.max(10, Math.floor(s.maxHp * 0.25));
    if (s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 3);
    m.lastWarFeed.unshift("Д" + s.day + ": ☠️ «" + (atkG ? atkG.name : "Враги") + "» захватила у тебя " + (d ? d.name : "район") + "!");

    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main"; SL.core.state.tab = "empire";
    SL.ui.toast("☠️ Оборона прорвана — район перешёл к «" + (atkG ? atkG.name : "врагу") + "»!", "danger");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  replayAnimations: function() {
    this._animKey += 1;
    SL.ui.toast("🎬 Воспроизведение последних манёвров 20 банд на карте!", "gold");
    SL.ui.render();
  },

  // === ДОПОЛНЯЕМ 24-РАЙОННУЮ КАРТУ АНИМИРОВАННЫМИ МАРШАМИ, ВСПЫШКАМИ И ЛЕНТОЙ ФРОНТА! ===
  enhanceMapHtml: function(html, s) {
    this.ensureFields(s);
    var m = s.seoulMap24;
    var self = this;

    // 1. Баннер срочной обороны (если ИИ-банда пошла на район игрока!)
    var defBanner = "";
    if (m.pendingDefense) {
      var pd = m.pendingDefense;
      var tD = SL.core.seoulMap.getDistrictById(pd.targetDistId);
      var fD = SL.core.seoulMap.getDistrictById(pd.fromDistId);
      var atkG = this.getLiveGangData(s, pd.attackerId);
      var dLeft = Math.max(0, pd.dueDay - s.day);
      var fee = Math.max(90000, (pd.attackerLv || 2) * 85000);
      defBanner =
        '<div class="ai-defend-banner">' +
          '<div class="row-between"><b style="color:#ffe4e6;">🚨 ШТУРМ ТВОЕГО РАЙОНА: «' + (tD ? tD.name.toUpperCase() : "РАЙОН") + '»!</b><span class="pill pill-danger">⏳ ' + dLeft + ' дн.</span></div>' +
          '<div style="font-size:11.5px;color:#fecdd3;">Банда <b>' + (atkG ? (atkG.ico + ' ' + atkG.name + ' [Ур.' + atkG.lv + ' • ' + atkG.members + ' бойц.]') : 'врага') + '</b> идёт маршем из <b>' + (fD ? fD.name : 'соседнего района') + '</b>! Если не защитишь — район перекрасится!</div>' +
          '<div class="grid-2">' +
            '<button class="btn btn-danger" style="min-height:42px;padding:7px;font-size:12px;" onclick="SL.core.turfAI.startDefenseBattle()">⚔️ Выйти на оборону!</button>' +
            '<button class="btn btn-ghost" style="min-height:42px;padding:7px;font-size:11.5px;" onclick="SL.core.turfAI.payOffDefense()">💸 Откуп (-₩' + Math.round(fee / 1000) + 'к)</button>' +
          '</div>' +
        '</div>';
    }

    // Если открыта вкладка справочника «🏴 20 Банд» — просто вставляем баннер тревоги (если есть) и возвращаем
    if (SL.core.seoulMap._filter === "gangs20") {
      return defBanner + html;
    }

    // 2. Генерируем SVG-стрелки атак + летящие маркеры отрядов + ударные кольца боёв!
    var animLinesSvg = "";
    var animDomOverlays = "";
    var allMoves = m.activeMoves.slice();

    // Добавляем живой красный вектор нападения на игрока (если есть)
    if (m.pendingDefense) {
      allMoves.push({
        id: "threat_pl",
        fromId: m.pendingDefense.fromDistId,
        toId: m.pendingDefense.targetDistId,
        color: "#f43f5e",
        ico: "🚨",
        outcome: "threat",
        isThreat: true
      });
    }

    allMoves.forEach(function(mv, idx) {
      var fD = SL.core.seoulMap.getDistrictById(mv.fromId);
      var tD = SL.core.seoulMap.getDistrictById(mv.toId);
      if (!fD || !tD) return;
      var dx = tD.x - fD.x;
      var dy = tD.y - fD.y;
      var col = mv.isThreat ? "#fb7185" : (mv.color || "#fde047");

      // Светящаяся линия атаки в SVG
      animLinesSvg +=
        '<line class="ai-march-line ' + (mv.isThreat ? "is-player-threat" : "") + '" x1="' + fD.x + '" y1="' + fD.y + '" x2="' + tD.x + '" y2="' + tD.y + '" stroke="' + col + '" stroke-width="' + (mv.isThreat ? "4" : "3") + '" stroke-linecap="round" />';

      // Летящая иконка отряда вдоль линии (с разной задержкой чтобы красиво двигались!)
      animDomOverlays +=
        '<div class="ai-troop-dot" data-ak="' + self._animKey + '" style="left:' + fD.x + 'px;top:' + fD.y + 'px;--dx:' + dx + 'px;--dy:' + dy + 'px;background:' + col + ';color:' + col + ';animation-delay:' + (idx * 0.45) + 's;">' + mv.ico + '</div>';

      // Ударное кольцо и бейдж боя/захвата на целевом районе
      animDomOverlays +=
        '<div class="ai-shock-ring" style="left:' + tD.x + 'px;top:' + tD.y + 'px;border-color:' + col + ';"></div>' +
        '<div class="ai-clash-badge" style="left:' + tD.x + 'px;top:' + (tD.y - 26) + 'px;border-color:' + col + ';">' + (mv.isThreat ? "🚨 ШТУРМ!" : (mv.outcome === "captured" ? "🏴 ЗАХВАТ!" : "🛡️ ОТБИТО")) + '</div>';
    });

    if (animLinesSvg) {
      html = html.replace('</svg>', animLinesSvg + '</svg>');
    }
    if (animDomOverlays) {
      var canvasEnd = html.indexOf('</div>\n        </div>\n        <div class="sm-legend-row">');
      if (canvasEnd === -1) canvasEnd = html.indexOf('<div class="sm-legend-row">');
      if (canvasEnd !== -1) {
        // Вставляем оверлеи строго внутрь .seoul-mega-canvas (перед его закрывающим </div>)
        var targetClose = html.lastIndexOf('</div>', html.lastIndexOf('</div>', canvasEnd - 1) - 1);
        if (targetClose !== -1) {
          html = html.slice(0, targetClose) + animDomOverlays + html.slice(targetClose);
        }
      }
    }

    // 3. Добавляем кнопку «🛡️ Укрепить оборону» внутрь карточки своего района!
    var selId = SL.core.seoulMap._selectedDist;
    if (selId && m.owners[selId] === "player") {
      var curDef = m.defense[selId] || 75;
      var fortBtn = '<button class="btn btn-primary" style="min-height:40px;padding:7px;font-size:12px;" ' + (curDef >= 150 ? "disabled" : "") + ' onclick="SL.core.turfAI.fortifyDistrict(\'' + selId + '\')">' +
        (curDef >= 150 ? "🛡️ Макс. укрепление (150%)" : ("🛡️ Укрепить оборону (+25% • -₩85к)")) +
      '</button>';
      var ownMark = '👑 Это твой район!';
      var omPos = html.indexOf(ownMark);
      if (omPos !== -1) {
        var endDiv = html.indexOf('</div>', omPos);
        if (endDiv !== -1) html = html.slice(0, endDiv + 6) + fortBtn + html.slice(endDiv + 6);
      }
    }

    // 4. Живая Фронтовая Сводка 20 Банд (под карточкой района)!
    var feedRows = (m.lastWarFeed || []).slice(0, 6).map(function(txt) {
      // Находим упомянутый район для клика-перехода по нему
      var hitDist = SL.data.seoulDistricts24.find(function(d) { return txt.indexOf(d.name) !== -1; });
      return '<button class="ai-feed-item" onclick="' + (hitDist ? ('SL.core.seoulMap.selectDist(\'' + hitDist.id + '\')') : 'SL.core.turfAI.replayAnimations()') + '">' +
        '<span>' + txt + '</span>' + (hitDist ? '<span class="txt-accent" style="flex-shrink:0;">📍</span>' : '') +
      '</button>';
    }).join("");

    var feedBox =
      '<div class="ai-feed-box">' +
        '<div class="row-between">' +
          '<b class="txt-gold" style="font-size:12px;">📰 ЖИВАЯ СВОДКА ФРОНТА (ИИ 20 БАНД)</b>' +
          '<button class="chip" style="padding:3px 7px !important;font-size:10px !important;" onclick="SL.core.turfAI.replayAnimations()">🎬 Анимация</button>' +
        '</div>' +
        (feedRows || '<div class="txt-dim" style="font-size:11px;">Наступит новый день — 20 ИИ-банд начнут двигать отряды и делить Сеул!</div>') +
      '</div>';

    return defBanner + html + feedBox;
  }
};

// ==========================================
// 3. ПОДКЛЮЧЕНИЕ ХУКОВ ЭТАПА 3 (v1.1.2)
// ==========================================
(function() {
  // 1. ФИКС РОЗЫСКА: отмечаем timestamp в reportCrime("murder") и гарантируем 100% рост при Ур.1 -> Ур.2 -> Ур.3!
  if (SL.core.assoc && SL.core.assoc.reportCrime) {
    var origRep112 = SL.core.assoc.reportCrime;
    SL.core.assoc.reportCrime = function(severity, reason) {
      var s = SL.core.state.run;
      if (s && severity === "murder") {
        this.ensureFields(s);
        s.assocState._lastMurderReportTs = Date.now();
      }
      return origRep112.call(this, severity, reason);
    };
  }

  // Перехват модуля assassins (кнопка «Попытаться убить» в Профиле Охотника!)
  if (SL.core.assassins && typeof SL.core.assassins === "object") {
    Object.keys(SL.core.assassins).forEach(function(k) {
      if (typeof SL.core.assassins[k] !== "function") return;
      if (!/kill|attempt|murder|assass|exec/i.test(k)) return;
      var origAsFn = SL.core.assassins[k];
      SL.core.assassins[k] = function() {
        var s = SL.core.state.run;
        var ret = origAsFn.apply(this, arguments);
        if (s) SL.core.murderWantedFix.checkNewMurders(s, "покушение и убийство охотника через досье (100%)");
        return ret;
      };
    });
  }

  // Универсальный перехват на saveRun и onVictory — ловит ЛЮБОЕ убийство охотника (в том числе из профиля)!
  var origSave112 = SL.core.state.saveRun;
  SL.core.state.saveRun = function() {
    if (this.run) SL.core.murderWantedFix.checkNewMurders(this.run);
    return origSave112.call(this);
  };

  // 2. Миграция
  var origMig112 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig112.call(this, raw);
    SL.core.turfAI.ensureFields(s);
    SL.core.murderWantedFix.syncSnapshot(s);
    s.version = "1.1.2";
    return s;
  };

  // 3. Ежедневный тик Живых ИИ-Ботов всех 20 банд!
  var origNewDay112 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay112.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.turfAI.tickDailyAI(s);
    }
  };

  // 4. Живые уровни и составы банд в SL.core.seoulMap.getGangById!
  if (SL.core.seoulMap && SL.core.seoulMap.getGangById) {
    var origGetG112 = SL.core.seoulMap.getGangById;
    SL.core.seoulMap.getGangById = function(id) {
      var base = origGetG112.call(this, id);
      var s = SL.core.state.run;
      if (base && id !== "player" && s && s.seoulMap24 && s.seoulMap24.gangStats && s.seoulMap24.gangStats[id]) {
        var st = s.seoulMap24.gangStats[id];
        return Object.assign({}, base, {
          lv: Math.max(1, Math.min(10, st.level || base.lv)),
          members: Math.max(8, Math.min(48, st.members || base.members))
        });
      }
      return base;
    };
  }

  // 5. Анимированные марши, вспышки боёв и лента фронта поверх 24-районной карты Сеула!
  if (SL.core.seoulMap && SL.core.seoulMap.renderSeoulMegaMap) {
    var origMap112 = SL.core.seoulMap.renderSeoulMegaMap;
    SL.core.seoulMap.renderSeoulMegaMap = function(s) {
      var html = origMap112.call(this, s);
      return SL.core.turfAI.enhanceMapHtml(html, s);
    };
  }

  // 6. Победа / Поражение в Обороне района от ИИ-банды + проверка убийств после боя!
  var origVic112 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isSeoulDefenseWar) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic112.call(this);
        SL.core.combat3._pendingVictory = function() {
          if (SL.core.audio) SL.core.audio.playSfx("victory");
          SL.core.turfAI.onDefenseVictory();
        };
        return;
      }
      SL.core.turfAI.onDefenseVictory();
      return;
    }
    var ret = origVic112.call(this);
    if (s) setTimeout(function() { SL.core.murderWantedFix.checkNewMurders(s); }, 180);
    return ret;
  };

  var origDef112 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isSeoulDefenseWar) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef112.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = function() { SL.core.turfAI.onDefenseLoss(); };
        return;
      }
      SL.core.turfAI.onDefenseLoss();
      return;
    }
    return origDef112.call(this, cause, repPenalty);
  };

  // 7. Версия v1.1.2 на Титульном экране
  var origViewTitle112 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle112.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.1.2 • Живые ИИ-боты 20 Банд, Анимации Карты Сеула и Фикс Розыска"
    );
  };
})();
