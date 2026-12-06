window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 4 (v1.5.3): БОЁВКА СО СВИТОЙ 2.0
// - Полноценный выбор любой цели (Босс / Свита) + переключение главной полоски HP и Стойки
// - ВСЕ навыки, мультихиты, станы, кровотоки и напарники бьют именно выбранную цель (+ AOE сплеш)
// - Новые роли Свиты: 🧙 Шаман-Баффер, ✚ Лекарь/Жрец, 🛡 Страж-Щитовик (Щит на Босса), 🏹 Стрелок/Налётчик
// - Логическая привязка свиты: только у боссов, у которых она уместна по лору (без зверей-одиночек!)
// ==========================================
SL.core.retinue153 = {
  ROLE_META: {
    buffer:  { ico: "🧙", label: "Шаман-Бафф", short: "+25% АТК Боссу / ослабление" },
    healer:  { ico: "✚",  label: "Лекарь",     short: "Лечит Босса/свиту и снимает кровоток" },
    tank:    { ico: "🛡", label: "Страж-Щит",  short: "Даёт Боссу Щит-барьер и -20% урона" },
    striker: { ico: "🏹", label: "Налётчик",   short: "Быстрые атаки и кровоток" }
  },

  makeMinion: function(id, ico, name, role, e, hpPct, atkPct, defPct) {
    var rm = this.ROLE_META[role] || this.ROLE_META.striker;
    var mHp = Math.max(45, Math.round((e.maxHp || 200) * (hpPct || 0.22)));
    var mPoise = Math.max(40, Math.round((e.maxPoise || 120) * (role === "tank" ? 0.55 : 0.35)));
    return {
      id: id,
      ico: ico || rm.ico,
      name: name,
      rank: e.rank || "C",
      role: role,
      roleLabel: rm.label,
      desc: rm.short,
      hp: mHp,
      maxHp: mHp,
      atk: Math.max(8, Math.round((e.atk || 25) * (atkPct || 0.42))),
      def: Math.max(2, Math.round((e.def || 10) * (defPct || (role === "tank" ? 0.80 : 0.48)))),
      poise: mPoise,
      maxPoise: mPoise,
      brokenTurns: 0,
      bleedTurns: 0,
      stunned: false,
      charging: false,
      isHorde: false,
      count: 1,
      maxCount: 1,
      alive: true
    };
  },

  ensureMinionFields: function(mn, boss) {
    if (!mn) return mn;
    var rm = this.ROLE_META[mn.role] || this.ROLE_META.striker;
    if (!mn.roleLabel) mn.roleLabel = rm.label;
    if (!mn.desc) mn.desc = rm.short;
    if (typeof mn.def !== "number") mn.def = Math.max(2, Math.round(((boss && boss.def) || 12) * (mn.role === "tank" ? 0.78 : 0.48)));
    if (typeof mn.maxPoise !== "number" || mn.maxPoise < 20) {
      mn.maxPoise = Math.max(40, Math.round(((boss && boss.maxPoise) || 120) * (mn.role === "tank" ? 0.55 : 0.35)));
    }
    if (typeof mn.poise !== "number") mn.poise = mn.maxPoise;
    if (typeof mn.brokenTurns !== "number") mn.brokenTurns = 0;
    if (typeof mn.bleedTurns !== "number") mn.bleedTurns = 0;
    if (typeof mn.stunned !== "boolean") mn.stunned = false;
    if (!mn.rank) mn.rank = (boss && boss.rank) || "C";
    mn.isHorde = false;
    mn.count = 1;
    mn.maxCount = 1;
    return mn;
  },

  // === ЛОГИЧЕСКИЙ ПОДБОР СВИТЫ (ТОЛЬКО ТЕМ БОССАМ, У КОГО ОНА ЛОГИЧНА!) ===
  buildMinionsForBoss: function(s, c, e) {
    if (!c || !e) return [];
    if (c.mode !== "gate") return [];
    if (e.isHorde || (!c.isBoss && !e.isMiniboss)) return [];
    if (c.isOuterRift130 || c.isTrial144 || c.isWorldBoss144 || c.isAuction130 || c.isBounty130) return [];
    if (c.isMonarch) return [];

    var rIdx = SL.core.state.getRankIndex(e.rank || "E");
    var nm = String(e.baseName || e.name || "").toLowerCase();
    var biomeId = (s && s.currentGate && s.currentGate.biomeId) ? s.currentGate.biomeId : "";

    // 1. Одиночные звери, големы, драконы и дуэльные боссы — без чужеродной свиты!
    var isCommander = /вожд|корол|императ|мать|матриарх|архилич|верховн|магистр|князь|лорд|владык|фараон|шаман|капитан|полковод|совет|баран|каргалган|арахна|метус|барука/.test(nm);
    var isSoloBeast = /касак|змей|цербер|гидр|василиск|левиафан|кракен|медвед|волк|ликан|йети|скорпион|анаконд|ягуар|голем|кристаллион|колосс|титан|сфинкс|камиш|антарес|кайсел|дракон|бегемот|энт|богомол|игрис|ракан|тарнак|вердана|тиранно/.test(nm);
    if (isSoloBeast && !isCommander) {
      return [];
    }
    if (/игрис|цербер|касак|кайсел|камиш|антарес|кристаллион|титан живого|обсидианов|колосс/.test(nm)) {
      return [];
    }

    var list = [];
    var isFullBoss = !!c.isBoss;

    // 2. Гоблины / Хобгоблины / Кобольды
    if (biomeId === "b_goblin_forest" || /гоблин|кобольд|грук|крагг|зарг/.test(nm)) {
      list.push(this.makeMinion("min_gob_sham", "🧙", "Гоблин-Шаман Тотема", "buffer", e, 0.20, 0.36));
      if (isFullBoss && rIdx >= 1) {
        list.push(this.makeMinion("min_gob_arch", "🏹", "Гоблин-Стрелок Засады", "striker", e, 0.18, 0.42));
      }
      return list;
    }

    // 3. Высшие Орки (Каргалган, Вожди Орков)
    if (biomeId === "b_high_orcs" || /орк|каргалган|громмаш|тарг/.test(nm)) {
      list.push(this.makeMinion("min_orc_sham", "🧙", "Орк-Шаман Пламени", "buffer", e, 0.22, 0.40));
      if (isFullBoss) {
        list.push(this.makeMinion("min_orc_guard", "🛡", "Орк-Щитоносец Авангарда", "tank", e, 0.28, 0.44));
        if (rIdx >= 3 || /каргалган|император|бог войны/.test(nm)) {
          list.push(this.makeMinion("min_orc_heal", "✚", "Жрец Крови Орков", "healer", e, 0.20, 0.34));
        }
      }
      return list;
    }

    // 4. Ледяные Эльфы / Белые Ходоки (Барука, Королева Зимы)
    if (biomeId === "b_ice_wastes" || /барук|эльф|зимы|буран|метел/.test(nm)) {
      list.push(this.makeMinion("min_ice_ward", "🛡", "Ледяной Маг-Барьерщик", "tank", e, 0.24, 0.38));
      if (isFullBoss && rIdx >= 2) {
        list.push(this.makeMinion("min_ice_sniper", "🏹", "Эльф-Снайпер Метели", "striker", e, 0.20, 0.46));
      }
      return list;
    }

    // 5. Паучий Кокон и Муравейник Чеджу (Арахна, Мать Коконов, Беру-Фантом, Императрица Улья)
    if (biomeId === "b_spider_cavern" || biomeId === "b_ant_nest" || /арахн|паук|кокон|мурав|чеджу|улья|беру|хитин/.test(nm)) {
      list.push(this.makeMinion("min_hive_heal", "✚", "Кокон-Целитель Роя", "healer", e, 0.21, 0.30));
      if (isFullBoss && rIdx >= 2) {
        list.push(this.makeMinion("min_hive_guard", "🛡", "Хитиновый Страж Улья", "tank", e, 0.27, 0.46));
      }
      return list;
    }

    // 6. Некроманты, Склеп, Фараоны и Вампиры
    if (biomeId === "b_cursed_crypt" || biomeId === "b_sand_desert" || biomeId === "b_blood_labyrinth" || /метус|лич|скелет|некро|фараон|рамзес|вампир|дракулис|крови|ночи/.test(nm)) {
      list.push(this.makeMinion("min_nec_heal", "✚", "Жрец Крови и Теней", "healer", e, 0.21, 0.35));
      if (isFullBoss && rIdx >= 2) {
        list.push(this.makeMinion("min_nec_buff", "🧙", "Проклинатель Склепа", "buffer", e, 0.20, 0.40));
      }
      if (isFullBoss && rIdx >= 4) {
        list.push(this.makeMinion("min_nec_tank", "🛡", "Бессмертный Страж Гробницы", "tank", e, 0.26, 0.45));
      }
      return list;
    }

    // 7. Крепость Рыцарей, Храм Статуй и Замок Демонов (кроме Игриса и Цербера!)
    if (biomeId === "b_crimson_fort" || biomeId === "b_ancient_temple" || biomeId === "b_demon_castle" || c.isDemonTower144 || /орден|цитадел|храм|стату|архонт|демон|баран|вулкан|эсил|бельфегор|астарот|мефист|радис/.test(nm)) {
      list.push(this.makeMinion("min_ord_tank", "🛡", "Гвардеец-Щитовик Трона", "tank", e, 0.26, 0.44));
      if (isFullBoss && rIdx >= 2) {
        list.push(this.makeMinion("min_ord_buff", "🧙", "Инквизитор-Шаман Маны", "buffer", e, 0.21, 0.42));
      }
      if (isFullBoss && rIdx >= 4) {
        list.push(this.makeMinion("min_ord_heal", "✚", "Служитель Алтаря", "healer", e, 0.20, 0.34));
      }
      return list;
    }

    // 8. Наги, Валькирии и Призрачный Город
    if (biomeId === "b_sunken_ruins" || biomeId === "b_storm_peak" || biomeId === "b_mist_city" || /наг|валькир|фрей|торвальд|фантом-монарх|кошмар|банши/.test(nm)) {
      if (isFullBoss && rIdx >= 2) {
        list.push(this.makeMinion("min_elm_buff", "🧙", "Жрица Бури и Потока", "buffer", e, 0.21, 0.40));
        if (rIdx >= 3) {
          list.push(this.makeMinion("min_elm_heal", "✚", "Хранительница Маны", "healer", e, 0.20, 0.34));
        }
      }
      return list;
    }

    if (isFullBoss && isCommander && rIdx >= 2) {
      list.push(this.makeMinion("min_gen_buff", "🧙", "Шаман-Усилитель Свиты", "buffer", e, 0.22, 0.38));
      if (rIdx >= 3) list.push(this.makeMinion("min_gen_tank", "🛡", "Страж-Щитовик Свиты", "tank", e, 0.26, 0.42));
    }
    return list;
  },

  // === ХОД ВСЕХ БОЙЦОВ СВИТЫ (4 РОЛИ + СТАН + КРОВОТОК) ===
  runMinionsTurn: function(s, c, sb, boss) {
    if (!s || !c || !sb || !boss || !Array.isArray(sb.minions)) return;
    if (typeof sb.bossShield !== "number") sb.bossShield = 0;
    if (typeof sb.bossAtkBuffTurns !== "number") sb.bossAtkBuffTurns = 0;
    if (typeof sb.playerWeakTurns !== "number") sb.playerWeakTurns = 0;

    if (sb.bossAtkBuffTurns > 0) sb.bossAtkBuffTurns -= 1;
    if (sb.playerWeakTurns > 0) sb.playerWeakTurns -= 1;

    var hasToxin = !!(c.tact && c.tact.statuses && c.tact.statuses.toxinTurns > 0);
    var self = this;

    sb.minions.forEach(function(mn) {
      if (!mn || !mn.alive) return;
      self.ensureMinionFields(mn, boss);

      if (mn.bleedTurns > 0) {
        var bDot = Math.max(5, Math.floor(mn.maxHp * 0.06));
        mn.hp = Math.max(0, mn.hp - bDot);
        mn.bleedTurns -= 1;
        SL.core.combat.addCLog("warn", "🩸 " + mn.name + " истекает кровью: -" + bDot.toLocaleString("ru-RU") + " ОЗ.");
        if (mn.hp <= 0) {
          mn.alive = false;
          if (sb.targetId === mn.id) sb.targetId = "boss";
          SL.core.combat.addCLog("sys", "☠️ " + mn.ico + " " + mn.name + " погиб от кровотечения!");
          return;
        }
      }

      if (mn.brokenTurns > 0) {
        mn.brokenTurns -= 1;
        if (mn.brokenTurns === 0) mn.poise = mn.maxPoise;
      }
      if (mn.stunned) {
        mn.stunned = false;
        SL.core.combat.addCLog("good", "❄️ " + mn.ico + " " + mn.name + " оглушён и пропускает ход!");
        return;
      }

      if (mn.role === "healer") {
        var healTarget = boss;
        var lowestPct = boss.hp / Math.max(1, boss.maxHp);
        sb.minions.forEach(function(other) {
          if (other.alive && other.hp < other.maxHp) {
            var p = other.hp / Math.max(1, other.maxHp);
            if (p < lowestPct - 0.08) { lowestPct = p; healTarget = other; }
          }
        });
        if (healTarget.hp < healTarget.maxHp) {
          var isBossT = (healTarget === boss);
          var rawHeal = Math.max(15, Math.floor(healTarget.maxHp * (isBossT ? 0.07 : 0.16)));
          if (hasToxin && isBossT) rawHeal = Math.max(5, Math.floor(rawHeal * 0.35));
          healTarget.hp = Math.min(healTarget.maxHp, healTarget.hp + rawHeal);
          if (healTarget.bleedTurns > 0) healTarget.bleedTurns = Math.max(0, healTarget.bleedTurns - 1);
          SL.core.combat.addCLog("bad", "✚ " + mn.name + " исцелил " + (isBossT ? "Босса" : healTarget.name) + " на +" + rawHeal.toLocaleString("ru-RU") + " ОЗ" + (hasToxin && isBossT ? " (срезано Токсином!)" : "!"));
        } else if (s.hp > 1) {
          var hHit = Math.max(4, Math.floor(mn.atk * 0.38));
          s.hp = Math.max(1, s.hp - hHit);
          SL.core.combat.addCLog("warn", "✚ " + mn.name + " выпустил луч маны (-" + hHit + " ОЗ).");
        }
      } else if (mn.role === "buffer") {
        if (sb.bossAtkBuffTurns <= 0) {
          sb.bossAtkBuffTurns = 2;
          SL.core.combat.addCLog("bad", "🧙 " + mn.name + " прочёл боевой гимн: Атака Босса +25% на 2 хода!");
        } else if (sb.playerWeakTurns <= 0) {
          sb.playerWeakTurns = 2;
          SL.core.combat.addCLog("bad", "🧙 " + mn.name + " наложил Проклятие Слабости: твой урон -15% на 2 хода!");
        } else if (s.hp > 1) {
          var bHit = Math.max(5, Math.floor(mn.atk * 0.42));
          s.hp = Math.max(1, s.hp - bHit);
          SL.core.combat.addCLog("warn", "🧙 " + mn.name + " ударил тёмной искрой (-" + bHit + " ОЗ).");
        }
      } else if (mn.role === "tank") {
        var maxSh = Math.round(boss.maxHp * 0.24);
        if (sb.bossShield < Math.round(maxSh * 0.45)) {
          var addSh = Math.max(25, Math.round(boss.maxHp * 0.11));
          sb.bossShield = Math.min(maxSh, sb.bossShield + addSh);
          SL.core.combat.addCLog("bad", "🛡 " + mn.name + " возвёл Щит-Барьер на Босса: +" + addSh.toLocaleString("ru-RU") + " Щита (всего " + sb.bossShield.toLocaleString("ru-RU") + ")!");
        } else if (s.hp > 1) {
          var tHit = Math.max(5, Math.floor(mn.atk * 0.44));
          s.hp = Math.max(1, s.hp - tHit);
          SL.core.combat.addCLog("warn", "🛡 " + mn.name + " нанёс удар щитом (-" + tHit + " ОЗ).");
        }
      } else {
        if (s.hp > 1) {
          var sHit = Math.max(6, Math.floor(mn.atk * 0.50));
          s.hp = Math.max(1, s.hp - sHit);
          var blTxt = "";
          if (Math.random() < 0.25 && s.injuries && s.injuries.indexOf("Кровотечение") === -1) {
            s.injuries.push("Кровотечение");
            blTxt = " + 🩸 Кровотечение!";
          }
          SL.core.combat.addCLog("warn", "🏹 " + mn.name + " выстрелил с фланга: -" + sHit + " ОЗ" + blTxt);
        }
      }
    });
  },

  isAoeAction: function(action, skillId) {
    if (action === "surge") return true;
    if (action !== "skill" || !skillId) return false;
    var sk = SL.core.state.findSkill ? SL.core.state.findSkill(skillId) : null;
    if (!sk) return false;
    var ef = sk.effect || {};
    if (ef.aoe || ef.hordeMult) return true;
    var d = String(sk.desc || "").toLowerCase();
    return /волн|вихр|масс|взрыв|шквал|град|шторм|област|всех враг/.test(d);
  },

  applyDamageToBossWithShield: function(sb, boss, dmg) {
    if (dmg <= 0 || !boss) return 0;
    var rem = dmg;
    if (sb && sb.bossShield > 0) {
      var abs = Math.min(sb.bossShield, rem);
      sb.bossShield -= abs;
      rem -= abs;
      if (abs > 0) {
        SL.core.combat.addCLog("warn", "🛡 Щит Босса поглотил " + abs.toLocaleString("ru-RU") + " урона" + (sb.bossShield > 0 ? (" (осталось " + sb.bossShield.toLocaleString("ru-RU") + ")") : " — ЩИТ РАЗБИТ!"));
      }
    }
    if (rem > 0) boss.hp = Math.max(0, boss.hp - rem);
    return rem;
  },

  applyAoeSplash: function(c, sb, primaryId, primaryDmg, realBoss) {
    if (!c || !sb || primaryDmg <= 0 || !Array.isArray(sb.minions)) return;
    var splash = Math.max(4, Math.floor(primaryDmg * 0.45));
    var hitNames = [];
    if (primaryId !== "boss" && realBoss && realBoss.hp > 0) {
      var dealtB = this.applyDamageToBossWithShield(sb, realBoss, splash);
      hitNames.push("👑 Босс (-" + (dealtB > 0 ? dealtB.toLocaleString("ru-RU") : "Щит") + ")");
    }
    sb.minions.forEach(function(mn) {
      if (!mn.alive || mn.id === primaryId) return;
      mn.hp = Math.max(0, mn.hp - splash);
      if (mn.hp <= 0) {
        mn.alive = false;
        hitNames.push("☠️ " + mn.name + " (убит сплешем!)");
      } else {
        hitNames.push(mn.ico + " " + mn.name + " (-" + splash.toLocaleString("ru-RU") + ")");
      }
    });
    if (hitNames.length) {
      SL.core.combat.addCLog("sys", "🌪 [AOE СПЛЕШ] Задеты остальные враги: " + hitNames.join(", ") + "!");
    }
  }
};

// ==========================================
// ИНТЕГРАЦИЯ БОЁВКИ СО СВИТОЙ 2.0 (v1.5.3)
// ==========================================
(function() {
  var origCalc153 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc153.call(this, opts);
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && c.sb && out && out.dmg > 0) {
      if (c.sb.playerWeakTurns > 0) {
        out.dmg = Math.max(2, Math.floor(out.dmg * 0.85));
      }
    }
    return out;
  };

  var origHit153 = SL.core.combat.applyEnemyHitToPlayer;
  SL.core.combat.applyEnemyHitToPlayer = function(e, mult, extraCounter, pass, armor, clothes) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    var adjM = mult || 1.0;
    if (c && c.sb && c.sb.bossAtkBuffTurns > 0) {
      adjM *= 1.25;
    }
    return origHit153.call(this, e, adjM, extraCounter, pass, armor, clothes);
  };

  var origAct153 = SL.core.combat.playerAction;
  SL.core.combat.playerAction = function(action, skillId) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.enemy || action === "flee" || action === "berserk_serum") {
      return origAct153.call(this, action, skillId);
    }
    var sb = SL.core.combatSquadBoss ? SL.core.combatSquadBoss.ensureCombatMeta(s, c) : null;
    if (!sb || !Array.isArray(sb.minions) || !sb.minions.length) {
      return origAct153.call(this, action, skillId);
    }

    c._alliesRanThisTurn153 = false;
    var minTgt = SL.core.combatSquadBoss.getActiveMinionTarget(c);
    var isAoe = SL.core.retinue153.isAoeAction(action, skillId);

    // Случай А: Выбран БОСС (проверка Щита Стража + AOE сплеш по Свите)
    if (!minTgt) {
      var bossRef = c.enemy;
      var hpPreB = Math.max(0, bossRef.hp);
      var shPreB = sb.bossShield || 0;
      var retB = origAct153.call(this, action, skillId);

      if (s.combat === c && bossRef && bossRef.hp < hpPreB) {
        var rawDrop = hpPreB - Math.max(0, bossRef.hp);
        if (shPreB > 0 && rawDrop > 0 && bossRef.hp > 0) {
          var abs = Math.min(shPreB, rawDrop);
          sb.bossShield = Math.max(0, shPreB - abs);
          bossRef.hp = Math.min(bossRef.maxHp, bossRef.hp + abs);
          this.addCLog("warn", "🛡 Щит Стража на Боссе поглотил " + abs.toLocaleString("ru-RU") + " урона" + (sb.bossShield > 0 ? (" (осталось " + sb.bossShield.toLocaleString("ru-RU") + ")") : " — ЩИТ РАЗБИТ!"));
        }
        if (isAoe && rawDrop > 0) {
          SL.core.retinue153.applyAoeSplash(c, sb, "boss", rawDrop, bossRef);
        }
      }
      return retB;
    }

    // Случай Б: Выбран БОЕЦ СВИТЫ — подменяем c.enemy на minTgt на время хода игрока и отряда!
    SL.core.retinue153.ensureMinionFields(minTgt, c.enemy);
    var realBoss = c.enemy;
    var minHpBefore = minTgt.hp;
    c._realBoss153 = realBoss;
    c._minionProxy153 = minTgt;
    c._aoeSkillThisTurn153 = isAoe;
    c.enemy = minTgt;

    var retM;
    try {
      retM = origAct153.call(this, action, skillId);
    } finally {
      var minDmgDealt = Math.max(0, minHpBefore - Math.max(0, minTgt.hp));
      if (c._aoeSkillThisTurn153 && minDmgDealt > 0 && s.combat === c) {
        SL.core.retinue153.applyAoeSplash(c, sb, minTgt.id, minDmgDealt, realBoss);
      }
      c._aoeSkillThisTurn153 = false;

      if (c._realBoss153) {
        c.enemy = c._realBoss153;
        c._realBoss153 = null;
        c._minionProxy153 = null;
      }
      if (minTgt.hp <= 0 && minTgt.alive) {
        minTgt.alive = false;
        minTgt.hp = 0;
        if (sb.targetId === minTgt.id) sb.targetId = "boss";
      }
      if (s.combat === c && realBoss && realBoss.hp <= 0) {
        c._v97VicLock = false; c._v97VicLockKey = null;
        c._v87VictoryQueued = false; c._v87VicLockKey = null;
        this.onVictory();
      }
    }
    return retM;
  };

  if (SL.core.compSkills && SL.core.compSkills.castInCombat) {
    var origCastC153 = SL.core.compSkills.castInCombat;
    SL.core.compSkills.castInCombat = function(allyId, skillId) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var minTgt = (c && SL.core.combatSquadBoss) ? SL.core.combatSquadBoss.getActiveMinionTarget(c) : null;
      if (!s || !c || !c.enemy || !minTgt) return origCastC153.apply(this, arguments);
      SL.core.retinue153.ensureMinionFields(minTgt, c.enemy);
      var realBoss = c.enemy;
      c._realBoss153 = realBoss;
      c._minionProxy153 = minTgt;
      c._alliesRanThisTurn153 = false;
      c.enemy = minTgt;
      try {
        return origCastC153.apply(this, arguments);
      } finally {
        if (c._realBoss153) {
          c.enemy = c._realBoss153;
          c._realBoss153 = null;
          c._minionProxy153 = null;
        }
        if (minTgt.hp <= 0 && minTgt.alive) {
          minTgt.alive = false; minTgt.hp = 0;
          if (c.sb && c.sb.targetId === minTgt.id) c.sb.targetId = "boss";
        }
      }
    };
  }

  var origAllies153 = SL.core.combat.alliesTurn;
  SL.core.combat.alliesTurn = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c) c._alliesRanThisTurn153 = true;
    return origAllies153.apply(this, arguments);
  };

  var origEnemyTurn153 = SL.core.combat.enemyTurn;
  SL.core.combat.enemyTurn = function(extraCounter) {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c._realBoss153) {
      if (SL.core.combat3 && SL.core.combat3._capturing && SL.core.combat3.snapshotAfterPlayer) {
        SL.core.combat3.snapshotAfterPlayer(s, c);
      }
      c.enemy = c._realBoss153;
      c._realBoss153 = null;
      c._minionProxy153 = null;
    }
    return origEnemyTurn153.call(this, extraCounter);
  };

  var origVic153 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (s && c && c._realBoss153 && c.enemy === c._minionProxy153) {
      var deadMin = c._minionProxy153;
      var realBoss = c._realBoss153;

      if (SL.core.combat3 && SL.core.combat3._capturing) {
        if (!c._alliesRanThisTurn153) {
          SL.core.combat3.snapshotAfterPlayer(s, c);
        } else if (SL.core.combat3._cap) {
          SL.core.combat3._cap.eHpAfterAllies = 0;
        }
      }

      deadMin.hp = 0;
      deadMin.alive = false;
      c.enemy = realBoss;
      c._realBoss153 = null;
      c._minionProxy153 = null;
      if (c.sb) {
        c.sb.targetId = "boss";
        SL.core.combatSquadBoss.shiftMorale(c, 12);
      }
      c._v97VicLock = false; c._v97VicLockKey = null;
      c._v87VictoryQueued = false; c._v87VicLockKey = null;

      this.addCLog("sys", "☠️ " + deadMin.ico + " " + deadMin.name + " УНИЧТОЖЕН! Цель переключена на 👑 Босса (+12% Морали)!");
      SL.ui.toast("☠️ " + deadMin.name + " повержен!", "gold");

      if (!c._alliesRanThisTurn153 && this.alliesTurn) {
        this.alliesTurn();
        if (realBoss.hp <= 0) {
          return origVic153.call(this);
        }
      }
      if (this.enemyTurn) {
        this.enemyTurn(false);
      }
      return;
    }
    return origVic153.call(this);
  };

  // ГЛАВНАЯ ПОЛОСКА HP, СТОЙКА И КАРТОЧКИ СВИТЫ В viewCombat!
  var origView153 = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    var html = origView153.call(this);
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e || !c.sb || !Array.isArray(c.sb.minions)) return html;

    var sb = c.sb;
    var aliveMinions = sb.minions.filter(function(m) { return m.alive; });
    if (!aliveMinions.length && !(sb.bossShield > 0) && !(sb.bossAtkBuffTurns > 0) && !(sb.playerWeakTurns > 0)) {
      return html;
    }

    var minTgt = SL.core.combatSquadBoss ? SL.core.combatSquadBoss.getActiveMinionTarget(c) : null;

    if (minTgt) {
      SL.core.retinue153.ensureMinionFields(minTgt, e);
      var mPct = Math.max(0, Math.round((minTgt.hp / Math.max(1, minTgt.maxHp)) * 100));
      var mpPct = minTgt.brokenTurns > 0 ? 0 : Math.max(0, Math.round((minTgt.poise / Math.max(1, minTgt.maxPoise)) * 100));
      var minTags = [];
      if (minTgt.stunned) minTags.push('<span class="pill pill-gold">❄️ Оглушён</span>');
      if (minTgt.brokenTurns > 0) minTags.push('<span class="pill pill-gold">💥 ПРОБИТ (+45%)</span>');
      if (minTgt.bleedTurns > 0) minTags.push('<span class="pill pill-danger">🩸 Кровоток (' + minTgt.bleedTurns + 'х)</span>');

      var hpBlockRe = /<div><div class="row-between" style="font-size:12px;margin-bottom:3px;"><b class="txt-danger">[\s\S]*?<div class="bar-fill bar-poise" style="width:\d+%"><\/div><\/div><\/div>/;
      var minHpBlock =
        '<div style="padding:7px 9px;border-radius:10px;border:1.5px solid #fde047;background:rgba(250,204,21,0.08);">' +
          '<div class="row-between" style="font-size:12px;margin-bottom:3px;">' +
            '<b style="color:#fde047;">🎯 ' + minTgt.ico + ' ' + minTgt.name + ' <span class="pill pill-violet" style="font-size:9.5px;padding:1px 5px;">' + minTgt.roleLabel + '</span></b>' +
            '<span class="txt-mono" style="color:#fde047;font-weight:900;">' + Math.max(0, minTgt.hp).toLocaleString("ru-RU") + '/' + minTgt.maxHp.toLocaleString("ru-RU") + '</span>' +
          '</div>' +
          '<div class="bar-wrap combat-hp-bar-lg"><div class="bar-fill bar-enemy" style="width:' + mPct + '%;background:linear-gradient(90deg,#d97706,#fde047);"></div></div>' +
          '<div class="row-between" style="font-size:10px;margin-top:4px;margin-bottom:2px;"><span class="txt-gold">⚡ Стойка цели • ' + minTgt.desc + '</span><span class="txt-mono txt-gold">' + (minTgt.brokenTurns > 0 ? "ПРОБИТ!" : (minTgt.poise + "/" + minTgt.maxPoise)) + '</span></div>' +
          '<div class="bar-wrap" style="height:5px;"><div class="bar-fill bar-poise" style="width:' + mpPct + '%"></div></div>' +
          (minTags.length ? '<div class="chip-row" style="margin-top:4px;">' + minTags.join("") + '</div>' : '') +
        '</div>';
      html = html.replace(hpBlockRe, minHpBlock);
    } else if (sb.bossShield > 0 || sb.bossAtkBuffTurns > 0 || sb.playerWeakTurns > 0) {
      var bExtra = "";
      if (sb.bossShield > 0) {
        var shPct = Math.min(100, Math.round((sb.bossShield / Math.max(1, e.maxHp * 0.25)) * 100));
        bExtra += '<div class="row-between" style="font-size:10px;margin-top:3px;color:#38bdf8;"><span>🛡 Щит Стража на Боссе</span><b class="txt-mono">' + sb.bossShield.toLocaleString("ru-RU") + '</b></div>' +
          '<div class="bar-wrap" style="height:5px;"><div class="bar-fill" style="width:' + shPct + '%;background:linear-gradient(90deg,#0284c7,#38bdf8);"></div></div>';
      }
      var buffPills = [];
      if (sb.bossAtkBuffTurns > 0) buffPills.push('<span class="pill pill-danger">🧙 Гимн Шамана: АТК Босса +25% (' + sb.bossAtkBuffTurns + 'х)</span>');
      if (sb.playerWeakTurns > 0) buffPills.push('<span class="pill pill-violet">☠️ Слабость: твой урон -15% (' + sb.playerWeakTurns + 'х)</span>');
      if (buffPills.length) bExtra += '<div class="chip-row" style="margin-top:4px;">' + buffPills.join("") + '</div>';

      var poiseBarEnd = html.indexOf('<div class="bar-fill bar-poise"');
      if (poiseBarEnd !== -1) {
        var closeDiv = html.indexOf('</div></div>', poiseBarEnd);
        if (closeDiv !== -1) {
          html = html.slice(0, closeDiv + 12) + bExtra + html.slice(closeDiv + 12);
        }
      }
    }

    var tgtRe = /<div class="c3-target-row c3-sb-targets">[\s\S]*?<\/div>(?=<div class="c3-|<button class="btn)/;
    if (aliveMinions.length > 0 && tgtRe.test(html)) {
      var bossSel = (sb.targetId === "boss");
      var chips = '<button class="c3-target-chip ' + (bossSel ? "tgt-selected" : "") + '" onclick="SL.core.combatSquadBoss.selectTarget(\'boss\')">' +
        '<div style="font-size:11px;font-weight:900;">' + (bossSel ? "🎯 " : "") + '👑 Босс</div>' +
        '<div style="font-size:9.5px;">ОЗ ' + Math.max(0, e.hp).toLocaleString("ru-RU") + (sb.bossShield > 0 ? (' • 🛡' + sb.bossShield.toLocaleString("ru-RU")) : '') + '</div>' +
      '</button>';
      sb.minions.forEach(function(mn) {
        SL.core.retinue153.ensureMinionFields(mn, e);
        var sel = (sb.targetId === mn.id && mn.alive);
        var stIco = !mn.alive ? "" : ((mn.stunned ? "❄️" : "") + (mn.bleedTurns > 0 ? "🩸" : ""));
        chips += '<button class="c3-target-chip ' + (sel ? "tgt-selected" : (!mn.alive ? "tgt-dead" : "")) + '" ' + (!mn.alive ? "disabled" : "") + ' onclick="SL.core.combatSquadBoss.selectTarget(\'' + mn.id + '\')">' +
          '<div style="font-size:11px;font-weight:900;">' + (sel ? "🎯 " : "") + mn.ico + ' ' + mn.name + ' ' + stIco + '</div>' +
          '<div style="font-size:9.5px;">' + (mn.alive ? (mn.roleLabel + " • " + mn.hp.toLocaleString("ru-RU") + "/" + mn.maxHp.toLocaleString("ru-RU")) : "☠ Убит") + '</div>' +
        '</button>';
      });
      html = html.replace(tgtRe, '<div class="c3-target-row c3-sb-targets">' + chips + '</div>');
    }

    return html;
  };

  if (SL.core && SL.core.state) {
    var origMig153 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig153.call(this, raw);
      if (s) s.version = "1.5.3";
      return s;
    };
    SL.core.state.VERSION = "1.5.3";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle153 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle153.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.5.3 (Финал 4/4) • Свита 2.0: Выбор Цели, Главная Полоса HP, Навыки в Цель и Логичные Роли"
      );
    };
  }
})();
