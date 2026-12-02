window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v0.7.4):
// 1. СЕУЛ: Баннер «ЛОКАЦИЯ • СТИЛЬ» на самом верху, остальное как есть!
// 2. БОЙ: Классический порядок: Местность → Окно Врага → Кнопки → Отряд → Журнал боя
//    + умная липкая шапка боя выезжает сверху ТОЛЬКО при скролле вниз!
// 3. ЧЕСТНАЯ ЛЕСТНИЦА АРЕНЫ (КОСМИЧЕСКИЕ ОЧКИ ДЛЯ S/S+, РЕАЛЬНЫЕ МЕСТА ~#500 / ~#1500,
//    МЕСТА У СОПЕРНИКОВ И ELO-БАЛАНС ПРОТИВ ФАРМА СЛАБАКОВ!)
// 4. ГЛУБОКАЯ ТАКТИЧЕСКАЯ PVP-БОЕВАЯ СИСТЕМА (Стойки, Чтение соперника,
//    Перехват / Финт / Парирование, Дуэльный Фокус 100% и Финишер)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.4";
}

// ==========================================
// 1. НОВАЯ КОСМИЧЕСКАЯ ГРАДАЦИЯ ОЧКОВ АРЕНЫ ПО РАНГАМ (E → S+/SS)
// ==========================================
window.SL.data.arenaRankBands = {
  E:    { min: 500,   max: 1450,   placeMin: 2600, placeMax: 5200 },
  D:    { min: 1500,  max: 3450,   placeMin: 1200, placeMax: 2599 },
  C:    { min: 3500,  max: 7450,   placeMin: 450,  placeMax: 1199 },
  B:    { min: 7500,  max: 14950,  placeMin: 150,  placeMax: 449  },
  A:    { min: 15000, max: 31950,  placeMin: 36,   placeMax: 149  },
  S:    { min: 32000, max: 74500,  placeMin: 6,    placeMax: 35   },
  "S+": { min: 75000, max: 135000, placeMin: 2,    placeMax: 5    },
  SS:   { min: 85000, max: 165000, placeMin: 1,    placeMax: 5    }
};

// Новые лиги Арены под космическую шкалу
if (SL.core.arena) {
  SL.core.arena.LEAGUES = [
    { min: 75000, name: "👑 Грандмастер (Нац.)", pill: "pill-violet", rewardMult: 4.5, baseGain: 480 },
    { min: 32000, name: "🔥 Мастер (S-Эшелон)",  pill: "pill-gold",   rewardMult: 3.2, baseGain: 320 },
    { min: 15000, name: "💎 Бриллиант (A)",      pill: "pill-gold",   rewardMult: 2.3, baseGain: 210 },
    { min: 7500,  name: "🔷 Платина (B)",        pill: "pill-gold",   rewardMult: 1.7, baseGain: 140 },
    { min: 3500,  name: "🥇 Золото (C)",         pill: "pill-gold",   rewardMult: 1.35,baseGain: 95  },
    { min: 1500,  name: "🥈 Серебро (D)",        pill: "",            rewardMult: 1.12,baseGain: 65  },
    { min: 0,     name: "🥉 Бронза (E)",         pill: "",            rewardMult: 1.0, baseGain: 45  }
  ];
}

// Обновляем пороги 3 артефактов Арены под новую шкалу
if (Array.isArray(SL.data.arenaTopArtifacts)) {
  var artCfg = {
    aart_top10_ring:  { reqRating: 7500,  reqPlace: 300, desc: "Награда Платины (★ 7 500+ / Топ-300): +14% урона, +10% крита, +12% HP." },
    aart_top3_amulet: { reqRating: 32000, reqPlace: 30,  desc: "Награда Мастера (★ 32 000+ / Топ-30): +20% урона, +15% крита, +22 защиты, +10% уворота." },
    aart_top1_rune:   { reqRating: 75000, reqPlace: 5,   desc: "Награда Грандмастера (★ 75 000+ / Топ-5 Мира): +26% атак/магии, +18% крита, +15% HP, +20% Золота." }
  };
  SL.data.arenaTopArtifacts.forEach(function(a) {
    if (artCfg[a.id]) {
      a.reqRating = artCfg[a.id].reqRating;
      a.reqPlace = artCfg[a.id].reqPlace;
      a.desc = artCfg[a.id].desc;
    }
  });
}

SL.core.arenaV3 = {
  hashId: function(str) {
    var h = 2166136261;
    str = String(str || "x");
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  },

  // Детерминированный рейтинг Арены для ЛЮБОГО NPC строго по его рангу и силе!
  getHunterArenaRating: function(h) {
    if (!h) return 800;
    var rk = h.officialRank || h.rank || "E";
    var band = SL.data.arenaRankBands[rk] || SL.data.arenaRankBands.E;
    // Эталоны силы внутри ранга для плавного распределения по диапазону
    var powRanges = {
      E: [25, 110], D: [110, 320], C: [320, 820], B: [820, 1950],
      A: [1950, 4600], S: [4600, 13500], "S+": [13500, 28000], SS: [15000, 34000]
    };
    var pr = powRanges[rk] || [25, 110];
    var p = h.power || pr[0];
    var ratio = Math.max(0, Math.min(1, (p - pr[0]) / Math.max(1, pr[1] - pr[0])));
    var jitter = ((this.hashId(h.id) % 100) / 100 - 0.5) * 0.08;
    var r = Math.max(0, Math.min(1, ratio + jitter));
    return Math.round((band.min + (band.max - band.min) * r) / 10) * 10;
  },

  // Честное место в Мировом рейтинге Арены (Топ-20 точно, ниже — реалистичное ~#450..#5000+)
  getWorldArenaPlace: function(rating, s) {
    var top20 = this.getTop20Npcs(s);
    var higherInTop = top20.filter(function(x) { return x.rating > rating; }).length;
    if (higherInTop < 20) {
      return { exact: true, place: higherInTop + 1 };
    }
    // Плавная интерполяция по эшелонам для ~5 200 гладиаторов мира
    var anchors = [
      { r: 75000, p: 6 },
      { r: 32000, p: 36 },
      { r: 15000, p: 150 },
      { r: 7500,  p: 450 },
      { r: 3500,  p: 1200 },
      { r: 1500,  p: 2600 },
      { r: 500,   p: 5000 },
      { r: 0,     p: 6400 }
    ];
    for (var i = 0; i < anchors.length - 1; i++) {
      var hi = anchors[i], lo = anchors[i + 1];
      if (rating >= lo.r) {
        var frac = Math.max(0, Math.min(1, (rating - lo.r) / Math.max(1, hi.r - lo.r)));
        var est = Math.round(lo.p - frac * (lo.p - hi.p));
        return { exact: false, place: Math.max(21, est) };
      }
    }
    return { exact: false, place: 6400 };
  },

  formatPlace: function(pObj) {
    return (pObj.exact ? "#" : "~#") + pObj.place.toLocaleString("ru-RU");
  },

  getTop20Npcs: function(s) {
    var self = this;
    var alive = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); })
      .filter(function(h) { return !h.isDead && h.id !== "kr_jinwoo"; });
    var scored = alive.map(function(h) {
      return {
        isPlayer: false, id: h.id, name: h.name, flag: h.flag || "🌍",
        rank: h.officialRank || h.rank, guild: h.guild, power: h.power,
        rating: self.getHunterArenaRating(h)
      };
    });
    scored.sort(function(a, b) { return b.rating - a.rating; });
    return scored.slice(0, 20);
  },

  // Соседи вокруг рейтинга игрока (чтобы видеть свой эшелон!)
  getEchelonNeighbors: function(s, myRating) {
    var self = this;
    var alive = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); })
      .filter(function(h) { return !h.isDead && h.id !== "kr_jinwoo"; });
    var withR = alive.map(function(h) {
      var rt = self.getHunterArenaRating(h);
      return {
        isPlayer: false, id: h.id, name: h.name, flag: h.flag || "🌍",
        rank: h.officialRank || h.rank, guild: h.guild, rating: rt,
        diff: Math.abs(rt - myRating)
      };
    });
    withR.sort(function(a, b) { return a.diff - b.diff; });
    var pick = withR.slice(0, 6);
    pick.push({
      isPlayer: true, id: "__player__", name: "★ " + s.name + " (ТЫ)", flag: "🇰🇷",
      rank: s.rank || "E",
      guild: s.guild ? s.guild.name : (s.joinedGuild && SL.core.myGuild.getJoinedGuildObj() ? SL.core.myGuild.getJoinedGuildObj().name : "Вольный"),
      rating: myRating
    });
    pick.sort(function(a, b) { return b.rating - a.rating; });
    return pick;
  },

  // Честный Elo расчёт очков за победу / поражение (нельзя набить S-рейтинг на слабаках!)
  calcEloDelta: function(playerRating, oppRating) {
    var lg = SL.core.arena.getLeague(playerRating);
    var baseK = lg.baseGain || 80;
    var ratio = oppRating / Math.max(400, playerRating);

    var winPts, lossPts;
    if (ratio < 0.72) {
      // Намного слабее по рейтингу — почти 0 очков (защита от фарма!)
      winPts = Math.max(2, Math.round(baseK * 0.06));
      lossPts = Math.round(baseK * 1.65);
    } else if (ratio < 0.94) {
      // Слабее тебя — мало очков
      winPts = Math.max(10, Math.round(baseK * (0.20 + (ratio - 0.72) * 1.4)));
      lossPts = Math.round(baseK * 1.25);
    } else if (ratio <= 1.08) {
      // Равный сосед по таблице
      winPts = Math.round(baseK * 1.00);
      lossPts = Math.round(baseK * 0.75);
    } else {
      // Сильнее и выше по месту (Штурм вверх!) — крупный скачок рейтинга!
      var boost = Math.min(3.4, 1.25 + (ratio - 1.08) * 3.8);
      winPts = Math.round(baseK * boost);
      lossPts = Math.max(12, Math.round(baseK * 0.40));
    }
    return { winPts: winPts, lossPts: lossPts };
  },

  // Одноразовая миграция старого рейтинга (1000..3000) в новую космическую шкалу по рангу!
  migrateArenaRatingV3: function(s) {
    if (!s || !s.arenaState) return;
    if (s.arenaState.ratingScaleV3) return;
    var rk = s.rank || "E";
    var band = SL.data.arenaRankBands[rk] || SL.data.arenaRankBands.E;
    var oldR = s.arenaState.rating || 1000;
    var winsBonus = Math.min(0.45, ((s.arenaState.wins || 0) * 0.025) + Math.max(0, (oldR - 1000) / 4000));
    s.arenaState.rating = Math.round((band.min + (band.max - band.min) * (0.12 + winsBonus)) / 10) * 10;
    s.arenaState.ratingScaleV3 = true;
    s.arenaState.opponentsDay = 0; // принудительно обновим подбор соперников под новую шкалу
  },

  // Умный подбор 3 соперников СТРОГО ПО РЕЙТИНГУ АРЕНЫ (с отображением их мест!)
  rollRankedOpponents: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s || !s.arenaState) return;
    this.migrateArenaRatingV3(s);
    var myR = s.arenaState.rating || 800;
    var self = this;

    var alive = (SL.data.hunters || []).map(function(h) { return SL.core.world.getHunterSnapshot(h); })
      .filter(function(h) {
        if (h.isDead || h.id === "kr_jinwoo" || h.injuredDays > 0) return false;
        if (s.party && s.party.indexOf(h.id) !== -1) return false;
        return true;
      }).map(function(h) {
        return { h: h, rating: self.getHunterArenaRating(h) };
      });

    if (!alive.length) { s.arenaState.opponents = []; s.arenaState.opponentsDay = s.day; return; }

    function pickTarget(targetR, used) {
      var pool = alive.filter(function(x) { return !used[x.h.id]; }).sort(function(a, b) {
        return Math.abs(a.rating - targetR) - Math.abs(b.rating - targetR);
      });
      if (!pool.length) return null;
      var top = pool.slice(0, Math.min(5, pool.length));
      var chosen = top[Math.floor(Math.random() * top.length)];
      if (chosen) used[chosen.h.id] = true;
      return chosen;
    }

    var used = {};
    var lower  = pickTarget(Math.max(500, Math.round(myR * 0.84)), used);
    var equal  = pickTarget(Math.max(550, Math.round(myR * 1.03)), used);
    var higher = pickTarget(Math.max(700, Math.round(myR * 1.32)), used);

    var out = [];
    if (lower) {
      var e1 = this.calcEloDelta(myR, lower.rating);
      out.push({ id: lower.h.id, tier: "Ниже в рейтинге", oppRating: lower.rating, ptsWin: e1.winPts, ptsLoss: e1.lossPts, mult: 0.78 });
    }
    if (equal) {
      var e2 = this.calcEloDelta(myR, equal.rating);
      out.push({ id: equal.h.id, tier: "Сосед по эшелону", oppRating: equal.rating, ptsWin: e2.winPts, ptsLoss: e2.lossPts, mult: 1.12 });
    }
    if (higher) {
      var e3 = this.calcEloDelta(myR, higher.rating);
      out.push({ id: higher.h.id, tier: "Штурм вверх 🔥", oppRating: higher.rating, ptsWin: e3.winPts, ptsLoss: e3.lossPts, mult: 1.55 });
    }

    s.arenaState.opponents = out;
    s.arenaState.opponentsDay = s.day;
  }
};

// ==========================================
// 2. ТАКТИЧЕСКАЯ PVP-БОЕВАЯ СИСТЕМА (ДЛЯ АРЕНЫ, ТУРНИРА И ДУЭЛЕЙ ОХОТНИКОВ!)
// ==========================================
SL.core.pvp = {
  isPvpCombat: function(c) {
    if (!c) return false;
    return c.mode === "guild_arena" || c.mode === "guild_tourney" || c.mode === "hunter_duel" || c.mode === "hunter_kill";
  },

  STANCES: {
    rush:  { id: "rush",  ico: "⚔️", cls: "intent-rush",  name: "Натиск (Пробивная атака)", counterBy: "parry",     clue: "Соперник переносит вес вперёд и сжимает оружие для рывка...", exact: "⚔️ НАТИСК — враг готовит мощную атаку! Контр: 🛡 Парирование!" },
    guard: { id: "guard", ico: "🛡", cls: "intent-guard", name: "Железная Оборона (Блок)",  counterBy: "feint",     clue: "Соперник уходит в глухую стойку, прикрывая корпус...",        exact: "🛡 ЖЕЛЕЗНАЯ ОБОРОНА — враг ждёт твой удар! Контр: 🗡 Финт!" },
    tech:  { id: "tech",  ico: "⚡", cls: "intent-tech",  name: "Техника / Маневр",         counterBy: "interrupt", clue: "Вокруг соперника сгущается мана — он готовит приём...",      exact: "⚡ ТЕХНИКА / ПРИЁМ — враг кастует спецприём! Контр: ⚡ Перехват!" }
  },

  initPvpState: function(c) {
    if (!c || !this.isPvpCombat(c)) return;
    if (c.pvp) return;
    var h = c.enemy && c.enemy.id ? SL.core.world.getHunterById(c.enemy.id) : null;
    c.pvp = {
      focus: 0,           // Дуэльный Фокус игрока (0..100%)
      enemyFocus: 0,      // Фокус соперника (0..100%)
      streak: 0,          // Серия удачных чтений соперника!
      enemyRole: (h && h.roleKey) ? h.roleKey : "fighter",
      nextIntent: "rush",
      enemyGuarding: false
    };
    this.rollEnemyIntent(c);
  },

  rollEnemyIntent: function(c) {
    if (!c || !c.pvp || !c.enemy) return;
    var e = c.enemy, role = c.pvp.enemyRole || "fighter";
    // Если соперник оглушён или сломан — его стойка сбита (открыт!)
    if (e.stunned || e.brokenTurns > 0) {
      c.pvp.nextIntent = "tech";
      return;
    }
    // Целитель при HP < 55% часто пытается вылечиться (Техника — можно перехватить!)
    if (role === "healer" && (e.hp / Math.max(1, e.maxHp)) < 0.55 && Math.random() < 0.55) {
      c.pvp.nextIntent = "tech";
      return;
    }
    var weights = {
      tank:     [25, 50, 25], // rush, guard, tech
      fighter:  [48, 26, 26],
      assassin: [36, 18, 46],
      mage:     [24, 20, 56],
      ranger:   [40, 22, 38],
      healer:   [22, 34, 44],
      scout:    [34, 24, 42]
    }[role] || [38, 30, 32];

    var r = Math.random() * 100;
    if (r < weights[0]) c.pvp.nextIntent = "rush";
    else if (r < weights[0] + weights[1]) c.pvp.nextIntent = "guard";
    else c.pvp.nextIntent = "tech";
  },

  getIntentDisplay: function(s, c) {
    if (!c || !c.pvp) return { cls: "", text: "" };
    var st = this.STANCES[c.pvp.nextIntent] || this.STANCES.rush;
    var per = (s.stats.per || 4) + (SL.core.state.getPassiveTotals().per || 0);
    // При PER >= 10 (или серии чтения >= 1) игрок точно читает стойку врага; иначе — тактический намёк!
    var clearRead = (per >= 10 || c.pvp.streak >= 1 || Math.random() < 0.55);
    return {
      cls: st.cls,
      text: clearRead ? st.exact : ("👁 Наблюдение: " + st.clue)
    };
  },

  // === ВЫПОЛНЕНИЕ PVP-ПРИЁМА (interrupt | feint | parry | finisher) ===
  doPvpMove: function(moveId) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || !this.isPvpCombat(c)) return;
    this.initPvpState(c);
    var p = c.pvp;
    var intent = p.nextIntent || "rush";

    c.guarding = false;
    c.shieldPct = 0;

    // 1. 💥 СМЕРТЕЛЬНЫЙ РОСЧЕРК (PvP-Финишер при 100% Фокуса — бесплатно по MP!)
    if (moveId === "finisher") {
      if (p.focus < 100) { SL.ui.toast("Нужно 100% Дуэльного Фокуса!", "warn"); return; }
      p.focus = 0;
      var streakMult = 1 + Math.min(0.45, p.streak * 0.12);
      var rF = SL.core.combat.calcDamage({ dmgMult: 3.35 * streakMult, stat: "str", ignoreArmor: true, bonusCrit: 40 });
      e.hp -= rF.dmg;
      e.stunned = true; e.charging = false;
      SL.core.combat.damagePoise(e, 95);
      SL.ui.playSlash("violet"); SL.ui.triggerShake();
      SL.ui.spawnFloatText("💥 РОСЧЕРК -" + rF.dmg, "#fbbf24");
      SL.core.combat.addCLog("sys", "💥 [PVP ФИНИШЕР • СМЕРТЕЛЬНЫЙ РОСЧЕРК] Идеальный пробой: -" + rF.dmg + " чистого урона, враг ОГЛУШЁН и лишён стойки!");
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      this.endPvpPlayerTurn(s, c, true);
      return;
    }

    // 2. ⚡ ПЕРЕХВАТ (Контр против ТЕХНИКИ / МАНЕВРА / ЛЕЧЕНИЯ!)
    if (moveId === "interrupt") {
      if (intent === "tech") {
        p.streak += 1;
        p.focus = Math.min(100, p.focus + 32);
        var rI = SL.core.combat.calcDamage({ dmgMult: 1.75 + Math.min(0.4, p.streak * 0.1), stat: "agi", pierce: true, bonusCrit: 25 });
        e.hp -= rI.dmg;
        e.stunned = true; e.charging = false;
        SL.core.combat.damagePoise(e, 45);
        SL.ui.playSlash("violet"); SL.ui.spawnFloatText("⚡ ПЕРЕХВАТ! -" + rI.dmg, "#c084fc");
        SL.core.combat.addCLog("sys", "⚡ [ИДЕАЛЬНЫЙ ПЕРЕХВАТ ×" + p.streak + "] Ты сорвал технику " + e.name + "! -" + rI.dmg + " HP, ОГЛУШЕНИЕ, +32% Фокуса!");
        if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
        this.endPvpPlayerTurn(s, c, true);
        return;
      } else if (intent === "guard") {
        p.streak = 0;
        var rIg = SL.core.combat.calcDamage({ dmgMult: 0.60, stat: "agi" });
        e.hp -= rIg.dmg;
        SL.ui.spawnFloatText("🛡 БЛОК -" + rIg.dmg, "#94a3b8");
        SL.core.combat.addCLog("warn", "⚡ Перехват упёрся в Железную Оборону врага (-" + rIg.dmg + " HP). Против блока нужен 🗡 Финт!");
      } else {
        p.streak = 0;
        p.focus = Math.min(100, p.focus + 12);
        var rIr = SL.core.combat.calcDamage({ dmgMult: 1.05, stat: "agi" });
        e.hp -= rIr.dmg;
        SL.ui.playSlash("blue"); SL.ui.spawnFloatText("-" + rIr.dmg, "#38bdf8");
        SL.core.combat.addCLog("good", "⚡ Быстрый перехват встретил Натиск (-" + rIr.dmg + " HP, +12% Фокуса).");
      }
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      this.endPvpPlayerTurn(s, c, false);
      return;
    }

    // 3. 🗡 ФИНТ / ПРОБОЙ БЛОКА (Контр против ЖЕЛЕЗНОЙ ОБОРОНЫ!)
    if (moveId === "feint") {
      if (intent === "guard") {
        p.streak += 1;
        p.focus = Math.min(100, p.focus + 35);
        var rFb = SL.core.combat.calcDamage({ dmgMult: 1.95 + Math.min(0.45, p.streak * 0.1), stat: "str", ignoreArmor: true, bonusCrit: 30 });
        e.hp -= rFb.dmg;
        e.stunned = true; e.charging = false;
        SL.core.combat.damagePoise(e, 70);
        SL.ui.playSlash("red"); SL.ui.triggerShake(); SL.ui.spawnFloatText("🗡 ПРОБОЙ! -" + rFb.dmg, "#fbbf24");
        SL.core.combat.addCLog("sys", "🗡 [ФИНТ ПРОБИЛ ОБОРОНУ ×" + p.streak + "] Блок врага разбит вдребезги! -" + rFb.dmg + " чистого урона, ОГЛУШЕНИЕ, +35% Фокуса!");
        if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
        this.endPvpPlayerTurn(s, c, true);
        return;
      } else if (intent === "rush") {
        p.streak = 0;
        var rFr = SL.core.combat.calcDamage({ dmgMult: 0.90, stat: "str" });
        e.hp -= rFr.dmg;
        SL.ui.spawnFloatText("-" + rFr.dmg, "#f59e0b");
        SL.core.combat.addCLog("warn", "🗡 Финт не обманул Натиск врага (-" + rFr.dmg + " HP) — соперник бьёт в ответ!");
      } else {
        p.streak = 0;
        p.focus = Math.min(100, p.focus + 15);
        var rFt = SL.core.combat.calcDamage({ dmgMult: 1.15, stat: "str", pierce: true });
        e.hp -= rFt.dmg;
        SL.ui.playSlash("red"); SL.ui.spawnFloatText("-" + rFt.dmg, "#fbbf24");
        SL.core.combat.addCLog("good", "🗡 Обманный выпад задел соперника (-" + rFt.dmg + " HP, +15% Фокуса).");
      }
      if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
      this.endPvpPlayerTurn(s, c, false);
      return;
    }

    // 4. 🛡 ИДЕАЛЬНОЕ ПАРИРОВАНИЕ (Контр против НАТИСКА!)
    if (moveId === "parry") {
      if (intent === "rush") {
        p.streak += 1;
        p.focus = Math.min(100, p.focus + 35);
        s.mp = Math.min(s.maxMp, s.mp + 14);
        c.shieldPct = 0.85;
        var rPr = SL.core.combat.calcDamage({ dmgMult: 1.65 + Math.min(0.4, p.streak * 0.1), stat: "str", pierce: true, bonusCrit: 25 });
        e.hp -= rPr.dmg;
        SL.core.combat.damagePoise(e, 55);
        SL.ui.playSlash("blue"); SL.ui.spawnFloatText("🛡 ПАРИРОВАНИЕ! -" + rPr.dmg, "#38bdf8");
        SL.core.combat.addCLog("sys", "🛡 [ИДЕАЛЬНОЕ ПАРИРОВАНИЕ ×" + p.streak + "] Натиск врага отражён (-85% урона)! Мгновенная контратака -" + rPr.dmg + " HP, +14 MP, +35% Фокуса!");
        if (e.hp <= 0) { SL.core.combat.onVictory(); return; }
        this.endPvpPlayerTurn(s, c, false);
        return;
      } else {
        p.streak = 0;
        c.guarding = true;
        c.shieldPct = 0.50;
        s.mp = Math.min(s.maxMp, s.mp + 8);
        SL.ui.spawnFloatText("🛡 СТОЙКА +8 MP", "#38bdf8");
        SL.core.combat.addCLog("neutral", "🛡 Ты встал в Парирование (-50% урона, +8 MP), но соперник не пошёл в Натиск.");
        this.endPvpPlayerTurn(s, c, false);
      }
    }
  },

  endPvpPlayerTurn: function(s, c, skipEnemyAction) {
    var e = c.enemy, p = c.pvp;
    if (!skipEnemyAction && e && e.hp > 0 && !e.stunned) {
      // Особое действие соперника, если его Техника НЕ была перехвачена!
      if (p.nextIntent === "tech") {
        if (p.enemyRole === "healer" && (e.hp / Math.max(1, e.maxHp)) < 0.65) {
          var healE = Math.max(15, Math.floor(e.maxHp * 0.14));
          e.hp = Math.min(e.maxHp, e.hp + healE);
          SL.core.combat.addCLog("bad", "✚ Соперник-Целитель применил свет исцеления: +" + healE + " HP! (Срывай его ⚡ Перехватом!)");
        } else {
          p.enemyFocus = Math.min(100, p.enemyFocus + 45);
          if (p.enemyFocus >= 90) {
            e.charging = true;
            p.enemyFocus = 0;
          }
        }
      } else if (p.nextIntent === "rush") {
        // Натиск бьёт чуть сильнее, если ты не парировал!
        if (!c.shieldPct) e._rushBoost = true;
      }
    }
    SL.core.combat.enemyTurn(false);
    if (s.combat && s.combat.pvp) {
      if (s.combat.enemy) s.combat.enemy._rushBoost = false;
      this.rollEnemyIntent(s.combat);
      SL.core.state.saveRun();
      SL.ui.render();
    }
  },

  renderPvpPanel: function(s, c) {
    this.initPvpState(c);
    var p = c.pvp;
    var disp = this.getIntentDisplay(s, c);
    var fPct = Math.max(0, Math.min(100, Math.round(p.focus || 0)));

    return '<div class="pvp-tactics-box">' +
      '<div class="row-between" style="font-size:12px;">' +
        '<b class="txt-gold">⚔️ ДУЭЛЬНАЯ ТАКТИКА PVP</b>' +
        '<span class="pill ' + (p.streak > 0 ? "pill-gold" : "") + '">' + (p.streak > 0 ? ("🔥 Серия чтения ×" + p.streak) : "Дуэль 1 на 1") + '</span>' +
      '</div>' +
      '<div class="pvp-intent-banner ' + disp.cls + '">' + disp.text + '</div>' +
      '<div>' +
        '<div class="csh-mini-lbl"><span class="txt-gold">🔥 ДУЭЛЬНЫЙ ФОКУС</span><span class="txt-mono">' + fPct + '%</span></div>' +
        '<div class="bar-wrap" style="height:8px;"><div class="bar-fill bar-pvp-focus" style="width:' + fPct + '%"></div></div>' +
      '</div>' +
      (fPct >= 100
        ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.pvp.doPvpMove(\'finisher\')">💥 СМЕРТЕЛЬНЫЙ РОСЧЕРК (PVP-УЛЬТА • 0 MP!)</button>'
        : '') +
      '<div class="pvp-counter-grid">' +
        '<button class="pvp-btn pb-interrupt" onclick="SL.core.pvp.doPvpMove(\'interrupt\')"><span class="pvp-btn-ico">⚡</span><span class="pvp-btn-lbl">Перехват</span><span class="pvp-btn-sub">против Техники</span></button>' +
        '<button class="pvp-btn pb-feint" onclick="SL.core.pvp.doPvpMove(\'feint\')"><span class="pvp-btn-ico">🗡</span><span class="pvp-btn-lbl">Финт</span><span class="pvp-btn-sub">против Блока</span></button>' +
        '<button class="pvp-btn pb-parry" onclick="SL.core.pvp.doPvpMove(\'parry\')"><span class="pvp-btn-ico">🛡</span><span class="pvp-btn-lbl">Парировать</span><span class="pvp-btn-sub">против Натиска</span></button>' +
      '</div>' +
    '</div>';
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ВСЕХ ИЗМЕНЕНИЙ v0.7.4 (РАСКЛАДКА + АРЕНА + PVP!)
// ==========================================
(function() {
  // 1. Миграция версии и новой шкалы рейтинга Арены
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.arenaV3.migrateArenaRatingV3(s);
    s.version = "0.7.4";
    return s;
  };

  // 2. Переопределяем подбор соперников Арены на новую рейтинговую систему!
  if (SL.core.arena) {
    SL.core.arena.rollDailyOpponents = function(s) {
      SL.core.arenaV3.rollRankedOpponents(s);
    };
  }

  // Обновляем проверку артефактов Арены под новую шкалу
  if (SL.core.tourneyV2) {
    SL.core.tourneyV2.checkAndAwardArenaArtifacts = function(s) {
      this.ensureFields(s);
      var a = s.arenaState;
      var pl = SL.core.arenaV3.getWorldArenaPlace(a.rating || 800, s);
      var awarded = [];
      SL.data.arenaTopArtifacts.forEach(function(art) {
        if (s.claimedArenaArtifacts.indexOf(art.id) !== -1) return;
        if ((a.rating || 0) >= art.reqRating || (pl.exact && pl.place <= art.reqPlace)) {
          s.claimedArenaArtifacts.push(art.id);
          if (art.slot === "ring") s.ringId = art.id;
          else if (art.slot === "amulet") s.amuletId = art.id;
          else s.runeId = art.id;
          SL.core.state.recalcDerived(false);
          awarded.push(art);
          SL.core.state.addLog("sys", "🏆 НАГРАДА АРЕНЫ (★" + art.reqRating.toLocaleString("ru-RU") + "+): Получен артефакт [" + art.rank + "] «" + art.name + "»!");
          SL.ui.toast("🏆 Артефакт Арены: " + art.name + "!", "gold");
        }
      });
      if (awarded.length) SL.core.state.saveRun();
      return awarded;
    };

    // Новое окно Рейтинга Арены: Твой эшелон (реальные ~#500 / ~#1500 места) + Топ-20 Мира (S/S+ титаны)!
    SL.core.tourneyV2.openArenaLeaderboardModal = function() {
      var s = SL.core.state.run;
      if (!s) return;
      SL.core.arenaV3.migrateArenaRatingV3(s);
      this.ensureFields(s);
      var a = s.arenaState;
      var lg = SL.core.arena.getLeague(a.rating);
      var myPl = SL.core.arenaV3.getWorldArenaPlace(a.rating, s);
      var top20 = SL.core.arenaV3.getTop20Npcs(s);
      var neighbors = SL.core.arenaV3.getEchelonNeighbors(s, a.rating);

      var artCards = SL.data.arenaTopArtifacts.map(function(art) {
        var got = s.claimedArenaArtifacts.indexOf(art.id) !== -1;
        return '<div class="card" style="padding:8px 10px;' + (got ? "border-color:var(--success);opacity:0.85;" : "border-color:var(--gold);") + '">' +
          '<div class="row-between"><b>' + (got ? "✔ " : "🏆 ") + art.name + '</b><span class="rank-badge rank-' + art.rank + '">' + art.rank + '</span></div>' +
          '<div class="txt-dim">' + art.desc + '</div></div>';
      }).join("");

      var echelonRows = neighbors.map(function(r) {
        var pStr = SL.core.arenaV3.formatPlace(SL.core.arenaV3.getWorldArenaPlace(r.rating, s));
        return '<div class="card row-between" style="padding:8px 10px;' + (r.isPlayer ? "border-color:var(--gold);background:rgba(251,191,36,0.16);" : "") + '"' + (r.isPlayer ? "" : ' onclick="SL.ui.showHunterDossier(\'' + r.id + '\')"') + '>' +
          '<div style="min-width:0;"><b>' + pStr + ' • ' + r.flag + ' ' + r.name + '</b> <span class="rank-badge rank-' + r.rank + '" style="height:18px;min-width:18px;font-size:10px;">' + r.rank + '</span><div class="txt-dim" style="font-size:11px;">' + r.guild + '</div></div>' +
          '<b class="txt-gold txt-mono">★ ' + r.rating.toLocaleString("ru-RU") + '</b>' +
        '</div>';
      }).join("");

      var topRows = top20.map(function(r, idx) {
        var place = idx + 1;
        var med = place === 1 ? "🥇" : (place === 2 ? "🥈" : (place === 3 ? "🥉" : "#" + place));
        return '<div class="card row-between" style="padding:8px 10px;" onclick="SL.ui.showHunterDossier(\'' + r.id + '\')">' +
          '<div style="min-width:0;"><b>' + med + ' ' + r.flag + ' ' + r.name + '</b> <span class="rank-badge rank-' + r.rank + '" style="height:18px;min-width:18px;font-size:10px;">' + r.rank + '</span><div class="txt-dim" style="font-size:11px;">' + r.guild + '</div></div>' +
          '<b class="txt-gold txt-mono">★ ' + r.rating.toLocaleString("ru-RU") + '</b>' +
        '</div>';
      }).join("");

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🏆 МИРОВАЯ ЛЕСТНИЦА АРЕНЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card card-violet row-between"><div><b>Твоё место: ' + SL.core.arenaV3.formatPlace(myPl) + ' из ~5 200</b><div class="txt-dim">Лига: ' + lg.name + ' • W/L: ' + a.wins + '/' + a.losses + '</div></div><span class="pill pill-gold">★ ' + a.rating.toLocaleString("ru-RU") + '</span></div>' +
          '<div class="card txt-dim" style="font-size:11.5px;">Градация: E (500–1.5к) • D (1.5–3.5к) • C (3.5–7.5к) • B (7.5–15к) • A (15–32к) • S (32–75к) • Нац. (75к–165к+)</div>' +
          '<div class="sys-title"><span>💎 Артефакты за эшелоны</span></div>' +
          '<div class="stack">' + artCards + '</div>' +
          '<div class="sys-title"><span>📍 Твой эшелон (соседи по рейтингу)</span></div>' +
          '<div class="stack">' + echelonRows + '</div>' +
          '<div class="sys-title"><span>👑 Топ-20 Титанов Арены Мира</span></div>' +
          '<div class="stack">' + topRows + '</div>' +
        '</div>'
      );
    };
  }

  // Обновляем renderArenaTab, чтобы у каждого соперника показывались его Место (~#540) и Рейтинг (★ 4 120)!
  var origRenderArena = SL.core.arena.renderArenaTab;
  SL.core.arena.renderArenaTab = function() {
    var s = SL.core.state.run;
    SL.core.arenaV3.migrateArenaRatingV3(s);
    if (s.arenaState.opponentsDay !== s.day || !s.arenaState.opponents.length || !s.arenaState.opponents[0].oppRating) {
      SL.core.arenaV3.rollRankedOpponents(s);
    }
    var html = origRenderArena.call(this);
    var a = s.arenaState;
    var myPl = SL.core.arenaV3.getWorldArenaPlace(a.rating, s);

    // Заменяем надпись «МЕСТО #20» на честное место (~#680 или #14)!
    html = html.replace(
      /🏆 РЕЙТИНГ: ★ \d+ • МЕСТО #\d+ \(Топ-20 и Артефакты ▸\)/,
      "🏆 РЕЙТИНГ: ★ " + a.rating.toLocaleString("ru-RU") + " • МЕСТО " + SL.core.arenaV3.formatPlace(myPl) + " (Лестница и Артефакты ▸)"
    );

    // Добавляем место и рейтинг каждого соперника на его карточку!
    (a.opponents || []).forEach(function(o) {
      var h = SL.core.world.getHunterById(o.id);
      if (!h) return;
      var oPl = SL.core.arenaV3.formatPlace(SL.core.arenaV3.getWorldArenaPlace(o.oppRating, s));
      var target = "Сила: <b>" + h.power.toLocaleString("ru-RU") + "</b>";
      var repl = "Место: <b class=\"txt-gold\">" + oPl + "</b> (★ " + o.oppRating.toLocaleString("ru-RU") + ") • Сила: <b>" + h.power.toLocaleString("ru-RU") + "</b>";
      html = html.replace(target, repl);
    });

    return html;
  };

  // При победе/поражении на Арене обновляем список соперников под новый рейтинг, чтобы сразу предлагало достойных!
  var origVicV3 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var wasArena = !!(c && c.mode === "guild_arena");
    origVicV3.call(this);
    if (wasArena && s && s.arenaState) {
      SL.core.arenaV3.rollRankedOpponents(s);
      SL.core.state.saveRun();
    }
  };

  // При обычной атаке/навыке в PvP — обновляем стойку врага, начисляем +10% Фокуса и учитываем Натиск!
  var origPlayerActPvp = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var isPvp = SL.core.pvp.isPvpCombat(c);
    if (isPvp) {
      SL.core.pvp.initPvpState(c);
      if (action === "attack" || action === "heavy" || action === "skill") {
        c.pvp.focus = Math.min(100, (c.pvp.focus || 0) + 12);
      }
      // Если враг в Железной Обороне, обычная атака режется на 35% (стимулирует использовать Финт!)
      if (c.pvp.nextIntent === "guard" && (action === "attack" || action === "heavy")) {
        c._pvpGuardCut = true;
      }
    }
    origPlayerActPvp.call(this, action, skillId);
    if (isPvp && s && s.combat && s.combat.pvp) {
      s.combat._pvpGuardCut = false;
      SL.core.pvp.rollEnemyIntent(s.combat);
      SL.core.state.saveRun();
    }
  };

  var origCalcPvp = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalcPvp.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c._pvpGuardCut && !(opts && opts.ignoreArmor)) {
      out.dmg = Math.max(2, Math.floor(out.dmg * 0.65));
    }
    return out;
  };

  var origHitPvp = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var adjM = (e && e._rushBoost) ? ((mult || 1.0) * 1.25) : mult;
    return origHitPvp.call(this, e, adjM, extraCounter, pass, armor, clothes);
  };

  // ==========================================
  // 4. ФИКС РАСКЛАДКИ СЕУЛА И БОЯ (КАК ПОПРОСИЛ ИГРОК!)
  // ==========================================

  // 4а. СЕУЛ: Локация (стиль) на САМОМ ВЕРХУ → предупреждения → Активные кнопки → Живой Сеул → остальное!
  if (SL.core.uiHubs) {
    SL.core.uiHubs.reorderSeoulDOM = function() {
      var main = document.querySelector("#screen-root .main-content");
      if (!main) return;
      var kids = Array.prototype.slice.call(main.children);
      var locBanner = null;
      var alerts = [];
      var actionsPanel = null;
      var liveSeoulPanel = null;
      var rest = [];

      kids.forEach(function(el) {
        var txt = el.textContent || "";
        if (el.classList.contains("scene-banner") && !locBanner) {
          locBanner = el;
        } else if (txt.indexOf("[ ДЕЙСТВИЯ В РАЙОНЕ ]") !== -1) {
          actionsPanel = el;
        } else if (txt.indexOf("[ 🌆 ЖИВОЙ СЕУЛ") !== -1) {
          liveSeoulPanel = el;
        } else if (el.classList.contains("card-danger") || el.classList.contains("pulse-alert") || (el.tagName === "BUTTON" && (txt.indexOf("СВОБОДНЫЕ ОЧКИ") !== -1 || txt.indexOf("МИРОВОЙ КРИЗИС") !== -1 || txt.indexOf("ГРАНД-ТУРНИР") !== -1))) {
          alerts.push(el);
        } else {
          rest.push(el);
        }
      });

      var frag = document.createDocumentFragment();
      if (locBanner) frag.appendChild(locBanner); // 1. ЛОКАЦИЯ • СТИЛЬ — САМЫЙ ВЕРХ!
      alerts.forEach(function(el) { frag.appendChild(el); });
      if (actionsPanel) frag.appendChild(actionsPanel); // 2. Активные кнопки (Авто-Еда + Плитки)
      if (liveSeoulPanel) frag.appendChild(liveSeoulPanel);
      rest.forEach(function(el) { frag.appendChild(el); });
      main.appendChild(frag);
    };

    // 4б. БОЙ: Местность (.scene-banner) → Враг (классическое окно!) → Кнопки (и PvP-тактика!) → Окно Отряда → Журнал боя!
    SL.core.uiHubs.reorderCombatDOM = function() {
      var root = document.getElementById("screen-root");
      if (!root) return;
      var sticky = root.querySelector(".combat-sticky-hud");
      var main = root.querySelector(".main-content");
      if (!main) return;

      // Липкая шапка боя работает в умном режиме: прячется на верху экрана и выезжает при скролле вниз!
      if (sticky) {
        sticky.classList.add("csh-smart");
        if (window.scrollY > 190) sticky.classList.add("csh-visible");
        else sticky.classList.remove("csh-visible");
      }

      // Оставляем Местность (.scene-banner) ВИДИМОЙ наверху!
      var banner = main.querySelector(".scene-banner");
      if (banner) banner.style.display = "";

      var panel = main.querySelector(".sys-panel");
      if (!panel) return;

      var kids = Array.prototype.slice.call(panel.children);
      var enemyBlocks = [];
      var pvpBlocks = [];
      var actionBlocks = [];
      var squadBlocks = [];
      var logBlocks = [];
      var otherBlocks = [];

      kids.forEach(function(el) {
        el.style.display = ""; // гарантируем видимость классического окна врага!
        var txt = el.textContent || "";
        var html = el.innerHTML || "";

        if (el.classList.contains("combat-section-hdr")) return;

        // 1. Классическое окно врага + бары HP/MP/Стойки/Орды/Телеграфа
        if (
          (el.classList.contains("card-danger") && (txt.indexOf("ОРДА") !== -1 || txt.indexOf("МОЩНАЯ АТАКА") !== -1)) ||
          (el.querySelector(".bar-enemy") && !el.querySelector(".combat-tile")) ||
          (el.querySelector(".bar-poise") && !el.querySelector("button")) ||
          (el.querySelector(".bar-hp") && el.querySelector(".bar-mp") && !el.querySelector(".ally-grid") && !el.querySelector(".combat-tile"))
        ) {
          enemyBlocks.push(el);
          return;
        }

        // 2. PvP Тактическая панель
        if (el.classList.contains("pvp-tactics-box")) {
          pvpBlocks.push(el);
          return;
        }

        // 3. Журнал боя — в самый низ!
        if (el.classList.contains("log-box")) {
          logBlocks.push(el);
          return;
        }

        // 4. Окно отряда (Персонажи, Синергия, Перки) — ПОСЛЕ КНОПОК!
        if (el.querySelector(".ally-grid") || el.classList.contains("ally-grid") || txt.indexOf("Синергия отряда") !== -1 || txt.indexOf("Перки 50/80/100") !== -1) {
          squadBlocks.push(el);
          return;
        }

        // 5. Активные кнопки (Удары, Зелья, Навыки, Импульс, Строй, Побег) — СРАЗУ ПОСЛЕ ВРАГА!
        if (el.querySelector(".combat-tile") || el.tagName === "BUTTON" || el.querySelector("button") || html.indexOf("playerAction") !== -1 || html.indexOf("openPotionModal") !== -1) {
          if (el.querySelector(".combat-tile")) actionBlocks.unshift(el);
          else actionBlocks.push(el);
          return;
        }

        otherBlocks.push(el);
      });

      var frag = document.createDocumentFragment();
      // 1. Окно врага и бары (как раньше!)
      enemyBlocks.forEach(function(el) { frag.appendChild(el); });
      // 2. PvP-тактика (если PvP-бой) + сразу КНОПКИ!
      pvpBlocks.forEach(function(el) { frag.appendChild(el); });
      if (actionBlocks.length) {
        var hAct = document.createElement("div");
        hAct.className = "combat-section-hdr";
        hAct.textContent = "[ ⚔️ БОЕВЫЕ КНОПКИ И НАВЫКИ ]";
        frag.appendChild(hAct);
        actionBlocks.forEach(function(el) { frag.appendChild(el); });
      }
      // 3. Окно отряда
      if (squadBlocks.length) {
        var hSq = document.createElement("div");
        hSq.className = "combat-section-hdr";
        hSq.textContent = "[ 👥 ОКНО ОТРЯДА ]";
        frag.appendChild(hSq);
        squadBlocks.forEach(function(el) { frag.appendChild(el); });
      }
      otherBlocks.forEach(function(el) { frag.appendChild(el); });
      // 4. Журнал боя — в самом низу!
      if (logBlocks.length) {
        var hLog = document.createElement("div");
        hLog.className = "combat-section-hdr";
        hLog.textContent = "[ 📜 ЖУРНАЛ БОЯ ]";
        frag.appendChild(hLog);
        logBlocks.forEach(function(el) {
          el.style.maxHeight = "165px";
          frag.appendChild(el);
        });
      }

      panel.innerHTML = "";
      panel.appendChild(frag);
    };
  }

  // Вставляем PvP-тактическую панель внутрь viewCombat при любом PvP-бое!
  var origViewCombatPvp = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombatPvp.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && SL.core.pvp.isPvpCombat(c)) {
      var pvpBox = SL.core.pvp.renderPvpPanel(s, c);
      var anchor = '<div class="sys-panel pad stack">';
      var idx = html.indexOf(anchor);
      if (idx !== -1) {
        html = html.slice(0, idx + anchor.length) + pvpBox + html.slice(idx + anchor.length);
      }
    }
    return html;
  };

  // Скролл-листенер для умной липкой шапки боя (выезжает только когда проскроллили вниз!)
  window.addEventListener("scroll", function() {
    var sticky = document.querySelector(".combat-sticky-hud.csh-smart");
    if (!sticky) return;
    if (window.scrollY > 190) sticky.classList.add("csh-visible");
    else sticky.classList.remove("csh-visible");
  }, { passive: true });

  // Подзаголовок Главного Меню v0.7.4
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.3 • 32 Гильдии, Турнир 2×2 (1 матч/д), Топ Арены и Ребаланс Репутации",
      "v0.7.4 • Тактическое PvP, Честная Лестница Арены и Классическая Раскладка Боя"
    );
  };
})();
