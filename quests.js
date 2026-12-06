window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 6/15 (v0.5.5): СИСТЕМА КВЕСТОВ И ТРЕКЕР ЦЕЛЕЙ
// 4 категории: Главные (10), Срочные Системы (с таймером), Побочные (8)
// и Гильдейские контракты (обновляются). Компактный трекер на экране!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.5";
}

// Дополнительный титул за прохождение всей главной линейки квестов
(function() {
  SL.data.titles = SL.data.titles || {};
  SL.data.titles.t_quest_master = {
    id: "t_quest_master",
    name: "Исполнитель Воли Системы",
    mods: { atkPct: 12, magicPct: 12, goldPct: 15, hpPct: 10 },
    desc: "Пройдены все 10 Главных квестов пути Охотника (+12% атак/магии, +15% Золота, +10% HP)."
  };
})();

window.SL.data.mainQuests = [
  {
    id: "qm_1", order: 1, title: "Первое испытание Врат",
    desc: "Зайди во Врата E-ранга во вкладке «🌀 Врата» и одолей финального Босса.",
    goTab: "gates",
    reward: { gold: 120, won: 45000, rep: 8 },
    progress: function(s) { return { cur: Math.min(1, s.gatesCleared || 0), max: 1 }; }
  },
  {
    id: "qm_2", order: 2, title: "Сила Магазина Системы",
    desc: "Купи за Золото Системы и вставь в Ячейки Профиля минимум 2 навыка.",
    goTab: "skills",
    reward: { gold: 150, won: 55000, rep: 6 },
    progress: function(s) { return { cur: Math.min(2, (s.equippedSkills || []).length), max: 2 }; }
  },
  {
    id: "qm_3", order: 3, title: "Связи и первый напарник",
    desc: "Поговори с охотниками в «🌍 Мир → Биржа NPC» и найми хотя бы 1 напарника в отряд.",
    goTab: "world",
    reward: { gold: 190, won: 75000, rep: 10 },
    progress: function(s) { return { cur: Math.min(1, (s.party || []).length), max: 1 }; }
  },
  {
    id: "qm_4", order: 4, title: "Переоценка на D-ранг",
    desc: "Набери нужный Уровень, Силу и Репутацию, затем нажми «🏛 Переоценка» в Сеуле.",
    goTab: "city",
    reward: { gold: 340, won: 130000, rep: 15 },
    progress: function(s) { return { cur: Math.min(1, SL.core.state.getRankIndex(s.rank)), max: 1 }; }
  },
  {
    id: "qm_5", order: 5, title: "Командный штурм D-врат",
    desc: "Собери отряд (≥ 2 напарников) или добери рандомов и закрой Врата D-ранга или выше.",
    goTab: "gates",
    reward: { gold: 560, won: 240000, rep: 20 },
    progress: function(s) {
      var st = (s.questStats || {});
      return { cur: Math.min(1, st.gatesDPlus || 0), max: 1 };
    }
  },
  {
    id: "qm_6", order: 6, title: "Имя в Сеуле (C-ранг)",
    desc: "Получи официальный C-ранг и подними Стиль одежды/жилья до ≥ 15.",
    goTab: "shop",
    reward: { gold: 980, won: 460000, rep: 28 },
    progress: function(s) {
      var a = SL.core.state.getRankIndex(s.rank) >= 2 ? 1 : 0;
      var b = SL.core.state.getStyleScore() >= 15 ? 1 : 0;
      return { cur: a + b, max: 2 };
    }
  },
  {
    id: "qm_7", order: 7, title: "Дипломатия и B-ранг",
    desc: "Получи B-ранг и подними отношения с любой гильдией до Дружбы (≥ 15).",
    goTab: "world",
    reward: { gold: 1850, won: 920000, rep: 40 },
    progress: function(s) {
      var rOk = SL.core.state.getRankIndex(s.rank) >= 3 ? 1 : 0;
      var gr = s.guildRelations || {};
      var gOk = Object.keys(gr).some(function(k) { return gr[k] >= 15; }) ? 1 : 0;
      return { cur: rOk + gOk, max: 2 };
    }
  },
  {
    id: "qm_8", order: 8, title: "Собственное знамя",
    desc: "Оснуй свою Гильдию в «🌍 Мир → Гильдии Кореи» (или получи A-ранг).",
    goTab: "world",
    reward: { gold: 3200, won: 1650000, rep: 65 },
    progress: function(s) {
      var ok = (!!s.guild || SL.core.state.getRankIndex(s.rank) >= 4) ? 1 : 0;
      return { cur: ok, max: 1 };
    }
  },
  {
    id: "qm_9", order: 9, title: "Элита Кореи (S-ранг)",
    desc: "Достигни S-ранга и закрой хотя бы 1 Мировой Кризис во вкладке «🔥 Эндгейм».",
    goTab: "world",
    reward: { gold: 7600, won: 4200000, rep: 120 },
    progress: function(s) {
      var a = SL.core.state.getRankIndex(s.rank) >= 5 ? 1 : 0;
      var b = (s.clearedCrises && s.clearedCrises.length >= 1) ? 1 : 0;
      return { cur: a + b, max: 2 };
    }
  },
  {
    id: "qm_10", order: 10, title: "Повелитель Разломов",
    desc: "Закрой SS-врата (Камиш) или одолей Архитектора Системы в финале сюжета.",
    goTab: "gates",
    reward: { gold: 20000, won: 10000000, rep: 250, titleId: "t_quest_master" },
    progress: function(s) {
      var st = s.questStats || {};
      var ok = ((st.gatesSS || 0) >= 1 || (s.jinwooArc && s.jinwooArc.architectCleared)) ? 1 : 0;
      return { cur: ok, max: 1 };
    }
  }
];

window.SL.data.sideQuests = [
  {
    id: "qs_slayer_50", title: "Чистильщик Орд",
    desc: "Уничтожь 50 монстров во Вратах (орды засчитываются целиком).",
    goTab: "gates",
    reward: { gold: 280, won: 110000, rep: 10 },
    progress: function(s) { return { cur: Math.min(50, s.monstersKilled || 0), max: 50 }; }
  },
  {
    id: "qs_slayer_250", title: "Гроза Подземелий",
    desc: "Уничтожь 250 монстров во Вратах Сеула.",
    goTab: "gates",
    reward: { gold: 1250, won: 520000, rep: 25 },
    progress: function(s) { return { cur: Math.min(250, s.monstersKilled || 0), max: 250 }; }
  },
  {
    id: "qs_talk_5", title: "Уши на улицах Сеула",
    desc: "Проведи 5 бесед с разными охотниками (кнопка «💬 Поговорить»).",
    goTab: "world",
    reward: { gold: 240, won: 95000, rep: 12 },
    progress: function(s) { return { cur: Math.min(5, (s.questStats && s.questStats.talksCount) || 0), max: 5 }; }
  },
  {
    id: "qs_social_3", title: "Доверенный командир",
    desc: "Доведи отношения до уровня «💚 Доверие» (≥ 15) с 3 разными охотниками.",
    goTab: "world",
    reward: { gold: 450, won: 185000, rep: 16 },
    progress: function(s) {
      var hr = s.hunterRelations || {};
      var cnt = Object.keys(hr).filter(function(k) { return hr[k] >= 15; }).length;
      return { cur: Math.min(3, cnt), max: 3 };
    }
  },
  {
    id: "qs_blood_bond", title: "Кровное братство",
    desc: "Доведи отношения до «💜 Кровного братства» (≥ 75) хотя бы с 1 охотником.",
    goTab: "world",
    reward: { gold: 1450, won: 480000, rep: 28 },
    progress: function(s) {
      var hr = s.hunterRelations || {};
      var best = 0;
      Object.keys(hr).forEach(function(k) { if (hr[k] > best) best = hr[k]; });
      return { cur: Math.min(75, Math.max(0, best)), max: 75 };
    }
  },
  {
    id: "qs_rich_gate", title: "По горячей наводке",
    desc: "Получи наводку на Врата в диалоге с NPC и закрой «★ НАВОДКУ».",
    goTab: "gates",
    reward: { gold: 480, won: 210000, rep: 15 },
    progress: function(s) { return { cur: Math.min(1, (s.questStats && s.questStats.richGatesCleared) || 0), max: 1 }; }
  },
  {
    id: "qs_artifacts_3", title: "Коллекционер Реликвий",
    desc: "Экипируй артефакты сразу во все 3 слота (Кольцо, Амулет, Руна Ядра).",
    goTab: "shop",
    reward: { gold: 880, won: 340000, rep: 18 },
    progress: function(s) {
      var cnt = (s.ringId ? 1 : 0) + (s.amuletId ? 1 : 0) + (s.runeId ? 1 : 0);
      return { cur: cnt, max: 3 };
    }
  },
  {
    id: "qs_duelist", title: "Вызов мастерам",
    desc: "Одержи победу в 2 дуэлях против именных охотников.",
    goTab: "world",
    reward: { gold: 680, won: 260000, rep: 22 },
    progress: function(s) { return { cur: Math.min(2, (s.questStats && s.questStats.duelsWon) || 0), max: 2 }; }
  },
  {
    id: "qs_guild_ally", title: "Союзник Гильдий",
    desc: "Достигни статуса «🤝 Союз» (Отн. ≥ 50) хотя бы с 1 гильдией через Досье.",
    goTab: "world",
    reward: { gold: 1150, won: 520000, rep: 35 },
    progress: function(s) {
      var gr = s.guildRelations || {};
      var best = 0;
      Object.keys(gr).forEach(function(k) { if (gr[k] > best) best = gr[k]; });
      return { cur: Math.min(50, Math.max(0, best)), max: 50 };
    }
  }
];

SL.core.quests = {
  tab: "main", // main | urgent | side | guild

  ensureFields: function(s) {
    if (!s) return;
    if (!Array.isArray(s.claimedQuests)) s.claimedQuests = [];
    if (!s.questStats || typeof s.questStats !== "object") {
      s.questStats = {
        gatesDPlus: 0, gatesSS: 0, talksCount: 0, richGatesCleared: 0,
        duelsWon: 0, poiseBreaks: 0, subcontractsDone: 0, trainsDone: 0, jobsDone: 0
      };
    }
    if (typeof s.urgentQuest === "undefined") s.urgentQuest = null;
    if (typeof s.lastUrgentDay !== "number") s.lastUrgentDay = 0;
    if (!Array.isArray(s.guildContracts)) s.guildContracts = []; // До 3 доступных/активных контрактов
    if (typeof s.contractsRefreshDay !== "number") s.contractsRefreshDay = 0;
    if (typeof s.pinnedQuestId === "undefined") s.pinnedQuestId = null;

    if (s.guildContracts.length === 0) {
      this.refreshGuildContracts(s, true);
    }
  },

  // === ГЕНЕРАЦИЯ ГИЛЬДЕЙСКИХ КОНТРАКТОВ ===
  refreshGuildContracts: function(s, silent) {
    if (!s) s = SL.core.state.run;
    if (!s) return;
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var scaleWon = [55000, 125000, 290000, 680000, 1600000, 3900000, 9000000][rIdx] || 55000;
    var scaleGold = [95, 220, 520, 1200, 2900, 7200, 18000][rIdx] || 95;
    var mobTarget = [6, 16, 30, 55, 90, 130, 180][rIdx] || 6;
    var guildsPool = SL.data.koreanGuilds || [];

    function pickGuild() {
      if (!guildsPool.length) return { id: "kg_hunters", name: "Гильдия «Охотники»" };
      return guildsPool[Math.floor(Math.random() * guildsPool.length)];
    }

    var g1 = pickGuild(), g2 = pickGuild(), g3 = pickGuild();
    var templates = [
      {
        id: "gc_mobs_" + s.day,
        guildId: g1.id, guildName: g1.name,
        title: "Зачистка монстров (" + mobTarget + ")",
        desc: "Уничтожь " + mobTarget + " монстров во Вратах по заказу «" + g1.name + "».",
        metric: "monstersKilled", target: mobTarget, goTab: "gates",
        reward: { won: scaleWon, gold: scaleGold, rep: 8 + rIdx * 3, guildRel: 8 }
      },
      {
        id: "gc_gate_" + s.day,
        guildId: g2.id, guildName: g2.name,
        title: "Закрыть 1 Врата",
        desc: "Полностью закрой любые Врата с убийством Босса для отчёта «" + g2.name + "».",
        metric: "gatesCleared", target: 1, goTab: "gates",
        reward: { won: Math.round(scaleWon * 1.15), gold: Math.round(scaleGold * 1.2), rep: 10 + rIdx * 4, guildRel: 10 }
      },
      {
        id: "gc_boss_" + s.day,
        guildId: g3.id, guildName: g3.name,
        title: "Охота на Босса (×1)",
        desc: "Победи 1 Босса Врат или Данжа по заказу «" + g3.name + "».",
        metric: "bossesKilled", target: 1, goTab: "gates",
        reward: { won: Math.round(scaleWon * 1.05), gold: Math.round(scaleGold * 1.15), rep: 10 + rIdx * 3, guildRel: 9 }
      }
    ];

    // Сохраняем уже принятые и не сданные контракты, обновляя только свободные слоты
    var kept = (s.guildContracts || []).filter(function(c) { return c.accepted && !c.claimed; });
    var out = kept.slice(0, 3);
    templates.forEach(function(tpl) {
      if (out.length < 3 && !out.some(function(x) { return x.metric === tpl.metric; })) {
        tpl.accepted = false;
        tpl.claimed = false;
        tpl.startVal = 0;
        out.push(tpl);
      }
    });
    s.guildContracts = out;
    s.contractsRefreshDay = s.day;
    if (!silent) SL.core.state.addLog("neutral", "📋 Обновлена доска гильдейских контрактов.");
  },

  getMetricValue: function(s, metric) {
    if (!s) return 0;
    var st = s.questStats || {};
    if (metric === "monstersKilled") return s.monstersKilled || 0;
    if (metric === "gatesCleared") return s.gatesCleared || 0;
    if (metric === "bossesKilled") return s.bossesKilled || 0;
    if (metric === "poiseBreaks") return s.bossesKilled || 0;
    if (metric === "talksCount") return st.talksCount || 0;
    if (metric === "trainsDone") return st.trainsDone || 0;
    if (metric === "jobsDone") return st.jobsDone || 0;
    return 0;
  },

  acceptGuildContract: function(cid) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var c = s.guildContracts.find(function(x) { return x.id === cid; });
    if (!c || c.accepted) return;
    c.accepted = true;
    c.startVal = this.getMetricValue(s, c.metric);
    SL.core.state.addLog("sys", "🏛 Взят контракт гильдии «" + c.guildName + "»: " + c.title + ".");
    SL.ui.toast("Контракт принят: " + c.title, "gold");
    SL.core.state.saveRun();
    this.openJournalModal();
    SL.ui.render();
  },

  // === СРОЧНЫЕ КВЕСТЫ СИСТЕМЫ (С ТАЙМЕРОМ) ===
  tickUrgentQuest: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);

    // Обновление гильдейских контрактов раз в 3 дня
    if (s.day - s.contractsRefreshDay >= 3) {
      this.refreshGuildContracts(s, false);
    }

    if (s.urgentQuest && !s.urgentQuest.claimed) {
      s.urgentQuest.daysLeft -= 1;
      if (s.urgentQuest.daysLeft <= 0) {
        var uq = s.urgentQuest;
        var pr = this.getUrgentProgress(s, uq);
        if (pr.cur >= pr.max) {
          // Авто-сдача, если игрок выполнил, но забыл нажать кнопку!
          this.claimUrgent(true);
        } else {
          s.urgentQuest = null;
          s.fatigue = Math.min(100, s.fatigue + 25);
          s.reputation -= 6;
          SL.core.state.addLog("bad", "⏳ ПРОВАЛ СРОЧНОГО КВЕСТА СИСТЕМЫ «" + uq.title + "»! Штраф Системы: +25% усталости, Репутация -6.");
        }
      }
      return;
    }

    // Спавн нового срочного квеста каждые 3 дня (начиная с 2-го дня)
    if (!s.urgentQuest && s.day >= 2 && (s.day - s.lastUrgentDay >= 3)) {
      this.spawnUrgentQuest(s);
    }
  },

  spawnUrgentQuest: function(s) {
    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var goldBase = [110, 240, 560, 1300, 3100, 7500, 18000][rIdx] || 110;
    var mobCnt = [5, 12, 24, 42, 70, 100, 140][rIdx] || 5;
    var pool = [
      {
        id: "uq_train_" + s.day,
        title: "Срочно: Закалка Игрока",
        desc: "Проведи 2 тренировки (улица или Додзё) за 3 дня.",
        metric: "trainsDone", target: 2, daysLeft: 3, goTab: "city",
        reward: { gold: goldBase, statPoint: 1, rep: 6 }
      },
      {
        id: "uq_hunt_" + s.day,
        title: "Срочно: Истребление орды (" + mobCnt + ")",
        desc: "Убей " + mobCnt + " монстров во Вратах за 3 дня.",
        metric: "monstersKilled", target: mobCnt, daysLeft: 3, goTab: "gates",
        reward: { gold: Math.round(goldBase * 1.25), statPoint: 1, rep: 8 }
      },
      {
        id: "uq_boss_" + s.day,
        title: "Срочно: Охота на Босса",
        desc: "Победи 1 Босса во Вратах за 3 дня.",
        metric: "bossesKilled", target: 1, daysLeft: 3, goTab: "gates",
        reward: { gold: Math.round(goldBase * 1.2), statPoint: 1, rep: 8 }
      },
      {
        id: "uq_talk_" + s.day,
        title: "Срочно: Сбор разведданных",
        desc: "Поговори с 2 разными охотниками (💬) за 2 дня.",
        metric: "talksCount", target: 2, daysLeft: 2, goTab: "world",
        reward: { gold: goldBase, won: 45000 + rIdx * 40000, rep: 8 }
      }
    ];
    var pick = Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);
    pick.startVal = this.getMetricValue(s, pick.metric);
    pick.claimed = false;
    s.urgentQuest = pick;
    s.lastUrgentDay = s.day;
    SL.core.state.addLog("sys", "⏳ [СИСТЕМА] НОВЫЙ СРОЧНЫЙ КВЕСТ: «" + pick.title + "» (Срок: " + pick.daysLeft + " дн.)!");
  },

  getUrgentProgress: function(s, uq) {
    if (!uq) return { cur: 0, max: 1 };
    var delta = Math.max(0, this.getMetricValue(s, uq.metric) - (uq.startVal || 0));
    return { cur: Math.min(uq.target, delta), max: uq.target };
  },

  // === СДАЧА КВЕСТОВ ===
  applyReward: function(s, rew, label) {
    var parts = [];
    if (rew.gold) { s.gold += rew.gold; parts.push("+" + rew.gold.toLocaleString("ru-RU") + " 🪙"); }
    if (rew.won) { s.won += rew.won; parts.push("+" + rew.won.toLocaleString("ru-RU") + " ₩"); }
    if (rew.rep) { SL.core.state.addReputation(rew.rep); parts.push("+" + rew.rep + " Реп."); }
    if (rew.statPoint) { s.statPoints += rew.statPoint; parts.push("+" + rew.statPoint + " очко стата"); }
    if (rew.titleId && SL.core.endgame) { SL.core.endgame.awardTitle(rew.titleId); }
    SL.core.state.addLog("sys", "✅ КВЕСТ ВЫПОЛНЕН «" + label + "»: " + parts.join(", ") + "!");
    SL.ui.spawnFloatText("КВЕСТ ВЫПОЛНЕН!", "#fbbf24");
    SL.ui.toast("Награда: " + parts.join(", "), "gold");
  },

  claimMainOrSide: function(qid, isMain) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.claimedQuests.indexOf(qid) !== -1) return;
    var list = isMain ? SL.data.mainQuests : SL.data.sideQuests;
    var q = list.find(function(x) { return x.id === qid; });
    if (!q) return;
    var pr = q.progress(s);
    if (pr.cur < pr.max) { SL.ui.toast("Условия задания ещё не выполнены!", "warn"); return; }

    s.claimedQuests.push(qid);
    if (s.pinnedQuestId === qid) s.pinnedQuestId = null;
    this.applyReward(s, q.reward, q.title);
    SL.core.state.saveRun();
    if (!document.getElementById("modal-overlay").classList.contains("hidden")) {
      this.openJournalModal();
    }
    SL.ui.render();
  },

  claimUrgent: function(silentModal) {
    var s = SL.core.state.run;
    if (!s || !s.urgentQuest || s.urgentQuest.claimed) return;
    var uq = s.urgentQuest;
    var pr = this.getUrgentProgress(s, uq);
    if (pr.cur < pr.max) { SL.ui.toast("Срочный квест ещё не выполнен!", "warn"); return; }
    uq.claimed = true;
    if (s.pinnedQuestId === uq.id) s.pinnedQuestId = null;
    this.applyReward(s, uq.reward, uq.title);
    s.urgentQuest = null;
    SL.core.state.saveRun();
    if (!silentModal && !document.getElementById("modal-overlay").classList.contains("hidden")) {
      this.openJournalModal();
    }
    SL.ui.render();
  },

  claimGuildContract: function(cid) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var c = s.guildContracts.find(function(x) { return x.id === cid; });
    if (!c || !c.accepted || c.claimed) return;
    var cur = Math.max(0, this.getMetricValue(s, c.metric) - (c.startVal || 0));
    if (cur < c.target) { SL.ui.toast("Контракт ещё не выполнен!", "warn"); return; }
    c.claimed = true;
    if (s.pinnedQuestId === c.id) s.pinnedQuestId = null;
    if (c.guildId && c.reward.guildRel && SL.core.guilds) {
      SL.core.guilds.changeRelation(c.guildId, c.reward.guildRel);
    }
    this.applyReward(s, c.reward, c.title);
    SL.core.state.saveRun();
    if (!document.getElementById("modal-overlay").classList.contains("hidden")) {
      this.openJournalModal();
    }
    SL.ui.render();
  },

  pinQuest: function(qid) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    s.pinnedQuestId = (s.pinnedQuestId === qid) ? null : qid;
    SL.ui.toast(s.pinnedQuestId ? "Квест закреплён в трекере!" : "Автовыбор трекера включён.");
    SL.core.state.saveRun();
    this.openJournalModal();
    SL.ui.render();
  },

  // === ПОИСК ТЕКУЩЕЙ ЦЕЛИ ДЛЯ КОМПАКТНОГО ТРЕКЕРА ===
  getAllTrackable: function(s) {
    if (!s) return [];
    this.ensureFields(s);
    var items = [];

    if (s.urgentQuest && !s.urgentQuest.claimed) {
      var up = this.getUrgentProgress(s, s.urgentQuest);
      items.push({
        id: s.urgentQuest.id, kind: "urgent", badge: "⏳ СРОЧНО (" + s.urgentQuest.daysLeft + " дн.)",
        title: s.urgentQuest.title, desc: s.urgentQuest.desc,
        cur: up.cur, max: up.max, ready: up.cur >= up.max, goTab: s.urgentQuest.goTab
      });
    }

    // Текущий ближайший не выполненный Главный квест
    var nextMain = SL.data.mainQuests.find(function(q) { return s.claimedQuests.indexOf(q.id) === -1; });
    if (nextMain) {
      var mp = nextMain.progress(s);
      items.push({
        id: nextMain.id, kind: "main", badge: "📌 ГЛАВНЫЙ " + nextMain.order + "/" + SL.data.mainQuests.length,
        title: nextMain.title, desc: nextMain.desc,
        cur: mp.cur, max: mp.max, ready: mp.cur >= mp.max, goTab: nextMain.goTab
      });
    }

    // Активные гильдейские контракты
    (s.guildContracts || []).forEach(function(c) {
      if (!c.accepted || c.claimed) return;
      var cur = Math.min(c.target, Math.max(0, SL.core.quests.getMetricValue(s, c.metric) - (c.startVal || 0)));
      items.push({
        id: c.id, kind: "guild", badge: "🏛 КОНТРАКТ",
        title: c.title, desc: c.desc,
        cur: cur, max: c.target, ready: cur >= c.target, goTab: c.goTab
      });
    });

    // Побочные квесты
    SL.data.sideQuests.forEach(function(q) {
      if (s.claimedQuests.indexOf(q.id) !== -1) return;
      var sp = q.progress(s);
      items.push({
        id: q.id, kind: "side", badge: "🌿 ПОБОЧНЫЙ",
        title: q.title, desc: q.desc,
        cur: sp.cur, max: sp.max, ready: sp.cur >= sp.max, goTab: q.goTab
      });
    });

    return items;
  },

  countReady: function(s) {
    return this.getAllTrackable(s).filter(function(x) { return x.ready; }).length;
  },

  getTrackedQuest: function(s) {
    var all = this.getAllTrackable(s);
    if (!all.length) return null;
    // 1. Если какой-то квест уже готов к сдаче — подсвечиваем его первым!
    var readyOne = all.find(function(x) { return x.ready; });
    if (readyOne) return readyOne;
    // 2. Если игрок закрепил конкретный квест — показываем его
    if (s.pinnedQuestId) {
      var pinned = all.find(function(x) { return x.id === s.pinnedQuestId; });
      if (pinned) return pinned;
    }
    // 3. Иначе срочный, либо ближайший главный квест!
    return all.find(function(x) { return x.kind === "main"; }) || all[0];
  },

  renderCompactTracker: function() {
    var s = SL.core.state.run;
    if (!s) return "";
    var readyCnt = this.countReady(s);
    var tr = this.getTrackedQuest(s);
    if (!tr) {
      return '<div class="card row-between" style="border-color:var(--success);cursor:pointer;font-size:11.5px;" onclick="SL.core.quests.openJournalModal()">' +
        '<span>📋 <b>Журнал Квестов:</b> все основные задания выполнены!</span><span class="pill">Открыть ▸</span></div>';
    }
    var pct = Math.max(0, Math.min(100, Math.round((tr.cur / Math.max(1, tr.max)) * 100)));
    var claimCall = tr.kind === "main" ? "SL.core.quests.claimMainOrSide('" + tr.id + "',true)"
      : (tr.kind === "side" ? "SL.core.quests.claimMainOrSide('" + tr.id + "',false)"
      : (tr.kind === "urgent" ? "SL.core.quests.claimUrgent(false)" : "SL.core.quests.claimGuildContract('" + tr.id + "')"));

    return '<div class="card stack" style="padding:8px 10px;border-color:' + (tr.ready ? "var(--gold)" : "var(--accent)") + ';background:' + (tr.ready ? "rgba(251,191,36,0.10)" : "rgba(14,165,233,0.08)") + ';">' +
      '<div class="row-between" style="font-size:11px;">' +
        '<span class="pill ' + (tr.ready ? "pill-gold" : (tr.kind === "urgent" ? "pill-danger" : "")) + '">' + tr.badge + '</span>' +
        '<button class="btn-ghost" style="border:none;font-size:11px;cursor:pointer;color:var(--accent);font-weight:800;" onclick="SL.core.quests.openJournalModal()">📋 Журнал' + (readyCnt > 0 ? ' <b class="txt-gold">(' + readyCnt + '!)</b>' : ' ▸') + '</button>' +
      '</div>' +
      '<div class="row-between" style="font-size:12px;"><b>' + tr.title + '</b><span class="txt-mono txt-accent">' + tr.cur + '/' + tr.max + '</span></div>' +
      '<div class="txt-dim" style="font-size:10.5px;">' + tr.desc + '</div>' +
      '<div class="bar-wrap" style="height:4px;"><div class="bar-fill ' + (tr.ready ? "bar-poise" : "bar-exp") + '" style="width:' + pct + '%"></div></div>' +
      (tr.ready
        ? '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11.5px;" onclick="' + claimCall + '">🏆 ЗАБРАТЬ НАГРАДУ ЗА КВЕСТ!</button>'
        : (tr.goTab && SL.core.state.tab !== tr.goTab ? '<button class="btn btn-ghost" style="padding:4px;font-size:10.5px;" onclick="SL.ui.goTab(\'' + tr.goTab + '\')">▸ Перейти к выполнению</button>' : '')) +
    '</div>';
  },

  setTab: function(t) {
    this.tab = t;
    this.openJournalModal();
  },

  formatReward: function(r) {
    var out = [];
    if (r.gold) out.push("🪙" + r.gold.toLocaleString("ru-RU"));
    if (r.won) out.push("₩" + (r.won >= 1000000 ? (r.won / 1000000).toFixed(1) + "М" : Math.round(r.won / 1000) + "к"));
    if (r.rep) out.push("★" + r.rep + " Реп.");
    if (r.statPoint) out.push("+1 Стат");
    if (r.guildRel) out.push("+" + r.guildRel + " Отн. гильдии");
    if (r.titleId) out.push("🏆 Титул");
    return out.join(" • ");
  },

  openJournalModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var t = this.tab;
    var self = this;

    var tabsHtml = [
      { id: "main", lbl: "📌 Главные" },
      { id: "urgent", lbl: "⏳ Срочные" + (s.urgentQuest ? " (1)" : "") },
      { id: "side", lbl: "🌿 Побочные" },
      { id: "guild", lbl: "🏛 Контракты" }
    ].map(function(x) {
      return '<button class="chip ' + (t === x.id ? "active" : "") + '" onclick="SL.core.quests.setTab(\'' + x.id + '\')">' + x.lbl + '</button>';
    }).join("");

    var body = "";
    if (t === "main") {
      var doneMain = SL.data.mainQuests.filter(function(q) { return s.claimedQuests.indexOf(q.id) !== -1; }).length;
      body = '<div class="txt-dim" style="font-size:11px;">Пройдено главных этапов: <b>' + doneMain + ' / ' + SL.data.mainQuests.length + '</b></div>' +
        SL.data.mainQuests.map(function(q) {
          var claimed = s.claimedQuests.indexOf(q.id) !== -1;
          var pr = q.progress(s);
          var ready = !claimed && pr.cur >= pr.max;
          var pinned = s.pinnedQuestId === q.id;
          return '<div class="card stack" style="' + (claimed ? "opacity:0.55;border-color:var(--success);" : (ready ? "border-color:var(--gold);background:rgba(251,191,36,0.09);" : "")) + '">' +
            '<div class="row-between"><b>' + (claimed ? "✔ " : q.order + ". ") + q.title + '</b><span class="txt-mono ' + (ready ? "txt-gold" : "txt-accent") + '">' + (claimed ? "Сдано" : pr.cur + "/" + pr.max) + '</span></div>' +
            '<div class="txt-dim" style="font-size:11px;">' + q.desc + '</div>' +
            '<div class="txt-gold" style="font-size:10.5px;">Награда: ' + self.formatReward(q.reward) + '</div>' +
            (!claimed ? '<div class="grid-2">' +
              (ready
                ? '<button class="btn btn-gold" style="padding:5px;font-size:11px;" onclick="SL.core.quests.claimMainOrSide(\'' + q.id + '\',true)">🏆 Забрать</button>'
                : '<button class="btn btn-ghost" style="padding:5px;font-size:11px;" onclick="SL.ui.closeModal();SL.ui.goTab(\'' + q.goTab + '\')">▸ К цели</button>') +
              '<button class="btn ' + (pinned ? "btn-primary" : "btn-ghost") + '" style="padding:5px;font-size:11px;" onclick="SL.core.quests.pinQuest(\'' + q.id + '\')">' + (pinned ? "📍 В трекере" : "📌 Закрепить") + '</button>' +
            '</div>' : '') +
          '</div>';
        }).join("");
    } else if (t === "urgent") {
      if (!s.urgentQuest) {
        var nextIn = Math.max(1, 3 - (s.day - s.lastUrgentDay));
        body = '<div class="card txt-dim" style="font-size:12px;">Сейчас нет активного Срочного квеста Системы. Следующее испытание придёт примерно через <b>' + nextIn + ' дн.</b></div>';
      } else {
        var uq = s.urgentQuest, up = this.getUrgentProgress(s, uq), uReady = up.cur >= up.max;
        body = '<div class="card card-danger stack">' +
          '<div class="row-between"><b>⏳ ' + uq.title + '</b><span class="pill pill-danger">Осталось ' + uq.daysLeft + ' дн.</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + uq.desc + '</div>' +
          '<div class="row-between" style="font-size:11.5px;"><span>Прогресс: <b class="txt-gold">' + up.cur + ' / ' + up.max + '</b></span><span class="txt-gold">' + self.formatReward(uq.reward) + '</span></div>' +
          '<div class="txt-danger" style="font-size:10.5px;">⚠ Штраф за провал: +25% усталости и -6 Репутации!</div>' +
          (uReady
            ? '<button class="btn btn-gold pulse-alert" onclick="SL.core.quests.claimUrgent(false)">🏆 Забрать награду Системы!</button>'
            : '<button class="btn btn-primary" onclick="SL.core.quests.pinQuest(\'' + uq.id + '\')">📍 Закрепить в трекере</button>') +
        '</div>';
      }
    } else if (t === "side") {
      body = SL.data.sideQuests.map(function(q) {
        var claimed = s.claimedQuests.indexOf(q.id) !== -1;
        var pr = q.progress(s), ready = !claimed && pr.cur >= pr.max;
        var pinned = s.pinnedQuestId === q.id;
        return '<div class="card stack" style="' + (claimed ? "opacity:0.55;border-color:var(--success);" : (ready ? "border-color:var(--gold);" : "")) + '">' +
          '<div class="row-between"><b>' + (claimed ? "✔ " : "🌿 ") + q.title + '</b><span class="txt-mono ' + (ready ? "txt-gold" : "txt-accent") + '">' + (claimed ? "Сдано" : pr.cur + "/" + pr.max) + '</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">' + q.desc + '</div>' +
          '<div class="txt-gold" style="font-size:10.5px;">Награда: ' + self.formatReward(q.reward) + '</div>' +
          (!claimed ? '<div class="grid-2">' +
            (ready
              ? '<button class="btn btn-gold" style="padding:5px;font-size:11px;" onclick="SL.core.quests.claimMainOrSide(\'' + q.id + '\',false)">🏆 Забрать</button>'
              : '<button class="btn btn-ghost" style="padding:5px;font-size:11px;" onclick="SL.ui.closeModal();SL.ui.goTab(\'' + q.goTab + '\')">▸ К цели</button>') +
            '<button class="btn ' + (pinned ? "btn-primary" : "btn-ghost") + '" style="padding:5px;font-size:11px;" onclick="SL.core.quests.pinQuest(\'' + q.id + '\')">' + (pinned ? "📍 В трекере" : "📌 Закрепить") + '</button>' +
          '</div>' : '') +
        '</div>';
      }).join("");
    } else {
      body = '<div class="txt-dim" style="font-size:11px;">Контракты гильдий обновляются каждые 3 дня. Выполняй их ради денег, Золота и отношений с гильдиями!</div>' +
        (s.guildContracts || []).map(function(c) {
          var cur = c.accepted ? Math.min(c.target, Math.max(0, self.getMetricValue(s, c.metric) - (c.startVal || 0))) : 0;
          var ready = c.accepted && !c.claimed && cur >= c.target;
          return '<div class="card stack" style="' + (c.claimed ? "opacity:0.5;border-color:var(--success);" : (ready ? "border-color:var(--gold);" : "")) + '">' +
            '<div class="row-between"><b>🏛 ' + c.title + '</b><span class="pill">' + c.guildName.replace("Гильдия ", "") + '</span></div>' +
            '<div class="txt-dim" style="font-size:11px;">' + c.desc + '</div>' +
            '<div class="row-between" style="font-size:10.5px;"><span class="txt-gold">' + self.formatReward(c.reward) + '</span>' + (c.accepted ? '<b class="txt-accent">' + cur + '/' + c.target + '</b>' : '<span class="txt-dim">Не принят</span>') + '</div>' +
            (c.claimed ? '<div class="txt-success" style="font-size:11px;">✔ Контракт закрыт</div>' :
              (!c.accepted
                ? '<button class="btn btn-primary" style="padding:6px;font-size:11px;" onclick="SL.core.quests.acceptGuildContract(\'' + c.id + '\')">📋 Принять контракт</button>'
                : (ready
                  ? '<button class="btn btn-gold pulse-alert" style="padding:6px;font-size:11px;" onclick="SL.core.quests.claimGuildContract(\'' + c.id + '\')">🏆 Сдать контракт</button>'
                  : '<button class="btn btn-ghost" style="padding:5px;font-size:11px;" onclick="SL.core.quests.pinQuest(\'' + c.id + '\')">📌 Закрепить в трекере</button>'))) +
          '</div>';
        }).join("");
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ 📋 ЖУРНАЛ КВЕСТОВ СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="chip-row">' + tabsHtml + '</div>' +
        '<div class="stack">' + body + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ СИСТЕМЫ КВЕСТОВ В ДВИЖОК (v0.5.5)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.quests.ensureFields(s);
    s.version = "0.5.5";
    return s;
  };

  // 2. Ежедневный тик срочных квестов и контрактов
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.quests.tickUrgentQuest();
    }
  };

  // 3. Трекинг игровых событий для квестов (тренировки, пробитие стойки, победы во Вратах/Дуэлях, диалоги)
  var origTrain = SL.core.world.doTrain;
  SL.core.world.doTrain = function(statKey) {
    var s = SL.core.state.run;
    var prevFat = s ? s.fatigue : 0;
    origTrain.call(this, statKey);
    if (s && s.fatigue !== prevFat) {
      SL.core.quests.ensureFields(s);
      s.questStats.trainsDone = (s.questStats.trainsDone || 0) + 1;
      SL.core.state.saveRun();
    }
  };

  var origPoise = SL.core.combat.damagePoise;
  SL.core.combat.damagePoise = function(e, amount) {
    var broke = origPoise.call(this, e, amount);
    if (broke && SL.core.state.run) {
      SL.core.quests.ensureFields(SL.core.state.run);
      SL.core.state.run.questStats.poiseBreaks = (SL.core.state.run.questStats.poiseBreaks || 0) + 1;
    }
    return broke;
  };

  var origOnVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var mode = c ? c.mode : null;
    var isGateBoss = !!(c && c.mode === "gate" && c.isBoss && s.currentGate);
    var gRank = isGateBoss ? s.currentGate.rank : null;
    var isRich = isGateBoss ? !!s.currentGate.isRichGate : false;
    origOnVic.call(this);
    if (s) {
      SL.core.quests.ensureFields(s);
      if (mode === "hunter_duel" || mode === "jinwoo_story_duel") {
        s.questStats.duelsWon = (s.questStats.duelsWon || 0) + 1;
      }
      if (isGateBoss) {
        if (gRank && SL.core.state.getRankIndex(gRank) >= 1) s.questStats.gatesDPlus = (s.questStats.gatesDPlus || 0) + 1;
        if (gRank === "SS") s.questStats.gatesSS = (s.questStats.gatesSS || 0) + 1;
        if (isRich) s.questStats.richGatesCleared = (s.questStats.richGatesCleared || 0) + 1;
      }
      SL.core.state.saveRun();
    }
  };

  if (SL.core.dialogue && SL.core.dialogue.pick) {
    var origPick = SL.core.dialogue.pick;
    SL.core.dialogue.pick = function(idx) {
      var s = SL.core.state.run;
      var wasActive = !!this.active;
      origPick.call(this, idx);
      if (wasActive && !this.active && s) {
        SL.core.quests.ensureFields(s);
        s.questStats.talksCount = (s.questStats.talksCount || 0) + 1;
        SL.core.state.saveRun();
      }
    };
  }

  // 4. Встраиваем компактный Трекер целей в 🏙 Сеул и кнопку 📋 Квесты прямо в верхний HUD!
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var tracker = SL.core.quests.renderCompactTracker();
    if (tracker) {
      html = html.replace('<div class="sys-panel pad stack">', tracker + '<div class="sys-panel pad stack">');
    }
    return html;
  };

  var origViewMain = SL.ui.viewMain;
  SL.ui.viewMain = function() {
    var html = origViewMain.call(this);
    var s = SL.core.state.run;
    if (s) {
      var rCnt = SL.core.quests.countReady(s);
      var qBtn = '<button class="hud-menu-btn' + (rCnt > 0 ? ' pulse-alert' : '') + '" style="' + (rCnt > 0 ? 'border-color:var(--gold);color:var(--gold);' : '') + '" onclick="SL.core.quests.openJournalModal()">📋' + (rCnt > 0 ? ' ' + rCnt + '!' : '') + '</button>';
      html = html.replace('<button class="hud-menu-btn" onclick="SL.ui.openPauseMenu()">☰</button>', qBtn + '<button class="hud-menu-btn" onclick="SL.ui.openPauseMenu()">☰</button>');
    }
    return html;
  };

  // 5. Подзаголовок Главного Меню v0.5.5
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.4 (Этап 5/15) • Мотивация Героя и Армия Теней Сон Джин-Ву",
      "v0.5.5 (Этап 6/15) • Система Квестов, Срочные Испытания и Трекер Целей"
    );
  };
})();
