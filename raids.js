window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// КОНФИГУРАЦИЯ ВРАТ E–SS (ХОДЫ, КОМАНДА, ПРЕДБОССЫ)
// ==========================================
window.SL.data.gateConfig = {
  E:  { rooms: 5,  minTeam: 1, maxTeam: 8, soloAllowed: true,  fee: 0,        rep: 8,   minibossRooms: [],           stoneFind: 2,   trapDmg: 18,   trapGold: 15   },
  D:  { rooms: 10, minTeam: 2, maxTeam: 8, soloAllowed: false, fee: 30000,    rep: 18,  minibossRooms: [],           stoneFind: 4,   trapDmg: 42,   trapGold: 45   },
  C:  { rooms: 15, minTeam: 3, maxTeam: 8, soloAllowed: false, fee: 120000,   rep: 35,  minibossRooms: [],           stoneFind: 8,   trapDmg: 95,   trapGold: 120  },
  B:  { rooms: 20, minTeam: 4, maxTeam: 8, soloAllowed: false, fee: 420000,   rep: 65,  minibossRooms: [],           stoneFind: 16,  trapDmg: 210,  trapGold: 320  },
  A:  { rooms: 25, minTeam: 5, maxTeam: 8, soloAllowed: false, fee: 1400000,  rep: 120, minibossRooms: [],           stoneFind: 35,  trapDmg: 420,  trapGold: 950  },
  S:  { rooms: 30, minTeam: 6, maxTeam: 8, soloAllowed: false, fee: 4500000,  rep: 250, minibossRooms: [10, 20],     stoneFind: 85,  trapDmg: 880,  trapGold: 2600 },
  SS: { rooms: 40, minTeam: 6, maxTeam: 8, soloAllowed: false, fee: 14000000, rep: 600, minibossRooms: [10, 20, 30], stoneFind: 190, trapDmg: 1750, trapGold: 7200 }
};

// ДОПОЛНЕНИЕ БАЗЫ МОНСТРОВ: ПРЕДБОССЫ ДЛЯ S-РАНГА + ПОЛНЫЙ ПУЛ SS-РАНГА
(function() {
  SL.data.monsters = SL.data.monsters || {};
  if (SL.data.monsters.S) {
    SL.data.monsters.S.minibosses = [
      {
        id: "s_mini_ant_guard",
        name: "Королевский Гвардеец Муравьёв [ПРЕДБОСС S]",
        rank: "S", isMiniboss: true, isBoss: false,
        hp: 7600, atk: 560, def: 215, crit: 28,
        gold: 16500, exp: 2800, stones: 210,
        telegraph: "Гвардеец складывает крылья и готовит пробивной таран на сверхзвуке!",
        specialMult: 2.35, bleedChance: 70, injuryChance: 75
      },
      {
        id: "s_mini_frost_giant",
        name: "Ледяной Генерал Гигантов [ПРЕДБОСС S]",
        rank: "S", isMiniboss: true, isBoss: false,
        hp: 8400, atk: 590, def: 230, crit: 26,
        gold: 18500, exp: 3100, stones: 230,
        telegraph: "Гигант поднимает ледяную булаву — удар сотрясает своды подземелья!",
        specialMult: 2.4, injuryChance: 80
      }
    ];
  }

  SL.data.monsters.SS = {
    mobs: [
      {
        id: "ss_dragonkin",
        name: "Драконид-Опустошитель",
        rank: "SS", hp: 9800, atk: 840, def: 310, crit: 32,
        gold: 19000, exp: 3800, stones: 290,
        telegraph: "Пасть драконида наливается белым пламенем — сейчас выжжет весь коридор!",
        specialMult: 2.35, bleedChance: 70
      },
      {
        id: "ss_rift_knight",
        name: "Рыцарь Чёрного Разлома",
        rank: "SS", hp: 11200, atk: 890, def: 340, crit: 34,
        gold: 21500, exp: 4200, stones: 320,
        telegraph: "Клинок из пустоты режет саму ману вокруг цели!",
        specialMult: 2.4, injuryChance: 75
      },
      {
        id: "ss_demon_inquisitor",
        name: "Высший Демон-Инквизитор",
        rank: "SS", hp: 10400, atk: 930, def: 295, crit: 36,
        gold: 22500, exp: 4400, stones: 330,
        telegraph: "Инквизитор чертит руну казни под ногами отряда!",
        specialMult: 2.45, bleedChance: 80
      }
    ],
    minibosses: [
      {
        id: "ss_mini_baran",
        name: "Эхо Короля Демонов Барана [ПРЕДБОСС SS]",
        rank: "SS", isMiniboss: true, isBoss: false,
        hp: 17500, atk: 1080, def: 390, crit: 35,
        gold: 48000, exp: 8200, stones: 620,
        telegraph: "Белые молнии срываются с небес — Дыхание Демона!",
        specialMult: 2.5, injuryChance: 85
      },
      {
        id: "ss_mini_wyvern",
        name: "Древний Виверн Камиша [ПРЕДБОСС SS]",
        rank: "SS", isMiniboss: true, isBoss: false,
        hp: 19800, atk: 1140, def: 410, crit: 34,
        gold: 54000, exp: 9100, stones: 680,
        telegraph: "Виверн пикирует сверху, выпуская шквал драконьего огня!",
        specialMult: 2.55, bleedChance: 85, injuryChance: 85
      },
      {
        id: "ss_mini_warden",
        name: "Хранитель Трона Монарха [ПРЕДБОСС SS]",
        rank: "SS", isMiniboss: true, isBoss: false,
        hp: 22400, atk: 1210, def: 445, crit: 36,
        gold: 62000, exp: 10500, stones: 750,
        telegraph: "Колоссальный меч Хранителя рассекает пространство!",
        specialMult: 2.6, injuryChance: 90
      }
    ],
    boss: {
      id: "ss_boss_kamish",
      name: "Камиш, Бедствие Человечества [SS-БОСС]",
      rank: "SS", isBoss: true,
      hp: 34000, atk: 1480, def: 520, crit: 40,
      gold: 125000, exp: 18500, stones: 1450,
      telegraph: "ДРАКОНИЙ СТРАХ И ПЛАМЯ КАМИША! Мана вокруг плавится!",
      specialMult: 2.75, bleedChance: 90, injuryChance: 95
    }
  };
})();

// ==========================================
// ЛОББИ РЕГИСТРАЦИИ В РЕЙД (КОМАНДА ДО 8 + РАНДОМЫ)
// ==========================================
SL.core.raid = {
  lobby: null, // { gateId, selectedPartyIds: [], randomCandidates: [], selectedRandomIds: [] }

  getGateConfig: function(rank) {
    return SL.data.gateConfig[rank] || SL.data.gateConfig.E;
  },

  openLobby: function(gateId) {
    var s = SL.core.state.run;
    if (!s) return;
    var g = s.activeGates.find(function(x) { return x.id === gateId; });
    if (!g) return;

    if (SL.core.state.getRankIndex(g.rank) > SL.core.state.getRankIndex(s.rank)) {
      SL.ui.toast("ДОСТУП ЗАПРЕЩЁН! Сначала пройди переоценку на " + g.rank + "-ранг в Ассоциации!", "danger");
      return;
    }
    if (s.fatigue >= 90) { SL.ui.toast("Критическая усталость! Сначала отдохни.", "danger"); return; }
    if (s.hunger <= 10) { SL.ui.toast("Слишком голоден! Сначала поешь.", "danger"); return; }

    var myParty = SL.core.world.getPartyMembers().map(function(m) { return m.id; }).slice(0, 7);
    this.lobby = {
      gateId: g.id,
      selectedPartyIds: myParty,
      randomCandidates: [],
      selectedRandomIds: []
    };
    this.rollRandomCandidates(g.rank, false);
    SL.core.state.screen = "gate_lobby";
    SL.ui.render();
  },

  rollRandomCandidates: function(rank, rerender) {
    var s = SL.core.state.run;
    if (!this.lobby || !s) return;
    var g = s.activeGates.find(function(x) { return x.id === this.lobby.gateId; }.bind(this));
    var targetRank = rank || (g ? g.rank : "E");
    var tIdx = SL.core.state.getRankIndex(targetRank);

    // Ищем живых NPC из всей базы 154 охотников, не входящих в личный отряд s.party
    var allAlive = SL.data.hunters.map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) {
      if (h.isDead) return false;
      if (s.party && s.party.indexOf(h.id) !== -1) return false;
      return true;
    });

    var near = allAlive.filter(function(h) {
      var rk = h.officialRank || h.rank;
      var hIdx = rk === "S+" ? 6 : SL.core.state.getRankIndex(rk);
      return Math.abs(hIdx - tIdx) <= 1;
    });
    if (near.length < 7) near = allAlive;

    // Перемешиваем и берём до 8 кандидатов у входа во Врата
    var shuffled = near.slice().sort(function() { return Math.random() - 0.5; });
    this.lobby.randomCandidates = shuffled.slice(0, 8).map(function(h) { return h.id; });
    this.lobby.selectedRandomIds = [];
    if (rerender) {
      SL.ui.toast("У входа во Врата собралась новая группа охотников!");
      SL.ui.render();
    }
  },

  getSelectedIds: function() {
    if (!this.lobby) return [];
    return this.lobby.selectedPartyIds.concat(this.lobby.selectedRandomIds);
  },

  togglePartyMember: function(id) {
    if (!this.lobby) return;
    var idx = this.lobby.selectedPartyIds.indexOf(id);
    if (idx !== -1) {
      this.lobby.selectedPartyIds.splice(idx, 1);
    } else {
      if (this.getSelectedIds().length >= 7) { SL.ui.toast("В рейде максимум 8 бойцов (ты + 7)!", "warn"); return; }
      this.lobby.selectedPartyIds.push(id);
    }
    SL.ui.render();
  },

  toggleRandomMember: function(id) {
    if (!this.lobby) return;
    var idx = this.lobby.selectedRandomIds.indexOf(id);
    if (idx !== -1) {
      this.lobby.selectedRandomIds.splice(idx, 1);
    } else {
      if (this.getSelectedIds().length >= 7) { SL.ui.toast("В рейде максимум 8 бойцов (ты + 7)!", "warn"); return; }
      this.lobby.selectedRandomIds.push(id);
    }
    SL.ui.render();
  },

  autoFillRandoms: function(fillToMax) {
    if (!this.lobby) return;
    var s = SL.core.state.run;
    var g = s.activeGates.find(function(x) { return x.id === this.lobby.gateId; }.bind(this));
    if (!g) return;
    var cfg = this.getGateConfig(g.rank);
    var targetCompanions = fillToMax ? 7 : Math.max(0, cfg.minTeam - 1);

    for (var i = 0; i < this.lobby.randomCandidates.length; i++) {
      if (this.getSelectedIds().length >= targetCompanions) break;
      var cid = this.lobby.randomCandidates[i];
      if (this.lobby.selectedRandomIds.indexOf(cid) === -1) {
        this.lobby.selectedRandomIds.push(cid);
      }
    }
    SL.ui.render();
  },

  launchGate: function() {
    var s = SL.core.state.run;
    if (!this.lobby || !s) return;
    var g = s.activeGates.find(function(x) { return x.id === this.lobby.gateId; }.bind(this));
    if (!g) return;
    var cfg = this.getGateConfig(g.rank);

    var selectedParty = this.lobby.selectedPartyIds.slice();
    var selectedRandoms = this.lobby.selectedRandomIds.slice();
    var totalCount = 1 + selectedParty.length + selectedRandoms.length;

    if (!cfg.soloAllowed && totalCount < cfg.minTeam) {
      SL.ui.toast("В " + g.rank + "-врата нельзя идти без команды! Нужно минимум " + cfg.minTeam + " бойцов (добери рандомов)!", "danger");
      return;
    }
    if (totalCount > cfg.maxTeam) {
      SL.ui.toast("Максимум 8 бойцов в отряде!", "danger");
      return;
    }
    if (s.won < g.entryFee) {
      SL.ui.toast("Не хватает Вон на лицензию (" + g.entryFee.toLocaleString("ru-RU") + " ₩)!", "danger");
      return;
    }

    // Собираем боевой состав рейда (личная команда + случайные охотники)
    var raidSquad = [];
    selectedParty.forEach(function(id) {
      var h = SL.core.world.getHunterById(id);
      if (h && !h.isDead) {
        raidSquad.push({
          id: h.id, name: h.name, rank: h.officialRank || h.rank,
          role: h.role, roleKey: h.roleKey || "fighter",
          trait: h.trait, traitKey: h.traitKey || "brave",
          power: h.power, hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit,
          lootShare: h.lootShare || 12, relation: h.relation || 0,
          isRandom: false, alive: true
        });
      }
    });
    selectedRandoms.forEach(function(id) {
      var h = SL.core.world.getHunterById(id);
      if (h && !h.isDead) {
        raidSquad.push({
          id: h.id, name: h.name, rank: h.officialRank || h.rank,
          role: h.role, roleKey: h.roleKey || "fighter",
          trait: h.trait, traitKey: h.traitKey || "brave",
          power: h.power, hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit,
          lootShare: Math.min(25, (h.lootShare || 12) + 3), relation: h.relation || 0,
          isRandom: true, alive: true
        });
      }
    });

    s.won -= g.entryFee;
    var roomsTotal = g.roomsTotal || cfg.rooms;
    var miniRooms = Array.isArray(g.minibossRooms) ? g.minibossRooms.slice() : cfg.minibossRooms.slice();

    s.currentGate = {
      id: g.id, rank: g.rank, district: g.district, isRed: g.isRed,
      room: 1, roomsTotal: roomsTotal,
      minibossRooms: miniRooms,
      defeatedMinibosses: [],
      raidSquad: raidSquad,
      lootStones: 0, lootGold: 0,
      roomText: g.isRed
        ? "ТРЕВОГА: КРАСНЫЕ ВРАТА! Портал захлопнулся за отрядом (" + (1 + raidSquad.length) + " бойцов). Выхода нет, пока не падёт Босс!"
        : "Рейд зарегистрирован! Отряд (" + (1 + raidSquad.length) + "/8) вошёл во Врата " + g.rank + "-ранга (" + roomsTotal + " ходов" + (miniRooms.length ? ", предбоссы на ходах " + miniRooms.join(", ") : "") + ")."
    };

    this.lobby = null;
    SL.core.state.recalcDerived(false);
    SL.core.state.screen = "gate";
    SL.core.state.addLog("warn", "РЕЙД ЗАПУЩЕН: Врата [" + g.rank + "-ранг, " + g.district + "] • Состав: " + (1 + raidSquad.length) + "/8 (рандомов: " + selectedRandoms.length + ").");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  viewLobby: function() {
    var s = SL.core.state.run, lb = this.lobby;
    if (!lb || !s) return SL.ui.goScreen("main");
    var g = s.activeGates.find(function(x) { return x.id === lb.gateId; });
    if (!g) return SL.ui.goScreen("main");
    var cfg = this.getGateConfig(g.rank);

    var selPartyObjs = lb.selectedPartyIds.map(function(id) { return SL.core.world.getHunterById(id); }).filter(Boolean);
    var selRandObjs = lb.selectedRandomIds.map(function(id) { return SL.core.world.getHunterById(id); }).filter(Boolean);
    var allSel = selPartyObjs.concat(selRandObjs);
    var totalCount = 1 + allSel.length;
    var meetsMin = cfg.soloAllowed || totalCount >= cfg.minTeam;

    var shareSum = 0, squadPower = 0, warnTraits = 0;
    allSel.forEach(function(m) {
      var isR = lb.selectedRandomIds.indexOf(m.id) !== -1;
      var sh = isR ? Math.min(25, (m.lootShare || 12) + 3) : Math.max(4, Math.round((m.lootShare || 12) * ((m.relation || 0) >= 50 ? 0.65 : ((m.relation || 0) >= 25 ? 0.82 : 1.0))));
      shareSum += sh;
      squadPower += m.power || 0;
      if (m.traitKey === "greedy" || m.traitKey === "psycho" || m.traitKey === "coward") warnTraits += 1;
    });
    shareSum = Math.min(80, shareSum);

    var myPartyAll = SL.core.world.getPartyMembers();
    var myPartyHtml = !myPartyAll.length
      ? '<div class="card txt-dim" style="font-size:11.5px;">Личных напарников пока нет (нанять можно в <b>🌍 Мир → Биржа NPC</b>). Можешь добрать случайных охотников ниже!</div>'
      : myPartyAll.map(function(m) {
        var on = lb.selectedPartyIds.indexOf(m.id) !== -1;
        return '<div class="card row-between" style="' + (on ? "border-color:var(--accent);background:rgba(14,165,233,0.12);" : "opacity:0.65;") + '">' +
          '<div><span class="rank-badge rank-' + (m.officialRank || m.rank) + '">' + (m.officialRank || m.rank) + '</span> <b>' + m.name + '</b> <span class="pill">' + m.role + '</span>' +
          '<div class="txt-dim" style="font-size:10.5px;">' + m.trait + ' • Сила ' + m.power + ' • Доля ~' + (m.lootShare || 12) + '%</div></div>' +
          '<button class="btn ' + (on ? "btn-danger" : "btn-primary") + '" style="width:auto;padding:6px 10px;font-size:11px;" onclick="SL.core.raid.togglePartyMember(\'' + m.id + '\')">' + (on ? "Убрать" : "В рейд") + '</button></div>';
      }).join("");

    var randHtml = lb.randomCandidates.map(function(id) {
      var h = SL.core.world.getHunterById(id);
      if (!h) return "";
      var on = lb.selectedRandomIds.indexOf(id) !== -1;
      var riskTag = (h.traitKey === "greedy" || h.traitKey === "psycho" || h.traitKey === "coward") ? '<span class="pill pill-danger">⚠ ' + h.trait + '</span>' : '<span class="pill">' + h.trait + '</span>';
      return '<div class="card row-between" style="' + (on ? "border-color:var(--gold);background:rgba(251,191,36,0.10);" : "") + '">' +
        '<div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.name + '</b> <span class="pill">' + h.role + '</span> ' + riskTag +
        '<div class="txt-dim" style="font-size:10.5px;">Случайный охотник • Сила ' + h.power + ' • Доля ' + Math.min(25, (h.lootShare || 12) + 3) + '%</div></div>' +
        '<button class="btn ' + (on ? "btn-danger" : "btn-gold") + '" style="width:auto;padding:6px 10px;font-size:11px;" onclick="SL.core.raid.toggleRandomMember(\'' + h.id + '\')">' + (on ? "Снять" : "+ Взять") + '</button></div>';
    }).join("");

    var miniInfo = cfg.minibossRooms.length ? ' • Предбоссы на ходах: <b class="txt-danger">' + cfg.minibossRooms.join(", ") + '</b>' : '';

    return '<div class="main-content" style="padding-bottom:24px;">' +
      SL.ui.renderBanner(g.isRed ? "gate_boss.jpg" : "gate_blue.jpg", g.isRed ? "red" : "blue", "РЕГИСТРАЦИЯ В РЕЙД • " + g.rank + "-РАНГ", (g.isRed ? "КРАСНЫЕ ВРАТА • " : "Врата • ") + g.district, "Ходов: " + (g.roomsTotal || cfg.rooms) + " • Лицензия: " + (g.entryFee ? g.entryFee.toLocaleString("ru-RU") + " ₩" : "Бесплатно")) +
      '<button class="btn btn-ghost" onclick="SL.ui.goTab(\'gates\')">← Назад к списку Врат</button>' +

      '<div class="sys-panel pad stack" style="border-color:' + (meetsMin ? "var(--accent)" : "var(--danger)") + ';">' +
        '<div class="sys-title"><span>[ РЕЙДОВЫЙ ОТРЯД: ' + totalCount + ' / 8 ]</span><span class="pill ' + (meetsMin ? "" : "pill-danger") + '">' + (cfg.soloAllowed ? "Можно соло (1–8)" : "Нужно мин. " + cfg.minTeam + " бойцов") + '</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Длина подземелья: <b>' + (g.roomsTotal || cfg.rooms) + ' ходов</b>' + miniInfo + '<br>Мощь союзников: <b class="txt-accent">' + squadPower.toLocaleString("ru-RU") + '</b> • Их доля добычи: <b class="txt-gold">' + shareSum + '%</b></div>' +
        (warnTraits > 0 ? '<div class="txt-warn" style="font-size:11px;">⚠ В отряде ненадёжных охотников (Жадный/Трусливый/Психопат): <b>' + warnTraits + '</b> — возможны проблемы в рейде!</div>' : '') +
        (!meetsMin ? '<div class="card card-danger" style="font-size:11.5px;">🔒 Ассоциация запрещает вход во Врата ' + g.rank + '-ранга без команды! Добери ещё <b>' + (cfg.minTeam - totalCount) + '</b> чел. ниже.</div>' : '') +
        '<button class="btn ' + (g.isRed ? "btn-danger" : "btn-primary") + '" ' + (!meetsMin || s.won < g.entryFee ? "disabled" : "") + ' onclick="SL.core.raid.launchGate()">🌀 ЗАРЕГИСТРИРОВАТЬСЯ И ВОЙТИ (' + totalCount + '/8)' + (g.entryFee ? ' • -' + (g.entryFee / 1000) + 'к ₩' : '') + '</button>' +
      '</div>' +

      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ МОИ НАПАРНИКИ (' + lb.selectedPartyIds.length + '/' + myPartyAll.length + ') ]</span></div>' +
        myPartyHtml +
      '</div>' +

      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ СЛУЧАЙНЫЕ ОХОТНИКИ У ВХОДА (' + lb.selectedRandomIds.length + ') ]</span><button class="btn-ghost" style="border:none;font-size:11px;cursor:pointer;" onclick="SL.core.raid.rollRandomCandidates(\'' + g.rank + '\', true)">🔄 Обновить</button></div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-gold" style="padding:6px;font-size:11px;" onclick="SL.core.raid.autoFillRandoms(false)">⚡ Добрать до минимума (' + cfg.minTeam + ')</button>' +
          '<button class="btn" style="padding:6px;font-size:11px;" onclick="SL.core.raid.autoFillRandoms(true)">👥 Полный рейд (8/8)</button>' +
        '</div>' +
        randHtml +
      '</div>' +
    '</div>';
  }
};

// ==========================================
// ОРДЫ МОНСТРОВ (64+) И СОБЫТИЯ ВНУТРИ РЕЙДА (ЭТАП 4Б)
// ==========================================
window.SL.data.hordeRanges = {
  E:  { min: 2,  max: 6,   hpScale: 1.05, atkScale: 1.00, rewardMult: 1.05 },
  D:  { min: 6,  max: 14,  hpScale: 1.35, atkScale: 1.12, rewardMult: 1.25 },
  C:  { min: 14, max: 28,  hpScale: 1.75, atkScale: 1.22, rewardMult: 1.45 },
  B:  { min: 28, max: 52,  hpScale: 2.20, atkScale: 1.32, rewardMult: 1.70 },
  A:  { min: 48, max: 82,  hpScale: 2.75, atkScale: 1.42, rewardMult: 1.95 },
  S:  { min: 64, max: 112, hpScale: 3.40, atkScale: 1.52, rewardMult: 2.25 },
  SS: { min: 90, max: 160, hpScale: 4.20, atkScale: 1.65, rewardMult: 2.65 }
};

SL.core.raid.buildHordeEnemy = function(template, rank, isBoss) {
  var enemy = Object.assign({}, template);
  if (isBoss || enemy.isMiniboss) {
    enemy.isHorde = false;
    enemy.count = 1;
    enemy.maxCount = 1;
    enemy.unitHp = enemy.hp;
    enemy.maxHp = enemy.hp;
    enemy.baseAtk = enemy.atk;
    return enemy;
  }
  var hr = SL.data.hordeRanges[rank] || SL.data.hordeRanges.E;
  var count = hr.min + Math.floor(Math.random() * (hr.max - hr.min + 1));
  var totalHp = Math.max(count * 8, Math.round(enemy.hp * hr.hpScale));
  var unitHp = Math.max(5, Math.ceil(totalHp / count));
  totalHp = unitHp * count;

  enemy.isHorde = true;
  enemy.baseName = enemy.name;
  enemy.name = "Орда: " + enemy.name + " ×" + count;
  enemy.count = count;
  enemy.maxCount = count;
  enemy.unitHp = unitHp;
  enemy.hp = totalHp;
  enemy.maxHp = totalHp;
  enemy.baseAtk = Math.round(enemy.atk * hr.atkScale);
  enemy.atk = enemy.baseAtk;
  enemy.exp = Math.round(enemy.exp * hr.rewardMult);
  enemy.gold = Math.round(enemy.gold * hr.rewardMult);
  enemy.stones = Math.max(1, Math.round(enemy.stones * (1 + (hr.rewardMult - 1) * 0.65)));
  return enemy;
};

SL.core.raid.killRaidNpcPermanently = function(npcId, reason) {
  var s = SL.core.state.run;
  if (!s || !npcId) return;
  if (s.deadHunters.indexOf(npcId) === -1) s.deadHunters.push(npcId);
  if (SL.core.murderWantedFix && SL.core.murderWantedFix.markNonPlayerDeath) SL.core.murderWantedFix.markNonPlayerDeath(s, npcId);
  s.party = (s.party || []).filter(function(pid) { return pid !== npcId; });
  if (s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
    s.currentGate.raidSquad.forEach(function(m) {
      if (m.id === npcId) { m.alive = false; m.hp = 0; }
    });
  }
  if (npcId === "kr_jinwoo") s.jinwooDead = true;
  var h = SL.core.world.getHunterById(npcId);
  var hName = h ? h.name : npcId;
  s.news.unshift({ day: s.day, headline: "ПОГИБ В РЕЙДЕ: Охотник " + hName + " пал внутри Врат (" + reason + ")." });
  SL.core.state.addLog("bad", "☠ ОКОНЧАТЕЛЬНАЯ СМЕРТЬ: " + hName + " погиб навсегда (" + reason + ")!");
  SL.core.state.recalcDerived(false);
};

SL.core.raid.triggerRaidEvent = function() {
  var s = SL.core.state.run, g = s ? s.currentGate : null;
  if (!g) return false;
  var alive = (g.raidSquad || []).filter(function(m) { return m.alive !== false; });
  var cfg = this.getGateConfig(g.rank);

  var pool = [];
  // 1. Паника труса
  var coward = alive.find(function(m) { return m.traitKey === "coward"; });
  if (coward) {
    pool.push({
      id: "re_coward_panic",
      title: "Паника в строю: " + coward.name,
      text: "Услышав рёв орды впереди, " + coward.name + " [" + coward.rank + ", Трусливый] дрожит и пятится к выходу: «Их там десятки! Я не подписывался подыхать!»",
      choices: [
        {
          label: "Жёстко приказать остаться в строю",
          run: function() {
            if (s.stats.str + s.reputation * 0.1 >= 12 || Math.random() < 0.65) {
              s.hunterRelations[coward.id] = (s.hunterRelations[coward.id] || 0) - 5;
              return { type: "good", msg: coward.name + " стиснул зубы и вернулся в строй." };
            }
            coward.alive = false; // ушёл из рейда (но жив)
            g.raidSquad = g.raidSquad.filter(function(x) { return x.id !== coward.id; });
            return { type: "warn", msg: coward.name + " бросил команду и сбежал из Врат!" };
          }
        },
        {
          label: "Отпустить его (останется жив, но отряд ослабнет)",
          karma: 4,
          run: function() {
            g.raidSquad = g.raidSquad.filter(function(x) { return x.id !== coward.id; });
            s.hunterRelations[coward.id] = (s.hunterRelations[coward.id] || 0) + 8;
            return { type: "neutral", msg: "Ты отпустил " + coward.name + " к выходу (+4 Кармы). Рейд продолжается без него." };
          }
        },
        {
          label: "[Злодей] Вытолкнуть его вперёд как приманку",
          karma: -16, rep: -10,
          run: function() {
            SL.core.raid.killRaidNpcPermanently(coward.id, "брошен на съедение орде как приманка");
            g.lootGold += cfg.trapGold * 2;
            return { type: "bad", msg: "Пока монстры рвали " + coward.name + " (☠ погиб навсегда), ты обошёл зал и забрал +" + (cfg.trapGold * 2) + " 🪙!" };
          }
        }
      ]
    });
  }

  // 2. Жадность у жилы кристаллов
  var greedy = alive.find(function(m) { return m.traitKey === "greedy" || m.isRandom; });
  if (greedy) {
    pool.push({
      id: "re_greedy_theft",
      title: "Крыса у кристаллов: " + greedy.name,
      text: "Ты замечаешь, как " + greedy.name + " тайком прячет в рюкзак горсть отборных магических камней, найденных в расщелине.",
      choices: [
        {
          label: "Потребовать вернуть камни в общий котёл",
          rep: 4,
          run: function() {
            var st = Math.max(2, cfg.stoneFind);
            g.lootStones += st;
            s.hunterRelations[greedy.id] = (s.hunterRelations[greedy.id] || 0) - 12;
            return { type: "good", msg: greedy.name + " злобно фыркнул, но высыпал +" + st + " камней в общую добычу (Отн. -12)." };
          }
        },
        {
          label: "Закрыть глаза ради мира в отряде",
          karma: 2,
          run: function() {
            s.hunterRelations[greedy.id] = (s.hunterRelations[greedy.id] || 0) + 12;
            return { type: "neutral", msg: greedy.name + " оценил твою сговорчивость (Отн. +12)." };
          }
        },
        {
          label: "[Злодей] Забрать его камни и личный кошелёк",
          karma: -10,
          run: function() {
            var st = Math.max(3, Math.round(cfg.stoneFind * 1.5));
            g.lootStones += st; g.lootGold += cfg.trapGold;
            s.hunterRelations[greedy.id] = (s.hunterRelations[greedy.id] || 0) - 25;
            return { type: "warn", msg: "Ты прижал " + greedy.name + " к стене: +" + st + " камн., +" + cfg.trapGold + " 🪙 (-10 Кармы)." };
          }
        }
      ]
    });
  }

  // 3. Кровавый конфликт психопата
  var psycho = alive.find(function(m) { return m.traitKey === "psycho"; });
  var victim = alive.find(function(m) { return psycho && m.id !== psycho.id; });
  if (psycho && victim) {
    pool.push({
      id: "re_psycho_betrayal",
      title: "Нож в спину! " + psycho.name + " vs " + victim.name,
      text: psycho.name + " [Психопат] с безумной усмешкой приставил клинок к горлу раненого " + victim.name + ": «На одного меньше — доля больше! Не мешай, командир!»",
      choices: [
        {
          label: "Жёстко пресечь и защитить " + victim.name,
          karma: 10, rep: 8,
          run: function() {
            s.hunterRelations[victim.id] = (s.hunterRelations[victim.id] || 0) + 22;
            s.hunterRelations[psycho.id] = (s.hunterRelations[psycho.id] || 0) - 18;
            return { type: "good", msg: "Ты перехватил руку " + psycho.name + "! " + victim.name + " обязан тебе жизнью (+22 Отн., +10 Кармы)." };
          }
        },
        {
          label: "[Злодей] Отвернуться и поделить трофеи жертвы",
          karma: -20, rep: -12,
          run: function() {
            SL.core.raid.killRaidNpcPermanently(victim.id, "предан и убит союзником " + psycho.name);
            g.lootGold += cfg.trapGold * 3;
            g.lootStones += cfg.stoneFind * 2;
            s.hunterRelations[psycho.id] = (s.hunterRelations[psycho.id] || 0) + 15;
            return { type: "bad", msg: victim.name + " убит навсегда! Вы с " + psycho.name + " поделили его вещи: +" + (cfg.trapGold * 3) + " 🪙, +" + (cfg.stoneFind * 2) + " камн." };
          }
        }
      ]
    });
  }

  // 4. Засада монстров с фланга (доступно всегда при наличии отряда)
  if (alive.length > 0) {
    var rndAlly = alive[Math.floor(Math.random() * alive.length)];
    pool.push({
      id: "re_flank_ambush",
      title: "Фланговая засада монстров!",
      text: "Из трещины в стене вырывается волна тварей прямо на фланг, где стоит " + rndAlly.name + " [" + rndAlly.role + "]!",
      choices: [
        {
          label: "Принять удар на себя, спасая союзника",
          karma: 6, rep: 6,
          run: function() {
            var dmg = Math.max(8, Math.floor(cfg.trapDmg * 0.75));
            s.hp = Math.max(1, s.hp - dmg);
            alive.forEach(function(m) { s.hunterRelations[m.id] = (s.hunterRelations[m.id] || 0) + 8; });
            return { type: "good", msg: "Ты закрыл " + rndAlly.name + " щитом (-" + dmg + " HP). Весь отряд восхищён (+8 Отн. всем, +6 Реп.)!" };
          }
        },
        {
          label: "Скомандовать прорыв — каждый сам за себя",
          karma: -5,
          run: function() {
            var allyDmg = Math.max(15, Math.floor(rndAlly.maxHp * 0.45));
            rndAlly.hp = Math.max(0, rndAlly.hp - allyDmg);
            if (rndAlly.hp <= 0) {
              SL.core.raid.killRaidNpcPermanently(rndAlly.id, "растерзан во фланговой засаде");
              return { type: "bad", msg: "Прорыв удался, но " + rndAlly.name + " не успел — ☠ погиб навсегда!" };
            }
            s.hunterRelations[rndAlly.id] = (s.hunterRelations[rndAlly.id] || 0) - 10;
            return { type: "warn", msg: rndAlly.name + " тяжело ранен (-" + allyDmg + " HP), но выжил (Отн. -10)." };
          }
        }
      ]
    });
  }

  // 5. Тихая ниша с кристаллом маны (всегда доступна)
  pool.push({
    id: "re_mana_shrine",
    title: "Тихая ниша с чистой жилой маны",
    text: "Отряд находит укромную пещеру со светящимся синим кристаллом. Можно перевести дух перед следующей ордой.",
    choices: [
      {
        label: "Устроить привал для всего отряда (+25% HP/MP, -10% уст.)",
        karma: 4,
        run: function() {
          s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.25));
          s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.25));
          s.fatigue = Math.max(0, s.fatigue - 10);
          alive.forEach(function(m) {
            m.hp = Math.min(m.maxHp, m.hp + Math.floor(m.maxHp * 0.35));
            s.hunterRelations[m.id] = (s.hunterRelations[m.id] || 0) + 6;
          });
          return { type: "good", msg: "Команда восстановила силы и боевой дух (+25% HP/MP, -10% уст., +6 Отн. всем)!" };
        }
      },
      {
        label: "[Эгоист] Поглотить кристалл в одиночку (+50% MP, +Золото)",
        karma: -7,
        run: function() {
          s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.50));
          g.lootGold += cfg.trapGold * 2;
          alive.forEach(function(m) { s.hunterRelations[m.id] = (s.hunterRelations[m.id] || 0) - 6; });
          return { type: "sys", msg: "Ты впитал кристалл Системой: +50% MP, +" + (cfg.trapGold * 2) + " 🪙 (союзники недовольны, -6 Отн.)." };
        }
      }
    ]
  });

  var picked = pool[Math.floor(Math.random() * pool.length)];
  this._activeRaidEvent = picked;
  var btns = picked.choices.map(function(ch, idx) {
    return '<button class="btn" onclick="SL.core.raid.resolveRaidEvent(' + idx + ')">' + ch.label + '</button>';
  }).join("");
  SL.ui.openModal(
    '<div class="stack">' +
      '<div class="sys-title"><span class="txt-warn">[ СОБЫТИЕ В РЕЙДЕ • ХОД ' + g.room + '/' + g.roomsTotal + ' ]</span></div>' +
      '<div style="font-size:15px;font-weight:800;">' + picked.title + '</div>' +
      '<div style="font-size:12.5px;color:#cbd5e1;">' + picked.text + '</div>' +
      '<div class="sys-divider"></div>' + btns +
    '</div>'
  );
  return true;
};

SL.core.raid.resolveRaidEvent = function(idx) {
  var ev = this._activeRaidEvent, s = SL.core.state.run, g = s.currentGate;
  if (!ev || !g) { SL.ui.closeModal(); return; }
  var ch = ev.choices[idx];
  if (ch.karma) SL.core.state.addKarma(ch.karma);
  if (ch.rep) SL.core.state.addReputation(ch.rep);
  var res = ch.run();
  g.room += 1;
  g.roomText = res.msg;
  SL.core.state.addLog(res.type, "[РЕЙД] " + res.msg);
  SL.core.state.saveRun();
  SL.ui.openModal(
    '<div class="stack">' +
      '<div class="sys-title"><span>[ ИТОГ СОБЫТИЯ В РЕЙДЕ ]</span></div>' +
      '<div style="font-size:13px;">' + res.msg + '</div>' +
      '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Продолжить рейд</button>' +
    '</div>'
  );
};
