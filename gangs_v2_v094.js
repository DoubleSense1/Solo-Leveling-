window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 5 (v0.9.4): БАНДЫ 2.0 — ФИНАЛ ОБНОВЛЕНИЯ
// 1. ПРОКАЧКА БАНДЫ (10 УРОВНЕЙ):
//    От уровня банды (1..10) зависит лимит боевиков (6..45), именных NPC (1..6)
//    и максимум подконтрольных районов (1..8)!
// 2. ИНТЕРАКТИВНАЯ ТАКТИЧЕСКАЯ КАРТА 8 РАЙОНОВ СЕУЛА:
//    Кликабельная карта с рекой Хан, дорогами, статусами районов и ЖИВЫМИ
//    СОБЫТИЯМИ раз в 1–2 дня (стычки врагов, конвои, прощупывание границ, схроны, передел крыши)!
// 3. ВЫБОР ПОСЛЕ ПОБЕДЫ В PVP И ВОЙНАХ БАНД:
//    «☠️ Добить (Убить персонажа)» или «💰 Оставить в живых и ограбить»!
// 4. ЗАСАДА НА ЗЕВАК У ВРАТ (3–4 ЧЛЕНА БАНДЫ, РАЗ В 7 ДНЕЙ):
//    Запускается из вкладки банды — собираешь 3–4 своих бойцов, заманиваешь зевак
//    перед Вратами D/C/B/A, грабишь и убиваешь внутри!
// 5. СИСТЕМА КАРМЫ У NPC:
//    У каждого охотника есть своя Карма (-90..+90). NPC с положительной кармой (> 0)
//    отказываются вступать в банду! Тёмных и нейтральных можно вербовать в состав банды!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.4";
}

SL.core.gangsV2 = {
  // 10 уровней банды: от уровня зависят лимиты людей и районов!
  LEVELS: [
    { lv: 1,  title: "Уличная шайка",       maxFighters: 6,  maxNamed: 1, maxDistricts: 1, upWon: 180000,   upGold: 0,    incPct: 0  },
    { lv: 2,  title: "Ночная банда",        maxFighters: 10, maxNamed: 2, maxDistricts: 2, upWon: 380000,   upGold: 120,  incPct: 4  },
    { lv: 3,  title: "Квартальная бригада", maxFighters: 14, maxNamed: 2, maxDistricts: 3, upWon: 720000,   upGold: 260,  incPct: 8  },
    { lv: 4,  title: "Боевой картель",      maxFighters: 18, maxNamed: 3, maxDistricts: 4, upWon: 1250000,  upGold: 450,  incPct: 12 },
    { lv: 5,  title: "Синдикат Сеула",      maxFighters: 22, maxNamed: 3, maxDistricts: 5, upWon: 2100000,  upGold: 700,  incPct: 16 },
    { lv: 6,  title: "Теневое Братство",    maxFighters: 26, maxNamed: 4, maxDistricts: 5, upWon: 3400000,  upGold: 1050, incPct: 20 },
    { lv: 7,  title: "Кровавый Альянс",     maxFighters: 30, maxNamed: 4, maxDistricts: 6, upWon: 5200000,  upGold: 1500, incPct: 24 },
    { lv: 8,  title: "Ночная Династия",     maxFighters: 34, maxNamed: 5, maxDistricts: 7, upWon: 7800000,  upGold: 2100, incPct: 28 },
    { lv: 9,  title: "Владыки Подполья",    maxFighters: 38, maxNamed: 5, maxDistricts: 7, upWon: 11500000, upGold: 3000, incPct: 32 },
    { lv: 10, title: "Империя Теней (MAX)", maxFighters: 45, maxNamed: 6, maxDistricts: 8, upWon: 0,        upGold: 0,    incPct: 40 }
  ],

  // Координаты 8 районов на интерактивной карте Сеула (%)
  MAP_POS: {
    dist_incheon: { x: 15, y: 42, short: "Инчхон" },
    dist_hongdae: { x: 35, y: 24, short: "Хондэ" },
    dist_mapo:    { x: 38, y: 48, short: "Мапо" },
    dist_yeouido: { x: 46, y: 66, short: "Ёыйдо" },
    dist_itaewon: { x: 63, y: 31, short: "Итэвон" },
    dist_gangnam: { x: 69, y: 63, short: "Каннам" },
    dist_songpa:  { x: 86, y: 46, short: "Сонпа" },
    dist_suwon:   { x: 54, y: 86, short: "Сувон" }
  },

  _selectedDistId: "dist_hongdae",
  _pendingMercy: null,
  _npcFilter: "recruitable", // "recruitable" | "all"

  ensureFields: function(s) {
    if (!s) return;
    if (SL.core.gangs) SL.core.gangs.ensureFields(s);
    var g = s.gangState;
    if (!g) return;
    if (typeof g.level !== "number" || g.level < 1) g.level = 1;
    if (!Array.isArray(g.namedMembers)) g.namedMembers = []; // [ hunterId, ... ]
    if (typeof g.lastGateAmbushDay !== "number") g.lastGateAmbushDay = -99;
    if (!Array.isArray(g.mapEvents)) g.mapEvents = []; // [{ uid, distId, kind, ico, title, desc, expiresDay, resolved }]
    if (typeof g.lastMapEventDay !== "number") g.lastMapEventDay = 0;

    // Авто-синхронизация уровня для старых сохранений, если районов/бойцов уже больше Ур.1
    var ownedCnt = this.getOwnedDistrictCount(s);
    while (g.level < 10) {
      var cfg = this.getLevelCfg(g.level);
      if (ownedCnt > cfg.maxDistricts || (g.fighters || 0) > cfg.maxFighters) g.level += 1;
      else break;
    }
  },

  getLevelCfg: function(lv) {
    var idx = Math.max(0, Math.min(9, (lv || 1) - 1));
    return this.LEVELS[idx];
  },

  getOwnedDistrictCount: function(s) {
    if (!s || !s.gangState || !s.gangState.districts) return 0;
    return Object.keys(s.gangState.districts).filter(function(k) {
      return s.gangState.districts[k] && s.gangState.districts[k].owned;
    }).length;
  },

  // === 1. ПРОКАЧКА УРОВНЯ БАНДЫ (1 -> 10) ===
  upgradeGangLevel: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    if (!g.created) return;
    if (g.level >= 10) { SL.ui.toast("Банда уже на максимальном 10 уровне!", "gold"); return; }

    var cur = this.getLevelCfg(g.level);
    if (s.won < cur.upWon) { SL.ui.toast("Нужно " + cur.upWon.toLocaleString("ru-RU") + " ₩!", "danger"); return; }
    if (s.gold < cur.upGold) { SL.ui.toast("Нужно " + cur.upGold + " 🪙 Золота Системы!", "danger"); return; }

    s.won -= cur.upWon;
    s.gold -= cur.upGold;
    g.level += 1;
    g.fear = Math.min(100, (g.fear || 0) + 6);
    var nxt = this.getLevelCfg(g.level);

    if (SL.core.audio) SL.core.audio.playSfx("level_up");
    SL.core.state.addLog("sys", "🏴 БАНДА «" + g.name + "» ПОВЫШЕНА ДО УР." + g.level + "/10 («" + nxt.title + "»)! Лимиты: " + nxt.maxFighters + " боевиков, " + nxt.maxNamed + " именных NPC, " + nxt.maxDistricts + " районов!");
    SL.ui.toast("⬆ Банда Ур." + g.level + ": до " + nxt.maxDistricts + " районов и " + nxt.maxFighters + " бойцов!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === 2. СИСТЕМА КАРМЫ У NPC (С ПОЛОЖИТЕЛЬНОЙ КАРМОЙ В БАНДУ НЕ ПОЙДУТ!) ===
  getNpcKarma: function(h) {
    if (!h) return 0;
    if (typeof h.karma === "number") return h.karma;
    var name = (h.name || "").toLowerCase();
    // Канонические светлые герои Solo Leveling
    if (/ча хэ ин|го ган хи|мин бён гю|пэк юн хо|чхве чон ин|ю джин хо|ли джу хи|у джин чхоль|сон джин|лю чжиган|леннарт/.test(name)) {
      return 65 + (name.length % 25);
    }
    // Канонические тёмные/жёсткие охотники
    if (/кан тхэ шик|хван дон су|хван дон сок|томас андре|кристофер/.test(name)) {
      return -55 - (name.length % 30);
    }

    var base = 0;
    if (h.traitKey === "honorable" || h.traitKey === "loyal") base = 42;
    else if (h.traitKey === "cautious" || h.traitKey === "tactical") base = 12;
    else if (h.traitKey === "greedy") base = -28;
    else if (h.traitKey === "ruthless" || h.traitKey === "bloodthirsty") base = -58;
    else base = -5;

    // Детерминированный разброс по id (-25..+25)
    var hash = 0, idStr = String(h.id || h.name || "x");
    for (var i = 0; i < idStr.length; i++) hash = (hash * 31 + idStr.charCodeAt(i)) % 997;
    var delta = (hash % 51) - 25;
    return Math.max(-95, Math.min(95, base + delta));
  },

  getNpcKarmaBadge: function(karma) {
    var sign = karma > 0 ? ("+" + karma) : String(karma);
    if (karma > 0) return '<span class="npc-karma-chip nk-good">☀️ ' + sign + ' Светлый</span>';
    if (karma >= -14) return '<span class="npc-karma-chip nk-neut">🐺 ' + sign + ' Нейтрал</span>';
    return '<span class="npc-karma-chip nk-dark">☠️ ' + sign + ' Тёмный</span>';
  },

  openNpcRecruitModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    var cfg = this.getLevelCfg(g.level);
    var self = this;

    // Убираем погибших из списка именных членов банды
    g.namedMembers = g.namedMembers.filter(function(hid) {
      return !(Array.isArray(s.deadHunters) && s.deadHunters.indexOf(hid) !== -1);
    });

    var aliveAll = (SL.data.hunters || []).map(function(h) {
      return SL.core.world ? SL.core.world.getHunterSnapshot(h) : h;
    }).filter(function(h) {
      return h && !h.isDead && h.id !== "kr_jinwoo";
    });

    var currentCards = g.namedMembers.map(function(hid) {
      var h = aliveAll.find(function(x) { return x.id === hid; });
      if (!h) return "";
      var nk = self.getNpcKarma(h);
      return '<div class="card card-violet row-between" style="padding:8px 10px;">' +
        '<div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.name + '</b> ' + self.getNpcKarmaBadge(nk) + '<div class="txt-dim" style="font-size:11px;">' + (h.role || "Боец") + ' • ⚡' + (h.power || 100) + ' • +8% дохода районов</div></div>' +
        '<button class="btn btn-ghost" style="width:auto;min-height:34px;padding:4px 8px;font-size:11px;" onclick="SL.core.gangsV2.kickGangNpc(\'' + h.id + '\')">Выгнать</button>' +
      '</div>';
    }).join("");

    var pool = aliveAll.filter(function(h) {
      if (g.namedMembers.indexOf(h.id) !== -1) return false;
      var nk = self.getNpcKarma(h);
      if (self._npcFilter === "recruitable") return nk <= 0;
      return true;
    }).slice(0, 18);

    var poolCards = pool.map(function(h) {
      var nk = self.getNpcKarma(h);
      var rIdx = SL.core.state.getRankIndex(h.officialRank || h.rank || "E");
      var cost = Math.round((85000 + rIdx * 145000) / 1000) * 1000;
      var refuses = nk > 0;
      return '<div class="card stack" style="gap:5px;padding:9px 10px;' + (refuses ? "opacity:0.72;" : "") + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.name + '</b></div>' + self.getNpcKarmaBadge(nk) + '</div>' +
        '<div class="txt-dim" style="font-size:11px;">' + (h.role || "Охотник") + ' • ⚡' + (h.power || 100) + ' • ' + (refuses ? '⛔ Положительная карма — в банду НЕ пойдёт!' : ('Готов войти в банду за ₩' + cost.toLocaleString("ru-RU"))) + '</div>' +
        '<button class="btn ' + (refuses ? "btn-ghost" : "btn-danger") + '" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.gangsV2.recruitGangNpc(\'' + h.id + '\',' + cost + ')">' +
          (refuses ? "⛔ Попытаться завербовать (Отказ: Светлая Карма)" : ("☠️ Принять в банду (-₩" + Math.round(cost / 1000) + "к)")) +
        '</button>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 👥 ВЕРБОВКА NPC В БАНДУ (' + g.namedMembers.length + '/' + cfg.maxNamed + ') ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card txt-dim" style="font-size:11.5px;">У каждого охотника есть своя <b>Карма</b>. <b>NPC с положительной кармой (&gt; 0) никогда не пойдут в банду!</b> Именные бойцы сражаются с тобой в войнах банд, засадах у Врат и дают <b>+8% к доходу всех районов</b>!</div>' +
        (currentCards ? '<div class="sys-title"><span>🏴 Твои именные бойцы банды</span></div><div class="stack" style="gap:5px;">' + currentCards + '</div>' : '') +
        '<div class="grid-2">' +
          '<button class="chip ' + (this._npcFilter === "recruitable" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangsV2._npcFilter=\'recruitable\';SL.core.gangsV2.openNpcRecruitModal()">☠️ Готовы в банду (≤ 0)</button>' +
          '<button class="chip ' + (this._npcFilter === "all" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangsV2._npcFilter=\'all\';SL.core.gangsV2.openNpcRecruitModal()">🌍 Все охотники</button>' +
        '</div>' +
        '<div class="stack" style="gap:6px;">' + poolCards + '</div>' +
      '</div>'
    );
  },

  recruitGangNpc: function(hunterId, cost) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState, cfg = this.getLevelCfg(g.level);
    var rawH = (SL.data.hunters || []).find(function(x) { return x.id === hunterId; });
    var h = rawH ? (SL.core.world ? SL.core.world.getHunterSnapshot(rawH) : rawH) : null;
    if (!h) return;

    var nk = this.getNpcKarma(h);
    if (nk > 0) {
      SL.ui.toast("☀️ " + h.name + " (Карма +" + nk + "): «Я не пачкаю руки криминалом! Ищи отбросов в другом месте!»", "danger");
      return;
    }
    if (g.namedMembers.length >= cfg.maxNamed) {
      SL.ui.toast("Лимит именных NPC банды Ур." + g.level + ": " + cfg.maxNamed + "/" + cfg.maxNamed + "! Повысь уровень банды!", "warn");
      return;
    }
    if (s.won < cost) { SL.ui.toast("Нужно ₩" + cost.toLocaleString("ru-RU") + "!", "danger"); return; }

    s.won -= cost;
    g.namedMembers.push(h.id);
    g.fear = Math.min(100, (g.fear || 0) + 5);
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.addLog("sys", "☠️ ВЕРБОВКА В БАНДУ: " + h.name + " [" + (h.officialRank || h.rank) + ", Карма " + nk + "] вступил в «" + g.name + "»!");
    SL.ui.toast("☠️ " + h.name + " теперь в твоей банде!", "gold");
    SL.core.state.saveRun();
    this.openNpcRecruitModal();
    SL.ui.render();
  },

  kickGangNpc: function(hunterId) {
    var s = SL.core.state.run;
    if (!s || !s.gangState) return;
    s.gangState.namedMembers = (s.gangState.namedMembers || []).filter(function(id) { return id !== hunterId; });
    SL.ui.toast("Боец исключён из банды.");
    SL.core.state.saveRun();
    this.openNpcRecruitModal();
    SL.ui.render();
  },

  // === 3. ЗАСАДА НА ЗЕВАК У ВРАТ (3-4 ЧЛЕНА БАНДЫ, РАЗ В 7 ДНЕЙ!) ===
  openGateAmbushModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    var totalAvail = (g.fighters || 0) + (g.namedMembers ? g.namedMembers.length : 0);
    var cdLeft = Math.max(0, 7 - (s.day - (g.lastGateAmbushDay || -99)));

    var tiers = [
      { rank: "D", lbl: "D-Врата • Зеваки D/C (×4)",  loot: "190к–310к ₩ + 45 🪙 + 5 💎" },
      { rank: "C", lbl: "C-Врата • Рейдеры C/B (×5)", loot: "420к–680к ₩ + 95 🪙 + 10 💎" },
      { rank: "B", lbl: "B-Врата • Богатые B/A (×5)", loot: "950к–1.5М ₩ + 185 🪙 + 18 💎 + 35% 🎁" },
      { rank: "A", lbl: "A-Врата • Элита A (×6)",     loot: "2.2М–3.6М ₩ + 360 🪙 + 32 💎 + 70% 🎁" }
    ];

    var canRun = (cdLeft === 0) && (totalAvail >= 3) && !s.currentGate;
    var rows = tiers.map(function(t) {
      return '<div class="card stack" style="gap:5px;padding:9px 10px;">' +
        '<div class="row-between"><b><span class="rank-badge rank-' + t.rank + '">' + t.rank + '</span> ' + t.lbl + '</b></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Добыча: <b class="txt-gold">' + t.loot + '</b></div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-danger" style="min-height:40px;padding:6px;font-size:12px;" ' + (canRun ? "" : "disabled") + ' onclick="SL.core.gangsV2.startGateAmbush(\'' + t.rank + '\',3)">☠️ Взять 3 бойцов</button>' +
          '<button class="btn btn-violet" style="min-height:40px;padding:6px;font-size:12px;" ' + (canRun && totalAvail >= 4 ? "" : "disabled") + ' onclick="SL.core.gangsV2.startGateAmbush(\'' + t.rank + '\',4)">🔥 Взять 4 бойцов</button>' +
        '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🕳️ ЗАСАДА НА ЗЕВАК У ВРАТ (РАЗ В 7 ДН.) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card txt-dim" style="font-size:12px;">Возьми <b>3–4 членов своей банды</b>, набери перед Вратами доверчивых зевак-охотников в «фиктивный рейд» — а внутри Врат окружи, <b>ограбь и убей их</b>!<br>' +
          'Доступно бойцов: <b>' + totalAvail + '</b> (нужно ≥ 3) • Кулдаун: <b class="' + (cdLeft === 0 ? "txt-success" : "txt-danger") + '">' + (cdLeft === 0 ? "ГОТОВО!" : ("через " + cdLeft + " дн.")) + '</b></div>' +
        rows +
      '</div>'
    );
  },

  startGateAmbush: function(rank, squadSize) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    var totalAvail = (g.fighters || 0) + (g.namedMembers ? g.namedMembers.length : 0);
    if (totalAvail < squadSize || (s.day - (g.lastGateAmbushDay || -99)) < 7) return;
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }

    g.lastGateAmbushDay = s.day;
    var rIdx = SL.core.state.getRankIndex(rank);
    var hpList = [520, 1100, 2600, 6200, 14500, 30000];
    var atkList = [45, 86, 165, 310, 560, 920];
    var eHp = hpList[rIdx] || 1100;
    var eAtk = atkList[rIdx] || 86;
    var cnt = 4 + Math.min(2, Math.floor(rIdx / 2));

    // Формируем штурмовую четвёрку из именных NPC банды + боевиков!
    var gangTeam = [];
    var myP = SL.core.state.getPowerRating();
    (g.namedMembers || []).slice(0, squadSize).forEach(function(hid) {
      var raw = (SL.data.hunters || []).find(function(x) { return x.id === hid; });
      var h = raw ? (SL.core.world ? SL.core.world.getHunterSnapshot(raw) : raw) : null;
      if (h && !h.isDead) {
        gangTeam.push({
          id: h.id, name: "☠️ " + h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey || "fighter",
          hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: 18, lootShare: 0, isRandom: false, alive: true, fled: false
        });
      }
    });
    while (gangTeam.length < squadSize) {
      var n = gangTeam.length + 1;
      var fHp = Math.max(110, Math.round(s.maxHp * 0.44));
      gangTeam.push({
        id: "amb_f_" + n, name: (g.emblem || "☠️") + " Боевик «" + g.name + "» #" + n,
        rank: s.rank, role: "Налётчик", roleKey: "fighter",
        hp: fHp, maxHp: fHp, atk: Math.max(18, Math.round(Math.sqrt(myP) * 1.45)),
        def: Math.max(10, Math.round(SL.core.state.getArmor() * 0.55)), crit: 16,
        lootShare: 0, isRandom: true, alive: true, fled: false
      });
    }

    s.currentGate = {
      id: "gang_ambush_" + Date.now(), isGangGateAmbush: true, isCrisis: true,
      rank: rank, district: "🕳️ Засада у Врат [" + rank + "]",
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: gangTeam,
      lootGold: 0, lootStones: 0, roomText: "Ловушка внутри Врат"
    };

    s.combat = {
      mode: "gate", isBoss: false, isGangGateAmbush: true,
      ambushRank: rank, ambushSquadSize: squadSize,
      enemy: {
        id: "amb_victims_" + rank,
        name: "😱 Обманутые зеваки-охотники [" + rank + "] (×" + cnt + ")",
        baseName: "Зеваки у Врат", rank: rank,
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: Math.round(eAtk * 0.35), crit: 14,
        gold: 0, won: 0, exp: 0, stones: 0, isHorde: true, count: cnt, maxCount: cnt,
        poise: 140, maxPoise: 140, brokenTurns: 0,
        telegraph: "Загнанные в угол зеваки отчаянно пытаются прорваться к выходу!", specialMult: 1.75,
        injuryChance: 12, bleedChance: 14, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 25, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🕳️ [ЗАСАДА У ВРАТ • " + squadSize + " ЧЛЕНА БАНДЫ] Вы заманили зевак внутрь " + rank + "-Врат и перекрыли портал! «Отдавайте всё!»" }]
    };

    if (SL.core.audio) SL.core.audio.playSfx("gate_enter");
    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onGateAmbushVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isGangGateAmbush) return;
    var rank = c.ambushRank || "C";
    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.saveRun();
    SL.ui.render();

    // Открываем выбор: Убить всех и забрать 100% ИЛИ Ограбить и бросить!
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🕳️ ЗЕВАКИ СЛОМЛЕНЫ ВНУТРИ ВРАТ! ]</span></div>' +
        '<div class="card">Твои бойцы окружили обманутых охотников в ' + rank + '-Вратах. Никто снаружи не видит, что здесь происходит...</div>' +
        '<button class="btn btn-danger" onclick="SL.core.gangsV2.finishGateAmbush(\'' + rank + '\',\'kill\')">☠️ ОГРАБИТЬ И УБИТЬ ВСЕХ (100% куш + шанс 🎁, -16 Кармы, 35% риск Розыска!)</button>' +
        '<button class="btn btn-gold" onclick="SL.core.gangsV2.finishGateAmbush(\'' + rank + '\',\'rob\')">💰 ОГРАБИТЬ ДО НИТКИ И БРОСИТЬ (75% куш, -8 Кармы, 50% донос в Ассоциацию)</button>' +
      '</div>'
    );
  },

  finishGateAmbush: function(rank, mode) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var cfg = {
      D: { won: 250000,  gold: 45,  stones: 5,  boxCh: 0.12 },
      C: { won: 550000,  gold: 95,  stones: 10, boxCh: 0.22 },
      B: { won: 1250000, gold: 185, stones: 18, boxCh: 0.40 },
      A: { won: 2850000, gold: 360, stones: 32, boxCh: 0.72 }
    }[rank] || { won: 500000, gold: 80, stones: 8, boxCh: 0.20 };

    var mult = (mode === "kill") ? 1.0 : 0.75;
    var wonG = Math.round((cfg.won * mult) / 1000) * 1000;
    var goldG = Math.round(cfg.gold * mult);
    var stG = Math.round(cfg.stones * mult);
    s.won += wonG; s.gold += goldG; s.stones += stG;
    s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;

    var gotBox = false;
    if (mode === "kill" && Math.random() < cfg.boxCh) {
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      gotBox = true;
    }

    SL.core.state.addKarma(mode === "kill" ? -16 : -8);
    s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + (mode === "kill" ? 10 : 5));

    if (SL.core.assoc) {
      if (mode === "kill") {
        if (Math.random() < 0.35) SL.core.assoc.reportCrime("murder", "резня и ограбление зевак внутри Врат (следы обнаружены!)");
      } else {
        SL.core.assoc.reportCrime("serious", "выжившие зеваки донесли в Ассоциацию об ограблении у Врат!");
      }
    }

    SL.core.state.addLog("sys", "🕳️ ЗАСАДА У " + rank + "-ВРАТ (" + (mode === "kill" ? "Убиты все" : "Ограблены") + "): +₩" + wonG.toLocaleString("ru-RU") + ", +" + goldG + " 🪙, +" + stG + " 💎" + (gotBox ? ", +1 🎁 Лут-бокс!" : "!"));
    SL.ui.toast("💰 Куш с засады: +₩" + wonG.toLocaleString("ru-RU") + (gotBox ? " и +1 🎁!" : "!"), "gold");
    SL.ui.closeModal();
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === 4. ВЫБОР ПРИ ПОБЕДЕ В PVP И ВОЙНАХ БАНД: ДОБИТЬ ИЛИ ОСТАВИТЬ В ЖИВЫХ И ОГРАБИТЬ! ===
  openMercyOrKillModal: function(info) {
    var s = SL.core.state.run;
    if (!s || !info) return;
    this._pendingMercy = info;
    var rIdx = SL.core.state.getRankIndex((info.rank || "C").replace("+", ""));
    var robWon = Math.round((85000 + rIdx * 115000) / 1000) * 1000;
    var robGold = 25 + rIdx * 22;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ ⚔️ ПРОТИВНИК ПОВЕРЖЕН: ТВОЙ ВЫБОР ]</span></div>' +
        '<div class="card">' +
          '<span class="rank-badge rank-' + (info.rank || "C").replace("+", "") + '">' + (info.rank || "C") + '</span> <b>' + info.name + '</b> повержен и безоружен у твоих ног.<br>' +
          '<span class="txt-dim" style="font-size:12px;">' + (info.isPvp ? "Ты можешь добить соперника (опасно — Ассоциация!), ограбить и отпустить, или завершить поединок по-честному." : "Выбери судьбу поверженного врага банды:") + '</span>' +
        '</div>' +
        '<button class="btn btn-danger" onclick="SL.core.gangsV2.resolveMercyChoice(\'kill\',' + robWon + ',' + robGold + ')">☠️ ДОБИТЬ (Убить навсегда • +₩' + Math.round(robWon * 1.25 / 1000) + 'к, +12 Страха, -12 Кармы, 100% Розыск!)</button>' +
        '<button class="btn btn-gold" onclick="SL.core.gangsV2.resolveMercyChoice(\'rob\',' + robWon + ',' + robGold + ')">💰 ОСТАВИТЬ В ЖИВЫХ И ОГРАБИТЬ (+₩' + Math.round(robWon / 1000) + 'к + ' + robGold + ' 🪙, -4 Кармы, 10% риск)</button>' +
        (info.isPvp ? '<button class="btn btn-success-ui" onclick="SL.core.gangsV2.resolveMercyChoice(\'honor\',0,0)">🤝 Пожать руку и отпустить (Честная дуэль, +2 Кармы)</button>' : '') +
      '</div>'
    );
  },

  resolveMercyChoice: function(choice, robWon, robGold) {
    var s = SL.core.state.run, info = this._pendingMercy;
    this._pendingMercy = null;
    if (!s || !info) { SL.ui.closeModal(); return; }

    if (choice === "kill") {
      var kWon = Math.round(robWon * 1.25);
      s.won += kWon; s.gold += robGold;
      if (info.hunterId && info.hunterId !== "kr_jinwoo") {
        if (!Array.isArray(s.deadHunters)) s.deadHunters = [];
        if (s.deadHunters.indexOf(info.hunterId) === -1) s.deadHunters.push(info.hunterId);
        if (Array.isArray(s.party)) {
          var pi = s.party.indexOf(info.hunterId);
          if (pi !== -1) s.party.splice(pi, 1);
        }
      }
      if (s.gangState) s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 12);
      SL.core.state.addKarma(-12);
      if (SL.core.assoc) SL.core.assoc.reportCrime("murder", "добивание и убийство " + info.name + " после боя (100%)");
      SL.core.state.addLog("bad", "☠️ ДОБИВАНИЕ: Ты убил " + info.name + " и забрал +₩" + kWon.toLocaleString("ru-RU") + ", +" + robGold + " 🪙!");
      SL.ui.toast("☠️ " + info.name + " убит! +₩" + kWon.toLocaleString("ru-RU"), "danger");
    } else if (choice === "rob") {
      s.won += robWon; s.gold += robGold; s.stones += 3;
      SL.core.state.addKarma(-4);
      if (SL.core.assoc) SL.core.assoc.reportCrime("minor", "ограбление поверженного " + info.name + " (10%)");
      SL.core.state.addLog("sys", "💰 ОГРАБЛЕНИЕ: Ты оставил " + info.name + " в живых, забрав +₩" + robWon.toLocaleString("ru-RU") + ", +" + robGold + " 🪙 и +3 💎!");
      SL.ui.toast("💰 Оставлен в живых и ограблен: +₩" + robWon.toLocaleString("ru-RU") + "!", "gold");
    } else {
      SL.core.state.addKarma(2);
      SL.ui.toast("🤝 Честная дуэль завершена (+2 Кармы)!", "gold");
    }

    SL.ui.closeModal();
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === 5. ЖИВЫЕ СОБЫТИЯ НА ИНТЕРАКТИВНОЙ КАРТЕ РАЙОНОВ (РАЗ В 1-2 ДНЯ!) ===
  tickDailyMapEvents: function(s) {
    if (!s || !s.gangState || !s.gangState.created) return;
    this.ensureFields(s);
    var g = s.gangState;

    // Удаляем истёкшие события (если проигнорировали атаку на свой район — штраф дохода на 2 дня)
    g.mapEvents = g.mapEvents.filter(function(ev) {
      if (ev.resolved) return false;
      if (s.day > ev.expiresDay) {
        if (ev.kind === "probe_owned" && g.districts[ev.distId]) {
          SL.core.state.addLog("warn", "⚠️ Банда-соперник потрепала твой район («" + ev.distShort + "») — потеряно ₩80 000!");
          s.won = Math.max(0, s.won - 80000);
        }
        return false;
      }
      return true;
    });

    // Раз в 1–2 дня роллим новое живое действие на карте 8 районов!
    if ((s.day - (g.lastMapEventDay || 0)) >= 1 && g.mapEvents.length < 2 && Math.random() < 0.72) {
      g.lastMapEventDay = s.day;
      var dists = SL.data.gangDistricts;
      var pick = dists[Math.floor(Math.random() * dists.length)];
      var st = g.districts[pick.id];
      var mp = this.MAP_POS[pick.id] || { short: pick.name.split(" ")[0] };

      var ev = null;
      if (st && st.owned) {
        var r = Math.random();
        if (r < 0.55) {
          ev = { uid: "me_" + Date.now(), distId: pick.id, distShort: mp.short, kind: "probe_owned", ico: "⚔️", title: "Набег на твой район (" + mp.short + ")", desc: "Конкуренты прощупывают оборону — дай быстрый отпор ради трофеев!", expiresDay: s.day + 2 };
        } else {
          ev = { uid: "me_" + Date.now(), distId: pick.id, distShort: mp.short, kind: "stash_found", ico: "💎", title: "Схрон контрабанды (" + mp.short + ")", desc: "Твои дозорные нашли бесхозный тайник с Золотом и камнями!", expiresDay: s.day + 2 };
        }
      } else {
        var r2 = Math.random();
        if (r2 < 0.36) {
          ev = { uid: "me_" + Date.now(), distId: pick.id, distShort: mp.short, kind: "convoy", ico: "🚚", title: "Конвой вражеской банды (" + mp.short + ")", desc: "Через район идёт броневик с общаком! Можно перехватить боем!", expiresDay: s.day + 2 };
        } else if (r2 < 0.70) {
          ev = { uid: "me_" + Date.now(), distId: pick.id, distShort: mp.short, kind: "turf_skirmish", ico: "🔥", title: "Междоусобица банд (" + mp.short + ")", desc: "Местные банды сцепились друг с другом — можно вломиться и снять сливки!", expiresDay: s.day + 2 };
        } else {
          ev = { uid: "me_" + Date.now(), distId: pick.id, distShort: mp.short, kind: "roof_gap", ico: "🏴", title: "Окно без крыши (" + mp.short + ")", desc: "Охрана района отвлечена — шанс на лёгкий налёт за ₩ и 🪙!", expiresDay: s.day + 2 };
        }
      }

      if (ev) {
        g.mapEvents.push(ev);
        SL.core.state.addLog("sys", "🗺️ [КАРТА РАЙОНОВ] " + ev.ico + " " + ev.title + " — проверь интерактивную карту!");
      }
    }
  },

  resolveMapEvent: function(uid) {
    var s = SL.core.state.run;
    if (!s || !s.gangState) return;
    this.ensureFields(s);
    var g = s.gangState;
    var idx = g.mapEvents.findIndex(function(x) { return x.uid === uid; });
    if (idx === -1) return;
    var ev = g.mapEvents[idx];
    var def = SL.core.gangs.getDistrictDef(ev.distId);

    if (ev.kind === "stash_found") {
      var wS = Math.round((def ? def.baseWon : 120000) * 1.15);
      var gS = (def ? def.baseGold : 20) + 18;
      s.won += wS; s.gold += gS; s.stones += 3;
      g.mapEvents.splice(idx, 1);
      if (SL.core.audio) SL.core.audio.playSfx("coin");
      SL.ui.toast("💎 Схрон забран: +₩" + wS.toLocaleString("ru-RU") + ", +" + gS + " 🪙, +3 💎!", "gold");
      SL.core.state.saveRun(); SL.ui.render();
      return;
    }

    // Живой бой по событию на карте!
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }
    var gang = def ? SL.core.gangs.getGangDef(def.gangId) : null;
    var rIdx = SL.core.state.getRankIndex(def ? def.rank : "C");
    var eHp = [480, 980, 2200, 5200, 12500, 24000][rIdx] || 1200;
    var eAtk = [42, 82, 155, 290, 520, 860][rIdx] || 90;
    var raidSquad = SL.core.gangs.buildGangBattleSquad(s);

    s.currentGate = {
      id: "mapev_" + ev.uid, isGangMapEvent: true, isCrisis: true,
      rank: def ? def.rank : "C", district: ev.ico + " " + ev.title,
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: false, raidSquad: raidSquad,
      lootGold: 0, lootStones: 0, roomText: ev.distShort
    };
    s.combat = {
      mode: "gate", isBoss: false, isGangMapEvent: true,
      mapEventUid: ev.uid, mapEventDistId: ev.distId,
      enemy: {
        id: "me_en_" + ev.uid,
        name: ev.ico + " Охрана (" + (gang ? gang.name : ev.distShort) + ")",
        baseName: gang ? gang.boss : "Командир отряда",
        rank: def ? def.rank : "C",
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: Math.round(eAtk * 0.36), crit: 16,
        gold: 0, won: 0, exp: 0, stones: 0, isHorde: false, count: 1, maxCount: 1,
        poise: 150, maxPoise: 150, brokenTurns: 0,
        telegraph: "Боевики соперников идут в контратаку!", specialMult: 1.85,
        injuryChance: 12, bleedChance: 15, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 20, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🗺️ [СОБЫТИЕ КАРТЫ РАЙОНОВ] " + ev.title + " — в бой!" }]
    };

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onMapEventVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isGangMapEvent) return;
    this.ensureFields(s);
    var g = s.gangState;
    var def = SL.core.gangs.getDistrictDef(c.mapEventDistId);
    var enemyName = c.enemy ? c.enemy.baseName : "Боевик банды";
    var rank = def ? def.rank : "C";

    g.mapEvents = g.mapEvents.filter(function(x) { return x.uid !== c.mapEventUid; });
    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main";

    var wP = Math.round((def ? def.baseWon : 140000) * 1.45);
    var gP = (def ? def.baseGold : 22) + 25;
    s.won += wP; s.gold += gP; s.stones += 4;
    g.fear = Math.min(100, (g.fear || 0) + 6);
    if (SL.core.assoc) SL.core.assoc.reportCrime("serious", "уличная разборка на карте районов (50%)");

    SL.core.state.addLog("good", "🗺️ ПОБЕДА НА КАРТЕ РАЙОНОВ («" + (def ? def.name : "Сеул") + "»): +₩" + wP.toLocaleString("ru-RU") + ", +" + gP + " 🪙, +4 💎!");
    SL.core.state.saveRun();
    SL.ui.render();

    // Открываем выбор: Добить или Оставить в живых и ограбить!
    this.openMercyOrKillModal({ name: enemyName, rank: rank, isPvp: false, hunterId: null });
  },

  selectMapDist: function(distId) {
    this._selectedDistId = distId;
    SL.ui.render();
  },

  // === РЕНДЕР КАРТОЧКИ 10 УРОВНЕЙ БАНДЫ + ЗАСАДЫ У ВРАТ + ВЕРБОВКИ NPC ===
  renderGangLevelAndOpsCard: function(s) {
    this.ensureFields(s);
    var g = s.gangState;
    var cfg = this.getLevelCfg(g.level);
    var ownedD = this.getOwnedDistrictCount(s);
    var namedCnt = (g.namedMembers || []).length;
    var cdLeft = Math.max(0, 7 - (s.day - (g.lastGateAmbushDay || -99)));
    var canUp = g.level < 10 && s.won >= cfg.upWon && s.gold >= cfg.upGold;

    return '<div class="gang-lvl-card">' +
      '<div class="row-between"><b class="txt-gold">🏴 Уровень Банды: ' + g.level + ' / 10 (' + cfg.title + ')</b><span class="pill pill-gold">+' + cfg.incPct + '% доход</span></div>' +
      '<div class="gang-cap-pills">' +
        '<div class="gang-cap-pill">Боевики<b>' + (g.fighters || 0) + '/' + cfg.maxFighters + '</b></div>' +
        '<div class="gang-cap-pill">NPC банды<b>' + namedCnt + '/' + cfg.maxNamed + '</b></div>' +
        '<div class="gang-cap-pill">Районы<b>' + ownedD + '/' + cfg.maxDistricts + '</b></div>' +
      '</div>' +
      (g.level < 10
        ? '<button class="btn ' + (canUp ? "btn-gold" : "btn-ghost") + '" style="min-height:42px;padding:7px;font-size:12px;" ' + (canUp ? "" : "disabled") + ' onclick="SL.core.gangsV2.upgradeGangLevel()">⬆ Повысить до Ур.' + (g.level + 1) + ' (-' + (cfg.upWon >= 1000000 ? (cfg.upWon / 1000000).toFixed(1) + "М" : Math.round(cfg.upWon / 1000) + "к") + ' ₩' + (cfg.upGold > 0 ? (' • -' + cfg.upGold + ' 🪙') : '') + ')</button>'
        : '<div class="txt-gold" style="font-size:11.5px;text-align:center;font-weight:900;">👑 Максимальный уровень банды (Империя Теней)!</div>') +
      '<div class="grid-2">' +
        '<button class="btn btn-violet" style="min-height:42px;padding:7px;font-size:11.5px;" onclick="SL.core.gangsV2.openNpcRecruitModal()">👥 Вербовка NPC (' + namedCnt + '/' + cfg.maxNamed + ')</button>' +
        '<button class="btn btn-danger" style="min-height:42px;padding:7px;font-size:11.5px;" onclick="SL.core.gangsV2.openGateAmbushModal()">🕳️ Засада у Врат ' + (cdLeft === 0 ? "(ГОТОВО)" : ("(" + cdLeft + "д)")) + '</button>' +
      '</div>' +
    '</div>';
  },

  // === РЕНДЕР ИНТЕРАКТИВНОЙ КАРТЫ 8 РАЙОНОВ СЕУЛА ===
  renderInteractiveTurfMap: function(s) {
    this.ensureFields(s);
    var g = s.gangState;
    var self = this;

    var nodesHtml = SL.data.gangDistricts.map(function(d) {
      var pos = self.MAP_POS[d.id] || { x: 50, y: 50, short: d.name.split(" ")[0] };
      var st = g.districts[d.id] || {};
      var hasWar = !!(g.activeWar && g.activeWar.distId === d.id);
      var evHere = (g.mapEvents || []).find(function(e) { return e.distId === d.id; });
      var isSel = (self._selectedDistId === d.id);
      var cls = "turf-node" + (st.owned ? " tn-owned" : "") + (evHere ? " tn-event" : "") + (hasWar ? " tn-war" : "") + (isSel ? " tn-selected" : "");
      var badge = hasWar ? "🔥" : (evHere ? evHere.ico : (st.owned ? (g.emblem || "☠️") : "🏴"));

      return '<button class="' + cls + '" style="left:' + pos.x + '%;top:' + pos.y + '%;" onclick="SL.core.gangsV2.selectMapDist(\'' + d.id + '\')">' +
        '<span>' + badge + ' ' + pos.short + '</span>' +
        '<span class="turf-node-rank">' + (st.owned ? "ТВОЙ" : ("[" + d.rank + "]")) + '</span>' +
      '</button>';
    }).join("");

    // SVG-схема реки Хан и ключевых магистралей между 8 районами
    var svgBg =
      '<svg class="seoul-turf-svg" viewBox="0 0 100 100" preserveAspectRatio="none">' +
        '<path d="M 0,58 Q 28,50 48,57 T 100,48" fill="none" stroke="rgba(56,189,248,0.34)" stroke-width="6" />' +
        '<path d="M 0,58 Q 28,50 48,57 T 100,48" fill="none" stroke="rgba(125,211,252,0.55)" stroke-width="1.2" stroke-dasharray="3,2" />' +
        '<line x1="15" y1="42" x2="35" y2="24" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="15" y1="42" x2="38" y2="48" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="35" y1="24" x2="63" y2="31" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="38" y1="48" x2="46" y2="66" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="63" y1="31" x2="86" y2="46" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="46" y1="66" x2="69" y2="63" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="69" y1="63" x2="86" y2="46" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="46" y1="66" x2="54" y2="86" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
        '<line x1="69" y1="63" x2="54" y2="86" stroke="rgba(244,63,94,0.28)" stroke-width="0.9" />' +
      '</svg>';

    // Живые события на карте (раз в 1–2 дня)
    var evListHtml = (g.mapEvents || []).map(function(ev) {
      var dLeft = Math.max(0, ev.expiresDay - s.day);
      return '<div class="turf-event-card">' +
        '<div class="row-between"><b class="txt-gold">' + ev.ico + ' ' + ev.title + '</b><span class="pill pill-gold">' + dLeft + ' дн.</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + ev.desc + '</div>' +
        '<button class="btn btn-gold" style="min-height:40px;padding:7px;font-size:12px;" onclick="SL.core.gangsV2.resolveMapEvent(\'' + ev.uid + '\')">⚔️ Вмешаться в событие района ▸</button>' +
      '</div>';
    }).join("");

    // Детали выбранного на карте района
    var selDef = SL.core.gangs.getDistrictDef(this._selectedDistId) || SL.data.gangDistricts[0];
    var selSt = g.districts[selDef.id] || {};
    var selGang = SL.core.gangs.getGangDef(selDef.gangId);
    var selCard = '<div class="card row-between" style="font-size:12px;border-color:var(--accent);">' +
      '<div><span class="rank-badge rank-' + selDef.rank + '">' + selDef.rank + '</span> <b>' + selDef.name + '</b><div class="txt-dim" style="font-size:11px;">' + (selSt.owned ? ("👑 Контроль: «" + g.name + "»") : ("Враг: " + (selGang ? selGang.name : "Банда") + " • Этап " + (selSt.stage || 0) + "/3")) + '</div></div>' +
      '<span class="pill">' + (selSt.owned ? "ТВОЙ" : ("₩" + Math.round(selDef.baseWon / 1000) + "к/д")) + '</span>' +
    '</div>';

    return '<div class="stack" style="gap:7px;">' +
      '<div class="row-between" style="font-size:12px;"><b class="txt-danger">🗺️ ИНТЕРАКТИВНАЯ КАРТА БИТВ СЕУЛА</b><span class="txt-dim">События каждые 1–2 дн.</span></div>' +
      '<div class="seoul-turf-map">' + svgBg + nodesHtml + '</div>' +
      selCard +
      evListHtml +
    '</div>';
  }
};

// ==========================================
// 6. ИНТЕГРАЦИЯ ВСЕХ МЕХАНИК ЭТАПА 5 (v0.9.4)
// ==========================================
(function() {
  // 1. Миграция
  var origMig94 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig94.call(this, raw);
    SL.core.gangsV2.ensureFields(s);
    s.version = "0.9.4";
    return s;
  };

  // 2. Ежедневный тик живых событий на карте районов (каждые 1-2 дня!)
  var origNewDay94 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay94.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.gangsV2.tickDailyMapEvents(s);
    }
  };

  // 3. Привязываем лимиты 10 уровней банды к найму боевиков, захвату районов и доходу!
  if (SL.core.gangs) {
    // Лимит боевиков по уровню банды (6..45)
    SL.core.gangs.hireFighters = function(cnt) {
      var s = SL.core.state.run;
      if (!s) return;
      SL.core.gangsV2.ensureFields(s);
      var g = s.gangState;
      if (!g.created) return;
      var cfg = SL.core.gangsV2.getLevelCfg(g.level);
      if (g.fighters >= cfg.maxFighters) {
        SL.ui.toast("Лимит боевиков для Ур." + g.level + " банды: " + cfg.maxFighters + "/" + cfg.maxFighters + "! Прокачай уровень банды!", "warn");
        return;
      }
      var add = Math.min(cnt, cfg.maxFighters - g.fighters);
      var cost = add * 45000;
      if (s.won < cost) { SL.ui.toast("Нужно " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }
      s.won -= cost;
      g.fighters += add;
      g.fear = Math.min(100, (g.fear || 0) + add);
      SL.ui.toast("🔫 Нанято +" + add + " боевиков (" + g.fighters + "/" + cfg.maxFighters + ")!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
    };

    // Лимит подконтрольных районов по уровню банды (1..8)!
    var origStg1_94 = SL.core.gangs.doDistrictStage1;
    SL.core.gangs.doDistrictStage1 = function(distId) {
      var s = SL.core.state.run;
      if (s && s.gangState) {
        SL.core.gangsV2.ensureFields(s);
        var cfg = SL.core.gangsV2.getLevelCfg(s.gangState.level);
        var owned = SL.core.gangsV2.getOwnedDistrictCount(s);
        if (owned >= cfg.maxDistricts && !(s.gangState.districts[distId] && s.gangState.districts[distId].owned)) {
          SL.ui.toast("Лимит районов для Ур." + s.gangState.level + " банды: " + owned + "/" + cfg.maxDistricts + "! Повысь уровень банды!", "danger");
          return;
        }
      }
      return origStg1_94.call(this, distId);
    };

    var origDistB94 = SL.core.gangs.startDistrictBattle;
    SL.core.gangs.startDistrictBattle = function(distId, stageNum) {
      var s = SL.core.state.run;
      if (s && s.gangState) {
        SL.core.gangsV2.ensureFields(s);
        var cfg = SL.core.gangsV2.getLevelCfg(s.gangState.level);
        var owned = SL.core.gangsV2.getOwnedDistrictCount(s);
        if (owned >= cfg.maxDistricts && !(s.gangState.districts[distId] && s.gangState.districts[distId].owned)) {
          SL.ui.toast("Лимит районов для Ур." + s.gangState.level + " банды: " + owned + "/" + cfg.maxDistricts + "! Повысь уровень банды!", "danger");
          return;
        }
      }
      return origDistB94.call(this, distId, stageNum);
    };

    // Именные NPC банды выходят с тобой в бой + дают +8% к доходу всех районов (+бонус уровня банды)!
    var origSquad94 = SL.core.gangs.buildGangBattleSquad;
    SL.core.gangs.buildGangBattleSquad = function(s) {
      var squad = origSquad94.call(this, s);
      if (!s || !s.gangState || !Array.isArray(s.gangState.namedMembers)) return squad;
      s.gangState.namedMembers.forEach(function(hid) {
        if (squad.length >= 6) return;
        if (squad.some(function(m) { return m.id === hid; })) return;
        var raw = (SL.data.hunters || []).find(function(x) { return x.id === hid; });
        var h = raw ? (SL.core.world ? SL.core.world.getHunterSnapshot(raw) : raw) : null;
        if (h && !h.isDead) {
          squad.push({
            id: h.id, name: "☠️ " + h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey || "fighter",
            hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: 18, lootShare: 0, isRandom: false, alive: true, fled: false
          });
        }
      });
      return squad;
    };

    var origInc94 = SL.core.gangs.calcDistrictIncome;
    SL.core.gangs.calcDistrictIncome = function(s, distId) {
      var res = origInc94.call(this, s, distId);
      if (s && s.gangState && res && res.won > 0) {
        SL.core.gangsV2.ensureFields(s);
        var cfg = SL.core.gangsV2.getLevelCfg(s.gangState.level);
        var npcPct = ((s.gangState.namedMembers || []).length) * 8;
        var mult = 1 + (cfg.incPct + npcPct) / 100;
        res.won = Math.round(res.won * mult);
      }
      return res;
    };

    // Вставляем карточку 10 уровней + Интерактивную карту 8 районов в Тёмную сторону!
    var origRenderDark94 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      var html = origRenderDark94.call(this);
      var s = SL.core.state.run;
      if (!s || !s.gangState || !s.gangState.created) return html;
      SL.core.gangsV2.ensureFields(s);
      var cfg = SL.core.gangsV2.getLevelCfg(s.gangState.level);

      // Заменяем захардкоженный лимит /40 на реальный лимит уровня банды
      html = html.replace(/\/40/g, "/" + cfg.maxFighters);

      // Вставляем карточку 10 уровней + Вербовки NPC + Засады у Врат сразу перед подвкладками!
      var lvCard = SL.core.gangsV2.renderGangLevelAndOpsCard(s);
      var tPos = html.indexOf('<div class="gw-subtab-grid">');
      if (tPos === -1) tPos = html.indexOf('<div class="font-switch-row">');
      if (tPos !== -1) {
        html = html.slice(0, tPos) + lvCard + html.slice(tPos);
      }

      // Если активна вкладка «🗺 Районы» — вставляем Интерактивную Карту 8 районов прямо над списком!
      if (this._activeSubTab === "map") {
        var mapHtml = SL.core.gangsV2.renderInteractiveTurfMap(s);
        var afterTabs = html.indexOf('</div>', html.indexOf('gw-subtab-grid'));
        if (afterTabs !== -1) {
          html = html.slice(0, afterTabs + 6) + mapHtml + html.slice(afterTabs + 6);
        }
      }
      return html;
    };

    // В войне с бандами (capture_patrol / war_defense) после победы открываем выбор «Добить или Оставить в живых и ограбить»!
    var origGangVic94 = SL.core.gangs.onGangCombatVictory;
    SL.core.gangs.onGangCombatVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var kind = c ? c.gangWarKind : "";
      var eName = (c && c.enemy) ? (c.enemy.baseName || c.enemy.name) : "Боевик банды";
      var eRank = (c && c.enemy) ? c.enemy.rank : "C";
      origGangVic94.call(this);
      if (kind === "capture_patrol" || kind === "war_defense") {
        setTimeout(function() {
          SL.core.gangsV2.openMercyOrKillModal({ name: eName, rank: eRank, isPvp: false, hunterId: null });
        }, 220);
      }
    };
  }

  // 4. Победа/Поражение в Засаде у Врат, Событии Карты и Выбор Добить/Ограбить в PvP!
  var origVic94 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isGangGateAmbush) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic94.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.gangsV2.onGateAmbushVictory(); };
        return;
      }
      SL.core.gangsV2.onGateAmbushVictory();
      return;
    }
    if (c && c.isGangMapEvent) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic94.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.gangsV2.onMapEventVictory(); };
        return;
      }
      SL.core.gangsV2.onMapEventVictory();
      return;
    }

    // Обычное PvP на Арене (guild_arena) -> выбор «Добить / Оставить в живых и ограбить / Пожать руку»!
    var isPvpDuel = !!(c && c.mode === "guild_arena" && !c.isTourneyMatch);
    var pvpSnap = isPvpDuel ? { name: c.arenaOppName || (c.enemy ? c.enemy.name : "Соперник"), rank: (c.enemy ? c.enemy.rank : "C"), hunterId: c.arenaOppId || null, isPvp: true } : null;
    var isCap = !!(SL.core.combat3 && SL.core.combat3._capturing);

    var ret = origVic94.call(this);
    if (isPvpDuel && pvpSnap) {
      if (isCap && SL.core.combat3 && typeof SL.core.combat3._pendingVictory === "function") {
        var prevV = SL.core.combat3._pendingVictory;
        SL.core.combat3._pendingVictory = function() {
          prevV();
          setTimeout(function() { SL.core.gangsV2.openMercyOrKillModal(pvpSnap); }, 260);
        };
      } else if (!isCap) {
        setTimeout(function() { SL.core.gangsV2.openMercyOrKillModal(pvpSnap); }, 260);
      }
    }
    return ret;
  };

  var origDef94 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && (c.isGangGateAmbush || c.isGangMapEvent)) {
      var lossFn = function() {
        s.hp = Math.max(1, Math.floor(s.maxHp * 0.25));
        s.combat = null; s.currentGate = null;
        SL.core.state.screen = "main";
        if (s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 2);
        SL.core.state.addLog("bad", "☠️ Операция банды сорвалась — твоя группа отступила (-2 боевика)!");
        SL.core.state.saveRun();
        SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef94.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = lossFn;
        return;
      }
      lossFn();
      return;
    }
    return origDef94.call(this, cause, repPenalty);
  };

  // 5. Показываем Карму NPC в Досье охотника (SL.ui.showHunterDossier)!
  if (SL.ui && SL.ui.showHunterDossier) {
    var origHDoss94 = SL.ui.showHunterDossier;
    SL.ui.showHunterDossier = function(hunterId) {
      origHDoss94.call(this, hunterId);
      var box = document.getElementById("modal-box");
      if (!box) return;
      var raw = (SL.data.hunters || []).find(function(x) { return x.id === hunterId; });
      if (!raw) return;
      var nk = SL.core.gangsV2.getNpcKarma(raw);
      var note = nk > 0 ? "⛔ В банду НЕ пойдёт (светлое мировоззрение)" : "☠️ Можно завербовать в банду (вкладка «⚖️ Путь»)";
      var kBlock = '<div class="card row-between" style="padding:8px 10px;font-size:12px;">' +
        '<span>⚖️ Карма NPC: ' + SL.core.gangsV2.getNpcKarmaBadge(nk) + '<div class="txt-dim" style="font-size:11px;margin-top:2px;">' + note + '</div></span>' +
      '</div>';
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + kBlock + box.innerHTML.slice(idx);
    };
  }

  // 6. Версия v0.9.4 на Титульном экране
  var origViewTitle94 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle94.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.4 • Банды 2.0 (10 Ур., Карта Сеула, Засада у Врат, Добить/Ограбить и Карма NPC)"
    );
  };
})();
