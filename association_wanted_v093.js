window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 4 (v0.9.3): АССОЦИАЦИЯ ОХОТНИКОВ КОРЕИ (50 БОЙЦОВ C–S),
// МИРОВАЯ АССОЦИАЦИЯ (60 БОЙЦОВ B–SS) И СИСТЕМА РОЗЫСКА (0–3 УР.)
// 1. Штат Корейской Ассоциации Охотников: ровно 50 именных бойцов (C–S+):
//    Го Ган Хи (Президент, S+), У Джин Чхоль (Гл. Инспектор, S), 3 S-Агента,
//    8 A-Инспекторов, 15 B-Оперативников, 22 C-Патрульных
// 2. Возможность уничтожить Корейскую Ассоциацию в 5 волнах → приходит
//    МИРОВАЯ АССОЦИАЦИЯ ОХОТНИКОВ (WHA, 60 бойцов B–SS, Национальный уровень)!
// 3. Система Розыска (0 → 1 → 2 → 3 уровень):
//    - Ур.0: шанс получить Ур.1 зависит от тяжести: 10% мелкое/контрабанда,
//            50% серьёзное (битва за район/теневые дела), 100% убийство вне Врат!
//    - Ур.1: Штраф + слежка; неуплата и продолжение дел → Ур.2!
//    - Ур.2: Опознание и нападение агентов Ассоциации; продолжение дел → Ур.3!
//    - Ур.3: Срочная Облава на Бизнес, Район или Квартиру с целью задержания!
//    - Спад: 3 чистых дня без преступлений → -1 уровень Розыска!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.3";
}

// 1. Титул за свержение Мировой Ассоциации
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_order_breaker = {
    id: "t_order_breaker",
    name: "Падение Порядка (Враг Мира)",
    mods: { atkPct: 28, magicPct: 28, hpPct: 20, goldPct: 35 },
    desc: "Уничтожены и Корейская, и Мировая Ассоциации Охотников (+28% атак/магии, +20% HP, +35% Золота, Розыск навсегда отключён)!"
  };
})();

// 2. Генератор штата: 50 охотников Корейской Ассоциации (C–S+) и 60 Мировой Ассоциации (B–SS)
(function() {
  var KR_SUR = ["Ким","Ли","Пак","Чхве","Чон","Кан","Чо","Юн","Чан","Им","Хан","О","Со","Син","Квон","Хван","Ан","Сон","Ю","Хон"];
  var KR_NAM = ["Мин Су","Джэ Хён","Со Джун","Хён У","Джи Хун","До Юн","Тхэ Ян","Сон Мин","Ын У","Су Бин","Ю Джин","Ха Ын","Джи Ан","Со Ён","Хё Джин","Чан У","Гон У","Ён Джэ","Кён Су","Си У"];

  function buildKoreaRoster() {
    var list = [
      { id: "ka_01", name: "Го Ган Хи",     rank: "S+", role: "👑 Президент Ассоциации",   wave: 5, hp: 36000, atk: 980, def: 380 },
      { id: "ka_02", name: "У Джин Чхоль",  rank: "S",  role: "🦅 Гл. Инспектор Надзора",  wave: 5, hp: 22000, atk: 720, def: 290 },
      { id: "ka_03", name: "Сон Чхи Ён",    rank: "S",  role: "⚔️ S-Агент Спецнадзора",    wave: 4, hp: 19500, atk: 650, def: 250 },
      { id: "ka_04", name: "Кан Тхэ Хун",   rank: "S",  role: "⚔️ S-Агент Каратель",       wave: 4, hp: 18500, atk: 630, def: 240 },
      { id: "ka_05", name: "Пак Со Рин",    rank: "S",  role: "⚔️ S-Агент Маг-Инквизитор", wave: 4, hp: 17000, atk: 670, def: 215 }
    ];
    // 8 A-ранговых Старших Инспекторов (wave 3)
    for (var a = 0; a < 8; a++) {
      list.push({
        id: "ka_a_" + (a + 1),
        name: KR_SUR[(a * 3) % KR_SUR.length] + " " + KR_NAM[(a * 2 + 1) % KR_NAM.length],
        rank: "A", role: "💎 Старший Инспектор", wave: 3,
        hp: 7600 + a * 350, atk: 330 + a * 12, def: 140 + a * 6
      });
    }
    // 15 B-ранговых Оперативников Надзора (wave 2)
    for (var b = 0; b < 15; b++) {
      list.push({
        id: "ka_b_" + (b + 1),
        name: KR_SUR[(b * 5 + 2) % KR_SUR.length] + " " + KR_NAM[(b * 3 + 4) % KR_NAM.length],
        rank: "B", role: "🔥 Оперативник Надзора", wave: 2,
        hp: 3100 + b * 120, atk: 165 + b * 6, def: 72 + b * 3
      });
    }
    // 22 C-ранговых Патрульных Ассоциации (wave 1)
    for (var c = 0; c < 22; c++) {
      list.push({
        id: "ka_c_" + (c + 1),
        name: KR_SUR[(c * 7 + 1) % KR_SUR.length] + " " + KR_NAM[(c * 5 + 2) % KR_NAM.length],
        rank: "C", role: "🛡️ Патрульный Ассоциации", wave: 1,
        hp: 1250 + c * 45, atk: 84 + c * 3, def: 36 + c * 2
      });
    }
    return list; // Ровно 5 + 8 + 15 + 22 = 50 охотников!
  }

  var W_FIRST = ["Маркус","Елена","Виктор","Клара","Джулиан","София","Акира","Ганс","Лукас","Надя","Карлос","Дэвид","Изабель","Роман","Кенджи","Артур","Валерия","Ханс","Оливер","Диана"];
  var W_LAST  = ["Вэнс","Кросс","Штерн","Моро","Такахаси","Рид","Вульф","Мерсер","Ковач","Сильва","Грант","Фостер","Дрейк","Келлер","Нортон","Хейз","Райдер","Блейк","Вейн","Сол"];

  function buildWorldRoster() {
    var list = [
      { id: "wa_01", name: "Верховный Комиссар Адам Вэнс",  rank: "SS", role: "🌍 Верховный Комиссар WHA",    wave: 5, hp: 78000, atk: 1750, def: 640 },
      { id: "wa_02", name: "Директор Бюро Д. Кросс",         rank: "S+", role: "🦅 Зам. Директора WHA (США)",  wave: 5, hp: 54000, atk: 1380, def: 520 },
      { id: "wa_03", name: "Маршал Лю Вэй (Китай)",          rank: "S+", role: "⚔️ Национальный Каратель",     wave: 4, hp: 46000, atk: 1240, def: 460 },
      { id: "wa_04", name: "Паладин Анри Моро (ЕС)",         rank: "S+", role: "⚔️ Национальный Каратель",     wave: 4, hp: 44000, atk: 1180, def: 490 },
      { id: "wa_05", name: "Кенсей Рю Такахаси (Япония)",    rank: "S+", role: "⚔️ Национальный Каратель",     wave: 4, hp: 42000, atk: 1290, def: 430 },
      { id: "wa_06", name: "Инквизитор Ганс Штерн (ФРГ)",    rank: "S+", role: "⚔️ Национальный Каратель",     wave: 4, hp: 43000, atk: 1210, def: 450 },
      { id: "wa_07", name: "Агент-0 Елена Рид (США)",        rank: "S+", role: "⚔️ Национальный Каратель",     wave: 4, hp: 41000, atk: 1260, def: 420 }
    ];
    // 10 S-ранговых Спецагентов WHA (wave 3)
    for (var s = 0; s < 10; s++) {
      list.push({
        id: "wa_s_" + (s + 1),
        name: W_FIRST[(s * 3) % W_FIRST.length] + " " + W_LAST[(s * 2 + 1) % W_LAST.length],
        rank: "S", role: "💎 S-Спецагент WHA", wave: 3,
        hp: 21500 + s * 900, atk: 690 + s * 22, def: 280 + s * 10
      });
    }
    // 18 A-ранговых Инквизиторов WHA (wave 2)
    for (var a = 0; a < 18; a++) {
      list.push({
        id: "wa_a_" + (a + 1),
        name: W_FIRST[(a * 5 + 2) % W_FIRST.length] + " " + W_LAST[(a * 3 + 4) % W_LAST.length],
        rank: "A", role: "🔥 Инквизитор WHA", wave: 2,
        hp: 9600 + a * 340, atk: 390 + a * 12, def: 165 + a * 6
      });
    }
    // 25 B-ранговых Штурмовиков WHA (wave 1)
    for (var b = 0; b < 25; b++) {
      list.push({
        id: "wa_b_" + (b + 1),
        name: W_FIRST[(b * 7 + 1) % W_FIRST.length] + " " + W_LAST[(b * 5 + 3) % W_LAST.length],
        rank: "B", role: "🛡️ Штурмовик WHA", wave: 1,
        hp: 4600 + b * 150, atk: 225 + b * 7, def: 95 + b * 4
      });
    }
    return list; // Ровно 7 + 10 + 18 + 25 = 60 элитных бойцов!
  }

  window.SL.data.koreaAssocRoster = buildKoreaRoster();
  window.SL.data.worldAssocRoster = buildWorldRoster();
})();

// ==========================================
// 3. ЯДРО АССОЦИАЦИИ ОХОТНИКОВ И СИСТЕМЫ РОЗЫСКА (SL.core.assoc)
// ==========================================
SL.core.assoc = {
  _subTab: "overview", // "overview" | "roster" | "siege"
  _rosterRankFilter: "ALL",

  ensureFields: function(s) {
    if (!s) return;
    if (!s.assocState || typeof s.assocState !== "object") {
      s.assocState = {
        koreaDestroyed: false,
        worldDestroyed: false,
        koreaWave: 1,       // 1..5
        worldWave: 1,       // 1..5
        deadAgents: {},     // { agentId: true }
        wantedLevel: 0,     // 0 | 1 | 2 | 3
        lastCrimeDay: 0,    // День последнего преступления (3 чистых дня -> -1 уровень!)
        unpaidFine: 0,      // Штраф на Ур. 1
        fineIssuedDay: 0,
        activeEvent: null,  // { kind: "ambush"|"raid_biz"|"raid_dist"|"raid_home", targetName, targetIdx, issuedDay, dueDay, isWorld }
        crimesCount: 0,
        arrestsCount: 0,
        lastEventDay: 0
      };
    }
    var a = s.assocState;
    if (!a.deadAgents) a.deadAgents = {};
  },

  // Возвращает текущую активную Ассоциацию (Корейская -> Мировая -> null если обе уничтожены!)
  getActiveOrg: function(s) {
    this.ensureFields(s);
    var a = s.assocState;
    if (!a.koreaDestroyed) {
      return {
        key: "korea", isWorld: false, ico: "🏛️",
        name: "Корейская Ассоциация Охотников",
        shortName: "Ассоциация Кореи",
        bossTitle: "Президент Го Ган Хи",
        roster: SL.data.koreaAssocRoster,
        wave: a.koreaWave || 1,
        vaultWon: 45000000, vaultGold: 4500, vaultStones: 180, vaultBoxes: 4
      };
    }
    if (!a.worldDestroyed) {
      return {
        key: "world", isWorld: true, ico: "🌍",
        name: "Мировая Ассоциация Охотников (WHA)",
        shortName: "Мировая Ассоциация",
        bossTitle: "Верховный Комиссар Адам Вэнс",
        roster: SL.data.worldAssocRoster,
        wave: a.worldWave || 1,
        vaultWon: 120000000, vaultGold: 12000, vaultStones: 420, vaultBoxes: 6
      };
    }
    return null;
  },

  getAliveCount: function(s, roster) {
    var dead = (s && s.assocState && s.assocState.deadAgents) ? s.assocState.deadAgents : {};
    return (roster || []).filter(function(m) { return !dead[m.id]; }).length;
  },

  calcFineAmount: function(s, isWorld) {
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var base = 250000 + rIdx * 320000;
    return Math.round((base * (isWorld ? 2.6 : 1.0)) / 10000) * 10000;
  },

  // ==========================================
  // РЕГИСТРАЦИЯ ПРЕСТУПЛЕНИЙ И РОСТ РОЗЫСКА (0 -> 1 -> 2 -> 3)
  // severity: "minor" (10%) | "serious" (50%) | "murder" (100%)
  // ==========================================
  reportCrime: function(severity, reason) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.assocState;
    var org = this.getActiveOrg(s);
    if (!org) return; // Обе Ассоциации уничтожены — розыск невозможен!

    a.lastCrimeDay = s.day;
    a.crimesCount = (a.crimesCount || 0) + 1;

    var pct = severity === "murder" ? 100 : (severity === "serious" ? 50 : 10);
    var prevLvl = a.wantedLevel || 0;
    var raised = false;

    if (prevLvl === 0) {
      // Уровень 0 -> шанс повышения до 1 строго по тяжести (10% / 50% / 100%)!
      if (Math.random() * 100 < pct) {
        a.wantedLevel = 1;
        a.unpaidFine = this.calcFineAmount(s, org.isWorld);
        a.fineIssuedDay = s.day;
        raised = true;
      }
    } else if (prevLvl === 1) {
      // Уровень 1 -> если штраф не выплачен и продолжает дела -> повышение до 2!
      // Если штраф был выплачен, но снова серьёзное/убийство -> тоже шанс повышения до 2
      if (a.unpaidFine > 0 || severity === "murder" || (severity === "serious" && Math.random() < 0.65)) {
        a.wantedLevel = 2;
        raised = true;
      }
    } else if (prevLvl === 2) {
      // Уровень 2 -> продолжение запрещённых действий -> повышение до 3!
      if (severity === "murder" || severity === "serious" || Math.random() < 0.45) {
        a.wantedLevel = 3;
        raised = true;
      }
    }

    if (raised) {
      var lvlDesc = a.wantedLevel === 1
        ? ("Выписан штраф ₩" + a.unpaidFine.toLocaleString("ru-RU") + " и установлена слежка!")
        : (a.wantedLevel === 2
          ? "Агенты Надзора получили ориентировку — возможны нападения при опознании!"
          : "МАКСИМАЛЬНАЯ ТРЕВОГА! Готовится ОБЛАВА на твои бизнесы, районы и квартиру!");

      SL.core.state.addLog("bad", "🚨 [РОЗЫСК УР." + a.wantedLevel + "/3 • " + org.shortName + "] Повод: " + (reason || "преступление") + ". " + lvlDesc);
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "РОЗЫСК УР. " + a.wantedLevel + "/3!", ico: "🚨",
          tone: a.wantedLevel >= 2 ? "danger" : "gold",
          title: org.shortName + " объявила тебя в розыск!",
          text: lvlDesc,
          action: "association"
        });
      }
      if (a.wantedLevel === 3 && !a.activeEvent) {
        this.spawnLevel3Raid(s, org);
      }
    }
    SL.core.state.saveRun();
  },

  payFine: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.assocState;
    if (a.unpaidFine <= 0) return;
    if (s.won < a.unpaidFine) {
      SL.ui.toast("Не хватает Вон для оплаты штрафа (нужно ₩" + a.unpaidFine.toLocaleString("ru-RU") + ")!", "danger");
      return;
    }
    s.won -= a.unpaidFine;
    var paid = a.unpaidFine;
    a.unpaidFine = 0;
    SL.core.state.addLog("sys", "💸 Штраф Ассоциации оплачен (-₩" + paid.toLocaleString("ru-RU") + "). Воздержись от преступлений 3 дня, чтобы Розыск спал!");
    SL.ui.toast("✔ Штраф оплачен! Не нарушай закон 3 дня для снятия Розыска.", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === СОБЫТИЯ РОЗЫСКА УР.2 (ОПОЗНАНИЕ И НАПАДЕНИЕ) И УР.3 (ОБЛАВА НА БИЗНЕС/РАЙОН/КВАРТИРУ) ===
  spawnLevel2Ambush: function(s, org) {
    var a = s.assocState;
    a.activeEvent = {
      kind: "ambush",
      targetName: "Улицы Сеула (Опознание)",
      targetIdx: -1,
      issuedDay: s.day,
      dueDay: s.day + 1,
      isWorld: org.isWorld
    };
    a.lastEventDay = s.day;
    SL.core.state.addLog("bad", "🚨 [РОЗЫСК УР.2] Агенты " + org.shortName + " узнали тебя и устроили засаду! Отбейся или откупись до завтра!");
    if (SL.core.notify) {
      SL.core.notify.push({
        tag: "ЗАСАДА АССОЦИАЦИИ!", ico: "🚨", tone: "danger",
        title: "Тебя опознали агенты " + org.shortName + "!",
        text: "Перейди в «🌍 Мир → Ассоциация Охотников», чтобы принять бой или уйти от погони!",
        action: "association"
      });
    }
  },

  spawnLevel3Raid: function(s, org) {
    var a = s.assocState;
    // Выбираем цель облавы: Бизнес, Захваченный Район или Квартира игрока!
    var targets = [];
    if (s.empire && s.empire.businesses && s.empire.businesses.length > 0) {
      var bi = Math.floor(Math.random() * s.empire.businesses.length);
      var bDef = SL.core.empire.getBizDef(s.empire.businesses[bi].id);
      targets.push({ kind: "raid_biz", targetName: "Предприятие «" + (bDef ? bDef.name : "Бизнес") + "»", targetIdx: bi });
    }
    if (s.seoulMap24 && SL.core.seoulMap && SL.core.seoulMap.getGangDistricts) {
      var owned48 = SL.core.seoulMap.getGangDistricts(s, "player") || [];
      if (owned48.length > 0) {
        var pick48 = owned48[Math.floor(Math.random() * owned48.length)];
        targets.push({ kind: "raid_dist", targetName: "Точка Сеула «" + pick48.name + "»", targetIdx: pick48.id });
      }
    } else if (s.gangState && s.gangState.districts) {
      var ownedD = SL.data.gangDistricts.filter(function(d) { return s.gangState.districts[d.id] && s.gangState.districts[d.id].owned; });
      if (ownedD.length > 0) {
        var pickD = ownedD[Math.floor(Math.random() * ownedD.length)];
        targets.push({ kind: "raid_dist", targetName: "Район «" + pickD.name + "»", targetIdx: pickD.id });
      }
    }
    var houseName = (SL.core.state.getHousing && SL.core.state.getHousing().name) ? SL.core.state.getHousing().name : "Твоя квартира";
    targets.push({ kind: "raid_home", targetName: "Квартира / База («" + houseName + "»)", targetIdx: -1 });

    var chosen = targets[Math.floor(Math.random() * targets.length)];
    a.activeEvent = {
      kind: chosen.kind,
      targetName: chosen.targetName,
      targetIdx: chosen.targetIdx,
      issuedDay: s.day,
      dueDay: s.day + 1,
      isWorld: org.isWorld
    };
    a.lastEventDay = s.day;
    SL.core.state.addLog("bad", "🚨🔥 [ОБЛАВА УР.3 • " + org.shortName + "] Спецотряд штурмует " + chosen.targetName + " с целью твоего задержания! Срок: 1 день!");
    if (SL.core.notify) {
      SL.core.notify.push({
        tag: "ОБЛАВА УР.3 (ЗАДЕРЖАНИЕ)!", ico: "🚨", tone: "danger",
        title: "Облава на: " + chosen.targetName + "!",
        text: org.shortName + " пытается арестовать тебя и конфисковать активы!",
        action: "association"
      });
    }
  },

  // === СТАРТ БОЯ ПРОТИВ АССОЦИАЦИИ (ЗАСАДА / ОБЛАВА / ШТУРМ НА УНИЧТОЖЕНИЕ 5 ВОЛН!) ===
  startAssocEventBattle: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.assocState, ev = a.activeEvent;
    var org = this.getActiveOrg(s);
    if (!ev || !org) return;
    if (s.currentGate) { SL.ui.toast("Заверши текущие Врата перед боем с Ассоциацией!", "danger"); return; }

    var isRaid3 = (ev.kind !== "ambush");
    var aliveAgents = org.roster.filter(function(m) { return !a.deadAgents[m.id]; });
    // Выбираем командира группы из живого штата Ассоциации
    var pool = aliveAgents.filter(function(m) {
      if (isRaid3) return m.wave >= 3 && m.wave <= 4;
      return m.wave >= 2 && m.wave <= 3;
    });
    if (!pool.length) pool = aliveAgents;
    var leader = pool[Math.floor(Math.random() * pool.length)] || org.roster[0];
    var helper = pool.find(function(m) { return m.id !== leader.id; }) || null;

    var raidSquad = SL.core.gangs ? SL.core.gangs.buildGangBattleSquad(s) : [];
    var mult = (isRaid3 ? 1.15 : 0.88) * (1 + raidSquad.length * 0.06);
    var eHp = Math.max(450, Math.round(leader.hp * mult));
    var eAtk = Math.max(42, Math.round(leader.atk * (isRaid3 ? 1.05 : 0.88)));

    s.currentGate = {
      id: "assoc_ev_" + Date.now(), isAssocBattle: true, isCrisis: true,
      rank: leader.rank, district: (isRaid3 ? "🚨 Облава: " : "🚨 Засада: ") + ev.targetName,
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: isRaid3, raidSquad: raidSquad,
      lootGold: 0, lootStones: 0, roomText: org.name
    };
    s.combat = {
      mode: "gate", isBoss: true, isAssocBattle: true,
      assocKind: isRaid3 ? "raid3" : "ambush2",
      assocOrgKey: org.key,
      assocAgentIds: [leader.id].concat(helper ? [helper.id] : []),
      enemy: {
        id: leader.id, name: "🚨 " + leader.name + " [" + org.shortName + "]",
        baseName: leader.name, rank: leader.rank,
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: leader.def, crit: 20,
        gold: 0, won: 0, exp: 0, stones: 0, isHorde: false, count: 1, maxCount: 1,
        poise: 210, maxPoise: 210, brokenTurns: 0,
        telegraph: leader.name + " применяет спецприём задержания Надзора!", specialMult: 2.05,
        injuryChance: 16, bleedChance: 18, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 15, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🚨 [" + (isRaid3 ? "ОБЛАВА УР.3" : "ЗАСАДА УР.2") + "] Бой против " + leader.name + " (" + leader.role + ") из " + org.name + "!" }]
    };

    if (helper && SL.core.combatSquadBoss) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      var hHp = Math.max(160, Math.round(helper.hp * 0.42));
      sb.minions = [{ id: helper.id, ico: "🛡️", name: helper.name.split(" ")[0] + " [" + helper.rank + "]", role: "tank", hp: hHp, maxHp: hHp, atk: Math.round(helper.atk * 0.55), alive: true }];
    }

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  surrenderToAssoc: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    this.applyArrestPenalty(s, "добровольная сдача");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  applyArrestPenalty: function(s, reason) {
    var a = s.assocState;
    var ev = a.activeEvent;
    var isW = ev ? ev.isWorld : a.koreaDestroyed;
    var fine = Math.min(s.won, Math.max(200000, Math.round(s.won * (isW ? 0.30 : 0.22))));
    s.won -= fine;
    a.arrestsCount = (a.arrestsCount || 0) + 1;
    a.unpaidFine = 0;
    a.wantedLevel = 1;
    a.lastCrimeDay = s.day;

    // Удар по цели облавы (бизнес / район / квартира)
    var lossNote = "";
    if (ev && ev.kind === "raid_biz" && s.empire && s.empire.businesses[ev.targetIdx]) {
      s.empire.businesses[ev.targetIdx].debuff = { title: "Опечатано Ассоциацией после облавы", mult: 0.35, days: 4 };
      lossNote = " Бизнес опечатан на 4 дня!";
    } else if (ev && ev.kind === "raid_dist" && s.seoulMap24 && s.seoulMap24.owners && s.seoulMap24.owners[ev.targetIdx] === "player") {
      s.seoulMap24.owners[ev.targetIdx] = "neutral";
      if (s.seoulMap24.garrisons) delete s.seoulMap24.garrisons[ev.targetIdx];
      if (s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 5);
      lossNote = " Точка Сеула зачищена Ассоциацией и потеряна (-5 боевиков)!";
    } else if (ev && ev.kind === "raid_dist" && s.gangState && s.gangState.districts[ev.targetIdx]) {
      s.gangState.districts[ev.targetIdx].owned = false;
      s.gangState.districts[ev.targetIdx].stage = 1;
      s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 5);
      lossNote = " Район зачищен и потерян (-5 боевиков)!";
    } else if (ev && ev.kind === "raid_home") {
      s.stones = Math.max(0, s.stones - Math.min(s.stones, 8));
      lossNote = " Обыск в квартире: изъяты камни маны!";
    }
    a.activeEvent = null;

    SL.core.state.addLog("bad", "⛓️ ЗАДЕРЖАНИЕ АССОЦИАЦИЕЙ (" + reason + "): конфисковано ₩" + fine.toLocaleString("ru-RU") + "!" + lossNote + " Розыск снижен до Ур.1.");
    SL.ui.toast("⛓️ Задержание: -₩" + fine.toLocaleString("ru-RU") + "!" + lossNote, "danger");
  },

  // === ШТУРМ ШТАБА АССОЦИАЦИИ НА ПОЛНОЕ УНИЧТОЖЕНИЕ (5 ВОЛН!) ===
  startAssocSiegeWave: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var a = s.assocState;
    var org = this.getActiveOrg(s);
    if (!org) return;
    if (s.karma >= 0) { SL.ui.toast("Для уничтожения Ассоциации нужна отрицательная Карма (< 0)!", "danger"); return; }
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }
    if (s.fatigue >= 90) { SL.ui.toast("Ты слишком истощён — отдохни перед штурмом Ассоциации!", "danger"); return; }

    var wave = org.wave; // 1..5
    var waveMembers = org.roster.filter(function(m) { return m.wave === wave && !a.deadAgents[m.id]; });
    if (!waveMembers.length) waveMembers = org.roster.filter(function(m) { return m.wave === wave; });
    var lead = waveMembers[0];
    var isHordeWave = (wave <= 2);
    var raidSquad = SL.core.gangs ? SL.core.gangs.buildGangBattleSquad(s) : [];
    var sqScale = 1 + raidSquad.length * 0.08;

    var eHp = isHordeWave
      ? Math.round(lead.hp * (wave === 1 ? 2.6 : 2.3) * sqScale)
      : Math.round(lead.hp * (wave === 5 ? 1.55 : 1.35) * sqScale);
    var eAtk = Math.round(lead.atk * (isHordeWave ? 1.12 : 1.15));

    var waveTitles = org.isWorld
      ? ["Кордон B-Штурмовиков WHA (×25)", "Легион A-Инквизиторов WHA (×18)", "Отряд S-Спецагентов WHA (×10)", "Пятёрка Национальных Карателей", "Верховный Комиссар Адам Вэнс"]
      : ["Патруль Ассоциации C-ранга (×22)", "Оперативники Надзора B-ранга (×15)", "Совет Старших Инспекторов A (×8)", "Элитные S-Агенты Надзора", "Президент Го Ган Хи и У Джин Чхоль"];

    var customMinions = [];
    if (wave >= 3 && waveMembers.length > 1) {
      waveMembers.slice(1, 3).forEach(function(m, idx) {
        var mHp = Math.round(m.hp * 0.58);
        customMinions.push({
          id: m.id, ico: idx === 0 ? "🦅" : "⚔️",
          name: m.name.split(" ")[0] + " [" + m.rank + "]",
          role: idx === 0 ? "healer" : "tank",
          hp: mHp, maxHp: mHp, atk: Math.round(m.atk * 0.65), alive: true
        });
      });
    }

    s.currentGate = {
      id: "assoc_siege_" + org.key + "_w" + wave, isAssocBattle: true, isCrisis: true,
      rank: lead.rank, district: "🔥 Штурм " + org.shortName + " (Волна " + wave + "/5)",
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: raidSquad,
      lootGold: 0, lootStones: 0, roomText: waveTitles[wave - 1]
    };

    s.combat = {
      mode: "gate", isBoss: (wave >= 3), isAssocBattle: true,
      assocKind: "siege",
      assocOrgKey: org.key,
      assocWave: wave,
      enemy: {
        id: "asw_" + org.key + "_" + wave,
        name: (wave === 5 ? "👑 " : "🏛️ ") + waveTitles[wave - 1],
        baseName: lead.name, rank: lead.rank,
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: lead.def, crit: 18 + wave * 2,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: isHordeWave,
        count: isHordeWave ? waveMembers.length : 1,
        maxCount: isHordeWave ? waveMembers.length : 1,
        poise: 180 + wave * 35, maxPoise: 180 + wave * 35, brokenTurns: 0,
        telegraph: "Бойцы " + org.shortName + " переходят в тотальное наступление!",
        specialMult: 2.0 + wave * 0.08, injuryChance: 16, bleedChance: 20,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 20, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🔥 [ШТУРМ " + org.name.toUpperCase() + " • ВОЛНА " + wave + "/5] " + waveTitles[wave - 1] + "!" }]
    };

    if (SL.core.combatSquadBoss) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      sb.minions = customMinions;
    }

    // Нападение на Ассоциацию — автоматический 100% Розыск!
    a.wantedLevel = 3;
    a.lastCrimeDay = s.day;

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onAssocBattleVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isAssocBattle) return;
    this.ensureFields(s);
    var a = s.assocState;
    var kind = c.assocKind;
    var orgKey = c.assocOrgKey;

    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";

    if (kind === "ambush2" || kind === "raid3") {
      // Убиваем атаковавших агентов в ростере Ассоциации!
      (c.assocAgentIds || []).forEach(function(aid) { a.deadAgents[aid] = true; });
      a.activeEvent = null;
      a.lastCrimeDay = s.day;
      var trophyW = kind === "raid3" ? (orgKey === "world" ? 850000 : 380000) : (orgKey === "world" ? 420000 : 180000);
      var trophyG = kind === "raid3" ? (orgKey === "world" ? 220 : 110) : 65;
      s.won += trophyW; s.gold += trophyG;
      if (kind === "ambush2") a.wantedLevel = 3; // Убийство агентов на Ур.2 -> мгновенно Ур.3!
      SL.core.state.addKarma(-10);
      SL.core.state.addLog("sys", "☠️ ОТРЯД АССОЦИАЦИИ УНИЧТОЖЕН! +₩" + trophyW.toLocaleString("ru-RU") + ", +" + trophyG + " 🪙! (Розыск: Ур." + a.wantedLevel + "/3)");
      SL.ui.toast("☠️ Отряд Надзора разбит! +₩" + trophyW.toLocaleString("ru-RU") + "!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    // ШТУРМ НА УНИЧТОЖЕНИЕ (ВОЛНЫ 1..5)
    var wave = c.assocWave || 1;
    var roster = orgKey === "world" ? SL.data.worldAssocRoster : SL.data.koreaAssocRoster;
    var killed = roster.filter(function(m) { return m.wave === wave; });
    killed.forEach(function(m) { a.deadAgents[m.id] = true; });

    if (wave < 5) {
      if (orgKey === "world") a.worldWave = wave + 1;
      else a.koreaWave = wave + 1;
      var wLoot = orgKey === "world" ? 5500000 : 1800000;
      var wGold = orgKey === "world" ? 550 : 220;
      s.won += wLoot; s.gold += wGold;
      SL.core.state.addKarma(-12);
      SL.core.state.addLog("sys", "🔥 [ШТУРМ АССОЦИАЦИИ • ВОЛНА " + wave + "/5 ПРОЙДЕНА!] Уничтожено " + killed.length + " охотников Ассоциации! Трофей: +₩" + wLoot.toLocaleString("ru-RU") + ", +" + wGold + " 🪙!");
      SL.ui.toast("🔥 Волна " + wave + "/5 пройдена! Осталась Волна " + (wave + 1) + "/5!", "gold");
    } else if (orgKey === "korea") {
      // ФИНАЛ КОРЕЙСКОЙ АССОЦИАЦИИ -> ПРИХОДИТ МИРОВАЯ АССОЦИАЦИЯ!
      roster.forEach(function(m) { a.deadAgents[m.id] = true; });
      a.koreaDestroyed = true;
      a.activeEvent = null;
      a.unpaidFine = 0;
      a.wantedLevel = 2; // Мировая Ассоциация сразу берёт тебя на прицел!
      a.lastCrimeDay = s.day;

      s.won += 45000000; s.gold += 4500; s.stones += 180;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 4;
      SL.core.state.addKarma(-35);

      SL.core.state.addLog("sys", "💥 КОРЕЙСКАЯ АССОЦИАЦИЯ ОХОТНИКОВ (50 БОЙЦОВ) ПОЛНОСТЬЮ УНИЧТОЖЕНА! Добыча: +45М ₩, +4500 🪙, +180 💎, +4 🎁! В Корею вводится МИРОВАЯ АССОЦИАЦИЯ ОХОТНИКОВ (60 бойцов B–SS)!");
      s.news.unshift({ day: s.day, tag: "КАТАСТРОФА", kind: "personal", headline: "ПАДЕНИЕ СЕУЛА: " + s.name + " уничтожил Корейскую Ассоциацию Охотников! Мировая Ассоциация (WHA) вводит карательный корпус!" });
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "МИРОВАЯ АССОЦИАЦИЯ!", ico: "🌍", tone: "danger",
          title: "Корейская Ассоциация пала — прибыла WHA!",
          text: "+45М ₩ и +4 🎁! Теперь за тобой охотятся 60 элитных бойцов Мировой Ассоциации!",
          action: "association"
        });
      }
    } else {
      // ФИНАЛ МИРОВОЙ АССОЦИАЦИИ!
      roster.forEach(function(m) { a.deadAgents[m.id] = true; });
      a.worldDestroyed = true;
      a.activeEvent = null;
      a.unpaidFine = 0;
      a.wantedLevel = 0;

      s.won += 120000000; s.gold += 12000; s.stones += 420;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 6;
      SL.core.state.addKarma(-50);
      if (SL.core.endgame) SL.core.endgame.awardTitle("t_order_breaker");

      SL.core.state.addLog("sys", "👑 МИРОВАЯ АССОЦИАЦИЯ ОХОТНИКОВ (60 БОЙЦОВ) УНИЧТОЖЕНА! +120М ₩, +12000 🪙, +420 💎, +6 🎁! Розыск навсегда стёрт — ты вне любых законов мира!");
      s.news.unshift({ day: s.day, tag: "КОНЕЦ ЭПОХИ", kind: "personal", headline: "ПАДЕНИЕ ПОРЯДКА: " + s.name + " сокрушил Мировую Ассоциацию Охотников — закон больше не существует!" });
    }

    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onAssocBattleLoss: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s) return;
    this.ensureFields(s);
    var kind = c ? c.assocKind : "";
    s.hp = Math.max(1, Math.floor(s.maxHp * 0.22));
    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";

    if (kind === "raid3" || kind === "ambush2") {
      this.applyArrestPenalty(s, "поражение в бою с Надзором");
    } else {
      if (s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 4);
      SL.core.state.addLog("bad", "🚨 Штурм штаба Ассоциации отбит (потеряно 4 боевика банды)!");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЕЖЕДНЕВНЫЙ ТИК РОЗЫСКА (СПАД ЗА 3 ЧИСТЫХ ДНЯ + ЗАСАДЫ УР.2 + ОБЛАВЫ УР.3) ===
  tickDailyAssociation: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var a = s.assocState;
    var org = this.getActiveOrg(s);
    if (!org) { a.wantedLevel = 0; a.activeEvent = null; return; }

    // 1. Проверка просроченного события (Засада / Облава)
    if (a.activeEvent && s.day > a.activeEvent.dueDay) {
      this.applyArrestPenalty(s, "неявка на облаву/засаду");
    }

    if (a.wantedLevel <= 0) return;

    // 2. Спад Розыска на -1, если 3 полных дня без единого преступления!
    var cleanDays = s.day - (a.lastCrimeDay || 0);
    if (cleanDays >= 3 && !a.activeEvent) {
      // На Ур.1, если штраф НЕ выплачен и прошло 4 дня -> штраф не прощается, но если чист 3 дня и штраф оплачен (или на Ур.2/3) — снижаем!
      if (a.wantedLevel === 1 && a.unpaidFine > 0) {
        SL.core.state.addLog("warn", "⚖️ [" + org.shortName + "] Оплати штраф ₩" + a.unpaidFine.toLocaleString("ru-RU") + ", иначе Розыск Ур.1 не спадёт!");
      } else {
        a.wantedLevel = Math.max(0, a.wantedLevel - 1);
        a.lastCrimeDay = s.day; // Отсчёт следующих 3 чистых дней
        if (a.wantedLevel === 0) a.unpaidFine = 0;
        SL.core.state.addLog("good", "🕊️ [СПАД РОЗЫСКА] 3 чистых дня без преступлений — Розыск снижен до Ур." + a.wantedLevel + "/3!");
        SL.ui.toast("🕊️ 3 чистых дня: Розыск снижен до Ур." + a.wantedLevel + "/3!", "gold");
      }
      return;
    }

    // 3. Ролл событий по текущему уровню Розыска
    if (!a.activeEvent && (s.day - (a.lastEventDay || 0)) >= 2) {
      if (a.wantedLevel === 3 && Math.random() < 0.72) {
        this.spawnLevel3Raid(s, org);
      } else if (a.wantedLevel === 2 && Math.random() < 0.45) {
        this.spawnLevel2Ambush(s, org);
      }
    }
  },

  // ==========================================
  // 4. UI ЭКРАНА «🏛️ АССОЦИАЦИЯ ОХОТНИКОВ И РОЗЫСК»
  // ==========================================
  setSubTab: function(t) { this._subTab = t; SL.ui.render(); },
  setRosterFilter: function(r) { this._rosterRankFilter = r; SL.ui.render(); },

  renderWantedStrip: function(s) {
    if (!s) return "";
    this.ensureFields(s);
    var a = s.assocState;
    var org = this.getActiveOrg(s);
    if (!org || (a.wantedLevel <= 0 && !a.activeEvent)) return "";
    var stars = "🚨".repeat(a.wantedLevel) + "☆".repeat(Math.max(0, 3 - a.wantedLevel));
    var cleanLeft = Math.max(0, 3 - (s.day - (a.lastCrimeDay || 0)));
    var sub = a.activeEvent
      ? ("⚡ СРОЧНО: " + a.activeEvent.targetName + "!")
      : (a.wantedLevel === 1 && a.unpaidFine > 0 ? ("Штраф ₩" + Math.round(a.unpaidFine / 1000) + "к") : ("Спад через " + cleanLeft + " чист. дн."));
    return '<button class="wanted-strip-btn wl-' + a.wantedLevel + '" onclick="SL.core.state.tab=\'world\';SL.core.uiHubs.openWorld(\'association\')">' +
      '<span>' + stars + ' <b>Розыск Ур.' + a.wantedLevel + '/3</b> (' + org.shortName + ')</span>' +
      '<span class="pill" style="background:rgba(0,0,0,0.38);color:#fff;">' + sub + ' ▸</span>' +
    '</button>';
  },

  renderAssociationScreen: function(s) {
    this.ensureFields(s);
    var a = s.assocState;
    var org = this.getActiveOrg(s);
    var backBar = SL.core.uiHubs.renderBackBar(org ? (org.ico + " " + org.shortName) : "👑 Падение Порядка", "SL.core.uiHubs.backWorld()");

    if (!org) {
      return backBar +
        '<div class="assoc-hq-banner is-fallen" style="text-align:center;">' +
          '<div style="font-size:34px;">👑☠️</div>' +
          '<b style="font-size:16px;color:#fde047;">ВСЕ АССОЦИАЦИИ ОХОТНИКОВ УНИЧТОЖЕНЫ!</b>' +
          '<div class="txt-dim">Корейская Ассоциация (50/50) и Мировая Ассоциация WHA (60/60) стёрты с лица земли. Уровень Розыска навсегда равен 0 — ты стоишь выше любых законов человечества!</div>' +
        '</div>';
    }

    var aliveCnt = this.getAliveCount(s, org.roster);
    var totalCnt = org.roster.length;
    var cleanDays = Math.min(3, Math.max(0, s.day - (a.lastCrimeDay || 0)));
    var starsHtml = '<div class="wanted-stars-box">' + ("🚨".repeat(a.wantedLevel)) + ("⚪".repeat(3 - a.wantedLevel)) + '</div>';

    // Срочный блок активной Засады (Ур.2) или Облавы (Ур.3)
    var evBanner = "";
    if (a.activeEvent) {
      var ev = a.activeEvent;
      var isR3 = (ev.kind !== "ambush");
      evBanner = '<div class="sys-panel pad stack guild-duty-urgent">' +
        '<div class="sys-title"><span class="txt-danger">[ 🚨 ' + (isR3 ? "СРОЧНАЯ ОБЛАВА УР.3!" : "ЗАСАДА ПРИ ОПОЗНАНИИ УР.2!") + ' ]</span><span class="pill pill-danger pulse-alert">Срок: 1 дн.</span></div>' +
        '<div>Цель: <b>' + ev.targetName + '</b> • Отряд ' + org.name + ' прибыл для задержания!</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-danger pulse-alert" onclick="SL.core.assoc.startAssocEventBattle()">⚔️ Дать бой Надзору</button>' +
          '<button class="btn btn-ghost" onclick="SL.core.assoc.surrenderToAssoc()">⛓️ Сдаться (штраф + спад)</button>' +
        '</div>' +
      '</div>';
    }

    var hqCard =
      '<div class="assoc-hq-banner ' + (org.isWorld ? "is-world" : "") + '">' +
        '<div class="row-between"><b style="font-size:15px;">' + org.ico + ' ' + org.name + '</b><span class="pill ' + (org.isWorld ? "pill-gold" : "") + '">' + aliveCnt + '/' + totalCnt + ' живых</span></div>' +
        '<div class="txt-dim" style="font-size:11.5px;">Глава: <b>' + org.bossTitle + '</b> • ' + (org.isWorld ? 'Элитный международный корпус (B–SS), заменивший павшую Ассоциацию Кореи!' : 'Официальный орган надзора за охотниками Кореи (50 бойцов от C до S+).') + '</div>' +
        '<div class="card row-between" style="padding:8px 10px;border-color:' + (a.wantedLevel >= 2 ? "var(--danger)" : "var(--gold)") + ';">' +
          '<div><b>Твой Розыск: Ур. ' + a.wantedLevel + ' / 3</b><div class="txt-dim" style="font-size:11px;">' + (a.wantedLevel === 0 ? "Ты чист перед законом" : ("Чистых дней: " + cleanDays + "/3 до спада -1 ур.")) + '</div></div>' +
          starsHtml +
        '</div>' +
        (a.unpaidFine > 0 ? '<button class="btn btn-gold" ' + (s.won < a.unpaidFine ? "disabled" : "") + ' onclick="SL.core.assoc.payFine()">💸 Оплатить штраф Ассоциации (-₩' + a.unpaidFine.toLocaleString("ru-RU") + ')</button>' : '') +
      '</div>';

    var subTabs = '<div class="font-switch-row">' +
      '<button class="chip ' + (this._subTab === "overview" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.assoc.setSubTab(\'overview\')">🚨 Розыск</button>' +
      '<button class="chip ' + (this._subTab === "roster" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.assoc.setSubTab(\'roster\')">👥 Штат (' + aliveCnt + ')</button>' +
      '<button class="chip ' + (this._subTab === "siege" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.assoc.setSubTab(\'siege\')">🔥 Штурм</button>' +
    '</div>';

    var body = "";
    if (this._subTab === "overview") {
      body =
        '<div class="card stack" style="gap:6px;font-size:12px;">' +
          '<b class="txt-gold">⚖️ Правила Розыска ' + org.shortName + ':</b>' +
          '<div>• <b>Уровень 0 (Чист):</b> шанс получить Ур.1 — <b>10%</b> мелкое/контрабанда, <b>50%</b> серьёзное (битва за район/теневые дела), <b>100%</b> убийство охотника вне Врат!</div>' +
          '<div>• <b>Уровень 1 (🟡 Слежка и Штраф):</b> выписывается штраф. Если не выплатить и продолжать криминал — мгновенный переход на Ур.2!</div>' +
          '<div>• <b>Уровень 2 (🟠 Опознание):</b> агенты Надзора узнают тебя в городе и нападают в засаде. Продолжение дел → Ур.3!</div>' +
          '<div>• <b>Уровень 3 (🔴 Тотальная Облава):</b> спецотряд штурмует твои <b>бизнесы, районы или квартиру</b> с целью задержания!</div>' +
          '<div class="txt-success">• <b>Спад Розыска:</b> 3 дня подряд без запрещённых действий автоматически снимают <b>-1 уровень Розыска</b>!</div>' +
        '</div>' +
        '<div class="card row-between" style="font-size:12px;"><span>Зафиксировано преступлений: <b>' + (a.crimesCount || 0) + '</b></span><span>Задержаний: <b class="txt-danger">' + (a.arrestsCount || 0) + '</b></span></div>';
    } else if (this._subTab === "roster") {
      var rf = this._rosterRankFilter;
      var ranks = org.isWorld ? ["ALL", "SS", "S+", "S", "A", "B"] : ["ALL", "S+", "S", "A", "B", "C"];
      var rBar = '<div class="gshop-rank-row">' + ranks.map(function(rk) {
        return '<button class="chip ' + (rf === rk ? "active" : "") + '" onclick="SL.core.assoc.setRosterFilter(\'' + rk + '\')">' + (rk === "ALL" ? "Все" : rk) + '</button>';
      }).join("") + '</div>';

      var rows = org.roster.filter(function(m) { return rf === "ALL" || m.rank === rf; }).map(function(m) {
        var dead = !!a.deadAgents[m.id];
        return '<div class="assoc-roster-row ' + (dead ? "is-dead" : (m.wave >= 4 ? "is-boss" : "")) + '">' +
          '<span><span class="rank-badge rank-' + m.rank.replace("+", "") + '" style="height:19px;min-width:22px;font-size:10px;">' + m.rank + '</span> <b>' + m.name + '</b><div class="txt-dim" style="font-size:10.5px;">' + m.role + ' (Волна ' + m.wave + ')</div></span>' +
          '<span class="txt-dim">' + (dead ? "☠ Мёртв" : ("HP " + m.hp.toLocaleString("ru-RU"))) + '</span>' +
        '</div>';
      }).join("");

      body = rBar + '<div class="stack" style="gap:5px;">' + rows + '</div>';
    } else {
      // ШТУРМ НА УНИЧТОЖЕНИЕ (5 ВОЛН!)
      var w = org.wave;
      var waveLabels = org.isWorld
        ? ["1. B-Штурм", "2. A-Инкв.", "3. S-Агенты", "4. Нац. 5", "5. Комиссар"]
        : ["1. C-Патр.", "2. B-Опер.", "3. A-Инсп.", "4. S-Отряд", "5. Го Ган Хи"];
      var wBar = '<div class="assoc-wave-grid">' + waveLabels.map(function(lb, idx) {
        var wn = idx + 1;
        return '<div class="assoc-wave-pill ' + (wn < w ? "aw-done" : (wn === w ? "aw-cur" : "")) + '">' + lb + '</div>';
      }).join("") + '</div>';

      body =
        '<div class="card card-danger stack" style="gap:8px;">' +
          '<b class="txt-danger">🔥 ПОЛНОЕ УНИЧТОЖЕНИЕ: ' + org.name.toUpperCase() + '</b>' +
          '<div class="txt-dim" style="font-size:12px;">Пройди все <b>5 волн штурма</b> и перебей весь штат (' + totalCnt + ' охотников). Награда Госхранилища: <b class="txt-gold">₩' + (org.vaultWon / 1000000) + 'М • ' + org.vaultGold + ' 🪙 • ' + org.vaultStones + ' 💎 • ' + org.vaultBoxes + ' 🎁</b>!</div>' +
          (!org.isWorld ? '<div class="txt-gold" style="font-size:11.5px;font-weight:800;">⚠ Внимание: после падения Корейской Ассоциации в Сеул войдёт МИРОВАЯ АССОЦИАЦИЯ ОХОТНИКОВ (60 бойцов B–SS)!</div>' : '<div class="txt-violet" style="font-size:11.5px;font-weight:800;">👑 Свержение Мировой Ассоциации навсегда отключит Розыск и откроет титул «Падение Порядка»!</div>') +
          wBar +
          (s.karma >= 0
            ? '<div class="card" style="text-align:center;font-size:12px;">🔒 Нужна <b>отрицательная Карма (&lt; 0)</b> для штурма Ассоциации!</div>'
            : '<button class="btn btn-danger pulse-alert" onclick="SL.core.assoc.startAssocSiegeWave()">⚔️ ШТУРМОВАТЬ ВОЛНУ ' + w + '/5 (' + waveLabels[w - 1] + ')</button>') +
        '</div>';
    }

    return backBar + evBanner + hqCard + subTabs + body;
  }
};

// ==========================================
// 5. ИНТЕГРАЦИЯ АССОЦИАЦИИ И РОЗЫСКА ВО ВСЕ СИСТЕМЫ (v0.9.3)
// ==========================================
(function() {
  // 1. Миграция
  var origMig93 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig93.call(this, raw);
    SL.core.assoc.ensureFields(s);
    s.version = "0.9.3";
    return s;
  };

  // 2. Ежедневный тик Ассоциации и спада Розыска (3 чистых дня -> -1 ур.)
  var origNewDay93 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay93.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.assoc.tickDailyAssociation(s);
    }
  };

  // 3. Победа и Поражение в боях против Ассоциации
  var origVic93 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isAssocBattle) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic93.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.assoc.onAssocBattleVictory(); };
        return;
      }
      SL.core.assoc.onAssocBattleVictory();
      return;
    }
    return origVic93.call(this);
  };

  var origDef93 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isAssocBattle) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef93.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) {
          SL.core.combat3._pendingDefeat.exec = function() { SL.core.assoc.onAssocBattleLoss(); };
        }
        return;
      }
      SL.core.assoc.onAssocBattleLoss();
      return;
    }
    return origDef93.call(this, cause, repPenalty);
  };

  // 4. Подключаем reportCrime (10% / 50% / 100%) ко всем криминальным действиям игры!
  if (SL.core.gangs) {
    var origSmug93 = SL.core.gangs.buySmuggleItem;
    SL.core.gangs.buySmuggleItem = function(itemId, price) {
      var s = SL.core.state.run, wPre = s ? s.won : 0;
      var ret = origSmug93.call(this, itemId, price);
      if (s && s.won < wPre) SL.core.assoc.reportCrime("minor", "контрабанда на чёрном складе (10%)");
      return ret;
    };

    var origFrame93 = SL.core.gangs.frameRivalGang;
    SL.core.gangs.frameRivalGang = function() {
      var s = SL.core.state.run, dPre = (s && s.gangState) ? s.gangState.lastFrameDay : 0;
      var ret = origFrame93.call(this);
      if (s && s.gangState && s.gangState.lastFrameDay !== dPre) SL.core.assoc.reportCrime("minor", "подстава и уличный подлог (10%)");
      return ret;
    };

    var origOp93 = SL.core.gangs.doShadowOp;
    SL.core.gangs.doShadowOp = function(opId) {
      var s = SL.core.state.run, dPre = (s && s.gangState) ? s.gangState.lastOpDay : 0;
      var ret = origOp93.call(this, opId);
      if (s && s.gangState && s.gangState.lastOpDay !== dPre) SL.core.assoc.reportCrime("serious", "теневая операция банды (50%)");
      return ret;
    };

    var origStg1_93 = SL.core.gangs.doDistrictStage1;
    SL.core.gangs.doDistrictStage1 = function(distId) {
      var s = SL.core.state.run, wPre = s ? s.won : 0;
      var ret = origStg1_93.call(this, distId);
      if (s && s.won < wPre) SL.core.assoc.reportCrime("minor", "провокация и хулиганство на районе (10%)");
      return ret;
    };

    var origDistB93 = SL.core.gangs.startDistrictBattle;
    SL.core.gangs.startDistrictBattle = function(distId, stageNum) {
      var ret = origDistB93.call(this, distId, stageNum);
      if (SL.core.state.screen === "combat") SL.core.assoc.reportCrime("serious", "вооружённая битва за район (50%)");
      return ret;
    };

    var origFate93 = SL.core.gangs.decideBossFate;
    SL.core.gangs.decideBossFate = function(distId, choice) {
      var ret = origFate93.call(this, distId, choice);
      if (choice === "execute") SL.core.assoc.reportCrime("murder", "убийство охотника-главаря вне Врат (100%)");
      return ret;
    };
  }

  if (SL.core.guildWars && SL.core.guildWars.onGuildSiegeVictory) {
    var origGwVic93 = SL.core.guildWars.onGuildSiegeVictory;
    SL.core.guildWars.onGuildSiegeVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var mode = c ? c.gwMode : "";
      var ret = origGwVic93.call(this);
      SL.core.assoc.reportCrime("murder", (mode === "destroy" ? "массовое убийство членов гильдии" : "убийство руководства гильдии") + " вне Врат (100%)");
      return ret;
    };
  }

  // 5. Интеграция экрана Ассоциации в хаб «🌍 Мир» (tabWorld + openWorld)
  if (SL.core.uiHubs && SL.core.uiHubs.openWorld) {
    var origOpenW93 = SL.core.uiHubs.openWorld;
    SL.core.uiHubs.openWorld = function(id) {
      if (id === "association") {
        this.worldView = "association";
        SL.ui.render();
        window.scrollTo(0, 0);
        return;
      }
      return origOpenW93.call(this, id);
    };
  }

  var origTabWorld93 = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var s = SL.core.state.run;
    if (!s) return origTabWorld93.call(this);
    SL.core.assoc.ensureFields(s);
    var hubs = SL.core.uiHubs;

    if (hubs && hubs.worldView === "association") {
      return SL.core.assoc.renderAssociationScreen(s);
    }

    var html = origTabWorld93.call(this);
    if (hubs && !hubs.worldView) {
      var org = SL.core.assoc.getActiveOrg(s);
      var a = s.assocState;
      var alive = org ? SL.core.assoc.getAliveCount(s, org.roster) : 0;
      var row = hubs.renderHubRow({
        ico: org ? org.ico : "👑",
        title: org ? org.name : "Падение Ассоциаций",
        sub: org
          ? ("Штат " + alive + "/" + org.roster.length + " (" + (org.isWorld ? "B–SS" : "C–S+") + ") • Розыск Ур." + a.wantedLevel + "/3" + (a.activeEvent ? " • 🚨 ОБЛАВА!" : ""))
          : "Корейская и Мировая Ассоциации уничтожены • Розыск 0",
        badge: a.activeEvent ? "🚨 ОБЛАВА" : (a.wantedLevel > 0 ? ("🚨 УР." + a.wantedLevel) : (org ? (alive + " чел.") : "ПАЛА")),
        badgeCls: (a.activeEvent || a.wantedLevel >= 2) ? "pill-danger" : (a.wantedLevel === 1 ? "pill-gold" : ""),
        cls: (a.activeEvent || a.wantedLevel >= 2) ? "hub-danger" : (org && org.isWorld ? "hub-gold" : "hub-violet"),
        onclick: "SL.core.uiHubs.openWorld('association')"
      });

      var listPos = html.indexOf('<div class="hub-list">');
      if (listPos !== -1) {
        html = html.slice(0, listPos + 22) + row + html.slice(listPos + 22);
      }
    }
    return html;
  };

  // 6. Показываем кликабельную плашку Розыска (если Ур. 1–3) в Сеуле и во вкладке «⚖️ Путь»!
  var origTabCity93 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity93.call(this);
    var s = SL.core.state.run;
    if (s) {
      var strip = SL.core.assoc.renderWantedStrip(s);
      if (strip) html = strip + html;
    }
    return html;
  };

  if (SL.core.empire && SL.core.empire.renderEmpireTab) {
    var origEmp93 = SL.core.empire.renderEmpireTab;
    SL.core.empire.renderEmpireTab = function() {
      var html = origEmp93.call(this);
      var s = SL.core.state.run;
      if (s && this._view === "split") {
        var strip = SL.core.assoc.renderWantedStrip(s);
        if (strip) html = strip + html;
      }
      return html;
    };
  }

  // 7. Переход из Центра Уведомлений 🔔 по action === "association"
  if (SL.core.notify && SL.core.notify.triggerAction) {
    var origNotif93 = SL.core.notify.triggerAction;
    SL.core.notify.triggerAction = function(notifId, action) {
      if (action === "association") {
        var s = SL.core.state.run;
        if (s && Array.isArray(s.notifications)) {
          s.notifications.forEach(function(n) { if (n.id === notifId) n.read = true; });
          SL.core.state.saveRun();
        }
        SL.ui.closeModal();
        if (SL.core.state.screen !== "combat" && SL.core.state.screen !== "gate") {
          SL.core.state.screen = "main";
          SL.core.state.tab = "world";
          SL.core.uiHubs._skipReset = true;
          SL.core.uiHubs.openWorld("association");
        }
        return;
      }
      return origNotif93.call(this, notifId, action);
    };
  }

  // 8. Красная точка на вкладке «🌍 Мир» при активной Засаде / Облаве Ассоциации!
  if (SL.core.nav2 && SL.core.nav2.applyBottomNavBadges) {
    var origBadges93 = SL.core.nav2.applyBottomNavBadges;
    SL.core.nav2.applyBottomNavBadges = function(s) {
      origBadges93.call(this, s);
      if (!s || !s.assocState || !s.assocState.activeEvent) return;
      var nav = document.querySelector(".bottom-nav");
      if (!nav) return;
      var btns = nav.querySelectorAll(".nav-btn");
      for (var i = 0; i < btns.length; i++) {
        var oc = btns[i].getAttribute("onclick") || "";
        if (oc.indexOf("'world'") !== -1 && !btns[i].querySelector(".nav-dot")) {
          var d = document.createElement("span");
          d.className = "nav-dot dot-red";
          btns[i].appendChild(d);
          break;
        }
      }
    };
  }

  // 9. Версия v0.9.3 на Титульном экране
  var origViewTitle93 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle93.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.3 • Ассоциация Охотников (50) + Мировая (60) и Розыск 0–3 ур."
    );
  };
})();
