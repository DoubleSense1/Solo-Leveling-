window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3 (v1.4.2): АВТОСКИП ВРАТ (>10 ЗАЧИСТОК РАНГА) + ЖИВАЯ «МОЯ ГИЛЬДИЯ 2.0»
// (ЭКСПЕДИЦИИ СОСТАВА, ТРЕНИРОВКИ И РАНГ-АП БОЙЦОВ, КОНТРАКТЫ, ЗДАНИЯ ШТАБА, СОЮЗЫ)
// ==========================================

// ==========================================
// 1. СИСТЕМА МГНОВЕННОГО СКИПА ВРАТ (SL.core.gateSkip142)
// ==========================================
SL.core.gateSkip142 = {
  SKIP_NEED: 10, // После 10 пройденных Врат ранга (начиная с 11-го раза) открывается мгновенный Скип!
  RANKS: ["E", "D", "C", "B", "A", "S", "SS"],

  ensureFields: function(s) {
    if (!s) return;
    if (!s.gatesClearedByRank || typeof s.gatesClearedByRank !== "object") {
      s.gatesClearedByRank = { E: 0, D: 0, C: 0, B: 0, A: 0, S: 0, SS: 0 };
      // Для старых сохранений переносим уже закрытые Врата на открытые ранги игрока
      var totalOld = s.gatesCleared || 0;
      if (totalOld > 0) {
        var rIdx = SL.core.state.getRankIndex ? SL.core.state.getRankIndex(s.rank || "E") : 0;
        var left = totalOld;
        for (var i = 0; i <= rIdx && left > 0; i++) {
          var rk = this.RANKS[i];
          var give = (i < rIdx) ? Math.min(left, 10) : left;
          s.gatesClearedByRank[rk] = give;
          left -= give;
        }
      }
    }
    this.RANKS.forEach(function(rk) {
      if (typeof s.gatesClearedByRank[rk] !== "number" || isNaN(s.gatesClearedByRank[rk])) {
        s.gatesClearedByRank[rk] = 0;
      }
    });
  },

  getClearsForRank: function(s, rank) {
    if (!s) return 0;
    this.ensureFields(s);
    return s.gatesClearedByRank[rank] || 0;
  },

  isRankSkipUnlocked: function(s, rank) {
    return this.getClearsForRank(s, rank) >= this.SKIP_NEED;
  },

  canSkipGate: function(s, g) {
    if (!s || !g || g.isCrisis) return { ok: false, reason: "Кризисы нельзя скипать" };
    var myIdx = SL.core.state.getRankIndex(s.rank || "E");
    var gIdx = SL.core.state.getRankIndex(g.rank || "E");
    if (gIdx > myIdx) return { ok: false, reason: "Нужна переоценка на " + g.rank + "-ранг" };
    var cl = this.getClearsForRank(s, g.rank);
    if (cl < this.SKIP_NEED) return { ok: false, reason: "Пройдено " + cl + "/" + this.SKIP_NEED };
    return { ok: true, clears: cl };
  },

  skipGate: function(gateId) {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Скип Врат")) return;
    if (s.currentGate || s.combat) {
      SL.ui.toast("Сначала заверши текущие Врата или бой!", "danger");
      return;
    }
    this.ensureFields(s);
    var g = (s.activeGates || []).find(function(x) { return x && x.id === gateId; });
    if (!g) { SL.ui.toast("Врата уже закрылись!", "warn"); SL.ui.render(); return; }

    var chk = this.canSkipGate(s, g);
    if (!chk.ok) { SL.ui.toast("⚡ Скип недоступен: " + chk.reason, "danger"); return; }

    if (s.fatigue >= 88) { SL.ui.toast("Слишком устал для зачистки — сначала отдохни!", "danger"); return; }
    var fee = g.entryFee || 0;
    if (s.won < fee) {
      SL.ui.toast("Не хватает Вон на лицензию (нужно ₩" + fee.toLocaleString("ru-RU") + ")!", "danger");
      return;
    }

    // Проверка: нужен ли отряд для этого ранга, если нет Соло-Допуска
    var cfg = SL.core.raid.getGateConfig(g.rank);
    var soloOk = !!cfg.soloAllowed;
    if (!soloOk && SL.core.repSolo && SL.core.repSolo.getRepLevelInfo) {
      var rInfo = SL.core.repSolo.getRepLevelInfo();
      var soloMaxIdx = SL.core.state.getRankIndex(rInfo.cur.soloMaxRank || "E");
      if (SL.core.state.getRankIndex(g.rank) <= soloMaxIdx) soloOk = true;
    }
    var partyMembers = SL.core.world.getPartyMembers ? SL.core.world.getPartyMembers() : [];
    var sharePct = 0;
    if (!soloOk && partyMembers.length > 0) {
      sharePct = SL.core.world.getPartyLootSharePct ? SL.core.world.getPartyLootSharePct() : Math.min(45, partyMembers.length * 10);
    }

    // Списываем лицензию
    if (fee > 0) s.won -= fee;

    // Расчёт честной добычи за весь данж (рядовые + мини-боссы + босс)
    var sc = (SL.core.dungeons && SL.core.dungeons.RANK_SCALES && SL.core.dungeons.RANK_SCALES[g.rank])
      ? SL.core.dungeons.RANK_SCALES[g.rank]
      : { mobGold: 26, mobExp: 32, mobSt: 1, bGold: 105, bExp: 115, bSt: 6 };
    var diffMult = 1.0;
    if (g.scoutedIntel && g.diffId && SL.core.dungeonDiff && SL.core.dungeonDiff.getById) {
      var dObj = SL.core.dungeonDiff.getById(g.diffId);
      if (dObj && dObj.rewardMult) diffMult = dObj.rewardMult;
    }

    var pass = SL.core.state.getPassiveTotals ? SL.core.state.getPassiveTotals() : { goldPct: 0 };
    var kEff = SL.core.state.getKarmaEffects ? SL.core.state.getKarmaEffects() : { goldPct: 0 };
    var goldMult = 1 + ((pass.goldPct || 0) + (kEff.goldPct || 0)) / 100;

    var roomsN = g.roomsTotal || cfg.rooms || 10;
    var mobEncounters = Math.max(3, Math.round(roomsN * 0.45));
    var miniCnt = Array.isArray(g.minibossRooms) ? g.minibossRooms.length : (cfg.minibossRooms ? cfg.minibossRooms.length : 0);

    var rawGold = Math.round(((sc.mobGold * mobEncounters * 1.15) + (sc.bGold * (1 + miniCnt * 0.45))) * diffMult * goldMult);
    var rawStones = Math.max(2, Math.round(((sc.mobSt * mobEncounters * 1.1) + (sc.bSt * (1 + miniCnt * 0.4))) * diffMult));
    var totalExp = Math.max(25, Math.round(((sc.mobExp * mobEncounters) + (sc.bExp * (1 + miniCnt * 0.4))) * diffMult));

    var finalGold = Math.max(10, Math.round(rawGold * (1 - sharePct / 100)));
    var finalStones = Math.max(1, Math.round(rawStones * (1 - sharePct / 100)));

    var rIdx = SL.core.state.getRankIndex(g.rank || "E");
    var crysGain = 4 + rIdx * 2 + miniCnt * 2;
    var repMap = { E: 8, D: 18, C: 35, B: 65, A: 120, S: 250, SS: 600 };
    var repGain = repMap[g.rank] || 8;
    var killsEst = mobEncounters * (2 + rIdx) + miniCnt + 1;

    s.gold += finalGold;
    s.stones += finalStones;
    if (SL.core.balance130) {
      SL.core.balance130.ensureFields(s);
      s.bal130.reforgeCrystals += crysGain;
    }
    SL.core.state.addExp(totalExp);
    SL.core.state.addReputation(repGain);

    s.gatesCleared = (s.gatesCleared || 0) + 1;
    s.bossesKilled = (s.bossesKilled || 0) + 1;
    s.monstersKilled = (s.monstersKilled || 0) + killsEst;
    s.gatesClearedByRank[g.rank] = (s.gatesClearedByRank[g.rank] || 0) + 1;
    s.fatigue = Math.min(100, (s.fatigue || 0) + 18);

    // Прогресс Срочного задания (Лут-боксы), Мифических навыков и Вклада в гильдию
    if (SL.core.repSolo) {
      SL.core.repSolo.ensureFields(s);
      SL.core.repSolo.progressUrgent("gates", 1);
      SL.core.repSolo.progressUrgent("monsters", Math.min(15, killsEst));
      (s.equippedSkills || []).forEach(function(skId) {
        if (skId.indexOf("evo_") === 0) SL.core.repSolo.addEvoXp(skId, 45);
      });
    }
    if (s.joinedGuild && SL.core.myGuild && SL.core.myGuild.addContributionFromRaid) {
      SL.core.myGuild.addContributionFromRaid(g.rank, partyMembers);
    }

    // Закрываем Врата и обновляем радар
    s.activeGates = (s.activeGates || []).filter(function(item) { return item.id !== g.id; });
    SL.core.raid.lobby = null;
    SL.core.state.screen = "main";
    SL.core.world.ensureGates();
    SL.core.time.advancePhase(1, 14);

    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.core.state.addLog("sys", "⚡ [МГНОВЕННЫЙ СКИП ВРАТ • " + g.rank + "] «" + g.district + "» зачищены за мгновение! +" + finalGold.toLocaleString("ru-RU") + " 🪙, +" + finalStones + " камн., +" + totalExp.toLocaleString("ru-RU") + " EXP, +" + crysGain + " 💎, +" + repGain + " Реп.!");
    SL.core.state.saveRun();
    SL.ui.render();

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚡ МГНОВЕННЫЙ СКИП ВРАТ (' + g.rank + ') ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet stack" style="text-align:center;gap:4px;">' +
          '<div style="font-size:26px;">⚡🌀</div>' +
          '<b style="font-size:15px;">Врата «' + g.district + '» [' + g.rank + '-ранг] зачищены!</b>' +
          '<div class="txt-dim" style="font-size:11.5px;">Зачисток ' + g.rank + '-ранга: <b>' + s.gatesClearedByRank[g.rank] + '</b> • Повержено врагов: <b>~' + killsEst + '</b>' + (sharePct > 0 ? (' • Доля отряда ' + sharePct + '%') : ' • Соло 100% добычи') + '</div>' +
        '</div>' +
        '<div class="card stack" style="gap:5px;font-size:12.5px;">' +
          '<div class="row-between"><span>🪙 Золото Системы:</span><b class="txt-gold">+' + finalGold.toLocaleString("ru-RU") + ' 🪙</b></div>' +
          '<div class="row-between"><span>💎 Магические камни:</span><b class="txt-accent">+' + finalStones.toLocaleString("ru-RU") + ' шт.</b></div>' +
          '<div class="row-between"><span>✨ Опыт (EXP):</span><b class="txt-success">+' + totalExp.toLocaleString("ru-RU") + '</b></div>' +
          '<div class="row-between"><span>⚒ Кристаллы Перековки:</span><b class="txt-violet">+' + crysGain + ' 💎</b></div>' +
          '<div class="row-between"><span>🏛 Репутация:</span><b>+' + repGain + '</b></div>' +
        '</div>' +
        '<button class="btn btn-primary" onclick="SL.ui.closeModal()">Продолжить</button>' +
      '</div>'
    );
  },

  renderMasteryStrip: function(s) {
    this.ensureFields(s);
    var myIdx = SL.core.state.getRankIndex(s.rank || "E");
    var self = this;
    var pills = this.RANKS.slice(0, Math.min(this.RANKS.length, myIdx + 1)).map(function(rk) {
      var cl = self.getClearsForRank(s, rk);
      var ok = cl >= self.SKIP_NEED;
      return '<span class="pill ' + (ok ? "pill-gold" : "") + '" style="font-size:10px;padding:2px 6px;">' + rk + ': ' + (ok ? ("⚡" + cl) : (cl + "/" + self.SKIP_NEED)) + '</span>';
    }).join(" ");
    return '<div class="card" style="padding:7px 9px;font-size:11px;border-color:rgba(251,191,36,0.35);">' +
      '<div class="row-between" style="margin-bottom:4px;"><b>⚡ Мастерство Скипа Врат</b><span class="txt-dim">открывается после 10 зачисток ранга</span></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + pills + '</div>' +
    '</div>';
  }
};

// ==========================================
// 2. ЖИВАЯ «МОЯ ГИЛЬДИЯ 2.0» (SL.core.guildLife142)
// ==========================================
SL.core.guildLife142 = {
  EXPEDITION_TIERS: [
    { id: "exp_c",  rank: "C",  days: 1, reqPow: 850,   title: "Зачистка C-Врат Сеула",    won: 650000,   gold: 950,   stones: 38,  crys: 6,  ess: 0,   prestige: 65,  boxChance: 0.08 },
    { id: "exp_b",  rank: "B",  days: 1, reqPow: 2400,  title: "Штурм B-Разлома",          won: 1850000,  gold: 2600,  stones: 95,  crys: 12, ess: 0,   prestige: 140, boxChance: 0.16 },
    { id: "exp_a",  rank: "A",  days: 2, reqPow: 7200,  title: "Экспедиция A-Класса",      won: 5400000,  gold: 7500,  stones: 240, crys: 24, ess: 35,  prestige: 320, boxChance: 0.28 },
    { id: "exp_s",  rank: "S",  days: 2, reqPow: 22000, title: "Элитный Рейд S-Врат",      won: 16500000, gold: 22000, stones: 620, crys: 45, ess: 110, prestige: 750, boxChance: 0.45 },
    { id: "exp_ss", rank: "SS", days: 3, reqPow: 56000, title: "Штурм Разлома SS-Бездны",  won: 45000000, gold: 58000, stones: 1500,crys: 85, ess: 280, prestige: 1650,boxChance: 0.72 }
  ],

  BUILDINGS: [
    { key: "dojo",   ico: "🏋️", name: "Тренировочный Полигон", maxLv: 5, baseWon: 1200000, baseGold: 1200, desc: "+6% мощи бойцам гильдии и -8% цены тренировок за уровень." },
    { key: "lab",    ico: "🔬", name: "Лаборатория Кристаллов", maxLv: 5, baseWon: 1600000, baseGold: 1500, desc: "+15% Золота/камней с экспедиций и +2 💎 Перековки каждый день за уровень." },
    { key: "clinic", ico: "🏥", name: "Медцентр Гильдии",      maxLv: 5, baseWon: 1400000, baseGold: 1300, desc: "+4% макс. ОЗ и Маны главе гильдии и -12% риска травм в экспедициях за уровень." },
    { key: "diplo",  ico: "🏛️", name: "Дипломатический Штаб",  maxLv: 5, baseWon: 1800000, baseGold: 1800, desc: "+12% наград контрактов и Престижа; открывает до 3 Союзов с гильдиями мира." }
  ],

  RANK_UP_NEXT: {
    E:  { next: "D",  power: 210 },
    D:  { next: "C",  power: 520 },
    C:  { next: "B",  power: 1150 },
    B:  { next: "A",  power: 2400 },
    A:  { next: "S",  power: 5000 },
    S:  { next: "SS", power: 10500 }
  },

  ensureFields: function(s) {
    if (!s || !s.guild) return null;
    var g = s.guild;
    if (!g.ops142 || typeof g.ops142 !== "object") {
      g.ops142 = {
        subTab: "overview",
        expeditions: [],
        selectedMembers: [],
        contracts: [],
        contractsDay: 0,
        buildings: { dojo: 1, lab: 0, clinic: 0, diplo: 0 },
        allies: [],
        lastJointRaidDay: -99,
        trainedToday: {},
        bonusDay: {},
        lastCampDay: -99,
        expeditionsDone: 0,
        contractsDone: 0
      };
    }
    var o = g.ops142;
    if (!o.subTab) o.subTab = "overview";
    if (!Array.isArray(o.expeditions)) o.expeditions = [];
    if (!Array.isArray(o.selectedMembers)) o.selectedMembers = [];
    if (!Array.isArray(o.contracts)) o.contracts = [];
    if (!o.buildings) o.buildings = { dojo: 1, lab: 0, clinic: 0, diplo: 0 };
    if (!Array.isArray(o.allies)) o.allies = [];
    if (!o.trainedToday) o.trainedToday = {};
    if (!o.bonusDay) o.bonusDay = {};
    if (typeof o.lastCampDay !== "number") o.lastCampDay = -99;
    if (typeof o.lastJointRaidDay !== "number") o.lastJointRaidDay = -99;
    if (o.contractsDay !== s.day || o.contracts.length === 0) {
      this.generateDailyContracts(s);
    }
    return o;
  },

  setSubTab: function(tab) {
    var s = SL.core.state.run;
    if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    o.subTab = tab;
    SL.ui.render();
  },

  getRosterList: function(s) {
    if (!s || !s.guild) return [];
    return (s.guild.rosterIds || []).map(function(id) {
      return SL.core.world.getHunterById(id);
    }).filter(function(h) { return h && !h.isDead; });
  },

  getBusyMemberMap: function(s) {
    var map = {};
    var o = this.ensureFields(s);
    if (!o) return map;
    o.expeditions.forEach(function(ex) {
      if (ex.status === "active") {
        (ex.memberIds || []).forEach(function(id) { map[id] = ex.title; });
      }
    });
    return map;
  },

  getEffectiveMemberPower: function(s, h) {
    if (!h) return 0;
    var o = this.ensureFields(s);
    var dojoLv = (o && o.buildings) ? (o.buildings.dojo || 0) : 0;
    var moraleBonus = (o && o.bonusDay && (s.day - (o.bonusDay[h.id] || -99)) <= 3) ? 1.15 : 1.0;
    return Math.round((h.power || 50) * (1 + dojoLv * 0.06) * moraleBonus);
  },

  getTotalGuildPower: function(s) {
    if (!s || !s.guild) return 0;
    var o = this.ensureFields(s);
    var roster = this.getRosterList(s);
    var self = this;
    var rPow = 0;
    roster.forEach(function(h) { rPow += self.getEffectiveMemberPower(s, h); });
    var bSum = (o.buildings.dojo || 0) + (o.buildings.lab || 0) + (o.buildings.clinic || 0) + (o.buildings.diplo || 0);
    var myP = SL.core.state.getPersonalPowerRating ? SL.core.state.getPersonalPowerRating() : SL.core.state.getPowerRating();
    return Math.round(myP + (s.guild.prestige || 0) * 2 + rPow * 0.65 + bSum * 600);
  },

  // --- 1. ЭКСПЕДИЦИИ ОТРЯДОВ ГИЛЬДИИ ---
  toggleExpMember: function(hunterId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    var busy = this.getBusyMemberMap(s);
    if (busy[hunterId]) { SL.ui.toast("Боец уже на экспедиции!", "warn"); return; }
    var idx = o.selectedMembers.indexOf(hunterId);
    if (idx !== -1) o.selectedMembers.splice(idx, 1);
    else {
      if (o.selectedMembers.length >= 4) { SL.ui.toast("Максимум 4 бойца в одной экспедиции!", "warn"); return; }
      o.selectedMembers.push(hunterId);
    }
    SL.ui.render();
  },

  autoPickExpSquad: function() {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    var busy = this.getBusyMemberMap(s);
    var self = this;
    var free = this.getRosterList(s).filter(function(h) { return !busy[h.id] && !(h.injuredDays > 0); });
    free.sort(function(a, b) { return self.getEffectiveMemberPower(s, b) - self.getEffectiveMemberPower(s, a); });
    o.selectedMembers = free.slice(0, 4).map(function(h) { return h.id; });
    SL.ui.render();
  },

  launchExpedition: function(tierId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Экспедиции Гильдии")) return;
    var o = this.ensureFields(s);
    var maxActive = 1 + Math.floor((s.guild.level || 1) / 2);
    var curActive = o.expeditions.filter(function(x) { return x.status === "active"; }).length;
    if (curActive >= maxActive) {
      SL.ui.toast("Достигнут лимит активных экспедиций (" + maxActive + ")! Улучши штаб гильдии.", "danger");
      return;
    }
    var tier = this.EXPEDITION_TIERS.find(function(t) { return t.id === tierId; });
    if (!tier) return;
    var busy = this.getBusyMemberMap(s);
    var chosen = o.selectedMembers.map(function(id) { return SL.core.world.getHunterById(id); })
      .filter(function(h) { return h && !h.isDead && !busy[h.id] && !(h.injuredDays > 0); });
    if (!chosen.length) {
      SL.ui.toast("Выбери хотя бы 1 свободного бойца для отправки!", "danger");
      return;
    }

    var self = this;
    var totPow = 0;
    chosen.forEach(function(h) { totPow += self.getEffectiveMemberPower(s, h); });
    var ratio = totPow / Math.max(1, tier.reqPow);
    var viceAdd = s.guild.viceId ? 6 : 0;
    var winChance = Math.max(15, Math.min(97, Math.round(ratio * 78 + viceAdd)));

    var ex = {
      id: "gex_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      tierId: tier.id,
      title: tier.title,
      rank: tier.rank,
      memberIds: chosen.map(function(h) { return h.id; }),
      memberNames: chosen.map(function(h) { return h.name; }),
      startDay: s.day,
      endDay: s.day + tier.days,
      daysTotal: tier.days,
      totalPower: totPow,
      reqPower: tier.reqPow,
      winChance: winChance,
      status: "active",
      result: null
    };
    o.expeditions.unshift(ex);
    o.selectedMembers = [];
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.core.state.addLog("sys", "🧭 [ЭКСПЕДИЦИЯ ГИЛЬДИИ] Отряд (" + ex.memberNames.join(", ") + ") отправлен в «" + tier.title + "» на " + tier.days + " дн. (шанс " + winChance + "%).");
    SL.ui.toast("🧭 Экспедиция запущена (" + tier.days + " дн., шанс " + winChance + "%)!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  resolveReadyExpeditions: function(s) {
    if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    var self = this;
    var completedNow = 0;
    o.expeditions.forEach(function(ex) {
      if (ex.status !== "active" || s.day < ex.endDay) return;
      var tier = self.EXPEDITION_TIERS.find(function(t) { return t.id === ex.tierId; }) || self.EXPEDITION_TIERS[0];
      var wonRoll = (Math.random() * 100) < (ex.winChance || 50);
      var labM = 1 + (o.buildings.lab || 0) * 0.15;
      var diploM = 1 + (o.buildings.diplo || 0) * 0.12;
      var scoutM = s.guild.scoutId ? 1.12 : 1.0;
      var scale = wonRoll ? 1.0 : 0.35;

      var rWon = Math.round((tier.won * (0.9 + Math.random() * 0.25) * scale) / 1000) * 1000;
      var rGold = Math.round(tier.gold * (0.9 + Math.random() * 0.25) * labM * scoutM * scale);
      var rSt = Math.max(1, Math.round(tier.stones * labM * scale));
      var rCrys = Math.max(1, Math.round(tier.crys * scale));
      var rEss = wonRoll ? Math.round(tier.ess * (0.9 + Math.random() * 0.2)) : 0;
      var rPres = Math.round(tier.prestige * diploM * (wonRoll ? 1.0 : 0.2));
      var gotBox = wonRoll && (Math.random() < tier.boxChance);

      // Прокачка бойцов за успешный рейд или лёгкая травма (без смерти!) при неудаче
      var injuredNames = [];
      var clinicRed = (o.buildings.clinic || 0) * 0.12;
      (ex.memberIds || []).forEach(function(hid) {
        var h = SL.core.world.getHunterById(hid);
        if (!h || h.isDead) return;
        if (SL.core.rankings) {
          var st = SL.core.rankings.getStateFor(s, hid);
          if (wonRoll) {
            var pGain = Math.max(15, Math.round((h.power || 100) * 0.045));
            st.powerDelta = (st.powerDelta || 0) + pGain;
            st.raidsCleared = (st.raidsCleared || 0) + 1;
            self.tryRankUpHunter(s, hid);
          } else if (Math.random() < Math.max(0.15, 0.55 - clinicRed)) {
            st.injuredDays = Math.max(st.injuredDays || 0, 2);
            injuredNames.push(h.name);
          }
        }
        if (wonRoll && SL.core.relations) SL.core.relations.addRel(hid, 3);
      });

      ex.status = "ready";
      ex.result = {
        success: wonRoll, won: rWon, gold: rGold, stones: rSt,
        crys: rCrys, ess: rEss, prestige: rPres, box: gotBox, injured: injuredNames
      };
      completedNow += 1;
    });

    if (completedNow > 0 && SL.core.notify) {
      SL.core.notify.push({
        tag: "ЭКСПЕДИЦИЯ ВЕРНУЛАСЬ!",
        ico: "🧭",
        tone: "gold",
        title: "Отряд гильдии «" + s.guild.name + "» вернулся с добычей!",
        text: "Открой «Мир → Моя Гильдия → Экспедиции», чтобы забрать трофеи (" + completedNow + ").",
        action: null
      });
    }
  },

  claimExpedition: function(expId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    var idx = o.expeditions.findIndex(function(x) { return x.id === expId && x.status === "ready"; });
    if (idx === -1) return;
    var ex = o.expeditions.splice(idx, 1)[0];
    var r = ex.result || {};

    s.won += (r.won || 0);
    s.gold += (r.gold || 0);
    s.stones += (r.stones || 0);
    s.guild.prestige = (s.guild.prestige || 0) + (r.prestige || 0);
    if (SL.core.balance130) {
      SL.core.balance130.ensureFields(s);
      s.bal130.reforgeCrystals += (r.crys || 0);
      s.bal130.riftEssence += (r.ess || 0);
    }
    if (r.box) {
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
    }
    o.expeditionsDone = (o.expeditionsDone || 0) + 1;

    if (SL.core.audio) SL.core.audio.playSfx(r.success ? "victory" : "ui_notify");
    SL.core.state.addLog(r.success ? "good" : "warn",
      "🧭 [" + (r.success ? "ЭКСПЕДИЦИЯ УСПЕШНА" : "ЧАСТИЧНЫЙ ОТХОД") + " • " + ex.title + "] +₩" + (r.won || 0).toLocaleString("ru-RU") +
      ", +" + (r.gold || 0).toLocaleString("ru-RU") + " 🪙, +" + (r.stones || 0) + " камн., +" + (r.crys || 0) + " 💎" +
      (r.ess ? ", +" + r.ess + " ✦" : "") + (r.box ? ", +1 🎁 Лут-бокс!" : "") + " (+Престиж " + (r.prestige || 0) + ")."
    );
    SL.ui.toast((r.success ? "🧭 Добыча получена: +" : "⚠️ Отряд вернулся: +") + (r.gold || 0).toLocaleString("ru-RU") + " 🪙" + (r.box ? " +1 🎁!" : "!"), r.success ? "gold" : "warn");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // --- 2. ТРЕНИРОВОЧНЫЙ ПОЛИГОН, РАНГ-АП БОЙЦОВ И ПРЕМИИ ---
  tryRankUpHunter: function(s, hunterId) {
    if (!SL.core.rankings) return false;
    var h = SL.core.world.getHunterById(hunterId);
    if (!h || h.isDead) return false;
    var curRk = h.officialRank || h.rank || "E";
    var nxt = this.RANK_UP_NEXT[curRk];
    if (!nxt || (h.power || 0) < nxt.power) return false;
    var st = SL.core.rankings.getStateFor(s, hunterId);
    st.rankOverride = nxt.next;
    SL.core.state.addLog("sys", "🏆 [ПРОРЫВ БОЙЦА ГИЛЬДИИ!] " + h.name + " прорвался на ранг " + nxt.next + " (Мощь " + h.power.toLocaleString("ru-RU") + ")!");
    SL.ui.toast("🏆 " + h.name + " получил " + nxt.next + "-ранг!", "gold");
    return true;
  },

  getTrainCost: function(s, h) {
    var o = this.ensureFields(s);
    var dojoLv = (o && o.buildings) ? (o.buildings.dojo || 0) : 0;
    var disc = Math.max(0.55, 1 - dojoLv * 0.08);
    var p = h ? (h.power || 100) : 100;
    return {
      won: Math.round((Math.max(45000, p * 42) * disc) / 1000) * 1000,
      gold: Math.max(40, Math.round(Math.sqrt(p) * 5 * disc))
    };
  },

  trainGuildMember: function(hunterId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Полигон Гильдии")) return;
    var o = this.ensureFields(s);
    if (o.trainedToday[hunterId] === s.day) {
      SL.ui.toast("Этот боец уже тренировался сегодня!", "warn");
      return;
    }
    var h = SL.core.world.getHunterById(hunterId);
    if (!h || h.isDead) return;
    var cost = this.getTrainCost(s, h);
    if (s.won < cost.won || s.gold < cost.gold) {
      SL.ui.toast("Нужно ₩" + cost.won.toLocaleString("ru-RU") + " и " + cost.gold + " 🪙!", "danger");
      return;
    }
    s.won -= cost.won;
    s.gold -= cost.gold;
    o.trainedToday[hunterId] = s.day;

    var dojoLv = (o.buildings.dojo || 0);
    var pct = 0.08 + dojoLv * 0.015;
    var gain = Math.max(25, Math.round((h.power || 100) * pct));
    if (SL.core.rankings) {
      var st = SL.core.rankings.getStateFor(s, hunterId);
      st.powerDelta = (st.powerDelta || 0) + gain;
      st.lastDelta = gain;
    }
    if (SL.core.relations) SL.core.relations.addRel(hunterId, 4);
    s.guild.prestige = (s.guild.prestige || 0) + 18;
    var rankedUp = this.tryRankUpHunter(s, hunterId);
    if (SL.core.audio) SL.core.audio.playSfx("level_up");
    SL.core.state.addLog("good", "🏋️ [ПОЛИГОН ГИЛЬДИИ] " + h.name + " усилился на +" + gain.toLocaleString("ru-RU") + " Мощи (+4 Отн.)!" + (rankedUp ? " ПОВЫШЕН РАНГ!" : ""));
    SL.ui.toast("🏋️ " + h.name + ": +" + gain.toLocaleString("ru-RU") + " Мощи!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  rewardGuildMember: function(hunterId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    if ((s.day - (o.bonusDay[hunterId] || -99)) < 3) {
      SL.ui.toast("Премию этому бойцу можно выдать раз в 3 дня!", "warn");
      return;
    }
    var h = SL.core.world.getHunterById(hunterId);
    if (!h || h.isDead) return;
    var cost = Math.max(60000, Math.round(((h.power || 100) * 35) / 1000) * 1000);
    if (s.won < cost) { SL.ui.toast("Нужно ₩" + cost.toLocaleString("ru-RU") + "!", "danger"); return; }
    s.won -= cost;
    o.bonusDay[hunterId] = s.day;
    if (SL.core.relations) SL.core.relations.addRel(hunterId, 12);
    s.guild.prestige = (s.guild.prestige || 0) + 25;
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.ui.toast("💰 " + h.name + ": +12 Отн. и +15% к силе в экспедициях (3 дн.)!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  runGuildTrainingCamp: function() {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    if ((s.day - (o.lastCampDay || -99)) < 3) {
      SL.ui.toast("Общие сборы доступны раз в 3 дня (осталось " + (3 - (s.day - o.lastCampDay)) + " дн.)!", "warn");
      return;
    }
    var roster = this.getRosterList(s);
    if (!roster.length) { SL.ui.toast("Сначала найми бойцов в гильдию!", "danger"); return; }
    var cost = Math.round((250000 + roster.length * 140000) * Math.max(0.6, 1 - (o.buildings.dojo || 0) * 0.08));
    if (s.won < cost) { SL.ui.toast("На общие сборы нужно ₩" + cost.toLocaleString("ru-RU") + "!", "danger"); return; }
    s.won -= cost;
    o.lastCampDay = s.day;
    var self = this, totalGain = 0;
    roster.forEach(function(h) {
      var g = Math.max(20, Math.round((h.power || 100) * 0.075));
      totalGain += g;
      if (SL.core.rankings) {
        var st = SL.core.rankings.getStateFor(s, h.id);
        st.powerDelta = (st.powerDelta || 0) + g;
        self.tryRankUpHunter(s, h.id);
      }
      if (SL.core.relations) SL.core.relations.addRel(h.id, 5);
    });
    s.guild.prestige = (s.guild.prestige || 0) + 60 + roster.length * 15;
    if (SL.core.audio) SL.core.audio.playSfx("level_up");
    SL.core.state.addLog("sys", "🔥 [ОБЩИЕ СБОРЫ ГИЛЬДИИ] Все " + roster.length + " бойцов усилены (+суммарно " + totalGain.toLocaleString("ru-RU") + " Мощи, +5 Отн. каждому)!");
    SL.ui.toast("🔥 Весь состав прокачан (+" + totalGain.toLocaleString("ru-RU") + " Мощи)!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // --- 3. ЕЖЕДНЕВНЫЕ КОНТРАКТЫ ГИЛЬДИИ ---
  generateDailyContracts: function(s) {
    if (!s || !s.guild) return;
    var o = s.guild.ops142;
    var roster = this.getRosterList(s);
    var self = this;
    var totP = 0;
    roster.forEach(function(h) { totP += self.getEffectiveMemberPower(s, h); });
    var baseScale = Math.max(1000, totP || (SL.core.state.getPersonalPowerRating ? SL.core.state.getPersonalPowerRating() : 1000));
    var diploM = 1 + ((o.buildings && o.buildings.diplo) || 0) * 0.12;

    var templates = [
      { ico: "🏢", title: "Охрана конвоя корпорации «Юджин»", kind: "combat", powK: 0.45, wonK: 1.0, goldK: 1.0, rep: 35, pres: 85 },
      { ico: "🌀", title: "Подряд Ассоциации: зачистка разлома", kind: "combat", powK: 0.72, wonK: 1.45, goldK: 1.4, rep: 55, pres: 135 },
      { ico: "💎", title: "Госзаказ на поставку Маг. камней",   kind: "supply", stones: Math.max(12, Math.round(12 + (s.guild.level || 1) * 14)), wonK: 1.25, goldK: 1.15, rep: 45, pres: 110 }
    ];

    o.contracts = templates.map(function(t, idx) {
      var reqP = t.kind === "combat" ? Math.max(400, Math.round(baseScale * t.powK)) : 0;
      var rw = Math.round(((420000 + baseScale * 85) * t.wonK * diploM) / 1000) * 1000;
      var rg = Math.round((320 + Math.sqrt(baseScale) * 28) * t.goldK * diploM);
      return {
        id: "gct_" + s.day + "_" + idx,
        ico: t.ico, title: t.title, kind: t.kind,
        reqPower: reqP, reqStones: t.stones || 0,
        rewardWon: rw, rewardGold: rg,
        rewardRep: Math.round(t.rep * diploM),
        rewardPrestige: Math.round(t.pres * diploM),
        done: false
      };
    });
    o.contractsDay = s.day;
  },

  completeGuildContract: function(contractId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Контракты Гильдии")) return;
    var o = this.ensureFields(s);
    var ct = o.contracts.find(function(x) { return x.id === contractId; });
    if (!ct || ct.done) return;

    if (ct.kind === "supply") {
      if (s.stones < ct.reqStones) {
        SL.ui.toast("Нужно " + ct.reqStones + " маг. камней!", "danger");
        return;
      }
      s.stones -= ct.reqStones;
    } else {
      var busy = this.getBusyMemberMap(s);
      var self = this;
      var free = this.getRosterList(s).filter(function(h) { return !busy[h.id] && !(h.injuredDays > 0); });
      var freePow = 0;
      free.forEach(function(h) { freePow += self.getEffectiveMemberPower(s, h); });
      if (freePow < ct.reqPower) {
        SL.ui.toast("Свободных сил гильдии мало (" + freePow.toLocaleString("ru-RU") + " / " + ct.reqPower.toLocaleString("ru-RU") + ")! Прокачай бойцов или дождись экспедиции.", "danger");
        return;
      }
    }

    ct.done = true;
    o.contractsDone = (o.contractsDone || 0) + 1;
    s.won += ct.rewardWon;
    s.gold += ct.rewardGold;
    SL.core.state.addReputation(ct.rewardRep);
    s.guild.prestige = (s.guild.prestige || 0) + ct.rewardPrestige;
    if (SL.core.audio) SL.core.audio.playSfx("coin");
    SL.core.state.addLog("good", "📜 [КОНТРАКТ ГИЛЬДИИ] «" + ct.title + "» выполнен: +₩" + ct.rewardWon.toLocaleString("ru-RU") + ", +" + ct.rewardGold.toLocaleString("ru-RU") + " 🪙, +" + ct.rewardPrestige + " Престижа!");
    SL.ui.toast("📜 Контракт выполнен! +" + ct.rewardGold.toLocaleString("ru-RU") + " 🪙, +" + ct.rewardPrestige + " Престижа!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // --- 4. ИНФРАСТРУКТУРА ШТАБА (4 ЗДАНИЯ) ---
  getBuildingCost: function(bDef, curLv) {
    var mult = Math.pow(1.65, curLv);
    return {
      won: Math.round((bDef.baseWon * mult) / 10000) * 10000,
      gold: Math.round(bDef.baseGold * mult)
    };
  },

  upgradeBuilding: function(key) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    var bDef = this.BUILDINGS.find(function(b) { return b.key === key; });
    if (!bDef) return;
    var curLv = o.buildings[key] || 0;
    if (curLv >= bDef.maxLv) { SL.ui.toast("Максимальный уровень здания!", "gold"); return; }
    var cost = this.getBuildingCost(bDef, curLv);
    if (s.won < cost.won || s.gold < cost.gold) {
      SL.ui.toast("Нужно ₩" + cost.won.toLocaleString("ru-RU") + " и " + cost.gold.toLocaleString("ru-RU") + " 🪙!", "danger");
      return;
    }
    s.won -= cost.won;
    s.gold -= cost.gold;
    o.buildings[key] = curLv + 1;
    s.guild.prestige = (s.guild.prestige || 0) + 180 * (curLv + 1);
    SL.core.state.recalcDerived(false);
    if (SL.core.audio) SL.core.audio.playSfx("level_up");
    SL.core.state.addLog("sys", "🏗️ [ШТАБ ГИЛЬДИИ] " + bDef.ico + " «" + bDef.name + "» улучшен до Ур." + (curLv + 1) + "!");
    SL.ui.toast("🏗️ " + bDef.name + " → Ур." + (curLv + 1) + "!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // --- 5. ДИПЛОМАТИЯ И СОВМЕСТНЫЕ РЕЙДЫ СОЮЗНИКОВ ---
  getMaxAllies: function(s) {
    var o = this.ensureFields(s);
    var dlv = (o && o.buildings) ? (o.buildings.diplo || 0) : 0;
    return Math.min(3, 1 + Math.floor(dlv / 2));
  },

  toggleGuildAlly: function(guildId) {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    var idx = o.allies.indexOf(guildId);
    if (idx !== -1) {
      o.allies.splice(idx, 1);
      SL.ui.toast("Союзный пакт расторгнут.");
    } else {
      var maxA = this.getMaxAllies(s);
      if (o.allies.length >= maxA) {
        SL.ui.toast("Лимит союзов (" + maxA + ")! Улучши Дипломатический Штаб.", "danger");
        return;
      }
      var rel = SL.core.guilds ? SL.core.guilds.getRelation(guildId) : 0;
      if (rel < 25) { SL.ui.toast("Для союза нужны отношения с гильдией ≥ 25!", "danger"); return; }
      o.allies.push(guildId);
      s.guild.prestige = (s.guild.prestige || 0) + 120;
      SL.ui.toast("🤝 Союзный пакт подписан (+120 Престижа)!", "gold");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  runJointAlliedRaid: function() {
    var s = SL.core.state.run; if (!s || !s.guild) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Совместный Рейд")) return;
    var o = this.ensureFields(s);
    if (!o.allies.length) { SL.ui.toast("Сначала подпиши союз хотя бы с 1 гильдией!", "danger"); return; }
    if ((s.day - (o.lastJointRaidDay || -99)) < 2) {
      SL.ui.toast("Совместный рейд доступен раз в 2 дня!", "warn");
      return;
    }
    o.lastJointRaidDay = s.day;
    var cnt = o.allies.length;
    var gLv = s.guild.level || 1;
    var rWon = Math.round((1200000 + gLv * 550000) * (1 + (cnt - 1) * 0.45));
    var rGold = Math.round((1800 + gLv * 900) * (1 + (cnt - 1) * 0.45));
    var rCrys = 12 + cnt * 6 + gLv * 2;
    var rPres = 220 + cnt * 110;
    s.won += rWon; s.gold += rGold;
    if (SL.core.balance130) { SL.core.balance130.ensureFields(s); s.bal130.reforgeCrystals += rCrys; }
    s.guild.prestige = (s.guild.prestige || 0) + rPres;
    SL.core.state.addReputation(65 + cnt * 25);
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.core.state.addLog("sys", "🤝 [СОВМЕСТНЫЙ РЕЙД СОЮЗА] " + cnt + " союзн. гильдий провели крупную зачистку: +₩" + rWon.toLocaleString("ru-RU") + ", +" + rGold.toLocaleString("ru-RU") + " 🪙, +" + rCrys + " 💎, +" + rPres + " Престижа!");
    SL.ui.toast("🤝 Совместный рейд: +" + rGold.toLocaleString("ru-RU") + " 🪙, +" + rCrys + " 💎!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // --- ЕЖЕДНЕВНЫЙ ТИК ГИЛЬДИИ ---
  tickDailyGuildLife: function(s) {
    if (!s || !s.guild) return;
    var o = this.ensureFields(s);
    this.resolveReadyExpeditions(s);
    if ((o.buildings.lab || 0) > 0 && SL.core.balance130) {
      SL.core.balance130.ensureFields(s);
      s.bal130.reforgeCrystals += o.buildings.lab * 2;
    }
    this.generateDailyContracts(s);
  },

  // --- РЕНДЕР ОБНОВЛЁННОГО ИНТЕРФЕЙСА «👑 ТВОЯ ГИЛЬДИЯ 2.0» ---
  renderOwnGuildV2: function(s) {
    var g = s.guild;
    var o = this.ensureFields(s);
    var cap = SL.core.myGuild.getOwnGuildCapacity(s);
    var roster = this.getRosterList(s);
    var busyMap = this.getBusyMemberMap(s);
    var self = this;

    var readyExpCnt = o.expeditions.filter(function(x) { return x.status === "ready"; }).length;
    var activeExpCnt = o.expeditions.filter(function(x) { return x.status === "active"; }).length;
    var openCtCnt = o.contracts.filter(function(x) { return !x.done; }).length;
    var totalGuildPow = this.getTotalGuildPower(s);

    var viceBonus = g.viceId ? 1.10 : 1.0;
    var gIncome = Math.round((g.level * 145000 + (g.members + roster.length) * 32000) * viceBonus);
    var gCost = g.level * 90000;
    var upgCost = g.level * 1800000;
    var recCost = 85000 + g.level * 45000;

    var subTabs = [
      { id: "overview",    lbl: "🏛️ Штаб" },
      { id: "expeditions", lbl: "🧭 Экспедиции" + (readyExpCnt ? " (📦" + readyExpCnt + ")" : (activeExpCnt ? " (" + activeExpCnt + ")" : "")) },
      { id: "contracts",   lbl: "📜 Контракты (" + openCtCnt + ")" },
      { id: "training",    lbl: "🏋️ Состав (" + roster.length + "/" + cap + ")" },
      { id: "hq",          lbl: "🏗️ Здания и Союзы" }
    ].map(function(t) {
      return '<button class="chip ' + (o.subTab === t.id ? "active" : "") + '" onclick="SL.core.guildLife142.setSubTab(\'' + t.id + '\')">' + t.lbl + '</button>';
    }).join("");

    var bodyHtml = "";

    if (o.subTab === "overview") {
      var readyBanner = readyExpCnt > 0
        ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.guildLife142.setSubTab(\'expeditions\')">📦 Экспедиция вернулась с добычей (' + readyExpCnt + ') — Забрать!</button>'
        : '';
      bodyHtml = readyBanner +
        '<div class="card stack" style="font-size:12px;">' +
          '<div class="row-between"><span class="txt-dim">Глава:</span><b>' + s.name + ' [' + s.rank + '-ранг]</b></div>' +
          '<div class="row-between"><span class="txt-dim">Штат / Рейдеры:</span><b>' + roster.length + '/' + cap + ' именных • ' + g.members + ' всего</b></div>' +
          '<div class="row-between"><span class="txt-dim">Мощь Гильдии / Престиж:</span><b class="txt-accent">' + totalGuildPow.toLocaleString("ru-RU") + ' • Престиж ' + (g.prestige || 0).toLocaleString("ru-RU") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Баланс / Экспедиций / Контрактов:</span><span><b class="txt-success">+' + Math.round(gIncome / 1000) + 'к</b>/<b class="txt-danger">-' + Math.round(gCost / 1000) + 'к</b> • ' + (o.expeditionsDone || 0) + ' / ' + (o.contractsDone || 0) + '</span></div>' +
          '<div class="row-between"><span class="txt-dim">Здания Штаба (П/Л/М/Д):</span><b class="txt-gold">Ур. ' + (o.buildings.dojo || 0) + ' / ' + (o.buildings.lab || 0) + ' / ' + (o.buildings.clinic || 0) + ' / ' + (o.buildings.diplo || 0) + '</b></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" style="padding:8px;font-size:11.5px;" onclick="SL.core.guildLife142.setSubTab(\'expeditions\')">🧭 Послать отряд во Врата</button>' +
          '<button class="btn btn-gold" style="padding:8px;font-size:11.5px;" onclick="SL.core.guildLife142.setSubTab(\'contracts\')">📜 Контракты (' + openCtCnt + ')</button>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" style="padding:7px;font-size:11px;" onclick="SL.core.myGuild.openOwnRecruitModal()">🤝 Пригласить именного</button>' +
          '<button class="btn btn-gold" style="padding:7px;font-size:11px;" ' + (s.won < recCost || roster.length >= cap ? "disabled" : "") + ' onclick="SL.core.myGuild.hireGenericGuildRecruit()">+ Нанять рядового (' + Math.round(recCost / 1000) + 'к)</button>' +
        '</div>' +
        '<button class="btn btn-violet" ' + (s.won < upgCost ? "disabled" : "") + ' onclick="SL.core.world.upgradeGuild()">⬆ Улучшить штаб до Ур.' + (g.level + 1) + ' (' + (upgCost / 1000000).toFixed(1) + 'М ₩ • +4 слота и слот экспедиций)</button>' +
        '<button class="btn btn-ghost" style="font-size:11px;" onclick="SL.core.myGuild.confirmDisbandOwn()">Распустить гильдию</button>';

    } else if (o.subTab === "expeditions") {
      var maxAct = 1 + Math.floor((g.level || 1) / 2);
      var readyCards = o.expeditions.filter(function(x) { return x.status === "ready"; }).map(function(ex) {
        var r = ex.result || {};
        return '<div class="card card-violet stack" style="border-color:var(--gold);">' +
          '<div class="row-between"><b>📦 ' + ex.title + ' [' + ex.rank + ']</b><span class="pill ' + (r.success ? "pill-gold" : "pill-danger") + '">' + (r.success ? "✔ УСПЕХ" : "⚠ ОТХОД") + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Отряд: ' + (ex.memberNames || []).join(", ") + '</div>' +
          '<div style="font-size:11.5px;color:#6ee7b7;">+₩' + (r.won || 0).toLocaleString("ru-RU") + ' • +' + (r.gold || 0).toLocaleString("ru-RU") + ' 🪙 • +' + (r.stones || 0) + ' камн. • +' + (r.crys || 0) + ' 💎' + (r.ess ? (' • +' + r.ess + ' ✦') : '') + (r.box ? ' • +1 🎁 Лут-бокс!' : '') + '</div>' +
          '<button class="btn btn-gold" onclick="SL.core.guildLife142.claimExpedition(\'' + ex.id + '\')">📦 Забрать добычу (+' + (r.prestige || 0) + ' Престижа)</button>' +
        '</div>';
      }).join("");

      var activeCards = o.expeditions.filter(function(x) { return x.status === "active"; }).map(function(ex) {
        var left = Math.max(1, ex.endDay - s.day);
        return '<div class="card stack" style="border-color:var(--accent);">' +
          '<div class="row-between"><b>🧭 ' + ex.title + ' [' + ex.rank + ']</b><span class="pill">⏳ ' + left + ' дн.</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Бойцы: ' + (ex.memberNames || []).join(", ") + ' • Шанс успеха: <b>' + ex.winChance + '%</b></div>' +
        '</div>';
      }).join("");

      var selPow = 0;
      var memberChips = !roster.length
        ? '<div class="txt-dim" style="font-size:11.5px;">Нет бойцов в гильдии — найми их во вкладке «Штаб»!</div>'
        : roster.map(function(h) {
          var isBusy = !!busyMap[h.id];
          var isInj = (h.injuredDays || 0) > 0;
          var isSel = !isBusy && !isInj && o.selectedMembers.indexOf(h.id) !== -1;
          var p = self.getEffectiveMemberPower(s, h);
          if (isSel) selPow += p;
          return '<button class="chip ' + (isSel ? "active" : "") + '" ' + (isBusy || isInj ? "disabled" : "") + ' onclick="SL.core.guildLife142.toggleExpMember(\'' + h.id + '\')">' +
            (isBusy ? "🧭 " : (isInj ? "🩹 " : (isSel ? "✔ " : ""))) + '[' + (h.officialRank || h.rank) + '] ' + h.name + ' (' + p.toLocaleString("ru-RU") + ')' +
          '</button>';
        }).join("");

      var tierCards = this.EXPEDITION_TIERS.map(function(t) {
        var ch = selPow > 0 ? Math.max(15, Math.min(97, Math.round((selPow / t.reqPow) * 78 + (g.viceId ? 6 : 0)))) : 0;
        return '<div class="card stack" style="gap:5px;">' +
          '<div class="row-between"><div><span class="rank-badge rank-' + t.rank + '">' + t.rank + '</span> <b>' + t.title + '</b></div><span class="pill">' + t.days + ' дн.</span></div>' +
          '<div class="row-between txt-dim" style="font-size:11px;"><span>Рек. мощь отряда: <b>' + t.reqPow.toLocaleString("ru-RU") + '</b></span><span>Шанс: <b class="' + (ch >= 75 ? "txt-success" : (ch >= 45 ? "txt-gold" : "txt-danger")) + '">' + ch + '%</b></span></div>' +
          '<div style="font-size:11px;color:#cbd5e1;">Награда: ~₩' + (t.won / 1000000).toFixed(1) + 'М • ' + t.gold.toLocaleString("ru-RU") + ' 🪙 • ' + t.stones + ' камн. • ' + t.crys + ' 💎' + (t.ess ? (' • ' + t.ess + ' ✦') : '') + ' • 🎁' + Math.round(t.boxChance * 100) + '%</div>' +
          '<button class="btn ' + (selPow > 0 ? "btn-primary" : "btn-ghost") + '" style="padding:6px;font-size:11.5px;" ' + (selPow <= 0 || activeExpCnt >= maxAct ? "disabled" : "") + ' onclick="SL.core.guildLife142.launchExpedition(\'' + t.id + '\')">🚀 Отправить отряд (' + o.selectedMembers.length + '/4)</button>' +
        '</div>';
      }).join("");

      bodyHtml = readyCards + activeCards +
        '<div class="card stack" style="gap:6px;">' +
          '<div class="row-between"><b>Выбор отряда (' + o.selectedMembers.length + '/4 • Мощь ' + selPow.toLocaleString("ru-RU") + ')</b><button class="btn btn-gold" style="width:auto;padding:4px 8px;font-size:10.5px;" onclick="SL.core.guildLife142.autoPickExpSquad()">⚡ Топ-4</button></div>' +
          '<div class="txt-dim" style="font-size:10.5px;">Активных экспедиций: ' + activeExpCnt + '/' + maxAct + ' • В случае успеха бойцы сами растут в силе!</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + memberChips + '</div>' +
        '</div>' + tierCards;

    } else if (o.subTab === "contracts") {
      var freePowC = 0;
      roster.forEach(function(h) { if (!busyMap[h.id] && !(h.injuredDays > 0)) freePowC += self.getEffectiveMemberPower(s, h); });
      var ctHtml = o.contracts.map(function(ct) {
        var canDo = !ct.done && (ct.kind === "supply" ? s.stones >= ct.reqStones : freePowC >= ct.reqPower);
        return '<div class="card stack" style="gap:5px;' + (ct.done ? 'opacity:0.55;' : '') + '">' +
          '<div class="row-between"><b>' + ct.ico + ' ' + ct.title + '</b><span class="pill ' + (ct.done ? "pill-gold" : "") + '">' + (ct.done ? "✔ ВЫПОЛНЕНО" : (ct.kind === "supply" ? "💎 Снабжение" : "⚔️ Силовой")) + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + (ct.kind === "supply" ? ("Требуется: " + ct.reqStones + " маг. камней (у тебя " + s.stones + ")") : ("Нужна свободная мощь состава: " + ct.reqPower.toLocaleString("ru-RU") + " (свободно " + freePowC.toLocaleString("ru-RU") + ")")) + '</div>' +
          '<div style="font-size:11.5px;color:#6ee7b7;">+₩' + ct.rewardWon.toLocaleString("ru-RU") + ' • +' + ct.rewardGold.toLocaleString("ru-RU") + ' 🪙 • +' + ct.rewardRep + ' Реп. • +' + ct.rewardPrestige + ' Престижа</div>' +
          '<button class="btn ' + (canDo ? "btn-gold" : "btn-ghost") + '" style="padding:6px;font-size:11.5px;" ' + (canDo ? "" : "disabled") + ' onclick="SL.core.guildLife142.completeGuildContract(\'' + ct.id + '\')">' + (ct.done ? "Выполнено сегодня" : "Выполнить контракт") + '</button>' +
        '</div>';
      }).join("");
      bodyHtml = '<div class="txt-dim" style="font-size:11.5px;">Ежедневные заказы для твоей гильдии (обновляются каждое утро). Поднимают Престиж и место в топе 32 гильдий!</div>' + ctHtml;

    } else if (o.subTab === "training") {
      var campCd = Math.max(0, 3 - (s.day - (o.lastCampDay || -99)));
      var campCost = Math.round((250000 + roster.length * 140000) * Math.max(0.6, 1 - (o.buildings.dojo || 0) * 0.08));
      var campBtn = '<button class="btn ' + (campCd === 0 && roster.length > 0 ? "btn-gold" : "btn-ghost") + '" ' + (campCd > 0 || !roster.length || s.won < campCost ? "disabled" : "") + ' onclick="SL.core.guildLife142.runGuildTrainingCamp()">' +
        (campCd > 0 ? ("🔥 Общие сборы (через " + campCd + " дн.)") : ("🔥 Общие сборы всего состава (-₩" + Math.round(campCost / 1000) + "к • +7.5% Мощи всем)")) +
      '</button>';

      var cards = !roster.length
        ? '<div class="card txt-dim" style="font-size:11.5px;">В штате пока никого нет — пригласи охотников или найми рейдеров!</div>'
        : roster.map(function(h) {
          var isVice = g.viceId === h.id, isScout = g.scoutId === h.id;
          var isBusy = !!busyMap[h.id];
          var trDone = o.trainedToday[h.id] === s.day;
          var bonCd = Math.max(0, 3 - (s.day - (o.bonusDay[h.id] || -99)));
          var trCost = self.getTrainCost(s, h);
          var bonCost = Math.max(60000, Math.round(((h.power || 100) * 35) / 1000) * 1000);
          var effP = self.getEffectiveMemberPower(s, h);
          var rk = h.officialRank || h.rank;
          var nxtRk = self.RANK_UP_NEXT[rk];
          var rkHint = nxtRk ? (' • До ' + nxtRk.next + ': ' + Math.max(0, nxtRk.power - (h.power || 0)).toLocaleString("ru-RU")) : ' • MAX ранг';
          return '<div class="card stack" style="gap:5px;">' +
            '<div class="row-between"><div style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + h.id + '\')"><span class="rank-badge rank-' + rk + '">' + rk + '</span> <b>' + h.name + '</b> ' + (isVice ? '<span class="pill pill-gold">👑 Зам</span>' : (isScout ? '<span class="pill pill-violet">👁 Разведка</span>' : '<span class="pill">' + h.role + '</span>')) + '</div><span class="txt-accent" style="font-size:11px;">⚡ ' + effP.toLocaleString("ru-RU") + '</span></div>' +
            '<div class="txt-dim" style="font-size:10.5px;">' + (isBusy ? ('🧭 В экспедиции: ' + busyMap[h.id]) : (h.injuredDays > 0 ? ('🩹 В госпитале (' + h.injuredDays + ' дн.)') : ('Свободен • Отн. ' + (SL.core.relations ? SL.core.relations.getRel(h.id) : 0)))) + rkHint + '</div>' +
            '<div class="grid-2">' +
              '<button class="btn ' + (trDone ? "btn-ghost" : "btn-primary") + '" style="padding:5px;font-size:10.5px;" ' + (trDone || s.won < trCost.won || s.gold < trCost.gold ? "disabled" : "") + ' onclick="SL.core.guildLife142.trainGuildMember(\'' + h.id + '\')">' + (trDone ? "✔ Тренирован" : ("🏋️ Тренировать (" + Math.round(trCost.won / 1000) + "к₩+" + trCost.gold + "🪙)")) + '</button>' +
              '<button class="btn ' + (bonCd > 0 ? "btn-ghost" : "btn-gold") + '" style="padding:5px;font-size:10.5px;" ' + (bonCd > 0 || s.won < bonCost ? "disabled" : "") + ' onclick="SL.core.guildLife142.rewardGuildMember(\'' + h.id + '\')">' + (bonCd > 0 ? ("💰 Бафф (" + bonCd + "д)") : ("💰 Премия (" + Math.round(bonCost / 1000) + "к₩)")) + '</button>' +
            '</div>' +
            '<div class="grid-2">' +
              '<button class="btn ' + (isVice ? "btn-gold" : "btn-ghost") + '" style="padding:4px;font-size:10px;" onclick="SL.core.myGuild.setOfficer(\'vice\',\'' + h.id + '\')">' + (isVice ? "✔ Зам (+10% дох., +6% эксп.)" : "Назначить Замом") + '</button>' +
              '<button class="btn ' + (isScout ? "btn-violet" : "btn-ghost") + '" style="padding:4px;font-size:10px;" onclick="SL.core.myGuild.setOfficer(\'scout\',\'' + h.id + '\')">' + (isScout ? "✔ Разведка (+12% 🪙)" : "Начальник разведки") + '</button>' +
            '</div>' +
          '</div>';
        }).join("");
      bodyHtml = campBtn + cards;

    } else if (o.subTab === "hq") {
      var bCards = this.BUILDINGS.map(function(b) {
        var lv = o.buildings[b.key] || 0;
        var c = self.getBuildingCost(b, lv);
        var isMax = lv >= b.maxLv;
        return '<div class="card stack" style="gap:5px;">' +
          '<div class="row-between"><b>' + b.ico + ' ' + b.name + '</b><span class="pill pill-gold">Ур. ' + lv + '/' + b.maxLv + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + b.desc + '</div>' +
          '<button class="btn ' + (isMax ? "btn-ghost" : "btn-violet") + '" style="padding:6px;font-size:11px;" ' + (isMax || s.won < c.won || s.gold < c.gold ? "disabled" : "") + ' onclick="SL.core.guildLife142.upgradeBuilding(\'' + b.key + '\')">' +
            (isMax ? "✔ Максимальный уровень" : ("⬆ Улучшить (₩" + (c.won / 1000000).toFixed(2) + "М + " + c.gold.toLocaleString("ru-RU") + " 🪙)")) +
          '</button>' +
        '</div>';
      }).join("");

      var maxAllies = this.getMaxAllies(s);
      var jointCd = Math.max(0, 2 - (s.day - (o.lastJointRaidDay || -99)));
      var allG = [].concat(SL.data.koreanGuilds || [], SL.data.worldGuilds || []);
      var allyCandidates = allG.map(function(gg) {
        var rel = SL.core.guilds ? SL.core.guilds.getRelation(gg.id) : 0;
        var isAlly = o.allies.indexOf(gg.id) !== -1;
        return { g: gg, rel: rel, isAlly: isAlly };
      }).sort(function(a, b) { return (b.isAlly ? 1 : 0) - (a.isAlly ? 1 : 0) || b.rel - a.rel; }).slice(0, 6);

      var allyRows = allyCandidates.map(function(x) {
        return '<div class="row-between" style="font-size:11.5px;padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.12);">' +
          '<span>' + (x.g.flag || '🇰🇷') + ' <b>' + x.g.name + '</b> <span class="txt-dim">(Отн. ' + x.rel + ')</span></span>' +
          '<button class="btn ' + (x.isAlly ? "btn-gold" : "btn-primary") + '" style="width:auto;padding:4px 8px;font-size:10.5px;" ' + (!x.isAlly && (x.rel < 25 || o.allies.length >= maxAllies) ? "disabled" : "") + ' onclick="SL.core.guildLife142.toggleGuildAlly(\'' + x.g.id + '\')">' + (x.isAlly ? "🤝 Союзник" : "Пакт (Отн.25+)") + '</button>' +
        '</div>';
      }).join("");

      bodyHtml = '<div style="font-size:12.5px;font-weight:800;color:#c084fc;">🏗️ Инфраструктура Штаба Гильдии</div>' + bCards +
        '<div class="card stack" style="gap:6px;border-color:rgba(56,189,248,0.45);">' +
          '<div class="row-between"><b>🤝 Союзы Гильдий (' + o.allies.length + '/' + maxAllies + ')</b></div>' +
          '<button class="btn ' + (o.allies.length > 0 && jointCd === 0 ? "btn-gold" : "btn-ghost") + '" ' + (!o.allies.length || jointCd > 0 ? "disabled" : "") + ' onclick="SL.core.guildLife142.runJointAlliedRaid()">' +
            (jointCd > 0 ? ("🤝 Совместный Рейд Союза (через " + jointCd + " дн.)") : "🤝 Запустить Совместный Рейд Союза (раз в 2 дн.)") +
          '</button>' +
          allyRows +
        '</div>';
    }

    return '<div class="sys-panel pad stack" style="border-color:var(--gold);">' +
      '<div class="sys-title"><span class="txt-gold">[ 👑 ТВОЯ ГИЛЬДИЯ: ' + g.name + ' ]</span><span class="pill pill-gold">Ур.' + g.level + '</span></div>' +
      '<div class="chip-row">' + subTabs + '</div>' +
      bodyHtml +
    '</div>';
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ЭТАПА 3 (v1.4.2) В ДВИЖОК
// ==========================================
(function() {
  // 3а. Синхронизация порогов повышения ранга NPC в rankings.js с кривой v1.4.1
  if (SL.core.rankings && SL.core.rankings.RANK_UP_THRESHOLDS) {
    SL.core.rankings.RANK_UP_THRESHOLDS = {
      E: { next: "D",  power: 210 },
      D: { next: "C",  power: 520 },
      C: { next: "B",  power: 1150 },
      B: { next: "A",  power: 2400 },
      A: { next: "S",  power: 5000 },
      S: { next: "SS", power: 10500 }
    };
  }

  // 3б. Масштабирование новых рекрутов гильдии (hireGenericGuildRecruit / createReplacementHunter) под баланс v1.4.1
  if (SL.core.myGuild && SL.core.myGuild.createReplacementHunter) {
    var origCreateRep142 = SL.core.myGuild.createReplacementHunter;
    var scale142 = {
      E: { pow: 1.0,  hp: 1.35, atk: 1.15, def: 1.2 },
      D: { pow: 1.15, hp: 2.1,  atk: 1.4,  def: 1.5 },
      C: { pow: 1.3,  hp: 3.6,  atk: 1.8,  def: 2.0 },
      B: { pow: 1.45, hp: 5.8,  atk: 2.4,  def: 2.7 },
      A: { pow: 1.65, hp: 8.5,  atk: 3.2,  def: 3.6 },
      S: { pow: 1.85, hp: 11.5, atk: 4.2,  def: 4.8 }
    };
    SL.core.myGuild.createReplacementHunter = function(region, rank, guildName, refPower, customSuffix) {
      var h = origCreateRep142.call(this, region, rank, guildName, refPower, customSuffix);
      if (h && !h._scaled141) {
        var m = scale142[h.rank] || scale142.C;
        if (!refPower) h.power = Math.round((h.power || 100) * m.pow);
        h.hp = Math.round((h.hp || 100) * m.hp);
        h.atk = Math.round((h.atk || 20) * m.atk);
        h.def = Math.round((h.def || 10) * m.def);
        h._scaled141 = true;
      }
      return h;
    };
  }

  // 3в. Счётчик зачисток Врат по рангам при победе над боссом обычных Врат
  var origVic142 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, g = s ? s.currentGate : null;
    var isNormalGateBoss = !!(s && c && g && c.mode === "gate" && c.isBoss && !g.isSoloInstance && !c.isMonarch && !c.isRift130 && !c.isPantheon130 && !c.isOuterRift130 && !c.isAuction130 && !c.isBounty130);
    var gateRank = isNormalGateBoss ? g.rank : null;
    var ret = origVic142.call(this);
    if (isNormalGateBoss && gateRank && s) {
      SL.core.gateSkip142.ensureFields(s);
      s.gatesClearedByRank[gateRank] = (s.gatesClearedByRank[gateRank] || 0) + 1;
      if (s.gatesClearedByRank[gateRank] === SL.core.gateSkip142.SKIP_NEED) {
        SL.core.state.addLog("sys", "⚡ [МАСТЕРСТВО ВРАТ!] Ты прошёл " + SL.core.gateSkip142.SKIP_NEED + " Врат " + gateRank + "-ранга — теперь открыт МГНОВЕННЫЙ СКИП для " + gateRank + "-Врат!");
        SL.ui.toast("⚡ ОТКРЫТ СКИП ВРАТ " + gateRank + "-РАНГА!", "gold");
      }
    }
    return ret;
  };

  // 3г. Интеграция кнопки «⚡ Скип» и полосы мастерства во вкладку 🌀 Врата (tabGates) и Лобби Врат
  if (SL.ui && SL.ui.tabGates) {
    var origTabGates142 = SL.ui.tabGates;
    SL.ui.tabGates = function() {
      var html = origTabGates142.call(this);
      var s = SL.core.state.run;
      if (!s) return html;
      SL.core.gateSkip142.ensureFields(s);

      // Вставляем полосу мастерства скипа сразу под панелью инструментов Врат
      var strip = SL.core.gateSkip142.renderMasteryStrip(s);
      var firstGatePos = html.indexOf('<div class="gate-card-v2');
      if (firstGatePos !== -1) {
        html = html.slice(0, firstGatePos) + strip + html.slice(firstGatePos);
      } else {
        html = html + strip;
      }

      // На каждой карточке Врат добавляем кнопку «⚡ Скип» (или бейдж X/10)
      (s.activeGates || []).forEach(function(g) {
        if (!g || g.isCrisis) return;
        var marker = "SL.core.raid.openLobby('" + g.id + "')";
        var idx = html.indexOf(marker);
        if (idx === -1) return;
        var btnEnd = html.indexOf("</button>", idx);
        if (btnEnd === -1) return;
        var chk = SL.core.gateSkip142.canSkipGate(s, g);
        var cl = SL.core.gateSkip142.getClearsForRank(s, g.rank);
        var addHtml = chk.ok
          ? '<button class="btn btn-gold" style="margin-top:5px;padding:7px;font-size:12px;" onclick="SL.core.gateSkip142.skipGate(\'' + g.id + '\')">⚡ МГНОВЕННЫЙ СКИП ВРАТ (' + cl + ' зачисток)</button>'
          : '<div class="txt-dim" style="font-size:10.5px;text-align:center;margin-top:3px;">⚡ Скип ' + g.rank + '-ранга: <b>' + cl + '/' + SL.core.gateSkip142.SKIP_NEED + '</b> зачисток</div>';
        // Вставляем после закрытия блока действий карточки
        var cardNext = html.indexOf('<div class="gate-card-v2', btnEnd);
        var insertPos = html.lastIndexOf('</div>', cardNext === -1 ? html.length : cardNext);
        if (insertPos > btnEnd) {
          html = html.slice(0, insertPos) + addHtml + html.slice(insertPos);
        }
      });
      return html;
    };
  }

  if (SL.core.raid && SL.core.raid.viewLobby) {
    var origViewLob142 = SL.core.raid.viewLobby;
    SL.core.raid.viewLobby = function() {
      var html = origViewLob142.call(this);
      var s = SL.core.state.run, lb = this.lobby;
      if (!s || !lb || !html || typeof html !== "string") return html;
      var g = (s.activeGates || []).find(function(x) { return x.id === lb.gateId; });
      if (g && SL.core.gateSkip142.canSkipGate(s, g).ok) {
        var skipBtn = '<button class="btn btn-gold" style="margin-top:6px;" onclick="SL.core.gateSkip142.skipGate(\'' + g.id + '\')">⚡ МГНОВЕННЫЙ СКИП ЭТИХ ВРАТ (без боя!)</button>';
        var anchor = 'onclick="SL.core.raid.enterGate()"';
        var pos = html.indexOf(anchor);
        if (pos !== -1) {
          var endB = html.indexOf('</button>', pos);
          if (endB !== -1) html = html.slice(0, endB + 9) + skipBtn + html.slice(endB + 9);
        }
      }
      return html;
    };
  }

  // 3д. Подключаем интерфейс «Моя Гильдия 2.0» в SL.core.myGuild.renderMyGuildTab!
  if (SL.core.myGuild && SL.core.myGuild.renderMyGuildTab) {
    var origRenderMG142 = SL.core.myGuild.renderMyGuildTab;
    SL.core.myGuild.renderMyGuildTab = function() {
      var s = SL.core.state.run;
      if (s && s.guild) {
        this.ensureFields(s);
        return SL.core.guildLife142.renderOwnGuildV2(s);
      }
      return origRenderMG142.call(this);
    };
  }

  // 3е. Пассивные бонусы Медцентра Гильдии (+4% ОЗ и Маны за уровень) в getPassiveTotals
  var origPass142 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass142.call(this);
    var s = this.run;
    if (s && s.guild && s.guild.ops142 && s.guild.ops142.buildings && p) {
      var clLv = s.guild.ops142.buildings.clinic || 0;
      if (clLv > 0) {
        p.hpPct = (p.hpPct || 0) + clLv * 4;
        p.mpPct = (p.mpPct || 0) + clLv * 4;
      }
    }
    return p;
  };

  // 3ж. Ежедневный тик экспедиций, лаборатории и контрактов + миграция + v1.4.2
  var origNewDay142 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var ret = origNewDay142.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.state.screen !== "defeat") {
      SL.core.guildLife142.tickDailyGuildLife(s);
    }
    return ret;
  };

  var origMig142 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig142.call(this, raw);
    if (s) {
      SL.core.gateSkip142.ensureFields(s);
      if (s.guild) SL.core.guildLife142.ensureFields(s);
      s.version = "1.4.2";
    }
    return s;
  };
  if (SL.core && SL.core.state) SL.core.state.VERSION = "1.4.2";

  if (SL.ui && SL.ui.viewTitle) {
    var origTitle142 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle142.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.4.2 (Этап 3/5) • Автоскип Врат (>10 зачисток) и Живая Моя Гильдия 2.0"
      );
    };
  }
})();
