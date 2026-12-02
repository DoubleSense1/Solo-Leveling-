window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v0.7.3):
// 1. 32 ГИЛЬДИИ (16 КОРЕЯ + 16 МИР) С ПОЛНЫМИ СОСТАВАМИ
// 2. ТУРНИР 32 ГИЛЬДИЙ 2×2 (ДУЭЛИ 1 НА 1: 2:0 ИЛИ 2:1 ТАЙ-БРЕЙК, 1 МАТЧ/ДЕНЬ)
// 3. ОБЫЧНАЯ АРЕНА: КЛИКАБЕЛЬНЫЙ РЕЙТИНГ ТОП-20, НАГРАДЫ РЕПУТАЦИЯ + ДЕНЬГИ,
//    3 ЭКСКЛЮЗИВНЫХ АРТЕФАКТА ЗА ТОП-10 / ТОП-3 / ТОП-1
// 4. РЕБАЛАНС УРОВНЕЙ РЕПУТАЦИИ (×10+ ДЛЯ ЧЕСТНОЙ ПРОГРЕССИИ)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.3";
}

// ==========================================
// 1. РЕБАЛАНС УРОВНЕЙ РЕПУТАЦИИ (×10+ ПОРОГИ)
// ==========================================
window.SL.data.reputationLevels = [
  {
    lvl: 1, minRep: 0, title: "Новичок Сеула", ico: "🌱",
    soloMaxRank: "E", bonusGoldPct: 0,
    desc: "Тебя почти никто не знает. В одиночку Ассоциация пускает только в E-врата."
  },
  {
    lvl: 2, minRep: 500, title: "Заметный Рейдер", ico: "⚔️",
    soloMaxRank: "E", bonusGoldPct: 4,
    desc: "Твоё имя мелькает в сводках районов Сеула (+4% Золота Системы)."
  },
  {
    lvl: 3, minRep: 1500, title: "Имя на Слуху", ico: "🌟",
    soloMaxRank: "D", bonusGoldPct: 8,
    desc: "Ассоциация признала твой опыт: ОТКРЫТ СОЛО-ДОПУСК в D-врата! (+8% Золота)"
  },
  {
    lvl: 4, minRep: 3500, title: "Признанный Мастер", ico: "🔥",
    soloMaxRank: "C", bonusGoldPct: 12,
    desc: "Гильдии уважают твою силу: ОТКРЫТ СОЛО-ДОПУСК во Врата до C-ранга! (+12% Золота)"
  },
  {
    lvl: 5, minRep: 7500, title: "Элита Кореи", ico: "💎",
    soloMaxRank: "B", bonusGoldPct: 16,
    desc: "Твоё имя знают по всей стране: ОТКРЫТ СОЛО-ДОПУСК во Врата до B-ранга! (+16% Золота)"
  },
  {
    lvl: 6, minRep: 15000, title: "Живая Легенда", ico: "👑",
    soloMaxRank: "A", bonusGoldPct: 22,
    desc: "Даже топ-гильдии не спорят с тобой: ОТКРЫТ СОЛО-ДОПУСК во Врата до A-ранга! (+22% Золота)"
  },
  {
    lvl: 7, minRep: 30000, title: "Абсолютный Авторитет", ico: "🌌",
    soloMaxRank: "SS", bonusGoldPct: 30,
    desc: "Весь мир знает твою мощь! ПОЛНЫЙ СОЛО-ДОПУСК: любые Врата вплоть до S и SS в одиночку! (+30% Золота)"
  }
];

// ==========================================
// 2. 3 ЭКСКЛЮЗИВНЫХ АРТЕФАКТА ЗА ТОПОВЫЕ МЕСТА АРЕНЫ
// ==========================================
window.SL.data.arenaTopArtifacts = [
  {
    id: "aart_top10_ring", rank: "A", slot: "ring", reqRating: 1600, reqPlace: 10,
    name: "Перстень Гладиатора Сеула", price: 0,
    mods: { atkPct: 14, crit: 10, hpPct: 12 },
    desc: "Награда Топ-10 Арены (Рейтинг ≥ 1 600): +14% урона, +10% крита, +12% HP."
  },
  {
    id: "aart_top3_amulet", rank: "S", slot: "amulet", reqRating: 2300, reqPlace: 3,
    name: "Амулет Чемпиона Колизея", price: 0,
    mods: { atkPct: 20, crit: 15, def: 22, dodge: 10 },
    desc: "Награда Топ-3 Арены (Рейтинг ≥ 2 300): +20% урона, +15% крита, +22 защиты, +10% уворота."
  },
  {
    id: "aart_top1_rune", rank: "SS", slot: "rune", reqRating: 3000, reqPlace: 1,
    name: "Руна Непобедимого Гладиатора", price: 0,
    mods: { atkPct: 26, magicPct: 26, crit: 18, hpPct: 15, goldPct: 20 },
    desc: "Награда Топ-1 Арены (Рейтинг ≥ 3 000): +26% физ. урона и магии, +18% крита, +15% HP, +20% Золота."
  }
];

// ==========================================
// 3. РАСШИРЕНИЕ ДО 32 ГИЛЬДИЙ (16 КОРЕЯ + 16 МИР) + НАПОЛНЕНИЕ ПЕРСОНАЖАМИ
// ==========================================
(function() {
  var EXTRA_KR = {
    id: "kg_busan_kraken", name: "Гильдия «Кракен Пусана»", city: "Пусан", rank: "A", sRanks: 0,
    leader: "Ким Тхэ Мин", power: 4450,
    desc: "Крупнейшая портовая гильдия южного побережья Кореи. Мастера водных и штормовых Врат.",
    details: {
      hq: "Портовая Цитадель, Пусан", founded: 2018, treasury: "94 млрд ₩",
      specialty: "Морские разломы и штурм гигантских монстров", favorsKarma: "neutral",
      doctrine: "Держи строй против любой волны. Ценят выносливость и командную хватку.",
      perkAlly: "Скидка -20% на найм бойцов «Кракена Пусана»",
      match: ["Гильдия «Кракен Пусана»", "Кракен Пусана"]
    }
  };

  var EXTRA_WORLD = {
    id: "wg_nordic_valhalla", name: "Гильдия «Вальхалла»", country: "Швеция", flag: "🇸🇪", rank: "S", sRanks: 1, national: 0,
    leader: "Бьёрн Линдквист", power: 13800,
    desc: "Легендарная скандинавская гильдия Стокгольма. Неистовые берсерки и ледяные маги Севера.",
    details: {
      hq: "Зал Вальхаллы, Стокгольм, Швеция", founded: 2017, treasury: "1.35 трлн ₩",
      specialty: "Ледяные и Красные Врата, дуэльные турниры", favorsKarma: "light",
      doctrine: "Честная битва лицом к лицу — высшая доблесть охотника.",
      perkAlly: "Скидка -20% на найм скандинавских охотников",
      match: ["Гильдия «Вальхалла»", "Вальхалла"]
    }
  };

  if (SL.data.koreanGuilds && !SL.data.koreanGuilds.some(function(g) { return g.id === EXTRA_KR.id; })) {
    SL.data.koreanGuilds.push({
      id: EXTRA_KR.id, name: EXTRA_KR.name, city: EXTRA_KR.city, rank: EXTRA_KR.rank,
      sRanks: EXTRA_KR.sRanks, leader: EXTRA_KR.leader, power: EXTRA_KR.power, desc: EXTRA_KR.desc
    });
    SL.data.guildDetails[EXTRA_KR.id] = EXTRA_KR.details;
  }

  if (SL.data.worldGuilds && !SL.data.worldGuilds.some(function(g) { return g.id === EXTRA_WORLD.id; })) {
    SL.data.worldGuilds.push({
      id: EXTRA_WORLD.id, name: EXTRA_WORLD.name, country: EXTRA_WORLD.country, flag: EXTRA_WORLD.flag,
      rank: EXTRA_WORLD.rank, sRanks: EXTRA_WORLD.sRanks, national: EXTRA_WORLD.national,
      leader: EXTRA_WORLD.leader, power: EXTRA_WORLD.power, desc: EXTRA_WORLD.desc
    });
    SL.data.guildDetails[EXTRA_WORLD.id] = EXTRA_WORLD.details;
  }

  // Наполняем 2 новые гильдии 18 уникальными персонажами в каждой (детерминированные ID!)
  var roles = [
    { key: "tank", name: "Танк", hpM: 1.32, atkM: 0.78, defM: 1.38, crit: 8, sig: "Стена Щита", perk: "+12% защиты и +8% HP." },
    { key: "fighter", name: "Боец", hpM: 1.05, atkM: 1.05, defM: 1.00, crit: 12, sig: "Штормовой Удар", perk: "+8% физ. урона." },
    { key: "assassin", name: "Ассасин", hpM: 0.85, atkM: 1.18, defM: 0.80, crit: 20, sig: "Клинок Бездны", perk: "+12% урона и +8% крита." },
    { key: "mage", name: "Маг", hpM: 0.82, atkM: 1.22, defM: 0.75, crit: 14, sig: "Ледяной Вихрь", perk: "+10% урона и +10% MP." },
    { key: "ranger", name: "Стрелок", hpM: 0.88, atkM: 1.08, defM: 0.82, crit: 18, sig: "Гарпунный Залп", perk: "+10% крита и +6% атаки." },
    { key: "healer", name: "Целитель", hpM: 0.96, atkM: 0.65, defM: 0.90, crit: 8, sig: "Свет Прилива", perk: "Лечит отряд в бою." },
    { key: "scout", name: "Разведчик", hpM: 0.90, atkM: 0.92, defM: 0.86, crit: 16, sig: "Метка Шторма", perk: "+8% Золота и +10% побега." }
  ];
  var traits = [
    { key: "brave", name: "Храбрый" }, { key: "loyal", name: "Верный" },
    { key: "tactical", name: "Расчётливый" }, { key: "greedy", name: "Жадный" }
  ];
  var rBase = {
    D: { pow: 175, hp: 145, atk: 26, def: 9, fee: 48000, gold: 55, won: 68000 },
    C: { pow: 440, hp: 360, atk: 58, def: 21, fee: 115000, gold: 145, won: 175000 },
    B: { pow: 1080, hp: 860, atk: 118, def: 44, fee: 260000, gold: 380, won: 460000 },
    A: { pow: 2350, hp: 1850, atk: 225, def: 82, fee: 620000, gold: 980, won: 1300000 },
    S: { pow: 6800, hp: 4900, atk: 460, def: 175, fee: 2300000, gold: 4500, won: 6800000 }
  };

  var krNames = [
    "Ким Тхэ Мин", "Пак Сын У", "Ли Джун Хо", "Чхве Ха Ын", "Чон Мин Су", "Кан Со Ён",
    "Юн До Хён", "Син Бо Ра", "Хан Джи Хун", "О Гён Су", "Со Ю Джин", "Квон Чжэ Мин",
    "Хван Су Бин", "Ан Тхэ Хён", "Рю Да Сом", "Чо Ын Би", "Лим У Сок", "Хон Со Джин"
  ];
  var seNames = [
    "Бьёрн Линдквист", "Астрид Хольм", "Эрик Сундберг", "Фрейя Нюстрем", "Ларс Бергман", "Сигрид Эк",
    "Оскар Викстрем", "Ингрид Ларссон", "Свен Даль", "Майя Энгстрем", "Виктор Стрём", "Ханна Блом",
    "Нильс Форсберг", "Элин Сандберг", "Аксель Крон", "Линнея Норд", "Хенрик Содер", "Клара Бьёрк"
  ];

  function addRosterFor(gObj, isKr, namesList, ranksList) {
    namesList.forEach(function(nm, idx) {
      var id = "gm_" + gObj.id + "_" + (idx + 1);
      if (SL.data.hunters.some(function(h) { return h.id === id; })) return;
      var rk = ranksList[idx] || "C";
      var rb = rBase[rk] || rBase.C;
      var role = roles[(idx * 3 + (isKr ? 1 : 0)) % roles.length];
      var tr = traits[idx % traits.length];
      var leadM = idx === 0 ? 1.24 : (0.90 + ((idx * 7) % 22) / 100);
      SL.data.hunters.push({
        id: id, name: nm, region: isKr ? "kr" : "world",
        country: isKr ? "Южная Корея" : gObj.country, flag: isKr ? "🇰🇷" : gObj.flag,
        rank: rk, role: role.name, roleKey: role.key, guild: gObj.name,
        power: Math.round(rb.pow * leadM), hp: Math.round(rb.hp * role.hpM * leadM),
        atk: Math.round(rb.atk * role.atkM * leadM), def: Math.round(rb.def * role.defM * leadM),
        crit: role.crit + (rk === "S" ? 12 : (rk === "A" ? 6 : 2)),
        gold: rb.gold, won: rb.won, exp: Math.round(rb.pow * 0.28),
        trait: tr.name, traitKey: tr.key, hireFee: rb.fee, lootShare: 11,
        signature: role.sig + " [" + rk + "]",
        bio: (idx === 0 ? "Глава " : "Боец ") + gObj.name + ". Класс: " + role.name + ".",
        companionPerk: role.perk, isJinWoo: false, isRankAndFile: idx > 0
      });
    });
  }

  addRosterFor(EXTRA_KR, true, krNames, ["A","A","A","B","B","B","B","B","C","C","C","C","C","D","D","D","D","D"]);
  addRosterFor(EXTRA_WORLD, false, seNames, ["S","A","A","A","A","B","B","B","B","B","C","C","C","C","C","D","D","D"]);
})();

// ==========================================
// 4. ТУРНИР 32 ГИЛЬДИЙ (2×2 ДУЭЛИ 1 НА 1, 2:0 / 2:1, 1 МАТЧ/ДЕНЬ)
//    И КЛИКАБЕЛЬНЫЙ РЕЙТИНГ АРЕНЫ + АРТЕФАКТЫ ЗА ТОП
// ==========================================
SL.core.tourneyV2 = {
  ROUND_NAMES_32: ["1/16 финала", "1/8 финала", "1/4 финала", "Полуфинал", "ФИНАЛ ТУРНИРА"],

  ensureFields: function(s) {
    if (!s) return;
    if (SL.core.arena) SL.core.arena.ensureFields(s);
    if (!Array.isArray(s.claimedArenaArtifacts)) s.claimedArenaArtifacts = [];
  },

  // === КЛИКАБЕЛЬНАЯ ТАБЛИЦА РЕЙТИНГА АРЕНЫ (ТОП-20) ===
  buildArenaLeaderboard: function(s) {
    var a = s.arenaState || { rating: 1000 };
    var topNpcs = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); })
      .filter(function(h) { return !h.isDead && h.id !== "kr_jinwoo"; })
      .sort(function(x, y) { return y.power - x.power; })
      .slice(0, 19);

    // Детерминированный рейтинг Арены для 19 сильнейших гладиаторов (от 1 180 до 2 950)
    var board = topNpcs.map(function(h, idx) {
      var rating = Math.max(1150, 2960 - idx * 95 - (idx % 3) * 12);
      return {
        isPlayer: false, id: h.id, name: h.name, flag: h.flag || "🌍",
        rank: h.officialRank || h.rank, guild: h.guild, rating: rating
      };
    });

    board.push({
      isPlayer: true, id: "__player__", name: "★ " + s.name + " (ТЫ)", flag: "🇰🇷",
      rank: s.rank, guild: s.guild ? s.guild.name : (s.joinedGuild && SL.core.myGuild.getJoinedGuildObj() ? SL.core.myGuild.getJoinedGuildObj().name : "Вольный"),
      rating: a.rating || 1000
    });

    board.sort(function(x, y) { return y.rating - x.rating; });
    var myPlace = board.findIndex(function(x) { return x.isPlayer; }) + 1;
    return { board: board, myPlace: myPlace };
  },

  checkAndAwardArenaArtifacts: function(s) {
    this.ensureFields(s);
    var a = s.arenaState;
    var lb = this.buildArenaLeaderboard(s);
    var awarded = [];

    SL.data.arenaTopArtifacts.forEach(function(art) {
      if (s.claimedArenaArtifacts.indexOf(art.id) !== -1) return;
      if ((a.rating || 0) >= art.reqRating || lb.myPlace <= art.reqPlace) {
        s.claimedArenaArtifacts.push(art.id);
        if (art.slot === "ring") s.ringId = art.id;
        else if (art.slot === "amulet") s.amuletId = art.id;
        else s.runeId = art.id;
        SL.core.state.recalcDerived(false);
        awarded.push(art);
        SL.core.state.addLog("sys", "🏆 НАГРАДА ТОП-" + art.reqPlace + " АРЕНЫ: Получен и надет артефакт [" + art.rank + "] «" + art.name + "»!");
        SL.ui.toast("🏆 Артефакт Арены: " + art.name + "!", "gold");
      }
    });
    if (awarded.length) SL.core.state.saveRun();
    return awarded;
  },

  openArenaLeaderboardModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var lb = this.buildArenaLeaderboard(s);
    var a = s.arenaState;
    var lg = SL.core.arena.getLeague(a.rating);

    var artCards = SL.data.arenaTopArtifacts.map(function(art) {
      var got = s.claimedArenaArtifacts.indexOf(art.id) !== -1;
      return '<div class="card" style="padding:8px 10px;' + (got ? "border-color:var(--success);opacity:0.85;" : "border-color:var(--gold);") + '">' +
        '<div class="row-between"><b>' + (got ? "✔ " : "🏆 ") + 'Топ-' + art.reqPlace + ' (★' + art.reqRating + '+): ' + art.name + '</b><span class="rank-badge rank-' + art.rank + '">' + art.rank + '</span></div>' +
        '<div class="txt-dim">' + art.desc + '</div></div>';
    }).join("");

    var rows = lb.board.map(function(r, idx) {
      var place = idx + 1;
      var med = place === 1 ? "🥇" : (place === 2 ? "🥈" : (place === 3 ? "🥉" : "#" + place));
      return '<div class="card row-between" style="padding:8px 10px;' + (r.isPlayer ? "border-color:var(--gold);background:rgba(251,191,36,0.14);" : "") + '"' + (r.isPlayer ? '' : ' onclick="SL.ui.showHunterDossier(\'' + r.id + '\')"') + '>' +
        '<div style="min-width:0;"><b>' + med + ' ' + r.flag + ' ' + r.name + '</b> <span class="rank-badge rank-' + r.rank + '" style="height:18px;min-width:18px;font-size:10px;">' + r.rank + '</span><div class="txt-dim" style="font-size:11px;">' + r.guild + '</div></div>' +
        '<b class="txt-gold txt-mono">★ ' + r.rating + '</b>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🏆 РЕЙТИНГ АРЕНЫ • ТОП-20 МИРА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet row-between"><div><b>Твоё место: #' + lb.myPlace + '</b><div class="txt-dim">Лига: ' + lg.name + ' • W/L: ' + a.wins + '/' + a.losses + '</div></div><span class="pill pill-gold">★ ' + a.rating + '</span></div>' +
        '<div class="sys-title"><span>💎 Артефакты за Топовые места</span></div>' +
        '<div class="stack">' + artCards + '</div>' +
        '<div class="sys-title"><span>Таблица Гладиаторов</span></div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  },

  // === ПОДБОР ВТОРОГО ЛУЧШЕГО БОЙЦА ТВОЕЙ ГИЛЬДИИ ===
  getPlayerSecondFighter: function(s) {
    var candidates = [];
    if (s.guild && Array.isArray(s.guild.rosterIds)) {
      s.guild.rosterIds.forEach(function(id) {
        var h = SL.core.world.getHunterById(id);
        if (h && !h.isDead) candidates.push(h);
      });
    }
    if (s.joinedGuild && SL.core.guilds) {
      SL.core.guilds.getRoster(s.joinedGuild.id).forEach(function(h) {
        if (h && !h.isDead) candidates.push(h);
      });
    }
    (SL.core.world.getPartyMembers() || []).forEach(function(h) {
      if (h && !h.isDead) candidates.push(h);
    });

    if (candidates.length > 0) {
      candidates.sort(function(a, b) { return (b.power || 0) - (a.power || 0); });
      var best = candidates[0];
      return {
        id: best.id, name: best.name, rank: best.officialRank || best.rank,
        role: best.role, power: best.power, hp: best.hp, atk: best.atk, def: best.def, crit: best.crit || 14
      };
    }

    // Резервный дуэлянт-напарник, если игрок совсем один без гильдии и отряда
    var myP = SL.core.state.getPowerRating();
    return {
      id: "reserve_champ", name: "Резервный Дуэлянт Ассоциации", rank: s.rank || "C",
      role: "Боец", power: Math.max(80, Math.round(myP * 0.78)),
      hp: Math.max(120, Math.round(s.maxHp * 0.85)),
      atk: Math.max(20, Math.round((s.stats.str + SL.core.state.getWeapon().atk) * 0.75)),
      def: Math.max(6, Math.round(SL.core.state.getArmor().def * 0.75)),
      crit: 14
    };
  },

  getGuildTopTwo: function(guildEntry, roundIdx) {
    var roster = SL.core.guilds ? SL.core.guilds.getRoster(guildEntry.id).filter(function(h) { return !h.isDead; }) : [];
    roster.sort(function(a, b) { return b.power - a.power; });
    var f1 = roster[0] || null;
    var f2 = roster[1] || f1;

    var s = SL.core.state.run;
    var myP = SL.core.state.getPowerRating();
    var rScale = [0.80, 0.94, 1.08, 1.24, 1.42][roundIdx] || 1.0;
    var capF = [1.25, 1.48, 1.75, 2.10, 2.60][roundIdx] || 1.8;

    function buildFighter(rep, slotNum) {
      var bHp = rep ? rep.hp : Math.max(200, Math.round(myP * 0.85));
      var bAtk = rep ? rep.atk : Math.max(25, Math.round(myP * 0.13));
      var bDef = rep ? rep.def : Math.max(8, Math.round(myP * 0.05));
      var pRef = Math.max(120, s.maxHp);
      var wRef = s.stats.str + s.stats.int + SL.core.state.getWeapon().atk;
      return {
        id: rep ? rep.id : ("gchamp_" + guildEntry.id + "_" + slotNum),
        name: rep ? rep.name : ("Чемпион #" + slotNum + " «" + guildEntry.name.replace("Гильдия ", "") + "»"),
        rank: rep ? (rep.officialRank || rep.rank) : (guildEntry.rank || "A"),
        role: rep ? rep.role : "Боец",
        power: rep ? rep.power : Math.round(myP * rScale),
        hp: Math.min(Math.round(pRef * 2.1 * capF), Math.max(110, Math.round(bHp * rScale))),
        atk: Math.min(Math.round(wRef * 0.90 * capF), Math.max(16, Math.round(bAtk * rScale))),
        def: Math.max(5, Math.round(bDef * Math.min(1.25, rScale))),
        crit: rep ? Math.min(32, rep.crit || 16) : 16
      };
    }

    return [buildFighter(f1, 1), buildFighter(f2, 2)];
  },

  // === СИМУЛЯЦИЯ ДУЭЛИ 1 НА 1 МЕЖДУ NPC-БОЙЦАМИ ===
  simulateNpcDuel: function(allyF, enemyF) {
    var hpA = allyF.hp, hpE = enemyF.hp;
    var log = [];
    for (var turn = 1; turn <= 12 && hpA > 0 && hpE > 0; turn++) {
      var critA = Math.random() * 100 < (allyF.crit || 15);
      var dmgA = Math.max(8, Math.round((allyF.atk * (0.9 + Math.random() * 0.25) - enemyF.def * 0.45) * (critA ? 1.55 : 1.0)));
      hpE = Math.max(0, hpE - dmgA);
      log.push("Х" + turn + ": " + allyF.name + " бьёт на -" + dmgA + (critA ? " (КРИТ!)" : "") + " [HP врага: " + hpE + "]");
      if (hpE <= 0) break;

      var critE = Math.random() * 100 < (enemyF.crit || 15);
      var dmgE = Math.max(8, Math.round((enemyF.atk * (0.9 + Math.random() * 0.25) - allyF.def * 0.45) * (critE ? 1.55 : 1.0)));
      hpA = Math.max(0, hpA - dmgE);
      log.push("Х" + turn + ": " + enemyF.name + " отвечает на -" + dmgE + (critE ? " (КРИТ!)" : "") + " [HP союзн.: " + hpA + "]");
    }
    var won = hpA >= hpE;
    return { won: won, hpALeft: hpA, hpELeft: hpE, log: log.slice(-6) };
  },

  // === СТАРТ МАТЧА 2×2 ТЕКУЩЕГО РАУНДА (1 МАТЧ В ДЕНЬ!) ===
  startTourneyMatch2v2: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var t = s.arenaState.activeTourney;
    if (!t || !t.entered || t.eliminated || t.won || !t.bracket || t.bracket.length < 2) return;

    if (t.lastMatchDay === s.day) {
      SL.ui.toast("В турнире проходит 1 сражение гильдий в день! Следующий раунд — завтра.", "warn");
      return;
    }
    if (s.fatigue >= 90) { SL.ui.toast("Ты слишком истощён — отдохни перед матчем турнира!", "danger"); return; }

    var oppGuild = t.bracket[1];
    var oppTop2 = this.getGuildTopTwo(oppGuild, t.roundIdx);
    var mySecond = this.getPlayerSecondFighter(s);

    t.currentMatch = {
      roundIdx: t.roundIdx,
      oppGuild: oppGuild,
      opp1: oppTop2[0],
      opp2: oppTop2[1],
      ally2: mySecond,
      p1Won: null,     // true | false
      p2Won: null,     // true | false
      p2Log: [],
      tiebreaker: false
    };

    SL.core.state.saveRun();
    this.launchPlayerDuel(t.currentMatch.opp1, "Бой 1 из 2 (1 на 1)", false);
  },

  launchPlayerDuel: function(oppFighter, subTitle, isTiebreaker) {
    var s = SL.core.state.run, t = s.arenaState.activeTourney;
    var rName = this.ROUND_NAMES_32[t.roundIdx] || "Финал";

    s.combat = {
      mode: "guild_tourney",
      isTiebreaker: !!isTiebreaker,
      tourneyRoundIdx: t.roundIdx,
      tourneyOppGuild: t.currentMatch.oppGuild.name,
      tourneyOppFlag: t.currentMatch.oppGuild.flag || "🇰🇷",
      enemy: {
        id: oppFighter.id,
        name: oppFighter.name + " [" + (isTiebreaker ? "ТАЙ-БРЕЙК 1:1" : rName) + "]",
        rawName: oppFighter.name,
        rank: oppFighter.rank,
        hp: oppFighter.hp, maxHp: oppFighter.hp,
        atk: oppFighter.atk, def: oppFighter.def, crit: oppFighter.crit || 18,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: false, count: 1, maxCount: 1,
        poise: 145 + t.roundIdx * 20, maxPoise: 145 + t.roundIdx * 20, brokenTurns: 0,
        telegraph: oppFighter.name + " готовит турнирную ульту!",
        specialMult: 1.9 + t.roundIdx * 0.08, injuryChance: 0, bleedChance: 22,
        charging: false, stunned: false, bleedTurns: 0
      },
      isBoss: true, turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: "vanguard", order: "balanced", markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🏆 " + rName.toUpperCase() + " • " + subTitle + ": " + s.name + " vs " + oppFighter.name + " (" + t.currentMatch.oppGuild.name + ")!" }]
    };

    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ОБРАБОТКА ИТОГА БОЯ 1 ИЛИ ТАЙ-БРЕЙКА ===
  onPlayerTourneyDuelEnd: function(playerWon) {
    var s = SL.core.state.run;
    var t = s.arenaState.activeTourney;
    var c = s.combat;
    var m = t ? t.currentMatch : null;

    s.combat = null;
    SL.core.state.screen = "main";
    s.hp = Math.max(Math.floor(s.maxHp * 0.35), Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.30)));
    s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.40));

    if (!t || !m) { SL.ui.render(); return; }

    // Если это был ТАЙ-БРЕЙК (счёт был 1:1) — финализируем матч 2:1 или 1:2!
    if (c && c.isTiebreaker) {
      t.lastMatchDay = s.day;
      if (playerWon) {
        this.finalizeRoundWin(s, "2:1 (Тай-брейк!)", false);
      } else {
        this.finalizeRoundLoss(s, "1:2 (Тай-брейк)");
      }
      t.currentMatch = null;
      SL.core.time.advancePhase(1, 10);
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    // Итог Боя 1 (Игрок vs Враг #1) → сразу симулируем Бой 2 (Союзник #2 vs Враг #2)!
    m.p1Won = !!playerWon;
    var sim2 = this.simulateNpcDuel(m.ally2, m.opp2);
    m.p2Won = sim2.won;
    m.p2Log = sim2.log;

    var myPts = (m.p1Won ? 1 : 0) + (m.p2Won ? 1 : 0);
    var oppPts = 2 - myPts;
    var rName = this.ROUND_NAMES_32[t.roundIdx] || "Финал";

    // СЧЁТ 2:0 (ВСУХУЮ!)
    if (myPts === 2) {
      t.lastMatchDay = s.day;
      this.finalizeRoundWin(s, "2:0 (Всухую!)", true);
      t.currentMatch = null;
      SL.core.time.advancePhase(1, 10);
      SL.core.state.saveRun();
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🏆 ПОБЕДА 2:0 ВСУХУЮ! • ' + rName.toUpperCase() + ' ]</span></div>' +
          '<div class="card"><b>Бой 1:</b> ' + s.name + ' победил ' + m.opp1.name + ' ✔<br><b>Бой 2:</b> ' + m.ally2.name + ' победил ' + m.opp2.name + ' ✔</div>' +
          '<div class="log-box">' + m.p2Log.map(function(l) { return '<div class="log-entry good">' + l + '</div>'; }).join("") + '</div>' +
          '<button class="btn btn-gold" onclick="SL.ui.closeModal();SL.ui.render()">Отлично! (След. раунд завтра)</button>' +
        '</div>'
      );
      SL.ui.render();
      return;
    }

    // СЧЁТ 0:2 (ПОРАЖЕНИЕ ВСУХУЮ)
    if (myPts === 0) {
      t.lastMatchDay = s.day;
      this.finalizeRoundLoss(s, "0:2 (Всухую)");
      t.currentMatch = null;
      SL.core.time.advancePhase(1, 10);
      SL.core.state.saveRun();
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-danger">[ 🏟 ПОРАЖЕНИЕ 0:2 • ' + rName.toUpperCase() + ' ]</span></div>' +
          '<div class="card card-danger"><b>Бой 1:</b> ' + s.name + ' уступил ' + m.opp1.name + ' ✕<br><b>Бой 2:</b> ' + m.ally2.name + ' уступил ' + m.opp2.name + ' ✕</div>' +
          '<div class="log-box">' + m.p2Log.map(function(l) { return '<div class="log-entry bad">' + l + '</div>'; }).join("") + '</div>' +
          '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Завершить турнир</button>' +
        '</div>'
      );
      SL.ui.render();
      return;
    }

    // СЧЁТ 1:1 — РЕШАЮЩИЙ ТАЙ-БРЕЙК: ПОБЕДИТЕЛИ ПАР ДЕРУТСЯ ДРУГ ПРОТИВ ДРУГА!
    m.tiebreaker = true;
    SL.core.state.saveRun();
    var tbInfo = m.p1Won
      ? ('Счёт <b>1:1</b>! Ты победил ' + m.opp1.name + ', а ' + m.opp2.name + ' одолел ' + m.ally2.name + '.<br><b>РЕШАЮЩИЙ БОЙ (2:1):</b> Ты выходишь против победителя 2-й пары — <b>' + m.opp2.name + '</b>!')
      : ('Счёт <b>1:1</b>! Ты уступил ' + m.opp1.name + ', но <b>' + m.ally2.name + '</b> вытащил 2-й бой против ' + m.opp2.name + '!<br><b>РЕШАЮЩИЙ БОЙ (2:1):</b> Твой чемпион <b>' + m.ally2.name + '</b> сразится с победителем 1-й пары — <b>' + m.opp1.name + '</b>!');

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚡ СЧЁТ 1:1 — РЕШАЮЩИЙ ТАЙ-БРЕЙК! ]</span></div>' +
        '<div class="card card-violet">' + tbInfo + '</div>' +
        '<div class="log-box">' + m.p2Log.map(function(l) { return '<div class="log-entry">' + l + '</div>'; }).join("") + '</div>' +
        '<button class="btn btn-gold pulse-alert" onclick="SL.core.tourneyV2.runTiebreaker()">⚔️ НАЧАТЬ РЕШАЮЩИЙ БОЙ 1 НА 1!</button>' +
      '</div>'
    );
    SL.ui.render();
  },

  runTiebreaker: function() {
    var s = SL.core.state.run, t = s.arenaState.activeTourney, m = t ? t.currentMatch : null;
    if (!t || !m) return;
    SL.ui.closeModal();

    if (m.p1Won) {
      // Игрок сам дерётся против победителя второй пары (opp2)!
      this.launchPlayerDuel(m.opp2, "РЕШАЮЩИЙ ТАЙ-БРЕЙК (1:1)", true);
    } else {
      // Союзник #2 дерётся против победителя первой пары (opp1)!
      var simTB = this.simulateNpcDuel(m.ally2, m.opp1);
      t.lastMatchDay = s.day;
      if (simTB.won) {
        this.finalizeRoundWin(s, "2:1 (Тай-брейк напарника!)", false);
      } else {
        this.finalizeRoundLoss(s, "1:2 (Тай-брейк)");
      }
      t.currentMatch = null;
      SL.core.time.advancePhase(1, 10);
      SL.core.state.saveRun();
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="' + (simTB.won ? "txt-gold" : "txt-danger") + '">[ ' + (simTB.won ? "🏆 ПОБЕДА В ТАЙ-БРЕЙКЕ 2:1!" : "🏟 ПОРАЖЕНИЕ В ТАЙ-БРЕЙКЕ 1:2") + ' ]</span></div>' +
          '<div class="card">' + m.ally2.name + ' vs ' + m.opp1.name + ': <b>' + (simTB.won ? m.ally2.name + " ВЫРВАЛ ПОБЕДУ!" : m.opp1.name + " оказался сильнее.") + '</b></div>' +
          '<div class="log-box">' + simTB.log.map(function(l) { return '<div class="log-entry ' + (simTB.won ? "good" : "bad") + '">' + l + '</div>'; }).join("") + '</div>' +
          '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.render()">Продолжить</button>' +
        '</div>'
      );
      SL.ui.render();
    }
  },

  finalizeRoundWin: function(s, scoreStr, isCleanSweep) {
    var a = s.arenaState, t = a.activeTourney;
    if (!t || !t.bracket) return;
    var rIdx = t.roundIdx;
    var defeatedGuild = t.bracket[1];

    // Симулируем параллельные пары 32-командной сетки
    var nextBracket = [t.bracket[0]];
    for (var i = 2; i < t.bracket.length; i += 2) {
      var gA = t.bracket[i], gB = t.bracket[i + 1];
      if (!gB) { nextBracket.push(gA); continue; }
      var pA = gA.power * (0.84 + Math.random() * 0.32);
      var pB = gB.power * (0.84 + Math.random() * 0.32);
      nextBracket.push(pA >= pB ? gA : gB);
    }

    var sweepM = isCleanSweep ? 1.25 : 1.0;
    var wonStep = Math.round(([180000, 380000, 820000, 1800000, 4800000][rIdx] || 180000) * sweepM);
    var repStep = Math.round(([45, 90, 160, 280, 600][rIdx] || 45) * sweepM);
    s.won += wonStep;
    SL.core.state.addReputation(repStep);
    if (s.guild) s.guild.prestige += (90 * (rIdx + 1));
    if (s.joinedGuild) s.joinedGuild.contribution += (65 * (rIdx + 1));

    t.bracket = nextBracket;
    t.roundIdx += 1;

    if (t.bracket.length <= 1 || t.roundIdx >= 5) {
      t.won = true;
      a.tourneyTitles = (a.tourneyTitles || 0) + 1;
      a.rating += 140;
      a.wins += 1;
      a.championsHistory.unshift({
        cycleDay: t.cycleDay, winnerGuild: t.playerGuildName, winnerFlag: "🇰🇷",
        runnerUp: defeatedGuild ? defeatedGuild.name : "Финалист", isPlayer: true
      });
      if (SL.core.endgame) SL.core.endgame.awardTitle("t_tourney_champ");
      var champMsg = "🏆 ЧЕМПИОН ТУРНИРА 32 ГИЛЬДИЙ (" + scoreStr + ")! «" + t.playerGuildName + "» одолела «" + (defeatedGuild ? defeatedGuild.name : "финалиста") + "»!";
      s.news.unshift({ day: s.day, tag: "ЧЕМПИОН", kind: "personal", headline: champMsg });
      SL.core.state.addLog("sys", champMsg + " Приз: +₩" + wonStep.toLocaleString("ru-RU") + ", +" + repStep + " Реп.!");
      SL.ui.toast("🏆 ЧЕМПИОН ТУРНИРА 32 ГИЛЬДИЙ!", "gold");
      a.activeTourney = null;
    } else {
      a.rating += 38;
      a.wins += 1;
      SL.core.state.addLog("good", "🏆 ТУРНИР 32 (" + this.ROUND_NAMES_32[rIdx] + ", " + scoreStr + "): +₩" + wonStep.toLocaleString("ru-RU") + ", +" + repStep + " Реп.! Завтра: " + this.ROUND_NAMES_32[t.roundIdx] + " vs «" + t.bracket[1].name + "».");
    }
    this.checkAndAwardArenaArtifacts(s);
  },

  finalizeRoundLoss: function(s, scoreStr) {
    var cFake = { tourneyOppGuild: s.arenaState.activeTourney.bracket[1].name };
    SL.core.state.addLog("warn", "🏟 Турнир 32 Гильдий: поражение " + scoreStr + " от «" + cFake.tourneyOppGuild + "».");
    SL.core.arena.handleTourneyElimination(s, cFake);
  }
};

// ==========================================
// 5. ИНТЕГРАЦИЯ 32-ГИЛЬДИЙНОГО ТУРНИРА 2×2 И АРЕНЫ 2.0 (v0.7.3)
// ==========================================
(function() {
  // 1. Добавляем 3 артефакта Арены в getAllArtifacts
  var origAllArt = SL.core.state.getAllArtifacts;
  SL.core.state.getAllArtifacts = function() {
    return origAllArt.call(this).concat(SL.data.arenaTopArtifacts || []);
  };

  // 2. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.tourneyV2.ensureFields(s);
    s.version = "0.7.3";
    return s;
  };

  // 3. Обновляем список гильдий и регистрацию в Турнир на ровно 32 ГИЛЬДИИ (1/16 → Финал, 14 дней окно!)
  SL.core.arena.ROUND_NAMES = SL.core.tourneyV2.ROUND_NAMES_32;

  SL.core.arena.enterTournament = function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.arenaState, t = a.activeTourney;
    if (!t) { SL.ui.toast("Сейчас нет открытого Турнира Гильдий!", "warn"); return; }
    if (t.entered) { SL.ui.toast("Ты уже в сетке!", "warn"); return; }

    var pg = this.getPlayerGuildIdentity(s);
    if (!pg && SL.core.state.getRankIndex(s.rank) < 2) {
      SL.ui.toast("Вступи в гильдию (🏛 Моя Гильдия) или достигни C-ранга!", "danger");
      return;
    }

    var playerTeam = pg || {
      id: "player_solo_invite", name: "Вольный претендент (" + s.name + ")",
      flag: "🇰🇷", rank: s.rank, power: SL.core.state.getPowerRating()
    };

    var all32 = this.getAll30Guilds().filter(function(g) { return g.id !== playerTeam.id; }).map(function(g) {
      return { id: g.id, name: g.name, flag: g.flag || "🇰🇷", rank: g.rank, power: SL.core.guilds.getLiveGuildPower(g) };
    });
    all32.sort(function(x, y) { return x.power - y.power; });

    // Сетка ровно на 32 команды (0 — команда игрока, далее по нарастанию мощи к финалу!)
    var bracket32 = [Object.assign({}, playerTeam, { isPlayerTeam: true })];
    for (var i = 0; i < 31 && i < all32.length; i++) bracket32.push(all32[i]);
    while (bracket32.length < 32 && all32.length > 0) bracket32.push(all32[bracket32.length % all32.length]);

    t.entered = true;
    t.endsOnDay = Math.max(t.endsOnDay, s.day + 14);
    t.roundIdx = 0;
    t.lastMatchDay = 0;
    t.playerGuildId = playerTeam.id;
    t.playerGuildName = playerTeam.name;
    t.bracket = bracket32;

    SL.core.state.addLog("sys", "🏟 ТУРНИР 32 ГИЛЬДИЙ (2×2): «" + playerTeam.name + "» выходит в 1/16 финала против «" + bracket32[1].name + "»!");
    SL.ui.toast("Ты в 1/16 финала Турнира 32 Гильдий!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  };

  SL.core.arena.startNextTourneyRound = function() {
    SL.core.tourneyV2.startTourneyMatch2v2();
  };

  // 4. Победа и Поражение на Обычной Арене (Репутация + Деньги + Артефакты за Топ) и в Турнире 2×2!
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;

    if (c && c.mode === "guild_arena") {
      SL.core.tourneyV2.ensureFields(s);
      var a = s.arenaState;
      var lg = SL.core.arena.getLeague(a.rating);
      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var wonPrize = Math.round((45000 + rIdx * 65000) * (c.arenaMult || 1) * lg.rewardMult / 1000) * 1000;
      var repPrize = Math.round((35 + rIdx * 18) * (c.arenaMult || 1) * lg.rewardMult);

      a.matchesToday += 1;
      a.wins += 1;
      a.rating += (c.arenaPtsWin || 30);
      s.won += wonPrize;
      s.fatigue = Math.min(100, s.fatigue + 14);
      SL.core.state.addReputation(repPrize);

      if (s.guild) s.guild.prestige += 25;
      if (s.joinedGuild) s.joinedGuild.contribution += 22;
      if (c.arenaOppId && SL.core.relations) SL.core.relations.addRel(c.arenaOppId, 5);
      if (a.rating >= 1900 && SL.core.endgame) SL.core.endgame.awardTitle("t_arena_master");

      SL.core.tourneyV2.checkAndAwardArenaArtifacts(s);
      SL.core.state.addLog("good", "🏟 ПОБЕДА НА АРЕНЕ над " + c.arenaOppName + "! Рейтинг +" + (c.arenaPtsWin || 30) + " (" + a.rating + "), +₩" + wonPrize.toLocaleString("ru-RU") + ", +" + repPrize + " Репутации!");
      SL.ui.toast("Арена: +₩" + Math.round(wonPrize / 1000) + "к • +" + repPrize + " Реп.!", "gold");
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 10);
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    if (c && c.mode === "guild_tourney") {
      SL.core.tourneyV2.onPlayerTourneyDuelEnd(true);
      return;
    }

    return origVic.call(this);
  };

  var origDef = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.mode === "guild_tourney") {
      SL.core.tourneyV2.onPlayerTourneyDuelEnd(false);
      return;
    }
    return origDef.call(this, cause, repPenalty);
  };

  // 5. Обновлённый UI вкладки 🏟 Арена: кликабельный рейтинг Топ-20, 32 гильдии 2×2, 1 матч/день!
  SL.core.arena.renderArenaTab = function() {
    var s = SL.core.state.run;
    SL.core.tourneyV2.ensureFields(s);
    var a = s.arenaState;
    var lg = this.getLeague(a.rating);
    var lb = SL.core.tourneyV2.buildArenaLeaderboard(s);
    var nextTDay = this.getNextTourneyDay(s.day);
    var daysToT = Math.max(0, nextTDay - s.day);
    var t = a.activeTourney;
    var mySecond = SL.core.tourneyV2.getPlayerSecondFighter(s);

    // 1. Блок Турнира 32 Гильдий (2×2 дуэли, 1 матч/день)
    var tourneyHtml = "";
    if (t) {
      var remDays = Math.max(0, t.endsOnDay - s.day);
      if (!t.entered) {
        var pg = this.getPlayerGuildIdentity(s);
        var canEnter = !!pg || SL.core.state.getRankIndex(s.rank) >= 2;
        tourneyHtml = '<div class="sys-panel pad stack" style="border-color:var(--gold);background:rgba(251,191,36,0.09);">' +
          '<div class="sys-title"><span class="txt-gold">[ 🏆 ТУРНИР 32 ГИЛЬДИЙ (2×2) ОТКРЫТ! ]</span><span class="pill pill-gold">Окно: ' + remDays + ' дн.</span></div>' +
          '<div>Формат: <b>двое лучших от гильдии</b> в дуэлях 1 на 1 (<b>2:0</b> всухую или <b>2:1</b> тай-брейк победителей пар). <b>1 сражение гильдий в день!</b></div>' +
          '<div class="txt-dim">Твоя пара чемпионов: <b>' + s.name + '</b> + <b>' + mySecond.name + ' [' + mySecond.rank + ']</b></div>' +
          '<button class="btn btn-gold pulse-alert" ' + (canEnter ? "" : "disabled") + ' onclick="SL.core.arena.enterTournament()">🏆 ЗАРЕГИСТРИРОВАТЬСЯ В 1/16 ФИНАЛА (32 ГИЛЬДИИ)</button>' +
        '</div>';
      } else {
        var curRound = SL.core.tourneyV2.ROUND_NAMES_32[t.roundIdx] || "Финал";
        var opp = (t.bracket && t.bracket[1]) ? t.bracket[1] : { name: "Соперник", flag: "🌍", rank: "A" };
        var playedToday = (t.lastMatchDay === s.day);
        tourneyHtml = '<div class="sys-panel pad stack" style="border-color:var(--gold);">' +
          '<div class="sys-title"><span class="txt-gold">[ 🏆 ТУРНИР 32: ' + curRound.toUpperCase() + ' ]</span><span class="pill pill-gold">Команд: ' + (t.bracket ? t.bracket.length : 2) + '</span></div>' +
          '<div class="card"><b>Матч 2×2:</b> <span class="txt-gold">' + t.playerGuildName + '</span> vs <span class="txt-danger">' + opp.name + ' [' + opp.rank + ']</span><div class="txt-dim" style="margin-top:3px;">Твои бойцы: ' + s.name + ' & ' + mySecond.name + ' [' + mySecond.rank + ']</div></div>' +
          '<button class="btn ' + (playedToday ? "btn-ghost" : "btn-gold pulse-alert") + '" ' + (playedToday ? "disabled" : "") + ' onclick="SL.core.arena.startNextTourneyRound()">' + (playedToday ? "⏳ Матч дня сыгран — след. раунд завтра!" : "⚔️ НАЧАТЬ МАТЧ 2×2: " + curRound.toUpperCase()) + '</button>' +
        '</div>';
      }
    } else {
      tourneyHtml = '<div class="sys-panel pad stack" style="border-color:var(--accent);">' +
        '<div class="sys-title"><span>[ 🏆 ТУРНИР 32 ГИЛЬДИЙ (2×2 • 1 МАТЧ/ДЕНЬ) ]</span><span class="pill">Через ' + daysToT + ' дн.</span></div>' +
        '<div class="txt-dim">Каждые 100 дней 32 гильдии мира сходятся в плей-офф (1/16 → Финал): двое лучших бьются 1 на 1 до 2:0 или 2:1. Твоих кубков: <b class="txt-gold">' + (a.tourneyTitles || 0) + '</b>.</div>' +
      '</div>';
    }

    // 2. Рейтинговая Арена с КЛИКАБЕЛЬНЫМ рейтингом и наградами Репутация + Деньги!
    var leftToday = Math.max(0, 2 - (a.matchesToday || 0));
    var oppCards = a.opponents.map(function(o, idx) {
      var h = SL.core.world.getHunterById(o.id);
      if (!h || h.isDead) return "";
      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var estWon = Math.round((45000 + rIdx * 65000) * o.mult * lg.rewardMult / 1000) * 1000;
      var estRep = Math.round((35 + rIdx * 18) * o.mult * lg.rewardMult);
      return '<div class="card stack">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.flag + ' ' + h.name + '</b></div><span class="pill ' + (idx === 2 ? "pill-danger" : "") + '">' + o.tier + '</span></div>' +
        '<div class="txt-dim">' + h.role + ' • ' + h.guild + ' • Сила: <b>' + h.power.toLocaleString("ru-RU") + '</b></div>' +
        '<div class="row-between" style="font-size:12px;"><span class="txt-success"><b>+₩' + Math.round(estWon / 1000) + 'к</b> • <b class="txt-accent">+' + estRep + ' Реп.</b></span><span class="txt-gold">+' + o.ptsWin + ' / -' + o.ptsLoss + ' ★</span></div>' +
        '<button class="btn ' + (idx === 2 ? "btn-danger" : "btn-primary") + '" ' + (leftToday <= 0 ? "disabled" : "") + ' onclick="SL.core.arena.startArenaMatch(' + idx + ')">' + (leftToday <= 0 ? "Лимит на сегодня (0/2)" : "⚔️ Выйти на Арену") + '</button>' +
      '</div>';
    }).join("");

    var ratingCard = '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ 🏟 РЕЙТИНГОВАЯ АРЕНА • РЕПУТАЦИЯ И ДЕНЬГИ ]</span><span class="pill ' + lg.pill + '">' + lg.name + '</span></div>' +
      '<button class="btn btn-gold" onclick="SL.core.tourneyV2.openArenaLeaderboardModal()">🏆 РЕЙТИНГ: ★ ' + a.rating + ' • МЕСТО #' + lb.myPlace + ' (Топ-20 и Артефакты ▸)</button>' +
      '<div class="row-between" style="font-size:12.5px;"><span>Побед/Пораж.: <b class="txt-success">' + a.wins + '</b>/<b class="txt-danger">' + a.losses + '</b></span><span class="pill">Боёв сегодня: ' + leftToday + '/2</span></div>' +
      '<div class="stack">' + (oppCards || '<div class="card txt-dim">Подбираем бойцов...</div>') + '</div>' +
    '</div>';

    var hallHtml = '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ 🏛 ЗАЛ ЧЕМПИОНОВ ]</span></div>' +
      (!a.championsHistory.length
        ? '<div class="txt-dim">Первый Турнир 32 Гильдий состоится на 100-й день!</div>'
        : a.championsHistory.slice(0, 8).map(function(c) {
            return '<div class="card row-between" style="' + (c.isPlayer ? "border-color:var(--gold);background:rgba(251,191,36,0.10);" : "") + '">' +
              '<span><span class="pill">Д' + c.cycleDay + '</span> ' + c.winnerFlag + ' <b>' + c.winnerGuild + '</b></span>' +
              '<span class="txt-dim">vs ' + c.runnerUp.replace("Гильдия ", "") + '</span></div>';
          }).join("")) + '</div>';

    return tourneyHtml + ratingCard + hallHtml;
  };

  // Подзаголовок Главного Меню v0.7.3
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.2 • Хаб-Меню Всех Вкладок, Бой 2.0 (Кнопки Наверху) и Врата 2.0",
      "v0.7.3 • 32 Гильдии, Турнир 2×2 (1 матч/д), Топ Арены и Ребаланс Репутации"
    );
  };
})();
