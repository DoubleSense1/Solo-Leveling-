window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 6 (v0.4.0 — ФИНАЛ): ЭНДГЕЙМ
// Мировые Кризисы, Войны Гильдий, Сюжетная ветка Сон Джин-Ву,
// Титулы Эндгейма и Финальный баланс!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.4.0";
}

window.SL.data.titles = {
  t_frost_slayer:  { id: "t_frost_slayer",  name: "Укротитель Метели",    mods: { atkPct: 6, def: 8 },                      desc: "Закрыт кризис Ледяных Эльфов (+6% урона, +8 защиты)." },
  t_orc_breaker:   { id: "t_orc_breaker",   name: "Сокрушитель Орды",     mods: { atkPct: 10, hpPct: 8 },                   desc: "Подавлено восстание Высших Орков (+10% урона, +8% HP)." },
  t_jeju_hero:     { id: "t_jeju_hero",     name: "Герой Острова Чеджу",  mods: { atkPct: 14, crit: 8, goldPct: 12 },       desc: "Побеждён Король Муравьёв Беру (+14% урона, +8% крита, +12% Золота)." },
  t_tokyo_savior:  { id: "t_tokyo_savior",  name: "Страж Востока",        mods: { hpPct: 16, def: 28, magicPct: 14 },       desc: "Закрыты Гигантские Врата Токио (+16% HP, +28 защиты, +14% магии)." },
  t_monarch_slayer:{ id: "t_monarch_slayer",name: "Убийца Монархов",      mods: { atkPct: 24, crit: 14, goldPct: 25 },      desc: "Повержен Антарес, Монарх Разрушения (+24% урона, +14% крита, +25% Золота)." },
  t_guild_emperor: { id: "t_guild_emperor", name: "Император Гильдий",    mods: { goldPct: 15, def: 15 },                   desc: "Захвачено ≥ 3 гильдий в Войнах Гильдий (+15% Золота, +15 защиты)." },
  t_monarch_ally:  { id: "t_monarch_ally",  name: "Союзник Монарха",      mods: { magicPct: 14, mpPct: 18, dodge: 6 },      desc: "Заключён Союз Двух Игроков (+14% магии, +18% MP, +6% уворота)." },
  t_monarch_equal: { id: "t_monarch_equal", name: "Равный Монарху",       mods: { atkPct: 16, crit: 10, hpPct: 10 },        desc: "Победа в честной дуэли с Сон Джин-Ву (+16% урона, +10% крита, +10% HP)." },
  t_shadow_usurper:{ id: "t_shadow_usurper",name: "Узурпатор Теней",      mods: { atkPct: 18, goldPct: 22, crit: 10 },      desc: "Сломан канон: победа над теневым наследием (+18% урона, +22% Золота, +10% крита)." },
  t_system_lord:   { id: "t_system_lord",   name: "Владыка Системы",      mods: { atkPct: 25, magicPct: 25, hpPct: 20, mpPct: 20, goldPct: 30 }, desc: "Пройден Финальный Рубеж против Архитектора (+25% атак/магии, +20% HP/MP, +30% Золота)." }
};

window.SL.data.worldCrises = [
  {
    id: "cr_ice_elves",
    name: "Кризис: Прорыв Ледяных Эльфов",
    minDay: 14,
    rank: "C",
    reqRank: "C",
    rooms: 10,
    minibossRoom: 5,
    isRed: true,
    daysLimit: 6,
    repReward: 65,
    wonReward: 650000,
    goldReward: 900,
    titleId: "t_frost_slayer",
    desc: "Аномальные Красные Врата в центре Сеула! Белые Ходоки замораживают квартал за кварталом.",
    miniboss: {
      id: "cr_mb_frost", name: "Страж Метели Баруки [КРИЗИС-ПРЕДБОСС]", rank: "C", isMiniboss: true,
      hp: 620, atk: 78, def: 30, crit: 20, gold: 420, exp: 210, stones: 18,
      telegraph: "Ледяное копьё сжимает воздух — удар пронзит весь строй!", specialMult: 2.1, bleedChance: 55
    },
    boss: {
      id: "cr_b_baruka", name: "Барука, Король Ледяных Эльфов [КРИЗИС]", rank: "C", isBoss: true,
      hp: 1180, atk: 112, def: 42, crit: 24, gold: 1400, exp: 480, stones: 42,
      telegraph: "Абсолютный Ноль! Клинки Баруки оставляют ледяной шлейф!", specialMult: 2.25, injuryChance: 70
    }
  },
  {
    id: "cr_high_orcs",
    name: "Кризис: Армия Высших Орков",
    minDay: 28,
    rank: "B",
    reqRank: "B",
    rooms: 14,
    minibossRoom: 7,
    isRed: false,
    daysLimit: 6,
    repReward: 120,
    wonReward: 1850000,
    goldReward: 2400,
    titleId: "t_orc_breaker",
    desc: "Огромные Врата в Промзоне — шаманы Высших Орков собирают легион для марша на Каннам.",
    miniboss: {
      id: "cr_mb_orc", name: "Полководец Высших Орков [КРИЗИС-ПРЕДБОСС]", rank: "B", isMiniboss: true,
      hp: 1450, atk: 160, def: 62, crit: 22, gold: 1350, exp: 520, stones: 42,
      telegraph: "Кровавый клич орков усиливает сокрушительный удар секирой!", specialMult: 2.2, injuryChance: 75
    },
    boss: {
      id: "cr_b_kargalgan", name: "Каргалган, Верховный Шаман [КРИЗИС]", rank: "B", isBoss: true,
      hp: 2650, atk: 215, def: 78, crit: 25, gold: 3800, exp: 1150, stones: 95,
      telegraph: "ГИМН ОГНЕННОГО ДРАКОНА! Свод зала превращается в печь!", specialMult: 2.35, injuryChance: 80
    }
  },
  {
    id: "cr_jeju_island",
    name: "МИРОВОЙ КРИЗИС: 4-й Рейд на Остров Чеджу",
    minDay: 45,
    rank: "A",
    reqRank: "A",
    rooms: 18,
    minibossRoom: 9,
    isRed: true,
    daysLimit: 7,
    repReward: 260,
    wonReward: 6500000,
    goldReward: 7500,
    titleId: "t_jeju_hero",
    desc: "Эволюционировавшие муравьи Чеджу готовы перелететь пролив! Ассоциация Кореи созывает лучших охотников.",
    miniboss: {
      id: "cr_mb_queen", name: "Королева Муравьёв Чеджу [КРИЗИС-ПРЕДБОСС]", rank: "A", isMiniboss: true,
      hp: 3600, atk: 300, def: 115, crit: 26, gold: 4500, exp: 1450, stones: 120,
      telegraph: "Королева испускает ядовитый рой и кислотную волну!", specialMult: 2.3, bleedChance: 75
    },
    boss: {
      id: "cr_b_beru", name: "Беру, Король Муравьёв [КРИЗИС S]", rank: "A", isBoss: true,
      hp: 6800, atk: 430, def: 155, crit: 32, gold: 14500, exp: 3200, stones: 280,
      telegraph: "ВИЗГ КОРОЛЯ МУРАВЬЁВ! Сверхзвуковой удар по шее отряда!", specialMult: 2.5, bleedChance: 85, injuryChance: 85
    }
  },
  {
    id: "cr_tokyo_giants",
    name: "МИРОВОЙ КРИЗИС: Гигантские Врата Токио",
    minDay: 65,
    rank: "S",
    reqRank: "S",
    rooms: 22,
    minibossRoom: 11,
    isRed: false,
    daysLimit: 8,
    repReward: 480,
    wonReward: 18000000,
    goldReward: 22000,
    titleId: "t_tokyo_savior",
    desc: "В небе над Токио открылись S-врата чудовищного размера. Гиганты крушат город — мир просит о помощи.",
    miniboss: {
      id: "cr_mb_giant", name: "Страж Цепей Легии [КРИЗИС-ПРЕДБОСС]", rank: "S", isMiniboss: true,
      hp: 8200, atk: 580, def: 220, crit: 28, gold: 16500, exp: 3400, stones: 240,
      telegraph: "Колоссальный молот гиганта обрушивается на весь авангард!", specialMult: 2.4, injuryChance: 85
    },
    boss: {
      id: "cr_b_legia", name: "Легия, Монарх Начала [КРИЗИС S+]", rank: "S", isBoss: true,
      hp: 15500, atk: 790, def: 285, crit: 34, gold: 42000, exp: 6800, stones: 520,
      telegraph: "ЦЕПИ ИСТИНЫ! Давление Монарха сокрушает броню и волю!", specialMult: 2.6, injuryChance: 90
    }
  },
  {
    id: "cr_monarch_war",
    name: "КАТАСТРОФА: Вторжение Монарха Разрушения",
    minDay: 90,
    rank: "SS",
    reqRank: "S",
    rooms: 26,
    minibossRoom: 13,
    isRed: true,
    daysLimit: 9,
    repReward: 1000,
    wonReward: 55000000,
    goldReward: 75000,
    titleId: "t_monarch_slayer",
    desc: "Небо раскололось! Авангард Драконов Хаоса и сам Монарх Разрушения спускаются на Землю.",
    miniboss: {
      id: "cr_mb_dragon", name: "Маршал Драконов Хаоса [КРИЗИС-ПРЕДБОСС]", rank: "SS", isMiniboss: true,
      hp: 19500, atk: 1120, def: 410, crit: 36, gold: 52000, exp: 9200, stones: 680,
      telegraph: "Дыхание Хаоса испепеляет воздух в радиусе сотни метров!", specialMult: 2.55, bleedChance: 85
    },
    boss: {
      id: "cr_b_antares", name: "Антарес, Монарх Разрушения [ФИНАЛЬНЫЙ КРИЗИС]", rank: "SS", isBoss: true,
      hp: 38000, atk: 1580, def: 540, crit: 42, gold: 150000, exp: 22000, stones: 1800,
      telegraph: "ДЫХАНИЕ РАЗРУШЕНИЯ! Стирает материю и ману в прах!", specialMult: 2.8, bleedChance: 90, injuryChance: 95
    }
  }
];

SL.core.endgame = {
  ensureRunFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.clearedCrises)) s.clearedCrises = [];
    if (!Array.isArray(s.titles)) s.titles = [];
    if (!s.guildWars || typeof s.guildWars !== "object") {
      s.guildWars = { wins: 0, losses: 0, cooldownDay: 0, conqueredGuilds: [] };
    }
    if (!Array.isArray(s.guildWars.conqueredGuilds)) s.guildWars.conqueredGuilds = [];
    if (!s.jinwooArc || typeof s.jinwooArc !== "object") {
      s.jinwooArc = { stage: 0, allyUnlocked: false, duelWon: false, architectCleared: false, finalChoice: null };
    }
    if (typeof s.worldCrisis === "undefined") s.worldCrisis = null;
  },

  awardTitle: function(titleId) {
    var s = SL.core.state.run;
    if (!s || !SL.data.titles[titleId]) return;
    this.ensureRunFields(s);
    if (s.titles.indexOf(titleId) === -1) {
      s.titles.push(titleId);
      SL.core.state.recalcDerived(false);
      SL.core.state.addLog("sys", "🏆 ПОЛУЧЕН ТИТУЛ ЭНДГЕЙМА: «" + SL.data.titles[titleId].name + "» (" + SL.data.titles[titleId].desc + ")");
      SL.ui.toast("НОВЫЙ ТИТУЛ: «" + SL.data.titles[titleId].name + "»!", "gold");
    }
  },

  // === МИРОВЫЕ КРИЗИСЫ ===
  checkCrisisSpawn: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureRunFields(s);

    // Тик активного кризиса
    if (s.worldCrisis) {
      s.worldCrisis.daysLeft -= 1;
      if (s.worldCrisis.daysLeft <= 0) {
        var expired = s.worldCrisis;
        s.worldCrisis = null;
        s.stonePrice = Math.min(48000, s.stonePrice + 4500);
        // Удаляем кризисные врата из списка активных, если не вошли
        s.activeGates = (s.activeGates || []).filter(function(g) { return !g.isCrisis; });
        var myIdx = SL.core.state.getRankIndex(s.rank);
        var reqIdx = SL.core.state.getRankIndex(expired.reqRank);
        var repPen = myIdx >= reqIdx ? 30 : 8;
        s.reputation -= repPen;
        var msg = "💥 ПРОВАЛЕН МИРОВОЙ КРИЗИС: «" + expired.name + "» вырвался наружу! Огромные разрушения, Репутация -" + repPen + ".";
        s.news.unshift({ day: s.day, headline: msg });
        SL.core.state.addLog("bad", msg);
      }
      return;
    }

    // Автоматический запуск следующего не пройденного кризиса по дню
    var nextCr = SL.data.worldCrises.find(function(cr) {
      return s.day >= cr.minDay && s.clearedCrises.indexOf(cr.id) === -1;
    });
    if (nextCr && (s.day === nextCr.minDay || (s.day > nextCr.minDay && s.day % 10 === 0))) {
      this.activateCrisis(nextCr);
    }
  },

  activateCrisis: function(cr) {
    var s = SL.core.state.run;
    if (!s || !cr) return;
    this.ensureRunFields(s);
    s.worldCrisis = {
      id: cr.id,
      name: cr.name,
      rank: cr.rank,
      reqRank: cr.reqRank,
      rooms: cr.rooms,
      minibossRoom: cr.minibossRoom,
      isRed: cr.isRed,
      daysLeft: cr.daysLimit,
      repReward: cr.repReward,
      wonReward: cr.wonReward,
      goldReward: cr.goldReward,
      titleId: cr.titleId,
      desc: cr.desc
    };
    var msg = "🚨 ОБЪЯВЛЕН МИРОВОЙ КРИЗИС: " + cr.name + " [" + cr.rank + "-ранг]! Срок сдерживания: " + cr.daysLimit + " дн.!";
    s.news.unshift({ day: s.day, headline: msg });
    SL.core.state.addLog("bad", msg);
  },

  summonNextCrisisManually: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureRunFields(s);
    if (s.worldCrisis) { SL.ui.toast("Мировой Кризис уже активен!", "warn"); return; }
    var myIdx = SL.core.state.getRankIndex(s.rank);
    var avail = SL.data.worldCrises.find(function(cr) {
      return s.clearedCrises.indexOf(cr.id) === -1 && SL.core.state.getRankIndex(cr.reqRank) <= myIdx;
    });
    if (!avail) {
      SL.ui.toast("Нет доступных кризисов для твоего ранга (пройди переоценку выше или все пройдены)!", "warn");
      return;
    }
    this.activateCrisis(avail);
    SL.ui.toast("Ассоциация передала координаты кризиса!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  openCrisisLobby: function() {
    var s = SL.core.state.run;
    if (!s || !s.worldCrisis) return;
    var cr = s.worldCrisis;
    if (SL.core.state.getRankIndex(s.rank) < SL.core.state.getRankIndex(cr.reqRank)) {
      SL.ui.toast("Для этого Кризиса нужен официальный ранг не ниже " + cr.reqRank + "!", "danger");
      return;
    }
    var gateId = "crisis_gate_" + cr.id;
    var existing = s.activeGates.find(function(g) { return g.id === gateId; });
    if (!existing) {
      var cfg = SL.core.raid.getGateConfig(cr.rank);
      s.activeGates.unshift({
        id: gateId,
        rank: cr.rank,
        district: "ЗОНА КРИЗИСА (" + cr.name + ")",
        daysLeft: cr.daysLeft,
        roomsTotal: cr.rooms,
        entryFee: 0, // Ассоциация оплачивает вход на мировой кризис!
        minTeam: cfg.minTeam,
        maxTeam: 8,
        minibossRooms: [cr.minibossRoom],
        isRed: cr.isRed,
        isCrisis: true,
        crisisId: cr.id
      });
    }
    SL.core.raid.openLobby(gateId);
  },

  // === ВОЙНЫ ГИЛЬДИЙ ===
  getRivalGuilds: function() {
    return (SL.data.koreanGuilds || []).concat(SL.data.worldGuilds || []);
  },

  getDailyTributeIncome: function() {
    var s = SL.core.state.run;
    if (!s || !s.guild) return 0;
    this.ensureRunFields(s);
    var sum = 0;
    var all = this.getRivalGuilds();
    s.guildWars.conqueredGuilds.forEach(function(gid) {
      var g = all.find(function(x) { return x.id === gid; });
      if (g) sum += Math.floor((g.power || 2000) * 45);
    });
    return sum;
  },

  startGuildWarDuel: function(guildId) {
    var s = SL.core.state.run;
    if (!s || !s.guild) { SL.ui.toast("Сначала оснуй собственную гильдию!", "danger"); return; }
    this.ensureRunFields(s);
    if (s.day < s.guildWars.cooldownDay) {
      SL.ui.toast("Гильдия восстанавливается после войны! Доступно с Дня " + s.guildWars.cooldownDay, "warn");
      return;
    }
    if (s.guildWars.conqueredGuilds.indexOf(guildId) !== -1) {
      SL.ui.toast("Эта гильдия уже платит тебе дань!", "warn");
      return;
    }
    var g = this.getRivalGuilds().find(function(x) { return x.id === guildId; });
    if (!g) return;
    if (s.fatigue >= 88) { SL.ui.toast("Слишком устал для войны гильдий!", "danger"); return; }

    var pScale = Math.max(1, g.power / 1200);
    var enemy = {
      id: "gw_" + g.id,
      name: g.leader + " [Глава «" + g.name.replace("Гильдия ", "") + "»]",
      rank: g.rank === "S+" ? "SS" : g.rank,
      hp: Math.floor(820 * Math.pow(pScale, 0.95)),
      maxHp: Math.floor(820 * Math.pow(pScale, 0.95)),
      atk: Math.floor(115 * Math.pow(pScale, 0.72)),
      def: Math.floor(42 * Math.pow(pScale, 0.72)),
      crit: 22,
      gold: Math.floor(450 * Math.pow(pScale, 0.95)),
      won: Math.floor(420000 * Math.pow(pScale, 0.9)),
      exp: 0,
      stones: 0,
      isHorde: false, count: 1, maxCount: 1,
      poise: 170, maxPoise: 170, brokenTurns: 0,
      telegraph: g.leader + " высвобождает коронную технику главы гильдии!",
      specialMult: 2.15, injuryChance: 55, bleedChance: 35,
      charging: false, stunned: false, bleedTurns: 0
    };

    s.combat = {
      mode: "guild_war",
      guildWarTargetId: g.id,
      guildWarTargetName: g.name,
      enemy: enemy,
      isBoss: true,
      turn: 1,
      guarding: false,
      counterReady: false,
      dodgeNext: false,
      shieldPct: 0,
      momentum: 0,
      playerLine: "vanguard",
      order: "balanced",
      markedTurns: 0,
      allyDiedThisBattle: false,
      cooldowns: {},
      log: [{ type: "bad", text: "⚔ ВОЙНА ГИЛЬДИЙ: Схватка за монополию против " + g.name + " (" + g.leader + ")!" }]
    };
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  runGuildWarCampaign: function(guildId) {
    var s = SL.core.state.run;
    if (!s || !s.guild) { SL.ui.toast("Сначала оснуй гильдию!", "danger"); return; }
    this.ensureRunFields(s);
    if (s.day < s.guildWars.cooldownDay) {
      SL.ui.toast("Перезарядка войн гильдий до Дня " + s.guildWars.cooldownDay, "warn");
      return;
    }
    if (s.guildWars.conqueredGuilds.indexOf(guildId) !== -1) { SL.ui.toast("Уже под твоим контролем!", "warn"); return; }
    var g = this.getRivalGuilds().find(function(x) { return x.id === guildId; });
    if (!g) return;

    var myWarPower = SL.core.state.getPowerRating() + Math.floor(s.guild.prestige * 1.35) + s.guild.level * 450;
    var chance = Math.max(0.10, Math.min(0.92, myWarPower / (myWarPower + g.power * 0.95)));
    s.guildWars.cooldownDay = s.day + 3;
    s.fatigue = Math.min(100, s.fatigue + 18);

    if (Math.random() < chance) {
      this.onGuildWarVictory(g, false);
    } else {
      var lossWon = Math.min(s.won, 220000);
      s.won -= lossWon;
      s.guildWars.losses += 1;
      s.reputation -= 15;
      SL.core.state.addLog("bad", "ПОРАЖЕНИЕ В ВОЙНЕ ГИЛЬДИЙ против " + g.name + "! Убытки -" + lossWon.toLocaleString("ru-RU") + " ₩, Реп. -15.");
      SL.ui.toast("Кампания против " + g.name + " провалена!", "danger");
    }
    SL.core.time.advancePhase(1, 12);
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onGuildWarVictory: function(g, fromDuel) {
    var s = SL.core.state.run;
    this.ensureRunFields(s);
    if (s.guildWars.conqueredGuilds.indexOf(g.id) === -1) {
      s.guildWars.conqueredGuilds.push(g.id);
    }
    s.guildWars.wins += 1;
    s.guildWars.cooldownDay = s.day + 3;
    var prizeWon = Math.floor(g.power * 180);
    var prizeGold = Math.floor(g.power * 0.35);
    var prestGain = Math.floor(g.power * 0.22);
    s.won += prizeWon;
    s.gold += prizeGold;
    if (s.guild) s.guild.prestige += prestGain;
    SL.core.state.addReputation(fromDuel ? 55 : 35);
    var msg = "🏛 ПОБЕДА В ВОЙНЕ ГИЛЬДИЙ! «" + g.name + "» признала первенство «" + (s.guild ? s.guild.name : s.name) + "»! +" + prizeWon.toLocaleString("ru-RU") + " ₩, +" + prizeGold + " 🪙, +" + prestGain + " Престижа + ежедневная дань!";
    s.news.unshift({ day: s.day, headline: msg });
    SL.core.state.addLog("sys", msg);
    SL.ui.toast("ГИЛЬДИЯ ПОКОРЕНА! +" + Math.floor(prizeWon / 1000) + "к ₩", "gold");
    if (s.guildWars.conqueredGuilds.length >= 3) {
      this.awardTitle("t_guild_emperor");
    }
  },

  // === СЮЖЕТНАЯ ВЕТКА СОН ДЖИН-ВУ ===
  triggerJinWooChapter: function(chNum) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureRunFields(s);
    var arc = s.jinwooArc;

    if (chNum === 1) {
      if (arc.stage >= 1) { SL.ui.toast("Глава I уже пройдена!"); return; }
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-violet">[ СЮЖЕТ: ГЛАВА I — ТЕНЬ КАРТЕНОНА ]</span></div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;">После трагедии в Двойном Подземелье Сон Джин-Ву сидит на крыше госпиталя и смотрит в пустой воздух — точно так же, как ты смотришь на окно Магазина Системы. Он вздрагивает, заметив твоё присутствие: <i>«Ты... тоже видишь это окно?»</i></div>' +
          '<button class="btn btn-primary" onclick="SL.core.endgame.resolveStory(1, \'ally\')">🤝 Признаться и обменяться опытом (+20 Отн., +10 Кармы, +150 🪙)</button>' +
          '<button class="btn btn-gold" onclick="SL.core.endgame.resolveStory(1, \'scan\')">👁 Скрытно проанализировать его Систему (+320 🪙, +5 Отн.)</button>' +
          '<button class="btn btn-danger" onclick="SL.core.endgame.resolveStory(1, \'threat\')">☠ Предупредить: «В этом мире место только одному Игроку» (-15 Кармы, -20 Отн., +220 🪙)</button>' +
        '</div>'
      );
    } else if (chNum === 2) {
      if (arc.stage >= 2) { SL.ui.toast("Глава II уже пройдена!"); return; }
      if (s.jinwooDead) { SL.ui.toast("Сон Джин-Ву мёртв — тебе доступна ветка Узурпатора!", "warn"); return; }
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-violet">[ СЮЖЕТ: ГЛАВА II — АНОМАЛЬНЫЙ РАЗЛОМ ]</span></div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;">Поздней ночью на станции метро открылись скрытые Врата без датчиков Ассоциации. У входа тебя уже ждёт Сон Джин-Ву с двумя кинжалами: <i>«Внутри сильная аномалия. Зачистим вдвоём и разделим награду?»</i></div>' +
          '<button class="btn btn-primary" onclick="SL.core.endgame.resolveStory(2, \'coop\')">⚔ Совместный рейд с Джин-Ву (+450 🪙, +25 Реп., +25 Отн., +8 Кармы)</button>' +
          '<button class="btn btn-danger" onclick="SL.core.endgame.resolveStory(2, \'steal\')">🗡 Дождаться конца боя и забрать ядро первым (+850 🪙, -18 Кармы, -30 Отн.)</button>' +
        '</div>'
      );
    } else if (chNum === 3) {
      if (arc.stage >= 3) { SL.ui.toast("Глава III уже пройдена!"); return; }
      if (s.jinwooDead) {
        this.awardTitle("t_shadow_usurper");
        arc.stage = 3;
        arc.finalChoice = "usurper";
        SL.core.state.saveRun();
        SL.ui.render();
        return;
      }
      var canAlly = (s.jinwooRelation >= 20 && s.karma >= -20);
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-violet">[ СЮЖЕТ: ГЛАВА III — ВСТРЕЧА ДВУХ ИГРОКОВ ]</span></div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;">Из теней Сеула выступает Сон Джин-Ву — вокруг него клубится ледяная фиолетовая аура Монарха Теней. <i>«Система свела нас не случайно. Скоро на Землю придут Монархи. Кем ты станешь для меня — союзником, равным соперником или врагом?»</i></div>' +
          '<button class="btn btn-primary" ' + (canAlly ? "" : "disabled") + ' onclick="SL.core.endgame.resolveStory(3, \'alliance\')">🤝 Союз Двух Игроков (нужно Отн. ≥ 20, Карма ≥ -20 → Титул «Союзник Монарха»)</button>' +
          '<button class="btn btn-gold" onclick="SL.core.endgame.resolveStory(3, \'duel\')">⚔ Честная дуэль за звание Истинного Игрока (Бой → Титул «Равный Монарху» + 2 500 🪙)</button>' +
          '<button class="btn btn-danger" onclick="SL.core.endgame.resolveStory(3, \'kill\')">☠ Охота на Монарха Теней (Смертельный бой за Ядро Тени!)</button>' +
        '</div>'
      );
    } else if (chNum === 4) {
      if (arc.architectCleared) { SL.ui.toast("Финальный Рубеж уже пройден!", "gold"); return; }
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ ФИНАЛ: ГЛАВА IV — ХРАМ АРХИТЕКТОРА ]</span></div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;">Чёрный ключ в твоём сознании открывает врата в Храм Картенона. Шестикрылая статуя Архитектора Системы сходит с пьедестала: <i>«Второй Игрок превзошёл все расчёты. Докажи право владеть Системой в последнем испытании!»</i></div>' +
          '<button class="btn btn-violet" onclick="SL.core.endgame.startArchitectBattle()">🔥 ПРИНЯТЬ ВЫЗОВ АРХИТЕКТОРА (Бой за титул «Владыка Системы»)</button>' +
          '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Подготовиться получше</button>' +
        '</div>'
      );
    }
  },

  resolveStory: function(chNum, choice) {
    var s = SL.core.state.run;
    this.ensureRunFields(s);
    var arc = s.jinwooArc;
    SL.ui.closeModal();

    if (chNum === 1) {
      arc.stage = 1;
      if (choice === "ally") {
        s.jinwooRelation += 20; s.hunterRelations.kr_jinwoo = s.jinwooRelation;
        SL.core.state.addKarma(10); s.gold += 150;
        SL.core.state.addLog("sys", "СЮЖЕТ I: Ты разделил тайну Системы с Сон Джин-Ву (+20 Отн., +10 Кармы, +150 🪙).");
      } else if (choice === "scan") {
        s.jinwooRelation += 5; s.hunterRelations.kr_jinwoo = s.jinwooRelation;
        s.gold += 320;
        SL.core.state.addLog("sys", "СЮЖЕТ I: Скрытый анализ Системы Джин-Ву принёс +320 🪙 Золота.");
      } else {
        s.jinwooRelation -= 20; s.hunterRelations.kr_jinwoo = s.jinwooRelation;
        SL.core.state.addKarma(-15); s.gold += 220;
        SL.core.state.addLog("bad", "СЮЖЕТ I: Ты бросил вызов Сон Джин-Ву (-15 Кармы, -20 Отн., +220 🪙).");
      }
    } else if (chNum === 2) {
      arc.stage = 2;
      if (choice === "coop") {
        s.jinwooRelation += 25; s.hunterRelations.kr_jinwoo = s.jinwooRelation;
        s.gold += 450; SL.core.state.addReputation(25); SL.core.state.addKarma(8);
        s.fatigue = Math.min(100, s.fatigue + 18);
        SL.core.state.addLog("good", "СЮЖЕТ II: Вы с Джин-Ву безупречно зачистили скрытый разлом (+450 🪙, +25 Реп., +25 Отн.)!");
      } else {
        s.jinwooRelation -= 30; s.hunterRelations.kr_jinwoo = s.jinwooRelation;
        s.gold += 850; SL.core.state.addKarma(-18);
        SL.core.state.addLog("warn", "СЮЖЕТ II: Ты вырвал ядро аномалии у Джин-Ву из-под носа (+850 🪙, -18 Кармы, -30 Отн.)!");
      }
      SL.core.time.advancePhase(1, 14);
    } else if (chNum === 3) {
      if (choice === "alliance") {
        arc.stage = 3; arc.allyUnlocked = true; arc.finalChoice = "alliance";
        s.jinwooRelation = Math.min(100, s.jinwooRelation + 35);
        s.hunterRelations.kr_jinwoo = s.jinwooRelation;
        SL.core.state.addReputation(120);
        this.awardTitle("t_monarch_ally");
        s.news.unshift({ day: s.day, headline: "ЛЕГЕНДА: Два сильнейших пробуждённых Кореи заключили негласный Союз перед бурей!" });
      } else if (choice === "duel") {
        var jw = SL.core.world.getHunterById("kr_jinwoo");
        var enemy = {
          id: "jw_story_duel", name: "Сон Джин-Ву [Монарх Теней • Дуэль]", rank: "S",
          hp: Math.max(3600, jw ? jw.hp : 3600), maxHp: Math.max(3600, jw ? jw.hp : 3600),
          atk: Math.max(260, jw ? jw.atk : 260), def: Math.max(95, jw ? jw.def : 95), crit: 30,
          gold: 2500, won: 2500000, exp: 0, stones: 0,
          isHorde: false, count: 1, maxCount: 1, poise: 180, maxPoise: 180, brokenTurns: 0,
          telegraph: "Сон Джин-Ву применяет Власть Правителя и Шквал Кинжалов!",
          specialMult: 2.2, injuryChance: 35, bleedChance: 30,
          charging: false, stunned: false, bleedTurns: 0
        };
        s.combat = {
          mode: "jinwoo_story_duel", enemy: enemy, isBoss: true, turn: 1,
          guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
          momentum: 0, playerLine: "vanguard", order: "balanced", markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
          log: [{ type: "sys", text: "⚔ ЧЕСТНАЯ ДУЭЛЬ ДВУХ ИГРОКОВ против Сон Джин-Ву!" }]
        };
        SL.core.state.screen = "combat";
        SL.core.state.saveRun();
        SL.ui.render();
        return;
      } else if (choice === "kill") {
        SL.core.combat.startHunterBattle("kr_jinwoo", true);
        return;
      }
    }

    SL.core.state.saveRun();
    SL.ui.render();
  },

  startArchitectBattle: function() {
    var s = SL.core.state.run;
    SL.ui.closeModal();
    var enemy = {
      id: "boss_architect", name: "Архитектор Системы [ФИНАЛ]", rank: "SS",
      hp: 26000, maxHp: 26000, atk: 1180, def: 420, crit: 36,
      gold: 65000, won: 30000000, exp: 15000, stones: 900,
      isHorde: false, count: 1, maxCount: 1, poise: 240, maxPoise: 240, brokenTurns: 0,
      telegraph: "ШЕСТЬ КРЫЛЬЕВ АРХИТЕКТОРА ЗАГОРАЮТСЯ — ПРИГОВОР СИСТЕМЫ!",
      specialMult: 2.65, injuryChance: 85, bleedChance: 70,
      charging: false, stunned: false, bleedTurns: 0
    };
    s.combat = {
      mode: "architect_boss", enemy: enemy, isBoss: true, turn: 1,
      guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 0, playerLine: "vanguard", order: "balanced", markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🏛 ФИНАЛЬНОЕ ИСПЫТАНИЕ: Архитектор Системы вступает в бой!" }]
    };
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === UI ВКЛАДКИ 🔥 ЭНДГЕЙМ ===
  renderEndgameTab: function() {
    var s = SL.core.state.run;
    this.ensureRunFields(s);
    var cr = s.worldCrisis;
    var arc = s.jinwooArc;
    var gw = s.guildWars;
    var myP = SL.core.state.getPowerRating();

    // 1. Блок Мирового Кризиса
    var crisisHtml = "";
    if (cr) {
      var rankOk = SL.core.state.getRankIndex(s.rank) >= SL.core.state.getRankIndex(cr.reqRank);
      crisisHtml = '<div class="sys-panel pad stack card-danger">' +
        '<div class="sys-title"><span class="txt-danger">[ 🚨 АКТИВНЫЙ МИРОВОЙ КРИЗИС ]</span><span class="pill pill-danger">Осталось: ' + cr.daysLeft + ' дн.</span></div>' +
        '<div style="font-size:14px;font-weight:900;"><span class="rank-badge rank-' + cr.rank + '">' + cr.rank + '</span> ' + cr.name + '</div>' +
        '<div class="txt-dim" style="font-size:11.5px;">' + cr.desc + '</div>' +
        '<div class="txt-gold" style="font-size:11.5px;">Награда: +' + cr.wonReward.toLocaleString("ru-RU") + ' ₩ • +' + cr.goldReward.toLocaleString("ru-RU") + ' 🪙 • +' + cr.repReward + ' Реп. • Титул</div>' +
        '<button class="btn btn-danger pulse-alert" ' + (rankOk ? "" : "disabled") + ' onclick="SL.core.endgame.openCrisisLobby()">' +
          (rankOk ? "🚨 ЗАРЕГИСТРИРОВАТЬ ОТРЯД НА КРИЗИС (Бесплатно)" : "🔒 Нужен ранг не ниже " + cr.reqRank) + '</button>' +
      '</div>';
    } else {
      crisisHtml = '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ МИРОВЫЕ КРИЗИСЫ (' + s.clearedCrises.length + '/' + SL.data.worldCrises.length + ') ]</span><span class="pill">Спокойно</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Кризисы вспыхивают автоматически (Дни 14 / 28 / 45 / 65 / 90) или по запросу в штаб Ассоциации.</div>' +
        '<button class="btn btn-primary" onclick="SL.core.endgame.summonNextCrisisManually()">📡 Запросить экстренный Кризис для моего ранга</button>' +
      '</div>';
    }

    // 2. Сюжетная ветка Сон Джин-Ву
    var ch1Open = s.day >= 5 && arc.stage < 1;
    var myPowEg = SL.core.state.getPowerRating();
    var ch2Open = !s.jinwooDead && s.day >= 15 && myPowEg >= 350 && arc.stage === 1;
    var ch3Open = s.day >= 30 && myPowEg >= 900 && (arc.stage === 2 || (s.jinwooDead && arc.stage < 3));
    var ch4Open = s.day >= 45 && myPowEg >= 1800 && arc.stage >= 3 && !arc.architectCleared;

    var storyHtml = '<div class="sys-panel pad stack card-violet">' +
      '<div class="sys-title"><span class="txt-violet">[ СЮЖЕТ: ВТОРОЙ ИГРОК И СОН ДЖИН-ВУ ]</span><span class="pill pill-violet">Этап ' + arc.stage + '/4</span></div>' +
      '<div class="txt-dim" style="font-size:11.5px;">Статус Джин-Ву: <b>' + (s.jinwooDead ? "☠ Повержен тобой" : "Жив • Отн. " + s.jinwooRelation) + '</b></div>' +
      '<div class="stack" style="gap:5px;">' +
        '<button class="btn ' + (ch1Open ? "btn-violet" : "btn-ghost") + '" style="padding:7px;font-size:11.5px;" ' + (ch1Open ? "" : "disabled") + ' onclick="SL.core.endgame.triggerJinWooChapter(1)">' + (arc.stage >= 1 ? "✔ Глава I: Тень Картенона" : "📜 Глава I: Тень Картенона (День ≥ 5)") + '</button>' +
        '<button class="btn ' + (ch2Open ? "btn-violet" : "btn-ghost") + '" style="padding:7px;font-size:11.5px;" ' + (ch2Open ? "" : "disabled") + ' onclick="SL.core.endgame.triggerJinWooChapter(2)">' + (arc.stage >= 2 ? "✔ Глава II: Аномальный Разлом" : "📜 Глава II: Аномальный Разлом (День ≥ 15, Мощь 350)") + '</button>' +
        '<button class="btn ' + (ch3Open ? "btn-violet" : "btn-ghost") + '" style="padding:7px;font-size:11.5px;" ' + (ch3Open ? "" : "disabled") + ' onclick="SL.core.endgame.triggerJinWooChapter(3)">' + (arc.stage >= 3 ? "✔ Глава III: Встреча Двух Игроков" : "📜 Глава III: Встреча Двух Игроков (День ≥ 30, Мощь 900)") + '</button>' +
        '<button class="btn ' + (ch4Open ? "btn-gold pulse-alert" : "btn-ghost") + '" style="padding:7px;font-size:11.5px;" ' + (ch4Open ? "" : "disabled") + ' onclick="SL.core.endgame.triggerJinWooChapter(4)">' + (arc.architectCleared ? "🏆 ФИНАЛ ПРОЙДЕН: Владыка Системы" : "🏛 Глава IV (ФИНАЛ): Храм Архитектора (День ≥ 45, Мощь 1 800)") + '</button>' +
      '</div></div>';

    // 3. Войны Гильдий
    var tribute = this.getDailyTributeIncome();
    var gwHtml = "";
    if (!s.guild) {
      gwHtml = '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ВОЙНЫ ГИЛЬДИЙ ]</span><span class="pill">Закрыто</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Оснуй собственную гильдию во вкладке <b>🇰🇷 Гильдии Кореи</b> (Ур.10, 2.5М ₩), чтобы объявлять войны и собирать дань с конкурентов!</div></div>';
    } else {
      var rivals = this.getRivalGuilds().slice().sort(function(a, b) { return a.power - b.power; });
      var cdLeft = Math.max(0, gw.cooldownDay - s.day);
      var rCards = rivals.slice(0, 8).map(function(g) {
        var conq = gw.conqueredGuilds.indexOf(g.id) !== -1;
        return '<div class="card stack" style="' + (conq ? "border-color:var(--gold);background:rgba(251,191,36,0.08);" : "") + '">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span> <b>' + g.name + '</b></div>' +
          (conq ? '<span class="pill pill-gold">👑 Дань +' + Math.floor((g.power * 45) / 1000) + 'к/д</span>' : '<span class="txt-dim" style="font-size:11px;">Мощь ' + g.power.toLocaleString("ru-RU") + '</span>') + '</div>' +
          (!conq ? '<div class="grid-2">' +
            '<button class="btn btn-danger" style="padding:5px;font-size:11px;" ' + (cdLeft > 0 ? "disabled" : "") + ' onclick="SL.core.endgame.startGuildWarDuel(\'' + g.id + '\')">⚔ Бой с Главой</button>' +
            '<button class="btn btn-primary" style="padding:5px;font-size:11px;" ' + (cdLeft > 0 ? "disabled" : "") + ' onclick="SL.core.endgame.runGuildWarCampaign(\'' + g.id + '\')">📊 Кампания</button>' +
          '</div>' : '') + '</div>';
      }).join("");

      gwHtml = '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ВОЙНЫ ГИЛЬДИЙ: ' + s.guild.name + ' ]</span><span class="pill pill-gold">Побед: ' + gw.wins + '</span></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Дань территорий: <b class="txt-success">+' + tribute.toLocaleString("ru-RU") + ' ₩/день</b></span>' +
        '<span class="txt-dim">' + (cdLeft > 0 ? "КД войны: " + cdLeft + " дн." : "Мощь войны: " + (myP + Math.floor(s.guild.prestige * 1.35)).toLocaleString("ru-RU")) + '</span></div>' +
        rCards + '</div>';
    }

    // 4. Титулы Эндгейма
    var tHtml = '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ ТИТУЛЫ ЭНДГЕЙМА (' + s.titles.length + '/' + Object.keys(SL.data.titles).length + ') ]</span></div>' +
      (!s.titles.length
        ? '<div class="txt-dim" style="font-size:11.5px;">Титулов пока нет. Проходи Мировые Кризисы, побеждай в Войнах Гильдий и завершай сюжетную ветку!</div>'
        : s.titles.map(function(tid) {
            var t = SL.data.titles[tid];
            return t ? '<div class="card" style="border-color:var(--gold);font-size:11.5px;"><b class="txt-gold">🏆 ' + t.name + '</b><div class="txt-dim">' + t.desc + '</div></div>' : '';
          }).join("")) + '</div>';

    return crisisHtml + storyHtml + gwHtml + tHtml;
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭНДГЕЙМА В ДВИЖОК (БЕЗ ПРАВКИ engine.js / combat.js)
// ==========================================
(function() {
  // 1. Миграция полей при загрузке сохранения
  var origMigrate = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMigrate.call(this, raw);
    SL.core.endgame.ensureRunFields(s);
    s.version = "0.4.0";
    return s;
  };

  // 2. Пассивные бонусы всех заработанных Титулов Эндгейма
  var origPassives = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPassives.call(this);
    var s = this.run;
    if (s && Array.isArray(s.titles)) {
      s.titles.forEach(function(tid) {
        var t = SL.data.titles[tid];
        if (!t || !t.mods) return;
        var m = t.mods;
        if (m.atkPct) p.atkPct += m.atkPct;
        if (m.magicPct) p.magicPct += m.magicPct;
        if (m.crit) p.crit += m.crit;
        if (m.hpPct) p.hpPct += m.hpPct;
        if (m.mpPct) p.mpPct += m.mpPct;
        if (m.def) p.def += m.def;
        if (m.dodge) p.dodge += m.dodge;
        if (m.goldPct) p.goldPct += m.goldPct;
      });
    }
    return p;
  };

  // 3. Ежедневный тик: Дань захваченных гильдий + Проверка/тик Мировых Кризисов
  var origOnNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var s = SL.core.state.run;
    if (s) {
      var trib = SL.core.endgame.getDailyTributeIncome();
      if (trib > 0) {
        s.won += trib;
        SL.core.state.addLog("good", "Дань покорённых гильдий: +" + trib.toLocaleString("ru-RU") + " ₩.");
      }
    }
    origOnNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.endgame.checkCrisisSpawn();
    }
  };

  // 4. Перенос флага isCrisis при запуске Врат из Лобби
  var origLaunch = SL.core.raid.launchGate;
  SL.core.raid.launchGate = function() {
    var s = SL.core.state.run;
    var lbGateId = this.lobby ? this.lobby.gateId : null;
    var gRef = (s && lbGateId) ? s.activeGates.find(function(x) { return x.id === lbGateId; }) : null;
    origLaunch.call(this);
    if (gRef && gRef.isCrisis && s.currentGate && s.currentGate.id === gRef.id) {
      s.currentGate.isCrisis = true;
      s.currentGate.crisisId = gRef.crisisId;
      SL.core.state.saveRun();
      SL.ui.render();
    }
  };

  // 5. Подстановка уникальных Предбоссов и Боссов в Кризисных Вратах
  var origExplore = SL.core.world.exploreGateRoom;
  SL.core.world.exploreGateRoom = function() {
    var s = SL.core.state.run, g = s ? s.currentGate : null;
    if (g && g.isCrisis && g.crisisId) {
      var crDef = SL.data.worldCrises.find(function(x) { return x.id === g.crisisId; });
      if (crDef) {
        if (g.room >= g.roomsTotal) {
          SL.core.combat.start(crDef.boss, true);
          return;
        }
        if (g.room === crDef.minibossRoom) {
          SL.core.combat.start(crDef.miniboss, false);
          return;
        }
      }
    }
    return origExplore.call(this);
  };

  // 6. Перехват победы в Эндгейм-боях (Кризисы, Войны Гильдий, Сюжет Джин-Ву, Архитектор)
  var origVictory = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!c) return origVictory.call(this);
    SL.core.endgame.ensureRunFields(s);

    if (c.mode === "guild_war") {
      var targetG = SL.core.endgame.getRivalGuilds().find(function(x) { return x.id === c.guildWarTargetId; });
      s.combat = null; SL.core.state.screen = "main";
      if (targetG) SL.core.endgame.onGuildWarVictory(targetG, true);
      SL.core.time.advancePhase(1, 16);
      SL.ui.render();
      return;
    }

    if (c.mode === "jinwoo_story_duel") {
      s.jinwooArc.stage = 3;
      s.jinwooArc.duelWon = true;
      s.jinwooArc.finalChoice = "duel";
      s.gold += 2500;
      SL.core.state.addReputation(150);
      s.jinwooRelation = Math.min(100, s.jinwooRelation + 25);
      s.hunterRelations.kr_jinwoo = s.jinwooRelation;
      SL.core.endgame.awardTitle("t_monarch_equal");
      s.news.unshift({ day: s.day, headline: "СЕНСАЦИЯ ВЕКА: Второй Игрок одолел Монарха Теней в честной дуэли!" });
      SL.core.state.addLog("sys", "СЮЖЕТ III: Победа над Сон Джин-Ву! +2 500 🪙, +150 Реп., Титул «Равный Монарху»!");
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 16);
      SL.ui.render();
      return;
    }

    if (c.mode === "architect_boss") {
      s.jinwooArc.stage = 4;
      s.jinwooArc.architectCleared = true;
      s.gold += 65000;
      s.won += 30000000;
      SL.core.state.addReputation(500);
      SL.core.endgame.awardTitle("t_system_lord");
      s.news.unshift({ day: s.day, headline: "АБСОЛЮТНАЯ ВЕРШИНА: Архитектор Системы пал! Второй Игрок стал Владыкой Системы!" });
      SL.core.state.addLog("sys", "🏛 ФИНАЛ ПРОЙДЕН! +65 000 🪙, +30 000 000 ₩, +500 Реп., Титул «Владыка Системы»!");
      SL.ui.toast("ТЫ ПОКОРИЛ СИСТЕМУ! ТИТУЛ «ВЛАДЫКА СИСТЕМЫ»!", "gold");
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 18);
      SL.ui.render();
      return;
    }

    // Проверка завершения Мирового Кризиса при победе над его финальным Боссом
    var crisisToComplete = (c.mode === "gate" && c.isBoss && s.currentGate && s.currentGate.isCrisis) ? s.currentGate.crisisId : null;
    origVictory.call(this);

    if (crisisToComplete) {
      var crDef = SL.data.worldCrises.find(function(x) { return x.id === crisisToComplete; });
      if (crDef) {
        if (s.clearedCrises.indexOf(crDef.id) === -1) s.clearedCrises.push(crDef.id);
        s.worldCrisis = null;
        s.won += crDef.wonReward;
        s.gold += crDef.goldReward;
        SL.core.state.addReputation(crDef.repReward);
        SL.core.endgame.awardTitle(crDef.titleId);
        var hMsg = "🏆 МИРОВОЙ КРИЗИС ОСТАНОВЛЕН: «" + crDef.name + "» закрыт отрядом " + s.name + "!";
        s.news.unshift({ day: s.day, headline: hMsg });
        SL.core.state.addLog("sys", hMsg + " Премия Ассоциации: +" + crDef.wonReward.toLocaleString("ru-RU") + " ₩, +" + crDef.goldReward.toLocaleString("ru-RU") + " 🪙, +" + crDef.repReward + " Реп.!");
        SL.core.state.saveRun();
        SL.ui.render();
      }
    }
  };

  // 7. Обработка поражения в Дуэли Джин-Ву или Войне Гильдий (без тяжёлой госпитальной эвакуации в честной дуэли)
  var origDefeat = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.mode === "jinwoo_story_duel") {
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.25));
      s.fatigue = Math.min(100, s.fatigue + 25);
      s.jinwooRelation = Math.min(100, s.jinwooRelation + 10);
      SL.core.state.addLog("warn", "ДУЭЛЬ С ДЖИН-ВУ: Ты уступил Монарху Теней, но он уважает твою силу (+10 Отн.). Можешь взять реванш!");
      SL.ui.toast("Ты уступил в дуэли — попробуй позже!", "warn");
      s.combat = null; this.screen = "main";
      SL.core.time.advancePhase(1, 14); SL.ui.render(); return;
    }
    if (c && c.mode === "guild_war") {
      SL.core.endgame.ensureRunFields(s);
      s.guildWars.losses += 1;
      s.guildWars.cooldownDay = s.day + 3;
    }
    return origDefeat.call(this, cause, repPenalty);
  };

  // 8. Встраиваем вкладку 🔥 Эндгейм в tabWorld, баннер Кризиса в tabCity и Титулы в viewProfile
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var s = SL.core.state.run;
    SL.core.endgame.ensureRunFields(s);
    var crisisDot = s.worldCrisis ? " 🚨" : "";
    if (this.worldTab === "endgame") {
      var myP = SL.core.state.getPowerRating();
      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "my_party", lbl: "👥 Отряд (" + (1 + SL.core.world.getPartyMembers().length) + "/8)" },
        { id: "npcs", lbl: "🤝 Биржа NPC" },
        { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
        { id: "world_hunters", lbl: "🏆 Топ Мира" },
        { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
        { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
        { id: "canon", lbl: "📜 Хроника" }
      ].map(function(t) { return '<button class="chip ' + (SL.ui.worldTab === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>'; }).join("");
      return this.renderBanner("world_crisis.jpg", "red", "ЭНДГЕЙМ • ФИНАЛЬНЫЙ РУБЕЖ", "Кризисы, Войны Гильдий и Сюжет", "Титулов: " + s.titles.length + " • Мощь: " + myP.toLocaleString("ru-RU")) +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + SL.core.endgame.renderEndgameTab() + '</div>';
    }
    var html = origTabWorld.call(this);
    var chipBtn = '<button class="chip" onclick="SL.ui.setWorldTab(\'endgame\')">🔥 Эндгейм' + crisisDot + '</button>';
    return html.replace('<div class="chip-row">', '<div class="chip-row">' + chipBtn);
  };

  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (s && s.worldCrisis) {
      var alertBtn = '<button class="btn btn-danger pulse-alert" onclick="SL.ui.worldTab=\'endgame\';SL.ui.goTab(\'world\')">🚨 МИРОВОЙ КРИЗИС: ' + s.worldCrisis.name + ' (Осталось ' + s.worldCrisis.daysLeft + ' дн.) ▸</button>';
      html = html.replace('<div class="sys-panel pad stack">', alertBtn + '<div class="sys-panel pad stack">');
    }
    return html;
  };

  var origProfile = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProfile.call(this);
    var s = SL.core.state.run;
    SL.core.endgame.ensureRunFields(s);
    if (s && s.titles.length > 0) {
      var tList = s.titles.map(function(id) {
        var t = SL.data.titles[id];
        return t ? '<span class="pill pill-gold">🏆 ' + t.name + '</span>' : '';
      }).join(" ");
      var tBlock = '<div class="sys-panel pad stack" style="border-color:var(--gold);"><div class="sys-title"><span class="txt-gold">[ ТИТУЛЫ ЭНДГЕЙМА (' + s.titles.length + ') ]</span></div><div class="chip-row">' + tList + '</div></div>';
      var marker = '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ЭКИПИРОВКА И БЫТ ]</span></div>';
      if (html.indexOf(marker) !== -1) html = html.replace(marker, tBlock + marker);
      else html = html + tBlock;
    }
    return html;
  };

  // 9. Финальный подзаголовок Главного Меню v0.4.0
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "Этап 5Б • Тактические приказы отряду и окончательная смерть NPC в бою",
      "v0.4.0 ФИНАЛ • Мировые Кризисы, Войны Гильдий, Сюжет Джин-Ву и Отряд 8 vs Орды"
    );
  };
})();
