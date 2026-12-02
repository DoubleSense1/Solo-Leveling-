window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3/15 (v0.5.2): СИСТЕМА ОТНОШЕНИЙ С NPC, БОЕВАЯ СИНЕРГИЯ И УХОД БЕЗ ВОЗВРАТА
// 6 уровней отношений (-100..+100), боевая синергия отряда (связки классов + характеры),
// уход недовольных в Чёрный список (отказ возвращаться), сбалансированные подарки (+4..+8, 1/день)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.5.2";
}

SL.core.relations = {
  TIERS: [
    { min: 75,  code: "blood",    label: "💜 Кровное братство", pill: "pill-violet", dmgMult: 1.32, critBonus: 12, healMult: 1.25, wageMult: 0.65, shareMult: 0.60, canCoverDeath: true },
    { min: 45,  code: "loyal",    label: "💛 Верный союзник",   pill: "pill-gold",   dmgMult: 1.20, critBonus: 7,  healMult: 1.15, wageMult: 0.75, shareMult: 0.72, canCoverDeath: false },
    { min: 15,  code: "trust",    label: "💚 Доверие",          pill: "",            dmgMult: 1.10, critBonus: 3,  healMult: 1.06, wageMult: 0.88, shareMult: 0.85, canCoverDeath: false },
    { min: -14, code: "neutral",  label: "⚪ Нейтрал",          pill: "",            dmgMult: 1.00, critBonus: 0,  healMult: 1.00, wageMult: 1.00, shareMult: 1.00, canCoverDeath: false },
    { min: -39, code: "cold",     label: "🟠 Неприязнь",        pill: "pill-danger", dmgMult: 0.84, critBonus: -4, healMult: 0.85, wageMult: 1.18, shareMult: 1.15, canCoverDeath: false },
    { min: -100,code: "hostile",  label: "🔴 Вражда",           pill: "pill-danger", dmgMult: 0.70, critBonus: -8, healMult: 0.70, wageMult: 1.40, shareMult: 1.30, canCoverDeath: false }
  ],

  ensureFields: function(s) {
    if (!s) return;
    if (!s.hunterRelations || typeof s.hunterRelations !== "object") s.hunterRelations = {};
    if (!s.blacklistedHunters || typeof s.blacklistedHunters !== "object") s.blacklistedHunters = {}; // { id: { day, reason, reqRel } }
    if (!s.npcGiftDays || typeof s.npcGiftDays !== "object") s.npcGiftDays = {}; // { id: lastDay }
  },

  getRel: function(hunterId) {
    var s = SL.core.state.run;
    if (!s) return 0;
    this.ensureFields(s);
    if (typeof s.hunterRelations[hunterId] === "number") return s.hunterRelations[hunterId];
    if (hunterId === "kr_jinwoo") return s.jinwooRelation || 0;
    return 0;
  },

  setRel: function(hunterId, newVal, reasonForLeave) {
    var s = SL.core.state.run;
    if (!s || !hunterId) return 0;
    this.ensureFields(s);
    var clamped = Math.max(-100, Math.min(100, Math.round(newVal)));
    s.hunterRelations[hunterId] = clamped;
    if (hunterId === "kr_jinwoo") s.jinwooRelation = clamped;

    // Обновляем отношение в активном рейде, если напарник прямо сейчас внутри Врат
    if (s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
      s.currentGate.raidSquad.forEach(function(m) {
        if (m.id === hunterId) m.relation = clamped;
      });
    }

    // Проверяем авто-разблокировку Чёрного списка, если игрок долго заглаживал вину!
    if (s.blacklistedHunters[hunterId]) {
      var req = s.blacklistedHunters[hunterId].reqRel || 5;
      if (clamped >= req) {
        var hObj = SL.core.world.getHunterById(hunterId);
        delete s.blacklistedHunters[hunterId];
        SL.core.state.addLog("good", "ПРИМИРЕНИЕ: " + (hObj ? hObj.name : hunterId) + " простил старые обиды и снова готов рассматривать найм!");
        SL.ui.toast((hObj ? hObj.name : "Охотник") + " больше не держит зла!", "gold");
      }
    }

    // Если напарник в отряде и отношения рухнули до <= -25 -> громкий уход и Чёрный список!
    if (Array.isArray(s.party) && s.party.indexOf(hunterId) !== -1 && clamped <= -25) {
      this.forceLeaveParty(hunterId, reasonForLeave || "невыносимые отношения в отряде");
    }
    return clamped;
  },

  addRel: function(hunterId, delta, reasonForLeave) {
    return this.setRel(hunterId, this.getRel(hunterId) + delta, reasonForLeave);
  },

  getTier: function(val) {
    var v = typeof val === "number" ? val : 0;
    for (var i = 0; i < this.TIERS.length; i++) {
      if (v >= this.TIERS[i].min) return this.TIERS[i];
    }
    return this.TIERS[this.TIERS.length - 1];
  },

  isBlacklisted: function(hunterId) {
    var s = SL.core.state.run;
    if (!s) return false;
    this.ensureFields(s);
    return !!s.blacklistedHunters[hunterId];
  },

  getBlacklistInfo: function(hunterId) {
    var s = SL.core.state.run;
    if (!s) return null;
    this.ensureFields(s);
    return s.blacklistedHunters[hunterId] || null;
  },

  forceLeaveParty: function(hunterId, reason) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var h = SL.core.world.getHunterById(hunterId);
    var name = h ? h.name : hunterId;
    var curRel = this.getRel(hunterId);
    s.party = (s.party || []).filter(function(pid) { return pid !== hunterId; });
    s.blacklistedHunters[hunterId] = {
      day: s.day,
      reason: reason || "разочарование в командире",
      reqRel: curRel <= -45 ? 15 : 0
    };
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("bad", "🚪 УХОД ИЗ ОТРЯДА: " + name + " хлопнул дверью и ушёл (" + (reason || "низкие отношения") + ")! Возвращаться отказывается!");
    SL.ui.toast(name + " ушёл из отряда и не хочет возвращаться!", "danger");
  },

  // === СИНЕРГИЯ ОТРЯДА В БОЮ И В ГОРОДЕ ===
  getSquadSynergy: function(membersOverride) {
    var members = membersOverride || SL.core.world.getActiveSquadMembers();
    var res = {
      pct: 0,           // Итоговый % боевой синергии (-25 .. +45)
      avgRel: 0,
      combos: [],       // Названия активных классовых связок
      conflicts: [],    // Конфликты характеров
      dmgMult: 1.0,
      takenMult: 1.0,
      critBonus: 0,
      poiseMult: 1.0,
      hordeMult: 1.0,
      healMult: 1.0,
      momBonus: 0,
      leaveRiskCount: 0
    };
    if (!members || !members.length) return res;

    var relSum = 0;
    var roles = {};
    var traits = {};
    var self = this;

    members.forEach(function(m) {
      var r = self.getRel(m.id);
      relSum += r;
      if (r <= -15) res.leaveRiskCount += 1;
      var rk = m.roleKey || "fighter";
      var tk = m.traitKey || "brave";
      roles[rk] = (roles[rk] || 0) + 1;
      traits[tk] = (traits[tk] || 0) + 1;
    });

    var avgRel = Math.round(relSum / members.length);
    res.avgRel = avgRel;

    // 1. Вклад средних отношений команды (-18% .. +24%)
    var relPct = 0;
    if (avgRel >= 75) relPct = 24;
    else if (avgRel >= 45) relPct = 16;
    else if (avgRel >= 15) relPct = 8;
    else if (avgRel <= -40) relPct = -18;
    else if (avgRel <= -15) relPct = -10;
    res.pct += relPct;

    // 2. Классовые связки (реальные тактические комбо!)
    if (roles.tank && roles.healer) {
      res.combos.push("🛡✚ Железная Стена (-10% урона, +12% хил)");
      res.takenMult *= 0.90;
      res.healMult *= 1.12;
      res.pct += 6;
    }
    if (roles.assassin && roles.scout) {
      res.combos.push("🗡👁 Смертельный След (+10% крита)");
      res.critBonus += 10;
      res.pct += 6;
    }
    if (roles.mage && roles.ranger) {
      res.combos.push("🔮🏹 Шквальный Залп (+15% по Ордам)");
      res.hordeMult *= 1.15;
      res.pct += 6;
    }
    if (roles.fighter && roles.tank) {
      res.combos.push("⚔🛡 Таранный Клин (+20% по Стойке)");
      res.poiseMult *= 1.20;
      res.pct += 5;
    }

    // 3. Гармония и конфликты характеров
    if (traits.loyal && (traits.brave || traits.tactical)) {
      res.combos.push("✦ Стальная Дисциплина (+5% Импульс)");
      res.momBonus += 5;
      res.pct += 5;
    }
    if (traits.psycho && traits.loyal && avgRel < 35) {
      res.conflicts.push("Психопат раздражает Верных (-8%)");
      res.pct -= 8;
    }
    if (traits.greedy && traits.tactical && avgRel < 25) {
      res.conflicts.push("Споры о доле с Жадными (-6%)");
      res.pct -= 6;
    }

    res.pct = Math.max(-25, Math.min(45, res.pct));
    res.dmgMult = Math.max(0.75, 1 + res.pct / 100);
    if (res.pct < 0) res.takenMult *= (1 + Math.abs(res.pct) / 200);
    return res;
  },

  // === СБАЛАНСИРОВАННЫЙ ПОДАРОК / ПРЕМИЯ (+4..+8, 1 РАЗ В ДЕНЬ) ===
  giveGift: function(hunterId) {
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead) return;
    this.ensureFields(s);

    if (s.npcGiftDays[hunterId] === s.day) {
      SL.ui.toast(h.name + " уже получил подарок/премию сегодня! Попробуй завтра.", "warn");
      return;
    }
    var bl = this.isBlacklisted(hunterId);
    var baseCost = Math.max(20000, Math.floor((h.hireFee || 30000) * 0.22));
    var giftCost = bl ? Math.floor(baseCost * 1.4) : baseCost;
    if (s.won < giftCost) {
      SL.ui.toast("Нужно " + giftCost.toLocaleString("ru-RU") + " ₩ на подарок/премию!", "danger");
      return;
    }

    s.won -= giftCost;
    s.npcGiftDays[hunterId] = s.day;

    // Небольшое восстановление отношений (+4 в ЧС, +6 обычно, +8 для Жадного)
    var gain = bl ? 4 : (h.traitKey === "greedy" ? 8 : 6);
    var nextRel = this.addRel(hunterId, gain);
    var tier = this.getTier(nextRel);

    var msg = bl
      ? h.name + " холодно принял извинения и подарок (-" + giftCost.toLocaleString("ru-RU") + " ₩) → Отн. +" + gain + " (" + nextRel + ")."
      : "Премия/подарок для " + h.name + " (-" + giftCost.toLocaleString("ru-RU") + " ₩) → Отн. +" + gain + " (" + nextRel + ", " + tier.label + ").";

    SL.core.state.addLog("good", msg);
    SL.ui.toast(h.name + ": +" + gain + " Отн. (" + nextRel + ")", "gold");
    SL.core.state.saveRun();
    if (!document.getElementById("modal-overlay").classList.contains("hidden")) {
      SL.ui.showHunterDossier(hunterId);
    }
    SL.ui.render();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ СИСТЕМЫ ОТНОШЕНИЙ И СИНЕРГИИ (v0.5.2)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.relations.ensureFields(s);
    s.version = "0.5.2";
    return s;
  };

  // 2. Зарплата и доля лута напарника теперь зависят от 6 уровней отношений
  SL.core.world.getCompanionWage = function(h) {
    if (!h) return 0;
    var base = Math.max(5000, Math.round(((h.hireFee || 25000) * 0.14) / 1000) * 1000);
    var rel = SL.core.relations.getRel(h.id);
    var tier = SL.core.relations.getTier(rel);
    var mult = tier.wageMult;
    if (h.traitKey === "greedy" && rel < 15) mult *= 1.15;
    return Math.max(4000, Math.round((base * mult) / 1000) * 1000);
  };

  SL.core.world.getPartyLootSharePct = function() {
    var members = this.getActiveSquadMembers();
    var sum = 0;
    members.forEach(function(m) {
      if (m.isRandom) {
        sum += (m.lootShare || 15);
      } else {
        var rel = SL.core.relations.getRel(m.id);
        var tier = SL.core.relations.getTier(rel);
        sum += Math.max(4, Math.round((m.lootShare || 12) * tier.shareMult));
      }
    });
    return Math.min(82, sum);
  };

  // 3. Переопределяем giftCompanion на сбалансированный SL.core.relations.giveGift
  SL.core.world.giftCompanion = function(hunterId) {
    SL.core.relations.giveGift(hunterId);
  };

  // 4. Блокируем найм тех, кто ушёл в Чёрный список или имеет Вражду (<= -25)!
  var origHire = SL.core.world.hireCompanion;
  SL.core.world.hireCompanion = function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (s && h) {
      SL.core.relations.ensureFields(s);
      var bl = SL.core.relations.getBlacklistInfo(hunterId);
      var rel = SL.core.relations.getRel(hunterId);
      if (bl) {
        SL.ui.toast(h.name + " отказывается возвращаться! (Причина: " + bl.reason + ". Подними Отн. до " + bl.reqRel + ")", "danger");
        return;
      }
      if (rel <= -25) {
        SL.ui.toast(h.name + " презирает тебя (Отн. " + rel + ") и отказывается идти в отряд!", "danger");
        return;
      }
    }
    return origHire.call(this, hunterId);
  };

  // 5. Исключение напарника сильнее бьёт по отношениям (-14) и может отправить его в ЧС!
  SL.core.world.dismissCompanion = function(hunterId) {
    var s = SL.core.state.run, h = this.getHunterById(hunterId);
    if (!s || !h) return;
    s.party = s.party.filter(function(id) { return id !== hunterId; });
    var nextRel = SL.core.relations.addRel(hunterId, -14);
    if (nextRel <= -25) {
      s.blacklistedHunters[hunterId] = { day: s.day, reason: "обида после выгона из отряда", reqRel: 0 };
    }
    SL.core.state.recalcDerived(false);
    SL.core.state.addLog("warn", h.name + " исключён из отряда (Отн. -14 → " + nextRel + ").");
    SL.ui.toast(h.name + " ушёл из отряда (Отн. " + nextRel + ").");
    SL.core.state.saveRun();
    SL.ui.closeModal();
    SL.ui.render();
  };

  // 6. Не пускать в случайные добровольцы у Врат тех, кто в ЧС или вражде!
  var origRollRand = SL.core.raid.rollRandomCandidates;
  SL.core.raid.rollRandomCandidates = function(rank, rerender) {
    origRollRand.call(this, rank, false);
    if (this.lobby && Array.isArray(this.lobby.randomCandidates)) {
      this.lobby.randomCandidates = this.lobby.randomCandidates.filter(function(id) {
        return !SL.core.relations.isBlacklisted(id) && SL.core.relations.getRel(id) > -25;
      });
    }
    if (rerender) {
      SL.ui.toast("У входа во Врата собралась новая группа охотников!");
      SL.ui.render();
    }
  };

  // 7. Ежедневная проверка недовольства и ухода из отряда!
  var origNewDay = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay.call(this);
    var s = SL.core.state.run;
    if (!s || SL.core.state.screen === "defeat" || !Array.isArray(s.party) || !s.party.length) return;
    SL.core.relations.ensureFields(s);
    var copyParty = s.party.slice();
    copyParty.forEach(function(pid) {
      var rel = SL.core.relations.getRel(pid);
      var h = SL.core.world.getHunterById(pid);
      if (!h) return;
      // Долг или экстремально несовместимая карма медленно портят отношения с верными/жадными
      if (s.debt > 0) {
        rel = SL.core.relations.addRel(pid, -4, "постоянные долги командира");
      }
      if (s.party.indexOf(pid) === -1) return; // уже ушёл по порогу <= -25
      if (rel <= -15 && Math.random() < 0.35) {
        SL.core.relations.forceLeaveParty(pid, "потеря доверия (Отн. " + rel + ")");
      }
    });
  };

  // 8. БОЕВАЯ СИНЕРГИЯ В combat.js (calcDamage, alliesTurn, applyEnemyHitToPlayer, onVictory, viewCombat)
  var origCalcDmg = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalcDmg.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "gate") {
      var syn = SL.core.relations.getSquadSynergy(this.getActiveAllies());
      if (syn.pct !== 0 || syn.hordeMult !== 1.0) {
        var m = syn.dmgMult * (c.enemy && c.enemy.isHorde ? syn.hordeMult : 1.0);
        out.dmg = Math.max(2, Math.floor(out.dmg * m));
      }
      if (!out.isCrit && syn.critBonus > 0 && Math.random() * 100 < syn.critBonus) {
        out.isCrit = true;
        out.dmg = Math.floor(out.dmg * 1.65);
      }
    }
    return out;
  };

  // Усиливаем ходы союзников индивидуально по их уровню отношений + общей синергии!
  var origAlliesTurn = SL.core.combat.alliesTurn;
  SL.core.combat.alliesTurn = function() {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    var allies = this.getActiveAllies();
    if (!allies.length || !e || e.hp <= 0) return;

    var syn = SL.core.relations.getSquadSynergy(allies);
    var hpBefore = e.hp;
    var poiseBefore = e.poise;

    // Временно скейлим atk союзников под их личный уровень отношений + синергию
    var savedAtks = allies.map(function(m) {
      var origA = m.atk;
      var tier = SL.core.relations.getTier(SL.core.relations.getRel(m.id));
      m.atk = Math.max(2, Math.round(origA * tier.dmgMult * syn.dmgMult * (e.isHorde ? syn.hordeMult : 1.0)));
      return origA;
    });
    try {
      origAlliesTurn.call(this);
    } finally {
      allies.forEach(function(m, i) { m.atk = savedAtks[i]; });
    }

    // Дополнительное пробитие стойки и импульс от связок
    if (e.hp > 0 && syn.poiseMult > 1.0 && poiseBefore > e.poise) {
      var extraPoise = Math.round((poiseBefore - e.poise) * (syn.poiseMult - 1.0));
      if (extraPoise > 0) this.damagePoise(e, extraPoise);
    }
    if (syn.momBonus > 0) this.addMomentum(syn.momBonus);
    // Дополнительный хил от связки "Железная Стена"
    if (syn.healMult > 1.0 && e.hp > 0 && hpBefore > 0) {
      var extraH = Math.max(4, Math.floor(s.maxHp * 0.03));
      if (s.hp < s.maxHp) s.hp = Math.min(s.maxHp, s.hp + extraH);
    }
  };

  // Кровное братство (Отн. >= 75): союзник прикрывает игрока от смертельного удара 1 раз за бой!
  var origHitPlayer = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var syn = (c && c.mode === "gate") ? SL.core.relations.getSquadSynergy(this.getActiveAllies()) : null;
    var adjMult = syn ? (mult * syn.takenMult) : mult;
    origHitPlayer.call(this, e, adjMult, extraCounter, pass, armor, clothes);

    if (s && s.hp <= 0 && c && c.mode === "gate" && !c.brotherSaveUsed) {
      var savior = this.getActiveAllies().find(function(m) {
        return SL.core.relations.getRel(m.id) >= 75 && m.hp > Math.floor(m.maxHp * 0.25);
      });
      if (savior) {
        c.brotherSaveUsed = true;
        s.hp = Math.max(1, Math.floor(s.maxHp * 0.15));
        var soak = Math.floor(savior.maxHp * 0.35);
        savior.hp = Math.max(1, savior.hp - soak);
        SL.ui.spawnFloatText("💜 ПРИКРЫЛ!", "#c084fc");
        this.addCLog("sys", "💜 КРОВНОЕ БРАТСТВО! " + savior.name + " бросился под смертельный удар, спасая тебя (ты жив с " + s.hp + " HP)!");
      }
    }
  };

  // Победа над Боссом Врат укрепляет боевое братство (+4 Отн. всем выжившим); поражение — портит (-10 Отн.)
  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var wasGateBoss = (c && c.mode === "gate" && c.isBoss && s.currentGate);
    var survivors = wasGateBoss ? this.getActiveAllies().map(function(m) { return m.id; }) : [];
    var hadLosses = wasGateBoss && s.currentGate.fallenAllies && s.currentGate.fallenAllies.length > 0;
    origVic.call(this);
    if (wasGateBoss && survivors.length > 0) {
      var delta = hadLosses ? -2 : 4;
      survivors.forEach(function(id) { SL.core.relations.addRel(id, delta, "тяжёлые потери в рейде"); });
      SL.core.state.addLog(hadLosses ? "warn" : "good", hadLosses
        ? "Тяжёлый рейд с потерями: боевой дух выживших пошатнулся (Отн. -2)."
        : "🤝 БОЕВОЕ БРАТСТВО: Чистая победа над Боссом сблизила отряд (+4 Отн. всем выжившим)!");
      SL.core.state.saveRun();
    }
  };

  var origDefeat = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run;
    var inGate = !!(s && s.currentGate && Array.isArray(s.currentGate.raidSquad));
    var partySnap = inGate ? s.currentGate.raidSquad.filter(function(m) { return !m.isRandom && m.alive !== false; }).map(function(m) { return m.id; }) : [];
    origDefeat.call(this, cause, repPenalty);
    if (partySnap.length > 0) {
      partySnap.forEach(function(id) {
        SL.core.relations.addRel(id, -10, "провальный рейд и поражение командира");
      });
      SL.core.state.saveRun();
    }
  };

  // 9. Панель Боевой Синергии прямо на экране боя!
  var origViewCombat = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "gate") {
      var allies = SL.core.combat.getActiveAllies();
      if (allies.length > 0) {
        var syn = SL.core.relations.getSquadSynergy(allies);
        var cls = syn.pct >= 15 ? "txt-gold" : (syn.pct < 0 ? "txt-danger" : "txt-accent");
        var sign = syn.pct >= 0 ? "+" : "";
        var extraTxt = syn.combos.length ? syn.combos.slice(0, 2).join(" • ") : (syn.conflicts.length ? "⚠ " + syn.conflicts[0] : "Укрепляй отношения для комбо!");
        var synBar = '<div class="card" style="padding:5px 8px;font-size:10.5px;border-color:' + (syn.pct < 0 ? "var(--danger)" : "rgba(168,85,247,0.55)") + ';">' +
          '<div class="row-between"><b class="' + cls + '">⚡ Синергия отряда: ' + sign + syn.pct + '%</b><span class="txt-dim">Ср. отн.: ' + syn.avgRel + '</span></div>' +
          '<div class="txt-dim" style="font-size:10px;margin-top:2px;">' + extraTxt + '</div></div>';
        var anchor = '<div class="ally-grid">';
        if (html.indexOf(anchor) !== -1) html = html.replace(anchor, synBar + anchor);
      }
    }
    return html;
  };

  // 10. Обновлённая вкладка 👥 Отряд с карточкой Синергии, статусами отношений и лимитом подарков!
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    if (this.worldTab === "my_party") {
      var s = SL.core.state.run, myP = SL.core.state.getPowerRating();
      SL.core.relations.ensureFields(s);
      var crisisDot = (s && s.worldCrisis) ? " 🚨" : "";
      var pMembers = SL.core.world.getPartyMembers();
      var pBon = SL.core.world.getPartyBonuses();
      var shareP = SL.core.world.getPartyLootSharePct();
      var syn = SL.core.relations.getSquadSynergy(pMembers);

      var subChips = [
        { id: "endgame", lbl: "🔥 Эндгейм" + crisisDot },
        { id: "my_party", lbl: "👥 Отряд (" + (1 + pMembers.length) + "/8)" },
        { id: "npcs", lbl: "🤝 Биржа NPC" },
        { id: "kr_hunters", lbl: "🇰🇷 Топ Кореи" },
        { id: "world_hunters", lbl: "🏆 Топ Мира" },
        { id: "kr_guilds", lbl: "🇰🇷 Гильдии Кореи" },
        { id: "world_guilds", lbl: "🌍 Гильдии Мира" },
        { id: "canon", lbl: "📜 Хроника" }
      ].map(function(t) {
        return '<button class="chip ' + (SL.ui.worldTab === t.id ? "active" : "") + '" onclick="SL.ui.setWorldTab(\'' + t.id + '\')">' + t.lbl + '</button>';
      }).join("");

      var synSign = syn.pct >= 0 ? "+" : "";
      var synCard = '<div class="sys-panel pad stack" style="border-color:' + (syn.pct < 0 ? "var(--danger)" : "var(--violet)") + ';">' +
        '<div class="sys-title"><span>[ ⚡ БОЕВАЯ СИНЕРГИЯ ОТРЯДА ]</span><span class="pill ' + (syn.pct < 0 ? "pill-danger" : "pill-violet") + '">' + synSign + syn.pct + '% к урону</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">Средние отношения: <b>' + syn.avgRel + '</b> • ЗП отряда: <b class="txt-danger">-' + SL.core.world.getPartyDailyWages().toLocaleString("ru-RU") + ' ₩/д</b> • Доля: <b class="txt-gold">' + shareP + '%</b></div>' +
        (syn.combos.length ? '<div class="txt-success" style="font-size:11px;"><b>Активные связки:</b> ' + syn.combos.join(" • ") + '</div>' : '<div class="txt-dim" style="font-size:10.5px;">Собери связки (Танк+Целитель, Ассасин+Разведчик, Маг+Стрелок, Боец+Танк) и подними отношения!</div>') +
        (syn.conflicts.length ? '<div class="txt-danger" style="font-size:11px;">⚠ <b>Конфликт в отряде:</b> ' + syn.conflicts.join(" • ") + '</div>' : '') +
        (syn.leaveRiskCount > 0 ? '<div class="txt-danger" style="font-size:11px;">🚪 <b>Опасность ухода:</b> ' + syn.leaveRiskCount + ' напарн. с низкими отношениями могут бросить тебя!</div>' : '') +
        '<button class="btn btn-primary" style="padding:7px;font-size:11.5px;" onclick="SL.ui.setWorldTab(\'npcs\')">+ Найти напарников на Бирже NPC</button>' +
      '</div>';

      var leaderCard = '<div class="card" style="border-color:var(--gold);background:rgba(251,191,36,0.10);">' +
        '<div class="row-between"><b>👑 ' + s.name + ' (Командир)</b><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span></div>' +
        '<div class="txt-dim" style="font-size:11px;">Ур.' + s.level + ' • HP ' + s.hp + '/' + s.maxHp + ' • Общая сила ' + myP.toLocaleString("ru-RU") + '</div></div>';

      var compCards = !pMembers.length
        ? '<div class="card txt-dim" style="font-size:12px;">В твоём отряде пока только ты. Набери до 7 напарников на <b>🤝 Бирже NPC</b>!</div>'
        : pMembers.map(function(m) {
          var rel = SL.core.relations.getRel(m.id);
          var tier = SL.core.relations.getTier(rel);
          var effShare = Math.max(4, Math.round((m.lootShare || 12) * tier.shareMult));
          var gCost = Math.max(20000, Math.floor((m.hireFee || 30000) * 0.22));
          var giftedToday = s.npcGiftDays[m.id] === s.day;
          var gainLbl = m.traitKey === "greedy" ? "+8" : "+6";
          return '<div class="card stack" style="' + (rel <= -15 ? "border-color:var(--danger);" : "") + '">' +
            '<div class="row-between"><div style="cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + m.id + '\')"><span class="rank-badge rank-' + (m.officialRank || m.rank) + '">' + (m.officialRank || m.rank) + '</span> <b>' + m.name + '</b> <span class="pill">' + m.role + '</span></div>' +
            '<span class="pill ' + tier.pill + '">' + tier.label + ' (' + rel + ')</span></div>' +
            '<div class="txt-dim" style="font-size:11px;">Характер: <b>' + m.trait + '</b> • Урон в бою: <b class="txt-accent">×' + tier.dmgMult.toFixed(2) + '</b> • ЗП: <b class="txt-danger">-' + (SL.core.world.getCompanionWage(m) / 1000) + 'к/д</b> • Доля ' + effShare + '%</div>' +
            '<div class="grid-2">' +
              '<button class="btn btn-gold" style="padding:5px;font-size:11px;" ' + (giftedToday ? "disabled" : "") + ' onclick="SL.core.world.giftCompanion(\'' + m.id + '\')">' + (giftedToday ? "✔ Подарок сегодня был" : "🎁 Премия (-" + Math.round(gCost / 1000) + "к, " + gainLbl + ")") + '</button>' +
              '<button class="btn btn-danger" style="padding:5px;font-size:11px;" onclick="SL.core.world.dismissCompanion(\'' + m.id + '\')">✕ Исключить (-14 Отн.)</button>' +
            '</div></div>';
        }).join("");

      var blIds = Object.keys(s.blacklistedHunters || {});
      var blCard = blIds.length
        ? '<div class="sys-panel pad stack card-danger"><div class="sys-title"><span class="txt-danger">[ 🚫 ЧЁРНЫЙ СПИСОК — УШЛИ И НЕ ВЕРНУТСЯ (' + blIds.length + ') ]</span></div>' +
          blIds.map(function(id) {
            var h = SL.core.world.getHunterById(id), info = s.blacklistedHunters[id];
            if (!h || h.isDead) return "";
            return '<div class="row-between" style="font-size:11px;cursor:pointer;" onclick="SL.ui.showHunterDossier(\'' + id + '\')"><span><b>' + h.name + '</b> — ' + info.reason + '</span><span class="pill pill-danger">Отн. ' + SL.core.relations.getRel(id) + ' / нужно ' + info.reqRel + '</span></div>';
          }).join("") + '</div>'
        : '';

      return this.renderBanner("guild_district.jpg", "city", "ЛИЧНЫЙ ОТРЯД • СИНЕРГИЯ " + synSign + syn.pct + "%", "Команда и Отношения", "Бойцов: " + (1 + pMembers.length) + "/8 • Сила напарников: " + pBon.partyPower.toLocaleString("ru-RU")) +
        '<div class="chip-row">' + subChips + '</div><div class="stack">' + synCard + leaderCard + compCards + blCard + '</div>';
    }
    return origTabWorld.call(this);
  };

  // 11. Обновлённое Досье Охотника: статус отношений, предупреждение о Чёрном списке и сбалансированный подарок!
  var origShowDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origShowDossier.call(this, hunterId);
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead) return;
    SL.core.relations.ensureFields(s);
    var box = document.getElementById("modal-box");
    if (!box) return;

    var rel = SL.core.relations.getRel(hunterId);
    var tier = SL.core.relations.getTier(rel);
    var bl = SL.core.relations.getBlacklistInfo(hunterId);
    var giftedToday = s.npcGiftDays[hunterId] === s.day;
    var baseCost = Math.max(20000, Math.floor((h.hireFee || 30000) * 0.22));
    var giftCost = bl ? Math.floor(baseCost * 1.4) : baseCost;
    var gain = bl ? 4 : (h.traitKey === "greedy" ? 8 : 6);

    var html = box.innerHTML;
    // Заменяем строку отношений на статус + множитель синергии
    html = html.replace(
      'Отношения: <b>' + rel + '</b>',
      'Отношения: <b>' + rel + '</b> <span class="pill ' + tier.pill + '">' + tier.label + ' (Бой ×' + tier.dmgMult.toFixed(2) + ')</span>' +
      (bl ? '<div class="txt-danger" style="margin-top:4px;font-size:11px;">🚫 <b>Ушёл в Чёрный список</b> (' + bl.reason + '). Не вернётся, пока Отн. &lt; ' + bl.reqRel + '!</div>' : '')
    );
    // Обновляем кнопку подарка (+18 -> сбалансированные +4..+8 с лимитом 1/день)
    html = html.replace(
      /<button class="btn" onclick="SL\.core\.world\.giftCompanion\('[^']+'\)">.*?<\/button>/,
      '<button class="btn" ' + (giftedToday ? 'disabled ' : '') + 'onclick="SL.core.world.giftCompanion(\'' + hunterId + '\')">' +
        (giftedToday ? '✔ Подарок уже подарен сегодня (1/день)' : '🎁 ' + (bl ? 'Попытаться загладить вину' : 'Премия/подарок') + ' (-' + giftCost.toLocaleString("ru-RU") + ' ₩, +' + gain + ' Отн., 1/д)') +
      '</button>'
    );
    // Если в Чёрном списке — подсвечиваем кнопку найма как заблокированную
    if (bl) {
      html = html.replace(
        /<button class="btn btn-gold" onclick="SL\.core\.world\.hireCompanion\('[^']+'\)">.*?<\/button>/,
        '<button class="btn btn-ghost" disabled>🚫 ОТКАЗЫВАЕТСЯ ВОЗВРАЩАТЬСЯ (Нужно Отн. ≥ ' + bl.reqRel + ')</button>'
      );
    }
    box.innerHTML = html;
  };

  // 12. Подзаголовок Главного Меню v0.5.2
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.5.1 (Этап 2/15) • Досье Гильдий, Дипломатия, Составы и Субподряды",
      "v0.5.2 (Этап 3/15) • Отношения NPC, Боевая Синергия и Чёрный список"
    );
  };
})();
