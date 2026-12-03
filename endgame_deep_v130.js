window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ПАТЧ v1.3.1 (ЧАСТЬ 3): ГЛУБОКИЙ ЛЕЙТ-ГЕЙМ (БЕЗДНА, ПАНТЕОН, ИТАРИМЫ, МИФИКИ, NG+)
// ==========================================
(function() {
  SL.data.riftMutators130 = [
    { id: "blood_moon",   ico: "🩸", name: "Кровавая Луна",      desc: "Урон героя +45%, но лечение и вампиризм = 0!" },
    { id: "magic_mirror", ico: "🪞", name: "Зеркало Магии",      desc: "22% урона навыков отражается обратно в героя." },
    { id: "haste_enrage", ico: "⏩", name: "Ускоренный Энрейдж", desc: "АТК врага растёт на +8% каждый ход." },
    { id: "iron_curtain", ico: "🛡", name: "Железный Занавес",   desc: "Броня врага ×1.75 (нужен пробив или Масло)." },
    { id: "mana_burn",    ico: "🔥", name: "Выгорание Маны",     desc: "Враг сжигает 10% MP в ход, но Крит.урон героя +35%." }
  ];

  SL.data.pantheonDuos130 = [
    { id: "duo_flame_plague", a: "mon_baran",    b: "mon_queresha", name: "Баран + Кереша",    sub: "Белое Пламя и Скверна",     ess: 450,  gold: 25000,  won: 3000000 },
    { id: "duo_ice_fang",     a: "mon_sillad",   b: "mon_rakan",    name: "Силлад + Ракан",    sub: "Мороз и Жажда Крови",       ess: 680,  gold: 40000,  won: 5000000 },
    { id: "duo_titan_giant",  a: "mon_tarnak",   b: "mon_legia",    name: "Тарнак + Легия",    sub: "Панцирь и Гравитация",      ess: 950,  gold: 60000,  won: 8000000 },
    { id: "duo_void_dragon",  a: "mon_yogumunt", b: "mon_antares",  name: "Йогмунт + Антарес", sub: "Коллапс Врат и Разрушение", ess: 1600, gold: 110000, won: 18000000 }
  ];

  SL.core.endgame130 = {
    ensureFields: function(s) {
      if (!s) return;
      if (!s.endgame130 || typeof s.endgame130 !== "object") {
        s.endgame130 = {
          riftMaxFloor: 0,
          pantheonCleared: [],
          outerRiftsCleared: 0,
          ngPlusLevel: 0,
          mythicsCrafted: [],
          awakenedSkills: []
        };
      }
      if (!Array.isArray(s.endgame130.pantheonCleared)) s.endgame130.pantheonCleared = [];
      if (!Array.isArray(s.endgame130.mythicsCrafted)) s.endgame130.mythicsCrafted = [];
      if (!Array.isArray(s.endgame130.awakenedSkills)) s.endgame130.awakenedSkills = [];
    },

    getMythicWeapons: function(s) {
      if (!s || !s.endgame130 || !s.endgame130.mythicsCrafted) return [];
      return s.endgame130.mythicsCrafted.filter(function(x) { return x.kind === "weapon"; });
    },

    getMythicArmors: function(s) {
      if (!s || !s.endgame130 || !s.endgame130.mythicsCrafted) return [];
      return s.endgame130.mythicsCrafted.filter(function(x) { return x.kind === "armor"; });
    },

    startRiftFloor: function(floor) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Разлом Бездны")) return;
      this.ensureFields(s);
      if (s.currentGate) { SL.ui.toast("Заверши текущие Врата!", "danger"); return; }
      var unlocked = (s.defeatedMonarchs && s.defeatedMonarchs.indexOf("mon_yogumunt") !== -1) || s.level >= 34;
      if (!unlocked) { SL.ui.toast("Разлом Бездны открывается после Йогмунта или на Ур.34+!", "danger"); return; }

      var fl = Math.max(1, floor || (s.endgame130.riftMaxFloor + 1));
      var ng = s.endgame130.ngPlusLevel || 0;
      var mutCnt = fl >= 35 ? 3 : (fl >= 12 ? 2 : 1);
      var muts = SL.data.riftMutators130.slice().sort(function() { return Math.random() - 0.5; }).slice(0, mutCnt);
      var isEcho = (fl % 10 === 0);
      var scale = 1 + fl * 0.11 + ng * 0.55;

      var eName, eHp, eAtk, eDef, ePoise;
      if (isEcho && SL.data.canonicalMonarchs) {
        var bm = SL.data.canonicalMonarchs[(Math.floor(fl / 10) - 1) % SL.data.canonicalMonarchs.length];
        eName = "🌀 Эхо-Монарх [Эт." + fl + "]: " + bm.name;
        eHp = Math.round(bm.hp * (0.75 + fl * 0.025) * (1 + ng * 0.5));
        eAtk = Math.round(bm.atk * (0.85 + fl * 0.02) * (1 + ng * 0.4));
        eDef = Math.round(bm.def * (0.9 + fl * 0.02));
        ePoise = Math.round((bm.poise || 500) * 1.15);
      } else {
        eName = "🌌 Страж Бездны [Этаж " + fl + "]";
        eHp = Math.round(95000 * scale);
        eAtk = Math.round(850 * scale);
        eDef = Math.round(420 * scale);
        ePoise = Math.round(420 + fl * 12);
      }
      if (muts.some(function(m) { return m.id === "iron_curtain"; })) eDef = Math.round(eDef * 1.75);

      s.currentGate = { id: "rift_" + fl, isCrisis: true, rank: "SS", district: "🌌 БЕЗДНА • ЭТАЖ " + fl, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: [], lootGold: 0, lootStones: 0 };
      SL.core.state.recalcDerived(false);
      s.combat = {
        mode: "gate", isBoss: true, isRift130: true, riftFloor: fl, riftMutators: muts,
        drainResist130: muts.some(function(m) { return m.id === "blood_moon"; }) ? 1.0 : 0.55,
        enemy: {
          id: "rift_" + fl, name: eName, baseName: eName, rank: "SS",
          hp: eHp, maxHp: eHp, atk: eAtk, baseAtk: eAtk, def: eDef, crit: 26,
          gold: Math.round(3500 + fl * 420), won: Math.round(280000 + fl * 45000), exp: Math.round(4500 + fl * 450), stones: 15 + fl,
          isHorde: false, count: 1, maxCount: 1, poise: ePoise, maxPoise: ePoise, brokenTurns: 0,
          telegraph: "Разлом Бездны сгущает пустотную волну!", specialMult: 2.1,
          charging: false, stunned: false, bleedTurns: 0
        },
        turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
        momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
        markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "🌌 ЭТАЖ " + fl + " БЕЗДНЫ! Мутаторы: " + muts.map(function(m) { return m.ico + " " + m.name; }).join(", ") }]
      };
      if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
    },

    startPantheonDuo: function(duoId) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Пантеон")) return;
      this.ensureFields(s);
      if (s.currentGate) { SL.ui.toast("Заверши текущие Врата!", "danger"); return; }
      var duo = SL.data.pantheonDuos130.find(function(x) { return x.id === duoId; });
      if (!duo || !SL.core.monarchs) return;
      var mA = SL.core.monarchs.getMonarchById(duo.a);
      var mB = SL.core.monarchs.getMonarchById(duo.b);
      if (!mA || !mB) return;

      var ng = s.endgame130.ngPlusLevel || 0;
      var mult = 0.85 * (1 + ng * 0.50);
      var eHp = Math.round(mA.hp * mult);

      s.currentGate = { id: "pantheon_" + duo.id, isCrisis: true, rank: "SS", district: "🏛 ПАНТЕОН: " + duo.name, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: [], lootGold: 0, lootStones: 0 };
      SL.core.state.recalcDerived(false);
      s.combat = {
        mode: "gate", isBoss: true, isPantheon130: true, pantheonDuoId: duo.id, pantheonSecondMonarchId: mB.id, pantheonPhase2Done: false,
        drainResist130: 0.68,
        enemy: {
          id: mA.id, name: "🏛 [ПАНТЕОН 1/2] " + mA.ico + " " + mA.name, baseName: mA.name, rank: "SS",
          hp: eHp, maxHp: eHp, atk: Math.round(mA.atk * mult), baseAtk: Math.round(mA.atk * mult),
          def: Math.round(mA.def * mult), crit: 32, gold: duo.gold, won: duo.won, exp: 18000, stones: 60,
          isHorde: false, count: 1, maxCount: 1, poise: mA.poise, maxPoise: mA.poise, brokenTurns: 0,
          telegraph: mA.telegraph, specialMult: 2.25, charging: false, stunned: false, bleedTurns: 0
        },
        turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
        momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
        markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "🏛 ПАНТЕОН ДВОЙНЫХ МОНАРХОВ: " + duo.name + "! После первого сразу выйдет второй!" }]
      };
      if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
    },

    startOuterRift: function() {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Внешний Разлом")) return;
      this.ensureFields(s);
      if (s.currentGate) { SL.ui.toast("Заверши текущие Врата!", "danger"); return; }
      if (!s.defeatedMonarchs || s.defeatedMonarchs.indexOf("mon_antares") === -1) {
        SL.ui.toast("Внешние Разломы Итарима открываются после победы над Антаресом!", "danger");
        return;
      }
      var wave = (s.endgame130.outerRiftsCleared || 0) + 1;
      var ng = s.endgame130.ngPlusLevel || 0;
      var scale = 1 + wave * 0.28 + ng * 0.55;
      var eHp = Math.round(1250000 * scale);
      s.currentGate = { id: "outer_" + wave, isCrisis: true, rank: "SS", district: "🌠 ВНЕШНИЙ РАЗЛОМ #" + wave, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: [], lootGold: 0, lootStones: 0 };
      SL.core.state.recalcDerived(false);
      s.combat = {
        mode: "gate", isBoss: true, isOuterRift130: true, outerWave: wave,
        drainResist130: 0.80,
        riftMutators: [SL.data.riftMutators130[2]],
        enemy: {
          id: "itarim_" + wave, name: "🌠 Апостол Внешних Богов (Итарим #" + wave + ")", baseName: "Апостол Итарима", rank: "SS",
          hp: eHp, maxHp: eHp, atk: Math.round(3500 * scale), baseAtk: Math.round(3500 * scale),
          def: Math.round(1550 * scale), crit: 40, gold: 120000 * wave, won: 18000000 * wave, exp: 35000, stones: 150,
          isHorde: false, count: 1, maxCount: 1, poise: 1450, maxPoise: 1450, brokenTurns: 0,
          telegraph: "Апостол Итарима обрушивает Коллапс Внешних Звёзд!", specialMult: 2.4,
          charging: false, stunned: false, bleedTurns: 0
        },
        turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
        momentum: 0, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
        markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
        log: [{ type: "sys", text: "🌠 ВТОРЖЕНИЕ ВНЕШНИХ БОГОВ: Апостол Итарима (Волна #" + wave + ")!" }]
      };
      if (SL.core.combatSquadBoss) SL.core.combatSquadBoss.ensureCombatMeta(s, s.combat);
      SL.ui.closeModal(); SL.core.state.screen = "combat"; SL.core.state.saveRun(); SL.ui.render();
    },

    craftMythicItem: function(kind) {
      var s = SL.core.state.run; if (!s) return;
      this.ensureFields(s); SL.core.balance130.ensureFields(s);
      var tier = s.endgame130.mythicsCrafted.length + 1;
      var costEss = 400 + (tier - 1) * 200;
      var costGold = 18000 + (tier - 1) * 10000;
      var costWon = 4500000 + (tier - 1) * 2500000;
      if (s.bal130.riftEssence < costEss || s.gold < costGold || s.won < costWon) {
        SL.ui.toast("Нужно: " + costEss + " ✦, " + costGold.toLocaleString("ru-RU") + " 🪙 и ₩" + costWon.toLocaleString("ru-RU"), "danger");
        return;
      }
      s.bal130.riftEssence -= costEss; s.gold -= costGold; s.won -= costWon;
      var item;
      if (kind === "weapon") {
        item = {
          id: "myth_w_" + tier, rank: "SS", kind: "weapon",
          name: "🌌 Мифический Клинок Бездны +" + tier,
          atk: 1650 + tier * 380, crit: 42 + tier * 2,
          bonusStr: 24 + tier * 6, bonusAgi: 24 + tier * 6, bonusInt: 24 + tier * 6, bonusPer: 24 + tier * 6,
          lifesteal: 0.14, price: 0,
          desc: "Синтезированный Мифик Бездны уровня " + tier + " (переносится в NG+!)."
        };
        s.endgame130.mythicsCrafted.push(item); s.weaponId = item.id;
      } else {
        item = {
          id: "myth_a_" + tier, rank: "SS", kind: "armor",
          name: "🌌 Мифический Доспех Владыки +" + tier,
          def: 760 + tier * 180, hp: 5200 + tier * 1400, mp: 320 + tier * 80, dodge: 14 + tier,
          price: 0,
          desc: "Синтезированная Мифическая броня уровня " + tier + " (переносится в NG+!)."
        };
        s.endgame130.mythicsCrafted.push(item); s.armorId = item.id;
      }
      SL.core.state.recalcDerived(false); SL.core.state.saveRun();
      SL.ui.toast("🌌 СИНТЕЗИРОВАН И НАДЕТ: " + item.name + "!", "gold");
      this.openEndgameHubModal();
    },

    awakenSkill: function(skillId) {
      var s = SL.core.state.run; if (!s) return;
      this.ensureFields(s); SL.core.balance130.ensureFields(s);
      if (s.endgame130.awakenedSkills.indexOf(skillId) !== -1) return;
      if (s.bal130.riftEssence < 250) { SL.ui.toast("Нужно 250 ✦ Эссенции Разлома!", "danger"); return; }
      s.bal130.riftEssence -= 250;
      s.endgame130.awakenedSkills.push(skillId);
      SL.core.state.saveRun();
      SL.ui.toast("⚡ Навык ПРОБУЖДЁН (+28% урона)!", "gold");
      this.openEndgameHubModal();
    },

    activateCupOfReincarnation: function() {
      var s = SL.core.state.run; if (!s) return;
      this.ensureFields(s);
      if (!s.defeatedMonarchs || s.defeatedMonarchs.indexOf("mon_antares") === -1) {
        SL.ui.toast("Кубок Возрождения доступен после победы над Антаресом!", "danger");
        return;
      }
      var nextNg = (s.endgame130.ngPlusLevel || 0) + 1;
      s.endgame130.ngPlusLevel = nextNg;
      s.level = 1; s.exp = 0; s.expNext = SL.core.state.getExpForLevel(1);
      s.rank = "E"; s.day = 1; s.won = 500000 * nextNg;
      s.defeatedMonarchs = [];
      s.statPoints = (s.statPoints || 0) + 10;
      if (SL.core.endgame) SL.core.endgame.awardTitle("t_system_lord");
      SL.core.state.recalcDerived(true);
      SL.core.state.addLog("sys", "⏳ КУБОК ВОЗРОЖДЕНИЯ! Мир перешёл на NG+" + nextNg + " (+14% всех статов/уровень NG+)!");
      SL.core.state.saveRun(); SL.ui.closeModal();
      SL.ui.toast("⏳ ДОБРО ПОЖАЛОВАТЬ В NG+" + nextNg + "!", "gold");
      SL.ui.render();
    },

    openEndgameHubModal: function() {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Лейт-Гейм")) return;
      this.ensureFields(s); SL.core.balance130.ensureFields(s);
      var eg = s.endgame130;
      var nextFl = eg.riftMaxFloor + 1;
      var eqSkills = (s.equippedSkills || []).map(function(id) {
        var sk = SL.core.state.findSkill(id);
        var done = eg.awakenedSkills.indexOf(id) !== -1;
        return sk ? '<div class="row-between" style="font-size:12px;margin-top:4px;"><span>' + sk.name + (done ? ' <span class="pill pill-gold">⚡ ПРОБУЖДЁН</span>' : '') + '</span>' +
          (!done ? '<button class="btn btn-violet" style="width:auto;padding:4px 9px;font-size:11px;" onclick="SL.core.endgame130.awakenSkill(\'' + id + '\')">250 ✦</button>' : '') + '</div>' : '';
      }).join("");

      var duosHtml = SL.data.pantheonDuos130.map(function(d) {
        var done = eg.pantheonCleared.indexOf(d.id) !== -1;
        return '<div class="card row-between" style="font-size:12px;gap:8px;">' +
          '<div><b>🏛 ' + d.name + '</b> ' + (done ? '<span class="pill pill-gold">✔</span>' : '') +
          '<div class="txt-dim">' + d.sub + ' • +' + d.ess + ' ✦</div></div>' +
          '<button class="btn btn-danger" style="width:auto;padding:6px 10px;font-size:11.5px;" onclick="SL.core.endgame130.startPantheonDuo(\'' + d.id + '\')">Штурм</button>' +
        '</div>';
      }).join("");

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🌌 ЛЕЙТ-ГЕЙМ: БЕЗДНА, ПАНТЕОН И КУБОК ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          '<div class="card row-between" style="font-size:12px;"><span>✦ Эссенция: <b class="txt-gold">' + s.bal130.riftEssence + '</b></span><span>⏳ Мир: <b class="txt-accent">NG+' + eg.ngPlusLevel + '</b></span></div>' +
          '<div class="card card-violet stack" style="gap:6px;">' +
            '<b>🌀 1. Бесконечный Разлом Бездны (Макс. этаж: ' + eg.riftMaxFloor + ')</b>' +
            '<div class="txt-dim" style="font-size:11.5px;">Мутаторы этажа + Эхо-Монархи каждые 10 этажей (после Йогмунта или Ур.34+).</div>' +
            '<div class="grid-2">' +
              '<button class="btn btn-violet" onclick="SL.core.endgame130.startRiftFloor(' + nextFl + ')">▶ Этаж ' + nextFl + '</button>' +
              '<button class="btn btn-ghost" ' + (eg.riftMaxFloor < 1 ? 'disabled' : '') + ' onclick="SL.core.endgame130.startRiftFloor(' + Math.max(1, eg.riftMaxFloor) + ')">🔁 Фарм Эт.' + Math.max(1, eg.riftMaxFloor) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="stack" style="gap:6px;"><b style="font-size:13px;color:#fda4af;">🏛 2. Пантеон Разрушения (Двойные Монархи)</b>' + duosHtml + '</div>' +
          '<div class="card stack" style="gap:6px;border-color:rgba(251,191,36,0.5);">' +
            '<b>🌠 3. Внешние Разломы: Апостолы Итарима (Пройдено: ' + eg.outerRiftsCleared + ')</b>' +
            '<button class="btn btn-gold" onclick="SL.core.endgame130.startOuterRift()">🌠 Вызов Апостолу #' + (eg.outerRiftsCleared + 1) + '</button>' +
          '</div>' +
          '<div class="card stack" style="gap:6px;">' +
            '<b>⚒ 4. Кузница Мификов (' + eg.mythicsCrafted.length + ') & Пробуждение Навыков</b>' +
            '<div class="grid-2">' +
              '<button class="btn btn-violet" style="font-size:11.5px;" onclick="SL.core.endgame130.craftMythicItem(\'weapon\')">⚔️ Синтез Клинка</button>' +
              '<button class="btn btn-violet" style="font-size:11.5px;" onclick="SL.core.endgame130.craftMythicItem(\'armor\')">🛡 Синтез Брони</button>' +
            '</div>' +
            (eqSkills || '<div class="txt-dim" style="font-size:11.5px;">Экипируйте навыки в Профиле, чтобы пробудить их.</div>') +
          '</div>' +
          '<div class="card stack" style="gap:6px;border-color:rgba(168,85,247,0.6);">' +
            '<b>⏳ 5. Кубок Возрождения (NG+' + (eg.ngPlusLevel + 1) + ')</b>' +
            '<div class="txt-dim" style="font-size:11.5px;">Сохраняет Мифики, Титулы, Эссенцию и даёт +14% ко всем статам за уровень NG+!</div>' +
            '<button class="btn btn-danger" onclick="SL.core.endgame130.activateCupOfReincarnation()">⏳ Активировать Кубок Возрождения</button>' +
          '</div>' +
        '</div>'
      );
    }
  };

  var origAllW130 = SL.core.state.getAllWeapons;
  SL.core.state.getAllWeapons = function() {
    var base = origAllW130.call(this) || [];
    var extra = SL.core.endgame130.getMythicWeapons(this.run);
    return extra.length ? base.concat(extra) : base;
  };
  var origAllA130 = SL.core.state.getAllArmors;
  SL.core.state.getAllArmors = function() {
    var base = origAllA130.call(this) || [];
    var extra = SL.core.endgame130.getMythicArmors(this.run);
    return extra.length ? base.concat(extra) : base;
  };

  // ИСПРАВЛЕНО (БАГ 2): Пробуждение Навыков проверяет c._activeSkillId130 + Зеркало Магии
  var origCalcEg130 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalcEg130.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !out || out.dmg <= 0) return out;
    var muts = c.riftMutators || [];
    if (muts.some(function(m) { return m.id === "blood_moon"; })) out.dmg = Math.round(out.dmg * 1.45);
    if (muts.some(function(m) { return m.id === "mana_burn"; }) && out.isCrit) out.dmg = Math.round(out.dmg * 1.35);
    if (s.endgame130 && c._activeSkillId130 && s.endgame130.awakenedSkills.indexOf(c._activeSkillId130) !== -1) {
      out.dmg = Math.round(out.dmg * 1.28);
    }
    if (muts.some(function(m) { return m.id === "magic_mirror"; }) && c._activeSkillId130 && !(c.acidOilTurns130 > 0)) {
      var ref = Math.min(Math.floor(s.maxHp * 0.20), Math.round(out.dmg * 0.22));
      if (ref > 0 && s.hp > 1) {
        s.hp = Math.max(1, s.hp - ref);
        SL.core.combat.addCLog("bad", "🪞 [Зеркало Магии] Отражено -" + ref + " HP!");
      }
    }
    return out;
  };

  var origEnTurnEg130 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && c.enemy && c.enemy.hp > 0 && c.riftMutators) {
      if (c.riftMutators.some(function(m) { return m.id === "haste_enrage"; })) {
        c.enemy.atk = Math.round(c.enemy.atk * 1.08);
      }
      if (c.riftMutators.some(function(m) { return m.id === "mana_burn"; })) {
        s.mp = Math.max(0, s.mp - Math.max(8, Math.floor(s.maxMp * 0.10)));
      }
    }
    return origEnTurnEg130.call(this, extraCounter);
  };

  // ИСПРАВЛЕНО (БАГ 4): Пантеон (волна 2/2) корректно откладывается в _pendingVictory при combat3._capturing!
  var origVicEg130 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && c.isPantheon130 && !c.pantheonPhase2Done) {
      var spawnWave2 = function() {
        c.pantheonPhase2Done = true;
        var mB = SL.core.monarchs.getMonarchById(c.pantheonSecondMonarchId);
        var ng = (s.endgame130 && s.endgame130.ngPlusLevel) ? s.endgame130.ngPlusLevel : 0;
        var mult = 0.85 * (1 + ng * 0.50);
        var hp2 = Math.round(mB.hp * mult);
        c.enemy.id = mB.id;
        c.enemy.name = "🏛 [ПАНТЕОН 2/2] " + mB.ico + " " + mB.name;
        c.enemy.hp = hp2; c.enemy.maxHp = hp2;
        c.enemy.atk = Math.round(mB.atk * mult); c.enemy.def = Math.round(mB.def * mult);
        c.enemy.poise = mB.poise; c.enemy.maxPoise = mB.poise;
        c.enemy.charging = true;
        c._crysAwarded130 = false;
        SL.core.combat.addCLog("bad", "🏛 ВТОРОЙ МОНАРХ ВСТУПИЛ В БОЙ: " + mB.ico + " " + mB.name + "!");
        SL.ui.toast("🏛 ВТОРАЯ ВОЛНА ПАНТЕОНА: " + mB.name + "!", "danger");
        SL.core.state.saveRun();
        SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVicEg130.call(this);
        SL.core.combat3._pendingVictory = spawnWave2;
        return;
      }
      spawnWave2();
      return;
    }

    if (s && c && (c.isRift130 || c.isPantheon130 || c.isOuterRift130)) {
      SL.core.endgame130.ensureFields(s);
      SL.core.balance130.ensureFields(s);
      var finishEg = function() {
        var essGain = 0, crysGain = 20, msg = "";
        if (c.isRift130) {
          var fl = c.riftFloor || 1;
          s.endgame130.riftMaxFloor = Math.max(s.endgame130.riftMaxFloor, fl);
          essGain = 35 + fl * 9; crysGain = 10 + Math.floor(fl * 1.5);
          s.gold += c.enemy.gold; s.won += c.enemy.won;
          msg = "🌌 Этаж " + fl + " Бездны зачищен! +" + essGain + " ✦, +" + crysGain + " 💎!";
        } else if (c.isPantheon130) {
          var duo = SL.data.pantheonDuos130.find(function(x) { return x.id === c.pantheonDuoId; });
          if (s.endgame130.pantheonCleared.indexOf(c.pantheonDuoId) === -1) s.endgame130.pantheonCleared.push(c.pantheonDuoId);
          essGain = duo ? duo.ess : 500; crysGain = 55;
          s.gold += (duo ? duo.gold : 30000); s.won += (duo ? duo.won : 4000000);
          msg = "🏛 ПАНТЕОН ПРОЙДЕН (" + (duo ? duo.name : "") + ")! +" + essGain + " ✦!";
        } else if (c.isOuterRift130) {
          s.endgame130.outerRiftsCleared += 1;
          essGain = 1000 * (c.outerWave || 1); crysGain = 90;
          s.gold += c.enemy.gold; s.won += c.enemy.won;
          msg = "🌠 АПОСТОЛ ИТАРИМА ПОВЕРЖЕН! +" + essGain + " ✦, +" + crysGain + " 💎!";
        }
        s.bal130.riftEssence += essGain; s.bal130.reforgeCrystals += crysGain;
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.core.state.addLog("sys", msg); SL.ui.toast(msg, "gold");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVicEg130.call(this);
        SL.core.combat3._pendingVictory = finishEg;
        return;
      }
      finishEg();
      return;
    }
    return origVicEg130.call(this);
  };

  var origDefEg130 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (s && c && (c.isRift130 || c.isPantheon130 || c.isOuterRift130)) {
      var retreat = function() {
        s.hp = Math.max(20, Math.floor(s.maxHp * 0.35));
        s.combat = null; s.currentGate = null; SL.core.state.screen = "main";
        SL.ui.toast("Отступление из Разлома Бездны в Сеул (без потери сейва).", "danger");
        SL.core.state.saveRun(); SL.ui.render();
      };
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDefEg130.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = retreat;
        return;
      }
      retreat();
      return;
    }
    return origDefEg130.call(this, cause, repPenalty);
  };

  var origMigEg130 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMigEg130.call(this, raw);
    SL.core.endgame130.ensureFields(s);
    return s;
  };

  var origTabWorldEg = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorldEg.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.uiHubs && !SL.core.uiHubs.worldView) {
      SL.core.endgame130.ensureFields(s); SL.core.balance130.ensureFields(s);
      var egRow = SL.core.uiHubs.renderHubRow({
        ico: "🌌", title: "Лейт-Гейм: Бездна, Пантеон и Кубок NG+",
        sub: "Этаж Бездны: " + s.endgame130.riftMaxFloor + " • Мифики • Итаримы • NG+" + s.endgame130.ngPlusLevel,
        badge: s.bal130.riftEssence + " ✦", badgeCls: "pill-gold", cls: "hub-violet",
        onclick: "SL.core.endgame130.openEndgameHubModal()"
      });
      var forgeRow = SL.core.uiHubs.renderHubRow({
        ico: "⚒", title: "Кузница Перековки и Алхимия Боссов",
        sub: "Перековка экипировки до +15 и эликсиры против Монархов",
        badge: s.bal130.reforgeCrystals + " 💎", badgeCls: "pill-violet", cls: "",
        onclick: "SL.core.balance130.openForgeAlchemyModal()"
      });
      var anchor = "SL.core.monarchs.openHallModal()";
      var idx = html.indexOf(anchor);
      if (idx !== -1) {
        var btnEnd = html.indexOf("</button>", idx);
        if (btnEnd !== -1) html = html.slice(0, btnEnd + 9) + egRow + forgeRow + html.slice(btnEnd + 9);
      } else {
        html = egRow + forgeRow + html;
      }
    }
    return html;
  };
})();
