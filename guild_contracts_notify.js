window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v0.7.5):
// 1. ГЛУБОКАЯ СИСТЕМА ГИЛЬДИЙ:
//    - Контракт минимум от 25 дней (25 / 45 / 75 дней, уйти раньше нельзя!)
//    - Обязательный рейд раз в 3 дня с ПОЛНЫМ сформированным отрядом гильдии (8/8)
//    - Штраф 500 000 ₩ за неявку на обязательный рейд!
//    - 5-уровневая лестница зарплат (Новичок → Рядовой → Старший → Офицер → Капитан отряда),
//      сильно зависящая от уровня/ранга гильдии (в слабых платят мало!)
// 2. АНИМИРОВАННАЯ СИСТЕМА УВЕДОМЛЕНИЙ (🔔 ЦЕНТР УВЕДОМЛЕНИЙ +
//    ВЫЕЗЖАЮЩИЕ АНИМИРОВАННЫЕ БАННЕРЫ ПО ВСЕМ ВАЖНЫМ СОБЫТИЯМ)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.5";
}

// ==========================================
// 1. АНИМИРОВАННЫЙ ЦЕНТР УВЕДОМЛЕНИЙ (SL.core.notify)
// ==========================================
SL.core.notify = {
  _filter: "all", // all | unread
  _queue: [],
  _showing: false,

  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.notifications)) s.notifications = [];
  },

  getHost: function() {
    var el = document.getElementById("sl-notif-host");
    if (!el) {
      el = document.createElement("div");
      el.id = "sl-notif-host";
      document.body.appendChild(el);
    }
    return el;
  },

  push: function(opts) {
    var s = SL.core.state.run;
    if (!s || !opts) return;
    this.ensureFields(s);

    var item = {
      id: "nt_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      day: s.day || 1,
      tag: opts.tag || "СИСТЕМА",
      ico: opts.ico || "🔔",
      tone: opts.tone || "blue", // blue | gold | danger | violet
      title: opts.title || "Уведомление",
      text: opts.text || "",
      action: opts.action || null, // "my_guild" | "solo_hub" | "arena" | "gates" | "auction" | "newspaper" | "quests" | "reputation"
      read: false
    };

    // Защита от дублей одинакового заголовка в тот же день
    var dup = s.notifications.slice(0, 6).some(function(n) {
      return n.day === item.day && n.title === item.title && n.text === item.text;
    });
    if (dup) return;

    s.notifications.unshift(item);
    if (s.notifications.length > 45) s.notifications.length = 45;
    SL.core.state.saveRun();

    this._queue.push(item);
    this.pumpBanner();
  },

  pumpBanner: function() {
    if (this._showing || !this._queue.length) return;
    this._showing = true;
    var item = this._queue.shift();
    var host = this.getHost();

    var card = document.createElement("div");
    card.className = "sl-notif-banner" + (item.tone && item.tone !== "blue" ? (" nt-" + item.tone) : "");
    card.innerHTML =
      '<div class="sl-notif-ico">' + item.ico + '</div>' +
      '<div class="sl-notif-body">' +
        '<div class="sl-notif-tag">' + item.tag + ' • ДЕНЬ ' + item.day + '</div>' +
        '<div class="sl-notif-title">' + item.title + '</div>' +
        '<div class="sl-notif-text">' + item.text + '</div>' +
      '</div>' +
      '<div class="sl-notif-bar"></div>';

    var self = this;
    var closed = false;
    function dismiss() {
      if (closed) return;
      closed = true;
      card.classList.add("closing");
      setTimeout(function() {
        if (card.parentNode) card.parentNode.removeChild(card);
        self._showing = false;
        self.pumpBanner();
      }, 260);
    }

    card.onclick = function() {
      dismiss();
      self.triggerAction(item.id, item.action);
    };

    host.appendChild(card);
    setTimeout(dismiss, 4600);
  },

  unreadCount: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s || !Array.isArray(s.notifications)) return 0;
    return s.notifications.filter(function(n) { return !n.read; }).length;
  },

  markAllRead: function() {
    var s = SL.core.state.run;
    if (!s || !Array.isArray(s.notifications)) return;
    s.notifications.forEach(function(n) { n.read = true; });
    SL.core.state.saveRun();
    this.openCenterModal();
    SL.ui.render();
  },

  triggerAction: function(notifId, action) {
    var s = SL.core.state.run;
    if (s && Array.isArray(s.notifications)) {
      s.notifications.forEach(function(n) { if (n.id === notifId) n.read = true; });
      SL.core.state.saveRun();
    }
    SL.ui.closeModal();
    if (!action || SL.core.state.screen === "combat" || SL.core.state.screen === "gate") {
      SL.ui.render();
      return;
    }
    if (action === "my_guild") {
      SL.core.state.screen = "main";
      if (SL.core.uiHubs) { SL.core.uiHubs.worldView = "my_guild"; SL.core.uiHubs._skipReset = true; }
      SL.ui.worldTab = "my_guild";
      SL.ui.goTab("world");
    } else if (action === "solo_hub") {
      if (SL.core.repSolo) SL.core.repSolo.openSoloHubModal();
    } else if (action === "arena") {
      SL.core.state.screen = "main";
      if (SL.core.uiHubs) { SL.core.uiHubs.worldView = "arena"; SL.core.uiHubs._skipReset = true; }
      SL.ui.worldTab = "arena";
      SL.ui.goTab("world");
    } else if (action === "gates") {
      SL.core.state.screen = "main";
      SL.ui.goTab("gates");
    } else if (action === "auction") {
      if (SL.core.seoulLife) SL.core.seoulLife.openAuctionModal();
    } else if (action === "newspaper") {
      if (SL.core.seoulLife) SL.core.seoulLife.openNewspaperModal();
    } else if (action === "quests") {
      if (SL.core.quests) SL.core.quests.openJournalModal();
    } else if (action === "reputation") {
      if (SL.core.repSolo) SL.core.repSolo.openReputationModal();
    } else if (action === "endgame") {
      SL.core.state.screen = "main";
      if (SL.core.uiHubs) { SL.core.uiHubs.worldView = "endgame"; SL.core.uiHubs._skipReset = true; }
      SL.ui.worldTab = "endgame";
      SL.ui.goTab("world");
    } else {
      SL.ui.render();
    }
  },

  setFilter: function(flt) {
    this._filter = flt;
    this.openCenterModal();
  },

  openCenterModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var unreadCnt = this.unreadCount(s);
    var list = this._filter === "unread"
      ? s.notifications.filter(function(n) { return !n.read; })
      : s.notifications;

    var actionLabels = {
      my_guild: "🏛 Моя Гильдия ▸", solo_hub: "🎁 Срочное / Соло ▸", arena: "🏟 Арена / Турнир ▸",
      gates: "🌀 К Вратам ▸", auction: "🔨 Аукцион ▸", newspaper: "📰 Газета ▸",
      quests: "📋 Журнал ▸", reputation: "★ Репутация ▸", endgame: "🔥 Кризис ▸"
    };

    var rows = !list.length
      ? '<div class="card txt-dim" style="text-align:center;">Нет уведомлений в этой категории.</div>'
      : list.slice(0, 25).map(function(n) {
        var borderCol = n.tone === "danger" ? "var(--danger)" : (n.tone === "gold" ? "var(--gold)" : (n.tone === "violet" ? "var(--violet)" : "var(--accent)"));
        return '<div class="card stack" style="gap:6px;' + (!n.read ? ("border-color:" + borderCol + ";") : "opacity:0.72;") + '">' +
          '<div class="row-between">' +
            '<span class="pill ' + (n.tone === "danger" ? "pill-danger" : (n.tone === "gold" ? "pill-gold" : (n.tone === "violet" ? "pill-violet" : ""))) + '">' + n.ico + ' ' + n.tag + ' • Д' + n.day + '</span>' +
            (!n.read ? '<span class="pill pill-danger">НОВОЕ</span>' : '<span class="txt-dim" style="font-size:11px;">Прочитано</span>') +
          '</div>' +
          '<div style="font-size:14px;font-weight:900;">' + n.title + '</div>' +
          '<div class="txt-dim">' + n.text + '</div>' +
          (n.action && actionLabels[n.action]
            ? '<button class="btn btn-primary" style="min-height:40px;padding:7px 12px;font-size:12.5px;" onclick="SL.core.notify.triggerAction(\'' + n.id + '\',\'' + n.action + '\')">' + actionLabels[n.action] + '</button>'
            : '') +
        '</div>';
      }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🔔 ЦЕНТР УВЕДОМЛЕНИЙ (' + unreadCnt + ' НОВЫХ) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between" style="gap:8px;">' +
          '<div class="chip-row">' +
            '<button class="chip ' + (this._filter === "all" ? "active" : "") + '" onclick="SL.core.notify.setFilter(\'all\')">Все (' + s.notifications.length + ')</button>' +
            '<button class="chip ' + (this._filter === "unread" ? "active" : "") + '" onclick="SL.core.notify.setFilter(\'unread\')">Новые (' + unreadCnt + ')</button>' +
          '</div>' +
          (unreadCnt > 0 ? '<button class="btn btn-ghost" style="width:auto;min-height:36px;padding:5px 10px;font-size:11.5px;" onclick="SL.core.notify.markAllRead()">✔ Прочитать всё</button>' : '') +
        '</div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// 2. ГЛУБОКАЯ СИСТЕМА ГИЛЬДИЙ: КОНТРАКТ (≥ 25 ДНЕЙ),
//    ОБЯЗАТЕЛЬНЫЙ РЕЙД РАЗ В 3 ДНЯ (ШТРАФ 500 000 ₩) И 5 УРОВНЕЙ ЗАРПЛАТ!
// ==========================================
SL.core.guildService = {
  FINE_AMOUNT: 500000, // Штраф 500 000 ₩ за неявку на обязательный рейд!
  MIN_CONTRACT_DAYS: 25,

  // 5-уровневая лестница зарплат (от Новичка до Капитана отряда!)
  LADDER: [
    { idx: 0, title: "Новичок",          ico: "🌱", reqRaids: 0,  reqContrib: 0,    mult: 1.00, hireDisc: 0.90, atkPct: 0,  hpPct: 0,  goldPct: 0,  desc: "Испытательный срок. Маленькая базовая ставка — прояви себя в первом рейде гильдии!" },
    { idx: 1, title: "Рядовой",          ico: "⚔️", reqRaids: 1,  reqContrib: 90,   mult: 2.10, hireDisc: 0.82, atkPct: 4,  hpPct: 3,  goldPct: 4,  desc: "Стабильный оклад штатного рейдера (+4% урона, +3% HP, +4% 🪙)." },
    { idx: 2, title: "Старший рейдер",   ico: "🔥", reqRaids: 3,  reqContrib: 280,  mult: 3.30, hireDisc: 0.74, atkPct: 8,  hpPct: 6,  goldPct: 7,  desc: "Опытный боец ударной группы (+8% урона, +6% HP, +7% 🪙)." },
    { idx: 3, title: "Офицер звена",     ico: "💎", reqRaids: 6,  reqContrib: 650,  mult: 4.80, hireDisc: 0.65, atkPct: 12, hpPct: 10, goldPct: 10, desc: "Высокий оклад командира фланга (+12% урона, +10% HP, +10% 🪙)." },
    { idx: 4, title: "Капитан отряда",   ico: "👑", reqRaids: 10, reqContrib: 1250, mult: 7.00, hireDisc: 0.55, atkPct: 16, hpPct: 14, goldPct: 14, desc: "Элитный статус и максимальная зарплата (+16% урона, +14% HP, +14% 🪙, -45% найм)!" }
  ],

  // Базовая дневная ставка Новичка строго по уровню/рангу гильдии (в слабых платят мало!)
  BASE_NOVICE_SALARY: {
    E: 4000,
    D: 6000,
    C: 12000,
    B: 24000,
    A: 48000,
    S: 95000,
    "S+": 150000,
    SS: 180000
  },

  CONTRACT_OPTIONS: [
    { days: 25, label: "Стандарт • 25 дней", bonusMult: 1.00, desc: "Минимальный обязательный срок службы." },
    { days: 45, label: "Усиленный • 45 дней", bonusMult: 1.12, desc: "+12% к ежедневной зарплате на весь срок!" },
    { days: 75, label: "Долгосрочный • 75 дней", bonusMult: 1.25, desc: "+25% к ежедневной зарплате и премия при подписании!" }
  ],

  ensureFields: function(s) {
    if (!s || !s.joinedGuild) return;
    var jg = s.joinedGuild;
    if (typeof jg.contractDays !== "number" || jg.contractDays < 25) jg.contractDays = 25;
    if (typeof jg.contractEndDay !== "number") jg.contractEndDay = (jg.joinedDay || s.day) + jg.contractDays;
    if (typeof jg.contractBonusMult !== "number") jg.contractBonusMult = 1.0;
    if (typeof jg.guildRaidsDone !== "number") jg.guildRaidsDone = 0;
    if (typeof jg.violations !== "number") jg.violations = 0;
    if (typeof jg.lastCareerIdx !== "number") jg.lastCareerIdx = this.getTier(jg).idx;
    if (typeof jg.contractExpiredNotified !== "boolean") jg.contractExpiredNotified = false;
    if (!jg.mandatoryRaid && typeof jg.nextMandatoryDay !== "number") {
      this.issueMandatoryRaid(s, true);
    }
  },

  getTier: function(jg) {
    if (!jg) return this.LADDER[0];
    var raids = jg.guildRaidsDone || 0;
    var contrib = jg.contribution || 0;
    var cur = this.LADDER[0];
    for (var i = 0; i < this.LADDER.length; i++) {
      var lv = this.LADDER[i];
      if (raids >= lv.reqRaids && contrib >= lv.reqContrib) cur = lv;
    }
    return cur;
  },

  getNextTier: function(jg) {
    var cur = this.getTier(jg);
    return this.LADDER[cur.idx + 1] || null;
  },

  calcSalaryFor: function(guildRank, tierIdx, contractBonusMult) {
    var base = this.BASE_NOVICE_SALARY[guildRank] || 6000;
    var lv = this.LADDER[tierIdx] || this.LADDER[0];
    var mult = (lv.mult || 1.0) * (contractBonusMult || 1.0);
    return Math.round((base * mult) / 1000) * 1000;
  },

  getContractDaysLeft: function(s) {
    if (!s || !s.joinedGuild) return 0;
    this.ensureFields(s);
    return Math.max(0, (s.joinedGuild.contractEndDay || 0) - s.day);
  },

  // === ФОРМИРОВАНИЕ ПОЛНОГО ШТАТНОГО ОТРЯДА ГИЛЬДИИ (7 БОЙЦОВ + ИГРОК = 8/8) ===
  assembleFullGuildSquad: function(guildId) {
    var roster = SL.core.guilds ? SL.core.guilds.getRoster(guildId).filter(function(h) { return !h.isDead && h.id !== "kr_jinwoo"; }) : [];
    if (!roster.length) return [];

    // Стараемся собрать сбалансированный отряд: минимум 1 Танк, 1 Целитель, 1 Маг + сильнейшие бойцы гильдии!
    var picked = [];
    var used = {};
    function takeByRole(rk) {
      var cands = roster.filter(function(h) { return !used[h.id] && h.roleKey === rk; })
        .sort(function(a, b) { return b.power - a.power; });
      if (cands[0]) { picked.push(cands[0]); used[cands[0].id] = true; }
    }
    takeByRole("tank");
    takeByRole("healer");
    takeByRole("mage");
    takeByRole("assassin");
    takeByRole("ranger");

    var rest = roster.filter(function(h) { return !used[h.id]; }).sort(function(a, b) { return b.power - a.power; });
    for (var i = 0; i < rest.length && picked.length < 7; i++) {
      picked.push(rest[i]);
      used[rest[i].id] = true;
    }
    return picked.slice(0, 7);
  },

  issueMandatoryRaid: function(s, silent) {
    if (!s || !s.joinedGuild) return;
    var g = SL.core.myGuild.getJoinedGuildObj();
    if (!g) return;

    // Ранг Врат гильдии соответствует силе игрока / гильдии (не выше ранга игрока, чтобы было честно проходимо!)
    var myIdx = SL.core.state.getRankIndex(s.rank || "E");
    var gIdx = SL.core.state.getRankIndex(g.rank === "S+" ? "S" : (g.rank || "D"));
    var targetIdx = Math.min(myIdx, Math.max(0, gIdx));
    var gateRank = SL.data.rankOrder[targetIdx] || "E";

    var squadObjs = this.assembleFullGuildSquad(g.id);
    var districts = ["Каннам", "Мапо", "Ёыйдо", "Сонпа", "Инчхон", "Канбук", "Сувон", "Хондэ"];
    var dist = districts[Math.floor(Math.random() * districts.length)];

    s.joinedGuild.mandatoryRaid = {
      id: "graid_" + s.day + "_" + Math.floor(Math.random() * 9999),
      issuedDay: s.day,
      dueDay: s.day + 3,
      gateRank: gateRank,
      district: dist,
      squadIds: squadObjs.map(function(h) { return h.id; }),
      completed: false,
      warnedLastDay: false
    };
    s.joinedGuild.nextMandatoryDay = s.day + 3;

    if (!silent) {
      SL.core.notify.push({
        tag: "ПРИКАЗ ГИЛЬДИИ", ico: "🏛️", tone: "gold",
        title: "Обязательный рейд «" + g.name.replace("Гильдия ", "") + "»!",
        text: "Врата [" + gateRank + "] • Полный отряд (" + (1 + squadObjs.length) + "/8) собран. Срок: 3 дня (штраф 500 000 ₩ за неявку)!",
        action: "my_guild"
      });
    }
    SL.core.state.addLog("sys", "🏛 ПРИКАЗ ГИЛЬДИИ: Назначен обязательный рейд [" + gateRank + "-ранг • " + dist + "] с полным отрядом (" + (1 + squadObjs.length) + "/8). Срок до Дня " + (s.day + 3) + " (штраф 500 000 ₩ за неявку)!");
  },

  // === ЗАПУСК ОБЯЗАТЕЛЬНОГО РЕЙДА ГИЛЬДИИ С УЖЕ СФОРМИРОВАННЫМ ОТРЯДОМ! ===
  startMandatoryGuildRaid: function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return;
    this.ensureFields(s);
    var mr = s.joinedGuild.mandatoryRaid;
    if (!mr || mr.completed) {
      SL.ui.toast("Обязательный рейд этого цикла уже выполнен!", "gold");
      return;
    }
    if (s.currentGate) { SL.ui.toast("Ты уже находишься во Вратах!", "danger"); return; }
    if (s.fatigue >= 90) { SL.ui.toast("Слишком устал для выхода на рейд гильдии — отдохни!", "danger"); return; }

    var g = SL.core.myGuild.getJoinedGuildObj();
    var cfg = SL.core.raid.getGateConfig(mr.gateRank);
    var rawSquad = (mr.squadIds || []).map(function(id) { return SL.core.world.getHunterById(id); }).filter(function(h) { return h && !h.isDead; });
    if (rawSquad.length < 3) {
      rawSquad = this.assembleFullGuildSquad(g.id);
    }

    // Формируем готовый боевой отряд гильдии (без оплаты найма — это штатный отряд гильдии!)
    var raidSquad = rawSquad.map(function(h) {
      return {
        id: h.id, name: h.name, rank: h.officialRank || h.rank, role: h.role, roleKey: h.roleKey,
        trait: h.trait, traitKey: h.traitKey, guild: h.guild, power: h.power,
        hp: h.hp, maxHp: h.hp, atk: h.atk, def: h.def, crit: h.crit || 12,
        lootShare: 6, isRandom: false, isGuildDutyAlly: true, alive: true, fled: false, lastStandUsed: false
      };
    });

    var biome = SL.core.dungeons ? SL.core.dungeons.pickRandomBiome(mr.gateRank) : null;
    var diff = SL.core.dungeonDiff ? SL.core.dungeonDiff.rollRandomDifficulty(mr.gateRank) : null;
    var roomsTotal = Math.max(5, (cfg.rooms || 8) + (diff ? (diff.roomDelta || 0) : 0));

    s.currentGate = {
      id: mr.id,
      isGuildMandatory: true,
      guildId: g.id,
      guildName: g.name,
      rank: mr.gateRank,
      district: "🏛 Рейд Гильдии • " + mr.district,
      room: 1,
      roomsTotal: roomsTotal,
      minibossRooms: (cfg.minibossRooms || []).slice(),
      isRed: false,
      raidSquad: raidSquad,
      lootGold: 0,
      lootStones: 0,
      biomeId: biome ? biome.id : null,
      biomeName: biome ? biome.name : null,
      biomeIcon: biome ? biome.icon : "🏛",
      biomeEffectDesc: biome ? biome.effectDesc : "",
      diffId: diff ? diff.id : "normal",
      diffLabel: diff ? diff.label : "🔵 Обычные",
      diffBadgeCls: diff ? diff.badgeCls : "",
      diffDesc: diff ? diff.desc : "",
      roomText: "🏛 <b>ОБЯЗАТЕЛЬНЫЙ РЕЙД ГИЛЬДИИ «" + g.name + "»!</b><br>" +
        "Полный штатный отряд (" + (1 + raidSquad.length) + "/8) вошёл в разлом [" + mr.gateRank + "-ранг]!" +
        (biome ? ("<br>" + biome.icon + " Биом: <b>" + biome.name + "</b> — " + biome.effectDesc) : "") +
        (diff ? ("<br>⚡ Сложность: <b>" + diff.label + "</b>") : "")
    };

    if (biome && SL.core.dungeons) SL.core.dungeons.recordDiscovery(s, biome.id, null);
    SL.core.state.screen = "gate";
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("sys", "🏛 СТАРТ ОБЯЗАТЕЛЬНОГО РЕЙДА ГИЛЬДИИ («" + g.name + "», " + (1 + raidSquad.length) + "/8 бойцов, ранг " + mr.gateRank + ")!");
    SL.ui.toast("Штатный отряд (" + (1 + raidSquad.length) + "/8) вошёл во Врата!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  // === ЗАВЕРШЕНИЕ ОБЯЗАТЕЛЬНОГО РЕЙДА ГИЛЬДИИ ===
  onMandatoryRaidCompleted: function(s) {
    if (!s || !s.joinedGuild) return;
    this.ensureFields(s);
    var jg = s.joinedGuild;
    var g = SL.core.myGuild.getJoinedGuildObj();
    var prevTier = this.getTier(jg);

    if (jg.mandatoryRaid) jg.mandatoryRaid.completed = true;
    jg.mandatoryRaid = null;
    jg.nextMandatoryDay = s.day + 3;
    jg.guildRaidsDone = (jg.guildRaidsDone || 0) + 1;

    var contribGain = 95 + (SL.core.state.getRankIndex(s.rank || "E") * 25);
    jg.contribution = (jg.contribution || 0) + contribGain;

    var newTier = this.getTier(jg);
    var curSal = this.calcSalaryFor(g ? g.rank : "D", newTier.idx, jg.contractBonusMult);
    var bonusPay = Math.round(curSal * 1.5);
    s.won += bonusPay;
    SL.core.guilds.changeRelation(jg.id, 8);
    SL.core.state.addReputation(25);
    SL.core.state.recalcDerived(false);

    SL.core.state.addLog("sys", "🏛 ОБЯЗАТЕЛЬНЫЙ РЕЙД ГИЛЬДИИ ВЫПОЛНЕН! Премия +" + bonusPay.toLocaleString("ru-RU") + " ₩, +" + contribGain + " Вклада, +25 Реп.! Следующий приказ через 3 дня.");

    if (newTier.idx > prevTier.idx) {
      jg.lastCareerIdx = newTier.idx;
      SL.core.notify.push({
        tag: "ПОВЫШЕНИЕ В ГИЛЬДИИ", ico: newTier.ico, tone: "gold",
        title: "Новое звание: «" + newTier.title + "» (Ур." + (newTier.idx + 1) + "/5)!",
        text: "Ты проявил себя во Вратах! Твоя новая зарплата: +" + curSal.toLocaleString("ru-RU") + " ₩/день!",
        action: "my_guild"
      });
      SL.core.state.addLog("sys", "🏅 ПОВЫШЕНИЕ ПО ЛЕСТНИЦЕ ЗАРПЛАТ! Ты получил звание «" + newTier.title + "» → Оклад вырос до " + curSal.toLocaleString("ru-RU") + " ₩/день!");
    } else {
      SL.core.notify.push({
        tag: "РЕЙД ГИЛЬДИИ ЗАЧТЁН", ico: "✔", tone: "blue",
        title: "Обязательный рейд выполнен!",
        text: "Премия +" + bonusPay.toLocaleString("ru-RU") + " ₩, +" + contribGain + " Вклада. Следующий обязательный рейд через 3 дня.",
        action: "my_guild"
      });
    }
    SL.core.state.saveRun();
  },

  // === ЕЖЕДНЕВНАЯ ПРОВЕРКА КОНТРАКТА, НЕЯВКИ (ШТРАФ 500 000 ₩) И НОВЫХ ПРИКАЗОВ ===
  tickDailyGuildDuty: function(s) {
    if (!s || !s.joinedGuild) return;
    this.ensureFields(s);
    var jg = s.joinedGuild;
    var g = SL.core.myGuild.getJoinedGuildObj();
    var gName = g ? g.name : "Гильдия";

    // 1. Проверка окончания срока контракта (25+ дней)
    var leftC = this.getContractDaysLeft(s);
    if (leftC === 0 && !jg.contractExpiredNotified) {
      jg.contractExpiredNotified = true;
      SL.core.notify.push({
        tag: "КОНТРАКТ ИСТЁК", ico: "📜", tone: "gold",
        title: "Срок контракта с «" + gName.replace("Гильдия ", "") + "» завершён!",
        text: "Обязательные " + jg.contractDays + " дней отслужены. Можешь продлить контракт с премией или уйти без штрафа.",
        action: "my_guild"
      });
    }

    // 2. Проверка активного обязательного рейда гильдии!
    var mr = jg.mandatoryRaid;
    if (mr && !mr.completed) {
      var daysRem = mr.dueDay - s.day;
      if (daysRem < 0) {
        // ПРОСРОЧКА И НЕЯВКА → ШТРАФ 500 000 ₩!
        var fine = this.FINE_AMOUNT;
        var paidCash = Math.min(s.won, fine);
        var toDebt = fine - paidCash;
        s.won -= paidCash;
        if (toDebt > 0) s.debt = (s.debt || 0) + toDebt;
        jg.violations = (jg.violations || 0) + 1;
        SL.core.guilds.changeRelation(jg.id, -10);

        var debtTxt = toDebt > 0 ? (" (не хватило " + toDebt.toLocaleString("ru-RU") + " ₩ — записано в Долг!)") : "";
        SL.core.state.addLog("bad", "🚨 ШТРАФ ГИЛЬДИИ ЗА НЕЯВКУ НА ОБЯЗАТЕЛЬНЫЙ РЕЙД: -500 000 ₩" + debtTxt + " (-10 Отн. с гильдией)!");
        SL.core.notify.push({
          tag: "ШТРАФ ГИЛЬДИИ", ico: "🚨", tone: "danger",
          title: "Штраф -500 000 ₩ за неявку на рейд!",
          text: "Ты пропустил обязательный рейд «" + gName.replace("Гильдия ", "") + "»" + debtTxt + ". Назначен новый рейд (3 дня)!",
          action: "my_guild"
        });
        // Назначаем следующий обязательный рейд на новые 3 дня
        this.issueMandatoryRaid(s, true);
      } else if (daysRem <= 1 && !mr.warnedLastDay) {
        mr.warnedLastDay = true;
        SL.core.notify.push({
          tag: "СРОЧНО • ГИЛЬДИЯ", ico: "⚠️", tone: "danger",
          title: daysRem === 0 ? "ПОСЛЕДНИЙ ДЕНЬ на рейд гильдии!" : "Остался 1 день до штрафа 500 000 ₩!",
          text: "Выйди на обязательный рейд с отрядом «" + gName.replace("Гильдия ", "") + "», иначе выпишут штраф 500 000 ₩!",
          action: "my_guild"
        });
      }
    } else if (s.day >= (jg.nextMandatoryDay || 0)) {
      // Подошёл новый 3-дневный цикл → назначаем новый обязательный рейд!
      this.issueMandatoryRaid(s, false);
    }
  },

  // === МОДАЛЬНОЕ ОКНО ПОДПИСАНИЯ КОНТРАКТА (МИНИМУМ 25 ДНЕЙ!) ===
  openContractModal: function(guildId, isRenewal) {
    var s = SL.core.state.run;
    var norm = SL.core.guilds.normalizeId(guildId);
    var g = SL.core.guilds.getGuildById(norm);
    if (!s || !g) return;
    if (!isRenewal) {
      var chk = SL.core.myGuild.canJoinGuild(norm);
      if (!chk.ok) { SL.ui.toast(chk.reason, "danger"); return; }
    }

    var self = this;
    var salRows = this.LADDER.map(function(lv) {
      var sal = self.calcSalaryFor(g.rank, lv.idx, 1.0);
      return '<div class="row-between" style="font-size:12px;padding:3px 0;"><span>' + lv.ico + ' Ур.' + (lv.idx + 1) + ' <b>' + lv.title + '</b> <span class="txt-dim">(' + lv.reqRaids + ' рейд.)</span></span><b class="txt-success">' + sal.toLocaleString("ru-RU") + ' ₩/д</b></div>';
    }).join("");

    var termBtns = this.CONTRACT_OPTIONS.map(function(opt, idx) {
      var startSal = self.calcSalaryFor(g.rank, isRenewal ? self.getTier(s.joinedGuild).idx : 0, opt.bonusMult);
      var capSal = self.calcSalaryFor(g.rank, 4, opt.bonusMult);
      return '<button class="btn ' + (idx === 0 ? "btn-primary" : (idx === 2 ? "btn-gold" : "")) + '" style="flex-direction:column;align-items:flex-start;gap:2px;text-align:left;" onclick="SL.core.guildService.signContract(\'' + norm + '\',' + opt.days + ',' + opt.bonusMult + ',' + (isRenewal ? "true" : "false") + ')">' +
        '<div>📜 ' + opt.label + ' — ' + (isRenewal ? "Текущая" : "Старт") + ' ' + Math.round(startSal / 1000) + 'к → Капитан ' + Math.round(capSal / 1000) + 'к ₩/д</div>' +
        '<div style="font-size:11px;font-weight:600;opacity:0.86;">' + opt.desc + '</div>' +
      '</button>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 📜 ' + (isRenewal ? "ПРОДЛЕНИЕ КОНТРАКТА" : "ПОДПИСАНИЕ КОНТРАКТА ГИЛЬДИИ") + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="row-between"><b style="font-size:15px;">' + (g.flag || "🇰🇷") + ' ' + g.name + '</b><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
        '<div class="card card-danger stack" style="gap:4px;font-size:12px;">' +
          '<b>⚠ ОБЯЗАТЕЛЬНЫЕ УСЛОВИЯ КОНТРАКТА:</b>' +
          '<div>• Минимальный срок службы: <b>от 25 дней</b> (досрочный уход заблокирован!).</div>' +
          '<div>• <b>1 раз в 3 дня</b> обязан ходить в Врата с полным штатным отрядом гильдии (8/8).</div>' +
          '<div>• За неявку на обязательный рейд: <b class="txt-danger">штраф 500 000 ₩</b>!</div>' +
        '</div>' +
        '<div class="card stack" style="gap:2px;">' +
          '<b style="font-size:12.5px;color:#fde68a;margin-bottom:3px;">💰 Лестница зарплат в гильдии [' + g.rank + '-ранг]:</b>' +
          salRows +
        '</div>' +
        '<div class="stack">' + termBtns + '</div>' +
      '</div>'
    );
  },

  signContract: function(guildId, days, bonusMult, isRenewal) {
    var s = SL.core.state.run;
    var norm = SL.core.guilds.normalizeId(guildId);
    var g = SL.core.guilds.getGuildById(norm);
    if (!s || !g) return;

    var term = Math.max(25, days || 25);
    var bMult = bonusMult || 1.0;

    if (isRenewal && s.joinedGuild) {
      s.joinedGuild.contractDays = term;
      s.joinedGuild.contractEndDay = s.day + term;
      s.joinedGuild.contractBonusMult = bMult;
      s.joinedGuild.contractExpiredNotified = false;
      var signBonus = this.calcSalaryFor(g.rank, this.getTier(s.joinedGuild).idx, bMult) * 3;
      s.won += signBonus;
      SL.core.guilds.changeRelation(norm, 10);
      SL.core.state.addLog("sys", "📜 КОНТРАКТ ПРОДЛЁН на " + term + " дней в «" + g.name + "»! Премия за продление: +" + signBonus.toLocaleString("ru-RU") + " ₩.");
      SL.core.notify.push({
        tag: "КОНТРАКТ ПРОДЛЁН", ico: "📜", tone: "gold",
        title: "Новый срок: " + term + " дней в «" + g.name.replace("Гильдия ", "") + "»!",
        text: "Премия за лояльность: +" + signBonus.toLocaleString("ru-RU") + " ₩!",
        action: "my_guild"
      });
    } else {
      s.joinedGuild = {
        id: norm,
        joinedDay: s.day,
        contractDays: term,
        contractEndDay: s.day + term,
        contractBonusMult: bMult,
        contractExpiredNotified: false,
        contribution: 0,
        guildRaidsDone: 0,
        violations: 0,
        lastCareerIdx: 0,
        lastStoneDay: 0,
        mandatoryRaid: null,
        nextMandatoryDay: s.day
      };
      if (term >= 75) {
        var bonus75 = this.calcSalaryFor(g.rank, 0, bMult) * 4;
        s.won += bonus75;
      }
      SL.core.guilds.changeRelation(norm, 12);
      this.issueMandatoryRaid(s, true);
      SL.core.state.addLog("sys", "📜 ПОДПИСАН КОНТРАКТ на " + term + " дней с «" + g.name + "»! Звание: Новичок. Первый обязательный рейд (8/8) назначен (срок 3 дня)!");
      s.news.unshift({ day: s.day, tag: "КОНТРАКТ", kind: "personal", headline: "КОНТРАКТ: " + s.name + " [" + s.rank + "] подписал " + term + "-дневный контракт с " + g.name + "!" });
      SL.core.notify.push({
        tag: "КОНТРАКТ ПОДПИСАН", ico: "🏛️", tone: "gold",
        title: "Добро пожаловать в «" + g.name.replace("Гильдия ", "") + "» (" + term + " дн.)",
        text: "Первый обязательный рейд с полным отрядом гильдии уже назначен! Срок: 3 дня (штраф 500к ₩).",
        action: "my_guild"
      });
    }

    SL.core.state.recalcDerived(false);
    SL.core.state.saveRun();
    SL.ui.closeModal();
    if (SL.core.uiHubs) { SL.core.uiHubs.worldView = "my_guild"; SL.core.uiHubs._skipReset = true; }
    SL.ui.worldTab = "my_guild";
    SL.ui.goTab("world");
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ГИЛЬДИЙ, ШТРАФОВ, 5-УРОВНЕВЫХ ЗАРПЛАТ И УВЕДОМЛЕНИЙ (v0.7.5)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.notify.ensureFields(s);
    SL.core.guildService.ensureFields(s);
    s.version = "0.7.5";
    return s;
  };

  // 2. Переопределяем карьерную лестницу и зарплату в SL.core.myGuild!
  SL.core.myGuild.CAREER_RANKS = SL.core.guildService.LADDER.map(function(lv) {
    return {
      idx: lv.idx, title: lv.title, reqContrib: lv.reqContrib, reqRaids: lv.reqRaids,
      salaryMult: lv.mult, hireDisc: lv.hireDisc, atkPct: lv.atkPct, hpPct: lv.hpPct, goldPct: lv.goldPct
    };
  });

  SL.core.myGuild.getCareerTier = function() {
    var s = SL.core.state.run;
    return SL.core.guildService.getTier(s ? s.joinedGuild : null);
  };

  SL.core.myGuild.getDailyGuildSalary = function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return 0;
    SL.core.guildService.ensureFields(s);
    var g = this.getJoinedGuildObj();
    if (!g) return 0;
    var tier = SL.core.guildService.getTier(s.joinedGuild);
    return SL.core.guildService.calcSalaryFor(g.rank, tier.idx, s.joinedGuild.contractBonusMult);
  };

  // Вступление в гильдию теперь ВСЕГДА идёт через окно подписания Контракта (≥ 25 дней)!
  SL.core.myGuild.joinGuild = function(guildId) {
    SL.core.guildService.openContractModal(guildId, false);
  };

  // Запрещаем уход из гильдии до истечения обязательного срока контракта (25+ дней)!
  var origConfirmLeave = SL.core.myGuild.confirmLeaveJoined;
  SL.core.myGuild.confirmLeaveJoined = function() {
    var s = SL.core.state.run;
    if (!s || !s.joinedGuild) return;
    var left = SL.core.guildService.getContractDaysLeft(s);
    if (left > 0) {
      SL.ui.toast("🔒 Нельзя уйти! Контракт обязывает служить ещё " + left + " дн.!", "danger");
      return;
    }
    return origConfirmLeave.call(this);
  };

  var origLeaveJoined = SL.core.myGuild.leaveJoinedGuild;
  SL.core.myGuild.leaveJoinedGuild = function() {
    var s = SL.core.state.run;
    if (s && s.joinedGuild && SL.core.guildService.getContractDaysLeft(s) > 0) {
      SL.ui.toast("🔒 Действует обязательный контракт!", "danger");
      return;
    }
    return origLeaveJoined.call(this);
  };

  // 3. Полностью обновлённый UI вкладки «🏛 Моя Гильдия» (когда игрок служит по контракту)
  var origRenderMG = SL.core.myGuild.renderMyGuildTab;
  SL.core.myGuild.renderMyGuildTab = function() {
    var s = SL.core.state.run;
    if (!s || s.guild || !s.joinedGuild) return origRenderMG.call(this);

    SL.core.guildService.ensureFields(s);
    var jg = s.joinedGuild;
    var g = this.getJoinedGuildObj();
    if (!g) { s.joinedGuild = null; return origRenderMG.call(this); }

    var curTier = SL.core.guildService.getTier(jg);
    var nextTier = SL.core.guildService.getNextTier(jg);
    var salary = this.getDailyGuildSalary();
    var cLeft = SL.core.guildService.getContractDaysLeft(s);
    var rel = SL.core.guilds.getRelation(jg.id);
    var donDone = jg.lastStoneDay === s.day;
    var mr = jg.mandatoryRaid;

    // Карточка Обязательного Рейда Гильдии (раз в 3 дня, 8/8, штраф 500 000 ₩!)
    var dutyHtml = "";
    if (mr && !mr.completed) {
      var dRem = Math.max(0, mr.dueDay - s.day);
      var urgentCls = dRem <= 1 ? "guild-duty-urgent" : "";
      var sqList = (mr.squadIds || []).map(function(id) { return SL.core.world.getHunterById(id); }).filter(Boolean);
      var sqChips = sqList.map(function(h) {
        return '<span class="pill" style="font-size:10.5px;">' + h.name.split(" ")[0] + ' [' + (h.officialRank || h.rank) + ' • ' + h.role.slice(0, 4) + '.]</span>';
      }).join("");
      dutyHtml = '<div class="sys-panel pad stack ' + urgentCls + '" style="border-color:' + (dRem <= 1 ? "var(--danger)" : "var(--gold)") + ';">' +
        '<div class="sys-title"><span class="' + (dRem <= 1 ? "txt-danger" : "txt-gold") + '">[ ⚔️ ОБЯЗАТЕЛЬНЫЙ РЕЙД ГИЛЬДИИ (РАЗ В 3 ДНЯ) ]</span><span class="pill ' + (dRem <= 1 ? "pill-danger pulse-alert" : "pill-gold") + '">Срок: ' + (dRem === 0 ? "СЕГОДНЯ!" : dRem + " дн.") + '</span></div>' +
        '<div>Врата: <span class="rank-badge rank-' + mr.gateRank + '">' + mr.gateRank + '</span> <b>' + mr.district + '</b> • Штраф за неявку: <b class="txt-danger">500 000 ₩</b></div>' +
        '<div class="txt-dim">Полный штатный отряд гильдии (' + (1 + sqList.length) + '/8) уже сформирован и ждёт у портала (нанимать не нужно!):</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + sqChips + '</div>' +
        '<button class="btn ' + (dRem <= 1 ? "btn-danger pulse-alert" : "btn-gold") + '" onclick="SL.core.guildService.startMandatoryGuildRaid()">⚔️ ВЫЙТИ НА РЕЙД С ОТРЯДОМ ГИЛЬДИИ (' + (1 + sqList.length) + '/8)</button>' +
      '</div>';
    } else {
      var waitD = Math.max(1, (jg.nextMandatoryDay || (s.day + 3)) - s.day);
      dutyHtml = '<div class="card" style="border-color:var(--success);">✔ <b>Обязательный рейд выполнен!</b> Следующий приказ на рейд поступит через <b>' + waitD + ' дн.</b></div>';
    }

    // Таблица 5-уровневой лестницы зарплат для текущей гильдии
    var ladderRows = SL.core.guildService.LADDER.map(function(lv) {
      var salLv = SL.core.guildService.calcSalaryFor(g.rank, lv.idx, jg.contractBonusMult);
      var isCur = lv.idx === curTier.idx;
      var isDone = lv.idx < curTier.idx;
      return '<div class="salary-step-row ' + (isCur ? "cur-step" : (isDone ? "done-step" : "")) + '">' +
        '<div><b>' + lv.ico + ' Ур.' + (lv.idx + 1) + ' • ' + lv.title + '</b><div class="txt-dim" style="font-size:11px;">' + (lv.reqRaids ? ("Рейдов: " + lv.reqRaids + " • Вклад: " + lv.reqContrib) : "Стартовое звание") + '</div></div>' +
        '<b class="txt-success txt-mono">' + salLv.toLocaleString("ru-RU") + ' ₩/д</b>' +
      '</div>';
    }).join("");

    var nextInfoTxt = nextTier
      ? ('До звания «' + nextTier.title + '»: Рейдов <b>' + (jg.guildRaidsDone || 0) + '/' + nextTier.reqRaids + '</b> • Вклад <b>' + (jg.contribution || 0) + '/' + nextTier.reqContrib + '</b>')
      : '👑 Максимальное звание достигнуто — Капитан отряда!';

    return dutyHtml +
      '<div class="sys-panel pad stack guild-contract-card">' +
        '<div class="sys-title"><span class="txt-gold">[ 📜 КОНТРАКТ: ' + g.name.toUpperCase() + ' ]</span><span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span></div>' +
        '<div class="card stack" style="gap:5px;">' +
          '<div class="row-between"><span class="txt-dim">Твоё звание (Ур.' + (curTier.idx + 1) + '/5):</span><b class="txt-gold">' + curTier.ico + ' ' + curTier.title + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Текущая зарплата:</span><b class="txt-success">+' + salary.toLocaleString("ru-RU") + ' ₩/день</b></div>' +
          '<div class="row-between"><span class="txt-dim">Контракт (' + jg.contractDays + ' дн.):</span><b class="' + (cLeft > 0 ? "txt-accent" : "txt-gold") + '">' + (cLeft > 0 ? ("Обязательно ещё " + cLeft + " дн.") : "✔ Срок завершён!") + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Рейдов гильдии / Нарушений:</span><span><b>' + (jg.guildRaidsDone || 0) + '</b> / <b class="' + ((jg.violations || 0) > 0 ? "txt-danger" : "txt-dim") + '">' + (jg.violations || 0) + '</b> • Отн. ' + rel + '</span></div>' +
        '</div>' +
        '<div class="txt-dim" style="font-size:12px;">' + nextInfoTxt + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" ' + (donDone || s.stones < 5 ? "disabled" : "") + ' onclick="SL.core.myGuild.donateToJoinedGuild()">' + (donDone ? "✔ Взнос сегодня был" : "💎 Взнос 5 камн. (+35 вкл.)") + '</button>' +
          '<button class="btn" onclick="SL.core.guilds.openDossier(\'' + g.id + '\')">📋 Досье гильдии</button>' +
        '</div>' +
        (cLeft > 0
          ? '<button class="btn btn-ghost" disabled>🔒 Покинуть гильдию нельзя (контракт ещё ' + cLeft + ' дн.)</button>'
          : '<div class="grid-2">' +
              '<button class="btn btn-gold" onclick="SL.core.guildService.openContractModal(\'' + g.id + '\',true)">📜 Продлить контракт (+Премия)</button>' +
              '<button class="btn btn-danger" onclick="SL.core.myGuild.confirmLeaveJoined()">🚪 Уйти без штрафа</button>' +
            '</div>') +
      '</div>' +
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 💰 5 УРОВНЕЙ ЗАРПЛАТ • ГИЛЬДИЯ ' + g.rank + '-РАНГА ]</span></div>' +
        '<div class="stack" style="gap:6px;">' + ladderRows + '</div>' +
      '</div>';
  };

  // 4. Завершение обязательного рейда гильдии при победе над финальным боссом!
  var origVicG = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, g = s ? s.currentGate : null;
    var wasMandBoss = !!(c && c.mode === "gate" && c.isBoss && g && g.isGuildMandatory);
    origVicG.call(this);
    if (wasMandBoss && s) {
      SL.core.guildService.onMandatoryRaidCompleted(s);
    }
  };

  // 5. ЕЖЕДНЕВНЫЙ ТИК: ПРОВЕРКА ГИЛЬДИИ + АВТО-УВЕДОМЛЕНИЯ ПО ВСЕМ ВАЖНЫМ СОБЫТИЯМ!
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var s = SL.core.state.run;
    var prevUrgentDay = (s && s.urgentSystemQuest) ? s.urgentSystemQuest.day : 0;
    var prevTourney = (s && s.arenaState) ? !!s.arenaState.activeTourney : false;
    var prevCrisisId = (s && s.worldCrisis) ? s.worldCrisis.id : null;
    var prevAuctDay = (s && s.seoulState) ? s.seoulState.auctionCycleDay : 0;
    var prevTopNews = (s && s.news && s.news[0]) ? s.news[0].headline : "";

    origNewDay.call(this);
    if (!s || SL.core.state.screen === "defeat") return;

    // 5а. Тик контракта и обязательного рейда гильдии (штраф 500к / предупреждение / новый приказ)
    SL.core.guildService.tickDailyGuildDuty(s);

    // 5б. Новое Срочное задание Системы!
    if (s.urgentSystemQuest && s.urgentSystemQuest.day === s.day && s.urgentSystemQuest.day !== prevUrgentDay) {
      SL.core.notify.push({
        tag: "СРОЧНОЕ ЗАДАНИЕ", ico: "⚡", tone: "violet",
        title: s.urgentSystemQuest.title,
        text: s.urgentSystemQuest.desc + " → Награда: 🎁 Лут-бокс Системы (5% Ключ)!",
        action: "solo_hub"
      });
    }

    // 5в. Открытие Гранд-Турнира 32 Гильдий!
    if (s.arenaState && s.arenaState.activeTourney && !prevTourney) {
      SL.core.notify.push({
        tag: "ТУРНИР 32 ГИЛЬДИЙ", ico: "🏆", tone: "gold",
        title: "Открыт Гранд-Турнир 32 Гильдий (День " + s.day + ")!",
        text: "Формат 2×2 на выбывание (1/16 → Финал). Зарегистрируйся на Арене!",
        action: "arena"
      });
    }

    // 5г. Новый Мировой Кризис!
    if (s.worldCrisis && s.worldCrisis.id !== prevCrisisId) {
      SL.core.notify.push({
        tag: "МИРОВОЙ КРИЗИС", ico: "🚨", tone: "danger",
        title: s.worldCrisis.title,
        text: "Мировая угроза активирована! Срок ликвидации: " + s.worldCrisis.daysLeft + " дн.",
        action: "endgame"
      });
    }

    // 5д. Новые лоты на Закрытом Аукционе Каннама!
    if (s.seoulState && s.seoulState.auctionCycleDay === s.day && prevAuctDay !== s.day && s.day > 1) {
      SL.core.notify.push({
        tag: "АУКЦИОН КАННАМА", ico: "🔨", tone: "gold",
        title: "Выставлены 4 новых редких лота!",
        text: "Эксклюзивные реликвии, Тома и Золото Системы доступны для торгов.",
        action: "auction"
      });
    }

    // 5е. Важная новость мира (новая топовая строка в s.news)!
    if (s.news && s.news[0] && s.news[0].headline !== prevTopNews && s.news[0].day === s.day) {
      var hl = s.news[0].headline;
      if (/ПОГИБ|СМЕНА|ПРОРЫВ|ЧЕМПИОН|КАТАСТРОФА|НОВОЕ ИМЯ|КРИЗИС/i.test(hl)) {
        SL.core.notify.push({
          tag: "ВАЖНАЯ НОВОСТЬ", ico: "📰", tone: "blue",
          title: "Срочный выпуск Вестника Сеула",
          text: hl.slice(0, 110),
          action: "newspaper"
        });
      }
    }

    // 5ж. Угроза прорыва Врат (остался 1 день!)
    var urgentGate = (s.activeGates || []).find(function(g) { return g.daysLeft === 1; });
    if (urgentGate) {
      SL.core.notify.push({
        tag: "УГРОЗА ПРОРЫВА", ico: "🌀", tone: "danger",
        title: "Прорыв Врат [" + urgentGate.rank + "] через 1 день!",
        text: "Район " + urgentGate.district + " — завтра произойдёт прорыв, если разлом не закроют!",
        action: "gates"
      });
    }
  };

  // Уведомление, когда Срочное задание выполнено и ждёт Лут-бокс!
  if (SL.core.repSolo && SL.core.repSolo.progressUrgent) {
    var origProgU = SL.core.repSolo.progressUrgent;
    SL.core.repSolo.progressUrgent = function(metric, amount) {
      var s = SL.core.state.run;
      var wasDone = !!(s && s.urgentSystemQuest && s.urgentSystemQuest.progress >= s.urgentSystemQuest.goal);
      origProgU.call(this, metric, amount);
      var isDoneNow = !!(s && s.urgentSystemQuest && !s.urgentSystemQuest.claimed && s.urgentSystemQuest.progress >= s.urgentSystemQuest.goal);
      if (!wasDone && isDoneNow) {
        SL.core.notify.push({
          tag: "ЛУТ-БОКС ГОТОВ", ico: "🎁", tone: "gold",
          title: "Срочное задание Системы выполнено!",
          text: "Забери 🎁 Лут-бокс Системы (шанс 5% на Ключ Соло-Данжа)!",
          action: "solo_hub"
        });
      }
    };
  }

  // 6. КНОПКА КОЛОКОЛЬЧИКА 🔔 В ЛИПКОЙ ШАПКЕ (.top-hud) + СРОЧНАЯ ПЛАШКА РЕЙДА ГИЛЬДИИ В СЕУЛЕ!
  var origTabCityN = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCityN.call(this);
    var s = SL.core.state.run;
    if (s && s.joinedGuild) {
      SL.core.guildService.ensureFields(s);
      var mr = s.joinedGuild.mandatoryRaid;
      if (mr && !mr.completed) {
        var dRem = Math.max(0, mr.dueDay - s.day);
        var btnCls = dRem <= 1 ? "btn-danger pulse-alert" : "btn-gold";
        var dutyBanner = '<button class="btn ' + btnCls + '" onclick="SL.core.guildService.startMandatoryGuildRaid()">🏛 ОБЯЗАТЕЛЬНЫЙ РЕЙД ГИЛЬДИИ [' + mr.gateRank + '] • Срок: ' + (dRem === 0 ? "СЕГОДНЯ!" : dRem + " дн.") + ' (Штраф 500к ₩) ▸</button>';
        var anchor = '<div class="sys-panel pad stack">';
        var idx = html.indexOf(anchor);
        if (idx !== -1) html = html.slice(0, idx) + dutyBanner + html.slice(idx);
      }
    }
    return html;
  };

  var origRenderBell = SL.ui.render;
  SL.ui.render = function() {
    origRenderBell.call(this);
    var s = SL.core.state.run;
    if (!s) return;
    var hudRow1 = document.querySelector(".top-hud .hud-row-1");
    if (!hudRow1 || hudRow1.querySelector(".hud-bell-btn")) return;

    var menuBtn = hudRow1.querySelector(".hud-menu-btn");
    if (!menuBtn || !menuBtn.parentNode) return;

    var unread = SL.core.notify.unreadCount(s);
    var bell = document.createElement("button");
    bell.className = "hud-bell-btn" + (unread > 0 ? " has-unread" : "");
    bell.title = "Центр Уведомлений";
    bell.innerHTML = '<span class="bell-glyph">🔔</span>' + (unread > 0 ? '<span class="hud-bell-badge">' + (unread > 9 ? "9+" : unread) + '</span>' : '');
    bell.onclick = function() { SL.core.notify.openCenterModal(); };
    menuBtn.parentNode.insertBefore(bell, menuBtn);
  };

  // Подзаголовок Главного Меню v0.7.5
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.4 • Тактическое PvP, Честная Лестница Арены и Классическая Раскладка Боя",
      "v0.7.5 • Контракты Гильдий (≥25 дн.), Обязательные Рейды 8/8 и Анимированные Уведомления"
    );
  };
})();
