window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 2 (v0.8.5): ПРЕСТУПНЫЙ СИНДИКАТ, БАНДЫ И ВОЙНЫ ЗА 8 РАЙОНОВ (ТЁМНАЯ СТОРОНА)
// 1. Создание своей Банды (название, герб, ранги Шайка → Клан → Картель → Синдикат → Империя)
// 2. Найм Боевиков банды + Лейтенанты (Капо) на захваченные районы
// 3. Карта 8 Районов Сеула и 8 Банд-соперников (4 под «крышей» реальных Гильдий!)
// 4. 3-этапный захват каждого района:
//    1) Провокация и разведка  2) Уличная стычка с Ордой патрулей  3) Бой с Главарём (+ Офицер Гильдии-Крыши!)
// 5. Выбор судьбы Главаря: ☠️ Казнить (+Устрашение + 🎁 Лут-бокс) или 🤝 Сделать Вассалом-Капо!
// 6. 3 Режима правления районом (🔥 Террор / 🤫 Тихая крыша / 🧪 Чёрный трафик) + Перехват Крыши Гильдии!
// 7. Войны Банд (вторжения на твои районы — личный бой или отправка боевиков),
//    Шкала Жары Надзора (0–100%, облавы и Карательная группа Ассоциации), Теневые операции и Тайный склад!
// 8. Титул «👑 Король Ночного Сеула» за захват всех 8/8 районов!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.5";
}

// 1. Титул Короля Ночного Сеула
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_night_seoul_king = {
    id: "t_night_seoul_king",
    name: "Король Ночного Сеула",
    mods: { atkPct: 20, magicPct: 16, crit: 15, goldPct: 25 },
    desc: "Под контролем все 8 районов Ночного Сеула (+20% атак, +16% магии, +15% крита, +25% дани районов и бесплатный сброс Жары)!"
  };
})();

// 2. Подробные данные 8 районов Сеула (согласованы с SL.data.seoulGangs)
window.SL.data.gangDistricts = [
  {
    id: "dist_hongdae", gangId: "gang_hongdae", name: "Хондэ (Трущобы и Переулки)", rank: "D",
    baseWon: 58000, baseGold: 12, baseStones: 0, bonusItem: "g_flash",
    guildRoof: null, guildMatch: null,
    desc: "Дешёвые бары, чёрные лавки и уличные бойцы. Идеальный плацдарм для старта банды."
  },
  {
    id: "dist_itaewon", gangId: "gang_itaewon", name: "Итэвон (Ночные Клубы)", rank: "C",
    baseWon: 120000, baseGold: 22, baseStones: 1, bonusItem: null,
    guildRoof: null, guildMatch: null,
    desc: "Подпольные клубы и нелегальные тотализаторы для охотников и иностранцев."
  },
  {
    id: "dist_mapo", gangId: "gang_mapo", name: "Мапо (Теневые Склады)", rank: "B",
    baseWon: 230000, baseGold: 28, baseStones: 3, bonusItem: null,
    guildRoof: "Гильдия «Жнецы»", guildMatch: "Жнецы",
    desc: "Крупнейший перевалочный узел кристаллов маны. Тайно крышуется Гильдией «Жнецы»!"
  },
  {
    id: "dist_songpa", gangId: "gang_songpa", name: "Сонпа (Речной Порт и Рынок)", rank: "B",
    baseWon: 280000, baseGold: 32, baseStones: 2, bonusItem: "g_shred",
    guildRoof: null, guildMatch: null,
    desc: "Ночные баржи, нелегальная торговля оружием и свободная зона без надзора."
  },
  {
    id: "dist_yeouido", gangId: "gang_yeouido", name: "Ёыйдо (Финансовый Квартал)", rank: "A",
    baseWon: 480000, baseGold: 50, baseStones: 2, bonusItem: null,
    guildRoof: "Гильдия «Белый Тигр»", guildMatch: "Белый Тигр",
    desc: "Отмывание миллионов Вон и подкуп брокеров. Под защитой Гильдии «Белый Тигр»!"
  },
  {
    id: "dist_incheon", gangId: "gang_incheon", name: "Инчхон (Контрабандные Доки)", rank: "A",
    baseWon: 560000, baseGold: 55, baseStones: 5, bonusItem: "g_frag",
    guildRoof: "Гильдия «Охотники»", guildMatch: "Охотники",
    desc: "Зарубежная контрабанда рун и зелий. Крышуется людьми из Гильдии «Охотники»!"
  },
  {
    id: "dist_suwon", gangId: "gang_suwon", name: "Промзона Сувона (Заводы)", rank: "S",
    baseWon: 880000, baseGold: 85, baseStones: 4, bonusItem: null,
    guildRoof: null, guildMatch: null,
    desc: "Огромные подпольные кузницы и тренировочные базы отступников S-ранга."
  },
  {
    id: "dist_gangnam", gangId: "gang_gangnam", name: "Каннам (Элита Ночного Сеула)", rank: "S",
    baseWon: 1320000, baseGold: 130, baseStones: 6, bonusItem: "g_cleanse",
    guildRoof: "Гильдия «Рыцари»", guildMatch: "Рыцари",
    desc: "Золотая корона преступного мира Кореи. VIP-казино, пентхаусы и крыша «Рыцарей»!"
  }
];

SL.core.gangs = {
  EMBLEMS: ["☠️", "🐺", "🐍", "🩸", "👑", "🔥"],
  REGIMES: {
    terror:  { id: "terror",  ico: "🔥", name: "Жёсткий террор", wonMult: 1.40, goldAdd: 0,  heatPerDay: 6, desc: "+40% Вон, но +6 Жары/день" },
    quiet:   { id: "quiet",   ico: "🤫", name: "Тихая крыша",    wonMult: 1.00, goldAdd: 0,  heatPerDay: 1, desc: "Стабильный доход, минимум Жары (+1/д)" },
    traffic: { id: "traffic", ico: "🧪", name: "Чёрный трафик",  wonMult: 0.85, goldAdd: 35, heatPerDay: 3, desc: "-15% Вон, но +35 🪙/д и контрабанда" }
  },

  _pickEmblem: "☠️",
  _activeSubTab: "map", // "map" | "ops" | "smuggle"

  ensureFields: function(s) {
    if (!s) return;
    if (!s.gangState || typeof s.gangState !== "object") {
      s.gangState = {
        created: false,
        name: "",
        emblem: "☠️",
        fighters: 0,          // Нанятые боевики банды (0..40)
        fear: 0,              // Устрашение (0..100)
        heat: 0,              // Жара / Розыск Надзора (0..100)
        districts: {},        // { distId: { owned: bool, stage: 0..2, regime: "quiet", capo: null|{name,rank}, guildDeal: bool, totalEarned: 0 } }
        activeWar: null,      // { distId, distName, gangId, gangName, bossName, rank, issuedDay, dueDay }
        activeCrackdown: null,// { rank, issuedDay, dueDay, bribeCost }
        lastOpDay: 0,
        lastFrameDay: 0,
        lastSmuggleBoxDay: 0,
        lastWarRollDay: 0,
        warsWon: 0
      };
    }
    var g = s.gangState;
    if (!g.districts || typeof g.districts !== "object") g.districts = {};
    SL.data.gangDistricts.forEach(function(d) {
      if (!g.districts[d.id]) {
        g.districts[d.id] = { owned: false, stage: 0, regime: "quiet", capo: null, guildDeal: false, totalEarned: 0 };
      }
    });
  },

  getDistrictDef: function(distId) {
    return (SL.data.gangDistricts || []).find(function(d) { return d.id === distId; }) || null;
  },

  getGangDef: function(gangId) {
    return (SL.data.seoulGangs || []).find(function(x) { return x.id === gangId; }) || null;
  },

  findRoofGuildObj: function(distDef) {
    if (!distDef || !distDef.guildMatch || !Array.isArray(SL.data.koreanGuilds)) return null;
    return SL.data.koreanGuilds.find(function(g) { return g.name && g.name.indexOf(distDef.guildMatch) !== -1; }) || null;
  },

  getOwnedCount: function(s) {
    if (!s || !s.gangState || !s.gangState.districts) return 0;
    var cnt = 0;
    Object.keys(s.gangState.districts).forEach(function(k) {
      if (s.gangState.districts[k] && s.gangState.districts[k].owned) cnt += 1;
    });
    return cnt;
  },

  getGangTierLabel: function(ownedCnt) {
    if (ownedCnt >= 8) return "👑 Империя Ночного Сеула";
    if (ownedCnt >= 6) return "🌑 Теневой Синдикат";
    if (ownedCnt >= 4) return "☠️ Картель Сеула";
    if (ownedCnt >= 2) return "🐺 Боевой Клан";
    return "🗡 Уличная Шайка";
  },

  calcDistrictIncome: function(s, distId) {
    var def = this.getDistrictDef(distId);
    var st = (s && s.gangState && s.gangState.districts) ? s.gangState.districts[distId] : null;
    if (!def || !st || !st.owned) return { won: 0, gold: 0, stones: 0, heat: 0 };

    var reg = this.REGIMES[st.regime] || this.REGIMES.quiet;
    var capoMult = st.capo ? 1.22 : 1.0;
    var dealMult = st.guildDeal ? 0.85 : 1.0; // 15% доля крышующей гильдии!
    var kingMult = (s.unlockedTitles && s.unlockedTitles.indexOf("t_night_seoul_king") !== -1) ? 1.25 : 1.0;
    var fearMult = 1 + Math.min(0.20, (s.gangState.fear || 0) * 0.002);

    var won = Math.round((def.baseWon * reg.wonMult * capoMult * dealMult * kingMult * fearMult) / 1000) * 1000;
    var gold = Math.round((def.baseGold + reg.goldAdd) * (st.capo ? 1.15 : 1.0));
    var stones = def.baseStones || 0;
    var heat = Math.max(0, Math.round(reg.heatPerDay * (st.guildDeal ? 0.50 : 1.0)));
    return { won: won, gold: gold, stones: stones, heat: heat };
  },

  getTotalGangIncome: function(s) {
    if (!s || !s.gangState || !s.gangState.created) return { won: 0, gold: 0, stones: 0, heat: 0 };
    var w = 0, g = 0, st = 0, h = 0;
    var self = this;
    SL.data.gangDistricts.forEach(function(d) {
      var inc = self.calcDistrictIncome(s, d.id);
      w += inc.won; g += inc.gold; st += inc.stones; h += inc.heat;
    });
    return { won: w, gold: g, stones: st, heat: h };
  },

  // === СОЗДАНИЕ СВОЕЙ БАНДЫ ===
  selectEmblem: function(ico) {
    this._pickEmblem = ico;
    SL.ui.render();
  },

  createGang: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.gangState.created) return;

    var inp = document.getElementById("gang-name-input");
    var name = inp ? inp.value.trim() : "";
    if (!name || name.length < 2) name = "Тени Сеула";
    if (name.length > 22) name = name.slice(0, 22);

    var cost = 120000;
    if (s.won < cost) {
      SL.ui.toast("Для создания банды нужно 120 000 ₩!", "danger");
      return;
    }

    s.won -= cost;
    s.gangState.created = true;
    s.gangState.name = name;
    s.gangState.emblem = this._pickEmblem || "☠️";
    s.gangState.fighters = 4;
    s.gangState.fear = 10;

    // Сдвигаем Карму в Тень (если была светлой — скандальный уход в подполье!)
    if (s.karma > -15) {
      SL.core.state.addKarma(-15 - s.karma);
    } else {
      SL.core.state.addKarma(-8);
    }

    SL.core.state.addLog("sys", s.gangState.emblem + " СОЗДАНА БАНДА «" + name + "»! 4 боевика присягнули тебе — пора захватывать 8 районов Сеула!");
    s.news.unshift({ day: s.day, tag: "СИНДИКАТ", kind: "personal", headline: "КРИМИНАЛ: Охотник " + s.name + " основал подпольную банду «" + name + "»!" });
    SL.ui.toast(s.gangState.emblem + " Банда «" + name + "» основана!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  hireFighters: function(cnt) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    if (!g.created) return;
    if (g.fighters >= 40) { SL.ui.toast("Достигнут лимит боевиков (40/40)!", "warn"); return; }
    var add = Math.min(cnt, 40 - g.fighters);
    var cost = add * 45000;
    if (s.won < cost) { SL.ui.toast("Нужно " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }
    s.won -= cost;
    g.fighters += add;
    g.fear = Math.min(100, (g.fear || 0) + add);
    SL.ui.toast("🔫 Нанято +" + add + " боевиков (всего " + g.fighters + "/40)!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // ==========================================
  // 3-ЭТАПНЫЙ ЗАХВАТ РАЙОНА (ПРОВОКАЦИЯ → ПАТРУЛИ → ГЛАВАРЬ + ОФИЦЕР ГИЛЬДИИ!)
  // ==========================================
  doDistrictStage1: function(distId) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState, st = g.districts[distId], def = this.getDistrictDef(distId);
    if (!g.created || !st || !def || st.owned || st.stage >= 1) return;

    var cost = Math.max(35000, Math.round(def.baseWon * 0.40));
    if (s.won < cost) { SL.ui.toast("На провокацию нужно " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }

    s.won -= cost;
    st.stage = 1;
    g.heat = Math.min(100, (g.heat || 0) + 6);
    SL.core.state.addKarma(-3);
    SL.core.state.addLog("sys", "🕵️ [ЭТАП 1/3 • " + def.name + "] Провокация удалась: патрули выманены, оборона врага ослаблена (-10%)!");
    SL.ui.toast("🕵️ Этап 1/3 пройден! Теперь выбей патрули в бою!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  buildGangBattleSquad: function(s) {
    var mates = (SL.core.world.getPartyMembers() || []).filter(function(h) { return h && !h.isDead; }).map(function(h) {
      return {
        id: h.id, name: h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey,
        trait: h.trait, traitKey: h.traitKey, guild: h.guild, power: h.power,
        hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit || 14,
        lootShare: 0, isRandom: false, alive: true, fled: false, lastStandUsed: false
      };
    });
    // Боевики банды выходят как дополнительный штурмовой отряд!
    var fCnt = (s.gangState && s.gangState.fighters) ? s.gangState.fighters : 0;
    if (fCnt > 0 && mates.length < 5) {
      var myP = SL.core.state.getPowerRating();
      var gHp = Math.max(120, Math.round(s.maxHp * (0.35 + fCnt * 0.018)));
      var gAtk = Math.max(16, Math.round(Math.sqrt(myP) * (1.2 + fCnt * 0.08)));
      mates.push({
        id: "gang_enforcers_unit",
        name: s.gangState.emblem + " Боевики «" + s.gangState.name + "» (" + fCnt + ")",
        rank: s.rank || "D", role: "Боец", roleKey: "fighter",
        trait: "Уличные", traitKey: "brave", guild: s.gangState.name, power: gAtk * 12,
        hp: gHp, maxHp: gHp, atk: gAtk, def: Math.round(gAtk * 0.4), crit: 16,
        lootShare: 0, isRandom: true, alive: true, fled: false, lastStandUsed: false
      });
    }
    return mates;
  },

  startDistrictBattle: function(distId, stageNum) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }

    var g = s.gangState, st = g.districts[distId], def = this.getDistrictDef(distId);
    var gang = def ? this.getGangDef(def.gangId) : null;
    if (!g.created || !st || !def || !gang || st.owned) return;

    var raidSquad = this.buildGangBattleSquad(s);
    var isBossStage = (stageNum === 3);

    // Если район крышует реальная гильдия и мы идём на штурм Главаря — падают отношения с гильдией!
    var roofGuild = this.findRoofGuildObj(def);
    if (isBossStage && roofGuild && SL.core.guilds) {
      SL.core.guilds.changeRelation(roofGuild.id, -25);
      SL.core.state.addLog("bad", "🏛 КОНФЛИКТ С КРЫШЕЙ! " + def.guildRoof + " в ярости от твоего штурма «" + def.name + "» (-25 отн.) и прислала Офицера!");
    }

    var eHp = isBossStage
      ? Math.max(240, Math.round(gang.hp * 0.90 * (1 + raidSquad.length * 0.07)))
      : Math.max(160, Math.round(gang.hp * 0.65));
    var eAtk = isBossStage ? Math.round(gang.atk * 0.92) : Math.round(gang.atk * 0.72);
    var eDef = isBossStage ? Math.round(gang.def * 0.92) : Math.round(gang.def * 0.70);

    s.currentGate = {
      id: "gang_cap_" + distId + "_" + stageNum,
      isGangWar: true,
      isCrisis: true,
      rank: def.rank,
      district: (isBossStage ? "☠️ Штурм: " : "⚔️ Патрули: ") + def.name,
      room: 1, roomsTotal: 1, minibossRooms: [],
      isRed: false, raidSquad: raidSquad, lootGold: 0, lootStones: 0,
      roomText: def.name + " — «" + gang.name + "»"
    };

    s.combat = {
      mode: "gate",
      isBoss: isBossStage,
      isGangWar: true,
      gangWarKind: isBossStage ? "capture_boss" : "capture_patrol",
      gangDistId: distId,
      enemy: {
        id: (isBossStage ? "gboss_" : "gpat_") + gang.id,
        name: isBossStage
          ? ("☠️ " + gang.boss + " [Глава «" + gang.name + "»]")
          : ("🔫 Патруль «" + gang.name + "» (×6)"),
        baseName: isBossStage ? gang.boss : ("Патруль " + gang.name),
        rank: def.rank,
        hp: eHp, maxHp: eHp,
        atk: eAtk, baseAtk: eAtk, def: eDef, crit: isBossStage ? 20 : 12,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: !isBossStage,
        count: isBossStage ? 1 : 6,
        maxCount: isBossStage ? 1 : 6,
        poise: isBossStage ? 210 : 120, maxPoise: isBossStage ? 210 : 120, brokenTurns: 0,
        telegraph: isBossStage
          ? (gang.boss + " готовит смертельный удар криминального босса!")
          : ("Боевики «" + gang.name + "» идут в общую атаку!"),
        specialMult: isBossStage ? 2.05 : 1.75,
        injuryChance: 16, bleedChance: 22,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 15, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{
        type: "sys",
        text: isBossStage
          ? ("☠️ [ЭТАП 3/3 • ЗАХВАТ РАЙОНА] Битва против Главаря " + gang.boss + " за «" + def.name + "»!" + (def.guildRoof ? (" 🏛 В Свите вышел Офицер " + def.guildRoof + "!") : ""))
          : ("⚔️ [ЭТАП 2/3 • ЗАЧИСТКА ПАТРУЛЕЙ] Уличная стычка против боевиков «" + gang.name + "» в районе «" + def.name + "»!")
      }]
    };

    // Если район крышует реальная Гильдия — добавляем в Свиту Босса Офицера Крышующей Гильдии!
    if (isBossStage && SL.core.combatSquadBoss) {
      var sb = SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      sb.minions = [];
      if (def.guildRoof) {
        var oHp = Math.max(90, Math.round(eHp * 0.34));
        sb.minions.push({
          id: "min_guild_officer", ico: "🏛️",
          name: "Офицер " + def.guildRoof.replace("Гильдия ", ""),
          role: "tank", hp: oHp, maxHp: oHp, atk: Math.max(18, Math.round(eAtk * 0.58)), alive: true,
          desc: "Элитный боец гильдии-крыши (-25% урона по Главарям!)"
        });
      }
    }

    SL.ui.closeModal();
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ПОБЕДА В БОЮ ЗА РАЙОН / ВОЙНЕ БАНД / ОБЛАВЕ НАДЗОРА ===
  onGangCombatVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isGangWar) return;
    this.ensureFields(s);
    var g = s.gangState;
    var kind = c.gangWarKind;
    var distId = c.gangDistId;
    var def = distId ? this.getDistrictDef(distId) : null;
    var gang = def ? this.getGangDef(def.gangId) : null;
    var st = distId ? g.districts[distId] : null;

    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";

    if (kind === "capture_patrol" && st && def) {
      st.stage = 2;
      g.heat = Math.min(100, (g.heat || 0) + 10);
      g.fear = Math.min(100, (g.fear || 0) + 4);
      var lootP = Math.round(def.baseWon * 0.65);
      s.won += lootP;
      SL.core.state.addKarma(-4);
      SL.core.state.addLog("sys", "⚔️ [ЭТАП 2/3 ПРОЙДЕН] Патрули в «" + def.name + "» разбиты (+₩" + lootP.toLocaleString("ru-RU") + ")! Главарь загнан в угол — пора брать район!");
      SL.ui.toast("⚔️ Патрули разбиты! Открыт Этап 3/3 (Главарь)!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    if (kind === "capture_boss" && st && def && gang) {
      st.owned = true;
      st.stage = 3;
      g.heat = Math.min(100, (g.heat || 0) + 18);
      g.fear = Math.min(100, (g.fear || 0) + 10);
      var trophyW = Math.round(def.baseWon * 1.8);
      s.won += trophyW;
      s.gold += def.baseGold * 2;
      SL.core.state.addKarma(-8);
      SL.core.state.addLog("sys", "🏴 РАЙОН ЗАХВАЧЕН! «" + def.name + "» теперь под бандой " + g.emblem + " «" + g.name + "»! Трофей: +₩" + trophyW.toLocaleString("ru-RU") + ", +" + (def.baseGold * 2) + " 🪙!");
      s.news.unshift({ day: s.day, tag: "ВОЙНА БАНД", kind: "personal", headline: "НОЧНОЙ СЕУЛ: Банда «" + g.name + "» захватила район «" + def.name + "», свергнув " + gang.boss + "!" });

      if (this.getOwnedCount(s) >= 8 && SL.core.endgame) {
        SL.core.endgame.awardTitle("t_night_seoul_king");
      }

      SL.core.state.recalcDerived(false);
      SL.core.state.saveRun();
      SL.ui.render();

      // Модалка выбора судьбы поверженного Главаря: ☠️ Казнить или 🤝 Вассал-Капо!
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-danger">[ 🏴 РАЙОН «' + def.name.toUpperCase() + '» ЗАХВАЧЕН! ]</span></div>' +
          '<div class="card card-danger" style="text-align:center;"><b>' + gang.boss + '</b> [' + gang.rank + '] повержен у твоих ног!<br>Трофей: <b class="txt-success">+₩' + trophyW.toLocaleString("ru-RU") + '</b> • <b class="txt-gold">+' + (def.baseGold * 2) + ' 🪙</b></div>' +
          '<div class="txt-dim" style="font-size:12px;">Реши судьбу поверженного главаря «' + gang.name + '»:</div>' +
          '<button class="btn btn-danger" onclick="SL.core.gangs.decideBossFate(\'' + distId + '\',\'execute\')">☠️ КАЗНИТЬ ПРИ ВСЕХ (+15 Устрашения, -6 Кармы, +1 🎁 Лут-бокс!)</button>' +
          '<button class="btn btn-violet" onclick="SL.core.gangs.decideBossFate(\'' + distId + '\',\'vassal\')">🤝 ПОЩАДИТЬ И СДЕЛАТЬ ВАССАЛОМ-КАПО (+22% дохода района и -35% вторжений!)</button>' +
        '</div>'
      );
      return;
    }

    if (kind === "war_defense") {
      var war = g.activeWar;
      g.activeWar = null;
      g.warsWon = (g.warsWon || 0) + 1;
      g.fear = Math.min(100, (g.fear || 0) + 12);
      var wPrize = Math.max(90000, Math.round((def ? def.baseWon : 120000) * 1.4));
      s.won += wPrize;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      SL.core.state.addLog("sys", "🏴 ВОЙНА ЗА РАЙОН ВЫИГРАНА! Вторжение «" + (war ? war.gangName : "врагов") + "» в «" + (war ? war.distName : "район") + "» захлебнулось! +₩" + wPrize.toLocaleString("ru-RU") + " и +1 🎁 Лут-бокс!");
      SL.ui.toast("🏴 Район отстояли! +1 🎁 Лут-бокс!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
      return;
    }

    if (kind === "crackdown") {
      g.activeCrackdown = null;
      g.heat = 25;
      g.fear = Math.min(100, (g.fear || 0) + 18);
      s.gold += 140;
      SL.core.state.addKarma(-10);
      SL.core.state.addLog("sys", "🚨 КАРАТЕЛЬНАЯ ГРУППА НАДЗОРА РАЗГРОМЛЕНА! Жара упала до 25%, +18 Устрашения, +140 🪙!");
      SL.ui.toast("☠️ Отряд Надзора разбит! Жара → 25%!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
    }
  },

  onGangCombatLoss: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    var kind = c ? c.gangWarKind : "";
    s.hp = Math.max(1, Math.floor(s.maxHp * 0.25));
    s.combat = null;
    s.currentGate = null;
    SL.core.state.screen = "main";

    if (kind === "war_defense" && g.activeWar) {
      var stL = g.districts[g.activeWar.distId];
      if (stL) { stL.owned = false; stL.stage = 1; stL.capo = null; stL.guildDeal = false; }
      SL.core.state.addLog("bad", "☠️ РАЙОН ПОТЕРЯН! Банда «" + g.activeWar.gangName + "» отбила «" + g.activeWar.distName + "»!");
      g.activeWar = null;
    } else if (kind === "crackdown") {
      var fine = Math.min(s.won, Math.max(150000, Math.round(s.won * 0.18)));
      s.won -= fine;
      g.fighters = Math.max(0, g.fighters - 4);
      g.heat = 30;
      g.activeCrackdown = null;
      SL.core.state.addLog("bad", "🚨 Надзор провёл жёсткую облаву: конфисковано ₩" + fine.toLocaleString("ru-RU") + " и арестовано 4 боевика (Жара → 30%).");
    } else {
      g.fighters = Math.max(0, g.fighters - 2);
      SL.core.state.addLog("warn", "☠️ Штурм района отбит врагами (потеряно 2 боевика). Собери силы и ударь снова!");
    }

    SL.core.state.saveRun();
    SL.ui.render();
  },

  decideBossFate: function(distId, choice) {
    var s = SL.core.state.run;
    if (!s || !s.gangState) return;
    var g = s.gangState, st = g.districts[distId], def = this.getDistrictDef(distId);
    var gang = def ? this.getGangDef(def.gangId) : null;
    if (!st || !def || !gang) { SL.ui.closeModal(); return; }

    if (choice === "execute") {
      g.fear = Math.min(100, (g.fear || 0) + 15);
      SL.core.state.addKarma(-6);
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      SL.core.state.addLog("sys", "☠️ КАЗНЬ ГЛАВАРЯ: " + gang.boss + " показательно казнён (+15 Устрашения, -6 Кармы, +1 🎁 Лут-бокс)!");
      SL.ui.toast("☠️ +15 Устрашения • +1 🎁 Лут-бокс!", "gold");
    } else {
      st.capo = { name: gang.boss + " [Вассал]", rank: gang.rank };
      SL.core.state.addLog("sys", "🤝 ВАССАЛ-КАПО: " + gang.boss + " присягнул тебе и стал Смотрящим на «" + def.name + "» (+22% дохода, -35% вторжений)!");
      SL.ui.toast("🤝 " + gang.boss + " стал Капо района!", "gold");
    }
    SL.ui.closeModal();
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === УПРАВЛЕНИЕ ЗАХВАЧЕННЫМ РАЙОНОМ (РЕЖИМ ПРАВЛЕНИЯ, КАПО, ПЕРЕХВАТ КРЫШИ ГИЛЬДИИ!) ===
  openDistrictManageModal: function(distId) {
    var s = SL.core.state.run;
    if (!s || !s.gangState) return;
    var g = s.gangState, st = g.districts[distId], def = this.getDistrictDef(distId);
    if (!st || !st.owned || !def) return;
    var inc = this.calcDistrictIncome(s, distId);

    var regBtns = Object.keys(this.REGIMES).map(function(rk) {
      var r = SL.core.gangs.REGIMES[rk];
      var act = (st.regime === rk);
      return '<button class="biz-vector-btn ' + (act ? "bv-risk" : "") + '" onclick="SL.core.gangs.setDistrictRegime(\'' + distId + '\',\'' + rk + '\')">' +
        '<div style="font-size:13.5px;font-weight:900;">' + r.ico + ' ' + r.name + (act ? ' <span class="pill pill-gold">АКТИВЕН</span>' : '') + '</div>' +
        '<div style="font-size:11.5px;color:#cbd5e1;">' + r.desc + '</div>' +
      '</button>';
    }).join("");

    var capoHtml = st.capo
      ? '<div class="card row-between" style="border-color:var(--violet);"><span>🕶 Смотрящий (Капо): <b>' + st.capo.name + '</b></span><span class="pill pill-gold">+22% / -35% атак</span></div>'
      : '<button class="btn btn-violet" ' + (g.fighters < 2 || s.won < 90000 ? "disabled" : "") + ' onclick="SL.core.gangs.assignCapo(\'' + distId + '\')">🕶 Назначить Капо из боевиков (-90к ₩, нужно ≥2 боевиков → +22% дохода)</button>';

    var roofDealHtml = "";
    if (def.guildRoof) {
      roofDealHtml = st.guildDeal
        ? '<div class="card row-between" style="border-color:var(--gold);"><span>🏛 Сделка с ' + def.guildRoof + ': <b>15% доли → -50% Жары!</b></span><button class="btn btn-ghost" style="width:auto;min-height:34px;padding:4px 8px;font-size:11px;" onclick="SL.core.gangs.toggleGuildRoofDeal(\'' + distId + '\')">Разорвать</button></div>'
        : '<button class="btn btn-gold" onclick="SL.core.gangs.toggleGuildRoofDeal(\'' + distId + '\')">🏛 Перехватить «Крышу» у ' + def.guildRoof + ' (15% доли → -50% Жары + 15 отн.!)</button>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 🏴 УПРАВЛЕНИЕ: ' + def.name.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:12.5px;"><span>Текущая дань:</span><b class="txt-success">+₩' + inc.won.toLocaleString("ru-RU") + '/д • +' + inc.gold + ' 🪙' + (inc.stones ? (' • +' + inc.stones + ' 💎') : '') + '</b></div>' +
        capoHtml +
        roofDealHtml +
        '<div class="sys-title"><span>Режим правления районом</span></div>' +
        '<div class="stack" style="gap:6px;">' + regBtns + '</div>' +
      '</div>'
    );
  },

  setDistrictRegime: function(distId, regId) {
    var s = SL.core.state.run, st = s && s.gangState ? s.gangState.districts[distId] : null;
    if (!st || !this.REGIMES[regId]) return;
    st.regime = regId;
    SL.ui.toast("Режим района: " + this.REGIMES[regId].name, "gold");
    SL.core.state.saveRun();
    this.openDistrictManageModal(distId);
    SL.ui.render();
  },

  assignCapo: function(distId) {
    var s = SL.core.state.run, g = s ? s.gangState : null, st = g ? g.districts[distId] : null;
    if (!g || !st || st.capo || g.fighters < 2 || s.won < 90000) return;
    s.won -= 90000;
    st.capo = { name: "Капо «" + g.name + "»", rank: s.rank || "C" };
    SL.ui.toast("🕶 Назначен Капо района (+22% дохода, -35% атак)!", "gold");
    SL.core.state.saveRun();
    this.openDistrictManageModal(distId);
    SL.ui.render();
  },

  toggleGuildRoofDeal: function(distId) {
    var s = SL.core.state.run, st = s && s.gangState ? s.gangState.districts[distId] : null;
    var def = this.getDistrictDef(distId);
    if (!st || !def || !def.guildRoof) return;
    st.guildDeal = !st.guildDeal;
    var rg = this.findRoofGuildObj(def);
    if (st.guildDeal && rg && SL.core.guilds) SL.core.guilds.changeRelation(rg.id, 15);
    SL.ui.toast(st.guildDeal ? ("🏛 Сделка с " + def.guildRoof + " заключена (-50% Жары)!") : "Сделка с гильдией разорвана.", "gold");
    SL.core.state.saveRun();
    this.openDistrictManageModal(distId);
    SL.ui.render();
  },

  // === ВОЙНЫ БАНД (ВТОРЖЕНИЕ СОПЕРНИКОВ) И ОБЛАВЫ НАДЗОРА ===
  startWarDefenseBattle: function() {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || !g.activeWar) return;
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }

    var war = g.activeWar;
    var gang = this.getGangDef(war.gangId) || SL.data.seoulGangs[0];
    var raidSquad = this.buildGangBattleSquad(s);
    var eHp = Math.max(220, Math.round(gang.hp * 0.85 * (1 + raidSquad.length * 0.06)));

    s.currentGate = {
      id: "gang_wardef_" + Date.now(), isGangWar: true, isCrisis: true,
      rank: gang.rank, district: "⚔️ Оборона: " + war.distName,
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: false, raidSquad: raidSquad,
      lootGold: 0, lootStones: 0, roomText: "Война за район «" + war.distName + "»"
    };
    s.combat = {
      mode: "gate", isBoss: true, isGangWar: true, gangWarKind: "war_defense", gangDistId: war.distId,
      enemy: {
        id: "war_" + gang.id, name: "⚔️ " + gang.boss + " [Вторжение «" + gang.name + "»]",
        baseName: gang.boss, rank: gang.rank,
        hp: eHp, maxHp: eHp, atk: Math.round(gang.atk * 0.90), baseAtk: Math.round(gang.atk * 0.90),
        def: gang.def, crit: 18, gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: false, count: 1, maxCount: 1, poise: 190, maxPoise: 190, brokenTurns: 0,
        telegraph: gang.boss + " ведёт головорезов на прорыв!", specialMult: 2.0,
        injuryChance: 15, bleedChance: 22, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0.20,
      momentum: 20, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "⚔️ [ВОЙНА БАНД!] Защита района «" + war.distName + "» от «" + gang.name + "»!" }]
    };

    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  sendFightersToWar: function() {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || !g.activeWar) return;
    if (g.fighters < 4) { SL.ui.toast("Нужно минимум 4 боевика для отправки на оборону!", "danger"); return; }

    var war = g.activeWar;
    var st = g.districts[war.distId];
    var rIdx = SL.core.state.getRankIndex(war.rank || "D");
    var winChance = Math.min(92, 42 + g.fighters * 2.2 + (st && st.capo ? 18 : 0) - rIdx * 9);

    if (Math.random() * 100 < winChance) {
      var loss = Math.min(g.fighters - 1, 1 + Math.floor(Math.random() * 2));
      g.fighters = Math.max(1, g.fighters - loss);
      g.warsWon = (g.warsWon || 0) + 1;
      g.activeWar = null;
      SL.core.state.addLog("good", "🔫 Боевики отбили вторжение на «" + war.distName + "» (потери: -" + loss + " боевиков)!");
      SL.ui.toast("✔ Боевики удержали район (-" + loss + " бойц.)!", "gold");
    } else {
      g.fighters = Math.max(0, g.fighters - 3);
      if (st) { st.owned = false; st.stage = 1; st.capo = null; }
      SL.core.state.addLog("bad", "☠️ Боевики не удержали «" + war.distName + "» — район потерян (-3 боевика)!");
      SL.ui.toast("☠️ Район потерян в перестрелке!", "danger");
      g.activeWar = null;
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === СБРОС ЖАРЫ И БОЙ С КАРАТЕЛЬНОЙ ГРУППОЙ НАДЗОРА ===
  reduceHeatBribe: function() {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || g.heat <= 0) return;
    var isKing = s.unlockedTitles && s.unlockedTitles.indexOf("t_night_seoul_king") !== -1;
    var cost = isKing ? 0 : Math.max(80000, Math.round(g.heat * 3500));
    if (s.won < cost) { SL.ui.toast("На взятку нужно " + cost.toLocaleString("ru-RU") + " ₩!", "danger"); return; }
    s.won -= cost;
    g.heat = Math.max(0, g.heat - 35);
    if (g.activeCrackdown && g.heat < 70) g.activeCrackdown = null;
    SL.ui.toast(isKing ? "👑 Король Ночного Сеула замял дело бесплатно (-35% Жары)!" : ("💸 Взятка принята: Жара -35% (сейчас " + g.heat + "%)!"), "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  frameRivalGang: function() {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || (s.day - (g.lastFrameDay || 0)) < 3) return;
    g.lastFrameDay = s.day;
    g.heat = Math.max(0, g.heat - 25);
    SL.core.state.addKarma(-4);
    SL.ui.toast("🎭 Подставили конкурентов: Жара -25% (-4 Кармы)!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  startCrackdownBattle: function() {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || !g.activeCrackdown) return;
    if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }
    var cr = g.activeCrackdown;
    var myP = SL.core.state.getPowerRating();
    var raidSquad = this.buildGangBattleSquad(s);
    var eHp = Math.max(550, Math.round(s.maxHp * 2.4));
    var eAtk = Math.max(45, Math.round(Math.sqrt(myP) * 2.8));

    s.currentGate = {
      id: "gang_crack_" + Date.now(), isGangWar: true, isCrisis: true,
      rank: cr.rank, district: "🚨 Облава Надзора Ассоциации",
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: false, raidSquad: raidSquad,
      lootGold: 0, lootStones: 0, roomText: "Карательная группа Надзора"
    };
    s.combat = {
      mode: "gate", isBoss: true, isGangWar: true, gangWarKind: "crackdown", gangDistId: null,
      enemy: {
        id: "assoc_squad", name: "🚨 Командир Надзора Ассоциации [" + cr.rank + "]",
        baseName: "Командир Надзора", rank: cr.rank,
        hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: Math.round(eAtk * 0.45), crit: 22,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: false, count: 1, maxCount: 1, poise: 220, maxPoise: 220, brokenTurns: 0,
        telegraph: "Отряд Надзора берёт тебя в стальной замок!", specialMult: 2.1,
        injuryChance: 16, bleedChance: 15, charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 15, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🚨 [ОБЛАВА НАДЗОРА!] Карательная группа Ассоциации штурмует твою базу!" }]
    };

    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ТЕНЕВЫЕ ОПЕРАЦИИ (1/2 ДНЯ) И ТАЙНЫЙ СКЛАД КОНТРАБАНДЫ ===
  doShadowOp: function(opId) {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || !g.created) return;
    var owned = this.getOwnedCount(s);
    if (owned <= 0) { SL.ui.toast("Захвати хотя бы 1 район для теневых операций!", "warn"); return; }
    if ((s.day - (g.lastOpDay || 0)) < 2) { SL.ui.toast("Операции доступны раз в 2 дня!", "warn"); return; }

    g.lastOpDay = s.day;
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    if (opId === "tribute") {
      var wG = Math.round(((90000 + owned * 75000 + rIdx * 60000)) / 1000) * 1000;
      s.won += wG;
      g.heat = Math.min(100, g.heat + 10);
      SL.core.state.addKarma(-4);
      SL.core.state.addLog("good", "💸 Теневая операция «Дань с купцов»: +₩" + wG.toLocaleString("ru-RU") + " (+10 Жары).");
      SL.ui.toast("💸 +₩" + wG.toLocaleString("ru-RU") + " (+10 Жары)!", "gold");
    } else if (opId === "convoy") {
      var stG = 4 + owned * 2;
      var goG = 35 + owned * 15;
      s.stones += stG; s.gold += goG;
      g.heat = Math.min(100, g.heat + 14);
      SL.core.state.addKarma(-6);
      SL.core.state.addLog("good", "💎 Ограбление конвоя: +" + stG + " маг. камн., +" + goG + " 🪙 (+14 Жары)!");
      SL.ui.toast("💎 +" + stG + " камн. • +" + goG + " 🪙!", "gold");
    } else if (opId === "ring") {
      var wR = Math.round(((65000 + owned * 55000)) / 1000) * 1000;
      s.won += wR;
      g.heat = Math.min(100, g.heat + 8);
      var gotBox = Math.random() < 0.25;
      if (gotBox) {
        if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
        s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      }
      SL.core.state.addLog("good", "🥊 Подпольный тотализатор: +₩" + wR.toLocaleString("ru-RU") + (gotBox ? " + 🎁 Лут-бокс!" : "!"));
      SL.ui.toast("🥊 +₩" + wR.toLocaleString("ru-RU") + (gotBox ? " + 🎁 ЛУТ-БОКС!" : "!"), "gold");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  buySmuggleItem: function(itemId, price) {
    var s = SL.core.state.run, g = s ? s.gangState : null;
    if (!s || !g || this.getOwnedCount(s) < 2) { SL.ui.toast("Нужно ≥ 2 захваченных района!", "warn"); return; }
    if (s.won < price) { SL.ui.toast("Не хватает Вон!", "danger"); return; }

    if (itemId === "__box__") {
      if ((s.day - (g.lastSmuggleBoxDay || 0)) < 4) { SL.ui.toast("Контрабандный Лут-бокс раз в 4 дня!", "warn"); return; }
      s.won -= price;
      g.lastSmuggleBoxDay = s.day;
      g.heat = Math.min(100, g.heat + 8);
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      SL.ui.toast("🎁 Куплен контрабандный Лут-бокс Системы!", "gold");
    } else {
      s.won -= price;
      s.inventory[itemId] = (s.inventory[itemId] || 0) + 1;
      g.heat = Math.min(100, g.heat + 3);
      SL.ui.toast("📦 Контрабанда доставлена в сумку!", "gold");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЕЖЕДНЕВНЫЙ ТИК БАНДЫ (ДАНЬ РАЙОНОВ, ЖАРА, ВТОРЖЕНИЯ И ОБЛАВЫ!) ===
  tickDailyGangs: function(s) {
    if (!s) return;
    this.ensureFields(s);
    var g = s.gangState;
    if (!g.created) return;

    // 1. Проверка просроченной войны за район
    if (g.activeWar && s.day > g.activeWar.dueDay) {
      var stL = g.districts[g.activeWar.distId];
      if (stL) { stL.owned = false; stL.stage = 1; stL.capo = null; stL.guildDeal = false; }
      SL.core.state.addLog("bad", "☠️ РАЙОН СДАН БЕЗ БОЯ: «" + g.activeWar.distName + "» перешёл к «" + g.activeWar.gangName + "»!");
      g.activeWar = null;
    }

    // 2. Проверка просроченной облавы Надзора
    if (g.activeCrackdown && s.day > g.activeCrackdown.dueDay) {
      var fine = Math.min(s.won, Math.max(150000, Math.round(s.won * 0.16)));
      s.won -= fine;
      g.fighters = Math.max(0, g.fighters - 3);
      g.heat = 30;
      g.activeCrackdown = null;
      SL.core.state.addLog("bad", "🚨 ОБЛАВА НАДЗОРА: изъято ₩" + fine.toLocaleString("ru-RU") + " и арестовано 3 боевика.");
    }

    var ownedList = SL.data.gangDistricts.filter(function(d) { return g.districts[d.id] && g.districts[d.id].owned; });
    if (!ownedList.length) return;

    // 3. Выплата дани с захваченных районов + рост Жары
    var inc = this.getTotalGangIncome(s);
    s.won += inc.won;
    if (inc.gold > 0) s.gold += inc.gold;
    if (inc.stones > 0) s.stones += inc.stones;
    g.heat = Math.min(100, (g.heat || 0) + inc.heat);

    // Контрабандные гранаты при режиме «Чёрный трафик»
    ownedList.forEach(function(d) {
      var st = g.districts[d.id];
      st.totalEarned = (st.totalEarned || 0) + SL.core.gangs.calcDistrictIncome(s, d.id).won;
      if (st.regime === "traffic" && Math.random() < 0.35) {
        var gr = d.bonusItem || "g_flash";
        s.inventory[gr] = (s.inventory[gr] || 0) + 1;
      }
    });

    SL.core.state.addLog("good", g.emblem + " ДАНЬ СИНДИКАТА («" + g.name + "», " + ownedList.length + "/8 р-нов): +₩" + inc.won.toLocaleString("ru-RU") + " • +" + inc.gold + " 🪙" + (inc.stones ? (" • +" + inc.stones + " 💎") : "") + " (Жара " + g.heat + "%).");

    // 4. Ролл Карательной группы Надзора при Жаре >= 70%
    if (!g.activeCrackdown && (g.heat >= 100 || (g.heat >= 70 && Math.random() < 0.35))) {
      g.activeCrackdown = { rank: s.rank || "B", issuedDay: s.day, dueDay: s.day + 1 };
      SL.core.state.addLog("bad", "🚨 КАРАТЕЛЬНАЯ ОБЛАВА НАДЗОРА! Жара достигла " + g.heat + "% — отбейся или дай взятку до завтра!");
      if (SL.core.notify) {
        SL.core.notify.push({
          tag: "ОБЛАВА НАДЗОРА!", ico: "🚨", tone: "danger",
          title: "Ассоциация выслала карательный отряд!",
          text: "Жара " + g.heat + "% — отбей облаву или сбрось Жару взяткой во вкладке «⚖️ Путь»!",
          action: "empire"
        });
      }
    }

    // 5. Ролл Войны Банд (вторжение врагов на 1 из твоих районов!)
    if (!g.activeWar && ownedList.length > 0 && (s.day - (g.lastWarRollDay || 0)) >= 4) {
      var tgtD = ownedList[Math.floor(Math.random() * ownedList.length)];
      var tgtSt = g.districts[tgtD.id];
      var warCh = Math.max(6, 20 - Math.floor((g.fear || 0) * 0.12) - (tgtSt.capo ? 8 : 0));
      if (Math.random() * 100 < warCh) {
        g.lastWarRollDay = s.day;
        var rival = this.getGangDef(tgtD.gangId) || SL.data.seoulGangs[0];
        g.activeWar = {
          distId: tgtD.id, distName: tgtD.name,
          gangId: rival.id, gangName: rival.name, bossName: rival.boss, rank: tgtD.rank,
          issuedDay: s.day, dueDay: s.day + 1
        };
        SL.core.state.addLog("bad", "⚔️ ВОЙНА БАНД! Остатки «" + rival.name + "» пытаются отбить район «" + tgtD.name + "»! Срок защиты: 1 день!");
        if (SL.core.notify) {
          SL.core.notify.push({
            tag: "ВОЙНА ЗА РАЙОН!", ico: "⚔️", tone: "danger",
            title: "Нападение на район «" + tgtD.name + "»!",
            text: "Отбей вторжение лично или отправь боевиков банды (срок 1 день)!",
            action: "empire"
          });
        }
      }
    }
  },

  // ==========================================
  // РЕНДЕР ПОЛНОГО ЭКРАНА «☠️ ПРЕСТУПНЫЙ СИНДИКАТ»
  // ==========================================
  setSubTab: function(t) {
    this._activeSubTab = t;
    SL.ui.render();
  },

  renderDarkSideScreen: function() {
    var s = SL.core.state.run;
    if (!s) return "";
    this.ensureFields(s);
    var g = s.gangState;
    var backBar = SL.core.uiHubs.renderBackBar("☠️ Преступный Синдикат (8 Районов)", "SL.core.empire.setView('split')");

    // Экран создания своей банды
    if (!g.created) {
      var embRow = '<div class="gang-emblem-row">' + this.EMBLEMS.map(function(ico) {
        return '<button class="gang-emblem-btn ' + (SL.core.gangs._pickEmblem === ico ? "active" : "") + '" onclick="SL.core.gangs.selectEmblem(\'' + ico + '\')">' + ico + '</button>';
      }).join("") + '</div>';

      return backBar +
        '<div class="gang-hq-card">' +
          '<div class="sys-title"><span class="txt-danger">[ ☠️ ОСНОВАТЬ ПРЕСТУПНУЮ БАНДУ ]</span><span class="pill pill-danger">Тёмный Путь</span></div>' +
          '<div class="txt-dim" style="font-size:12px;">Собери свою группировку, чтобы захватить все <b>8 районов Сеула</b>, выбить вражеских главарей и бросить вызов <b>Гильдиям-«крышам»</b>!</div>' +
          (s.karma > 0 ? '<div class="card card-danger" style="font-size:11.5px;padding:7px 9px;">⚠ Твоя Карма сейчас +' + s.karma + '. Основание банды опустит её до <b>-15</b>!</div>' : '') +
          '<input id="gang-name-input" class="sys-input" maxlength="22" placeholder="Название банды (напр. Тени Сеула)" value="Тени Сеула" />' +
          '<div style="font-size:11.5px;font-weight:800;color:#fecdd3;">Выбери герб банды:</div>' +
          embRow +
          '<button class="btn btn-danger" ' + (s.won < 120000 ? "disabled" : "") + ' onclick="SL.core.gangs.createGang()">☠️ Основать банду (-120 000 ₩ • Старт: 4 боевика)</button>' +
        '</div>';
    }

    var ownedCnt = this.getOwnedCount(s);
    var inc = this.getTotalGangIncome(s);
    var tier = this.getGangTierLabel(ownedCnt);
    var isKing = s.unlockedTitles && s.unlockedTitles.indexOf("t_night_seoul_king") !== -1;
    var bribeCost = isKing ? 0 : Math.max(80000, Math.round((g.heat || 0) * 3500));
    var frameReady = (s.day - (g.lastFrameDay || 0)) >= 3;

    // Срочные баннеры (Война за район / Облава Надзора)
    var alertsHtml = "";
    if (g.activeWar) {
      var w = g.activeWar;
      alertsHtml += '<div class="sys-panel pad stack guild-duty-urgent">' +
        '<div class="sys-title"><span class="txt-danger">[ ⚔️ ВОЙНА ЗА РАЙОН «' + w.distName.toUpperCase() + '»! ]</span><span class="pill pill-danger pulse-alert">Срок: 1 дн.</span></div>' +
        '<div>Банда <b>«' + w.gangName + '» [' + w.rank + ']</b> пытается отбить твою территорию!</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-danger pulse-alert" onclick="SL.core.gangs.startWarDefenseBattle()">⚔️ Отбить лично (Бой)</button>' +
          '<button class="btn btn-gold" ' + (g.fighters < 4 ? "disabled" : "") + ' onclick="SL.core.gangs.sendFightersToWar()">🔫 Отправить боевиков (' + g.fighters + ')</button>' +
        '</div>' +
      '</div>';
    }
    if (g.activeCrackdown) {
      alertsHtml += '<div class="sys-panel pad stack guild-duty-urgent">' +
        '<div class="sys-title"><span class="txt-danger">[ 🚨 ОБЛАВА НАДЗОРА АССОЦИАЦИИ! ]</span><span class="pill pill-danger pulse-alert">Жара ' + g.heat + '%</span></div>' +
        '<div>Карательный отряд Ассоциации вышел на след твоей базы! Отбей штурм или срочно сбрось Жару взяткой!</div>' +
        '<button class="btn btn-danger pulse-alert" onclick="SL.core.gangs.startCrackdownBattle()">⚔️ Дать бой Карательной Группе</button>' +
      '</div>';
    }

    // Штаб Банды + Шкала Жары
    var hqCard =
      '<div class="gang-hq-card">' +
        '<div class="row-between"><b style="font-size:15.5px;">' + g.emblem + ' «' + g.name + '»</b><span class="pill pill-gold">' + tier + '</span></div>' +
        '<div class="row-between" style="font-size:12px;">' +
          '<span>🏴 Районов: <b class="txt-gold">' + ownedCnt + '/8</b> • 🔫 Боевиков: <b>' + g.fighters + '/40</b></span>' +
          '<span>☠️ Страх: <b class="txt-danger">' + (g.fear || 0) + '%</b></span>' +
        '</div>' +
        '<div style="font-size:12px;color:#6ee7b7;font-weight:800;">💰 Дань районов: +₩' + inc.won.toLocaleString("ru-RU") + '/д • +' + inc.gold + ' 🪙' + (inc.stones ? (' • +' + inc.stones + ' 💎') : '') + '</div>' +
        '<div class="gang-heat-box ' + (g.heat >= 70 ? "heat-critical" : "") + '">' +
          '<div class="row-between" style="font-size:11.5px;font-weight:800;"><span>🚨 ЖАРА / РОЗЫСК НАДЗОРА</span><span class="txt-danger">' + g.heat + '% ' + (g.heat >= 70 ? "(РИСК ОБЛАВЫ!)" : "") + '</span></div>' +
          '<div class="bar-wrap" style="height:7px;"><div class="bar-fill bar-heat" style="width:' + g.heat + '%"></div></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-danger" style="min-height:42px;padding:7px;font-size:12px;" ' + (g.fighters >= 40 || s.won < 90000 ? "disabled" : "") + ' onclick="SL.core.gangs.hireFighters(2)">🔫 +2 боевика (-90к)</button>' +
          '<button class="btn btn-gold" style="min-height:42px;padding:7px;font-size:12px;" ' + (g.heat <= 0 || s.won < bribeCost ? "disabled" : "") + ' onclick="SL.core.gangs.reduceHeatBribe()">' + (isKing ? "👑 Сброс Жары (0 ₩)" : ("💸 Взятка -35% (-" + Math.round(bribeCost / 1000) + "к)")) + '</button>' +
        '</div>' +
        '<button class="btn btn-ghost" style="min-height:38px;padding:6px;font-size:11.5px;" ' + (!frameReady || g.heat <= 0 ? "disabled" : "") + ' onclick="SL.core.gangs.frameRivalGang()">' + (frameReady ? "🎭 Подставить чужую банду (-25% Жары, -4 Кармы, раз в 3 дн.)" : "✔ Подстава на перезарядке (раз в 3 дня)") + '</button>' +
      '</div>';

    var subTabs = '<div class="font-switch-row">' +
      '<button class="chip ' + (this._activeSubTab === "map" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangs.setSubTab(\'map\')">🗺 8 Районов</button>' +
      '<button class="chip ' + (this._activeSubTab === "ops" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangs.setSubTab(\'ops\')">☠️ Операции</button>' +
      '<button class="chip ' + (this._activeSubTab === "smuggle" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.gangs.setSubTab(\'smuggle\')">📦 Контрабанда</button>' +
    '</div>';

    var bodyHtml = "";
    var self = this;

    if (this._activeSubTab === "map") {
      bodyHtml = '<div class="stack">' + SL.data.gangDistricts.map(function(d) {
        var st = g.districts[d.id];
        var enemyGang = self.getGangDef(d.gangId);
        var isWarHere = !!(g.activeWar && g.activeWar.distId === d.id);
        var incD = self.calcDistrictIncome(s, d.id);
        var stg1Cost = Math.max(35000, Math.round(d.baseWon * 0.40));

        var actionHtml = "";
        if (st.owned) {
          var regObj = self.REGIMES[st.regime] || self.REGIMES.quiet;
          actionHtml =
            '<div class="row-between" style="font-size:12px;"><b class="txt-success">+₩' + incD.won.toLocaleString("ru-RU") + '/д • +' + incD.gold + ' 🪙' + (incD.stones ? (' • +' + incD.stones + ' 💎') : '') + '</b><span class="pill">' + regObj.ico + ' ' + regObj.name + '</span></div>' +
            '<div class="txt-dim" style="font-size:11px;">' + (st.capo ? ('🕶 Капо: ' + st.capo.name) : 'Без Капо') + (st.guildDeal ? (' • 🏛 Сделка с ' + d.guildRoof) : '') + '</div>' +
            '<button class="btn btn-violet" style="min-height:42px;padding:8px;" onclick="SL.core.gangs.openDistrictManageModal(\'' + d.id + '\')">⚙️ Режим правления / Капо / Крыша</button>';
        } else {
          var steps = '<div class="dist-stage-bar">' +
            '<div class="dist-stage-step ' + (st.stage >= 1 ? "ds-done" : "ds-cur") + '">1. Провокация</div>' +
            '<div class="dist-stage-step ' + (st.stage >= 2 ? "ds-done" : (st.stage === 1 ? "ds-cur" : "")) + '">2. Патрули</div>' +
            '<div class="dist-stage-step ' + (st.stage >= 2 ? "ds-cur" : "") + '">3. Главарь</div>' +
          '</div>';
          var nextBtn = st.stage === 0
            ? '<button class="btn btn-gold" style="min-height:42px;padding:8px;" ' + (s.won < stg1Cost ? "disabled" : "") + ' onclick="SL.core.gangs.doDistrictStage1(\'' + d.id + '\')">🕵️ Этап 1/3: Провокация (-' + Math.round(stg1Cost / 1000) + 'к ₩)</button>'
            : (st.stage === 1
              ? '<button class="btn btn-danger" style="min-height:42px;padding:8px;" onclick="SL.core.gangs.startDistrictBattle(\'' + d.id + '\',2)">⚔️ Этап 2/3: Выбить патрули (Бой с Ордой)</button>'
              : '<button class="btn btn-danger pulse-alert" style="min-height:44px;padding:8px;" onclick="SL.core.gangs.startDistrictBattle(\'' + d.id + '\',3)">☠️ Этап 3/3: Свергнуть ' + enemyGang.boss + (d.guildRoof ? ' (+Офицер!)' : '') + '</button>');
          actionHtml =
            '<div class="txt-dim" style="font-size:11.5px;">Хозяин: <b class="txt-danger">«' + enemyGang.name + '»</b> (' + enemyGang.boss + ') • Потенциал: <b>+' + Math.round(d.baseWon / 1000) + 'к ₩/д, +' + d.baseGold + ' 🪙</b></div>' +
            steps + nextBtn;
        }

        return '<div class="district-card ' + (isWarHere ? "dist-war" : (st.owned ? "dist-owned" : "")) + '">' +
          '<div class="row-between">' +
            '<div><span class="rank-badge rank-' + d.rank + '">' + d.rank + '</span> <b>' + (st.owned ? "🏴 " : "📍 ") + d.name + '</b></div>' +
            '<span class="pill ' + (st.owned ? "pill-violet" : "pill-danger") + '">' + (st.owned ? "ТВОЙ" : "ВРАГ") + '</span>' +
          '</div>' +
          (d.guildRoof ? '<div><span class="dist-roof-pill">🏛 Крыша: ' + d.guildRoof + ' (выйдет Офицер!)</span></div>' : '') +
          '<div class="txt-dim" style="font-size:11.5px;">' + d.desc + '</div>' +
          actionHtml +
        '</div>';
      }).join("") + '</div>';
    } else if (this._activeSubTab === "ops") {
      var opReady = (s.day - (g.lastOpDay || 0)) >= 2;
      var opDis = (!opReady || ownedCnt <= 0) ? "disabled" : "";
      bodyHtml = '<div class="stack">' +
        '<div class="card txt-dim" style="font-size:12px;">Теневые операции на твоих районах (доступны <b>раз в 2 дня</b> при ≥1 районе). Чем больше районов — тем выше куш!</div>' +
        '<button class="btn btn-gold" ' + opDis + ' onclick="SL.core.gangs.doShadowOp(\'tribute\')">💸 Обложить купцов данью (Воны • +10 Жары)</button>' +
        '<button class="btn btn-danger" ' + opDis + ' onclick="SL.core.gangs.doShadowOp(\'convoy\')">💎 Ограбить конвой кристаллов (Камни + 🪙 • +14 Жары)</button>' +
        '<button class="btn btn-violet" ' + opDis + ' onclick="SL.core.gangs.doShadowOp(\'ring\')">🥊 Подпольный тотализатор (Воны + 25% 🎁 Лут-бокс!)</button>' +
      '</div>';
    } else {
      var smLocked = ownedCnt < 2;
      var boxReady = (s.day - (g.lastSmuggleBoxDay || 0)) >= 4;
      bodyHtml = '<div class="stack">' +
        '<div class="card card-violet" style="font-size:12px;">Тайный склад контрабанды открывается при контроле <b>≥ 2 районов</b> (сейчас ' + ownedCnt + '/2). Дешёвые боевые гранаты, Сыворотка Берсерка и Лут-боксы!</div>' +
        '<div class="card row-between"><div><b>🌫 Ослепляющая граната</b><div class="txt-dim">Скидка синдиката (0 MP в бою)</div></div><button class="btn btn-primary" style="width:auto;min-width:94px;" ' + (smLocked || s.won < 12000 ? "disabled" : "") + ' onclick="SL.core.gangs.buySmuggleItem(\'g_flash\',12000)">12к ₩</button></div>' +
        '<div class="card row-between"><div><b>💣 Бомба Разрыва Брони</b><div class="txt-dim">-55% брони врага на 3 х.</div></div><button class="btn btn-primary" style="width:auto;min-width:94px;" ' + (smLocked || s.won < 16000 ? "disabled" : "") + ' onclick="SL.core.gangs.buySmuggleItem(\'g_shred\',16000)">16к ₩</button></div>' +
        '<div class="card row-between"><div><b>🌀 Камень Возврата</b><div class="txt-dim">Побег из Красных Врат</div></div><button class="btn btn-violet" style="width:auto;min-width:94px;" ' + (smLocked || s.won < 85000 ? "disabled" : "") + ' onclick="SL.core.gangs.buySmuggleItem(\'p_teleport\',85000)">85к ₩</button></div>' +
        '<div class="card row-between" style="border-color:var(--gold);"><div><b>🎁 Контрабандный Лут-бокс</b><div class="txt-dim">1 раз в 4 дня • +8 Жары</div></div><button class="btn btn-gold" style="width:auto;min-width:94px;" ' + (smLocked || !boxReady || s.won < 280000 ? "disabled" : "") + ' onclick="SL.core.gangs.buySmuggleItem(\'__box__\',280000)">' + (boxReady ? "280к ₩" : "КД 4д") + '</button></div>' +
      '</div>';
    }

    return backBar + alertsHtml + hqCard + subTabs + bodyHtml;
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ТЁМНОЙ СТОРОНЫ В ЭКРАН «⚖️ ПУТЬ» И ДВИЖОК (v0.8.5)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.gangs.ensureFields(s);
    s.version = "0.8.5";
    return s;
  };

  // 2. Ежедневный тик банд, районов, Жары и войн
  var origNewDay85 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay85.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.gangs.tickDailyGangs(s);
    }
  };

  // 3. Перехват Победы / Поражения в Войнах Банд и Облавах Надзора
  var origVic85 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isGangWar) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic85.call(this);
        SL.core.combat3._pendingVictory = function() { SL.core.gangs.onGangCombatVictory(); };
        return;
      }
      SL.core.gangs.onGangCombatVictory();
      return;
    }
    return origVic85.call(this);
  };

  var origDef85 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isGangWar) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef85.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) {
          SL.core.combat3._pendingDefeat.exec = function() { SL.core.gangs.onGangCombatLoss(); };
        }
        return;
      }
      SL.core.gangs.onGangCombatLoss();
      return;
    }
    return origDef85.call(this, cause, repPenalty);
  };

  // 4. Интеграция экрана Синдиката в SL.core.empire.renderEmpireTab (заменяем превью v0.8.5 и оживляем счётчик ☠️ Районов!)
  if (SL.core.empire && SL.core.empire.renderEmpireTab) {
    var origRenderEmp85 = SL.core.empire.renderEmpireTab;
    SL.core.empire.renderEmpireTab = function() {
      var s = SL.core.state.run;
      if (!s) return "";
      SL.core.gangs.ensureFields(s);

      if (this._view === "dark_preview") {
        return SL.core.gangs.renderDarkSideScreen();
      }

      var html = origRenderEmp85.call(this);
      var g = s.gangState;
      var owned = SL.core.gangs.getOwnedCount(s);
      var gInc = SL.core.gangs.getTotalGangIncome(s);

      // Живой счётчик районов и дани на верхней шкале «Свет vs Тень»
      html = html.replace(
        '☠️ Районов: <b>0/8</b> (v0.8.5)',
        '☠️ Районов: <b>' + owned + '/8</b>' + (gInc.won > 0 ? (' (+' + Math.round(gInc.won / 1000) + 'к ₩/д)') : '')
      );
      html = html.replace(
        '<span class="pill pill-danger">8 зон</span>',
        '<span class="pill pill-danger">' + owned + '/8</span>'
      );
      html = html.replace(
        'Карта 8 банд (v0.8.5) ▸',
        g.created ? ('Штаб «' + g.name + '» ▸') : 'Создать банду ▸'
      );

      // Если есть срочная Война Банд или Облава Надзора — показываем тревожный блок сразу на главном экране Пути!
      var urgentGang = "";
      if (g.activeWar) {
        urgentGang += '<div class="sys-panel pad stack guild-duty-urgent">' +
          '<div class="sys-title"><span class="txt-danger">[ ⚔️ ВОЙНА ЗА РАЙОН «' + g.activeWar.distName.toUpperCase() + '»! ]</span><span class="pill pill-danger pulse-alert">Срок: 1 дн.</span></div>' +
          '<button class="btn btn-danger pulse-alert" onclick="SL.core.empire.setView(\'dark_preview\')">⚔️ Перейти к обороне района ▸</button>' +
        '</div>';
      }
      if (g.activeCrackdown) {
        urgentGang += '<div class="sys-panel pad stack guild-duty-urgent">' +
          '<div class="sys-title"><span class="txt-danger">[ 🚨 ОБЛАВА НАДЗОРА (ЖАРА ' + g.heat + '%)! ]</span></div>' +
          '<button class="btn btn-danger pulse-alert" onclick="SL.core.empire.setView(\'dark_preview\')">🚨 Отбить облаву или дать взятку ▸</button>' +
        '</div>';
      }
      if (urgentGang) {
        var splitPos = html.indexOf('<div class="split-morality-grid">');
        if (splitPos !== -1) html = html.slice(0, splitPos) + urgentGang + html.slice(splitPos);
      }

      // Компактная карточка Синдиката под разделённым экраном (если банда уже создана)
      if (g.created) {
        var gSummary = '<div class="gang-hq-card">' +
          '<div class="row-between"><b>' + g.emblem + ' Твоя Банда: «' + g.name + '»</b><span class="pill pill-danger">Жара ' + g.heat + '%</span></div>' +
          '<div class="row-between" style="font-size:12px;"><span>🏴 Районов: <b>' + owned + '/8</b> • 🔫 Боевиков: <b>' + g.fighters + '</b></span><b class="txt-success">+₩' + gInc.won.toLocaleString("ru-RU") + '/д</b></div>' +
          '<button class="btn btn-danger" onclick="SL.core.empire.setView(\'dark_preview\')">☠️ Открыть карту 8 районов и операции ▸</button>' +
        '</div>';
        html += gSummary;
      }

      return html;
    };
  }

  // 5. Красная точка на вкладке «⚖️ Путь» при Войне Банд или Облаве Надзора!
  if (SL.core.nav2 && SL.core.nav2.applyBottomNavBadges) {
    var origBadges85 = SL.core.nav2.applyBottomNavBadges;
    SL.core.nav2.applyBottomNavBadges = function(s) {
      origBadges85.call(this, s);
      if (!s || !s.gangState) return;
      if (s.gangState.activeWar || s.gangState.activeCrackdown) {
        var nav = document.querySelector(".bottom-nav");
        if (!nav) return;
        var btns = nav.querySelectorAll(".nav-btn");
        for (var i = 0; i < btns.length; i++) {
          var oc = btns[i].getAttribute("onclick") || "";
          if (oc.indexOf("'empire'") !== -1 && !btns[i].querySelector(".nav-dot")) {
            var d = document.createElement("span");
            d.className = "nav-dot dot-red";
            btns[i].appendChild(d);
            break;
          }
        }
      }
    };
  }

  // 6. Версия v0.8.5 на Титульном экране
  var origViewTitle85 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle85.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.5 • Преступный Синдикат: Банды, Войны за 8 Районов и Крыши Гильдий"
    );
  };
})();
