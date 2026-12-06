window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 5 • ЭТАП 5.2 (v1.7.1): СКЕЛЕТНЫЕ 60FPS МОДЕЛЬКИ ГЕРОЯ, ОТРЯДА И PVP-ОХОТНИКОВ
// - Герой: автоматический облик под надетое оружие (меч/кинжалы/посох/лук/копьё/щит/топор),
//   броню, ранг, тёмную ауру Тени, Духовного Компаньона (Стенд), Трансформацию и Клонов!
// - Отряд (до 7 напарников): 2.5D-строй Авангард/Тыл со скелетными модельками всех 7 классов,
//   22 именными скинами (S/S+ титаны и канонические герои), полосками ОЗ и «🩸 При смерти».
// - Враги-люди (Арена, Турнир 32, PvP, Банды, Бизнес, Ассоциация, Тюрьма, Предатели, Сон Джин-Ву):
//   живые скелетные соперники с аурами, именными скинами и оружием!
// ==========================================
SL.core.combatModels171 = {
  // Дополнительные 10 именных скинов поверх 12 S/S+ из arena_duel2_pro_v163.js = 22 именных скина!
  EXTRA_NAMED_SKINS: {
    kr_jinwoo: {
      scale: 1.08, auraCol: "#a855f7", isShadowMonarch: true, forcedRole: "assassin",
      pal: { armor: "#0f172a", armorHi: "#1e1b4b", cloth: "#020617", cape: "#09061a", trim: "#a855f7", hair: "#020617", eye: "#c084fc", blade: "#e9d5ff", edge: "#a855f7", skin: "#f5d7b5" }
    },
    hw_siddharth: {
      scale: 1.06, auraCol: "#fb923c",
      pal: { armor: "#7c2d12", armorHi: "#ea580c", cloth: "#431407", cape: "#9a3412", trim: "#fde047", hair: "#1e293b", eye: "#fde047", blade: "#fef3c7", edge: "#f97316", skin: "#c68b59" }
    },
    hw_antoine: {
      scale: 1.04, auraCol: "#38bdf8",
      pal: { armor: "#e2e8f0", armorHi: "#ffffff", cloth: "#1e3a8a", cape: "#2563eb", trim: "#fde047", hair: "#f8fafc", eye: "#38bdf8", blade: "#fef9c3", edge: "#38bdf8", skin: "#d9a06c" }
    },
    hw_lennart: {
      scale: 1.04, auraCol: "#94a3b8",
      pal: { armor: "#1e293b", armorHi: "#475569", cloth: "#0f172a", cape: "#334155", trim: "#38bdf8", hair: "#cbd5e1", eye: "#38bdf8", blade: "#f1f5f9", edge: "#38bdf8", skin: "#f5cfa0" }
    },
    kr_a_1: { // У Джин Чхоль (Надзор)
      scale: 1.03, auraCol: "#38bdf8",
      pal: { armor: "#1e293b", armorHi: "#334155", cloth: "#0f172a", cape: "#1e3a8a", trim: "#93c5fd", hair: "#92400e", eye: "#38bdf8", blade: "#e2e8f0", edge: "#38bdf8", skin: "#f3c79b" }
    },
    kr_d_1: { // Ю Джин Хо (золотая дорогая броня!)
      scale: 0.96, auraCol: "#facc15",
      pal: { armor: "#b45309", armorHi: "#f59e0b", cloth: "#78350f", cape: "#1d4ed8", trim: "#fef08a", hair: "#451a03", eye: "#38bdf8", blade: "#fef08a", edge: "#facc15", skin: "#f8d4b0" }
    },
    kr_c_1: { // Сон Чи Ёль (Мастер огня и меча)
      scale: 1.0, auraCol: "#f97316",
      pal: { armor: "#7f1d1d", armorHi: "#b91c1c", cloth: "#450a0a", cape: "#9a3412", trim: "#fbbf24", hair: "#cbd5e1", eye: "#fb923c", blade: "#fef3c7", edge: "#f97316", skin: "#ecc399" }
    },
    kr_e_1: { // Ли Джу Хи (Целительница)
      scale: 0.94, auraCol: "#4ade80",
      pal: { armor: "#f1f5f9", armorHi: "#ffffff", cloth: "#065f46", cape: "#10b981", trim: "#fde047", hair: "#c2410c", eye: "#4ade80", blade: "#ecfdf5", edge: "#4ade80", skin: "#fce0c1" }
    },
    kr_s_8: { // Мин Бён Гу (S-Целитель)
      scale: 1.0, auraCol: "#6ee7b7",
      pal: { armor: "#ecfdf5", armorHi: "#ffffff", cloth: "#047857", cape: "#059669", trim: "#fde047", hair: "#1e293b", eye: "#34d399", blade: "#fef9c3", edge: "#34d399", skin: "#f5cfa0" }
    },
    kr_b_1: { // Кан Тхэ Шик (Инспектор-ассасин)
      scale: 1.0, auraCol: "#c084fc",
      pal: { armor: "#312e81", armorHi: "#4c1d95", cloth: "#1e1b4b", cape: "#1e1b4b", trim: "#e879f9", hair: "#6b21a8", eye: "#f43f5e", blade: "#e9d5ff", edge: "#c084fc", skin: "#f5d7b5" }
    }
  },

  getNamedSkin: function(id, name) {
    if (id && this.EXTRA_NAMED_SKINS[id]) return this.EXTRA_NAMED_SKINS[id];
    var a = SL.core.arenaDuel162;
    if (id && a && a.NAMED_SKINS_163 && a.NAMED_SKINS_163[id]) return a.NAMED_SKINS_163[id];
    if (name && /джин-ву|джин ву|jinwoo/i.test(name)) return this.EXTRA_NAMED_SKINS.kr_jinwoo;
    return null;
  },

  getRankColor: function(rk) {
    var m = { E: "#94a3b8", D: "#34d399", C: "#38bdf8", B: "#818cf8", A: "#f43f5e", S: "#facc15", "S+": "#fb923c", SS: "#c084fc" };
    return m[rk] || "#38bdf8";
  },

  // === ОПРЕДЕЛЕНИЕ КЛАССА И ВИЗУАЛЬНОГО ОРУЖИЯ ГЕРОЯ ПО ЭКИПИРОВКЕ И СТАТАМ ===
  detectHeroVisual: function(s, c) {
    var w = SL.core.state.getWeapon ? SL.core.state.getWeapon() : null;
    var a = SL.core.state.getArmor ? SL.core.state.getArmor() : null;
    var wName = ((w && w.name) || "").toLowerCase() + " " + ((w && w.kind) || "").toLowerCase();
    var aName = ((a && a.name) || "").toLowerCase() + " " + ((a && a.kind) || "").toLowerCase();

    var role = "fighter";
    var weaponStyle = "sword";
    if (/посох|жезл|сфера|скипетр|гримуар/.test(wName)) {
      role = "mage"; weaponStyle = "staff";
    } else if (/лук/.test(wName)) {
      role = "ranger"; weaponStyle = "bow";
    } else if (/копь|алебард|трезубец/.test(wName)) {
      role = "scout"; weaponStyle = "spear";
    } else if (/кинжал|клык|жало|когт|танто|заточк/.test(wName)) {
      role = "assassin"; weaponStyle = "daggers";
    } else if (/секир|топор|молот|дубин/.test(wName)) {
      role = "fighter"; weaponStyle = "axe";
    } else if (/щит|голиаф|латы|панцирь|тяжёл/.test(aName) && (s.stats.vit >= s.stats.str)) {
      role = "tank"; weaponStyle = "shield";
    } else {
      // Фоллбэк по доминирующей характеристике
      var st = s.stats || {};
      if ((st.int || 0) >= Math.max(st.str || 0, st.agi || 0) + 6) { role = "mage"; weaponStyle = "staff"; }
      else if ((st.agi || 0) >= (st.str || 0) + 6) { role = "assassin"; weaponStyle = "daggers"; }
      else if ((st.vit || 0) >= (st.str || 0) + 8) { role = "tank"; weaponStyle = "shield"; }
    }

    // Проверка на хилера по преобладанию хил-навыков
    var eqSk = (s.equippedSkills || []).map(function(id) { return SL.core.state.findSkill(id); }).filter(Boolean);
    var healCnt = eqSk.filter(function(sk) { return sk.classKey === "healer"; }).length;
    if (healCnt >= 2 && role === "mage") role = "healer";

    var hasShadow = (s.ownedSkills || []).some(function(id) { return id.indexOf("shadow_") === 0; }) || (s.karma || 0) <= -30;
    var rk = s.rank || "E";
    var rkCol = this.getRankColor(rk);

    // Палитра героя зависит от кармы/тени, ранга брони и активной трансформации
    var pal;
    if (hasShadow) {
      pal = { armor: "#14102b", armorHi: "#3b1764", cloth: "#090617", cape: "#1e0b36", trim: "#c084fc", hair: "#0f172a", eye: "#c084fc", blade: "#e9d5ff", edge: "#a855f7", skin: "#f5cfa0" };
    } else if (role === "healer") {
      pal = { armor: "#e2e8f0", armorHi: "#ffffff", cloth: "#1e3a8a", cape: "#2563eb", trim: "#fde047", hair: "#fde047", eye: "#38bdf8", blade: "#fef9c3", edge: "#fde047", skin: "#f5cfa0" };
    } else if (role === "mage") {
      pal = { armor: "#0c4a6e", armorHi: "#0284c7", cloth: "#082f49", cape: "#1d4ed8", trim: "#fde047", hair: "#e0f2fe", eye: "#38bdf8", blade: "#bae6fd", edge: "#38bdf8", skin: "#f5cfa0" };
    } else if (role === "ranger") {
      pal = { armor: "#064e3b", armorHi: "#059669", cloth: "#022c22", cape: "#047857", trim: "#6ee7b7", hair: "#fef3c7", eye: "#34d399", blade: "#d1fae5", edge: "#34d399", skin: "#f5cfa0" };
    } else if (role === "tank") {
      pal = { armor: "#334155", armorHi: "#64748b", cloth: "#1e293b", cape: "#1d4ed8", trim: "#facc15", hair: "#e2e8f0", eye: "#38bdf8", blade: "#e2e8f0", edge: "#fde047", skin: "#f5cfa0" };
    } else {
      pal = { armor: "#1e3a8a", armorHi: "#3b82f6", cloth: "#0f172a", cape: "#1d4ed8", trim: "#93c5fd", hair: "#0f172a", eye: "#38bdf8", blade: "#f8fafc", edge: rkCol, skin: "#f5cfa0" };
    }

    // Если активна Трансформация из mythic_stands_forms.js — меняем ауру!
    var formAura = null;
    if (c && c.sf && c.sf.form && c.sf.form.turns > 0) {
      formAura = "#fde047";
      pal.edge = "#fde047";
    }

    return {
      roleKey: role,
      weaponStyle: weaponStyle,
      rank: rk,
      pal: pal,
      auraCol: formAura || (hasShadow ? "#a855f7" : rkCol),
      isShadow: hasShadow
    };
  },

  // === ПРОВЕРКА: ЯВЛЯЕТСЯ ЛИ ВРАГ ЧЕЛОВЕКОМ/ОХОТНИКОМ (PVP, АРЕНА, БАНДЫ, АССОЦИАЦИЯ, ТЮРЬМА, ДЖИН-ВУ) ===
  isHumanEnemy: function(s, c, e) {
    if (!c || !e) return false;
    var humanModes = {
      guild_arena: true, guild_tourney: true, hunter_duel: true,
      hunter_kill: true, jinwoo_story_duel: true, guild_war: true
    };
    if (humanModes[c.mode]) return true;
    if (c.hunterId || e.isJinWoo || e.isFinalJinWoo) return true;
    if (c.isPrisonFight || c.isAssocBattle || c.isBetrayalFight || c.isBounty130) return true;
    var g = s ? s.currentGate : null;
    if (g && (g.isBizDefense || g.isGangWar || g.isGuildSiege || g.isAssocBattle || g.isGangGateAmbush || g.isGangMapEvent || g.isPrisonFight)) return true;
    // Проверка по имени (бандиты, наёмники, инспекторы, охранники, рейдеры, охотники)
    var nm = String(e.name || "").toLowerCase();
    if (/джин-ву|охотник|инспектор|бандит|налётчик|вышибал|главар|наёмник|киллер|ренегат|беглец|синдикат|охранник|надзирател|заключён|предател|бойц/.test(nm) && !/монстр|орк|гоблин|дракон|паук|мурав|демон|рыцар/.test(nm)) {
      return true;
    }
    return false;
  },

  inferHumanEnemyProfile: function(s, c, e) {
    var hObj = null;
    if (c.hunterId && SL.core.world && SL.core.world.getHunterById) {
      hObj = SL.core.world.getHunterById(c.hunterId);
    } else if ((e.isJinWoo || e.isFinalJinWoo || /джин-ву/i.test(e.name || "")) && SL.core.world && SL.core.world.getHunterById) {
      hObj = SL.core.world.getHunterById("kr_jinwoo");
    }
    var id = hObj ? hObj.id : (e.id || "");
    var name = hObj ? hObj.name : (e.name || "Соперник");
    var skin = this.getNamedSkin(id, name);

    var role = (skin && skin.forcedRole) ? skin.forcedRole : (hObj && hObj.roleKey ? hObj.roleKey : null);
    if (!role) {
      var rStr = ((hObj && hObj.role) || name || "").toLowerCase();
      if (/танк|щит|гигант|громил|титан/.test(rStr)) role = "tank";
      else if (/цел|лекар|паладин/.test(rStr)) role = "healer";
      else if (/маг|колд|барьер|призыв/.test(rStr)) role = "mage";
      else if (/ассас|убийц|киллер|кинжал|мечниц|катана|тенев/.test(rStr)) role = "assassin";
      else if (/стрел|снайп|лучн/.test(rStr)) role = "ranger";
      else if (/развед|копь/.test(rStr)) role = "scout";
      else role = "fighter";
    }

    var pal;
    if (skin && skin.pal) {
      pal = Object.assign({}, skin.pal);
    } else if (SL.core.arenaDuel162 && SL.core.arenaDuel162.getFighterPalette) {
      pal = SL.core.arenaDuel162.getFighterPalette({ roleKey: role }, 1);
    } else {
      pal = { armor: "#7f1d1d", armorHi: "#dc2626", cloth: "#450a0a", cape: "#991b1b", trim: "#fca5a5", hair: "#1e293b", eye: "#fb7185", blade: "#fef08a", edge: "#f97316", skin: "#f1c493" };
    }

    return {
      id: id,
      name: name,
      roleKey: role,
      rank: (hObj && (hObj.officialRank || hObj.rank)) || e.rank || "C",
      pal: pal,
      scale: (skin && skin.scale) ? skin.scale : 1.0,
      auraCol: (skin && skin.auraCol) ? skin.auraCol : this.getRankColor(e.rank || "C"),
      isShadowMonarch: !!(skin && skin.isShadowMonarch)
    };
  },

  getAllyProfile: function(m) {
    var skin = this.getNamedSkin(m.id, m.name);
    var role = m.roleKey || "fighter";
    var pal;
    if (skin && skin.pal) {
      pal = Object.assign({}, skin.pal);
    } else if (SL.core.arenaDuel162 && SL.core.arenaDuel162.getFighterPalette) {
      pal = SL.core.arenaDuel162.getFighterPalette({ roleKey: role }, 0);
    } else {
      pal = { armor: "#1e3a8a", armorHi: "#3b82f6", cloth: "#172554", cape: "#1d4ed8", trim: "#93c5fd", hair: "#f8fafc", eye: "#38bdf8", blade: "#e2e8f0", edge: "#38bdf8", skin: "#f5cfa0" };
    }
    return {
      roleKey: role,
      rank: m.rank || "C",
      pal: pal,
      scale: (skin && skin.scale) ? skin.scale : 1.0,
      auraCol: (skin && skin.auraCol) ? skin.auraCol : this.getRankColor(m.rank || "C")
    };
  },

  // === УНИВЕРСАЛЬНАЯ СКЕЛЕТНАЯ 60FPS МОДЕЛЬКА (ГЕРОЙ / ОТРЯД / PVP-ОХОТНИК) ===
  drawSkeletalUnit: function(ctx, cfg) {
    // cfg: { x, y, scale, facing, roleKey, weaponStyle, rank, pal, auraCol, label, hpPct, t,
    //        selected, shield, charging, dying, isEnemy, isShadow, anim, animProg, hitFlash, alpha }
    var t = cfg.t || 0;
    var pal = cfg.pal;
    var sc = cfg.scale || 1.0;
    var role = cfg.roleKey || "fighter";
    var wStyle = cfg.weaponStyle || (role === "tank" ? "shield" : (role === "mage" || role === "healer" ? "staff" : (role === "ranger" ? "bow" : (role === "assassin" ? "daggers" : (role === "scout" ? "spear" : "sword")))));
    var rkCol = cfg.auraCol || this.getRankColor(cfg.rank || "C");
    var phaseOff = (cfg.x || 0) * 0.04 + (cfg.facing > 0 ? 0 : 2.1);
    var br = Math.sin(t * 3.6 + phaseOff) * 1.4;
    var p = Math.max(0, Math.min(1, cfg.animProg || 0));

    var bodyLean = 0, bodyY = 0, koAngle = 0;
    var rArmAng = -0.32 + Math.sin(t * 3.6 + phaseOff) * 0.06;
    var rForeAng = -0.34;
    var lArmAng = 0.30 - Math.sin(t * 3.6 + phaseOff) * 0.05;
    var legF = 0.14, legB = -0.18;

    if (cfg.dying) {
      // Раненый союзник на коленях!
      bodyLean = 0.42; bodyY = 12; legF = 0.9; legB = -0.7; rArmAng = 0.7; lArmAng = 0.8;
    } else if (cfg.anim === "dash") {
      bodyLean = 0.28; legF = 0.55; legB = -0.6; rArmAng = -1.15; lArmAng = 0.7;
    } else if (cfg.anim === "strike") {
      bodyLean = 0.22 - p * 0.1; rArmAng = -1.85 + p * 3.0; rForeAng = -0.3 + p * 0.45; legF = 0.4; legB = -0.45;
    } else if (cfg.anim === "cast") {
      bodyLean = -0.08; rArmAng = -1.35 + Math.sin(p * Math.PI) * 0.45; lArmAng = -0.85;
    } else if (cfg.anim === "parry") {
      bodyLean = -0.12; rArmAng = -0.95; lArmAng = -0.75; legF = 0.3; legB = -0.35;
    } else if (cfg.anim === "hit") {
      bodyLean = -0.26 * Math.sin(p * Math.PI); rArmAng = 0.45; lArmAng = 0.55;
    } else if (cfg.anim === "ko") {
      koAngle = -1.45 * p; bodyY = p * 14;
    }

    ctx.save();
    if (cfg.alpha !== undefined) ctx.globalAlpha = cfg.alpha;
    ctx.translate(cfg.x, cfg.y + bodyY * sc);

    // 1. Нижние эффекты на полу (выбор цели, аура, тень, заряд ульты)
    if (cfg.selected) {
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 3 * sc, 21 * sc, 7 * sc, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (cfg.charging) {
      var cp = 22 + Math.sin(t * 9) * 5;
      var cg = ctx.createRadialGradient(0, -28 * sc, 3, 0, -28 * sc, cp * sc);
      cg.addColorStop(0, "rgba(244,63,94,0.62)"); cg.addColorStop(1, "rgba(244,63,94,0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, -28 * sc, cp * sc, 0, Math.PI * 2); ctx.fill();
    }
    if (cfg.alpha === undefined && cfg.anim !== "ko") {
      var aRad = (cfg.isShadow ? 24 : 18) * sc + Math.sin(t * 4.5 + phaseOff) * 2.2;
      var ag = ctx.createRadialGradient(0, 2 * sc, 2, 0, 2 * sc, aRad);
      ag.addColorStop(0, rkCol + (cfg.isShadow ? "88" : "55"));
      ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.ellipse(0, 2 * sc, aRad, aRad * 0.34, 0, 0, Math.PI * 2); ctx.fill();

      // Тёмное пламя Монарха Теней вокруг Сон Джин-Ву / Теневого Игрока!
      if (cfg.isShadow) {
        for (var sf = 0; sf < 4; sf++) {
          var sfx = Math.sin(t * 4 + sf * 1.6) * 14 * sc;
          var sfy = -((t * 28 + sf * 17) % (56 * sc));
          ctx.fillStyle = "rgba(168,85,247,0.48)";
          ctx.beginPath(); ctx.arc(sfx, sfy, 2.6 * sc, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.fillStyle = "rgba(0,0,0,0.56)";
      ctx.beginPath(); ctx.ellipse(0, 3 * sc, 14 * sc, 4.8 * sc, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Скелет модельки в системе координат масштаба sc и направления facing
    ctx.save();
    ctx.scale(cfg.facing * sc, sc);
    ctx.rotate(koAngle);

    // Плащ
    var capeW = Math.sin(t * 5.8 + phaseOff) * 4.5 + (cfg.anim === "dash" ? -11 : 0);
    ctx.fillStyle = pal.cape;
    ctx.beginPath();
    ctx.moveTo(-4, -50 + br);
    ctx.quadraticCurveTo(-17 + capeW * 0.4, -33, -21 + capeW, -9);
    ctx.lineTo(-8 + capeW * 0.5, -11);
    ctx.lineTo(2, -46 + br);
    ctx.closePath(); ctx.fill();

    // Ноги
    function drawLeg(hx, hy, ang, dark) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      ctx.fillStyle = dark ? "#0f172a" : "#1e293b";
      ctx.beginPath(); ctx.roundRect(-3.8, 0, 7.6, 15, 3); ctx.fill();
      ctx.fillStyle = dark ? pal.cloth : pal.armor;
      ctx.beginPath(); ctx.roundRect(-4.2, 13, 8.4, 14, 3); ctx.fill();
      ctx.fillStyle = pal.trim; ctx.fillRect(-3.2, 13, 6.4, 1.8);
      ctx.fillStyle = dark ? pal.cloth : pal.armorHi;
      ctx.beginPath(); ctx.roundRect(-3.8, 25, 11, 4.6, 2); ctx.fill();
      ctx.restore();
    }
    drawLeg(-3.5, -29 + br * 0.5, legB, true);

    // Дальняя рука (2-й кинжал у Ассасина)
    ctx.save();
    ctx.translate(-5, -48 + br);
    ctx.rotate(lArmAng + bodyLean);
    ctx.fillStyle = pal.cloth;
    ctx.beginPath(); ctx.roundRect(-3.2, 0, 6.4, 19, 3); ctx.fill();
    if (wStyle === "daggers") {
      ctx.fillStyle = pal.edge;
      ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(14, 23); ctx.lineTo(3, 20); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    drawLeg(3.5, -29 + br * 0.5, legF, false);

    // Торс + Кираса + Пояс
    ctx.save();
    ctx.translate(0, -29 + br);
    ctx.rotate(bodyLean);

    var tg = ctx.createLinearGradient(-9, -24, 9, 0);
    tg.addColorStop(0, pal.armor); tg.addColorStop(0.55, pal.armorHi); tg.addColorStop(1, pal.armor);
    ctx.fillStyle = (cfg.hitFlash > 0.35) ? "#ffffff" : tg;
    ctx.beginPath(); ctx.moveTo(-9.5, -24); ctx.lineTo(9.5, -24); ctx.lineTo(6.8, 0); ctx.lineTo(-6.8, 0); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.1; ctx.stroke();

    ctx.fillStyle = "#f59e0b"; ctx.fillRect(-7.5, -5, 15, 3.6);
    ctx.fillStyle = "#fde047"; ctx.fillRect(-2, -5.8, 4, 5.2);

    ctx.fillStyle = pal.armorHi;
    ctx.beginPath(); ctx.ellipse(8.5, -21, 6, 4.4, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.1; ctx.stroke();

    // Голова + Шлем / Причёска / Глаз
    ctx.fillStyle = pal.skin;
    ctx.beginPath(); ctx.arc(1, -33, 7.8, 0, Math.PI * 2); ctx.fill();

    if (role === "tank") {
      ctx.fillStyle = pal.armorHi;
      ctx.beginPath(); ctx.arc(1, -34, 8.6, Math.PI, Math.PI * 2); ctx.lineTo(8.5, -29); ctx.lineTo(-6.5, -29); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-4, -39); ctx.lineTo(-8.5, -47); ctx.moveTo(5, -39); ctx.lineTo(9.5, -47); ctx.stroke();
    } else if (role === "mage") {
      ctx.fillStyle = pal.armor;
      ctx.beginPath(); ctx.moveTo(-9.5, -37); ctx.lineTo(11.5, -37); ctx.lineTo(0, -50); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (role === "ranger" || (role === "assassin" && !cfg.isShadow)) {
      ctx.fillStyle = pal.armor;
      ctx.beginPath(); ctx.moveTo(-8.5, -31); ctx.quadraticCurveTo(0, -45, 9.5, -34); ctx.lineTo(-4, -28); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = pal.hair;
      ctx.beginPath();
      ctx.moveTo(-7.5, -33); ctx.lineTo(-9.5, -41); ctx.lineTo(-3, -39.5); ctx.lineTo(1, -45);
      ctx.lineTo(5.5, -39.5); ctx.lineTo(10.5, -41); ctx.lineTo(8.5, -34); ctx.closePath(); ctx.fill();
    }
    if (role === "healer") {
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(1, -44, 8.5, 2.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = pal.eye;
    ctx.fillRect(3.2, -34.5, 3.8, 2);

    // Передняя рука + Оружие
    ctx.save();
    ctx.translate(5.5, -20);
    ctx.rotate(rArmAng);
    ctx.fillStyle = pal.armorHi;
    ctx.beginPath(); ctx.roundRect(-3.2, 0, 6.4, 12, 2.5); ctx.fill();
    ctx.translate(0, 11);
    ctx.rotate(rForeAng);
    ctx.fillStyle = pal.trim;
    ctx.beginPath(); ctx.roundRect(-2.8, 0, 5.6, 10, 2); ctx.fill();
    ctx.translate(0, 9.5);

    if (wStyle === "shield") {
      ctx.fillStyle = pal.armorHi; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-2, -15); ctx.lineTo(13, -11); ctx.lineTo(11, 15); ctx.lineTo(3, 20); ctx.lineTo(-3, 13); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = rkCol; ctx.beginPath(); ctx.arc(4.5, 2, 3.6, 0, Math.PI * 2); ctx.fill();
    } else if (wStyle === "staff") {
      ctx.strokeStyle = "#b45309"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -30); ctx.stroke();
      ctx.shadowColor = pal.edge; ctx.shadowBlur = 9;
      ctx.fillStyle = pal.edge; ctx.beginPath(); ctx.arc(0, -34, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-1.4, -35.5, 2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    } else if (wStyle === "bow") {
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(-5, 0, 18, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(2, 16); ctx.stroke();
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(20, 0); ctx.stroke();
    } else if (wStyle === "daggers") {
      ctx.shadowColor = pal.edge; ctx.shadowBlur = 8;
      ctx.fillStyle = pal.blade;
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(21, -7.5); ctx.lineTo(17, 2); ctx.lineTo(-1, 2.8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (wStyle === "spear") {
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(28, 0); ctx.stroke();
      ctx.fillStyle = pal.edge;
      ctx.beginPath(); ctx.moveTo(26, -4.5); ctx.lineTo(39, 0); ctx.lineTo(26, 4.5); ctx.closePath(); ctx.fill();
    } else if (wStyle === "axe") {
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(26, 0); ctx.stroke();
      ctx.fillStyle = pal.blade; ctx.strokeStyle = pal.edge; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(16, -2); ctx.quadraticCurveTo(26, -15, 31, -3); ctx.quadraticCurveTo(28, 12, 16, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.shadowColor = pal.edge; ctx.shadowBlur = 8;
      ctx.fillStyle = pal.blade;
      ctx.beginPath(); ctx.moveTo(0, -3.2); ctx.lineTo(33, -4.6); ctx.lineTo(40, 0); ctx.lineTo(33, 3.8); ctx.lineTo(0, 3.2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(-2, -6.5, 3.6, 13);
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // Сияющий щит-купол
    if (cfg.shield && cfg.anim !== "ko") {
      ctx.strokeStyle = "rgba(56,189,248,0.72)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(2, -16, 19, 32, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore(); // end torso
    ctx.restore(); // end skeletal scale

    // 3. Полоска ОЗ, статус 🩸 При смерти и подпись имени (без зеркалирования!)
    if (cfg.alpha === undefined) {
      if (typeof cfg.hpPct === "number") {
        var bw = 30 * sc;
        ctx.fillStyle = "rgba(2,6,23,0.88)";
        ctx.fillRect(-bw / 2, 7 * sc, bw, 4);
        ctx.fillStyle = cfg.dying ? "#f43f5e" : (cfg.isEnemy ? "#fb7185" : (cfg.hpPct <= 30 ? "#f59e0b" : "#4ade80"));
        ctx.fillRect(-bw / 2, 7 * sc, bw * Math.max(0, Math.min(1, cfg.hpPct / 100)), 4);
      }
      if (cfg.dying) {
        var blink = Math.floor(t * 4) % 2 === 0;
        ctx.font = "900 9px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = blink ? "#fde047" : "#fb7185";
        ctx.fillText("🩸 СПАСИ!", 0, -58 * sc);
      } else if (cfg.label) {
        ctx.font = "800 8.5px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = "#000"; ctx.fillText(cfg.label, 0.8, -76 * sc + 0.8);
        ctx.fillStyle = cfg.selected ? "#fde047" : "#f1f5f9";
        ctx.fillText(cfg.label, 0, -76 * sc);
      }
    }

    ctx.restore();
  },

  // === ОТРИСОВКА ПАРЯЩЕГО ДУХОВНОГО КОМПАНЬОНА (СТЕНДА) ЗА СПИНОЙ ГЕРОЯ ===
  drawStandAuraBehindHero: function(ctx, x, y, standObj, t) {
    if (!standObj) return;
    var bob = Math.sin(t * 3.2) * 5;
    var colMap = {
      stand_star_breaker: "#c084fc",
      stand_golden_requiem: "#fde047",
      stand_crimson_prophet: "#f43f5e",
      stand_chronos: "#38bdf8"
    };
    var col = colMap[standObj.id] || "#c084fc";
    ctx.save();
    ctx.translate(x - 24, y - 46 + bob);
    ctx.globalAlpha = 0.52 + Math.sin(t * 5) * 0.12;
    var g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(standObj.ico || "👁", 0, 0);
    ctx.restore();
  }
};

// ==========================================
// ПОДКЛЮЧЕНИЕ СКЕЛЕТНЫХ МОДЕЛЕК В JRPG-СЦЕНУ (v1.7.1)
// ==========================================
(function() {
  var J = SL.core.combatJRPG;
  var M = SL.core.combatModels171;
  if (!J || !M) return;

  // Улучшаем drawStage: рисуем скелетных Героя, Отряд (до 7 бойцов), Стенд, Клонов и всех врагов-людей!
  J.drawStage = function(cv) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var th = this.getStageTheme(s, c);
    this._hitBoxes = [];

    // 1. Небо, декор и перспективный пол
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, th.sky1); sky.addColorStop(0.62, th.sky2); sky.addColorStop(1, th.floor2);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    if (th.id === "coliseum") {
      ctx.fillStyle = "rgba(30,41,59,0.58)";
      for (var k = 0; k < 7; k++) {
        ctx.fillRect(k * 56 - 4, 24, 15, 102);
        ctx.beginPath(); ctx.arc(k * 56 + 31, 46, 18, Math.PI, 0); ctx.fill();
      }
      var beam = Math.sin(this._t * 1.1) * 28;
      ctx.fillStyle = "rgba(56,189,248,0.06)";
      ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(120 + beam, H); ctx.lineTo(175 + beam, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(192,132,252,0.06)";
      ctx.beginPath(); ctx.moveTo(W - 45, 0); ctx.lineTo(W - 120 - beam, H); ctx.lineTo(W - 175 - beam, H); ctx.closePath(); ctx.fill();
    } else {
      var pg = ctx.createRadialGradient(W / 2, 72, 6, W / 2, 72, 78);
      pg.addColorStop(0, th.line + "3a"); pg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(W / 2, 72, 78, 50, 0, 0, Math.PI * 2); ctx.fill();
    }

    var fy = Math.round(H * 0.58);
    var fl = ctx.createLinearGradient(0, fy, 0, H);
    fl.addColorStop(0, th.floor1); fl.addColorStop(1, th.floor2);
    ctx.fillStyle = fl; ctx.fillRect(0, fy, W, H - fy);
    ctx.strokeStyle = th.line + "77"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();

    ctx.strokeStyle = "rgba(148,163,184,0.10)"; ctx.lineWidth = 1;
    for (var g = -4; g <= 4; g++) {
      ctx.beginPath(); ctx.moveTo(W / 2 + g * 30, fy); ctx.lineTo(W / 2 + g * 68, H); ctx.stroke();
    }

    // Рунный круг в центре арены
    ctx.strokeStyle = th.line + "44"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(W / 2, fy + 44, 72, 16, 0, 0, Math.PI * 2); ctx.stroke();

    this._ambient.forEach(function(a) {
      ctx.globalAlpha = a.a; ctx.fillStyle = th.part;
      ctx.fillRect(a.x, a.y, a.sz, a.sz);
    });
    ctx.globalAlpha = 1;

    // 2. ЛЕВАЯ СТОРОНА: СКЕЛЕТНЫЙ ОТРЯД (ДО 7 НАПАРНИКОВ) + ГЕРОЙ + СТЕНД + КЛОНЫ!
    var allies = (c.mode === "gate" && SL.core.combat.getSquad)
      ? SL.core.combat.getSquad().filter(function(m) { return m.alive !== false && !m.fled; })
      : [];
    var frontAllies = allies.filter(function(m) { return m.line === "vanguard" || m.roleKey === "tank" || m.roleKey === "fighter"; });
    var rearAllies = allies.filter(function(m) { return frontAllies.indexOf(m) === -1; });

    var drawQueue = [];
    var self = this;

    // Тыл отряда (маги, стрелки, целители — масштаб 0.62)
    rearAllies.slice(0, 4).forEach(function(m, idx) {
      var rx = 28 + (idx % 2) * 24;
      var ry = fy + 22 + idx * 17;
      var prof = M.getAllyProfile(m);
      drawQueue.push({
        y: ry,
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: rx, y: ry, scale: 0.60 * prof.scale, facing: 1,
            roleKey: prof.roleKey, rank: prof.rank, pal: prof.pal, auraCol: prof.auraCol,
            label: m.name.split(" ")[0], hpPct: Math.round((m.hp / Math.max(1, m.maxHp)) * 100),
            t: self._t, dying: m.dyingTurns > 0
          });
        }
      });
      self._hitBoxes.push({ kind: "ally", id: m.id, x: rx, y: ry - 18, r: 22, dying: m.dyingTurns > 0 });
    });

    // Авангард отряда (танки, бойцы — масштаб 0.68)
    frontAllies.slice(0, 4).forEach(function(m, idx) {
      var fx = 76 + (idx % 2) * 20;
      var fyP = fy + 26 + idx * 18;
      var prof = M.getAllyProfile(m);
      drawQueue.push({
        y: fyP,
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: fx, y: fyP, scale: 0.67 * prof.scale, facing: 1,
            roleKey: prof.roleKey, rank: prof.rank, pal: prof.pal, auraCol: prof.auraCol,
            label: m.name.split(" ")[0], hpPct: Math.round((m.hp / Math.max(1, m.maxHp)) * 100),
            t: self._t, dying: m.dyingTurns > 0
          });
        }
      });
      self._hitBoxes.push({ kind: "ally", id: m.id, x: fx, y: fyP - 20, r: 24, dying: m.dyingTurns > 0 });
    });

    // Сам Герой (крупная скелетная моделька 0.88x!) + Духовный Компаньон + Клоны
    var hVis = M.detectHeroVisual(s, c);
    var heroX = allies.length > 0 ? (c.playerLine === "rear" ? 62 : 122) : 102;
    var heroY = fy + 56;
    var heroHpP = Math.round((s.hp / Math.max(1, s.maxHp)) * 100);
    var heroShield = (c.shieldPct > 0 || c.guarding || (c.arcaneBarrier > 0));
    var standObj = (SL.core.standsForms && SL.core.standsForms.getEquippedStand) ? SL.core.standsForms.getEquippedStand(s) : null;
    var cloneCnt = (c.sf && c.sf.clones && c.sf.clones.count > 0 && c.sf.clones.hp > 0) ? Math.min(3, c.sf.clones.count) : 0;

    drawQueue.push({
      y: heroY,
      draw: function() {
        // Клоны Легиона (полупрозрачные копии чуть позади)
        for (var cl = 0; cl < cloneCnt; cl++) {
          M.drawSkeletalUnit(ctx, {
            x: heroX - 18 - cl * 11, y: heroY - 6 + cl * 5, scale: 0.72, facing: 1,
            roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
            auraCol: "#c084fc", t: self._t + cl, alpha: 0.42
          });
        }
        // Духовный Компаньон (Стенд)
        if (standObj) M.drawStandAuraBehindHero(ctx, heroX, heroY, standObj, self._t);
        // Герой
        M.drawSkeletalUnit(ctx, {
          x: heroX, y: heroY, scale: 0.88, facing: 1,
          roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
          auraCol: hVis.auraCol, label: s.name.split(" ")[0], hpPct: heroHpP,
          t: self._t, shield: heroShield, isShadow: hVis.isShadow,
          anim: c.guarding ? "parry" : "idle"
        });
      }
    });

    // 3. ПРАВАЯ СТОРОНА: ВРАГИ-ЛЮДИ (СКЕЛЕТНЫЕ МОДЕЛЬКИ!) ИЛИ МОНСТРЫ/СВИТА/ОРДА
    var sb = c.sb || null;
    var aliveMinions = (sb && Array.isArray(sb.minions)) ? sb.minions.filter(function(m) { return m.alive; }) : [];
    var tgtId = sb ? (sb.targetId || "boss") : "boss";

    if (M.isHumanEnemy(s, c, e) && !e.isHorde) {
      // Враг-охотник / PvP / Арена / Банда / Ассоциация / Сон Джин-Ву — СКЕЛЕТНАЯ МОДЕЛЬКА!
      var eProf = M.inferHumanEnemyProfile(s, c, e);
      var ex = 258, ey = fy + 56;
      var eHpP = Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100);
      drawQueue.push({
        y: ey,
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: ex, y: ey, scale: 0.90 * eProf.scale, facing: -1,
            roleKey: eProf.roleKey, rank: eProf.rank, pal: eProf.pal, auraCol: eProf.auraCol,
            label: eProf.name.split(" ")[0], hpPct: eHpP, t: self._t,
            isEnemy: true, selected: tgtId === "boss", charging: !!e.charging,
            shield: !!(sb && sb.bossShield > 0), isShadow: eProf.isShadowMonarch
          });
        }
      });
      self._hitBoxes.push({ kind: "enemy", id: "boss", x: ex, y: ey - 28, r: 34 });
    } else if (e.isHorde && (e.count || 1) > 1) {
      var visCnt = Math.min(6, e.count);
      var coords = [[248, fy + 20], [286, fy + 24], [318, fy + 34], [244, fy + 48], [282, fy + 56], [316, fy + 62]];
      for (var h = 0; h < visCnt; h++) {
        (function(hIdx) {
          var cp = coords[hIdx];
          drawQueue.push({
            y: cp[1],
            draw: function() {
              self.drawUnitToken(ctx, cp[0], cp[1], 0.76, "#7f1d1d", "#fb7185", "👹", hIdx === 0 ? ("×" + e.count) : "", null, { isEnemy: true, charging: e.charging && hIdx === 0 });
            }
          });
        })(h);
      }
    } else {
      // Босс + Свита (в Этапе 5.3 получат свои уникальные анимированные риги монстров и Монархов!)
      var backMin = aliveMinions.filter(function(m) { return m.role !== "tank"; });
      var frontMin = aliveMinions.filter(function(m) { return m.role === "tank"; });

      backMin.forEach(function(mn, idx) {
        var mx = 318 - idx * 10, my = fy + 24 + idx * 28;
        var mp = Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100);
        drawQueue.push({
          y: my,
          draw: function() {
            self.drawUnitToken(ctx, mx, my, 0.78, "#4c1d95", "#c084fc", mn.ico || "🧙", mn.roleLabel || mn.name.split(" ")[0], mp, { isEnemy: true, selected: tgtId === mn.id });
          }
        });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: mx, y: my - 14, r: 24 });
      });

      var bossX = aliveMinions.length ? 268 : 262, bossY = fy + 48;
      var bossSc = (c.isBoss || c.isMonarch) ? 1.24 : 1.04;
      var bossHpP = Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100);
      var bossIco = c.isMonarch ? "👑" : (c.isBoss ? "👹" : "⚔️");
      drawQueue.push({
        y: bossY,
        draw: function() {
          self.drawUnitToken(ctx, bossX, bossY, bossSc, "#7f1d1d", c.isBoss ? "#f59e0b" : "#f43f5e", bossIco, e.name.split(" ")[0], bossHpP, {
            isEnemy: true, selected: tgtId === "boss", charging: !!e.charging, shield: !!(sb && sb.bossShield > 0)
          });
        }
      });
      self._hitBoxes.push({ kind: "enemy", id: "boss", x: bossX, y: bossY - 20, r: 34 });

      frontMin.forEach(function(mn, idx) {
        var tx = 220, ty = fy + 52 + idx * 18;
        var tp = Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100);
        drawQueue.push({
          y: ty,
          draw: function() {
            self.drawUnitToken(ctx, tx, ty, 0.84, "#334155", "#38bdf8", mn.ico || "🛡", mn.roleLabel || "Страж", tp, { isEnemy: true, selected: tgtId === mn.id, shield: true });
          }
        });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: tx, y: ty - 14, r: 24 });
      });
    }

    // Сортируем всех по глубине Y (2.5D перспектива!)
    drawQueue.sort(function(a, b) { return a.y - b.y; });
    drawQueue.forEach(function(item) { item.draw(); });
  };

  // Версия v1.7.1 (Этап 5.2)
  if (SL.core && SL.core.state) {
    var origMig171 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig171.call(this, raw);
      if (s) s.version = "1.7.1";
      return s;
    };
    SL.core.state.VERSION = "1.7.1";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle171 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle171.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.1 (Этап 5.2) • Скелетные 60fps Модельки Героя, Отряда (8 бойцов) и PvP-Охотников"
      );
    };
  }
})();
