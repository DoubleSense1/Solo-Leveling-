window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 13/20 (v0.6.2): АРЕНЫ ГИЛЬДИЙ И ТУРНИР 30 ГИЛЬДИЙ РАЗ В 100 ДНЕЙ
// Честные рейтинговые бои на Арене Гильдий (6 лиг, 2 боя/день, без пермасмерти),
// Плей-офф Турнир 30 Гильдий каждые 100 дней (1/8 → 1/4 → 1/2 → Финал),
// Зал Чемпионов и Титулы Арены!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.2";
}

(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_arena_master = {
    id: "t_arena_master",
    name: "Гладиатор Арены Гильдий",
    mods: { atkPct: 10, crit: 7, dodge: 5 },
    desc: "Достигнута лига Платина (1 900+ рейтинга) на Арене Гильдий (+10% урона, +7% крита, +5% уворота)."
  };
  SL.data.titles.t_tourney_champ = {
    id: "t_tourney_champ",
    name: "Чемпион Турнира Гильдий",
    mods: { atkPct: 15, hpPct: 12, crit: 10, goldPct: 15 },
    desc: "Победа в Гранд-Турнире 30 Гильдий (+15% урона, +12% HP, +10% крита, +15% Золота)."
  };
})();

SL.core.arena = {
  LEAGUES: [
    { min: 3000, name: "👑 Грандмастер", pill: "pill-violet", rewardMult: 2.4 },
    { min: 2400, name: "💎 Мастер",      pill: "pill-gold",   rewardMult: 1.9 },
    { min: 1900, name: "🔷 Платина",     pill: "pill-gold",   rewardMult: 1.5 },
    { min: 1500, name: "🥇 Золото",      pill: "pill-gold",   rewardMult: 1.25 },
    { min: 1200, name: "🥈 Серебро",     pill: "",            rewardMult: 1.1 },
    { min: 0,    name: "🥉 Бронза",      pill: "",            rewardMult: 1.0 }
  ],

  ROUND_NAMES: ["1/8 финала", "1/4 финала", "Полуфинал", "ФИНАЛ ТУРНИРА"],

  ensureFields: function(s) {
    if (!s) return;
    if (!s.arenaState || typeof s.arenaState !== "object") {
      s.arenaState = {
        rating: 1000,
        wins: 0,
        losses: 0,
        matchesToday: 0,
        lastMatchDay: 0,
        opponentsDay: 0,
        opponents: [], // [hunterId, ...]
        tourneyTitles: 0,
        championsHistory: [], // [{ cycleDay, winnerGuild, winnerFlag, runnerUp, isPlayer }]
        activeTourney: null // { cycleDay, endsOnDay, entered, eliminated, won, roundIdx, bracket, playerGuildName, playerGuildId }
      };
    }
    var a = s.arenaState;
    if (typeof a.rating !== "number") a.rating = 1000;
    if (typeof a.wins !== "number") a.wins = 0;
    if (typeof a.losses !== "number") a.losses = 0;
    if (typeof a.matchesToday !== "number") a.matchesToday = 0;
    if (typeof a.lastMatchDay !== "number") a.lastMatchDay = 0;
    if (!Array.isArray(a.opponents)) a.opponents = [];
    if (!Array.isArray(a.championsHistory)) a.championsHistory = [];
    if (typeof a.tourneyTitles !== "number") a.tourneyTitles = 0;
    if (a.lastMatchDay !== s.day) {
      a.matchesToday = 0;
      a.lastMatchDay = s.day;
    }
    if (a.opponentsDay !== s.day || a.opponents.length === 0) {
      this.rollDailyOpponents(s);
    }
  },

  getLeague: function(rating) {
    var r = typeof rating === "number" ? rating : 1000;
    for (var i = 0; i < this.LEAGUES.length; i++) {
      if (r >= this.LEAGUES[i].min) return this.LEAGUES[i];
    }
    return this.LEAGUES[this.LEAGUES.length - 1];
  },

  getNextTourneyDay: function(day) {
    var d = day || 1;
    if (d % 100 === 0) return d;
    return Math.ceil(d / 100) * 100;
  },

  getAll30Guilds: function() {
    return (SL.data.koreanGuilds || []).concat(SL.data.worldGuilds || []);
  },

  getPlayerGuildIdentity: function(s) {
    if (!s) return null;
    if (s.guild) {
      return {
        id: "player_own_guild",
        name: s.guild.name,
        flag: "🇰🇷",
        rank: s.rank,
        power: SL.core.state.getPowerRating() + (s.guild.prestige || 0) + (s.guild.level || 1) * 350,
        isOwn: true
      };
    }
    if (s.joinedGuild && SL.core.myGuild) {
      var jg = SL.core.myGuild.getJoinedGuildObj();
      if (jg) {
        return {
          id: jg.id,
          name: jg.name,
          flag: jg.flag || "🇰🇷",
          rank: jg.rank,
          power: SL.core.guilds.getLiveGuildPower(jg) + Math.round(SL.core.state.getPowerRating() * 0.5),
          isJoined: true
        };
      }
    }
    return null;
  },

  // === ПОДБОР 3 СОПЕРНИКОВ ДНЯ НА АРЕНЕ ===
  rollDailyOpponents: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s || !s.arenaState) return;
    var myP = SL.core.state.getPowerRating();
    var alive = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); }).filter(function(h) {
      if (h.isDead || h.id === "kr_jinwoo" || h.injuredDays > 0) return false;
      if (s.party && s.party.indexOf(h.id) !== -1) return false;
      return true;
    });
    if (!alive.length) { s.arenaState.opponents = []; s.arenaState.opponentsDay = s.day; return; }

    function pickNear(targetP, used) {
      var sorted = alive.filter(function(h) { return !used[h.id]; }).sort(function(a, b) {
        return Math.abs(a.power - targetP) - Math.abs(b.power - targetP);
      });
      if (!sorted.length) return null;
      var topSlice = sorted.slice(0, Math.min(6, sorted.length));
      var pick = topSlice[Math.floor(Math.random() * topSlice.length)];
      if (pick) used[pick.id] = true;
      return pick;
    }

    var used = {};
    var easy = pickNear(Math.max(40, Math.round(myP * 0.78)), used);
    var med  = pickNear(Math.max(60, Math.round(myP * 1.02)), used);
    var hard = pickNear(Math.max(95, Math.round(myP * 1.28)), used);

    var out = [];
    if (easy) out.push({ id: easy.id, tier: "Лёгкий",   ptsWin: 22, ptsLoss: 14, mult: 0.90 });
    if (med)  out.push({ id: med.id,  tier: "Равный",   ptsWin: 32, ptsLoss: 16, mult: 1.15 });
    if (hard) out.push({ id: hard.id, tier: "Вызов 🔥", ptsWin: 46, ptsLoss: 12, mult: 1.45 });

    s.arenaState.opponents = out;
    s.arenaState.opponentsDay = s.day;
  },

  startArenaMatch: function(idx) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.arenaState;
    if (a.matchesToday >= 2) {
      SL.ui.toast("Лимит Арены на сегодня исчерпан (2/2 боя)! Приходи завтра.", "warn");
      return;
    }
    if (s.fatigue >= 88) { SL.ui.toast("Слишком устал для выхода на Арену!", "danger"); return; }
    var oppCfg = a.opponents[idx];
    if (!oppCfg) return;
    var h = SL.core.world.getHunterById(oppCfg.id);
    if (!h || h.isDead) {
      this.rollDailyOpponents(s);
      SL.ui.toast("Соперник выбыл — список обновлён!", "warn");
      SL.ui.render();
      return;
    }

    var enemy = {
      id: h.id, name: h.name + " [АРЕНА]", rank: h.officialRank || h.rank,
      hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit,
      gold: 0, won: 0, exp: 0, stones: 0,
      isHorde: false, count: 1, maxCount: 1,
      poise: 140, maxPoise: 140, brokenTurns: 0,
      telegraph: h.name + " применяет коронный приём: «" + h.signature + "»!",
      specialMult: 1.85, injuryChance: 0, bleedChance: 20,
      charging: false, stunned: false, bleedTurns: 0
    };

    s.combat = {
      mode: "guild_arena",
      arenaOppId: h.id,
      arenaOppName: h.name,
      arenaOppGuild: h.guild,
      arenaTier: oppCfg.tier,
      arenaPtsWin: oppCfg.ptsWin,
      arenaPtsLoss: oppCfg.ptsLoss,
      arenaMult: oppCfg.mult,
      enemy: enemy,
      isBoss: false,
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
      log: [{ type: "sys", text: "🏟 РЕЙТИНГОВЫЙ БОЙ НА АРЕНЕ ГИЛЬДИЙ (" + oppCfg.tier + ") против " + h.name + " (" + h.guild + ")! Без смертельных правил." }]
    };
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // ==========================================
  // ГРАНД-ТУРНИР 30 ГИЛЬДИЙ (КАЖДЫЕ 100 ДНЕЙ!)
  // ==========================================
  tickDaily: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.arenaState;

    // 1. Открытие нового Гранд-Турнира каждые 100 дней (День 100, 200, 300...)
    if (s.day >= 100 && s.day % 100 === 0 && (!a.activeTourney || a.activeTourney.cycleDay !== s.day)) {
      a.activeTourney = {
        cycleDay: s.day,
        endsOnDay: s.day + 10,
        entered: false,
        eliminated: false,
        won: false,
        roundIdx: 0,
        bracket: null,
        playerGuildName: null,
        playerGuildId: null
      };
      var msg = "🏟 ГРАНД-ТУРНИР 30 ГИЛЬДИЙ (ДЕНЬ " + s.day + ") ОТКРЫТ! Регистрация и плей-офф открыты 10 дней (до Дня " + (s.day + 10) + ")!";
      s.news.unshift({ day: s.day, tag: "ТУРНИР", kind: "world", headline: msg });
      if (s.news.length > 80) s.news.pop();
      SL.core.state.addLog("sys", msg);
    }

    // 2. Автозавершение турнира, если прошли 10 дней окна
    if (a.activeTourney && s.day > a.activeTourney.endsOnDay) {
      this.finalizeExpiredTourney(s);
    }
  },

  finalizeExpiredTourney: function(s) {
    var a = s.arenaState, t = a.activeTourney;
    if (!t) return;
    if (!t.won) {
      // Если игрок не доиграл или не участвовал — коронуем сильнейшую NPC-гильдию!
      var topG = this.getAll30Guilds().map(function(g) {
        return { g: g, p: SL.core.guilds.getLiveGuildPower(g) * (0.88 + Math.random() * 0.24) };
      }).sort(function(x, y) { return y.p - x.p; });
      var champ = topG[0] ? topG[0].g : { name: "Гильдия «Падальщики»", flag: "🇺🇸" };
      var runner = topG[1] ? topG[1].g : { name: "Бюро Семи Звёзд", flag: "🇨🇳" };
      a.championsHistory.unshift({
        cycleDay: t.cycleDay,
        winnerGuild: champ.name,
        winnerFlag: champ.flag || "🇰🇷",
        runnerUp: runner.name,
        isPlayer: false
      });
      var msg = "🏆 ИТОГИ ТУРНИРА 30 ГИЛЬДИЙ (День " + t.cycleDay + "): Чемпионом стала " + champ.name + " (в финале повержена " + runner.name + ")!";
      s.news.unshift({ day: s.day, tag: "ТУРНИР", kind: "world", headline: msg });
      if (s.news.length > 80) s.news.pop();
      SL.core.state.addLog("sys", msg);
    }
    a.activeTourney = null;
  },

  enterTournament: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.arenaState, t = a.activeTourney;
    if (!t) { SL.ui.toast("Сейчас нет открытого Турнира Гильдий!", "warn"); return; }
    if (t.entered) { SL.ui.toast("Ты уже зарегистрирован в сетке!", "warn"); return; }

    var pg = this.getPlayerGuildIdentity(s);
    if (!pg && SL.core.state.getRankIndex(s.rank) < 2) {
      SL.ui.toast("Для участия в Турнире вступи в одну из 30 гильдий (вкладка 🏛 Моя Гильдия) или достигни C-ранга!", "danger");
      return;
    }

    var playerTeam = pg || {
      id: "player_solo_invite",
      name: "Вольный претендент (" + s.name + ")",
      flag: "🇰🇷",
      rank: s.rank,
      power: SL.core.state.getPowerRating()
    };

    // Отбираем 15 других гильдий из 30 (отсортированных с разбросом, чтобы в первых раундах были по силам, а в финале — гранды!)
    var others = this.getAll30Guilds().filter(function(g) { return g.id !== playerTeam.id; }).map(function(g) {
      return {
        id: g.id, name: g.name, flag: g.flag || "🇰🇷", rank: g.rank,
        power: SL.core.guilds.getLiveGuildPower(g)
      };
    });
    // Смешиваем корейские и мировые гильдии в сетку из 16 команд (позиция 0 — команда игрока, далее по нарастанию!)
    others.sort(function(x, y) { return x.power - y.power; });
    var picked15 = [];
    // Берём 4 средние/нижние, 6 сильных, 5 топ-грандов — чтобы сетка 1/8 → Финал шла по возрастающей!
    var step = Math.max(1, Math.floor(others.length / 15));
    for (var i = 0; i < others.length && picked15.length < 15; i += step) {
      picked15.push(others[i]);
    }
    while (picked15.length < 15 && others.length > picked15.length) {
      var cand = others[others.length - 1 - picked15.length];
      if (cand && !picked15.some(function(x) { return x.id === cand.id; })) picked15.push(cand);
      else break;
    }

    // Ставим соперника 1/8 из более доступной половины, а топ-грандов — в верхнюю часть сетки
    var bracket16 = [
      Object.assign({}, playerTeam, { isPlayerTeam: true }),
      picked15[1] || picked15[0],
      picked15[3] || picked15[2],
      picked15[5] || picked15[4],
      picked15[6], picked15[8],
      picked15[7], picked15[10],
      picked15[0], picked15[9],
      picked15[2], picked15[11],
      picked15[4], picked15[12],
      picked15[13], picked15[14]
    ].filter(Boolean);
    while (bracket16.length < 16) bracket16.push(others[bracket16.length % others.length]);

    t.entered = true;
    t.roundIdx = 0;
    t.playerGuildId = playerTeam.id;
    t.playerGuildName = playerTeam.name;
    t.bracket = bracket16; // текущий список выживших команд (16 -> 8 -> 4 -> 2 -> 1)

    SL.core.state.addLog("sys", "🏟 РЕГИСТРАЦИЯ НА ТУРНИР 30 ГИЛЬДИЙ: «" + playerTeam.name + "» выходит в 1/8 финала против «" + bracket16[1].name + "»!");
    SL.ui.toast("Ты в 1/8 финала Гранд-Турнира!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  pickChampionForGuild: function(guildEntry, roundIdx) {
    var roster = SL.core.guilds ? SL.core.guilds.getRoster(guildEntry.id).filter(function(h) { return !h.isDead; }) : [];
    roster.sort(function(a, b) { return b.power - a.power; });
    var rep = roster[0] || null;

    var s = SL.core.state.run;
    var myP = SL.core.state.getPowerRating();
    // Балансируем чемпиона раунда так, чтобы 1/8 была честной, а финал — по-настоящему тяжёлым испытанием!
    var roundScale = [0.85, 1.05, 1.25, 1.48][roundIdx] || 1.0;
    var baseHp  = rep ? rep.hp  : Math.max(250, Math.round(myP * 0.9));
    var baseAtk = rep ? rep.atk : Math.max(30,  Math.round(myP * 0.14));
    var baseDef = rep ? rep.def : Math.max(10,  Math.round(myP * 0.05));

    // Ограничиваем слишком дикий разрыв в 1/8 и 1/4, но в Финале гранды бьют почти в полную силу!
    var capFactor = [1.35, 1.65, 2.0, 2.8][roundIdx] || 2.0;
    var playerRefHp = Math.max(120, s.maxHp);
    var hp  = Math.min(Math.round(playerRefHp * 2.2 * capFactor), Math.max(120, Math.round(baseHp * roundScale)));
    var atk = Math.min(Math.round((s.stats.str + s.stats.int + SL.core.state.getWeapon().atk) * 0.95 * capFactor), Math.max(18, Math.round(baseAtk * roundScale)));
    var def = Math.max(6, Math.round(baseDef * Math.min(1.3, roundScale)));

    return {
      id: rep ? rep.id : ("champ_" + guildEntry.id),
      name: (rep ? rep.name : "Чемпион «" + guildEntry.name.replace("Гильдия ", "") + "»") + " [" + this.ROUND_NAMES[roundIdx] + "]",
      rawName: rep ? rep.name : guildEntry.name,
      rank: rep ? (rep.officialRank || rep.rank) : (guildEntry.rank || "A"),
      hp: hp, maxHp: hp, atk: atk, def: def, crit: rep ? Math.min(35, rep.crit || 18) : 20,
      gold: 0, won: 0, exp: 0, stones: 0,
      isHorde: false, count: 1, maxCount: 1,
      poise: 150 + roundIdx * 25, maxPoise: 150 + roundIdx * 25, brokenTurns: 0,
      telegraph: (rep ? rep.name : "Чемпион гильдии") + " выпускает турнирную ульту!",
      specialMult: 1.95 + roundIdx * 0.1, injuryChance: 0, bleedChance: 25,
      charging: false, stunned: false, bleedTurns: 0
    };
  },

  startNextTourneyRound: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var t = s.arenaState.activeTourney;
    if (!t || !t.entered || t.eliminated || t.won || !t.bracket || t.bracket.length < 2) return;
    if (s.fatigue >= 90) { SL.ui.toast("Ты слишком истощён — отдохни перед раундом турнира!", "danger"); return; }

    var oppGuild = t.bracket[1];
    var enemy = this.pickChampionForGuild(oppGuild, t.roundIdx);

    s.combat = {
      mode: "guild_tourney",
      tourneyRoundIdx: t.roundIdx,
      tourneyOppGuild: oppGuild.name,
      tourneyOppFlag: oppGuild.flag || "🇰🇷",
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
      log: [{ type: "sys", text: "🏆 ГРАНД-ТУРНИР • " + this.ROUND_NAMES[t.roundIdx].toUpperCase() + "! «" + t.playerGuildName + "» vs «" + oppGuild.name + "» (" + enemy.rawName + ")!" }]
    };
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  advanceTourneyAfterWin: function(s, c) {
    var a = s.arenaState, t = a.activeTourney;
    if (!t || !t.bracket) return;
    var rIdx = t.roundIdx;
    var defeatedGuild = t.bracket[1];

    // Симулируем параллельные пары текущего раунда по живой мощи гильдий!
    var nextBracket = [t.bracket[0]];
    for (var i = 2; i < t.bracket.length; i += 2) {
      var gA = t.bracket[i], gB = t.bracket[i + 1];
      if (!gB) { nextBracket.push(gA); continue; }
      var scoreA = gA.power * (0.82 + Math.random() * 0.36);
      var scoreB = gB.power * (0.82 + Math.random() * 0.36);
      nextBracket.push(scoreA >= scoreB ? gA : gB);
    }

    // Промежуточная награда за проход раунда
    var wonStep  = [220000, 480000, 1100000, 3500000][rIdx] || 220000;
    var goldStep = [260, 560, 1250, 3800][rIdx] || 260;
    var repStep  = [18, 35, 65, 160][rIdx] || 18;
    s.won += wonStep; s.gold += goldStep;
    SL.core.state.addReputation(repStep);
    if (s.guild) s.guild.prestige += (80 * (rIdx + 1));
    if (s.joinedGuild) s.joinedGuild.contribution += (60 * (rIdx + 1));

    // Восстанавливаем часть сил после арены
    s.hp = Math.min(s.maxHp, s.hp + Math.floor(s.maxHp * 0.35));
    s.mp = Math.min(s.maxMp, s.mp + Math.floor(s.maxMp * 0.45));

    t.bracket = nextBracket;
    t.roundIdx += 1;

    if (t.bracket.length <= 1 || t.roundIdx >= 4) {
      // ПОБЕДА В ГРАНД-ТУРНИРЕ 30 ГИЛЬДИЙ!
      t.won = true;
      a.tourneyTitles = (a.tourneyTitles || 0) + 1;
      a.rating += 120;
      a.wins += 1;
      a.championsHistory.unshift({
        cycleDay: t.cycleDay,
        winnerGuild: t.playerGuildName,
        winnerFlag: "🇰🇷",
        runnerUp: defeatedGuild ? defeatedGuild.name : "Финалист",
        isPlayer: true
      });
      if (SL.core.endgame) SL.core.endgame.awardTitle("t_tourney_champ");
      var champMsg = "🏆 ЧЕМПИОН ТУРНИРА 30 ГИЛЬДИЙ (День " + t.cycleDay + ")! «" + t.playerGuildName + "» одолела «" + (defeatedGuild ? defeatedGuild.name : "соперника") + "» в финале!";
      s.news.unshift({ day: s.day, tag: "ЧЕМПИОН", kind: "personal", headline: champMsg });
      SL.core.state.addLog("sys", champMsg + " Гран-при: +₩" + wonStep.toLocaleString("ru-RU") + ", +🪙" + goldStep + ", +" + repStep + " Реп.!");
      SL.ui.toast("🏆 ВЫ ЧЕМПИОН ГРАНД-ТУРНИРА 30 ГИЛЬДИЙ!", "gold");
      a.activeTourney = null;
    } else {
      a.rating += 35;
      a.wins += 1;
      SL.core.state.addLog("good", "🏆 ТУРНИР (" + this.ROUND_NAMES[rIdx] + "): «" + t.playerGuildName + "» прошла дальше! +₩" + wonStep.toLocaleString("ru-RU") + ", +🪙" + goldStep + ", +" + repStep + " Реп. Следующий: «" + t.bracket[1].name + "».");
      SL.ui.toast("Победа! Выход в " + this.ROUND_NAMES[t.roundIdx] + "!", "gold");
    }
  },

  handleTourneyElimination: function(s, c) {
    var a = s.arenaState, t = a.activeTourney;
    if (!t) return;
    t.eliminated = true;
    a.losses += 1;
    // Досимулируем оставшиеся матчи и сразу определим чемпиона этого 100-дневного цикла
    var surv = (t.bracket || []).slice(1); // соперник, выбивший игрока, идёт дальше
    while (surv.length > 1) {
      var nxt = [];
      for (var i = 0; i < surv.length; i += 2) {
        if (!surv[i + 1]) { nxt.push(surv[i]); continue; }
        var pA = surv[i].power * (0.85 + Math.random() * 0.30);
        var pB = surv[i + 1].power * (0.85 + Math.random() * 0.30);
        nxt.push(pA >= pB ? surv[i] : surv[i + 1]);
      }
      surv = nxt;
    }
    var winner = surv[0] || { name: c.tourneyOppGuild || "Гильдия", flag: "🌍" };
    a.championsHistory.unshift({
      cycleDay: t.cycleDay,
      winnerGuild: winner.name,
      winnerFlag: winner.flag || "🇰🇷",
      runnerUp: t.playerGuildName,
      isPlayer: false
    });
    var msg = "🏟 ВЫЛЕТ ИЗ ТУРНИРА (" + this.ROUND_NAMES[t.roundIdx] + "): «" + c.tourneyOppGuild + "» оказалась сильнее. Чемпионом цикла стала «" + winner.name + "»!";
    SL.core.state.addLog("warn", msg);
    s.news.unshift({ day: s.day, tag: "ТУРНИР", kind: "world", headline: "🏆 Турнир 30 Гильдий (День " + t.cycleDay + "): победа досталась «" + winner.name + "»!" });
    a.activeTourney = null;
  },

  // === ОТРИСОВКА ВКЛАДКИ 🏟 АРЕНА ГИЛЬДИЙ ===
  renderArenaTab: function() {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var a = s.arenaState;
    var lg = this.getLeague(a.rating);
    var nextTDay = this.getNextTourneyDay(s.day);
    var daysToT = Math.max(0, nextTDay - s.day);
    var t = a.activeTourney;

    // 1. Блок Гранд-Турнира 30 Гильдий (раз в 100 дней)
    var tourneyHtml = "";
    if (t) {
      var remDays = Math.max(0, t.endsOnDay - s.day);
      if (!t.entered) {
        var pg = this.getPlayerGuildIdentity(s);
        var canEnter = !!pg || SL.core.state.getRankIndex(s.rank) >= 2;
        tourneyHtml = '<div class="sys-panel pad stack" style="border-color:var(--gold);background:rgba(251,191,36,0.09);">' +
          '<div class="sys-title"><span class="txt-gold">[ 🏆 ГРАНД-ТУРНИР 30 ГИЛЬДИЙ ОТКРЫТ! ]</span><span class="pill pill-gold">Окно: ' + remDays + ' дн.</span></div>' +
          '<div style="font-size:12px;">Плей-офф на 16 сильнейших гильдий мира (1/8 → 1/4 → 1/2 → Финал)! Главный приз: <b>3.5М ₩ • 3 800 🪙 • +160 Реп. • Титул Чемпиона</b>.</div>' +
          '<div class="txt-dim" style="font-size:11px;">Представляешь: <b>' + (pg ? pg.name : "Вольный претендент (нужен C-ранг или вступи в гильдию)") + '</b></div>' +
          '<button class="btn btn-gold pulse-alert" ' + (canEnter ? "" : "disabled") + ' onclick="SL.core.arena.enterTournament()">🏆 ЗАРЕГИСТРИРОВАТЬСЯ В СЕТКУ 1/8 ФИНАЛА</button>' +
        '</div>';
      } else {
        var curRound = this.ROUND_NAMES[t.roundIdx] || "Финал";
        var opp = (t.bracket && t.bracket[1]) ? t.bracket[1] : { name: "Соперник", flag: "🌍", rank: "A" };
        var pairsHtml = "";
        if (t.bracket && t.bracket.length >= 2) {
          for (var i = 0; i < t.bracket.length; i += 2) {
            var g1 = t.bracket[i], g2 = t.bracket[i + 1];
            if (!g2) continue;
            var isMyPair = (i === 0);
            pairsHtml += '<div class="row-between" style="font-size:10.5px;padding:3px 6px;border-radius:4px;' + (isMyPair ? "background:rgba(251,191,36,0.16);border:1px solid var(--gold);" : "background:rgba(255,255,255,0.03);") + '">' +
              '<span>' + (isMyPair ? '★ ' : '') + (g1.flag || '🇰🇷') + ' <b>' + g1.name.replace("Гильдия ", "") + '</b></span>' +
              '<span class="txt-dim">vs</span>' +
              '<span>' + (g2.flag || '🇰🇷') + ' <b>' + g2.name.replace("Гильдия ", "") + '</b></span></div>';
          }
        }
        tourneyHtml = '<div class="sys-panel pad stack" style="border-color:var(--gold);">' +
          '<div class="sys-title"><span class="txt-gold">[ 🏆 СЕТКА ТУРНИРА: ' + curRound.toUpperCase() + ' ]</span><span class="pill pill-gold">Осталось ' + remDays + ' дн.</span></div>' +
          '<div class="card" style="font-size:12px;">Твой матч: <b class="txt-gold">' + t.playerGuildName + '</b> vs <b class="txt-danger">' + opp.name + ' [' + opp.rank + ']</b></div>' +
          '<div class="stack" style="gap:4px;">' + pairsHtml + '</div>' +
          '<button class="btn btn-gold pulse-alert" onclick="SL.core.arena.startNextTourneyRound()">⚔ ВЫЙТИ НА БОЙ: ' + curRound.toUpperCase() + '</button>' +
        '</div>';
      }
    } else {
      tourneyHtml = '<div class="sys-panel pad stack" style="border-color:var(--accent);">' +
        '<div class="sys-title"><span>[ 🏆 ГРАНД-ТУРНИР 30 ГИЛЬДИЙ ]</span><span class="pill">Через ' + daysToT + ' дн. (День ' + nextTDay + ')</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Каждые 100 дней (Дни 100, 200, 300...) 30 гильдий мира сходятся в плей-офф на выбывание. Твоих побед в турнирах: <b class="txt-gold">' + (a.tourneyTitles || 0) + '</b>.</div>' +
      '</div>';
    }

    // 2. Рейтинговая Арена (2 честных боя в день)
    var leftToday = Math.max(0, 2 - (a.matchesToday || 0));
    var oppCards = a.opponents.map(function(o, idx) {
      var h = SL.core.world.getHunterById(o.id);
      if (!h || h.isDead) return "";
      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var estWon = Math.round((32000 + rIdx * 45000) * o.mult * lg.rewardMult / 1000) * 1000;
      var estGold = Math.round((45 + rIdx * 55) * o.mult * lg.rewardMult);
      return '<div class="card stack">' +
        '<div class="row-between"><div><span class="rank-badge rank-' + (h.officialRank || h.rank) + '">' + (h.officialRank || h.rank) + '</span> <b>' + h.flag + ' ' + h.name + '</b></div><span class="pill ' + (idx === 2 ? "pill-danger" : "") + '">' + o.tier + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">' + h.role + ' • ' + h.guild + ' • Сила: <b>' + h.power.toLocaleString("ru-RU") + '</b></div>' +
        '<div class="row-between" style="font-size:11px;"><span class="txt-gold">Приз: ₩' + Math.round(estWon / 1000) + 'к + 🪙' + estGold + '</span><span class="txt-accent">+' + o.ptsWin + ' / -' + o.ptsLoss + ' рейтинга</span></div>' +
        '<button class="btn ' + (idx === 2 ? "btn-danger" : "btn-primary") + '" style="padding:6px;font-size:11.5px;" ' + (leftToday <= 0 ? "disabled" : "") + ' onclick="SL.core.arena.startArenaMatch(' + idx + ')">' + (leftToday <= 0 ? "Лимит на сегодня (0/2)" : "⚔ Выйти на Арену") + '</button>' +
      '</div>';
    }).join("");

    var ratingCard = '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ 🏟 РЕЙТИНГОВАЯ АРЕНА ГИЛЬДИЙ ]</span><span class="pill ' + lg.pill + '">' + lg.name + '</span></div>' +
      '<div class="row-between" style="font-size:12px;"><span>Рейтинг: <b class="txt-gold">' + a.rating + '</b> • W/L: <b class="txt-success">' + a.wins + '</b>/<b class="txt-danger">' + a.losses + '</b></span><span class="pill">Боёв сегодня: ' + leftToday + '/2</span></div>' +
      '<div class="txt-dim" style="font-size:11px;">Честные нелетальные дуэли 1 на 1: без потерь лута, без госпитального счёта и без смерти соперников! Достигни 1 900 рейтинга для титула Гладиатора.</div>' +
      '<div class="stack">' + (oppCards || '<div class="card txt-dim">Подбираем новых бойцов...</div>') + '</div>' +
    '</div>';

    // 3. Зал Чемпионов
    var hallHtml = '<div class="sys-panel pad stack">' +
      '<div class="sys-title"><span>[ 🏛 ЗАЛ ЧЕМПИОНОВ (ИСТОРИЯ ТУРНИРОВ) ]</span></div>' +
      (!a.championsHistory.length
        ? '<div class="txt-dim" style="font-size:11px;">Первый Гранд-Турнир 30 Гильдий состоится на 100-й день!</div>'
        : a.championsHistory.slice(0, 8).map(function(c) {
            return '<div class="card row-between" style="font-size:11.5px;' + (c.isPlayer ? "border-color:var(--gold);background:rgba(251,191,36,0.10);" : "") + '">' +
              '<span><span class="pill">Д' + c.cycleDay + '</span> ' + c.winnerFlag + ' <b>' + c.winnerGuild + '</b></span>' +
              '<span class="txt-dim" style="font-size:10.5px;">финал vs ' + c.runnerUp.replace("Гильдия ", "") + '</span></div>';
          }).join("")) + '</div>';

    return tourneyHtml + ratingCard + hallHtml;
  }
};

// ==========================================
// ИНТЕГРАЦИЯ АРЕНЫ ГИЛЬДИЙ И ТУРНИРА В ДВИЖОК (v0.6.2)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.arena.ensureFields(s);
    s.version = "0.6.2";
    return s;
  };

  // 2. Ежедневный тик: открытие/закрытие 100-дневного Турнира и сброс лимита боёв
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.arena.tickDaily();
    }
  };

  // 3. Победа в боях Арены и Гранд-Турнира
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "guild_arena") {
      SL.core.arena.ensureFields(s);
      var a = s.arenaState;
      var lg = SL.core.arena.getLeague(a.rating);
      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var wonPrize = Math.round((32000 + rIdx * 45000) * (c.arenaMult || 1) * lg.rewardMult / 1000) * 1000;
      var goldPrize = Math.round((45 + rIdx * 55) * (c.arenaMult || 1) * lg.rewardMult);

      a.matchesToday += 1;
      a.wins += 1;
      a.rating += (c.arenaPtsWin || 28);
      s.won += wonPrize; s.gold += goldPrize;
      s.fatigue = Math.min(100, s.fatigue + 14);
      SL.core.state.addReputation(10);

      // Бонус своей или вступившей гильдии + уважение соперника!
      if (s.guild) s.guild.prestige += 25;
      if (s.joinedGuild) s.joinedGuild.contribution += 20;
      if (c.arenaOppId && SL.core.relations) SL.core.relations.addRel(c.arenaOppId, 5);
      if (a.rating >= 1900 && SL.core.endgame) SL.core.endgame.awardTitle("t_arena_master");

      SL.core.state.addLog("good", "🏟 ПОБЕДА НА АРЕНЕ над " + c.arenaOppName + "! +" + (c.arenaPtsWin || 28) + " рейтинга (" + a.rating + "), +₩" + wonPrize.toLocaleString("ru-RU") + ", +🪙" + goldPrize + ", +10 Реп.");
      SL.ui.toast("Арена выиграна! Рейтинг: " + a.rating, "gold");
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 10);
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    if (c && c.mode === "guild_tourney") {
      SL.core.arena.ensureFields(s);
      s.fatigue = Math.min(100, s.fatigue + 16);
      SL.core.arena.advanceTourneyAfterWin(s, c);
      s.combat = null; SL.core.state.screen = "main";
      SL.core.time.advancePhase(1, 12);
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    return origVic.call(this);
  };

  // 4. Нелетальное поражение и сдача (flee) на Арене и в Турнире!
  var origDefeat = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && (c.mode === "guild_arena" || c.mode === "guild_tourney")) {
      SL.core.arena.ensureFields(s);
      var a = s.arenaState;
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.20));
      s.fatigue = Math.min(100, s.fatigue + 18);
      if (c.mode === "guild_arena") {
        a.matchesToday += 1;
        a.losses += 1;
        a.rating = Math.max(500, a.rating - (c.arenaPtsLoss || 15));
        SL.core.state.addLog("warn", "🏟 ПОРАЖЕНИЕ НА АРЕНЕ от " + c.arenaOppName + " (-" + (c.arenaPtsLoss || 15) + " рейтинга → " + a.rating + "). Без штрафа Репутации и без госпиталя.");
        SL.ui.toast("Поражение на Арене (Рейтинг " + a.rating + ")", "warn");
      } else {
        SL.core.arena.handleTourneyElimination(s, c);
        SL.ui.toast("Вылет из Турнира Гильдий!", "danger");
      }
      s.combat = null; this.screen = "main";
      SL.core.time.advancePhase(1, 10);
      this.saveRun();
      SL.ui.render();
      return;
    }
    return origDefeat.call(this, cause, repPenalty);
  };

  var origPlayerAct = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (action === "flee" && c && (c.mode === "guild_arena" || c.mode === "guild_tourney")) {
      SL.core.state.triggerDefeat("Сдача на Арене.");
      return;
    }
    return origPlayerAct.call(this, action, skillId);
  };

  // 5. Подвкладка 🏟 Арена в tabWorld + кнопка тревоги в 🏙 Сеул, когда открыт 100-дневный Турнир!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var s = SL.core.state.run;
    if (!s) return origTabWorld.call(this);
    SL.core.arena.ensureFields(s);
    var wt = this.worldTab;
    var tDot = s.arenaState.activeTourney ? " 🏆" : "";
    var crisisDot = s.worldCrisis ? " 🚨" : "";
    var myGChipLbl = s.guild ? "🏛 " + s.guild.name.slice(0, 10) : "🏛 Моя Гильдия";

    if (wt === "arena") {
      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "arena", lbl: "🏟 Арена" + tDot },
        { id: "my_guild", lbl: myGChipLbl },
        { id: "my_party", lbl: "👥 Отряд (" + (1 + SL.core.world.getPartyMembers().length) + "/8)" },
        { id: "npcs", lbl: "🤝 Биржа NPC" },
        { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
        { id: "world_hunters", lbl: "🏆 Топ Мира" },
        { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
        { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
        { id: "canon", lbl: "📜 Хроника" }
      ].map(function(t) {
        return '<button class="chip ' + (wt === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>';
      }).join("");

      var lg = SL.core.arena.getLeague(s.arenaState.rating);
      return this.renderBanner("guild_district.jpg", "blue", "АРЕНА 30 ГИЛЬДИЙ • " + lg.name, "Рейтинговая Арена и Турнир", "Рейтинг: " + s.arenaState.rating + " • Турнир каждые 100 дней") +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + SL.core.arena.renderArenaTab() + '</div>';
    }

    var html = origTabWorld.call(this);
    if (html.indexOf("setWorldTab('arena')") === -1) {
      var arenaChip = '<button class="chip" onclick="SL.ui.setWorldTab(\'arena\')">🏟 Арена' + tDot + '</button>';
      html = html.replace('<div class="chip-row">', '<div class="chip-row">' + arenaChip);
    }
    return html;
  };

  // Заменяем заглушку в 🔥 Эндгейм на живую кнопку перехода к Арене / Турниру!
  if (SL.core.endgame && SL.core.endgame.renderEndgameTab) {
    var origEg = SL.core.endgame.renderEndgameTab;
    SL.core.endgame.renderEndgameTab = function() {
      var html = origEg.call(this);
      return html.replace(
        "Войны гильдий упразднены в пользу честной системы <b>Арен Гильдий</b> и масштабного <b>Турнира 30 Гильдий раз в 100 дней</b> (откроется на Этапе 13).",
        'Честные рейтинговые бои 1 на 1 и Гранд-Турнир 30 Гильдий каждые 100 дней уже открыты!</div><button class="btn btn-gold" onclick="SL.ui.setWorldTab(\'arena\')">🏟 Открыть Арену и Турнир Гильдий ▸</button><div style="display:none;">'
      );
    };
  }

  // Баннер в 🏙 Сеул, если сейчас идёт 10-дневное окно Гранд-Турнира!
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (s && s.arenaState && s.arenaState.activeTourney) {
      var rem = Math.max(0, s.arenaState.activeTourney.endsOnDay - s.day);
      var btn = '<button class="btn btn-gold pulse-alert" onclick="SL.ui.worldTab=\'arena\';SL.ui.goTab(\'world\')">🏆 ОТКРЫТ ГРАНД-ТУРНИР 30 ГИЛЬДИЙ! (Окно: ' + rem + ' дн.) ▸</button>';
      html = html.replace('<div class="sys-panel pad stack">', btn + '<div class="sys-panel pad stack">');
    }
    return html;
  };

  // Подзаголовок Главного Меню v0.6.2
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.1 (Этап 12/20) • Моя Гильдия, Новички в Топе и Счётчик убийств людей",
      "v0.6.2 (Этап 13/20) • Арены Гильдий и Гранд-Турнир 30 Гильдий (раз в 100 дн.)"
    );
  };
})();
