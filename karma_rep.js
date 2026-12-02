window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 9/15 (v0.5.8): ГЛУБОКАЯ СИСТЕМА КАРМЫ И РЕПУТАЦИИ
// 2D-матрица (Мораль × Влияние) = 9 Архетипов,
// реакция светлых и тёмных NPC, динамика цен/налогов/камней,
// закрытые VIP-контракты Ассоциации и операции Теневого Синдиката,
// отмывание кармы и облавы на Изгоев!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.8";
}

SL.core.karmaRep = {
  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.lastKarmaActionDay !== "number") s.lastKarmaActionDay = 0;
    if (typeof s.lastExclusiveOpDay !== "number") s.lastExclusiveOpDay = 0;
    if (typeof s.lastMoralTickDay !== "number") s.lastMoralTickDay = 0;
  },

  // === 2D-АРХЕТИП: КАРМА (-100..+100) × РЕПУТАЦИЯ ===
  getArchetype: function(karmaOverride, repOverride) {
    var s = SL.core.state.run;
    var k = typeof karmaOverride === "number" ? karmaOverride : (s ? s.karma : 0);
    var r = typeof repOverride === "number" ? repOverride : (s ? s.reputation : 0);

    var moral = k >= 25 ? "light" : (k <= -25 ? "dark" : "neutral");
    var fame = r >= 150 ? "high" : (r >= 25 ? "mid" : "low");

    if (moral === "light" && fame === "high") {
      return {
        id: "saint_hero", title: "🌟 Святой Герой", css: "txt-success", moral: "light", fame: "high",
        atkPct: 4, crit: 2, def: 15, hpPct: 12, goldPct: 8, darkPayMult: 0.9,
        shopMult: 0.80, bmMult: 1.30, stoneRate: 0.26, bmStoneRate: 0.36,
        repReqMult: 0.80, clinicMult: 0.70, taxMult: 0.80, repGainMult: 1.30, legalHighBlocked: false,
        pros: "+12% HP, +15 защиты, +8% Золота, скидка -20% в магазинах, камни в Ассоциации по 26%, клиника -30%, VIP-контракты",
        cons: "Чёрный рынок +30% наценка, тёмные NPC относятся с подозрением"
      };
    }
    if (moral === "light" && fame === "mid") {
      return {
        id: "seoul_defender", title: "🛡 Защитник Сеула", css: "txt-accent", moral: "light", fame: "mid",
        atkPct: 2, crit: 0, def: 8, hpPct: 6, goldPct: 4, darkPayMult: 0.95,
        shopMult: 0.90, bmMult: 1.15, stoneRate: 0.23, bmStoneRate: 0.38,
        repReqMult: 0.88, clinicMult: 0.82, taxMult: 0.88, repGainMult: 1.18, legalHighBlocked: false,
        pros: "+6% HP, +8 защиты, скидка -10% в магазинах, камни по 23%, +18% к Репутации, VIP-контракты",
        cons: "Чёрный рынок +15% наценка, нет боевых бонусов злодея"
      };
    }
    if (moral === "light" && fame === "low") {
      return {
        id: "idealist", title: "🕯 Идеалист", css: "txt-accent", moral: "light", fame: "low",
        atkPct: 0, crit: 0, def: 4, hpPct: 4, goldPct: 0, darkPayMult: 1.0,
        shopMult: 0.95, bmMult: 1.10, stoneRate: 0.21, bmStoneRate: 0.38,
        repReqMult: 0.92, clinicMult: 0.88, taxMult: 0.94, repGainMult: 1.20, legalHighBlocked: false,
        pros: "+20% скорости роста Репутации, клиника -12%, скидка -5% в магазинах, светлые NPC добрее",
        cons: "Пока мало влияния для VIP-контрактов (нужна Реп. ≥ 25)"
      };
    }
    if (moral === "neutral" && fame === "high") {
      return {
        id: "gray_cardinal", title: "⚖ Серый Кардинал", css: "txt-gold", moral: "neutral", fame: "high",
        atkPct: 6, crit: 5, def: 6, hpPct: 4, goldPct: 12, darkPayMult: 1.10,
        shopMult: 0.90, bmMult: 0.92, stoneRate: 0.23, bmStoneRate: 0.42,
        repReqMult: 0.92, clinicMult: 0.90, taxMult: 0.92, repGainMult: 1.10, legalHighBlocked: false,
        pros: "+12% Золота, +6% урона, скидки и на Белом (-10%), и на Чёрном (-8%) рынках, камни 23%/42%",
        cons: "Нет крайних бонусов Святого или Теневого Короля"
      };
    }
    if (moral === "neutral" && fame === "mid") {
      return {
        id: "pragmatic_merc", title: "💼 Прагматик", css: "txt-dim", moral: "neutral", fame: "mid",
        atkPct: 3, crit: 2, def: 0, hpPct: 0, goldPct: 5, darkPayMult: 1.05,
        shopMult: 0.96, bmMult: 0.98, stoneRate: 0.21, bmStoneRate: 0.39,
        repReqMult: 0.98, clinicMult: 0.96, taxMult: 0.98, repGainMult: 1.05, legalHighBlocked: false,
        pros: "+5% Золота, +3% урона, свобода выбора между белыми и тёмными делами",
        cons: "Умеренные бонусы без специализации"
      };
    }
    if (moral === "neutral" && fame === "low") {
      return {
        id: "lone_hunter", title: "👤 Одиночка", css: "txt-dim", moral: "neutral", fame: "low",
        atkPct: 0, crit: 0, def: 0, hpPct: 0, goldPct: 0, darkPayMult: 1.0,
        shopMult: 1.00, bmMult: 1.00, stoneRate: 0.20, bmStoneRate: 0.38,
        repReqMult: 1.00, clinicMult: 1.00, taxMult: 1.00, repGainMult: 1.05, legalHighBlocked: false,
        pros: "Нейтральный старт без штрафов Ассоциации и Чёрного Рынка",
        cons: "Определись с путём (Карма + Репутация), чтобы открыть бонусы архетипа"
      };
    }
    if (moral === "dark" && fame === "high") {
      return {
        id: "shadow_king", title: "👑 Теневой Король", css: "txt-violet", moral: "dark", fame: "high",
        atkPct: 22, crit: 14, def: 4, hpPct: 0, goldPct: 25, darkPayMult: 1.35,
        shopMult: 1.15, bmMult: 0.80, stoneRate: 0.18, bmStoneRate: 0.48,
        repReqMult: 1.35, clinicMult: 1.45, taxMult: 1.25, repGainMult: 0.85, legalHighBlocked: true,
        pros: "+22% урона, +14% крита, +25% Золота, Чёрный рынок -20% и камни по 48%, операции Синдиката, Надзор боится тебя",
        cons: "Легальные магазины +15%, клиника +45%, светлые герои отказываются служить тебе"
      };
    }
    if (moral === "dark" && fame === "mid") {
      return {
        id: "ruthless_predator", title: "🗡 Хищник Тени", css: "txt-warn", moral: "dark", fame: "mid",
        atkPct: 14, crit: 9, def: 0, hpPct: 0, goldPct: 14, darkPayMult: 1.22,
        shopMult: 1.10, bmMult: 0.90, stoneRate: 0.19, bmStoneRate: 0.43,
        repReqMult: 1.45, clinicMult: 1.55, taxMult: 1.30, repGainMult: 0.80, legalHighBlocked: true,
        pros: "+14% урона, +9% крита, +14% Золота, Чёрный рынок -10% и камни по 43%, операции Синдиката",
        cons: "Переоценка +45% Реп., клиника +55%, закрыты элитные белые работы"
      };
    }
    // dark + low
    return {
      id: "outcast", title: "☠ Изгой-Мародёр", css: "txt-danger", moral: "dark", fame: "low",
      atkPct: 12, crit: 8, def: 0, hpPct: 0, goldPct: 10, darkPayMult: 1.18,
      shopMult: 1.18, bmMult: 0.95, stoneRate: 0.17, bmStoneRate: 0.40,
      repReqMult: 1.75, clinicMult: 1.95, taxMult: 1.45, repGainMult: 0.70, legalHighBlocked: true,
      pros: "+12% урона, +8% крита, +18% к тёмным делам, скидка -5% на Чёрном Рынке",
      cons: "ОПАСНО: облавы Надзора в городе, клиника почти x2, налоги +45%, переоценка +75% Реп."
    };
  },

  // === МОРАЛЬНЫЙ ПРОФИЛЬ NPC (СВЕТЛЫЙ / НЕЙТРАЛЬНЫЙ / ТЁМНЫЙ) ===
  getNpcMoral: function(h) {
    if (!h) return "neutral";
    var g = h.guild || "";
    var tk = h.traitKey || "";
    if (g.indexOf("Ящеров") !== -1 || g.indexOf("Подполье") !== -1 || g.indexOf("Переулок Хондэ") !== -1 || g.indexOf("Падальщики") !== -1 || g.indexOf("Новая Волна") !== -1 || tk === "psycho") {
      return "dark";
    }
    if (g.indexOf("Ассоциация") !== -1 || g.indexOf("Охотники") !== -1 || g.indexOf("Слава") !== -1 || g.indexOf("Рыцари") !== -1 || g.indexOf("Лотос") !== -1 || g.indexOf("Асура") !== -1 || g.indexOf("Крыло Ангела") !== -1 || tk === "loyal") {
      return "light";
    }
    return "neutral";
  },

  // === ОСОБЫЕ ДЕЙСТВИЯ КАРМЫ И РЕПУТАЦИИ ===
  doCharity: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.lastKarmaActionDay === s.day) {
      SL.ui.toast("Благотворительная акция уже проведена сегодня! Приходи завтра.", "warn");
      return;
    }
    var cost = 60000;
    if (s.won < cost) { SL.ui.toast("Нужно 60 000 ₩ на помощь госпиталю и новичкам!", "danger"); return; }
    s.won -= cost;
    s.lastKarmaActionDay = s.day;
    SL.core.state.addKarma(12);
    SL.core.state.addReputation(10);
    if (s.assassinHeat && s.assassinHeat > 0) s.assassinHeat = Math.max(0, s.assassinHeat - 8);
    SL.core.state.addLog("good", "💙 БЛАГОТВОРИТЕЛЬНОСТЬ: Пожертвование 60 000 ₩ в госпиталь охотников (+12 Кармы, +10 Реп., Розыск -8%).");
    SL.ui.toast("Карма +12, Репутация +10!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  doVipAssociationOp: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.karma < 25 || s.reputation < 40) {
      SL.ui.toast("VIP-заказ Ассоциации требует Карму ≥ 25 и Репутацию ≥ 40!", "danger");
      return;
    }
    if (s.lastExclusiveOpDay === s.day) { SL.ui.toast("Элитная операция уже выполнена сегодня!", "warn"); return; }
    if (s.fatigue >= 82) { SL.ui.toast("Слишком устал для операции!", "danger"); return; }

    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var pay = Math.floor((145000 + rIdx * 210000) * SL.core.state.getClothes().payMult);
    var gold = 140 + rIdx * 190;
    s.won += pay; s.gold += gold;
    s.fatigue = Math.min(100, s.fatigue + 20);
    s.lastExclusiveOpDay = s.day;
    SL.core.state.addKarma(4);
    SL.core.state.addReputation(16);
    SL.core.state.addLog("sys", "🌟 VIP-ОПЕРАЦИЯ АССОЦИАЦИИ: Охрана спецгруза выполнена безупречно (+₩" + pay.toLocaleString("ru-RU") + ", +🪙" + gold + ", +16 Реп., +4 Кармы)!");
    SL.ui.spawnFloatText("+" + Math.floor(pay / 1000) + "к ₩", "#10b981");
    SL.core.time.advancePhase(1, 12);
    SL.core.state.saveRun();
    SL.ui.render();
  },

  doSyndicateShadowOp: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (s.karma > -25 || s.reputation < 25) {
      SL.ui.toast("Операция Теневого Синдиката требует Карму ≤ -25 и Репутацию ≥ 25!", "danger");
      return;
    }
    if (s.lastExclusiveOpDay === s.day) { SL.ui.toast("Элитная операция уже выполнена сегодня!", "warn"); return; }
    if (s.fatigue >= 82) { SL.ui.toast("Слишком устал для операции!", "danger"); return; }

    var rIdx = SL.core.state.getRankIndex(s.rank || "E");
    var arch = this.getArchetype();
    var pay = Math.floor((185000 + rIdx * 265000) * arch.darkPayMult);
    var gold = 190 + rIdx * 240;
    s.won += pay; s.gold += gold;
    s.fatigue = Math.min(100, s.fatigue + 22);
    s.lastExclusiveOpDay = s.day;
    SL.core.state.addKarma(-6);
    SL.core.state.addReputation(8);
    if (s.assassinHeat && s.assassinHeat > 0) s.assassinHeat = Math.max(0, s.assassinHeat - 10);
    SL.core.state.addLog("warn", "👑 ОПЕРАЦИЯ ТЕНЕВОГО СИНДИКАТА: Контроль контрабандного коридора (+₩" + pay.toLocaleString("ru-RU") + ", +🪙" + gold + ", +8 Реп., Розыск -10%)!");
    SL.ui.spawnFloatText("+" + Math.floor(pay / 1000) + "к ₩", "#c084fc");
    SL.core.time.advancePhase(1, 12);
    SL.core.state.saveRun();
    SL.ui.render();
  },

  tickDaily: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var arch = this.getArchetype();

    // 1. Облавы Надзора на Изгоев-Мародёров (Тёмная карма <= -40 и низкая репутация < 25)
    if (arch.id === "outcast" && s.karma <= -40 && !s.currentGate && Math.random() < 0.22) {
      SL.core.state.addLog("bad", "🚨 ОБЛАВА НА ИЗГОЯ: Твоя дурная слава без крыши привлекла патруль Отдела Надзора!");
      SL.ui.showRaidModal();
    }

    // 2. Раз в 3 дня проверяем моральное трение в отряде (светлые NPC устают от злодея!)
    if (s.day - s.lastMoralTickDay >= 3 && Array.isArray(s.party) && s.party.length > 0) {
      s.lastMoralTickDay = s.day;
      var self = this;
      s.party.slice().forEach(function(pid) {
        var h = SL.core.world.getHunterById(pid);
        if (!h || h.isDead) return;
        var nm = self.getNpcMoral(h);
        if (nm === "light" && s.karma <= -35) {
          SL.core.relations.addRel(pid, -3, "отвращение к жестоким методам командира");
        } else if (nm === "light" && s.karma >= 45) {
          SL.core.relations.addRel(pid, 1);
        } else if (nm === "dark" && s.karma <= -40) {
          SL.core.relations.addRel(pid, 1);
        }
      });
    }
  }
};

// ==========================================
// ИНТЕГРАЦИЯ 2D КАРМЫ И РЕПУТАЦИИ В ДВИЖОК (v0.5.8)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.karmaRep.ensureFields(s);
    s.version = "0.5.8";
    return s;
  };

  // 2. Заменяем getKarmaEffects и getAlignment на полноценную 2D-систему!
  SL.core.state.getKarmaEffects = function() {
    var a = SL.core.karmaRep.getArchetype();
    return {
      tier: a.title,
      atkPct: a.atkPct,
      crit: a.crit,
      goldPct: a.goldPct,
      darkPayMult: a.darkPayMult,
      repReqMult: a.repReqMult,
      clinicMult: a.clinicMult,
      taxMult: a.taxMult,
      repGainMult: a.repGainMult,
      legalHighBlocked: a.legalHighBlocked,
      pros: a.pros,
      cons: a.cons
    };
  };

  SL.core.state.getAlignment = function(karma) {
    var s = SL.core.state.run;
    var a = SL.core.karmaRep.getArchetype(typeof karma === "number" ? karma : (s ? s.karma : 0), s ? s.reputation : 0);
    return { title: a.title, css: a.css };
  };

  // 3. Пассивные бонусы защиты и HP от Светлых / Кардинальских архетипов
  var origPass = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass.call(this);
    var a = SL.core.karmaRep.getArchetype();
    if (a.def) p.def += a.def;
    if (a.hpPct) p.hpPct += a.hpPct;
    return p;
  };

  // 4. Динамическая цена сбыта камней на Белом (17–26%) и Чёрном (36–48%) рынках!
  SL.ui.sellAllStones = function() {
    var s = SL.core.state.run; if (!s || s.stones <= 0) return;
    var a = SL.core.karmaRep.getArchetype();
    var rate = a.stoneRate || 0.20;
    var gross = s.stones * s.stonePrice;
    var net = Math.floor(gross * rate);
    var cnt = s.stones;
    s.won += net; s.stones = 0;
    SL.core.state.addLog("good", "Сдано " + cnt + " камн. в Ассоциацию (" + Math.round(rate * 100) + "% на руки по статусу «" + a.title + "»): +" + net.toLocaleString("ru-RU") + " ₩.");
    SL.ui.spawnFloatText("+" + Math.floor(net / 1000) + "к ₩", "#10b981");
    SL.core.state.saveRun(); this.render();
  };

  SL.core.world.sellBloodStones = function() {
    var s = SL.core.state.run;
    if (!s || s.stones <= 0) return;
    var a = SL.core.karmaRep.getArchetype();
    var pct = a.bmStoneRate || 0.38;
    var rate = Math.floor(s.stonePrice * pct);
    var gain = s.stones * rate;
    var cnt = s.stones;
    s.won += gain; s.stones = 0;
    SL.core.state.addKarma(-6);
    SL.core.state.addLog("warn", "ЧЁРНЫЙ РЫНОК: Сбыто " + cnt + " камней (" + Math.round(pct * 100) + "% на руки по статусу «" + a.title + "»): +" + gain.toLocaleString("ru-RU") + " ₩ (-6 Кармы).");
    SL.ui.spawnFloatText("+" + Math.floor(gain / 1000) + "к ₩", "#f43f5e");
    SL.core.state.saveRun(); SL.ui.render();
    if (a.id !== "shadow_king") {
      this.checkSupervisorRaid(0.16);
    }
  };

  // 5. Скидки/наценки в Белых магазинах (оружие/броня/артефакты) и на Чёрном Рынке по Архетипу!
  var origBuyEquip = SL.ui.buyEquip;
  SL.ui.buyEquip = function(slot, id) {
    var s = SL.core.state.run;
    var list = slot === "weapon" ? SL.data.items.weapons : SL.data.items.armors;
    var item = list.find(function(x) { return x.id === id; });
    if (s && item) {
      var a = SL.core.karmaRep.getArchetype();
      var origP = item.price;
      item.price = Math.max(1000, Math.round((origP * a.shopMult) / 1000) * 1000);
      try { origBuyEquip.call(this, slot, id); } finally { item.price = origP; }
      return;
    }
    return origBuyEquip.call(this, slot, id);
  };

  var origBuyArt = SL.ui.buyArtifact;
  SL.ui.buyArtifact = function(id) {
    var s = SL.core.state.run;
    var art = (SL.data.artifacts || []).find(function(x) { return x.id === id; });
    if (s && art) {
      var a = SL.core.karmaRep.getArchetype();
      var origP = art.price;
      art.price = Math.max(1000, Math.round((origP * a.shopMult) / 1000) * 1000);
      try { origBuyArt.call(this, id); } finally { art.price = origP; }
      return;
    }
    return origBuyArt.call(this, id);
  };

  var origBuyBlack = SL.core.world.buyBlackGear;
  SL.core.world.buyBlackGear = function(kind, id) {
    var s = SL.core.state.run;
    var list = kind === "weapon" ? SL.data.blackMarket.weapons : (kind === "armor" ? SL.data.blackMarket.armors : SL.data.blackMarket.artifacts);
    var item = list.find(function(x) { return x.id === id; });
    if (s && item) {
      var a = SL.core.karmaRep.getArchetype();
      var origP = item.price;
      item.price = Math.max(1000, Math.round((origP * a.bmMult) / 1000) * 1000);
      try { origBuyBlack.call(this, kind, id); } finally { item.price = origP; }
      return;
    }
    return origBuyBlack.call(this, kind, id);
  };

  // 6. Реакция светлых и тёмных NPC на твою Карму при найме!
  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (s && h) {
      var nm = SL.core.karmaRep.getNpcMoral(h);
      var rel = SL.core.relations ? SL.core.relations.getRel(hunterId) : 0;
      if (nm === "light" && s.karma <= -35 && rel < 30) {
        SL.ui.toast(h.name + " (Светлый охотник) отказывается служить злодею (Карма " + s.karma + ")! Нужно Отн. ≥ 30 или очисти Карму.", "danger");
        return;
      }
      if (nm === "dark" && s.karma >= 65 && rel < 20) {
        SL.ui.toast(h.name + " (Подполье) смеётся над «святошей» (Карма " + s.karma + ") и не идёт в отряд!", "danger");
        return;
      }
    }
    return origHire.call(this, hunterId);
  };

  // 7. Ежедневный тик морали и облав на Изгоев
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    if (SL.core.state.screen !== "defeat") {
      SL.core.karmaRep.tickDaily();
    }
  };

  // 8. Расширенный блок Кармы и Репутации в Профиле + кнопки действий в 💼 Дела!
  var origProfile = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProfile.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.karmaRep.ensureFields(s);
    var a = SL.core.karmaRep.getArchetype();
    var karmaPos = Math.max(0, Math.min(100, Math.round((s.karma + 100) / 2)));
    var charityDone = s.lastKarmaActionDay === s.day;

    var extraPanel = '<div class="card stack" style="font-size:11px;border-color:var(--accent);">' +
      '<div class="row-between"><b>2D-Архетип (Мораль × Влияние):</b><b class="' + a.css + '">' + a.title + '</b></div>' +
      '<div class="row-between txt-dim"><span>☠ Тьма (-100)</span><span>Карма: <b>' + s.karma + '</b></span><span>Свет (+100) 🌟</span></div>' +
      '<div class="bar-wrap" style="height:6px;background:linear-gradient(90deg,#be123c,#475569,#10b981);position:relative;"><div style="position:absolute;top:0;bottom:0;width:4px;background:#fff;left:calc(' + karmaPos + '% - 2px);box-shadow:0 0 6px #fff;"></div></div>' +
      '<div class="row-between txt-dim"><span>Сбыт камней (Ассоц. / Чёрн. рынок):</span><b class="txt-gold">' + Math.round(a.stoneRate * 100) + '% / ' + Math.round(a.bmStoneRate * 100) + '%</b></div>' +
      '<div class="row-between txt-dim"><span>Цены (Магазины / Чёрн. рынок):</span><b>×' + a.shopMult.toFixed(2) + ' / ×' + a.bmMult.toFixed(2) + '</b></div>' +
      '<button class="btn btn-primary" style="padding:6px;font-size:11px;" ' + (charityDone || s.won < 60000 ? "disabled" : "") + ' onclick="SL.core.karmaRep.doCharity()">' + (charityDone ? "✔ Пожертвование сегодня сделано" : "💙 Помочь госпиталю охотников (-60к ₩ → +12 Кармы, +10 Реп.)") + '</button>' +
    '</div>';

    var marker = '<div class="txt-success"><b>Плюсы кармы:</b>';
    if (html.indexOf(marker) !== -1) {
      html = html.replace(marker, extraPanel + marker);
    }
    return html;
  };

  var origTabJobs = SL.ui.tabJobs;
  SL.ui.tabJobs = function() {
    var html = origTabJobs.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.karmaRep.ensureFields(s);
    var a = SL.core.karmaRep.getArchetype();
    var opDone = s.lastExclusiveOpDay === s.day;
    var vipOk = s.karma >= 25 && s.reputation >= 40;
    var synOk = s.karma <= -25 && s.reputation >= 25;

    var exCard = '<div class="sys-panel pad stack" style="border-color:var(--gold);">' +
      '<div class="sys-title"><span class="txt-gold">[ ЭКСКЛЮЗИВНЫЕ ОПЕРАЦИИ СТАТУСА ]</span><span class="' + a.css + '">' + a.title + '</span></div>' +
      '<div class="grid-2">' +
        '<button class="btn btn-primary" style="padding:7px;font-size:11px;" ' + (!vipOk || opDone ? "disabled" : "") + ' onclick="SL.core.karmaRep.doVipAssociationOp()">' + (opDone ? "✔ Операция (завтра)" : (vipOk ? "🌟 VIP Ассоциации" : "🔒 VIP (Карма≥25, Реп≥40)")) + '</button>' +
        '<button class="btn btn-violet" style="padding:7px;font-size:11px;" ' + (!synOk || opDone ? "disabled" : "") + ' onclick="SL.core.karmaRep.doSyndicateShadowOp()">' + (opDone ? "✔ Операция (завтра)" : (synOk ? "👑 Теневой Синдикат" : "🔒 Синдикат (Карма≤-25, Реп≥25)")) + '</button>' +
      '</div>' +
    '</div>';

    return html.replace('<div class="sys-title" style="padding:2px 4px;"><span>Легальные подработки</span></div>', exCard + '<div class="sys-title" style="padding:2px 4px;"><span>Легальные подработки</span></div>');
  };

  // 9. Подзаголовок Главного Меню v0.5.8
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.7 (Этап 8/15) • Заказные убийства NPC, Слежка и Исчезновение целей",
      "v0.5.8 (Этап 9/15) • 2D-Система Кармы и Репутации (9 Архетипов)"
    );
  };
})();
