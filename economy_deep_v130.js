window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.1 (ЧАСТЬ 4): УСИЛЕНИЕ ЭКОНОМИКИ 2.0+ И НОВЫЕ МЕХАНИКИ
// ==========================================
(function() {
  SL.data.commodities130 = [
    { id: "c_stone_low",  ico: "🔹", name: "Мана-руда (E–C)",   base: 18000,   vol: 0.14 },
    { id: "c_stone_high", ico: "🔷", name: "Кристалл (B–A)",    base: 95000,   vol: 0.18 },
    { id: "c_rift_steel", ico: "⚙️", name: "Сталь Разлома",     base: 240000,  vol: 0.21 },
    { id: "c_boss_core",  ico: "🔴", name: "Ядро Босса Врат",   base: 520000,  vol: 0.24 },
    { id: "c_s_crystal",  ico: "💎", name: "Кристалл ранга S",  base: 1150000, vol: 0.26 },
    { id: "c_ess_shard",  ico: "✦",  name: "Осколок Эссенции",  base: 2400000, vol: 0.28 }
  ];

  SL.core.econ130 = {
    ensureFields: function(s) {
      if (!s) return;
      if (!s.econ130 || typeof s.econ130 !== "object") {
        var prices = {}, sat = {}, port = {};
        SL.data.commodities130.forEach(function(c) { prices[c.id] = c.base; sat[c.id] = 0; port[c.id] = 0; });
        s.econ130 = {
          prices: prices, saturation: sat, portfolio: port,
          offshoreRate: 0, suspicion: 0, bountiesDoneDay: 0,
          lastTaxPaid: 0, lastChainBonusPct: 0
        };
      }
    },

    getPlayerChainStats: function(s) {
      var counts = { extract: 0, refine: 0, retail: 0, total: 0 };
      if (!s || !SL.core.seoulMap || !SL.core.seoulMap.getGangDistricts) return { counts: counts, chains: 0, bonusPct: 0 };
      var myDists = SL.core.seoulMap.getGangDistricts(s, "player") || [];
      myDists.forEach(function(d, i) {
        var t = (i % 3 === 0) ? "extract" : ((i % 3 === 1) ? "refine" : "retail");
        counts[t] += 1; counts.total += 1;
      });
      var chains = Math.min(counts.extract, counts.refine, counts.retail);
      return { counts: counts, chains: chains, bonusPct: Math.min(60, chains * 10) };
    },

    getProgressiveTaxRate: function(s) {
      this.ensureFields(s);
      var st = this.getPlayerChainStats(s);
      var n = st.counts.total + ((s.empireState && s.empireState.businesses) ? s.empireState.businesses.length : 0);
      var base = n > 20 ? 0.30 : (n > 6 ? 0.18 : 0.08);
      if (s.karma >= 25) base -= 0.03;
      var w = SL.core.balance130 ? SL.core.balance130.getWeather(s) : { taxDelta: 0 };
      return Number(Math.max(0.02, base + (w.taxDelta || 0) - (s.econ130.offshoreRate || 0)).toFixed(3));
    },

    tickDailyEcon130: function(s) {
      this.ensureFields(s);
      var e = s.econ130;
      var w = SL.core.balance130 ? SL.core.balance130.getWeather(s) : { priceMod: 1.0 };

      SL.data.commodities130.forEach(function(c) {
        e.saturation[c.id] = Math.max(0, (e.saturation[c.id] || 0) * 0.65);
        var drift = (Math.random() * 2 - 1) * c.vol;
        var satPen = Math.min(0.45, (e.saturation[c.id] || 0) * 0.015);
        var raw = c.base * (w.priceMod || 1.0) * (1 + drift) * (1 - satPen);
        e.prices[c.id] = Math.round(Math.max(c.base * 0.55, Math.min(c.base * 1.85, raw)) / 1000) * 1000;
      });

      var ch = this.getPlayerChainStats(s);
      e.lastChainBonusPct = ch.bonusPct;
      var chainIncome = ch.chains * 85000;
      var monDeb = (SL.core.monarchs && SL.core.monarchs.getActiveWorldDebuffs) ? SL.core.monarchs.getActiveWorldDebuffs(s) : { incomePenalty: 0 };
      if (chainIncome > 0) {
        s.won += Math.round(chainIncome * (1 - (monDeb.incomePenalty || 0)));
      }

      // ИСПРАВЛЕНО (БАГ 1): Реальный вызов SL.core.assoc.reportCrime при аудите офшоров!
      if (e.offshoreRate > 0) {
        e.suspicion = Math.min(100, (e.suspicion || 0) + Math.round(e.offshoreRate * 48));
        if (e.suspicion >= 100) {
          e.suspicion = 20;
          var fine = Math.max(250000, Math.round(s.won * 0.14));
          s.won = Math.max(0, s.won - fine);
          if (SL.core.assoc && SL.core.assoc.reportCrime) {
            SL.core.assoc.reportCrime("serious", "Вскрытие офшоров при аудите Ассоциации");
          }
          SL.core.state.addLog("bad", "⚖️ [АУДИТ ОФШОРОВ!] Штраф -₩" + fine.toLocaleString("ru-RU") + " и рост Розыска!");
          SL.ui.toast("⚖️ АУДИТ ОФШОРОВ! Штраф -₩" + fine.toLocaleString("ru-RU"), "danger");
        }
      } else {
        e.suspicion = Math.max(0, (e.suspicion || 0) - 5);
      }

      var taxRate = this.getProgressiveTaxRate(s);
      var wealthTax = s.won > 5000000 ? Math.round((s.won - 5000000) * (taxRate * 0.08)) : 0;
      if (wealthTax > 0) {
        s.won = Math.max(0, s.won - wealthTax);
        e.lastTaxPaid = wealthTax;
      } else {
        e.lastTaxPaid = 0;
      }
      e.bountiesDoneDay = 0;
    },

    tradeCommodity: function(id, qty, side) {
      var s = SL.core.state.run; if (!s) return;
      this.ensureFields(s);
      var e = s.econ130, price = e.prices[id];
      if (!price || qty <= 0) return;
      if (side === "buy") {
        var cost = price * qty;
        if (s.won < cost) { SL.ui.toast("Нужно ₩" + cost.toLocaleString("ru-RU") + "!", "danger"); return; }
        s.won -= cost;
        e.portfolio[id] = (e.portfolio[id] || 0) + qty;
        e.saturation[id] = Math.max(-10, (e.saturation[id] || 0) - qty * 0.4);
        SL.ui.toast("Куплено ×" + qty + " за ₩" + cost.toLocaleString("ru-RU"), "gold");
      } else {
        var have = e.portfolio[id] || 0;
        var sellQ = qty === 999 ? have : Math.min(have, qty);
        if (sellQ <= 0) { SL.ui.toast("На складе нет этого актива!", "danger"); return; }
        var gain = price * sellQ;
        e.portfolio[id] -= sellQ;
        s.won += gain;
        e.saturation[id] = Math.min(55, (e.saturation[id] || 0) + sellQ * 0.7);
        SL.ui.toast("Продано ×" + sellQ + " за ₩" + gain.toLocaleString("ru-RU"), "gold");
      }
      SL.core.state.saveRun();
      this.openEconomyModal();
    },

    cycleOffshore: function() {
      var s = SL.core.state.run; if (!s) return;
      this.ensureFields(s);
      var rates = [0, 0.08, 0.15, 0.20];
      var idx = (rates.indexOf(s.econ130.offshoreRate || 0) + 1) % rates.length;
      s.econ130.offshoreRate = rates[idx];
      SL.core.state.saveRun();
      SL.ui.toast("Офшоры: " + Math.round(rates[idx] * 100) + "%", "gold");
      this.openEconomyModal();
    },

    bidGateAuction: function(rank) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Аукцион Врат")) return;
      if (s.currentGate) { SL.ui.toast("Сначала заверши текущие Врата!", "danger"); return; }
      var cfg = {
        A:  { minBid: 900000,  maxAi: 1400000,  gold: 4500,  ess: 45,  lvl: 22 },
        S:  { minBid: 3200000, maxAi: 4800000,  gold: 14000, ess: 130, lvl: 32 },
        SS: { minBid: 9500000, maxAi: 13500000, gold: 38000, ess: 340, lvl: 42 }
      }[rank];
      if (!cfg) return;
      var aiBid = Math.round((cfg.minBid + Math.random() * (cfg.maxAi - cfg.minBid)) / 50000) * 50000;
      if (s.won < aiBid) { SL.ui.toast("Конкуренты перебили ставкой ₩" + aiBid.toLocaleString("ru-RU") + "!", "danger"); return; }
      s.won -= aiBid;
      var hp = Math.round(28000 * (rank === "SS" ? 8.5 : (rank === "S" ? 3.8 : 1.5)));
      var atk = Math.round(360 * (rank === "SS" ? 4.8 : (rank === "S" ? 2.5 : 1.3)));
      var def = Math.round(180 * (rank === "SS" ? 4.2 : (rank === "S" ? 2.2 : 1.2)));
      s.currentGate = { id: "auction_" + rank + "_" + Date.now(), isCrisis: true, rank: rank, district: "🏛 АУКЦИОН [" + rank + "]", room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: [], lootGold: cfg.gold, lootStones: 30 };
      s.combat = {
        mode: "gate", isBoss: true, isAuction130: true, auctionEssence: cfg.ess, drainResist130: 0.40,
        enemy: {
          id: "auc_boss_" + rank, name: "🏛 Хранитель Аукционных Врат [" + rank + "]", baseName: "Хранитель", rank: rank,
          hp: hp, maxHp: hp, atk: atk, baseAtk: atk, def: def, crit: 24,
          gold: cfg.gold, won: Math.round(aiBid * 1.45), exp: cfg.lvl * 280, stones: 25,
          isHorde: false, count: 1, maxCount: 1, poise: 380, maxPoise: 380, brokenTurns: 0,
          telegraph: "Хранитель выпускает выброс маны!", specialMult: 2.0, charging: false, stunned: false, bleedTurns: 0
        },
        turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
        momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
        markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "🏛 Вы выиграли Аукцион Врат " + rank + "-ранга за ₩" + aiBid.toLocaleString("ru-RU") + "!" }]
      };
      if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
    },

    startBountyHunt: function(tierIdx) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Контракты на Головы")) return;
      this.ensureFields(s);
      if (s.currentGate) { SL.ui.toast("Заверши текущие Врата!", "danger"); return; }
      if (s.econ130.bountiesDoneDay >= 2) { SL.ui.toast("Лимит контрактов на сегодня (2/2) исчерпан!", "danger"); return; }
      var lvl = Math.max(5, s.level + tierIdx * 3);
      var names = ["Ренегат-Убийца Чхве", "Беглец «Тартара» Кан", "Чёрный Синдикатчик Пак"];
      var hp = Math.round(1400 + lvl * lvl * 42);
      var atk = Math.round(65 + lvl * 22);
      var def = Math.round(30 + lvl * 11);
      var rewWon = Math.round((120000 + lvl * 42000) * (1 + tierIdx * 0.4));
      var rewGold = Math.round((350 + lvl * 95) * (1 + tierIdx * 0.4));
      s.currentGate = { id: "bounty_" + Date.now(), rank: s.rank, district: "🎯 ОХОТА ЗА ГОЛОВОЙ", room: 1, roomsTotal: 1, minibossRooms: [], raidSquad: [], lootGold: 0, lootStones: 0 };
      s.combat = {
        mode: "gate", isBoss: true, isBounty130: true, bountyCapturedAlive: false,
        bountyReward: { won: rewWon, gold: rewGold, rep: 35 + tierIdx * 20 },
        enemy: {
          id: "bounty_" + tierIdx, name: "🎯 " + names[tierIdx] + " (Ур." + lvl + ")", baseName: names[tierIdx], rank: s.rank,
          hp: hp, maxHp: hp, atk: atk, baseAtk: atk, def: def, crit: 22,
          gold: rewGold, won: rewWon, exp: lvl * 140, stones: 8,
          isHorde: false, count: 1, maxCount: 1, poise: 220, maxPoise: 220, brokenTurns: 0,
          telegraph: "Ренегат готовит подлый удар в спину!", specialMult: 1.85, charging: false, stunned: false, bleedTurns: 0
        },
        turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
        momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
        markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "🎯 КОНТРАКТ: " + names[tierIdx] + "! Доведите до ≤25% HP и примените ⛓️ Мана-Оковы для ×2 награды!" }]
      };
      if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
    },

    openEconomyModal: function() {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Экономика 2.0+")) return;
      this.ensureFields(s);
      var e = s.econ130;
      var ch = this.getPlayerChainStats(s);
      var taxPct = Math.round(this.getProgressiveTaxRate(s) * 100);
      var w = SL.core.balance130 ? SL.core.balance130.getWeather(s) : { ico: "🌤", name: "Штиль", desc: "" };

      var commHtml = SL.data.commodities130.map(function(c) {
        var pr = e.prices[c.id] || c.base;
        var diff = Math.round((pr / c.base - 1) * 100);
        var qty = e.portfolio[c.id] || 0;
        return '<div class="card row-between" style="font-size:11.5px;gap:6px;">' +
          '<div><b>' + c.ico + ' ' + c.name + '</b> <span class="pill ' + (diff >= 0 ? "pill-gold" : "pill-danger") + '">₩' + pr.toLocaleString("ru-RU") + ' (' + (diff >= 0 ? "+" : "") + diff + '%)</span>' +
          '<div class="txt-dim">Склад: <b>' + qty + ' шт.</b></div></div>' +
          '<div style="display:flex;gap:4px;">' +
            '<button class="btn btn-primary" style="width:auto;padding:5px 8px;font-size:11px;" onclick="SL.core.econ130.tradeCommodity(\'' + c.id + '\',1,\'buy\')">+1</button>' +
            '<button class="btn btn-gold" style="width:auto;padding:5px 8px;font-size:11px;" onclick="SL.core.econ130.tradeCommodity(\'' + c.id + '\',999,\'sell\')">Продать</button>' +
          '</div>' +
        '</div>';
      }).join("");

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 💰 ЭКОНОМИКА 2.0+: СЕУЛ, БИРЖА И АУКЦИОН ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card stack" style="gap:5px;font-size:12px;">' +
            '<div class="row-between"><span>' + w.ico + ' <b>' + w.name + '</b></span><span class="pill">Налог: ' + taxPct + '%</span></div>' +
            '<div class="txt-dim">' + w.desc + '</div>' +
            '<div class="row-between"><span>🏭 Цепочки 48 точек: <b class="txt-success">' + ch.chains + ' (+' + ch.bonusPct + '%)</b></span><span>Д/П/С: ' + ch.counts.extract + '/' + ch.counts.refine + '/' + ch.counts.retail + '</span></div>' +
            '<div class="row-between"><span>🏝 Офшор: <b>' + Math.round((e.offshoreRate || 0) * 100) + '%</b></span><span class="' + (e.suspicion >= 70 ? "txt-danger" : "txt-dim") + '">Риск аудита: ' + e.suspicion + '%</span></div>' +
            '<button class="btn btn-ghost" style="font-size:12px;" onclick="SL.core.econ130.cycleOffshore()">🏝 Переключить Офшоры (0% / 8% / 15% / 20%)</button>' +
          '</div>' +
          '<div class="card stack" style="gap:6px;">' +
            '<b style="font-size:12.5px;color:#fbbf24;">🏛 Аукцион Прав на Врата (против 32 гильдий)</b>' +
            '<div class="grid-3">' +
              '<button class="btn btn-violet" style="font-size:11.5px;" onclick="SL.core.econ130.bidGateAuction(\'A\')">Врата A</button>' +
              '<button class="btn btn-gold" style="font-size:11.5px;" onclick="SL.core.econ130.bidGateAuction(\'S\')">Врата S</button>' +
              '<button class="btn btn-danger" style="font-size:11.5px;" onclick="SL.core.econ130.bidGateAuction(\'SS\')">Врата SS</button>' +
            '</div>' +
          '</div>' +
          '<div class="card stack" style="gap:6px;">' +
            '<b style="font-size:12.5px;color:#38bdf8;">🎯 Доска Контрактов на Головы (' + e.bountiesDoneDay + '/2 сегодня)</b>' +
            '<div class="txt-dim" style="font-size:11px;">Примени ⛓️ Мана-Оковы при ≤25% HP для захвата живьём (×2 награды!).</div>' +
            '<div class="grid-3">' +
              '<button class="btn btn-primary" style="font-size:11px;" onclick="SL.core.econ130.startBountyHunt(0)">Ренегат</button>' +
              '<button class="btn btn-violet" style="font-size:11px;" onclick="SL.core.econ130.startBountyHunt(1)">Беглец</button>' +
              '<button class="btn btn-danger" style="font-size:11px;" onclick="SL.core.econ130.startBountyHunt(2)">Синдикат</button>' +
            '</div>' +
          '</div>' +
          '<div class="stack" style="gap:5px;"><b style="font-size:12.5px;color:#6ee7b7;">📈 Биржа Мана-Ресурсов (с насыщением рынка)</b>' + commHtml + '</div>' +
        '</div>'
      );
    }
  };

  var origVicEc130 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && (c.isAuction130 || c.isBounty130)) {
      SL.core.econ130.ensureFields(s); SL.core.balance130.ensureFields(s);
      var finishEc = function() {
        if (c.isAuction130) {
          s.gold += c.enemy.gold; s.won += c.enemy.won;
          s.bal130.riftEssence += (c.auctionEssence || 60);
          s.bal130.reforgeCrystals += 18;
          SL.core.state.addExp(c.enemy.exp);
          SL.ui.toast("🏛 Аукционные Врата зачищены! +" + c.enemy.gold + " 🪙, +" + c.auctionEssence + " ✦!", "gold");
        } else if (c.isBounty130) {
          var w = SL.core.balance130.getWeather(s);
          var mult = (c.bountyCapturedAlive ? 2.0 : 1.0) * (w.id === "blood_eclipse" ? 1.35 : (w.id === "assoc_audit" ? 1.4 : 1.0));
          var rw = Math.round(c.bountyReward.won * mult);
          var rg = Math.round(c.bountyReward.gold * mult);
          var rr = Math.round(c.bountyReward.rep * mult);
          s.won += rw; s.gold += rg; SL.core.state.addReputation(rr);
          s.econ130.bountiesDoneDay += 1;
          SL.core.state.addExp(c.enemy.exp);
          SL.ui.toast("🎯 Контракт" + (c.bountyCapturedAlive ? " (ЖИВЬЁМ ×2!)" : "") + ": +₩" + rw.toLocaleString("ru-RU") + ", +" + rg + " 🪙!", "gold");
        }
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVicEc130.call(this);
        SL.core.combat3._pendingVictory = finishEc;
        return;
      }
      finishEc();
      return;
    }
    return origVicEc130.call(this);
  };

  // Нелетальное поражение в Аукционе/Контракте
  var origDefEc130 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (s && c && (c.isAuction130 || c.isBounty130)) {
      var failEc = function() {
        s.hp = Math.max(20, Math.floor(s.maxHp * 0.30));
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.ui.toast("Поражение — вы отступили в Сеул.", "danger");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDefEc130.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = failEc;
        return;
      }
      failEc();
      return;
    }
    return origDefEc130.call(this, cause, repPenalty);
  };

  var origNewDayEc130 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    var ret = origNewDayEc130.call(this);
    if (SL.core.state.run) SL.core.econ130.tickDailyEcon130(SL.core.state.run);
    return ret;
  };

  var origMigEc130 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMigEc130.call(this, raw);
    SL.core.econ130.ensureFields(s);
    return s;
  };

  var origTabCityEc = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCityEc.call(this);
    var s = SL.core.state.run;
    if (s) {
      SL.core.econ130.ensureFields(s);
      var w = SL.core.balance130 ? SL.core.balance130.getWeather(s) : { ico: "🌤", name: "Штиль" };
      var btn = '<div class="grid-2" style="margin-bottom:8px;">' +
        '<button class="btn btn-gold" style="min-height:44px;font-size:12px;" onclick="SL.core.econ130.openEconomyModal()">💰 Экономика 2.0+ (' + w.ico + ')</button>' +
        '<button class="btn btn-violet" style="min-height:44px;font-size:12px;" onclick="SL.core.balance130.openForgeAlchemyModal()">⚒ Перековка & Алхимия</button>' +
      '</div>';
      html = btn + html;
    }
    return html;
  };
})();
