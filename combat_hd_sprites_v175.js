window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ v1.7.5: HD-СПРАЙТЫ В СТИЛЕ МАНХВЫ + 6 ИЛЛЮСТРИРОВАННЫХ АРЕН С 2.5D-ПОЛОМ
// + Ребаланс экономики магазинов: Снаряжение и Артефакты ×50 (₩), Золотой Магазин ×2 (🪙)
// ==========================================
SL.core.hdSprites175 = {
  _sp: {},
  _bg: {},

  SPRITE_KEYS: [
    "hero_warrior", "hero_shadow", "hero_mage", "hero_tank",
    "hero_ranger", "hero_healer", "hero_scout",
    "boss_knight", "boss_ant", "boss_dragon", "boss_orc",
    "boss_ice_elf", "boss_demon", "boss_statue"
  ],

  BG_KEYS: [
    "bg_blue_gate", "bg_coliseum", "bg_monarch_throne",
    "bg_ice_wastes", "bg_demon_lava", "bg_ancient_temple"
  ],

  preloadAll: function() {
    var self = this;
    this.SPRITE_KEYS.forEach(function(k) {
      if (self._sp[k]) return;
      var img = new Image();
      img._ok = false;
      img.onload = function() { img._ok = true; };
      img.onerror = function() { img._ok = false; };
      img.src = "assets/sprites/" + k + ".webp";
      self._sp[k] = img;
    });
    this.BG_KEYS.forEach(function(k) {
      if (self._bg[k]) return;
      var img = new Image();
      img._ok = false;
      img.onload = function() { img._ok = true; };
      img.onerror = function() { img._ok = false; };
      img.src = "assets/bgs/" + k + ".jpg";
      self._bg[k] = img;
    });
  },

  getSprite: function(key) {
    var img = this._sp[key];
    return (img && img._ok && img.naturalWidth > 0) ? img : null;
  },

  getBg: function(key) {
    var img = this._bg[key];
    return (img && img._ok && img.naturalWidth > 0) ? img : null;
  },

  // === ВЫБОР HD-АРЕНЫ ПОД ЛЮБОЙ ИЗ 20 БИОМОВ, КОЛИЗЕЙ, БАШНЮ ДЕМОНОВ И МОНАРХОВ ===
  pickArenaBg: function(s, c, bd) {
    var id = bd ? bd.id : "";
    if (id === "coliseum" || c.mode === "guild_arena" || c.mode === "guild_tourney" || c.mode === "hunter_duel" || c.mode === "jinwoo_story_duel") {
      return { key: "bg_coliseum", glaze: null };
    }
    if (id === "b_ice_wastes") {
      return { key: "bg_ice_wastes", glaze: null };
    }
    if (id === "b_demon_castle" || id === "b_lava_caldera" || c.isDemonTower144) {
      return { key: "bg_demon_lava", glaze: null };
    }
    if (id === "b_high_orcs" || id === "b_crimson_fort" || id === "b_blood_labyrinth" || id === "b_sand_desert") {
      var gMap = {
        b_high_orcs: "rgba(153,27,27,0.14)",
        b_crimson_fort: "rgba(127,29,29,0.18)",
        b_blood_labyrinth: "rgba(136,19,55,0.22)",
        b_sand_desert: "rgba(180,83,9,0.18)"
      };
      return { key: "bg_demon_lava", glaze: gMap[id] || null };
    }
    if (id === "b_ancient_temple" || c.mode === "architect_boss" || id === "b_giant_valley" || id === "b_ant_nest") {
      var tMap = {
        b_giant_valley: "rgba(120,53,15,0.16)",
        b_ant_nest: "rgba(63,25,8,0.22)"
      };
      return { key: "bg_ancient_temple", glaze: tMap[id] || null };
    }
    if (id === "monarch_throne" || id === "outer_rift" || id === "b_chaos_dragons" || id === "b_cursed_crypt" || c.isMonarch || c.isPantheon130 || c.isOuterRift130 || c.isWorldBoss144 || c.isRift130) {
      return { key: "bg_monarch_throne", glaze: id === "b_cursed_crypt" ? "rgba(6,78,59,0.18)" : null };
    }
    if (id === "alley" || id === "prison" || id === "city_battle" || id === "b_mist_city") {
      return { key: "bg_coliseum", glaze: id === "alley" ? "rgba(88,28,135,0.22)" : "rgba(15,23,42,0.28)" };
    }
    // Все природные / кристальные / водные / паучьи / лесные Синие Врата
    var blueGlaze = {
      b_goblin_forest: "rgba(6,78,59,0.24)",
      b_venom_swamp: "rgba(54,83,20,0.26)",
      b_predator_jungle: "rgba(4,120,87,0.22)",
      b_spider_cavern: "rgba(88,28,135,0.26)",
      b_sunken_ruins: "rgba(8,145,178,0.18)",
      b_storm_peak: "rgba(30,58,138,0.18)"
    };
    return { key: "bg_blue_gate", glaze: blueGlaze[id] || null };
  },

  // === ВЫБОР HD-СПРАЙТА ДЛЯ ЧЕЛОВЕКА (ГЕРОЙ / СОЮЗНИК / PVP-ОХОТНИК) ===
  pickHumanSpriteKey: function(roleKey, weaponStyle, isShadow) {
    if (isShadow || roleKey === "assassin" || weaponStyle === "daggers") return "hero_shadow";
    if (roleKey === "tank" || weaponStyle === "shield") return "hero_tank";
    if (roleKey === "healer") return "hero_healer";
    if (roleKey === "mage" || weaponStyle === "staff") return "hero_mage";
    if (roleKey === "ranger" || weaponStyle === "bow") return "hero_ranger";
    if (roleKey === "scout" || weaponStyle === "spear") return "hero_scout";
    return "hero_warrior";
  },

  // === ВЫБОР HD-СПРАЙТА ДЛЯ МОНСТРА / БОССА / МОНАРХА / СВИТЫ ===
  pickMonsterSpriteKey: function(rigObj, s, c, e) {
    if (!rigObj) return null;
    var r = rigObj.rig;
    var nm = String((e && (e.baseName || e.name)) || "").toLowerCase();
    var id = String((e && e.id) || "").toLowerCase();

    if (r === "knight") return "boss_knight";
    if (r === "ant") return "boss_ant";
    if (r === "dragon") return "boss_dragon";
    if (r === "demon") return "boss_demon";
    if (r === "statue") return "boss_statue";
    if (r === "orc_titan") return "boss_orc";
    if (r === "undead_mage") {
      if (id.indexOf("sillad") !== -1 || /силлад|барук|эльф|лед|мороз|зим|снеж|буран/.test(nm)) return "boss_ice_elf";
      if (/вампир|дракулис|крови|демон|йогмунт/.test(nm)) return "boss_demon";
      return "boss_ice_elf";
    }
    // Для пауков, змей, зверей, гоблинов — пока оставляем живые процедурные модельки v1.7.2 (до Пака 3!)
    return null;
  },

  pickRetinueSpriteKey: function(mn) {
    var role = mn ? mn.role : "buffer";
    if (role === "tank") return "boss_knight";
    if (role === "healer") return "boss_ice_elf";
    if (role === "buffer") return "boss_demon";
    return "boss_orc";
  },

  // === ОТРИСОВКА HD-СПРАЙТА С 60FPS ДЫХАНИЕМ, НАКЛОНАМИ, ТЕНЬЮ, АУРОЙ И СИЛУЭТНОЙ ВСПЫШКОЙ ===
  drawAnimatedSprite: function(ctx, img, cfg) {
    // cfg: { x, y, targetH, facing, naturalFacing, t, auraCol, selected, charging, shield,
    //        dying, anim, animProg, hitFlash, hpPct, isEnemy, label, alpha, isBoss, isShadow }
    var t = cfg.t || 0;
    var phaseOff = (cfg.x || 0) * 0.037 + (cfg.facing > 0 ? 0 : 2.2);
    var p = Math.max(0, Math.min(1, cfg.animProg || 0));
    var targetH = cfg.targetH || 80;
    var aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    var drawH = targetH;
    var drawW = targetH * aspect;

    // 60fps squash-and-stretch дыхание и боевые позы вокруг точки опоры ног (0, 0)!
    var breath = Math.sin(t * 3.2 + phaseOff);
    var sx = 1.0 - breath * 0.014;
    var sy = 1.0 + breath * 0.022;
    var rot = Math.sin(t * 1.9 + phaseOff) * 0.016;
    var yJump = 0;
    var xRecoil = 0;
    var flipX = (cfg.facing !== cfg.naturalFacing) ? -1 : 1;

    if (cfg.dying) {
      rot = cfg.facing * 0.34;
      sy = 0.84;
      yJump = 6;
    } else if (cfg.anim === "dash") {
      rot = cfg.facing * 0.16;
      sx = 1.07; sy = 0.94;
      yJump = -3;
    } else if (cfg.anim === "strike" || cfg.anim === "combo2") {
      var sw = Math.sin(p * Math.PI);
      rot = cfg.facing * (-0.12 + sw * 0.28);
      sx = 1.0 + sw * 0.10;
      sy = 1.0 + sw * 0.04;
      yJump = -sw * 5;
    } else if (cfg.anim === "cast") {
      var cs = Math.sin(p * Math.PI);
      yJump = -cs * 8;
      sy = 1.0 + cs * 0.05;
      rot = -cfg.facing * cs * 0.06;
    } else if (cfg.anim === "parry") {
      rot = -cfg.facing * 0.09;
      sx = 0.96; sy = 1.02;
    } else if (cfg.anim === "dodge") {
      var dp = Math.sin(p * Math.PI);
      yJump = -dp * 12;
      rot = -cfg.facing * dp * 0.22;
    } else if (cfg.anim === "hit") {
      var hpS = Math.sin(p * Math.PI);
      rot = -cfg.facing * hpS * 0.20;
      xRecoil = -cfg.facing * hpS * 9;
      sx = 0.94; sy = 1.04;
    } else if (cfg.anim === "ko") {
      rot = -cfg.facing * 1.32 * p;
      yJump = p * 8;
    } else if (cfg.anim === "victory") {
      yJump = -Math.abs(Math.sin(t * 6.5)) * 9;
    }

    ctx.save();
    if (cfg.alpha !== undefined) ctx.globalAlpha = cfg.alpha;
    ctx.translate(cfg.x + xRecoil, cfg.y);

    // 1. Контактная тень на иллюстрированном полу + аура ранга / выбора цели / ульты
    var footR = Math.max(16, drawW * 0.28);
    if (cfg.alpha === undefined) {
      if (cfg.selected) {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 2, footR + 6, (footR + 6) * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (cfg.charging) {
        var cr = footR + 8 + Math.sin(t * 10) * 5;
        var cg = ctx.createRadialGradient(0, -drawH * 0.42, 3, 0, -drawH * 0.42, cr * 1.45);
        cg.addColorStop(0, "rgba(244,63,94,0.62)");
        cg.addColorStop(1, "rgba(244,63,94,0)");
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, -drawH * 0.42, cr * 1.45, 0, Math.PI * 2); ctx.fill();
      }
      if (cfg.auraCol && cfg.anim !== "ko") {
        var aRad = footR + 4 + Math.sin(t * 4.5 + phaseOff) * 2.5;
        var ag = ctx.createRadialGradient(0, 1, 2, 0, 1, aRad);
        ag.addColorStop(0, cfg.auraCol + (cfg.isBoss || cfg.isShadow ? "80" : "4d"));
        ag.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.ellipse(0, 1, aRad, aRad * 0.30, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(0,0,0,0.62)";
      ctx.beginPath(); ctx.ellipse(0, 2, footR, footR * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Сам HD-спрайт (опора строго в точке (0, 0) у ступней!)
    ctx.save();
    ctx.translate(0, yJump);
    ctx.rotate(rot);
    ctx.scale(flipX * sx, sy);

    if (cfg.anim === "ko") {
      ctx.globalAlpha = Math.max(0.28, 1 - p * 0.65);
    }
    if (cfg.auraCol && (cfg.isBoss || cfg.isShadow || cfg.selected) && !(SL.core.combatCine174 && SL.core.combatCine174.isLite())) {
      ctx.shadowColor = cfg.selected ? "#fde047" : cfg.auraCol;
      ctx.shadowBlur = cfg.selected ? 10 : 7;
    }

    ctx.drawImage(img, -drawW / 2, -drawH + 4, drawW, drawH);
    ctx.shadowBlur = 0;

    // Яркая вспышка при получении удара (hitFlash)
    if (cfg.hitFlash > 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(0.85, cfg.hitFlash * 0.85);
      ctx.drawImage(img, -drawW / 2, -drawH + 4, drawW, drawH);
      ctx.restore();
    }

    // Защитный щит-купол
    if (cfg.shield && cfg.anim !== "ko") {
      ctx.strokeStyle = "rgba(56,189,248,0.82)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, -drawH * 0.46, drawW * 0.38, drawH * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(56,189,248,0.12)";
      ctx.fill();
    }
    ctx.restore();

    // 3. Полоска ОЗ и подпись имени
    if (cfg.alpha === undefined) {
      if (typeof cfg.hpPct === "number") {
        var bw = Math.max(28, Math.min(44, drawW * 0.48));
        ctx.fillStyle = "rgba(2,6,23,0.88)";
        ctx.fillRect(-bw / 2, 6, bw, 4);
        ctx.fillStyle = cfg.dying ? "#f43f5e" : (cfg.isEnemy ? "#fb7185" : (cfg.hpPct <= 30 ? "#f59e0b" : "#4ade80"));
        ctx.fillRect(-bw / 2, 6, bw * Math.max(0, Math.min(1, cfg.hpPct / 100)), 4);
      }
      if (cfg.dying) {
        var blink = Math.floor(t * 4) % 2 === 0;
        ctx.font = "900 9px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = blink ? "#fde047" : "#fb7185";
        ctx.fillText("🩸 СПАСИ!", 0, -drawH - 2);
      } else if (cfg.label) {
        var ly = Math.max(-drawH - 2, -112);
        ctx.font = "900 8.5px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = "#000"; ctx.fillText(cfg.label, 1, ly + 1);
        ctx.fillStyle = cfg.selected ? "#fde047" : (cfg.isEnemy ? "#fecdd3" : "#f1f5f9");
        ctx.fillText(cfg.label, 0, ly);
      }
    }
    ctx.restore();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ HD-СПРАЙТОВ И ИЛЛЮСТРИРОВАННЫХ АРЕН В БОИ И КОЛИЗЕЙ (v1.7.5)
// ==========================================
(function() {
  var H = SL.core.hdSprites175;
  H.preloadAll();

  // 1. Подменяем фон сцены на 6 иллюстрированных HD-арен с настоящим 2.5D-полом!
  var B = SL.core.combatMonsters172;
  if (B && B.drawBackdrop) {
    var origBackdrop172 = B.drawBackdrop;
    B.drawBackdrop = function(ctx, W, Hh, fy, bd, t) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var pick = H.pickArenaBg(s, c || {}, bd);
      var bgImg = H.getBg(pick.key);
      if (!bgImg) {
        return origBackdrop172.call(this, ctx, W, Hh, fy, bd, t);
      }

      // Рисуем HD-арену с идеальным кадрированием (фон + 2.5D пол без перекрашивания плоскими прямоугольниками!)
      var sc = Math.max(W / bgImg.naturalWidth, Hh / bgImg.naturalHeight);
      var dw = bgImg.naturalWidth * sc;
      var dh = bgImg.naturalHeight * sc;
      ctx.drawImage(bgImg, (W - dw) / 2, (Hh - dh) / 2, dw, dh);

      // Лёгкая цветовая вуаль для смежных биомов (болото / лес / пустыня / склеп)
      if (pick.glaze) {
        ctx.fillStyle = pick.glaze;
        ctx.fillRect(0, 0, W, Hh);
      }

      // Мягкая виньетка по краям, чтобы центр боя и HD-спрайты сияли контрастнее!
      var vig = ctx.createRadialGradient(W / 2, Hh * 0.56, W * 0.22, W / 2, Hh * 0.56, W * 0.68);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2,6,18,0.44)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, Hh);

      // Вспышки молний в Грозовом Пике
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

  // 2. Подменяем скелетные юниты (Герой, Отряд, PvP-Охотники) на 7 HD-спрайтов!
  var M = SL.core.combatModels171;
  if (M && M.drawSkeletalUnit) {
    var origSkel171 = M.drawSkeletalUnit;
    M.drawSkeletalUnit = function(ctx, cfg) {
      var key = H.pickHumanSpriteKey(cfg.roleKey, cfg.weaponStyle, cfg.isShadow);
      var img = H.getSprite(key);
      if (!img) return origSkel171.call(this, ctx, cfg);
      var baseH = Math.round(92 * (cfg.scale || 1.0));
      H.drawAnimatedSprite(ctx, img, {
        x: cfg.x, y: cfg.y, targetH: baseH,
        facing: cfg.facing || 1, naturalFacing: 1,
        t: cfg.t, auraCol: cfg.auraCol, selected: cfg.selected,
        charging: cfg.charging, shield: cfg.shield, dying: cfg.dying,
        anim: cfg.anim, animProg: cfg.animProg, hitFlash: cfg.hitFlash,
        hpPct: cfg.hpPct, isEnemy: cfg.isEnemy, label: cfg.label,
        alpha: cfg.alpha, isShadow: cfg.isShadow
      });
    };
  }

  // 3. Подменяем Монстров, Боссов, Монархов, Орды и Свиту на 7 HD-спрайтов (с откатом на v1.7.2 для пауков/змей/зверей)!
  if (B && B.drawMonsterModel) {
    var origMon172 = B.drawMonsterModel;
    B.drawMonsterModel = function(ctx, cfg) {
      var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
      var key = H.pickMonsterSpriteKey(cfg.rigObj, s, c, e);
      var img = key ? H.getSprite(key) : null;
      if (!img) return origMon172.call(this, ctx, cfg);
      var baseH = Math.round(102 * (cfg.scale || 1.0));
      H.drawAnimatedSprite(ctx, img, {
        x: cfg.x, y: cfg.y, targetH: baseH,
        facing: -1, naturalFacing: -1,
        t: cfg.t, auraCol: cfg.rigObj ? cfg.rigObj.aura : "#f43f5e",
        selected: cfg.selected, charging: cfg.charging, shield: cfg.shield,
        anim: cfg.anim, animProg: cfg.animProg, hitFlash: cfg.hitFlash,
        hpPct: cfg.hpPct, isEnemy: true, label: cfg.label,
        isBoss: cfg.isBoss
      });
    };
  }

  if (B && B.drawRetinueMinion) {
    var origRet172 = B.drawRetinueMinion;
    B.drawRetinueMinion = function(ctx, mn, x, y, sc, t, selected) {
      var key = H.pickRetinueSpriteKey(mn);
      var img = H.getSprite(key);
      if (!img) return origRet172.call(this, ctx, mn, x, y, sc, t, selected);
      var roleCol = mn.role === "tank" ? "#38bdf8" : (mn.role === "healer" ? "#4ade80" : (mn.role === "buffer" ? "#c084fc" : "#fb7185"));
      H.drawAnimatedSprite(ctx, img, {
        x: x, y: y, targetH: Math.round(96 * (sc || 0.64)),
        facing: -1, naturalFacing: -1,
        t: t, auraCol: roleCol, selected: selected, shield: mn.role === "tank",
        hpPct: Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100),
        isEnemy: true, label: (mn.ico || "") + " " + (mn.roleLabel || mn.name.split(" ")[0])
      });
    };
  }

  // 4. БОНУС: Подключаем HD-спрайты и HD-Колизей в Тотализатор Арены 1v1 (Казино)!
  var A = SL.core.arenaDuel162;
  if (A && A.drawSkeletalFighter) {
    var origArenaF = A.drawSkeletalFighter;
    A.drawSkeletalFighter = function(ctx, f, alphaOverride) {
      var isSh = (f.roleKey === "assassin" || f.id === "kr_jinwoo");
      var key = H.pickHumanSpriteKey(f.roleKey, null, isSh);
      var img = H.getSprite(key);
      if (!img) return origArenaF.call(this, ctx, f, alphaOverride);
      var p = Math.min(1, (f.animT || 0) / Math.max(0.05, f.animDur || 0.3));
      H.drawAnimatedSprite(ctx, img, {
        x: f.x, y: f.y, targetH: Math.round(88 * (f.skinScale || 1.0)),
        facing: f.facing || 1, naturalFacing: 1,
        t: this.st.t, auraCol: f.customAura || this.getRankColor(f.rank),
        shield: f.shield > 0, anim: f.anim, animProg: p,
        hitFlash: f.hitFlash, alpha: alphaOverride, isShadow: isSh
      });
    };
  }

  // Версия v1.7.5
  if (SL.core && SL.core.state) {
    var origMig175 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig175.call(this, raw);
      if (s) s.version = "1.7.5";
      return s;
    };
    SL.core.state.VERSION = "1.7.5";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle175 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle175.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.5 • 14 HD-Спрайтов + 6 Иллюстрированных Арен с Полом + Цены Снаряжения ×50 / Золота ×2"
      );
    };
  }
})();
