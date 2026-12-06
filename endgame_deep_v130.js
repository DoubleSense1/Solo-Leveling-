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

    getMythicArtifacts: function(s) {
      if (!s || !s.endgame130 || !s.endgame130.mythicsCrafted) return [];
      return s.endgame130.mythicsCrafted.filter(function(x) { return x.kind === "artifact"; });
    },

    getMythicCraftCost: function(s, kind) {
      this.ensureFields(s);
      var cnt = (s.endgame130.mythicsCrafted || []).filter(function(x) {
        if (kind === "weapon" || kind === "armor") return x.kind === kind;
        return x.kind === "artifact" && x.slot === kind;
      }).length;
      var tier = cnt + 1;
      var isArt = (kind === "ring" || kind === "amulet" || kind === "rune");
      return {
        tier: tier,
        ess: (isArt ? 320 : 400) + (tier - 1) * 180,
        gold: (isArt ? 14000 : 18000) + (tier - 1) * 9000,
        won: (isArt ? 3500000 : 4500000) + (tier - 1) * 2200000
      };
    },

    startRiftFloor: function(floor) {
      var s = SL.core.state.run; if (!s) return;
      if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Разлом Бездны")) return;
      this.ensureFields(s);
      if (s.currentGate) { SL.ui.toast("Заверши текущие Врата!", "danger"); return; }
      var unlocked = (s.defeatedMonarchs && s.defeatedMonarchs.indexOf("mon_yogumunt") !== -1) || SL.core.state.getPowerRating() >= 3200;
      if (!unlocked) { SL.ui.toast("Разлом Бездны открывается после Йогмунта или при Мощи ≥ 3 200!", "danger"); return; }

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
        eHp = Math.round(195000 * scale);
        eAtk = Math.round(1650 * scale);
        eDef = Math.round(780 * scale);
        ePoise = Math.round(560 + fl * 16);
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
      var eHp = Math.round(2650000 * scale);
      s.currentGate = { id: "outer_" + wave, isCrisis: true, rank: "SS", district: "🌠 ВНЕШНИЙ РАЗЛОМ #" + wave, room: 1, roomsTotal: 1, minibossRooms: [], isRed: true, raidSquad: [], lootGold: 0, lootStones: 0 };
      SL.core.state.recalcDerived(false);
      s.combat = {
        mode: "gate", isBoss: true, isOuterRift130: true, outerWave: wave,
        drainResist130: 0.80,
        riftMutators: [SL.data.riftMutators130[2]],
        enemy: {
          id: "itarim_" + wave, name: "🌠 Апостол Внешних Богов (Итарим #" + wave + ")", baseName: "Апостол Итарима", rank: "SS",
          hp: eHp, maxHp: eHp, atk: Math.round(7200 * scale), baseAtk: Math.round(7200 * scale),
          def: Math.round(3100 * scale), crit: 42, gold: 150000 * wave, won: 25000000 * wave, exp: 45000, stones: 250,
          isHorde: false, count: 1, maxCount: 1, poise: 1750, maxPoise: 1750, brokenTurns: 0,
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
      var cost = this.getMythicCraftCost(s, kind);
      var tier = cost.tier;
      if (s.bal130.riftEssence < cost.ess || s.gold < cost.gold || s.won < cost.won) {
        SL.ui.toast("Нужно: " + cost.ess + " ✦, " + cost.gold.toLocaleString("ru-RU") + " 🪙 и ₩" + cost.won.toLocaleString("ru-RU"), "danger");
        return;
      }
      s.bal130.riftEssence -= cost.ess; s.gold -= cost.gold; s.won -= cost.won;
      var uidSuffix = tier + "_" + (Date.now() % 10000);
      var item;
      if (kind === "weapon") {
        item = {
          id: "myth_w_" + uidSuffix, rank: "SS", kind: "weapon", isMythicCraft: true,
          name: "🌌 Мифический Клинок Бездны T" + tier,
          atk: 1750 + tier * 420, crit: Math.min(52, 42 + tier * 2),
          bonusStr: 24 + tier * 7, bonusAgi: 24 + tier * 7, bonusInt: 24 + tier * 7, bonusPer: 24 + tier * 7,
          lifesteal: 0.15, price: 0,
          desc: "Синтезированный Мифик Бездны (Тир " + tier + "). Хранится в «Моих вещах» и переносится в NG+!"
        };
        s.endgame130.mythicsCrafted.push(item); s.weaponId = item.id;
      } else if (kind === "armor") {
        item = {
          id: "myth_a_" + uidSuffix, rank: "SS", kind: "armor", isMythicCraft: true,
          name: "🌌 Мифический Доспех Владыки T" + tier,
          def: 780 + tier * 200, hp: 5400 + tier * 1500, mp: 340 + tier * 90, dodge: Math.min(26, 14 + tier),
          price: 0,
          desc: "Синтезированная Мифическая броня (Тир " + tier + "). Хранится в «Моих вещах» и переносится в NG+!"
        };
        s.endgame130.mythicsCrafted.push(item); s.armorId = item.id;
      } else if (kind === "ring") {
        item = {
          id: "myth_ring_" + uidSuffix, rank: "SS", kind: "artifact", slot: "ring", isMythicCraft: true,
          name: "💍 Мифическое Кольцо Бездны T" + tier,
          mods: { atkPct: 26 + tier * 5, crit: Math.min(32, 14 + tier * 2), per: 16 + tier * 4, str: 14 + tier * 4, goldPct: 22 + tier * 4, lifesteal: Math.min(0.14, 0.06 + tier * 0.01) },
          price: 0,
          desc: "Мифическое кольцо Разлома (Тир " + tier + "). Хранится в «Моих вещах» и переносится в NG+!"
        };
        s.endgame130.mythicsCrafted.push(item); s.ringId = item.id;
      } else if (kind === "amulet") {
        item = {
          id: "myth_amulet_" + uidSuffix, rank: "SS", kind: "artifact", slot: "amulet", isMythicCraft: true,
          name: "📿 Мифический Амулет Бездны T" + tier,
          mods: { hpPct: 28 + tier * 6, def: 130 + tier * 45, dodge: Math.min(22, 9 + tier * 2), vit: 18 + tier * 4, injRes: Math.min(55, 22 + tier * 5) },
          price: 0,
          desc: "Мифический амулет Разлома (Тир " + tier + "). Хранится в «Моих вещах» и переносится в NG+!"
        };
        s.endgame130.mythicsCrafted.push(item); s.amuletId = item.id;
      } else if (kind === "rune") {
        item = {
          id: "myth_rune_" + uidSuffix, rank: "SS", kind: "artifact", slot: "rune", isMythicCraft: true,
          name: "🔮 Мифическая Руна Бездны T" + tier,
          mods: { magicPct: 30 + tier * 6, mpPct: 30 + tier * 6, int: 20 + tier * 5, crit: Math.min(28, 12 + tier * 2), atkPct: 18 + tier * 4 },
          price: 0,
          desc: "Мифическая руна Ядра (Тир " + tier + "). Хранится в «Моих вещах» и переносится в NG+!"
        };
        s.endgame130.mythicsCrafted.push(item); s.runeId = item.id;
      } else {
        return;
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
          '<div class="card row-between" style="font-size:12px;"><span>✦ Эссенция: <b class="txt-gold">' + s.bal130.riftEssence + '</b> • NG+' + eg.ngPlusLevel + '</span><button class="btn btn-gold" style="width:auto;padding:4px 8px;font-size:11px;" onclick="SL.core.endgameV144.openLateGameHub(\'tower\')">🏰 Башня/Сеты ▸</button></div>' +
          '<div class="card card-violet stack" style="gap:6px;">' +
            '<b>🌀 1. Бесконечный Разлом Бездны (Макс. этаж: ' + eg.riftMaxFloor + ')</b>' +
            '<div class="txt-dim" style="font-size:11.5px;">Мутаторы этажа + Эхо-Монархи каждые 10 этажей (после Йогмунта или при Мощи ≥ 3 200).</div>' +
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
          (function() {
            var cW = SL.core.endgame130.getMythicCraftCost(s, "weapon");
            var cA = SL.core.endgame130.getMythicCraftCost(s, "armor");
            var cR = SL.core.endgame130.getMythicCraftCost(s, "ring");
            var cAm = SL.core.endgame130.getMythicCraftCost(s, "amulet");
            var cRu = SL.core.endgame130.getMythicCraftCost(s, "rune");
            return '<div class="card stack" style="gap:6px;">' +
              '<div class="row-between"><b>⚒ 4. Кузница Мификов (' + eg.mythicsCrafted.length + ')</b><button class="btn btn-ghost" style="width:auto;padding:4px 8px;font-size:11px;" onclick="SL.ui.closeModal();SL.core.goldShop.openGearManagerModal(\'ALL\')">🎒 Мои вещи</button></div>' +
              '<div class="txt-dim" style="font-size:11px;">Все созданные мифики навсегда сохраняются в «Моих вещах» и переносятся в NG+!</div>' +
              '<div class="grid-2">' +
                '<button class="btn btn-violet" style="font-size:11px;padding:7px;" onclick="SL.core.endgame130.craftMythicItem(\'weapon\')">⚔️ Клинок T' + cW.tier + '<br><span style="font-size:10px;opacity:0.85;">' + cW.ess + '✦ • ' + (cW.gold/1000).toFixed(0) + 'к🪙 • ' + (cW.won/1000000).toFixed(1) + 'М₩</span></button>' +
                '<button class="btn btn-violet" style="font-size:11px;padding:7px;" onclick="SL.core.endgame130.craftMythicItem(\'armor\')">🛡 Броня T' + cA.tier + '<br><span style="font-size:10px;opacity:0.85;">' + cA.ess + '✦ • ' + (cA.gold/1000).toFixed(0) + 'к🪙 • ' + (cA.won/1000000).toFixed(1) + 'М₩</span></button>' +
              '</div>' +
              '<div class="grid-3">' +
                '<button class="btn btn-primary" style="font-size:10.5px;padding:6px;" onclick="SL.core.endgame130.craftMythicItem(\'ring\')">💍 Кольцо T' + cR.tier + '<br><span style="font-size:9.5px;opacity:0.85;">' + cR.ess + '✦ • ' + (cR.gold/1000).toFixed(0) + 'к🪙</span></button>' +
                '<button class="btn btn-primary" style="font-size:10.5px;padding:6px;" onclick="SL.core.endgame130.craftMythicItem(\'amulet\')">📿 Амулет T' + cAm.tier + '<br><span style="font-size:9.5px;opacity:0.85;">' + cAm.ess + '✦ • ' + (cAm.gold/1000).toFixed(0) + 'к🪙</span></button>' +
                '<button class="btn btn-primary" style="font-size:10.5px;padding:6px;" onclick="SL.core.endgame130.craftMythicItem(\'rune\')">🔮 Руна T' + cRu.tier + '<br><span style="font-size:9.5px;opacity:0.85;">' + cRu.ess + '✦ • ' + (cRu.gold/1000).toFixed(0) + 'к🪙</span></button>' +
              '</div>' +
              '<div style="font-size:12px;font-weight:800;color:#fcd34d;margin-top:4px;">⚡ Пробуждение Навыков (+28% урона)</div>' +
              (eqSkills || '<div class="txt-dim" style="font-size:11.5px;">Экипируйте навыки в Профиле, чтобы пробудить их.</div>') +
            '</div>';
          })() +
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
  SL.core.state.getAllWeapons = function(runArg) {
    var base = origAllW130.call(this, runArg) || [];
    var extra = SL.core.endgame130.getMythicWeapons(runArg || this.run);
    return extra.length ? base.concat(extra) : base;
  };
  var origAllA130 = SL.core.state.getAllArmors;
  SL.core.state.getAllArmors = function(runArg) {
    var base = origAllA130.call(this, runArg) || [];
    var extra = SL.core.endgame130.getMythicArmors(runArg || this.run);
    return extra.length ? base.concat(extra) : base;
  };
  var origAllArt130 = SL.core.state.getAllArtifacts;
  SL.core.state.getAllArtifacts = function(runArg) {
    var base = origAllArt130.call(this, runArg) || [];
    var extra = SL.core.endgame130.getMythicArtifacts(runArg || this.run);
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
        c.turn = 1;
        c._crysAwarded130 = false;
        c._v97VicLock = false;
        c._v97VicLockKey = null;
        c._v87VictoryQueued = false;
        c._v87VicLockKey = null;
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
