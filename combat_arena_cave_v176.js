window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ v1.7.6: 52 HD-СПРАЙТА (ВСЕ МОНСТРЫ, МОНАРХИ, СВИТА И СТАТИСТЫ)
// + 12 HD-АРЕН С ПЕЩЕРНЫМ ПОЛОМ И ВИЗУАЛЬНЫМ АПГРЕЙДОМ БОЕВОЙ СЦЕНЫ!
// ==========================================
(function() {
  var H = SL.core.hdSprites175;
  var M = SL.core.combatModels171;
  var B = SL.core.combatMonsters172;
  var J = SL.core.combatJRPG;
  var A = SL.core.arenaDuel162;
  if (!H) return;

  // 1. Все 52 HD-спрайта с точным направлением (1 = смотрит вправо, -1 = смотрит влево)!
  H.NATURAL_FACING_176 = {
    // 17 Героев, Именных Охотников и Городских Статистов
    hero_warrior: 1, hero_shadow: 1, hero_mage: 1, hero_tank: 1,
    hero_ranger: 1, hero_healer: 1, hero_scout: 1,
    hero_chahaein: 1, hero_choi: -1,
    hero_thomas: 1, hero_baek: 1, hero_goto: 1, hero_liu: 1,
    npc_gang_thug: 1, npc_assoc_officer: 1, npc_bandit_boss: 1, npc_prison_guard: 1,
    // 35 Монстров, Боссов, 9 Монархов и Свиты
    boss_knight: -1, boss_ant: -1, boss_dragon: -1, boss_orc: -1,
    boss_ice_elf: -1, boss_demon: -1, boss_statue: -1,
    mob_shaman: 1, mob_priest: 1, mob_golem: 1, mob_cerberus: 1,
    mob_spider: 1, mob_scorpion: -1, mob_serpent: -1, mob_lycan: -1,
    mob_goblin: 1, mob_skeleton: -1, mob_lich: 1, mob_vampire: 1,
    mob_ice_bear: -1, mob_beast_rakan: -1,
    mob_dragon_kaisel: -1, mob_dragon_ice: -1,
    mob_orc_troll: -1, mob_orc_yeti: -1,
    mob_golem_lava: 1, mob_golem_gold: 1,
    mob_knight_ashborn: -1, mob_knight_guard: -1,
    mob_ant_queresha: -1,
    mob_serpent_hydra: -1, mob_serpent_lava: -1,
    mob_spider_ice: 1, mob_lich_yogumunt: 1, mob_goblin_hob: 1
  };

  H.SPRITE_KEYS = Object.keys(H.NATURAL_FACING_176);
  H.BG_KEYS = [
    "bg_blue_gate", "bg_coliseum", "bg_monarch_throne",
    "bg_ice_wastes", "bg_demon_lava", "bg_ancient_temple",
    "bg_cave_mana", "bg_cave_spider", "bg_cave_crypt",
    "bg_cave_desert", "bg_cave_blood", "bg_cave_swamp"
  ];
  H.preloadAll();

  // 2. УМНЫЙ ВЫБОР ПЕЩЕРНОЙ / СПЕЦ-АРЕНЫ ПОД КАЖДЫЙ ИЗ 20 БИОМОВ!
  H.pickArenaBg = function(s, c, bd) {
    var id = bd ? bd.id : "";
    if (id === "coliseum" || c.mode === "guild_arena" || c.mode === "guild_tourney" || c.mode === "hunter_duel" || c.mode === "jinwoo_story_duel") {
      return { key: "bg_coliseum", glaze: null, isCave: false, floorTint: "#1e293b" };
    }
    if (id === "b_ice_wastes") return { key: "bg_ice_wastes", glaze: null, isCave: true, floorTint: "#0c2d48" };
    if (id === "b_demon_castle" || id === "b_lava_caldera" || c.isDemonTower144) return { key: "bg_demon_lava", glaze: null, isCave: true, floorTint: "#2b0c08" };
    if (id === "b_high_orcs") return { key: "bg_demon_lava", glaze: "rgba(127,29,29,0.14)", isCave: true, floorTint: "#260a0a" };
    if (id === "b_ancient_temple" || c.mode === "architect_boss") return { key: "bg_ancient_temple", glaze: null, isCave: false, floorTint: "#161b2a" };
    if (id === "monarch_throne" || id === "outer_rift" || id === "b_chaos_dragons" || c.isMonarch || c.isPantheon130 || c.isOuterRift130 || c.isWorldBoss144 || c.isRift130) {
      return { key: "bg_monarch_throne", glaze: null, isCave: true, floorTint: "#1b0830" };
    }
    // Новые пещерные арены с настоящим каменным пещерным полом!
    if (id === "b_spider_cavern" || id === "b_goblin_forest" || id === "b_predator_jungle") {
      return { key: "bg_cave_spider", glaze: id === "b_spider_cavern" ? "rgba(76,29,149,0.14)" : null, isCave: true, floorTint: "#0c1d13" };
    }
    if (id === "b_venom_swamp") return { key: "bg_cave_swamp", glaze: null, isCave: true, floorTint: "#121f0c" };
    if (id === "b_cursed_crypt" || id === "b_mist_city") return { key: "bg_cave_crypt", glaze: null, isCave: true, floorTint: "#121521" };
    if (id === "b_blood_labyrinth" || id === "b_crimson_fort") return { key: "bg_cave_blood", glaze: null, isCave: true, floorTint: "#220810" };
    if (id === "b_sand_desert" || id === "b_giant_valley" || id === "b_ant_nest") return { key: "bg_cave_desert", glaze: null, isCave: true, floorTint: "#26180a" };
    if (id === "b_crystal_mines" || id === "b_sunken_ruins" || id === "b_storm_peak") {
      return { key: "bg_cave_mana", glaze: null, isCave: true, floorTint: "#0b1a28" };
    }
    if (id === "alley" || id === "prison" || id === "city_battle") {
      return { key: "bg_cave_crypt", glaze: id === "alley" ? "rgba(88,28,135,0.16)" : "rgba(15,23,42,0.22)", isCave: true, floorTint: "#10141f" };
    }
    return { key: "bg_cave_mana", glaze: null, isCave: true, floorTint: "#0b1826" };
  };

  // 3. ТОЧНЫЙ ПОДБОР СПРАЙТА ДЛЯ ЧЕЛОВЕКА: ИМЕННЫЕ S/S+, СТАТИСТЫ (БАНДЫ/АССОЦИАЦИЯ/ТЮРЬМА) И 7 КЛАССОВ!
  H.pickHumanSpriteKey176 = function(cfg, s, c) {
    var id = String(cfg.unitId || "").toLowerCase();
    var nm = String(cfg.fullName || cfg.label || "").toLowerCase();

    // Именные S / S+ охотники (и как союзники в Отряде, и как враги на Арене / PvP!)
    if (id === "kr_s_2" || /ча хэ ин/.test(nm)) return "hero_chahaein";
    if (id === "kr_s_3" || /чхве джон|чхве чон/.test(nm)) return "hero_choi";
    if (id === "hw_thomas" || /томас андре/.test(nm)) return "hero_thomas";
    if (id === "kr_s_4" || /пэк юн/.test(nm)) return "hero_baek";
    if (id === "hw_goto" || /гото рюдз/.test(nm)) return "hero_goto";
    if (id === "hw_liu" || /лю чжиг/.test(nm)) return "hero_liu";
    if (id === "kr_jinwoo" || /джин-ву|джин ву/.test(nm)) return "hero_shadow";

    // Статисты города (бандиты, наёмники, тюремщики, инспекторы Ассоциации, охранники бизнеса!)
    if (cfg.isEnemy && c) {
      var g = s ? s.currentGate : null;
      if (c.isPrisonFight || (g && g.isPrisonFight) || /надзирател|тартар|охранник/.test(nm)) {
        return /надзирател|начальник|главн/.test(nm) ? "npc_prison_guard" : "npc_assoc_officer";
      }
      if (c.isAssocBattle || (g && g.isAssocBattle) || /инспектор|ассоциац|надзор/.test(nm)) {
        return "npc_assoc_officer";
      }
      if (c.mode === "hunter_kill" || c.isBetrayalFight || (g && (g.isGangWar || g.isBizDefense || g.isGangGateAmbush || g.isGangMapEvent)) || /бандит|налётчик|вышибал|главар|синдикат|киллер|наёмник|ренегат|предател|мафи/.test(nm)) {
        return (c.isBoss || /главар|босс|капитан|дон|корол/.test(nm)) ? "npc_bandit_boss" : "npc_gang_thug";
      }
    }

    return H.pickHumanSpriteKey(cfg.roleKey, cfg.weaponStyle, cfg.isShadow);
  };

  // 4. ТОЧНЫЙ ПОДБОР СПРАЙТА ДЛЯ ВСЕХ МОНСТРОВ, БОССОВ, 9 МОНАРХОВ И ОРД!
  H.pickMonsterSpriteKey = function(rigObj, s, c, e) {
    var id = String((e && e.id) || "").toLowerCase();
    var nm = String((e && (e.baseName || e.name)) || "").toLowerCase();
    var bId = (s && s.currentGate && s.currentGate.biomeId) ? s.currentGate.biomeId : "";

    // 9 Монархов + Архитектор + Топ-Боссы
    if (id.indexOf("ashborn") !== -1 || /ашборн/.test(nm)) return "mob_knight_ashborn";
    if (id.indexOf("antares") !== -1 || /антарес|камиш/.test(nm)) return "boss_dragon";
    if (id.indexOf("baran") !== -1 || /баран/.test(nm)) return "boss_demon";
    if (id.indexOf("queresha") !== -1 || /кереш/.test(nm)) return "mob_ant_queresha";
    if (id.indexOf("sillad") !== -1 || /силлад|барук/.test(nm)) return "boss_ice_elf";
    if (id.indexOf("rakan") !== -1 || /ракан/.test(nm)) return "mob_beast_rakan";
    if (id.indexOf("legia") !== -1 || id.indexOf("tarnak") !== -1 || /леги|тарнак|фараон|рамзес|сфинкс/.test(nm)) return "mob_golem_gold";
    if (id.indexOf("yogumunt") !== -1 || /йогмунт|апостол|итар/.test(nm)) return "mob_lich_yogumunt";
    if (id.indexOf("architect") !== -1 || /архитектор|стату|картенон|идол|судья|архонт/.test(nm)) return "boss_statue";

    // Тематические существа по имени (покрывают 100% всех 20 биомов!)
    if (/кайсел|виверн/.test(nm)) return "mob_dragon_kaisel";
    if (/грозов.*драк|крио.*драк|ледян.*драк|дрейк/.test(nm)) return "mob_dragon_ice";
    if (/дракон|бахамут|фафнир|тиамат/.test(nm)) return "boss_dragon";
    if (/цербер|адск.*пёс|трёхглав|адск.*гонч|лавов.*гонч/.test(nm)) return "mob_cerberus";
    if (/ледян.*медвед|снеж.*волк|бел.*медвед/.test(nm)) return "mob_ice_bear";
    if (/волк|ликан|варг|шакал|ягуар|кабан|вепрь|гонч/.test(nm)) return "mob_lycan";
    if (/скорпион/.test(nm)) return "mob_scorpion";
    if (/хрусталь.*паук|ледян.*паук|рудн.*паук/.test(nm)) return "mob_spider_ice";
    if (/паук|арахн|вдова|шелкопряд|сколопендр|кокон|клещ/.test(nm)) return "mob_spider";
    if (/гидр|василиск|болот.*гадюк|анаконд|слизь|лиан/.test(nm)) return "mob_serpent_hydra";
    if (/саламандр|огнен.*змей/.test(nm)) return "mob_serpent_lava";
    if (/змей|касак|левиафан|кракен|червь|наг|угр|питон/.test(nm)) return "mob_serpent";
    if (/хобгоблин|грук|крагг|зарг|бомбардир/.test(nm)) return "mob_goblin_hob";
    if (/гоблин|кобольд|гремлин|бес/.test(nm)) return "mob_goblin";
    if (/скелет|костян|всадник|мордред|муми/.test(nm)) return "mob_skeleton";
    if (/вампир|дракулис|носферату|влад|вурдалак|кров.*рыцар|кровопийц|барон теней/.test(nm)) return "mob_vampire";
    if (/шаман|каргалган|тотем/.test(nm)) return "mob_shaman";
    if (/жрец|целит|алтар|служител|лекар/.test(nm)) return "mob_priest";
    if (/лич|метус|некро|фантом|призрак|банши|дух|кошмар|жнец|проклинател/.test(nm)) return "mob_lich";
    if (/йети|снеж.*берсерк/.test(nm)) return "mob_orc_yeti";
    if (/тролл|огр|энт|бегемот|леший/.test(nm)) return "mob_orc_troll";
    if (/магмов.*голем|лавов.*голем|вулкан.*колосс|кузнец лавы/.test(nm)) return "mob_golem_lava";
    if (/голем|кристалл|кварц|алмаз|обсидиан|гигант|титан|колосс|циклоп/.test(nm)) return "mob_golem";
    if (/мурав|беру|чеджу|улья|хитин|богомол/.test(nm)) return /кислот|матка/.test(nm) ? "mob_ant_queresha" : "boss_ant";
    if (/игрис|багров|латник|рыцар|палач|алебард|инквизит/.test(nm)) return "boss_knight";
    if (/ледян.*эльф|зимы|буран|метел|валькир|сирен/.test(nm)) return "boss_ice_elf";
    if (/орк|громмаш|тарг/.test(nm)) return "boss_orc";
    if (/демон|вулкан|ифрит|сурт|астарот|мефист|бельфегор|радис|суккуб|эсил/.test(nm)) return "boss_demon";

    // Фоллбэк по биому (100% покрытие — ни один монстр не останется без HD-спрайта!)
    var byBiome = {
      b_goblin_forest: "mob_goblin", b_ice_wastes: "mob_ice_bear", b_lava_caldera: "mob_golem_lava",
      b_venom_swamp: "mob_serpent_hydra", b_sand_desert: "mob_scorpion", b_spider_cavern: "mob_spider",
      b_cursed_crypt: "mob_skeleton", b_crimson_fort: "boss_knight", b_high_orcs: "boss_orc",
      b_ant_nest: "boss_ant", b_storm_peak: "mob_dragon_ice", b_sunken_ruins: "mob_serpent",
      b_crystal_mines: "mob_golem", b_blood_labyrinth: "mob_vampire", b_predator_jungle: "mob_orc_troll",
      b_mist_city: "mob_lich", b_ancient_temple: "boss_statue", b_demon_castle: "boss_demon",
      b_giant_valley: "mob_golem_gold", b_chaos_dragons: "boss_dragon"
    };
    return byBiome[bId] || "boss_orc";
  };

  H.pickRetinueSpriteKey = function(mn) {
    var role = mn ? mn.role : "buffer";
    var nm = String((mn && mn.name) || "").toLowerCase();
    if (role === "buffer") return /эльф|лед|жриц|проклинател/.test(nm) ? "mob_lich" : "mob_shaman";
    if (role === "healer") return /кокон|улья|рой/.test(nm) ? "mob_ant_queresha" : "mob_priest";
    if (role === "tank")   return /хитин|улья/.test(nm) ? "boss_ant" : (/орк/.test(nm) ? "boss_orc" : "mob_knight_guard");
    if (/эльф|снайп/.test(nm)) return "boss_ice_elf";
    if (/гоблин/.test(nm)) return "mob_goblin_hob";
    return "mob_skeleton";
  };

  // 5. ВИЗУАЛЬНЫЙ АПГРЕЙД АРЕНЫ И ПЕЩЕРНОГО ПОЛА (глубина, каменный передний план, туман горизонта)
  if (B && B.drawBackdrop) {
    B.drawBackdrop = function(ctx, W, Hh, fy, bd, t) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var pick = H.pickArenaBg(s, c || {}, bd);
      var bgImg = H.getBg(pick.key);
      if (!bgImg) {
        ctx.fillStyle = "#080c18"; ctx.fillRect(0, 0, W, Hh);
        return;
      }

      // Кадрируем арену чуть ниже (смещение y), чтобы пещерный пол занимал ровно нижнюю боевую зону!
      var sc = Math.max(W / bgImg.naturalWidth, Hh / bgImg.naturalHeight);
      var dw = bgImg.naturalWidth * sc;
      var dh = bgImg.naturalHeight * sc;
      var ox = (W - dw) / 2;
      var oy = (Hh - dh) * 0.62;
      ctx.drawImage(bgImg, ox, oy, dw, dh);

      if (pick.glaze) {
        ctx.fillStyle = pick.glaze;
        ctx.fillRect(0, 0, W, Hh);
      }

      // Мягкая пещерная дымка по линии горизонта (создаёт 2.5D-глубину между стеной и полом!)
      var mist = ctx.createLinearGradient(0, fy - 24, 0, fy + 26);
      mist.addColorStop(0, "rgba(0,0,0,0)");
      mist.addColorStop(0.5, (pick.floorTint || "#0b1422") + "55");
      mist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, fy - 24, W, 50);

      // Усиленный рельефный пещерный пол снизу (мягкая текстура затенения ближнего края + силуэты камней по углам)
      if (pick.isCave) {
        var botGrad = ctx.createLinearGradient(0, Hh - 32, 0, Hh);
        botGrad.addColorStop(0, "rgba(2,5,12,0)");
        botGrad.addColorStop(1, "rgba(2,5,12,0.58)");
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, Hh - 32, W, 32);

        // Передние камни пещеры по нижним углам (кинематографичная рамка глубины, не мешает моделькам!)
        ctx.fillStyle = "rgba(6,10,18,0.78)";
        ctx.beginPath();
        ctx.moveTo(0, Hh); ctx.lineTo(0, Hh - 22); ctx.lineTo(18, Hh - 14); ctx.lineTo(36, Hh);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(W, Hh); ctx.lineTo(W, Hh - 24); ctx.lineTo(W - 20, Hh - 15); ctx.lineTo(W - 40, Hh);
        ctx.closePath(); ctx.fill();
      }

      // Кинематографическая виньетка по краям, выделяющая бойцов в центре сцены
      var vig = ctx.createRadialGradient(W / 2, Hh * 0.58, W * 0.24, W / 2, Hh * 0.58, W * 0.72);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2,5,14,0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, Hh);

      // Молния в Грозовом Пике
      if (bd && bd.id === "b_storm_peak") {
        if (Math.random() < 0.015) this._lightningAlpha = 0.55;
        if (this._lightningAlpha > 0) this._lightningAlpha = Math.max(0, this._lightningAlpha - 0.04);
        if (this._lightningAlpha > 0.12) {
          ctx.fillStyle = "rgba(224,242,254," + (this._lightningAlpha * 0.35).toFixed(2) + ")";
          ctx.fillRect(0, 0, W, Hh);
        }
      }
    };
  }

  // 6. ОБНОВЛЯЕМ drawSkeletalUnit, drawMonsterModel И drawRetinueMinion НА ПОЛНУЮ БАЗУ 52 СПРАЙТОВ + ТОЧНЫЙ naturalFacing!
  if (M && M.drawSkeletalUnit) {
    var origSkelBase = M.drawSkeletalUnit;
    M.drawSkeletalUnit = function(ctx, cfg) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var key = H.pickHumanSpriteKey176(cfg, s, c);
      var img = H.getSprite(key);
      if (!img) return origSkelBase.call(this, ctx, cfg);
      var natF = H.NATURAL_FACING_176[key] || 1;
      var baseH = Math.round(92 * (cfg.scale || 1.0));
      H.drawAnimatedSprite(ctx, img, {
        x: cfg.x, y: cfg.y, targetH: baseH,
        facing: cfg.facing || 1, naturalFacing: natF,
        t: cfg.t, auraCol: cfg.auraCol, selected: cfg.selected,
        charging: cfg.charging, shield: cfg.shield, dying: cfg.dying,
        anim: cfg.anim, animProg: cfg.animProg, hitFlash: cfg.hitFlash,
        hpPct: cfg.hpPct, isEnemy: cfg.isEnemy, label: cfg.label,
        alpha: cfg.alpha, isShadow: cfg.isShadow
      });
    };
  }

  if (B && B.drawMonsterModel) {
    var origMonBase = B.drawMonsterModel;
    B.drawMonsterModel = function(ctx, cfg) {
      var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
      var key = H.pickMonsterSpriteKey(cfg.rigObj, s, c, e);
      var img = key ? H.getSprite(key) : null;
      if (!img) return origMonBase.call(this, ctx, cfg);
      var natF = H.NATURAL_FACING_176[key] || -1;
      var baseH = Math.round(102 * (cfg.scale || 1.0));
      H.drawAnimatedSprite(ctx, img, {
        x: cfg.x, y: cfg.y, targetH: baseH,
        facing: -1, naturalFacing: natF,
        t: cfg.t, auraCol: cfg.rigObj ? cfg.rigObj.aura : "#f43f5e",
        selected: cfg.selected, charging: cfg.charging, shield: cfg.shield,
        anim: cfg.anim, animProg: cfg.animProg, hitFlash: cfg.hitFlash,
        hpPct: cfg.hpPct, isEnemy: true, label: cfg.label,
        isBoss: cfg.isBoss
      });
    };
  }

  if (B && B.drawRetinueMinion) {
    var origRetBase = B.drawRetinueMinion;
    B.drawRetinueMinion = function(ctx, mn, x, y, sc, t, selected) {
      var key = H.pickRetinueSpriteKey(mn);
      var img = H.getSprite(key);
      if (!img) return origRetBase.call(this, ctx, mn, x, y, sc, t, selected);
      var natF = H.NATURAL_FACING_176[key] || -1;
      var roleCol = mn.role === "tank" ? "#38bdf8" : (mn.role === "healer" ? "#4ade80" : (mn.role === "buffer" ? "#c084fc" : "#fb7185"));
      H.drawAnimatedSprite(ctx, img, {
        x: x, y: y, targetH: Math.round(92 * (sc || 0.64)),
        facing: -1, naturalFacing: natF,
        t: t, auraCol: roleCol, selected: selected, shield: mn.role === "tank",
        hpPct: Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100),
        isEnemy: true, label: (mn.ico || "") + " " + (mn.roleLabel || mn.name.split(" ")[0])
      });
    };
  }

  // Передаём unitId и fullName для союзников и врагов-людей, чтобы Ча Хэ Ин, Чхве, Томас, Пэк, Гото, Лю и статисты сразу подтягивали свои именные HD-спрайты!
  if (M && M.getAllyProfile) {
    var origAllyP = M.getAllyProfile;
    M.getAllyProfile = function(m) {
      var p = origAllyP.call(this, m);
      if (p && m) { p.unitId = m.id; p.fullName = m.name; }
      return p;
    };
  }
  if (M && M.inferHumanEnemyProfile) {
    var origEnP = M.inferHumanEnemyProfile;
    M.inferHumanEnemyProfile = function(s, c, e) {
      var p = origEnP.call(this, s, c, e);
      if (p) { p.unitId = p.id || (e && e.id) || ""; p.fullName = p.name || (e && e.name) || ""; }
      return p;
    };
  }

  // Прокидываем unitId/fullName в combat_choreo_v173 (через лёгкий перехват M.drawSkeletalUnit уже всё работает если передать id;
  // дополнительно матчим по label для союзников/врагов без правки всего drawStage!)
  var origPick176 = H.pickHumanSpriteKey176;
  H.pickHumanSpriteKey176 = function(cfg, s, c) {
    if (!cfg.unitId && cfg.label && s) {
      // Находим точный объект союзника в отряде или врага в бою по имени!
      if (cfg.isEnemy && c && c.enemy) {
        cfg.unitId = c.hunterId || c.enemy.id || "";
        cfg.fullName = c.enemy.name || cfg.label;
      } else if (!cfg.isEnemy && c && c.mode === "gate" && s.currentGate && Array.isArray(s.currentGate.raidSquad)) {
        var al = s.currentGate.raidSquad.find(function(m) { return m && m.name && m.name.split(" ")[0] === cfg.label; });
        if (al) { cfg.unitId = al.id; cfg.fullName = al.name; }
      }
    }
    return origPick176.call(this, cfg, s, c);
  };

  // 7. АПГРЕЙД КОЛИЗЕЯ 1 НА 1 В КАЗИНО: HD-ФОН КОЛИЗЕЯ С ПОЛОМ + ИМЕННЫЕ СПРАЙТЫ S/S+ ОХОТНИКОВ!
  if (A) {
    if (A.drawSkeletalFighter) {
      var origArenaF175 = A.drawSkeletalFighter;
      A.drawSkeletalFighter = function(ctx, f, alphaOverride) {
        var key = H.pickHumanSpriteKey176({
          unitId: f.id, fullName: f.name, roleKey: f.roleKey,
          isShadow: (f.roleKey === "assassin" || f.id === "kr_jinwoo")
        }, null, null);
        var img = H.getSprite(key);
        if (!img) return origArenaF175.call(this, ctx, f, alphaOverride);
        var natF = H.NATURAL_FACING_176[key] || 1;
        var p = Math.min(1, (f.animT || 0) / Math.max(0.05, f.animDur || 0.3));
        H.drawAnimatedSprite(ctx, img, {
          x: f.x, y: f.y, targetH: Math.round(90 * (f.skinScale || 1.0)),
          facing: f.facing || 1, naturalFacing: natF,
          t: this.st.t, auraCol: f.customAura || this.getRankColor(f.rank),
          shield: f.shield > 0, anim: f.anim, animProg: p,
          hitFlash: f.hitFlash, alpha: alphaOverride, isShadow: (key === "hero_shadow")
        });
      };
    }

    // Вставляем HD-Колизей вместо старого процедурного задника Колизея 1 на 1!
    var origDrawColi = A.drawScene;
    if (origDrawColi) {
      A.drawScene = function() {
        var bgImg = H.getBg("bg_coliseum");
        var cv = document.getElementById("ad2-canvas");
        if (!bgImg || !cv) return origDrawColi.call(this);
        var ctx = cv.getContext("2d");
        var W = cv.width, Hh = cv.height, st = this.st;

        ctx.save();
        if (st.zoom > 1.005) {
          ctx.translate(W / 2, Hh / 2);
          ctx.scale(st.zoom, st.zoom);
          ctx.translate(-st.camX, -st.camY);
        }
        if (st.shake > 0) {
          ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
        }

        // HD-арена Колизея Сеула с сияющим рунным полом
        var sc = Math.max(W / bgImg.naturalWidth, Hh / bgImg.naturalHeight);
        var dw = bgImg.naturalWidth * sc, dh = bgImg.naturalHeight * sc;
        ctx.drawImage(bgImg, (W - dw) / 2, (Hh - dh) * 0.62, dw, dh);

        (st.ambient || []).forEach(function(am) {
          ctx.globalAlpha = am.a; ctx.fillStyle = am.col;
          ctx.fillRect(am.x, am.y, am.sz, am.sz);
        });
        ctx.globalAlpha = 1;

        if (st.dimAlpha > 0) {
          ctx.fillStyle = "rgba(2,6,23," + st.dimAlpha.toFixed(2) + ")";
          ctx.fillRect(0, 0, W, Hh);
        }

        var self = this;
        st.fighters.forEach(function(f) {
          (f.afterimages || []).forEach(function(ai) {
            self.drawSkeletalFighter(ctx, Object.assign({}, f, { x: ai.x, y: ai.y }), ai.alpha * 0.45);
          });
        });
        st.fighters.forEach(function(f) { self.drawSkeletalFighter(ctx, f); });

        (st.projectiles || []).forEach(function(pj) {
          var px = pj.x + (pj.tx - pj.x) * pj.prog, py = pj.y + (pj.ty - pj.y) * pj.prog;
          ctx.save(); ctx.shadowColor = pj.col; ctx.shadowBlur = 12;
          ctx.fillStyle = pj.col; ctx.beginPath(); ctx.arc(px, py, pj.big ? 9 : 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(px, py, pj.big ? 4 : 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        (st.slashes || []).forEach(function(sl) {
          ctx.save(); ctx.translate(sl.x, sl.y); ctx.scale(sl.dir, 1); ctx.rotate(sl.ang);
          ctx.globalAlpha = Math.max(0, sl.life); ctx.shadowColor = sl.col; ctx.shadowBlur = 14;
          ctx.strokeStyle = sl.col; ctx.lineWidth = 6 * sl.life; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(-10, 0, sl.r, -1.1, 1.05); ctx.stroke();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.2 * sl.life;
          ctx.beginPath(); ctx.arc(-10, 0, sl.r, -0.85, 0.85); ctx.stroke();
          ctx.restore();
        });
        (st.waves || []).forEach(function(wv) {
          ctx.globalAlpha = Math.max(0, wv.life * 0.75);
          ctx.strokeStyle = wv.col; ctx.lineWidth = 3.5 * wv.life;
          ctx.beginPath(); ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2); ctx.stroke();
        });
        (st.particles || []).forEach(function(pt) {
          ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.col;
          ctx.fillRect(pt.x, pt.y, pt.sz, pt.sz);
        });
        ctx.globalAlpha = 1;
        if (st.bannerTimer > 0 && st.bannerTxt) {
          ctx.fillStyle = "rgba(88,28,135,0.92)"; ctx.fillRect(10, 8, W - 20, 24);
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.6; ctx.strokeRect(10, 8, W - 20, 24);
          ctx.fillStyle = "#fef08a"; ctx.font = "900 10.5px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(st.bannerTxt.slice(0, 44), W / 2, 23);
        }
        (st.pops || []).forEach(function(po) {
          ctx.globalAlpha = Math.max(0, po.life);
          ctx.font = po.big ? "900 14px sans-serif" : "900 11.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#000"; ctx.fillText(po.text, po.x + 1, po.y + 1);
          ctx.fillStyle = po.col; ctx.fillText(po.text, po.x, po.y);
        });
        ctx.globalAlpha = 1;
        ctx.restore();

        if (st.koFlash > 0) {
          ctx.fillStyle = "rgba(255,255,255," + (st.koFlash * 0.55).toFixed(2) + ")";
          ctx.fillRect(0, 0, W, Hh);
        }
        (st.bubbles || []).forEach(function(b) {
          var f = st.fighters[b.side]; if (!f) return;
          ctx.save(); ctx.globalAlpha = Math.min(1, b.life * 1.4); ctx.font = "800 9.5px sans-serif";
          var tw = Math.min(138, ctx.measureText(b.text).width + 14);
          var bx = Math.max(6, Math.min(W - tw - 6, f.x - tw / 2));
          var by = Math.max(36, f.y - 104);
          ctx.fillStyle = "rgba(15,23,42,0.92)"; ctx.beginPath(); ctx.roundRect(bx, by, tw, 20, 6); ctx.fill();
          ctx.strokeStyle = b.side === 0 ? "#38bdf8" : "#fb7185"; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.fillStyle = "#f8fafc"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(b.text.slice(0, 26), bx + tw / 2, by + 10);
          ctx.restore();
        });
      };
    }
  }

  // Версия v1.7.6
  if (SL.core && SL.core.state) {
    var origMig176 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig176.call(this, raw);
      if (s) s.version = "1.7.6";
      return s;
    };
    SL.core.state.VERSION = "1.7.6";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle176 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle176.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.6 • 52 HD-Спрайта Монстров, Монархов и Статистов + 12 Пещерных Арен с Полом"
      );
    };
  }
})();
