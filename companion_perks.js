window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 14/20 (v0.6.3): СИСТЕМА ПЕРКОВ КОМПАНЬОНОВ (50 / 80 / 100)
// 3 уровня уникальных перков для каждого класса + именные ульты легенд,
// открывающиеся на порогах отношений 50, 80 и 100!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.3";
}

window.SL.data.companionPerksByRole = {
  tank: [
    {
      req: 50, tier: 1, name: "Железный Оплот",
      desc: "+12 защиты игроку • -6% входящего урона • +10% к пробитию Стойки.",
      mods: { def: 12, takenRedPct: 6, poisePct: 10 }
    },
    {
      req: 80, tier: 2, name: "Живой Щит",
      desc: "+22 защиты игроку • -10% входящего урона • Танк получает 2-й заряд Последнего Рубежа.",
      mods: { def: 22, takenRedPct: 10, extraLastStand: true }
    },
    {
      req: 100, tier: 3, name: "Непробиваемая Цитадель",
      desc: "+35 защиты, +15% HP • На 1-м ходу боя вешает щит -45% урона • Нулевая доля лута.",
      mods: { def: 35, hpPct: 15, startShieldPct: 0.45, zeroShare: true }
    }
  ],
  healer: [
    {
      req: 50, tier: 1, name: "Аура Исцеления",
      desc: "+10% макс. HP игроку • +18% к силе лечения отряда.",
      mods: { hpPct: 10, healPctBonus: 18 }
    },
    {
      req: 80, tier: 2, name: "Благословение Жизни",
      desc: "+14% макс. HP • Каждые 3 хода боя лечит игрока (+8% HP, +8% MP) и снимает Кровотечение.",
      mods: { hpPct: 14, periodicHeal: true }
    },
    {
      req: 100, tier: 3, name: "Дыхание Феникса",
      desc: "+20% макс. HP • 1 раз за бой спасает от смерти (возрождение с 40% HP и снятие травм) • Нулевая доля лута.",
      mods: { hpPct: 20, phoenixSave: true, zeroShare: true }
    }
  ],
  mage: [
    {
      req: 50, tier: 1, name: "Резонанс Маны",
      desc: "+12% макс. MP • +10% магического урона • +10% AOE по ордам.",
      mods: { mpPct: 12, magicPct: 10, hordePct: 10 }
    },
    {
      req: 80, tier: 2, name: "Перегрузка Потока",
      desc: "+16% магии • +8% Импульса Маны каждый ход • +18% AOE по ордам.",
      mods: { magicPct: 16, momPerTurn: 8, hordePct: 18 }
    },
    {
      req: 100, tier: 3, name: "Катаклизм Маны",
      desc: "+25% магии, +25% MP • Старт боя сразу с +40% Импульса Маны • +25% AOE по ордам.",
      mods: { magicPct: 25, mpPct: 25, startMom: 40, hordePct: 25 }
    }
  ],
  assassin: [
    {
      req: 50, tier: 1, name: "Тень Фланга",
      desc: "+7% крита • +8% физ. урона • +12% урона по ослабленным врагам (HP ≤ 45%).",
      mods: { crit: 7, atkPct: 8, execPct: 12 }
    },
    {
      req: 80, tier: 2, name: "Смертельный Тандем",
      desc: "+12% крита • При каждом Крите игрока ассасин наносит мгновенный добивающий удар!",
      mods: { crit: 12, critFollowUp: true }
    },
    {
      req: 100, tier: 3, name: "Приговор Тени",
      desc: "+18% урона, +16% крита • На старте боя наносит скрытый удар (-12% макс. HP врага и -30% Стойки)!",
      mods: { atkPct: 18, crit: 16, startAmbush: true }
    }
  ],
  ranger: [
    {
      req: 50, tier: 1, name: "Орлиный Прицел",
      desc: "+8% крита • +3 Восприятия • +10% урона по целям с Меткой.",
      mods: { crit: 8, per: 3, markBonusPct: 10 }
    },
    {
      req: 80, tier: 2, name: "Град Стрел",
      desc: "+12% крита • +14% урона по ордам и боссам • +10% к пробитию Стойки.",
      mods: { crit: 12, hordePct: 14, poisePct: 10 }
    },
    {
      req: 100, tier: 3, name: "Выстрел Судьбы",
      desc: "+16% урона, +18% крита • Каждый 2-й ход выпускает бронебойную стрелу (-25 Стойки и чистый урон)!",
      mods: { atkPct: 16, crit: 18, sniperShot: true }
    }
  ],
  fighter: [
    {
      req: 50, tier: 1, name: "Боевой Натиск",
      desc: "+10% физ. урона • +15% к пробитию Стойки врага.",
      mods: { atkPct: 10, poisePct: 15 }
    },
    {
      req: 80, tier: 2, name: "Несокрушимый Клин",
      desc: "+14% физ. урона • +25% по Стойке • При Пробитии Стойки врага отряд получает +15% Импульса.",
      mods: { atkPct: 14, poisePct: 25, breakMom: 15 }
    },
    {
      req: 100, tier: 3, name: "Ярость Берсерка",
      desc: "+22% физ. урона • +6% вампиризма игроку • При HP игрока < 50% отряд бьёт на +25% сильнее!",
      mods: { atkPct: 22, lifesteal: 0.06, lowHpFury: true }
    }
  ],
  scout: [
    {
      req: 50, tier: 1, name: "Тропа Добытчика",
      desc: "+12% Золота Системы с монстров • +8% уворота • +8% побега.",
      mods: { goldPct: 12, dodge: 8, flee: 8 }
    },
    {
      req: 80, tier: 2, name: "Золотой Глаз",
      desc: "+20% Золота • +10% уворота • +20% шанс найти дополнительные магические камни после боя.",
      mods: { goldPct: 20, dodge: 10, bonusStonePct: 20 }
    },
    {
      req: 100, tier: 3, name: "Король Трофеев",
      desc: "+35% Золота • +15% уворота • Гарантированные +25% к добыче магических камней с боссов Врат!",
      mods: { goldPct: 35, dodge: 15, bossStonePct: 25 }
    }
  ]
};

// Именные ультимейты (Отн. = 100) для легендарных персонажей!
window.SL.data.namedUltimatePerks = {
  kr_s_2:    { name: "Танец Света [Ча Хэ Ин]",       desc: "+24% урона, +20% крита • Скрытый разрез света на старте боя (-14% HP и -35% Стойки)!", mods: { atkPct: 24, crit: 20, startAmbush: true } },
  kr_s_3:    { name: "Солнечный Шторм [Чхве Джон Ин]",desc: "+30% магии, +25% MP • Старт боя с +45% Импульса и +30% AOE по ордам!", mods: { magicPct: 30, mpPct: 25, startMom: 45, hordePct: 30 } },
  kr_s_4:    { name: "Звериная Ярость [Пэк Юн Хо]",   desc: "+26% урона, +8% вампиризма • При HP < 50% пробуждает Зверя (+30% урона отряду)!", mods: { atkPct: 26, lifesteal: 0.08, lowHpFury: true } },
  kr_s_1:    { name: "Свет Правителя [Го Гун Хи]",    desc: "+40 защиты, +22% HP • Стартовый барьер -50% урона и нулевая доля лута!", mods: { def: 40, hpPct: 22, startShieldPct: 0.50, zeroShare: true } },
  kr_s_8:    { name: "Чудо Возрождения [Мин Бён Гу]", desc: "+25% HP • 1 раз за бой воскрешает игрока с 50% HP, снимает все травмы, нулевая доля лута!", mods: { hpPct: 25, phoenixSave: true, zeroShare: true } },
  kr_d_1:    { name: "Фонд «Юджин» [Ю Джин Хо]",      desc: "+40% Золота с монстров, +25% камней с боссов, нулевая доля лута!", mods: { goldPct: 40, bossStonePct: 25, zeroShare: true } },
  hw_thomas: { name: "Укрепление Голиафа [Томас]",    desc: "+50 защиты, +25% HP • Стартовый щит -50% урона и +20% пробития Стойки!", mods: { def: 50, hpPct: 25, startShieldPct: 0.50, poisePct: 20 } },
  hw_liu:    { name: "Семь Звёзд [Лю Чжигэн]",        desc: "+28% урона, +18% крита, +7% вампиризма • Сокрушает броню и стойку боссов!", mods: { atkPct: 28, crit: 18, lifesteal: 0.07, poisePct: 25 } }
};

SL.core.compPerks = {
  ensureFields: function(s) {
    if (!s) return;
    if (!s.unlockedPerkMilestones || typeof s.unlockedPerkMilestones !== "object") {
      s.unlockedPerkMilestones = {}; // { hunterId: 0 | 50 | 80 | 100 }
    }
  },

  getPerksForHunter: function(h) {
    if (!h) return [];
    var rk = h.roleKey || "fighter";
    var baseList = SL.data.companionPerksByRole[rk] || SL.data.companionPerksByRole.fighter;
    var list = baseList.map(function(p) { return Object.assign({}, p, { mods: Object.assign({}, p.mods) }); });
    var namedUlt = SL.data.namedUltimatePerks[h.id];
    if (namedUlt && list[2]) {
      list[2].name = namedUlt.name;
      list[2].desc = namedUlt.desc;
      list[2].mods = Object.assign({}, namedUlt.mods);
    }
    return list;
  },

  getUnlockedPerksForHunter: function(h) {
    if (!h || h.isDead) return [];
    var rel = SL.core.relations ? SL.core.relations.getRel(h.id) : (h.relation || 0);
    return this.getPerksForHunter(h).filter(function(p) { return rel >= p.req; });
  },

  getHighestTier: function(hunterId) {
    var rel = SL.core.relations ? SL.core.relations.getRel(hunterId) : 0;
    if (rel >= 100) return 100;
    if (rel >= 80) return 80;
    if (rel >= 50) return 50;
    return 0;
  },

  // Суммарные эффекты всех открытых перков 50/80/100 активного отряда (с честными лимитами баланса!)
  getActiveSquadPerkTotals: function(membersOverride) {
    var members = membersOverride || SL.core.world.getActiveSquadMembers();
    var tot = {
      count: 0,
      atkPct: 0, magicPct: 0, crit: 0, hpPct: 0, mpPct: 0, def: 0,
      dodge: 0, flee: 0, per: 0, goldPct: 0, lifesteal: 0,
      takenRedPct: 0, poisePct: 0, hordePct: 0, healPctBonus: 0,
      execPct: 0, markBonusPct: 0, momPerTurn: 0, startMom: 0,
      startShieldPct: 0, breakMom: 0, bonusStonePct: 0, bossStonePct: 0,
      periodicHeal: false, phoenixSave: false, critFollowUp: false,
      startAmbush: false, sniperShot: false, lowHpFury: false, extraLastStand: false,
      zeroShareIds: {},
      activeNames: []
    };
    if (!members || !members.length) return tot;

    var self = this;
    members.forEach(function(m) {
      if (!m || m.alive === false || m.fled || m.isRandom) return;
      var unlocked = self.getUnlockedPerksForHunter(m);
      unlocked.forEach(function(pk) {
        tot.count += 1;
        tot.activeNames.push(m.name.split(" ")[0] + ": " + pk.name + " [" + pk.req + "]");
        var md = pk.mods || {};
        if (md.atkPct) tot.atkPct += md.atkPct;
        if (md.magicPct) tot.magicPct += md.magicPct;
        if (md.crit) tot.crit += md.crit;
        if (md.hpPct) tot.hpPct += md.hpPct;
        if (md.mpPct) tot.mpPct += md.mpPct;
        if (md.def) tot.def += md.def;
        if (md.dodge) tot.dodge += md.dodge;
        if (md.flee) tot.flee += md.flee;
        if (md.per) tot.per += md.per;
        if (md.goldPct) tot.goldPct += md.goldPct;
        if (md.lifesteal) tot.lifesteal += md.lifesteal;
        if (md.takenRedPct) tot.takenRedPct += md.takenRedPct;
        if (md.poisePct) tot.poisePct += md.poisePct;
        if (md.hordePct) tot.hordePct += md.hordePct;
        if (md.healPctBonus) tot.healPctBonus += md.healPctBonus;
        if (md.execPct) tot.execPct += md.execPct;
        if (md.markBonusPct) tot.markBonusPct += md.markBonusPct;
        if (md.momPerTurn) tot.momPerTurn += md.momPerTurn;
        if (md.startMom) tot.startMom += md.startMom;
        if (md.startShieldPct) tot.startShieldPct = Math.max(tot.startShieldPct, md.startShieldPct);
        if (md.breakMom) tot.breakMom += md.breakMom;
        if (md.bonusStonePct) tot.bonusStonePct += md.bonusStonePct;
        if (md.bossStonePct) tot.bossStonePct += md.bossStonePct;
        if (md.periodicHeal) tot.periodicHeal = true;
        if (md.phoenixSave) tot.phoenixSave = true;
        if (md.critFollowUp) tot.critFollowUp = true;
        if (md.startAmbush) tot.startAmbush = true;
        if (md.sniperShot) tot.sniperShot = true;
        if (md.lowHpFury) tot.lowHpFury = true;
        if (md.extraLastStand) tot.extraLastStand = true;
        if (md.zeroShare) tot.zeroShareIds[m.id] = true;
      });
    });

    // Разумные потолки для баланса (при полном отряде из 7 бойцов со 100 Отн.)
    tot.atkPct = Math.min(85, tot.atkPct);
    tot.magicPct = Math.min(90, tot.magicPct);
    tot.crit = Math.min(45, tot.crit);
    tot.hpPct = Math.min(75, tot.hpPct);
    tot.mpPct = Math.min(75, tot.mpPct);
    tot.def = Math.min(140, tot.def);
    tot.dodge = Math.min(35, tot.dodge);
    tot.goldPct = Math.min(110, tot.goldPct);
    tot.lifesteal = Math.min(0.20, tot.lifesteal);
    tot.takenRedPct = Math.min(32, tot.takenRedPct);
    tot.poisePct = Math.min(75, tot.poisePct);
    tot.hordePct = Math.min(75, tot.hordePct);
    tot.startMom = Math.min(80, tot.startMom);
    tot.momPerTurn = Math.min(18, tot.momPerTurn);
    tot.bonusStonePct = Math.min(55, tot.bonusStonePct);
    tot.bossStonePct = Math.min(60, tot.bossStonePct);
    return tot;
  },

  checkUnlockAnnouncement: function(hunterId, newRel) {
    var s = SL.core.state.run;
    if (!s || !hunterId) return;
    this.ensureFields(s);
    var prev = s.unlockedPerkMilestones[hunterId] || 0;
    var curTier = newRel >= 100 ? 100 : (newRel >= 80 ? 80 : (newRel >= 50 ? 50 : 0));
    if (curTier > prev) {
      s.unlockedPerkMilestones[hunterId] = curTier;
      var h = SL.core.world.getHunterById(hunterId);
      if (!h) return;
      var perks = this.getPerksForHunter(h);
      perks.forEach(function(pk) {
        if (pk.req > prev && pk.req <= curTier) {
          SL.core.state.addLog("sys", "✦ ОТКРЫТ ПЕРК КОМПАНЬОНА [" + pk.req + " Отн.] • " + h.name + ": «" + pk.name + "» — " + pk.desc);
          SL.ui.toast("✦ " + h.name + " [" + pk.req + "]: «" + pk.name + "»!", "gold");
        }
      });
    }
  },

  openSquadPerksModal: function() {
    var members = SL.core.world.getPartyMembers();
    var tot = this.getActiveSquadPerkTotals(members);
    var rows = !members.length
      ? '<div class="card txt-dim" style="font-size:12px;">В твоём отряде пока нет напарников.</div>'
      : members.map(function(m) {
        var rel = SL.core.relations ? SL.core.relations.getRel(m.id) : 0;
        var perks = SL.core.compPerks.getPerksForHunter(m);
        var pHtml = perks.map(function(pk) {
          var open = rel >= pk.req;
          return '<div style="font-size:10.5px;margin-top:3px;padding:4px 6px;border-radius:4px;' + (open ? "background:rgba(251,191,36,0.12);border:1px solid rgba(251,191,36,0.45);" : "opacity:0.55;background:rgba(255,255,255,0.03);") + '">' +
            '<b>' + (open ? "✦ " : "🔒 ") + '[' + pk.req + '] ' + pk.name + '</b><div class="txt-dim">' + pk.desc + '</div></div>';
        }).join("");
        return '<div class="card stack">' +
          '<div class="row-between"><b>' + m.name + ' <span class="pill">' + m.role + '</span></b><span class="txt-gold">Отн. ' + rel + '/100</span></div>' +
          pHtml + '</div>';
      }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ✦ ПЕРКИ КОМПАНЬОНОВ (50 / 80 / 100) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-violet" style="font-size:11px;"><b>Активно перков в отряде: ' + tot.count + '</b><br>' +
          'Суммарно: Урон +' + tot.atkPct + '% • Магия +' + tot.magicPct + '% • Крит +' + tot.crit + '% • HP +' + tot.hpPct + '% • Защита +' + tot.def + ' • Золото +' + tot.goldPct + '%</div>' +
        '<div class="stack">' + rows + '</div>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ПЕРКОВ 50/80/100 В СТАТЫ, БОЙ, ДОБЫЧУ И UI (v0.6.3)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.compPerks.ensureFields(s);
    s.version = "0.6.3";
    return s;
  };

  // 2. Оповещение при преодолении порогов отношений 50 / 80 / 100!
  if (SL.core.relations && SL.core.relations.setRel) {
    var origSetRel = SL.core.relations.setRel;
    SL.core.relations.setRel = function(hunterId, newVal, reasonForLeave) {
      var res = origSetRel.call(this, hunterId, newVal, reasonForLeave);
      SL.core.compPerks.checkUnlockAnnouncement(hunterId, res);
      if (SL.core.state.run && SL.core.state.run.party && SL.core.state.run.party.indexOf(hunterId) !== -1) {
        SL.core.state.recalcDerived(false);
      }
      return res;
    };
  }

  // 3. Пассивные бонусы открытых перков 50/80/100 в getPassiveTotals!
  var origPass = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass.call(this);
    var t = SL.core.compPerks.getActiveSquadPerkTotals();
    if (t.count > 0) {
      p.atkPct += t.atkPct;
      p.magicPct += t.magicPct;
      p.crit += t.crit;
      p.hpPct += t.hpPct;
      p.mpPct += t.mpPct;
      p.def += t.def;
      p.dodge += t.dodge;
      p.flee += t.flee;
      p.per += t.per;
      p.goldPct += t.goldPct;
      p.lifesteal += t.lifesteal;
    }
    return p;
  };

  // 4. Перк 100 Отн. «Нулевая доля лута» (Танк/Целитель/Ю Джин Хо)
  var origShare = SL.core.world.getPartyLootSharePct;
  SL.core.world.getPartyLootSharePct = function() {
    var members = this.getActiveSquadMembers();
    var tot = SL.core.compPerks.getActiveSquadPerkTotals(members);
    if (!Object.keys(tot.zeroShareIds).length) return origShare.call(this);
    var sum = 0;
    members.forEach(function(m) {
      if (tot.zeroShareIds[m.id]) return;
      if (m.isRandom) sum += (m.lootShare || 15);
      else {
        var rel = SL.core.relations.getRel(m.id);
        var tier = SL.core.relations.getTier(rel);
        sum += Math.max(4, Math.round((m.lootShare || 12) * tier.shareMult));
      }
    });
    return Math.min(82, sum);
  };

  // 5. СТАРТ БОЯ ВО ВРАТАХ: триггеры 100-отн. ультимейтов (Щит Танка, Импульс Мага, Засада Ассасина)!
  var origStart = SL.core.combat.start;
  SL.core.combat.start = function(template, isBoss) {
    origStart.call(this, template, isBoss);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!c || c.mode !== "gate" || !c.enemy) return;
    var allies = this.getActiveAllies();
    var pk = SL.core.compPerks.getActiveSquadPerkTotals(allies);
    if (pk.count <= 0) return;

    if (pk.startMom > 0) {
      this.addMomentum(pk.startMom);
      this.addCLog("sys", "🔮 [ПЕРК 100] Катаклизм Маны: старт боя с +" + pk.startMom + "% Импульса!");
    }
    if (pk.startShieldPct > 0) {
      c.shieldPct = Math.max(c.shieldPct || 0, pk.startShieldPct);
      this.addCLog("sys", "🛡 [ПЕРК 100] Цитадель: стартовый щит -" + Math.round(pk.startShieldPct * 100) + "% входящего урона!");
    }
    if (pk.startAmbush && c.enemy.hp > 1) {
      var aDmg = Math.max(12, Math.floor(c.enemy.maxHp * 0.12));
      c.enemy.hp = Math.max(1, c.enemy.hp - aDmg);
      this.damagePoise(c.enemy, Math.round(c.enemy.maxPoise * 0.30));
      this.syncHordeState(c.enemy);
      this.addCLog("sys", "🗡 [ПЕРК 100] Приговор Тени: мгновенная засада напарника (-" + aDmg + " HP и -30% Стойки врага)!");
    }
    SL.core.state.saveRun();
    SL.ui.render();
  };

  // 6. БОЕВЫЕ ТРИГГЕРЫ В calcDamage, damagePoise, alliesTurn, applyEnemyHitToPlayer, onVictory!
  var origCalc = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var res = origCalc.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (c && c.mode === "gate" && e) {
      var pk = SL.core.compPerks.getActiveSquadPerkTotals(this.getActiveAllies());
      var mult = 1.0;
      if (e.isHorde && pk.hordePct > 0) mult *= (1 + pk.hordePct / 100);
      if (pk.execPct > 0 && (e.hp / e.maxHp) <= 0.45) mult *= (1 + pk.execPct / 100);
      if (pk.markBonusPct > 0 && c.markedTurns > 0) mult *= (1 + pk.markBonusPct / 100);
      if (pk.lowHpFury && (s.hp / s.maxHp) < 0.50) mult *= 1.25;
      if (mult !== 1.0) res.dmg = Math.max(2, Math.floor(res.dmg * mult));

      // Тандем Ассасина [80]: при крите игрока — мгновенный добивающий удар!
      if (res.isCrit && pk.critFollowUp && e.hp > 0 && !c._inFollowUp) {
        c._inFollowUp = true;
        var extra = Math.max(8, Math.floor(res.dmg * 0.28));
        res.dmg += extra;
        this.addCLog("sys", "🗡 [ПЕРК 80] Смертельный Тандем: ассасин поддержал твой Крит (+" + extra + " урона)!");
        c._inFollowUp = false;
      }
    }
    return res;
  };

  var origPoise = SL.core.combat.damagePoise;
  SL.core.combat.damagePoise = function(e, amount) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var adj = amount;
    var pk = null;
    if (c && c.mode === "gate") {
      pk = SL.core.compPerks.getActiveSquadPerkTotals(this.getActiveAllies());
      if (pk.poisePct > 0) adj = Math.round(amount * (1 + pk.poisePct / 100));
    }
    var broke = origPoise.call(this, e, adj);
    if (broke && pk && pk.breakMom > 0) {
      this.addMomentum(pk.breakMom);
      this.addCLog("sys", "⚔ [ПЕРК 80] Несокрушимый Клин: +" + pk.breakMom + "% Импульса за Пробитие Стойки!");
    }
    return broke;
  };

  var origAllies = SL.core.combat.alliesTurn;
  SL.core.combat.alliesTurn = function() {
    origAllies.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!c || c.mode !== "gate" || !e || e.hp <= 0) return;
    var pk = SL.core.compPerks.getActiveSquadPerkTotals(this.getActiveAllies());
    if (pk.momPerTurn > 0) this.addMomentum(pk.momPerTurn);

    // Целитель [80]: каждые 3 хода лечение + MP + снятие кровотока
    if (pk.periodicHeal && c.turn % 3 === 0) {
      var hAdd = Math.max(8, Math.floor(s.maxHp * 0.08));
      var mAdd = Math.max(5, Math.floor(s.maxMp * 0.08));
      s.hp = Math.min(s.maxHp, s.hp + hAdd);
      s.mp = Math.min(s.maxMp, s.mp + mAdd);
      s.injuries = s.injuries.filter(function(x) { return x !== "Кровотечение"; });
      this.addCLog("sys", "✚ [ПЕРК 80] Благословение Жизни: +" + hAdd + " HP, +" + mAdd + " MP!");
    }

    // Стрелок [100]: каждый 2-й ход бронебойный выстрел
    if (pk.sniperShot && c.turn % 2 === 0 && e.hp > 0) {
      var snDmg = Math.max(15, Math.floor(e.maxHp * 0.06));
      e.hp -= snDmg;
      this.damagePoise(e, 25);
      this.syncHordeState(e);
      this.addCLog("sys", "🏹 [ПЕРК 100] Выстрел Судьбы: бронебойная стрела (-" + snDmg + " HP, -25 Стойки)!");
    }
  };

  var origHitP = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var pk = (c && c.mode === "gate") ? SL.core.compPerks.getActiveSquadPerkTotals(this.getActiveAllies()) : null;
    var adjMult = (pk && pk.takenRedPct > 0) ? (mult * (1 - pk.takenRedPct / 100)) : mult;
    origHitP.call(this, e, adjMult, extraCounter, pass, armor, clothes);

    // Целитель [100]: Дыхание Феникса — спасение от смертельного удара с 40% HP и снятием травм!
    if (s && s.hp <= 0 && c && c.mode === "gate" && pk && pk.phoenixSave && !c.phoenixUsed) {
      c.phoenixUsed = true;
      s.hp = Math.max(1, Math.floor(s.maxHp * 0.40));
      s.injuries = [];
      SL.ui.spawnFloatText("🔥 ФЕНИКС!", "#fbbf24");
      this.addCLog("sys", "🔥 [ПЕРК 100] ДЫХАНИЕ ФЕНИКСА! Целитель вырвал тебя из лап смерти (восстановлено " + s.hp + " HP, все травмы сняты)!");
    }
  };

  var origVic = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var isGate = !!(c && c.mode === "gate");
    var isBoss = !!(isGate && c.isBoss);
    var pk = isGate ? SL.core.compPerks.getActiveSquadPerkTotals(this.getActiveAllies()) : null;
    var stBefore = s ? s.stones : 0;

    origVic.call(this);

    if (s && pk && isGate) {
      if (isBoss && pk.bossStonePct > 0) {
        var gained = Math.max(0, s.stones - stBefore);
        var extraB = Math.max(2, Math.round(gained * (pk.bossStonePct / 100)));
        s.stones += extraB;
        SL.core.state.addLog("sys", "👁 [ПЕРК 100] Король Трофеев: найдено дополнительно +" + extraB + " магических камней!");
      } else if (!isBoss && pk.bonusStonePct > 0 && Math.random() * 100 < pk.bonusStonePct && s.currentGate) {
        s.currentGate.lootStones += 2;
      }
      SL.core.state.saveRun();
    }
  };

  // 7. Отображение 3-уровневых перков (50 / 80 / 100) в Досье Охотника, во вкладке 👥 Отряд и в Бою!
  var origShowDossier = SL.ui.showHunterDossier;
  SL.ui.showHunterDossier = function(hunterId) {
    origShowDossier.call(this, hunterId);
    var s = SL.core.state.run, h = SL.core.world.getHunterById(hunterId);
    if (!s || !h || h.isDead || hunterId === "kr_jinwoo") return;
    var box = document.getElementById("modal-box");
    if (!box) return;

    var rel = SL.core.relations ? SL.core.relations.getRel(hunterId) : 0;
    var perks = SL.core.compPerks.getPerksForHunter(h);
    var perkRows = perks.map(function(pk) {
      var open = rel >= pk.req;
      return '<div style="font-size:10.5px;margin-top:4px;padding:4px 6px;border-radius:4px;' + (open ? "background:rgba(251,191,36,0.13);border:1px solid rgba(251,191,36,0.5);" : "opacity:0.58;background:rgba(255,255,255,0.03);") + '">' +
        '<div class="row-between"><b class="' + (open ? "txt-gold" : "txt-dim") + '">' + (open ? "✦ " : "🔒 ") + pk.name + '</b><span class="pill ' + (open ? "pill-gold" : "") + '">Отн. ' + pk.req + '</span></div>' +
        '<div class="txt-dim">' + pk.desc + '</div></div>';
    }).join("");

    var block = '<div class="card stack" style="border-color:rgba(251,191,36,0.45);font-size:11px;">' +
      '<div class="row-between"><b class="txt-gold">✦ Перки Компаньона (50 / 80 / 100)</b><span class="txt-dim">Отн. ' + rel + '/100</span></div>' +
      perkRows + '</div>';

    var html = box.innerHTML;
    var idx = html.lastIndexOf('<div class="stack">');
    if (idx !== -1) {
      box.innerHTML = html.slice(0, idx) + block + html.slice(idx);
    }
  };

  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld.call(this);
    if (this.worldTab === "my_party") {
      var tot = SL.core.compPerks.getActiveSquadPerkTotals(SL.core.world.getPartyMembers());
      var btn = '<button class="btn btn-gold" style="padding:7px;font-size:11.5px;" onclick="SL.core.compPerks.openSquadPerksModal()">✦ Перки отряда 50/80/100 (открыто: ' + tot.count + ') ▸</button>';
      html = html.replace(
        '<button class="btn btn-primary" style="padding:7px;font-size:11.5px;" onclick="SL.ui.setWorldTab(\'npcs\')">',
        btn + '<button class="btn btn-primary" style="padding:7px;font-size:11.5px;" onclick="SL.ui.setWorldTab(\'npcs\')">'
      );
    }
    return html;
  };

  var origViewCombat = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origViewCombat.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.mode === "gate") {
      var pk = SL.core.compPerks.getActiveSquadPerkTotals(SL.core.combat.getActiveAllies());
      if (pk.count > 0) {
        var pill = '<div class="txt-gold" style="font-size:10px;margin-top:2px;">✦ Перки 50/80/100 (' + pk.count + '): ' + pk.activeNames.slice(0, 2).join(" • ") + (pk.activeNames.length > 2 ? " +" + (pk.activeNames.length - 2) : "") + '</div>';
        html = html.replace('<div class="ally-grid">', pill + '<div class="ally-grid">');
      }
    }
    return html;
  };

  // Подзаголовок Главного Меню v0.6.3
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.2 (Этап 13/20) • Арены Гильдий и Гранд-Турнир 30 Гильдий (раз в 100 дн.)",
      "v0.6.3 (Этап 14/20) • Система Перков Компаньонов (50 / 80 / 100)"
    );
  };
})();
