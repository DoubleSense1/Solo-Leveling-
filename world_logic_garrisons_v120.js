window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v1.2.0): АУДИТ ЛОГИКИ МИРА + ГАРНИЗОНЫ ТОЧЕК И БИЗНЕСОВ +
// СУДЬБА ВЫБИТЫХ БАНД (УНИЧТОЖИТЬ / ОТПУСТИТЬ) + ОБЪЕДИНЕНИЕ В НОВЫЙ КЛАН!
//
// 1. ГЛОБАЛЬНЫЕ ФИКСЫ ЛОГИКИ МИРА:
//    - Полный фикс бага «диверсия / провокация на уже захваченной точке»!
//    - Запрет атаковать/саботировать союзников своего Клана-Покровителя и банды с Пактом о ненападении.
//    - Отключение фантомных событий старой 8-районной карты (больше не крадут -₩80к в фоне!).
//    - Лимит районов по 10 уровням банды синхронизирован с 24 районами Сеула (2..24 вместо 1..8).
//    - Полный сброс 24-карты, гарнизонов, Клана и баффов Штаба при Роспуске банды.
//    - Заморозка обороны районов в Тюрьме, защита Биржи/Корпорации от игры в тюрьме и в банде,
//      кап на Экстренную ссуду Банка (макс 2), авто-сброс Розыска при падении обеих Ассоциаций.
// 2. 🛡️ ГАРНИЗОНЫ НА ТОЧКАХ БАНДЫ (NPC-ОДИНОЧКИ + ПЕРЕБРОСКА БОЕВИКОВ):
//    - На каждую захваченную точку Сеула можно поставить именных NPC банды и перебросить боевиков.
//    - Гарнизон усиливает оборону, участвует в бою защиты и может сам отбить слабый штурм ИИ!
// 3. 🛡️ ОХРАНА БИЗНЕСОВ НПС:
//    - Нанятых одиночек бизнеса (bizStaff) можно закрепить за конкретными бизнесами (до 2 на точку).
//    - Дают +6% дохода объекту, режут шанс налётов до -90%, авто-отбивают мелкие налёты и идут в бой защиты!
// 4. ⚖️ СУДЬБА ВЫБИТОЙ БАНДЫ (УНИЧТОЖИТЬ vs ОТПУСТИТЬ) + ОБЪЕДИНЕНИЕ + НОВЫЙ КЛАН:
//    - Выбив банду с последнего района -> выбор:
//      * ☠️ Уничтожить полностью (исчезает навсегда, крупный куш, -12 Кармы, Розыск!)
//      * 🤝 Отпустить (повышает Уровень твоей банды на +1! Но банда остаётся в тени!)
//    - Отпущенные банды объединяются с другими бандами на карте!
//    - Когда 3 банды объединяются вместе -> РОЖДАЕТСЯ НОВЫЙ ПОДПОЛЬНЫЙ КЛАН (со своим цветом,
//      знаменем, дипломатией, Испытанием Крови и Покровительством в окне Великих Кланов)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.2.0";
}

// ==========================================
// 1. ЯДРО ГАРНИЗОНОВ (БАНДЫ + БИЗНЕСЫ) И ДИНАМИЧЕСКИХ КЛАНОВ (SL.core.worldV120)
// ==========================================
SL.core.worldV120 = {
  DYNAMIC_CLAN_TEMPLATES: [
    {
      id: "clan_exiles", ico: "🐺", color: "#06b6d4",
      name: "Клан «Стая Изгнанников»",
      guardian: { name: "🐺 Вожак Пепла Кан (Элитный Страж Стаи)", rank: "A", hp: 9800, atk: 360 },
      lore: "Новый подземный Клан, рождённый из трёх объединившихся банд, переживших поражение в войнах Сеула. Ненавидят старые триады и бьют без пощады!",
      perks: [
        "+25% дохода со всех твоих районов карты Сеула",
        "🐺 2 Элитных Волка Изгнанников выходят с тобой в каждый штурм и оборону!",
        "Союзные банды Стаи НИКОГДА не атакуют тебя",
        "Скидка -25% на переброску, укрепления и вербовку одиночек"
      ],
      allyUnit: { id: "clan_ally_exiles", name: "🐺 Элитный Волк Стаи", rank: "A", role: "Страж Стаи", roleKey: "fighter", hp: 4700, atk: 365, def: 185 }
    },
    {
      id: "clan_phoenix", ico: "🦅", color: "#f97316",
      name: "Клан «Железный Феникс Сеула»",
      guardian: { name: "🦅 Огненный Коготь Пэк (Палач Феникса)", rank: "A", hp: 10400, atk: 390 },
      lore: "Три восставшие из пепла банды сковали единый военный орден. Славится стальной дисциплиной и штурмовыми отрядами.",
      perks: [
        "+26% дохода со всех твоих районов + +1 Бомба Брони раз в 2 дня!",
        "🦅 2 Элитных Штурмовика Феникса выходят с тобой в каждый бой!",
        "Союзные банды Феникса НИКОГДА не атакуют тебя",
        "Бонус +20% к защите гарнизонов всех твоих точек!"
      ],
      allyUnit: { id: "clan_ally_phoenix", name: "🦅 Элитный Штурмовик Феникса", rank: "A", role: "Палач Клана", roleKey: "fighter", hp: 5000, atk: 395, def: 210 }
    },
    {
      id: "clan_scorpion", ico: "🦂", color: "#a855f7",
      name: "Клан «Алый Скорпион Хангана»",
      guardian: { name: "🦂 Ядовитая Тень Чон (Ассасин Скорпиона)", rank: "S", hp: 11800, atk: 430 },
      lore: "Тайный союз трёх уцелевших группировок, сделавших ставку на шпионаж, яды и точечные убийства главарей.",
      perks: [
        "+28% дохода районов + +60 🪙 раз в 2 дня!",
        "🦂 2 Элитных Ассасина Скорпиона выходят с тобой в каждый бой!",
        "Союзные банды Скорпиона НИКОГДА не атакуют тебя",
        "Усиливает эффективность Кротов и Диверсий в Штабе Войны!"
      ],
      allyUnit: { id: "clan_ally_scorpion", name: "🦂 Элитный Ассасин Скорпиона", rank: "S", role: "Тень Клана", roleKey: "assassin", hp: 4800, atk: 440, def: 180 }
    }
  ],

  ensureFields: function(s) {
    if (!s) return;
    if (SL.core.seoulMap) SL.core.seoulMap.ensureFields(s);
    var m = s.seoulMap24;
    if (m) {
      if (!m.garrisons || typeof m.garrisons !== "object") m.garrisons = {}; // { distId: { fighters: 0, npcs: [] } }
      if (!m.gangFate || typeof m.gangFate !== "object") m.gangFate = {};   // { gangId: "destroyed" | "released" | "merged" }
      if (!m.gangUnions || typeof m.gangUnions !== "object") m.gangUnions = {}; // { hostGangId: [mergedId1, mergedId2...] }
      if (!Array.isArray(m.dynamicClans)) m.dynamicClans = [];              // [{ id, ico, color, name, leader, members:[gangIds], formedDay }]
      if (!m.gangClanOverride || typeof m.gangClanOverride !== "object") m.gangClanOverride = {}; // { gangId: dynamicClanId }
      if (!m.pendingFate) m.pendingFate = null;
    }

    if (!s.empire) s.empire = {};
    if (!s.empire.bizGuards || typeof s.empire.bizGuards !== "object") s.empire.bizGuards = {}; // { bizId: [lwId1, lwId2] }

    // Регистрируем все уже созданные динамические Кланы из сохранения в SL.data.greatClans и SL.core.greatClansCore.CLANS!
    this.syncDynamicClansToData(s);
    // Очистка мёртвых/уволенных NPC из гарнизонов и охраны бизнесов!
    this.sanitizeGarrisonsAndGuards(s);
  },

  syncDynamicClansToData: function(s) {
    if (!s || !s.seoulMap24 || !Array.isArray(s.seoulMap24.dynamicClans)) return;
    var self = this;
    s.seoulMap24.dynamicClans.forEach(function(dc) {
      var tpl = self.DYNAMIC_CLAN_TEMPLATES.find(function(t) { return t.id === dc.id; }) || self.DYNAMIC_CLAN_TEMPLATES[0];
      SL.data.greatClans[dc.id] = {
        id: dc.id, ico: dc.ico, name: dc.name, color: dc.color,
        side: "Союз Изгнанников (" + (dc.members ? dc.members.length : 3) + " банды)",
        enemy: "clan_dragon", isDynamic: true
      };
      if (SL.core.greatClansCore && SL.core.greatClansCore.CLANS) {
        SL.core.greatClansCore.CLANS[dc.id] = {
          id: dc.id, ico: dc.ico, color: dc.color, enemyId: "clan_dragon",
          name: dc.name, boss: dc.leader || "Совет Трёх Главарей [S]",
          guardian: tpl.guardian, lore: tpl.lore, perks: tpl.perks, allyUnit: tpl.allyUnit, isDynamic: true
        };
      }
      if (s.clanState) {
        if (typeof s.clanState.rep[dc.id] !== "number") s.clanState.rep[dc.id] = 0;
        if (typeof s.clanState.trialPassed[dc.id] !== "boolean") s.clanState.trialPassed[dc.id] = false;
        if (typeof s.clanState.lastTaskDay[dc.id] !== "number") s.clanState.lastTaskDay[dc.id] = -99;
        if (typeof s.clanState.lastTributeDay[dc.id] !== "number") s.clanState.lastTributeDay[dc.id] = -99;
      }
    });
  },

  sanitizeGarrisonsAndGuards: function(s) {
    if (!s) return;
    var dead = Array.isArray(s.deadHunters) ? s.deadHunters : [];

    // 1. Чистим мёртвых из namedMembers и гарнизонов точек
    if (s.gangState && Array.isArray(s.gangState.namedMembers)) {
      s.gangState.namedMembers = s.gangState.namedMembers.filter(function(id) { return dead.indexOf(id) === -1; });
    }
    var validGangNpcs = (s.gangState && Array.isArray(s.gangState.namedMembers)) ? s.gangState.namedMembers : [];
    var totalFighters = (s.gangState && s.gangState.fighters) ? s.gangState.fighters : 0;

    if (s.seoulMap24 && s.seoulMap24.garrisons) {
      var m = s.seoulMap24;
      var assignedTotal = 0;
      var usedNpcs = {};
      Object.keys(m.garrisons).forEach(function(distId) {
        // Если район больше не принадлежит игроку — очищаем гарнизон!
        if (m.owners[distId] !== "player") {
          delete m.garrisons[distId];
          return;
        }
        var g = m.garrisons[distId];
        if (!g || typeof g !== "object") { m.garrisons[distId] = { fighters: 0, npcs: [] }; return; }
        g.fighters = Math.max(0, Math.floor(g.fighters || 0));
        if (assignedTotal + g.fighters > totalFighters) {
          g.fighters = Math.max(0, totalFighters - assignedTotal);
        }
        assignedTotal += g.fighters;
        g.npcs = (Array.isArray(g.npcs) ? g.npcs : []).filter(function(nid) {
          if (validGangNpcs.indexOf(nid) === -1 || usedNpcs[nid]) return false;
          usedNpcs[nid] = true;
          return true;
        });
      });
    }

    // 2. Чистим охрану бизнесов (удаляем уволенных/мёртвых или проданные бизнесы)
    if (s.empire && s.empire.bizGuards) {
      var hiredBiz = Array.isArray(s.empire.bizStaff) ? s.empire.bizStaff.filter(function(id) { return dead.indexOf(id) === -1; }) : [];
      if (Array.isArray(s.empire.bizStaff)) s.empire.bizStaff = hiredBiz;
      var ownedBizIds = Array.isArray(s.empire.businesses) ? s.empire.businesses.map(function(b) { return b.id; }) : [];
      var usedBizNpcs = {};
      Object.keys(s.empire.bizGuards).forEach(function(bid) {
        if (ownedBizIds.indexOf(bid) === -1) { delete s.empire.bizGuards[bid]; return; }
        s.empire.bizGuards[bid] = (Array.isArray(s.empire.bizGuards[bid]) ? s.empire.bizGuards[bid] : []).filter(function(nid) {
          if (hiredBiz.indexOf(nid) === -1 || usedBizNpcs[nid]) return false;
          usedBizNpcs[nid] = true;
          return true;
        }).slice(0, 2);
      });
    }
  },

  // ==========================================
  // 2. 🛡️ ГАРНИЗОНЫ ТОЧЕК БАНДЫ (NPC + БОЕВИКИ)
  // ==========================================
  getGangNpcInfo: function(id) {
    var lw = (SL.data.loneWolves && SL.data.loneWolves.gang) ? SL.data.loneWolves.gang.find(function(x) { return x.id === id; }) : null;
    if (lw) return lw;
    var h = Array.isArray(SL.data.hunters) ? SL.data.hunters.find(function(x) { return x.id === id; }) : null;
    if (h) return { id: h.id, name: h.name, rank: h.rank || "C", role: h.role || "Боец", roleKey: h.roleKey || "fighter", hp: h.hp || 800, atk: h.atk || 90, def: h.def || 40, power: h.power || 500 };
    return null;
  },

  getDistrictGarrison: function(s, distId) {
    this.ensureFields(s);
    if (!s.seoulMap24.garrisons[distId]) s.seoulMap24.garrisons[distId] = { fighters: 0, npcs: [] };
    return s.seoulMap24.garrisons[distId];
  },

  getTotalDeployedFighters: function(s) {
    this.ensureFields(s);
    var sum = 0;
    var garr = s.seoulMap24.garrisons || {};
    Object.keys(garr).forEach(function(k) {
      if (s.seoulMap24.owners[k] === "player") sum += (garr[k].fighters || 0);
    });
    return sum;
  },

  getFreeReserveFighters: function(s) {
    var total = (s && s.gangState && s.gangState.fighters) ? s.gangState.fighters : 0;
    return Math.max(0, total - this.getTotalDeployedFighters(s));
  },

  getNpcAssignedDistrict: function(s, npcId) {
    this.ensureFields(s);
    var garr = s.seoulMap24.garrisons || {};
    var found = null;
    Object.keys(garr).forEach(function(distId) {
      if (s.seoulMap24.owners[distId] === "player" && Array.isArray(garr[distId].npcs) && garr[distId].npcs.indexOf(npcId) !== -1) {
        found = distId;
      }
    });
    return found;
  },

  // Суммарный бонус обороны и боевая мощь гарнизона точки!
  calcGarrisonBonus: function(s, distId) {
    this.ensureFields(s);
    var g = this.getDistrictGarrison(s, distId);
    var self = this;
    var defBonus = (g.fighters || 0) * 3; // +3% обороны за каждого боевика!
    var powerScore = (g.fighters || 0) * 14;
    var rankScores = { E: 14, D: 18, C: 22, B: 26, A: 30, S: 36, "S+": 42, SS: 48 };
    (g.npcs || []).forEach(function(nid) {
      var info = self.getGangNpcInfo(nid);
      var rk = info ? (info.rank || "C") : "C";
      defBonus += (rankScores[rk] || 18);
      powerScore += 30 + (rankScores[rk] || 18) * 3;
    });
    // Бонус динамического Клана Феникса (+20% защиты гарнизона)
    if (s.clanState && s.clanState.patronId === "clan_phoenix") {
      defBonus = Math.round(defBonus * 1.20);
      powerScore = Math.round(powerScore * 1.20);
    }
    return { defBonus: Math.min(140, defBonus), powerScore: powerScore, fighters: g.fighters || 0, npcCount: (g.npcs || []).length };
  },

  transferFighters: function(distId, delta) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || s.seoulMap24.owners[distId] !== "player") return;
    this.ensureFields(s);
    var g = this.getDistrictGarrison(s, distId);
    if (delta > 0) {
      var free = this.getFreeReserveFighters(s);
      var add = Math.min(free, delta);
      if (add <= 0) { SL.ui.toast("В резерве нет свободных боевиков! Сними их с другой точки или найми новых.", "warn"); return; }
      g.fighters += add;
    } else {
      var rem = Math.min(g.fighters, -delta);
      if (rem <= 0) return;
      g.fighters -= rem;
    }
    if (SL.core.audio) SL.core.audio.playSfx("ui_click");
    SL.core.state.saveRun();
    this.openDistrictGarrisonModal(distId);
    SL.ui.render();
  },

  toggleNpcOnDistrict: function(distId, npcId) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || s.seoulMap24.owners[distId] !== "player") return;
    this.ensureFields(s);
    var curDist = this.getNpcAssignedDistrict(s, npcId);
    if (curDist === distId) {
      // Снимаем с точки обратно в Резерв!
      s.seoulMap24.garrisons[distId].npcs = s.seoulMap24.garrisons[distId].npcs.filter(function(x) { return x !== npcId; });
      SL.ui.toast("↩️ NPC возвращён в штурмовой резерв банды!");
    } else {
      // Если стоял на другой точке — перебрасываем оттуда!
      if (curDist && s.seoulMap24.garrisons[curDist]) {
        s.seoulMap24.garrisons[curDist].npcs = s.seoulMap24.garrisons[curDist].npcs.filter(function(x) { return x !== npcId; });
      }
      var g = this.getDistrictGarrison(s, distId);
      if (g.npcs.length >= 4) { SL.ui.toast("На одной точке может стоять максимум 4 именных NPC!", "warn"); return; }
      g.npcs.push(npcId);
      var info = this.getGangNpcInfo(npcId);
      SL.ui.toast("🛡️ " + (info ? info.name : "NPC") + " поставлен на защиту точки!", "gold");
    }
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.saveRun();
    this.openDistrictGarrisonModal(distId);
    SL.ui.render();
  },

  // Авто-отражение атаки гарнизоном (если на точке достаточно сил!)
  autoDefendWithGarrison: function() {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || !s.seoulMap24.pendingDefense) return;
    this.ensureFields(s);
    var pd = s.seoulMap24.pendingDefense;
    var d = SL.core.seoulMap.getDistrictById(pd.targetDistId);
    var atkG = SL.core.turfAI ? SL.core.turfAI.getLiveGangData(s, pd.attackerId) : SL.core.seoulMap.getGangById(pd.attackerId);
    var gb = this.calcGarrisonBonus(s, pd.targetDistId);
    var baseDef = s.seoulMap24.defense[pd.targetDistId] || 70;

    var myDefPower = gb.powerScore + Math.round(baseDef * 0.65);
    var enemyPower = (atkG ? (atkG.lv * 26 + atkG.members * 3.5) : 160);
    var chance = Math.max(15, Math.min(95, Math.round(50 + (myDefPower - enemyPower) * 0.45)));

    if (Math.random() * 100 < chance) {
      s.seoulMap24.pendingDefense = null;
      var lostF = Math.min(gb.fighters, Math.floor(Math.random() * 2));
      if (lostF > 0) {
        s.seoulMap24.garrisons[pd.targetDistId].fighters = Math.max(0, s.seoulMap24.garrisons[pd.targetDistId].fighters - lostF);
        s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - lostF);
      }
      var lootW = Math.round((60000 + (atkG ? atkG.lv : 2) * 55000) / 1000) * 1000;
      s.won += lootW;
      s.seoulMap24.lastWarFeed.unshift("Д" + s.day + ": 🛡️ Твой гарнизон на " + (d ? d.name : "точке") + " сам разгромил штурм «" + (atkG ? atkG.name : "врагов") + "»!");
      SL.core.state.addLog("good", "🛡️ [ГАРНИЗОН ОТБИЛ АТАКУ!] Твои защитники удержали «" + (d ? d.name : "район") + "» без твоего участия (+₩" + lootW.toLocaleString("ru-RU") + (lostF ? (", потери -" + lostF + " боевик") : ", без потерь") + ")!");
      SL.ui.toast("🛡️ Гарнизон сам отбил штурм! +₩" + lootW.toLocaleString("ru-RU"), "gold");
    } else {
      SL.ui.toast("⚠️ Гарнизон не выдержал натиска (шанс был " + chance + "%) — выходи на личную оборону!", "danger");
      SL.core.turfAI.startDefenseBattle();
      return;
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  openDistrictGarrisonModal: function(distId) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24 || s.seoulMap24.owners[distId] !== "player") return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Гарнизон")) return;
    this.ensureFields(s);
    var d = SL.core.seoulMap.getDistrictById(distId);
    var g = this.getDistrictGarrison(s, distId);
    var freeF = this.getFreeReserveFighters(s);
    var gb = this.calcGarrisonBonus(s, distId);
    var baseDef = s.seoulMap24.defense[distId] || 75;
    var self = this;

    var allNpcs = (s.gangState && Array.isArray(s.gangState.namedMembers)) ? s.gangState.namedMembers : [];
    var npcCards = allNpcs.map(function(nid) {
      var info = self.getGangNpcInfo(nid);
      if (!info) return "";
      var where = self.getNpcAssignedDistrict(s, nid);
      var here = where === distId;
      var whereDist = where ? SL.core.seoulMap.getDistrictById(where) : null;
      return '<div class="lw-card ' + (here ? "lw-light" : "lw-dark") + '">' +
        '<div class="row-between"><span><span class="rank-badge rank-' + (info.rank || "C").replace("+", "") + '">' + (info.rank || "C") + '</span> <b>' + info.name + '</b></span><span class="pill ' + (here ? "pill-gold" : "") + '">' + (here ? "🛡️ НА ЭТОЙ ТОЧКЕ" : (whereDist ? ("📍 " + whereDist.name) : "⚔️ В резерве")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + (info.role || "Боец") + ' • HP ' + info.hp + ' • ATK ' + info.atk + '</div>' +
        '<button class="btn ' + (here ? "btn-ghost" : "btn-success-ui") + '" style="min-height:36px;padding:5px;font-size:11.5px;" onclick="SL.core.worldV120.toggleNpcOnDistrict(\'' + distId + '\',\'' + nid + '\')">' +
          (here ? "↩️ Снять в резерв" : (whereDist ? ("🔄 Перебросить с «" + whereDist.name + "» сюда") : "🛡️ Поставить на защиту точки")) +
        '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-success">[ 🛡️ ГАРНИЗОН ТОЧКИ: ' + (d ? d.name.toUpperCase() : "РАЙОН") + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="garr-box">' +
          '<div class="row-between"><b>Общая защита точки: <span class="txt-gold">' + (baseDef + gb.defBonus) + '%</span></b><span>Мощь гарнизона: <b class="txt-accent">' + gb.powerScore + '</b></span></div>' +
          '<div class="txt-dim" style="font-size:11px;">База/баррикады: ' + baseDef + '% + Гарнизон: <b>+' + gb.defBonus + '%</b>. Гарнизонные NPC и боевики выходят с тобой в оборону точки или могут сами отбить слабый налёт!</div>' +
        '</div>' +
        '<div class="card stack" style="gap:6px;">' +
          '<div class="row-between"><b>🔫 Боевики на точке: <span class="txt-gold">' + g.fighters + '</span></b><span class="pill">Свободно в резерве: ' + freeF + '</span></div>' +
          '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' +
            '<button class="btn btn-success-ui" style="min-height:36px;padding:4px;font-size:11px;" ' + (freeF <= 0 ? "disabled" : "") + ' onclick="SL.core.worldV120.transferFighters(\'' + distId + '\',1)">+1</button>' +
            '<button class="btn btn-gold" style="min-height:36px;padding:4px;font-size:11px;" ' + (freeF <= 0 ? "disabled" : "") + ' onclick="SL.core.worldV120.transferFighters(\'' + distId + '\',5)">+5</button>' +
            '<button class="btn btn-ghost" style="min-height:36px;padding:4px;font-size:11px;" ' + (g.fighters <= 0 ? "disabled" : "") + ' onclick="SL.core.worldV120.transferFighters(\'' + distId + '\',-1)">-1</button>' +
            '<button class="btn btn-danger" style="min-height:36px;padding:4px;font-size:11px;" ' + (g.fighters <= 0 ? "disabled" : "") + ' onclick="SL.core.worldV120.transferFighters(\'' + distId + '\',-999)">Снять всех</button>' +
          '</div>' +
        '</div>' +
        '<div class="sys-title"><span class="txt-accent">👥 Именные NPC банды (' + g.npcs.length + '/4 на точке)</span></div>' +
        (npcCards ? '<div class="stack" style="gap:6px;">' + npcCards + '</div>' : '<div class="card txt-dim">У тебя пока нет именных NPC банды — завербуй одиночек во вкладке «👥 Вербовка NPC»!</div>') +
      '</div>'
    );
  },

  // ==========================================
  // 3. 🛡️ ОХРАНА БИЗНЕСОВ НПС (СВЕТЛАЯ СТОРОНА)
  // ==========================================
  getBizNpcInfo: function(id) {
    return (SL.data.loneWolves && SL.data.loneWolves.business) ? SL.data.loneWolves.business.find(function(x) { return x.id === id; }) : null;
  },

  getBizGuardsFor: function(s, bizId) {
    this.ensureFields(s);
    return (s.empire && s.empire.bizGuards && Array.isArray(s.empire.bizGuards[bizId])) ? s.empire.bizGuards[bizId] : [];
  },

  getBizNpcAssignedTo: function(s, npcId) {
    this.ensureFields(s);
    var bg = (s.empire && s.empire.bizGuards) ? s.empire.bizGuards : {};
    var found = null;
    Object.keys(bg).forEach(function(bid) {
      if (Array.isArray(bg[bid]) && bg[bid].indexOf(npcId) !== -1) found = bid;
    });
    return found;
  },

  toggleBizGuard: function(bizId, npcId) {
    var s = SL.core.state.run;
    if (!s || !s.empire) return;
    this.ensureFields(s);
    var curBiz = this.getBizNpcAssignedTo(s, npcId);
    if (curBiz === bizId) {
      s.empire.bizGuards[bizId] = s.empire.bizGuards[bizId].filter(function(x) { return x !== npcId; });
      SL.ui.toast("↩️ Сотрудник снят с охраны объекта.");
    } else {
      if (curBiz && s.empire.bizGuards[curBiz]) {
        s.empire.bizGuards[curBiz] = s.empire.bizGuards[curBiz].filter(function(x) { return x !== npcId; });
      }
      if (!Array.isArray(s.empire.bizGuards[bizId])) s.empire.bizGuards[bizId] = [];
      if (s.empire.bizGuards[bizId].length >= 2) { SL.ui.toast("Максимум 2 NPC-охранника на один бизнес!", "warn"); return; }
      s.empire.bizGuards[bizId].push(npcId);
      var info = this.getBizNpcInfo(npcId);
      SL.ui.toast("🛡️ " + (info ? info.name : "NPC") + " поставлен на охрану бизнеса (+6% дохода, -45% риска налёта)!", "gold");
    }
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.saveRun();
    this.openBizGuardModal(bizId);
    SL.ui.render();
  },

  openBizGuardModal: function(focusBizId) {
    var s = SL.core.state.run;
    if (!s || !s.empire) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Охрана бизнесов")) return;
    this.ensureFields(s);
    var bizList = Array.isArray(s.empire.businesses) ? s.empire.businesses : [];
    var staff = Array.isArray(s.empire.bizStaff) ? s.empire.bizStaff : [];
    var self = this;

    if (!bizList.length) { SL.ui.toast("Сначала открой хотя бы один бизнес!", "warn"); return; }
    var selBizId = (focusBizId && bizList.some(function(b) { return b.id === focusBizId; })) ? focusBizId : bizList[0].id;
    var selBiz = bizList.find(function(b) { return b.id === selBizId; }) || bizList[0];
    var selGuards = this.getBizGuardsFor(s, selBizId);

    var bizTabs = '<div class="chip-row">' + bizList.map(function(b) {
      var gCnt = self.getBizGuardsFor(s, b.id).length;
      return '<button class="chip ' + (b.id === selBizId ? "active" : "") + '" onclick="SL.core.worldV120.openBizGuardModal(\'' + b.id + '\')">' + (b.ico || "🏢") + ' ' + (b.name || b.id) + ' (' + gCnt + '/2)</button>';
    }).join("") + '</div>';

    var npcCards = staff.map(function(nid) {
      var info = self.getBizNpcInfo(nid);
      if (!info) return "";
      var where = self.getBizNpcAssignedTo(s, nid);
      var here = where === selBizId;
      var whereBiz = where ? bizList.find(function(x) { return x.id === where; }) : null;
      return '<div class="lw-card lw-light">' +
        '<div class="row-between"><span><span class="rank-badge rank-' + info.rank + '">' + info.rank + '</span> <b>' + info.name + '</b></span><span class="pill ' + (here ? "pill-gold" : "") + '">' + (here ? "🛡️ ОХРАНЯЕТ ЭТОТ ОБЪЕКТ" : (whereBiz ? ("📍 " + whereBiz.name) : "🏢 В главном офисе")) + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + info.role + ' • HP ' + info.hp + ' • ATK ' + info.atk + ' • DEF ' + info.def + '</div>' +
        '<button class="btn ' + (here ? "btn-ghost" : "btn-success-ui") + '" style="min-height:36px;padding:5px;font-size:11.5px;" onclick="SL.core.worldV120.toggleBizGuard(\'' + selBizId + '\',\'' + nid + '\')">' +
          (here ? "↩️ Вернуть в офис" : (whereBiz ? ("🔄 Перевести с «" + whereBiz.name + "» сюда") : "🛡️ Поставить на защиту объекта")) +
        '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-success">[ 🛡️ ОХРАНА БИЗНЕСОВ НПС ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        bizTabs +
        '<div class="garr-box">' +
          '<div class="row-between"><b>' + (selBiz.ico || "🏢") + ' ' + (selBiz.name || selBiz.id) + '</b><span class="pill pill-gold">Охрана: ' + selGuards.length + '/2 NPC</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Каждый NPC-охранник на объекте даёт <b>+6% дохода</b> этого бизнеса, снижает шанс налёта на <b>-45%</b> (2 NPC = -90% и авто-отбой мелких банд!) и лично выходит в бой защиты!</div>' +
        '</div>' +
        (npcCards ? '<div class="stack" style="gap:6px;">' + npcCards + '</div>' : '<div class="card txt-dim">У тебя пока нет нанятых одиночек бизнеса — найми их в окне «👔 Персонал и Охрана Бизнеса»!</div>') +
      '</div>'
    );
  },

  // ==========================================
  // 4. ⚖️ СУДЬБА ВЫБИТОЙ БАНДЫ (УНИЧТОЖИТЬ vs ОТПУСТИТЬ) + ОБЪЕДИНЕНИЕ В НОВЫЙ КЛАН!
  // ==========================================
  openEliminatedGangFateModal: function(gangId, distName) {
    var s = SL.core.state.run;
    if (!s || !gangId) return;
    this.ensureFields(s);
    var g = SL.core.seoulMap.getGangById(gangId);
    if (!g) return;
    s.seoulMap24.pendingFate = { gangId: gangId, distName: distName || "" };
    SL.core.state.saveRun();

    var curLv = (s.gangState && s.gangState.level) ? s.gangState.level : 1;
    var destroyWon = Math.round((150000 + (g.lv || 1) * 45000) / 1000) * 1000;
    var destroyGold = 40 + (g.lv || 1) * 12;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚖️ БАНДА ВЫБИТА СО ВСЕХ РАЙОНОВ! ]</span></div>' +
        '<div class="fate-choice-hero">' +
          '<div style="font-size:15px;font-weight:900;color:#fef08a;">' + g.ico + ' «' + g.name + '» [Ур.' + g.lv + '] полностью разгромлена!</div>' +
          '<div style="font-size:12px;color:#e2e8f0;">Ты забрал их последний район («' + (distName || "базу") + '»). Главарь <b>' + g.leader + '</b> и остатки бойцов окружены. Выбери их судьбу:</div>' +
        '</div>' +
        '<button class="btn btn-danger" style="min-height:54px;text-align:left;padding:10px 12px;" onclick="SL.core.worldV120.resolveGangFate(\'' + gangId + '\',\'destroy\')">' +
          '<b>☠️ УНИЧТОЖИТЬ БАНДУ ПОЛНОСТЬЮ</b><br><span style="font-size:11px;font-weight:600;opacity:0.9;">Банда исчезнет навсегда (не сможет объединиться). Куш: +₩' + destroyWon.toLocaleString("ru-RU") + ', +' + destroyGold + ' 🪙, +10 Страха, -12 Кармы, 100% Розыск!</span>' +
        '</button>' +
        '<button class="btn btn-success-ui" style="min-height:54px;text-align:left;padding:10px 12px;" onclick="SL.core.worldV120.resolveGangFate(\'' + gangId + '\',\'release\')">' +
          '<b>🤝 ОТПУСТИТЬ БАНДУ (' + (curLv < 10 ? ('УР. ТВОЕЙ БАНДЫ ' + curLv + ' → ' + (curLv + 1) + '!') : '+₩500к и +150 🪙 ПРЕСТИЖА!') + ')</b><br><span style="font-size:11px;font-weight:600;opacity:0.9;">+6 Кармы, без розыска за убийство! Но выжившие уйдут в тень и смогут объединиться с другими бандами (3 банды вместе = РОЖДЕНИЕ НОВОГО КЛАНА!).</span>' +
        '</button>' +
      '</div>'
    );
  },

  resolveGangFate: function(gangId, choice) {
    var s = SL.core.state.run;
    if (!s || !s.seoulMap24) return;
    this.ensureFields(s);
    var m = s.seoulMap24;
    var g = SL.core.seoulMap.getGangById(gangId);
    var gName = g ? g.name : "Банда";
    var gLv = g ? (g.lv || 1) : 1;

    m.pendingFate = null;

    if (choice === "destroy") {
      m.gangFate[gangId] = "destroyed";
      var won = Math.round((150000 + gLv * 45000) / 1000) * 1000;
      var gold = 40 + gLv * 12;
      s.won += won;
      s.gold += gold;
      if (s.gangState) s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 10);
      if (SL.core.state.addKarma) SL.core.state.addKarma(-12);
      if (SL.core.assoc) SL.core.assoc.reportCrime("murder", "полная ликвидация банды «" + gName + "» (100%)");
      m.lastWarFeed.unshift("Д" + s.day + ": ☠️ Ты полностью уничтожил банду «" + gName + "» — она стерта из истории Сеула!");
      SL.core.state.addLog("bad", "☠️ [УНИЧТОЖЕНИЕ БАНДЫ] «" + gName + "» ликвидирована навсегда! Трофей: +₩" + won.toLocaleString("ru-RU") + ", +" + gold + " 🪙!");
      SL.ui.toast("☠️ «" + gName + "» уничтожена навсегда! +₩" + won.toLocaleString("ru-RU"), "danger");
    } else {
      m.gangFate[gangId] = "released";
      if (SL.core.state.addKarma) SL.core.state.addKarma(6);
      if (s.gangState) {
        if ((s.gangState.level || 1) < 10) {
          s.gangState.level = (s.gangState.level || 1) + 1;
          var newCfg = SL.core.gangsV2 ? SL.core.gangsV2.getLevelCfg(s.gangState.level) : null;
          SL.core.state.addLog("good", "👑 [АВТОРИТЕТ БАНДЫ ВЫРОС!] Ты отпустил «" + gName + "» — уровень твоей банды вырос до Ур." + s.gangState.level + (newCfg ? (" («" + newCfg.title + "»)") : "") + "!");
          SL.ui.toast("👑 Уровень твоей банды повышен до Ур." + s.gangState.level + "!", "gold");
        } else {
          s.won += 500000; s.gold += 150;
          SL.core.state.addLog("good", "👑 [МИЛОСЕРДИЕ МОНАРХА] Ты отпустил «" + gName + "» (макс. уровень банды): +₩500 000 и +150 🪙 престижа!");
          SL.ui.toast("👑 Престиж Монарха: +₩500к и +150 🪙!", "gold");
        }
      }
      m.lastWarFeed.unshift("Д" + s.day + ": 🤝 Ты отпустил выбитую банду «" + gName + "» — они ушли в подполье искать союзников...");
    }

    SL.ui.closeModal();
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЕЖЕДНЕВНОЕ ОБЪЕДИНЕНИЕ ОТПУЩЕННЫХ БАНД + РОЖДЕНИЕ НОВОГО КЛАНА ПРИ 3 БАНДАХ! ===
  tickReleasedMergesAndNewClans: function(s) {
    if (!s || !s.seoulMap24 || !s.gangState || !s.gangState.created) return;
    if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
    this.ensureFields(s);
    var m = s.seoulMap24;

    var releasedIds = Object.keys(m.gangFate).filter(function(gid) { return m.gangFate[gid] === "released"; });
    if (!releasedIds.length) return;

    // 45% шанс в день, что одна отпущенная банда объединится с другой бандой!
    if (Math.random() > 0.45) return;

    var wanderId = releasedIds[0];
    var wanderG = SL.core.seoulMap.getGangById(wanderId);
    if (!wanderG) return;

    // Ищем живую целевую банду на карте (предпочтительно уже имеющую союзников или независимую!)
    var aliveHosts = SL.data.seoulGangs20.filter(function(g) {
      if (g.id === wanderId) return false;
      if (m.gangFate[g.id] === "destroyed") return false;
      return SL.core.seoulMap.getGangDistricts(s, g.id).length > 0;
    });

    if (aliveHosts.length > 0) {
      // Приоритет тем, у кого уже есть 1 объединение (чтобы быстрее дойти до 3 банд и нового Клана!)
      aliveHosts.sort(function(a, b) {
        var uA = (m.gangUnions[a.id] ? m.gangUnions[a.id].length : 0);
        var uB = (m.gangUnions[b.id] ? m.gangUnions[b.id].length : 0);
        if (uB !== uA) return uB - uA;
        var indA = (a.clan || m.gangClanOverride[a.id]) ? 0 : 1;
        var indB = (b.clan || m.gangClanOverride[b.id]) ? 0 : 1;
        return indB - indA;
      });
      var host = aliveHosts[0];
      if (!Array.isArray(m.gangUnions[host.id])) m.gangUnions[host.id] = [];
      m.gangUnions[host.id].push(wanderId);
      m.gangFate[wanderId] = "merged";

      // Усиливаем принимающую банду!
      var hSt = m.gangStats[host.id];
      if (hSt) {
        hSt.members = Math.min(48, (hSt.members || host.members) + 8);
        hSt.level = Math.min(10, (hSt.level || host.lv) + 1);
      }

      var totalInUnion = 1 + m.gangUnions[host.id].length; // сама банда + примкнувшие!
      var msg = "Д" + s.day + ": 🤝 Отпущенная банда «" + wanderG.name + "» объединилась с «" + host.name + "» (Союз из " + totalInUnion + " банд, Ур." + (hSt ? hSt.level : host.lv) + ")!";
      m.lastWarFeed.unshift(msg);
      SL.core.state.addLog("warn", "🤝 [ОБЪЕДИНЕНИЕ БАНД] " + msg);
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "ОБЪЕДИНЕНИЕ БАНД!", ico: "🤝", tone: "gold",
          title: "«" + wanderG.name + "» слилась с «" + host.name + "»!",
          text: "Теперь это союз из " + totalInUnion + " банд! При объединении 3 банд родится новый Клан!",
          action: "empire"
        });
      }

      // === ПРОВЕРКА: ЕСЛИ ОБЪЕДИНИЛИСЬ 3 БАНДЫ -> ПОЯВЛЯЕТСЯ НОВЫЙ КЛАН! ===
      if (totalInUnion >= 3 && !m.gangClanOverride[host.id]) {
        this.formNewDynamicClan(s, host, m.gangUnions[host.id].slice());
      }
    } else if (releasedIds.length >= 3) {
      // Если на карте вообще не осталось живых врагов, но 3 отпущенные банды собрались вместе — они образуют новый Клан и отбивают 1 пограничный бедный район!
      var trio = releasedIds.slice(0, 3);
      var leadG = SL.core.seoulMap.getGangById(trio[0]);
      trio.forEach(function(id) { m.gangFate[id] = "merged"; });
      var poorD = SL.data.seoulDistricts24.find(function(d) { return d.tier === "poor" && m.owners[d.id] === "player"; });
      if (poorD && leadG) {
        m.owners[poorD.id] = leadG.id;
        m.defense[poorD.id] = 95;
        m.gangUnions[leadG.id] = [trio[1], trio[2]];
        this.formNewDynamicClan(s, leadG, [trio[1], trio[2]]);
      }
    }
  },

  formNewDynamicClan: function(s, hostGang, mergedIds) {
    var m = s.seoulMap24;
    // Берём следующий свободный шаблон нового Клана
    var usedIds = (m.dynamicClans || []).map(function(x) { return x.id; });
    var tpl = this.DYNAMIC_CLAN_TEMPLATES.find(function(t) { return usedIds.indexOf(t.id) === -1; });
    if (!tpl) return; // Все 3 динамических Клана уже созданы!

    var allMembers = [hostGang.id].concat(mergedIds);
    var newClan = {
      id: tpl.id, ico: tpl.ico, color: tpl.color, name: tpl.name,
      leader: hostGang.leader + " (Глава Союза Трёх)",
      members: allMembers, formedDay: s.day
    };
    m.dynamicClans.push(newClan);
    allMembers.forEach(function(gid) { m.gangClanOverride[gid] = tpl.id; });

    // Усиливаем флагманскую банду нового Клана!
    if (m.gangStats[hostGang.id]) {
      m.gangStats[hostGang.id].level = Math.min(10, Math.max(6, (m.gangStats[hostGang.id].level || hostGang.lv) + 2));
      m.gangStats[hostGang.id].members = Math.min(48, (m.gangStats[hostGang.id].members || hostGang.members) + 10);
    }

    this.syncDynamicClansToData(s);

    var birthMsg = "Д" + s.day + ": 🔥 ТРИ БАНДЫ ОБЪЕДИНИЛИСЬ! В Сеуле родился новый " + tpl.ico + " " + tpl.name + "!";
    m.lastWarFeed.unshift(birthMsg);
    SL.core.state.addLog("bad", "🔥 [РОЖДЕНИЕ НОВОГО КЛАНА!] " + birthMsg + " Открой окно «🐉 Великие Кланы», чтобы увидеть новый Клан!");
    if (SL.core.notify) {
      SL.core.notify.push({
        tag: "РОДИЛСЯ НОВЫЙ КЛАН!", ico: tpl.ico, tone: "danger",
        title: tpl.name + " вышел на карту Сеула!",
        text: "Три объединённые банды создали новый Великий Клан! Он уже доступен в дипломатии Кланов!",
        action: "empire"
      });
    }
    if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
  }
};

// ==========================================
// 5. ПОДКЛЮЧЕНИЕ ВСЕХ ФИКСОВ ЛОГИКИ И НОВЫХ МЕХАНИК (v1.2.0)
// ==========================================
(function() {
  // === ФИКС 1: ОТКЛЮЧАЕМ ФАНТОМНЫЕ СОБЫТИЯ СТАРОЙ 8-РАЙОННОЙ КАРТЫ + ЛИМИТ 24 РАЙОНОВ ===
  if (SL.core.gangsV2) {
    // Старые 8-районные события больше не тикают и не воруют -₩80 000!
    SL.core.gangsV2.tickMapEvents = function(s) {
      if (s && s.gangState) s.gangState.mapEvents = [];
    };

    // Лимит районов по 10 уровням банды теперь соответствует 24-районной карте (2..24)!
    var origLvCfg120 = SL.core.gangsV2.getLevelCfg;
    SL.core.gangsV2.getLevelCfg = function(lv) {
      var cfg = Object.assign({}, origLvCfg120.call(this, lv));
      var l = Math.max(1, Math.min(10, lv || 1));
      var distCaps24 = [0, 2, 4, 6, 9, 12, 15, 18, 20, 22, 24];
      cfg.maxDistricts = distCaps24[l];
      return cfg;
    };
  }

  // === ФИКС 2: БЛОКИРУЕМ ЛЮБЫЕ СТАРЫЕ ДИВЕРСИИ/ПРОВОКАЦИИ НА УЖЕ ЗАХВАЧЕННЫХ ТОЧКАХ! ===
  if (SL.core.gangs) {
    ["sabotageDistrict", "provokeDistrict", "doDistrictAction", "districtAction", "runDistrictOp", "attackDistrictPatrol"].forEach(function(fn) {
      if (typeof SL.core.gangs[fn] === "function") {
        var origFn = SL.core.gangs[fn];
        SL.core.gangs[fn] = function(distId) {
          var s = SL.core.state.run;
          if (s && s.gangState && s.gangState.districts && s.gangState.districts[distId] && s.gangState.districts[distId].owned) {
            SL.ui.toast("👑 Эта точка уже под твоим контролем — диверсия на свой район невозможна!", "warn");
            return;
          }
          if (s && s.seoulMap24 && s.seoulMap24.owners && s.seoulMap24.owners[distId] === "player") {
            SL.ui.toast("👑 Этот район уже твой — диверсия на свою территорию невозможна!", "warn");
            return;
          }
          return origFn.apply(this, arguments);
        };
      }
    });
  }

  // Дополнительно чистим DOM на случай старых кнопок «диверсия / провокация» внутри карточки уже захваченной точки!
  document.addEventListener("click", function(ev) {
    var btn = ev.target ? ev.target.closest("button") : null;
    if (!btn) return;
    var txt = (btn.textContent || "").trim();
    if (!/устроить диверси|провокаци|саботаж/i.test(txt)) return;
    var card = btn.closest(".district-card, .card");
    if (card && (card.classList.contains("dist-owned") || /ТВОЙ РАЙОН|КОНТРОЛЬ ТВОЕЙ БАНДЫ/i.test(card.textContent || ""))) {
      ev.preventDefault();
      ev.stopPropagation();
      SL.ui.toast("👑 Этот район уже захвачен тобой — диверсия против своей точки отключена!", "warn");
    }
  }, true);

  // === ФИКС 3: НЕЛЬЗЯ АТАКОВАТЬ СОЮЗНИКА КЛАНА-ПОКРОВИТЕЛЯ ИЛИ БАНДУ С ПАКТОМ + УЧЁТ ЛИМИТА РАЙОНОВ ===
  if (SL.core.seoulMap) {
    var origGetG120 = SL.core.seoulMap.getGangById;
    SL.core.seoulMap.getGangById = function(id) {
      var base = origGetG120.call(this, id);
      var s = SL.core.state.run;
      if (base && id !== "player" && s && s.seoulMap24) {
        var copy = Object.assign({}, base);
        if (s.seoulMap24.gangClanOverride && s.seoulMap24.gangClanOverride[id]) {
          copy.clan = s.seoulMap24.gangClanOverride[id];
        }
        return copy;
      }
      return base;
    };

    var origCanAtk120 = SL.core.seoulMap.canPlayerAttackDistrict;
    SL.core.seoulMap.canPlayerAttackDistrict = function(s, distId) {
      var res = origCanAtk120.call(this, s, distId);
      if (!res.ok) return res;
      var ownerId = s.seoulMap24.owners[distId];
      var owner = this.getGangById(ownerId);
      // 1. Проверка союзника твоего Клана-Покровителя!
      if (owner && owner.clan && s.clanState && s.clanState.patronId === owner.clan) {
        return { ok: false, reason: "Союзник твоего Клана-Покровителя! Сначала разорви союз в окне Кланов." };
      }
      // 2. Проверка активного Пакта о ненападении!
      if (SL.core.gangWar100 && SL.core.gangWar100.hasPactWith(s, ownerId)) {
        var expD = s.gangWar100.pacts[ownerId];
        return { ok: false, reason: "Действует Пакт о ненападении до Дня " + expD + "!" };
      }
      return res;
    };

    // === СУДЬБА ВЫБИТОЙ БАНДЫ (УНИЧТОЖИТЬ vs ОТПУСТИТЬ) ПОСЛЕ ЗАХВАТА ЕЁ ПОСЛЕДНЕГО РАЙОНА! ===
    var origMapVic120 = SL.core.seoulMap.onMapWarVictory;
    SL.core.seoulMap.onMapWarVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var distId = c ? c.mapDistId : null;
      var prevOwner = c ? c.mapPrevOwner : null;
      var d = distId ? this.getDistrictById(distId) : null;
      var ret = origMapVic120.call(this);
      if (s && prevOwner && prevOwner !== "player") {
        var left = this.getGangDistricts(s, prevOwner).length;
        if (left === 0) {
          setTimeout(function() {
            SL.core.worldV120.openEliminatedGangFateModal(prevOwner, d ? d.name : "");
          }, 260);
        }
      }
      return ret;
    };

    // === ОБНОВЛЯЕМ ОТОБРАЖЕНИЕ КАРТЫ СЕУЛА: БЕЙДЖИ ГАРНИЗОНОВ, КНОПКА «🛡️ ГАРНИЗОН», БЕЙДЖИ СОЮЗОВ И НОВЫХ КЛАНОВ! ===
    var origRenderMap120 = SL.core.seoulMap.renderSeoulMegaMap;
    SL.core.seoulMap.renderSeoulMegaMap = function(s) {
      SL.core.worldV120.ensureFields(s);
      var html = origRenderMap120.call(this, s);
      var m = s.seoulMap24;
      var self = this;

      // 1. На вкладке «20 Банд» показываем статус (Уничтожена / Отпущена / В союзе / Новый Клан)!
      if (this._filter === "gangs20") {
        SL.data.seoulGangs20.forEach(function(g) {
          var fate = m.gangFate[g.id];
          var unionArr = m.gangUnions[g.id] || [];
          var dynClanId = m.gangClanOverride[g.id];
          var dynClan = dynClanId ? SL.data.greatClans[dynClanId] : null;
          if (fate === "released") {
            html = html.replace('<b>' + g.ico + ' ' + g.name + '</b>', '<b>' + g.ico + ' ' + g.name + '</b> <span class="union-badge">🏃 Отпущена (ищет союз)</span>');
          } else if (fate === "merged") {
            html = html.replace('<b>' + g.ico + ' ' + g.name + '</b>', '<b>' + g.ico + ' ' + g.name + '</b> <span class="union-badge">🤝 Влилась в союз</span>');
          } else if (unionArr.length > 0) {
            html = html.replace('<b>' + g.ico + ' ' + g.name + '</b>', '<b>' + g.ico + ' ' + g.name + '</b> <span class="union-badge">' + (dynClan ? (dynClan.ico + ' НОВЫЙ КЛАН!') : ('🤝 Союз ' + (1 + unionArr.length) + ' банд')) + '</span>');
          }
        });
        return html;
      }

      // 2. Добавляем бейджи гарнизона прямо на узлы захваченных точек на карте!
      SL.data.seoulDistricts24.forEach(function(d) {
        if (m.owners[d.id] !== "player") return;
        var g = SL.core.worldV120.getDistrictGarrison(s, d.id);
        var tot = (g.fighters || 0) + (g.npcs ? g.npcs.length : 0);
        if (tot > 0) {
          var marker = 'onclick="SL.core.seoulMap.selectDist(\'' + d.id + '\')">';
          html = html.replace(marker, marker + '<span class="sm-garr-badge">🛡️' + tot + '</span>');
        }
      });

      // 3. В карточку выбранного СВОЕГО района вставляем панель «🛡️ Гарнизон точки (NPC + Боевики)»!
      var selId = this._selectedDist;
      if (selId && m.owners[selId] === "player") {
        var garr = SL.core.worldV120.getDistrictGarrison(s, selId);
        var gb = SL.core.worldV120.calcGarrisonBonus(s, selId);
        var npcChips = (garr.npcs || []).map(function(nid) {
          var info = SL.core.worldV120.getGangNpcInfo(nid);
          return '<span class="garr-npc-chip">👤 ' + (info ? info.name.split(" ")[0] : "NPC") + ' [' + (info ? info.rank : "C") + ']</span>';
        }).join("");
        var garrPanel =
          '<div class="garr-box">' +
            '<div class="row-between"><b>🛡️ Гарнизон точки (+' + gb.defBonus + '% защиты)</b><span>🔫 ' + garr.fighters + ' боевик. • 👥 ' + garr.npcs.length + '/4 NPC</span></div>' +
            (npcChips ? '<div class="garr-pill-row">' + npcChips + '</div>' : '<div class="txt-dim" style="font-size:10.5px;">Назначь NPC-одиночек и перебрось боевиков для обороны точки!</div>') +
            '<button class="btn btn-success-ui" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.worldV120.openDistrictGarrisonModal(\'' + selId + '\')">🛡️ Управлять гарнизоном (NPC и боевики) ▸</button>' +
          '</div>';
        var fortPos = html.indexOf('SL.core.turfAI.fortifyDistrict');
        if (fortPos !== -1) {
          var endBtn = html.indexOf('</button>', fortPos);
          if (endBtn !== -1) html = html.slice(0, endBtn + 9) + garrPanel + html.slice(endBtn + 9);
        }
      }

      // 4. В баннер ШТУРМА района игрока добавляем кнопку «🤖 Отбить гарнизоном» (если есть гарнизон)!
      if (m.pendingDefense) {
        var pd = m.pendingDefense;
        var gbP = SL.core.worldV120.calcGarrisonBonus(s, pd.targetDistId);
        if (gbP.fighters > 0 || gbP.npcCount > 0) {
          var atkG = SL.core.turfAI ? SL.core.turfAI.getLiveGangData(s, pd.attackerId) : SL.core.seoulMap.getGangById(pd.attackerId);
          var baseD = m.defense[pd.targetDistId] || 70;
          var myP = gbP.powerScore + Math.round(baseD * 0.65);
          var enP = atkG ? (atkG.lv * 26 + atkG.members * 3.5) : 160;
          var ch = Math.max(15, Math.min(95, Math.round(50 + (myP - enP) * 0.45)));
          var autoBtn = '<button class="btn btn-success-ui" style="min-height:40px;padding:6px;font-size:12px;" onclick="SL.core.worldV120.autoDefendWithGarrison()">🤖 Отбить атаку гарнизоном (🛡️' + (gbP.fighters + gbP.npcCount) + ' • шанс ' + ch + '%)</button>';
          var defPos = html.indexOf('SL.core.turfAI.payOffDefense()');
          if (defPos !== -1) {
            var closeGrid = html.indexOf('</div>', defPos);
            if (closeGrid !== -1) html = html.slice(0, closeGrid + 6) + autoBtn + html.slice(closeGrid + 6);
          }
        }
      }

      return html;
    };
  }

  // === ГАРНИЗОННЫЕ NPC И БОЕВИКИ ПОМОГАЮТ В БОЮ ЗАЩИТЫ ТОЧКИ! ===
  if (SL.core.turfAI && SL.core.turfAI.startDefenseBattle) {
    var origDefBat120 = SL.core.turfAI.startDefenseBattle;
    SL.core.turfAI.startDefenseBattle = function() {
      var s = SL.core.state.run;
      var pd = (s && s.seoulMap24) ? s.seoulMap24.pendingDefense : null;
      var ret = origDefBat120.call(this);
      if (s && pd && s.combat && s.combat.isSeoulDefenseWar && s.currentGate) {
        var garr = SL.core.worldV120.getDistrictGarrison(s, pd.targetDistId);
        var gb = SL.core.worldV120.calcGarrisonBonus(s, pd.targetDistId);
        if (gb.defBonus > 0 && s.combat.enemy) {
          var extraCut = Math.min(0.35, gb.defBonus / 320);
          s.combat.enemy.hp = Math.round(s.combat.enemy.hp * (1 - extraCut));
          s.combat.enemy.maxHp = s.combat.enemy.hp;
          s.combat.enemy.atk = Math.round(s.combat.enemy.atk * (1 - extraCut * 0.7));
          s.combat.log.push({ type: "good", text: "🛡️ [ГАРНИЗОН ТОЧКИ] Твои защитники (" + garr.fighters + " боевиков, " + garr.npcs.length + " NPC) дополнительно ослабили врага на -" + Math.round(extraCut * 100) + "%!" });
        }
        // Добавляем гарнизонных NPC прямо в отряд боя обороны (приоритетно!)
        if (!Array.isArray(s.currentGate.raidSquad)) s.currentGate.raidSquad = [];
        (garr.npcs || []).forEach(function(nid) {
          if (s.currentGate.raidSquad.some(function(u) { return u.id === nid; })) return;
          var info = SL.core.worldV120.getGangNpcInfo(nid);
          if (info && s.currentGate.raidSquad.length < 6) {
            s.currentGate.raidSquad.unshift({
              id: info.id, name: "🛡️ " + info.name, rank: info.rank || "C", role: "Гарнизон точки",
              roleKey: info.roleKey || "fighter", hp: info.hp || 800, maxHp: info.hp || 800,
              atk: info.atk || 90, def: info.def || 40, crit: 18, lootShare: 0, isRandom: false, alive: true, fled: false
            });
          }
        });
      }
      return ret;
    };
  }

  // === ФИКС 4: ЗАПРЕТ ДИВЕРСИЙ/ШПИОНАЖА НА СОЮЗНИКОВ КЛАНА И ПАКТОВ В ШТАБЕ ВОЙНЫ (gangWar100) ===
  if (SL.core.gangWar100) {
    var origExecOp120 = SL.core.gangWar100.execOp;
    SL.core.gangWar100.execOp = function(opId, targetGid) {
      var s = SL.core.state.run;
      var hostileOps = ["spy_mole", "sab_depot", "sab_bridge", "bribe_capo", "bribe_poach", "dip_incite", "dip_ultimatum"];
      if (s && hostileOps.indexOf(opId) !== -1) {
        var gid = targetGid || this._targetGang;
        if (gid === "player") { SL.ui.toast("🚫 Нельзя проводить диверсии против собственной банды!", "danger"); return; }
        var gObj = SL.core.seoulMap ? SL.core.seoulMap.getGangById(gid) : null;
        if (!gObj || SL.core.seoulMap.getGangDistricts(s, gid).length === 0) {
          SL.ui.toast("🚫 У этой банды нет районов на карте — цель недоступна!", "warn");
          return;
        }
        if (gObj.clan && s.clanState && s.clanState.patronId === gObj.clan) {
          SL.ui.toast("🤝 «" + gObj.name + "» — союзник твоего Клана-Покровителя! Диверсия запрещена.", "warn");
          return;
        }
        if (this.hasPactWith(s, gid)) {
          SL.ui.toast("🤝 С «" + gObj.name + "» действует Пакт о ненападении! Диверсия запрещена до окончания пакта.", "warn");
          return;
        }
      }
      return origExecOp120.call(this, opId, targetGid);
    };
  }

  // === ФИКС 5: ОБНОВЛЯЕМ ОКНО «🐉 ВЕЛИКИЕ КЛАНЫ» ЧТОБЫ ПОКАЗЫВАТЬ ВСЕ ДИНАМИЧЕСКИЕ НОВЫЕ КЛАНЫ! ===
  if (SL.core.greatClansCore && SL.core.greatClansCore.openClansModal) {
    SL.core.greatClansCore.openClansModal = function() {
      var s = SL.core.state.run;
      if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Великие Кланы")) return;
      this.ensureFields(s);
      SL.core.worldV120.ensureFields(s);
      var cs = s.clanState;
      var rIdx = SL.core.balance100 ? SL.core.balance100.rankIdxSafe(s.rank || "E") : 0;
      var tribCost = Math.round((320000 + rIdx * 380000) / 10000) * 10000;
      var myDists = SL.core.seoulMap ? SL.core.seoulMap.getPlayerDistrictCount(s) : 0;
      var self = this;

      var clanIds = Object.keys(this.CLANS);
      var cards = clanIds.map(function(cid) {
        var cl = self.CLANS[cid];
        var rep = cs.rep[cid] || 0;
        var isPat = cs.patronId === cid;
        var isEn = cs.enemyId === cid;
        var trialDone = !!(cs.trialPassed && cs.trialPassed[cid]);
        var repPct = Math.max(0, Math.min(100, rep));
        var cdTask = Math.max(0, 2 - (s.day - (cs.lastTaskDay[cid] || -99)));
        var cdTrib = Math.max(0, 3 - (s.day - (cs.lastTributeDay[cid] || -99)));
        var perksHtml = cl.perks.map(function(p) { return '<div class="clan-perk-pill">✦ ' + p + '</div>'; }).join("");

        var actionsHtml = "";
        if (isPat) {
          actionsHtml =
            '<div class="txt-success" style="font-size:12px;font-weight:900;">👑 Ты находишься под защитой этого Клана! Элитные бойцы Клана дерутся за тебя!</div>' +
            '<button class="btn btn-ghost" style="min-height:36px;padding:5px;font-size:11px;" onclick="SL.core.greatClansCore.leavePatronage()">🏴 Разорвать союз с Кланом</button>';
        } else if (isEn) {
          actionsHtml = '<div class="txt-danger" style="font-size:12px;font-weight:900;">☠️ КРОВНАЯ ВРАЖДА! Захватывай их районы за ×2 трофеев и +150 🪙!</div>';
        } else {
          actionsHtml =
            '<div class="grid-2">' +
              '<button class="btn btn-gold" style="min-height:40px;padding:6px;font-size:11px;" ' + (cdTrib > 0 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.payClanTribute(\'' + cid + '\')">💰 Дань (-₩' + Math.round(tribCost / 1000) + 'к → +8)' + (cdTrib > 0 ? (' [' + cdTrib + 'д]') : '') + '</button>' +
              '<button class="btn btn-primary" style="min-height:40px;padding:6px;font-size:11px;" ' + (cdTrib > 0 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.donateClanStones(\'' + cid + '\')">💎 15 камней → +12</button>' +
            '</div>' +
            '<button class="btn btn-danger" style="min-height:42px;padding:7px;font-size:12px;" ' + (cdTask > 0 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.startClanMissionBattle(\'' + cid + '\',false)">⚔️ Заказная зачистка врага Клана (+16 Уваж.)' + (cdTask > 0 ? (' • через ' + cdTask + 'д') : '') + '</button>' +
            (!trialDone
              ? '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:12px;" ' + (rep < 75 || myDists < 2 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.startClanMissionBattle(\'' + cid + '\',true)">' +
                  (rep < 75 ? ("🔒 Испытание Крови (нужно 75 Уваж., сейчас " + rep + ")") : (myDists < 2 ? "🔒 Испытание Крови (нужно ≥ 2 района)" : "🔥 ПРОЙТИ ИСПЫТАНИЕ КРОВИ (Бой 1 на 1!)")) +
                '</button>'
              : '<button class="btn btn-success-ui" style="min-height:46px;font-size:13px;" ' + (rep < 90 ? "disabled" : "") + ' onclick="SL.core.greatClansCore.acceptPatronage(\'' + cid + '\')">👑 ПРИНЯТЬ ПОКРОВИТЕЛЬСТВО КЛАНА!</button>');
        }

        return '<div class="clan-card-box ' + (cid === "clan_fox" ? "clan-fox" : (cl.isDynamic ? "clan-dynamic" : "")) + ' ' + (isPat ? "clan-patron" : "") + ' ' + (isEn ? "clan-enemy" : "") + '">' +
          '<div class="row-between"><b style="font-size:14px;">' + cl.ico + ' ' + cl.name + (cl.isDynamic ? ' <span class="union-badge">НОВЫЙ!</span>' : '') + '</b><span class="pill ' + (isPat ? "pill-gold" : (isEn ? "pill-danger" : "")) + '">' + self.getRepTierLabel(rep, isPat, isEn) + '</span></div>' +
          '<div style="font-size:11.5px;color:#fde68a;">Лидер: <b>' + cl.boss + '</b></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + cl.lore + '</div>' +
          '<div><div class="row-between" style="font-size:11px;font-weight:800;"><span>Уважение Клана</span><span>' + rep + ' / 100</span></div><div class="bar-wrap" style="height:7px;"><div class="bar-fill clan-rep-bar" style="width:' + repPct + '%"></div></div></div>' +
          '<div>' + perksHtml + '</div>' +
          actionsHtml +
        '</div>';
      }).join("");

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🐉 ВЕЛИКИЕ ПОДПОЛЬНЫЕ КЛАНЫ (' + clanIds.length + ') ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card txt-dim" style="font-size:11.5px;">Заслужи <b>75+ Уважения</b>, держи <b>≥ 2 района</b> и пройди <b>Испытание Крови</b>! Если ты отпускаешь выбитые банды и <b>3 банды объединяются</b> — в Сеуле рождается новый Клан!</div>' +
          '<div class="stack" style="gap:9px;">' + cards + '</div>' +
        '</div>'
      );
    };
  }

  // === ФИКС 6: ПОЛНЫЙ СБРОС ПРИ РОСПУСКЕ БАНДЫ (24 КАРТА + ГАРНИЗОНЫ + КЛАН + БАФФЫ) ===
  if (SL.core.pathTrain110 && SL.core.pathTrain110.confirmDisbandGang) {
    var origDisband120 = SL.core.pathTrain110.confirmDisbandGang;
    SL.core.pathTrain110.confirmDisbandGang = function() {
      var s = SL.core.state.run;
      if (s && s.seoulMap24) {
        SL.data.seoulDistricts24.forEach(function(d) {
          if (s.seoulMap24.owners[d.id] === "player") {
            // Возвращаем исходной (или любой живой) банде
            var targetG = d.startOwner;
            if (s.seoulMap24.gangFate && s.seoulMap24.gangFate[targetG] === "destroyed") {
              var anyAlive = SL.data.seoulGangs20.find(function(x) { return !s.seoulMap24.gangFate || s.seoulMap24.gangFate[x.id] !== "destroyed"; });
              if (anyAlive) targetG = anyAlive.id;
            }
            s.seoulMap24.owners[d.id] = targetG;
            s.seoulMap24.defense[d.id] = 65;
          }
        });
        s.seoulMap24.garrisons = {};
        s.seoulMap24.pendingDefense = null;
        s.seoulMap24.pendingFate = null;
      }
      if (s && s.clanState) {
        s.clanState.patronId = null;
        s.clanState.enemyId = null;
      }
      if (s && s.gangWar100) {
        s.gangWar100.buffs = { atkDays: 0, critDays: 0, mobNext: false, shieldNext: false, blackoutNext: false, armyBonusDays: 0 };
        s.gangWar100.pacts = {};
      }
      return origDisband120.call(this);
    };
  }

  // === ФИКС 7: ОХРАНА БИЗНЕСОВ НПС — UI, БОНУС ДОХОДА (+6%/NPC) И АНТИ-НАЛЁТ! ===
  if (SL.core.empire) {
    if (SL.core.empire.calcBizDailyIncome) {
      var origBizInc120 = SL.core.empire.calcBizDailyIncome;
      SL.core.empire.calcBizDailyIncome = function(s, biz) {
        var res = origBizInc120.call(this, s, biz);
        if (s && biz && biz.id) {
          var gCnt = SL.core.worldV120.getBizGuardsFor(s, biz.id).length;
          if (gCnt > 0 && res) {
            var mult = 1 + gCnt * 0.06;
            if (typeof res === "number") return Math.round(res * mult);
            if (typeof res.won === "number") res.won = Math.round(res.won * mult);
          }
        }
        return res;
      };
    }

    if (SL.core.empire.renderEmpireTab) {
      var origRenderEmp120 = SL.core.empire.renderEmpireTab;
      SL.core.empire.renderEmpireTab = function() {
        var html = origRenderEmp120.call(this);
        var s = SL.core.state.run;
        if (!s || this._view !== "light") return html;
        SL.core.worldV120.ensureFields(s);
        var totalGuarded = Object.keys(s.empire.bizGuards || {}).reduce(function(acc, k) { return acc + (s.empire.bizGuards[k] ? s.empire.bizGuards[k].length : 0); }, 0);
        var guardBtn = '<button class="btn btn-primary" style="min-height:44px;font-size:12.5px;" onclick="SL.core.worldV120.openBizGuardModal()">🛡️ Охрана Бизнесов НПС (Расставить на точки • ' + totalGuarded + ' на постах) ▸</button>';
        var pos = html.indexOf("SL.core.biz2.openHubModal()");
        if (pos !== -1) {
          var endB = html.indexOf("</button>", pos);
          if (endB !== -1) html = html.slice(0, endB + 9) + guardBtn + html.slice(endB + 9);
        }
        return html;
      };
    }
  }

  // === ФИКС 8: ЛОГИКА ТЮРЬМЫ, БАНКА (КАП 2 ЭКСТРЕННЫЕ ССУДЫ), АССОЦИАЦИИ И КОНФЛИКТА КОРПОРАЦИИ С БАНДОЙ ===
  if (SL.core.bankPlus && SL.core.bankPlus.takeLoan) {
    var origLoan120 = SL.core.bankPlus.takeLoan;
    SL.core.bankPlus.takeLoan = function(offerId, closeAfter) {
      var s = SL.core.state.run;
      if (s && offerId === "ln_emerg") {
        this.ensureFields(s);
        var emCnt = (s.bankPlusState.loans || []).filter(function(l) { return l.principal <= 50000; }).length;
        if (emCnt >= 2) {
          SL.ui.toast("🆘 Лимит: максимум 2 активные экстренные ссуды! Погаси или возьми стандартный кредит.", "warn");
          return;
        }
      }
      return origLoan120.call(this, offerId, closeAfter);
    };
  }

  if (SL.core.biz2) {
    ["openHubModal", "buyStock", "sellStock", "completeTender", "corpWarAction", "startResearch", "craftRdItem"].forEach(function(fn) {
      if (typeof SL.core.biz2[fn] === "function") {
        var origB2 = SL.core.biz2[fn];
        SL.core.biz2[fn] = function() {
          var s = SL.core.state.run;
          if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Корпорация 2.0")) return;
          if (s && SL.core.pathTrain110 && SL.core.pathTrain110.hasGang(s)) {
            SL.ui.toast("🚫 Корпорация 2.0 недоступна главарям банд — выбери Светлую сторону!", "danger");
            return;
          }
          return origB2.apply(this, arguments);
        };
      }
    });
  }

  // Боевые баффы Корпорации 2.0 не работают, если у игрока нет легального бизнеса (или есть банда!)
  var origCalc120 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var s = SL.core.state.run;
    var savedStim = 0;
    if (s && s.gangState && s.gangState.created && s.biz2State && s.biz2State.buffs) {
      savedStim = s.biz2State.buffs.stimDays || 0;
      s.biz2State.buffs.stimDays = 0;
    }
    var out = origCalc120.call(this, opts);
    if (s && savedStim > 0 && s.biz2State && s.biz2State.buffs) s.biz2State.buffs.stimDays = savedStim;
    return out;
  };

  // Заморозка обороны районов в Тюрьме + авто-сброс Розыска при падении обеих Ассоциаций + тик объединения отпущенных банд!
  var origMig120 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig120.call(this, raw);
    SL.core.worldV120.ensureFields(s);
    s.version = "1.2.0";
    return s;
  };

  var origNewDay120 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var sPre = SL.core.state.run;
    // Если игрок в Тюрьме — замораживаем срок pendingDefense, чтобы район не отобрали пока сидишь!
    if (sPre && SL.core.prison && SL.core.prison.isInPrison(sPre) && sPre.seoulMap24 && sPre.seoulMap24.pendingDefense) {
      sPre.seoulMap24.pendingDefense.dueDay += 1;
    }
    origNewDay120.call(this);
    var s = SL.core.state.run;
    if (!s || SL.core.state.screen === "defeat") return;

    SL.core.worldV120.ensureFields(s);

    // Если обе Ассоциации уничтожены — обнуляем остаточный Розыск и штраф!
    if (SL.core.assoc && !SL.core.assoc.getActiveOrg(s) && s.assocState) {
      s.assocState.wantedLevel = 0;
      s.assocState.unpaidFine = 0;
    }

    // Авто-отбитие мелких налётов на защищённые NPC бизнесы (чистим случайные дебаффы налётов если 2 охранника!)
    if (s.empire && Array.isArray(s.empire.businesses)) {
      s.empire.businesses.forEach(function(b) {
        var guards = SL.core.worldV120.getBizGuardsFor(s, b.id);
        if (guards.length >= 2 && b.debuffDays > 0) {
          b.debuffDays = 0;
          SL.core.state.addLog("good", "🛡️ [ОХРАНА БИЗНЕСА] Твои NPC-охранники на «" + (b.name || b.id) + "» мгновенно пресекли попытку саботажа!");
        }
      });
    }

    // Объединение отпущенных банд и рождение новых Кланов!
    SL.core.worldV120.tickReleasedMergesAndNewClans(s);
  };

  // Версия v1.2.0 на Титульном экране
  var origViewTitle120 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle120.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.2.0 • Аудит Мира, Гарнизоны Точек/Бизнесов и Рождение Новых Кланов"
    );
  };
})();
