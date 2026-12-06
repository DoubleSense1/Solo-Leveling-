window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 5 • ЭТАП 5.3 (v1.7.2): АНИМИРОВАННЫЕ 60FPS МОДЕЛЬКИ МОНСТРОВ,
// ОРД, СВИТЫ БОССА, 9 МОНАРХОВ, АРХИТЕКТОРА + 26 АТМОСФЕРНЫХ ФОНОВ БИОМОВ!
// ==========================================
SL.core.combatMonsters172 = {
  _imgCache: {},
  _lightningAlpha: 0,

  getArtImage: function(file) {
    if (!file) return null;
    if (this._imgCache[file]) return this._imgCache[file];
    var img = new Image();
    img._loaded = false;
    img.onload = function() { img._loaded = true; };
    img.onerror = function() { img._loaded = false; };
    img.src = "assets/img/" + file;
    this._imgCache[file] = img;
    return img;
  },

  // === 1. ВЫБОР ФОНА ДЛЯ КАЖДОГО ИЗ 20 БИОМОВ + ОСОБЫХ ЛОКАЦИЙ ===
  resolveBackdrop: function(s, c, e) {
    var g = s ? s.currentGate : null;
    var bId = (g && g.biomeId) ? g.biomeId : "";

    if (c.isMonarch || c.isPantheon130 || c.mode === "architect_boss" || c.isOuterRift130) {
      return {
        id: c.mode === "architect_boss" ? "b_ancient_temple" : (c.isOuterRift130 ? "outer_rift" : "monarch_throne"),
        art: c.mode === "architect_boss" ? "stands_hall.jpg" : "monarchs_throne.jpg",
        sky1: "#0d031c", sky2: "#2b0850", floor1: "#1a0c34", floor2: "#06020e", line: "#c084fc", part: "#e879f9", artAlpha: 0.34
      };
    }
    if (c.isWorldBoss144) {
      return {
        id: "b_chaos_dragons", art: "world_crisis.jpg",
        sky1: "#17040b", sky2: "#3b0a18", floor1: "#240c14", floor2: "#080306", line: "#f97316", part: "#fde047", artAlpha: 0.35
      };
    }
    if (c.isDemonTower144 || bId === "b_demon_castle") {
      return {
        id: "b_demon_castle", art: "gate_boss.jpg",
        sky1: "#180408", sky2: "#420912", floor1: "#260b10", floor2: "#0c0305", line: "#ef4444", part: "#fb923c", artAlpha: 0.30
      };
    }
    if (c.mode === "guild_arena" || c.mode === "guild_tourney" || c.mode === "hunter_duel" || c.mode === "jinwoo_story_duel") {
      return {
        id: "coliseum", art: "arena_tourney.jpg",
        sky1: "#060b1e", sky2: "#13224a", floor1: "#1e293b", floor2: "#090f1e", line: "#60a5fa", part: "#fde047", artAlpha: 0.34
      };
    }
    if (c.isPrisonFight || (g && g.isPrisonFight)) {
      return {
        id: "prison", art: "dark_alley.jpg",
        sky1: "#0a0c10", sky2: "#1f242d", floor1: "#1c2028", floor2: "#090b0f", line: "#94a3b8", part: "#cbd5e1", artAlpha: 0.32
      };
    }
    if (c.isAssocBattle || c.mode === "guild_war" || (g && (g.isGuildSiege || g.isAssocBattle))) {
      return {
        id: "city_battle", art: "guild_district.jpg",
        sky1: "#060d20", sky2: "#14264e", floor1: "#1b273c", floor2: "#080e1a", line: "#38bdf8", part: "#bae6fd", artAlpha: 0.34
      };
    }
    if (c.mode === "hunter_kill" || (g && (g.isGangWar || g.isBizDefense || g.isGangMapEvent))) {
      return {
        id: "alley", art: "dark_alley.jpg",
        sky1: "#090512", sky2: "#1f1130", floor1: "#171422", floor2: "#07060d", line: "#f43f5e", part: "#fb7185", artAlpha: 0.36
      };
    }
    if (c.isRift130 || c.isTrial144) {
      return {
        id: "outer_rift", art: "solo_red_gate.jpg",
        sky1: "#0b041c", sky2: "#26094a", floor1: "#170b2e", floor2: "#06020e", line: "#a855f7", part: "#c084fc", artAlpha: 0.32
      };
    }

    var BIOME_MAP = {
      b_goblin_forest:   { art: "gate_blue.jpg",     sky1: "#04120c", sky2: "#0c2e1f", floor1: "#13291b", floor2: "#06110a", line: "#4ade80", part: "#bef264" },
      b_ice_wastes:      { art: "gate_blue.jpg",     sky1: "#041628", sky2: "#0d3a5e", floor1: "#18466b", floor2: "#081c2e", line: "#7dd3fc", part: "#e0f2fe" },
      b_lava_caldera:    { art: "gate_boss.jpg",     sky1: "#1c0604", sky2: "#4a1208", floor1: "#2d120a", floor2: "#0e0503", line: "#f97316", part: "#fde047" },
      b_venom_swamp:     { art: "gate_blue.jpg",     sky1: "#071409", sky2: "#143516", floor1: "#132c14", floor2: "#061106", line: "#84cc16", part: "#a3e635" },
      b_sand_desert:     { art: "solo_red_gate.jpg", sky1: "#1f0f05", sky2: "#4d270a", floor1: "#573212", floor2: "#231206", line: "#f59e0b", part: "#fde68a" },
      b_spider_cavern:   { art: "gate_blue.jpg",     sky1: "#0b0616", sky2: "#21103b", floor1: "#170e29", floor2: "#07040e", line: "#a855f7", part: "#d8b4fe" },
      b_cursed_crypt:    { art: "gate_boss.jpg",     sky1: "#080914", sky2: "#181d36", floor1: "#161a2b", floor2: "#070912", line: "#34d399", part: "#6ee7b7" },
      b_crimson_fort:    { art: "gate_boss.jpg",     sky1: "#17050a", sky2: "#3b0c18", floor1: "#231118", floor2: "#0b0508", line: "#ef4444", part: "#fca5a5" },
      b_high_orcs:       { art: "solo_red_gate.jpg", sky1: "#1b0606", sky2: "#471010", floor1: "#2b1311", floor2: "#100605", line: "#fb7185", part: "#fdba74" },
      b_ant_nest:        { art: "solo_red_gate.jpg", sky1: "#120905", sky2: "#30190c", floor1: "#26160c", floor2: "#0c0704", line: "#eab308", part: "#fde047" },
      b_storm_peak:      { art: "gate_blue.jpg",     sky1: "#050d21", sky2: "#142a57", floor1: "#1e2e4d", floor2: "#091021", line: "#38bdf8", part: "#bae6fd" },
      b_sunken_ruins:    { art: "gate_blue.jpg",     sky1: "#021626", sky2: "#073b56", floor1: "#0c354c", floor2: "#041622", line: "#22d3ee", part: "#a5f3fc" },
      b_crystal_mines:   { art: "gate_blue.jpg",     sky1: "#070b24", sky2: "#151f52", floor1: "#14224a", floor2: "#060b1c", line: "#22d3ee", part: "#67e8f9" },
      b_blood_labyrinth: { art: "solo_red_gate.jpg", sky1: "#1a0308", sky2: "#450614", floor1: "#290810", floor2: "#0e0205", line: "#f43f5e", part: "#fda4af" },
      b_predator_jungle: { art: "gate_blue.jpg",     sky1: "#03160f", sky2: "#0b3b24", floor1: "#11331e", floor2: "#05140b", line: "#10b981", part: "#6ee7b7" },
      b_mist_city:       { art: "city_seoul.jpg",    sky1: "#0a0f18", sky2: "#1e293b", floor1: "#1c2432", floor2: "#090d14", line: "#94a3b8", part: "#cbd5e1" },
      b_ancient_temple:  { art: "stands_hall.jpg",   sky1: "#0a0e1d", sky2: "#1f2a4a", floor1: "#262f45", floor2: "#0d111c", line: "#fde047", part: "#fef08a" },
      b_giant_valley:    { art: "world_crisis.jpg",  sky1: "#14100d", sky2: "#332820", floor1: "#2b221b", floor2: "#100c09", line: "#d97706", part: "#fcd34d" },
      b_chaos_dragons:   { art: "monarchs_throne.jpg",sky1: "#1a040e", sky2: "#450a20", floor1: "#290a15", floor2: "#0c0306", line: "#f43f5e", part: "#f97316" }
    };

    if (bId && BIOME_MAP[bId]) {
      return Object.assign({ id: bId, artAlpha: 0.28 }, BIOME_MAP[bId]);
    }
    if ((g && g.isRed) || c.isBoss) {
      return { id: "b_crimson_fort", art: "gate_boss.jpg", sky1: "#180610", sky2: "#3b0a1e", floor1: "#230f1a", floor2: "#0b0408", line: "#fb7185", part: "#fda4af", artAlpha: 0.30 };
    }
    return { id: "b_crystal_mines", art: "gate_blue.jpg", sky1: "#040c1e", sky2: "#0d254c", floor1: "#13223b", floor2: "#060c1a", line: "#38bdf8", part: "#7dd3fc", artAlpha: 0.28 };
  },

  // === 2. ОТРИСОВКА ТЕМАТИЧЕСКИХ 60FPS ДЕКОРАЦИЙ ДЛЯ КАЖДОГО БИОМА ===
  drawBackdrop: function(ctx, W, H, fy, bd, t) {
    // 2a. Градиент неба
    var sky = ctx.createLinearGradient(0, 0, 0, fy + 20);
    sky.addColorStop(0, bd.sky1);
    sky.addColorStop(1, bd.sky2);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2b. Мягкий фоновый арт-слой из assets/img/*.jpg (атмосфера без потери читаемости моделек!)
    var img = this.getArtImage(bd.art);
    if (img && img._loaded && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = bd.artAlpha || 0.28;
      var scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      var dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2 - 10, dw, dh);
      ctx.restore();
      // Лёгкое затемнение поверх арта для чёткого контраста моделек
      ctx.fillStyle = "rgba(4,7,18,0.36)";
      ctx.fillRect(0, 0, W, H);
    }

    // 2c. Процедурные декорации на горизонте под конкретный биом
    var id = bd.id;
    if (id === "coliseum") {
      ctx.fillStyle = "rgba(15,23,42,0.55)";
      for (var k = 0; k < 7; k++) {
        ctx.fillRect(k * 56 - 4, 22, 14, fy - 20);
        ctx.beginPath(); ctx.arc(k * 56 + 31, 44, 18, Math.PI, 0); ctx.fill();
      }
      var beam = Math.sin(t * 1.1) * 30;
      ctx.fillStyle = "rgba(56,189,248,0.08)";
      ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(120 + beam, H); ctx.lineTo(180 + beam, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(192,132,252,0.08)";
      ctx.beginPath(); ctx.moveTo(W - 45, 0); ctx.lineTo(W - 120 - beam, H); ctx.lineTo(W - 180 - beam, H); ctx.closePath(); ctx.fill();
    } else if (id === "b_ice_wastes") {
      // Ледяные пики + Северное сияние!
      var aur = ctx.createLinearGradient(0, 12, W, 55);
      aur.addColorStop(0, "rgba(56,189,248,0)"); aur.addColorStop(0.35, "rgba(52,211,153,0.18)");
      aur.addColorStop(0.7, "rgba(56,189,248,0.22)"); aur.addColorStop(1, "rgba(168,85,247,0)");
      ctx.fillStyle = aur;
      ctx.beginPath();
      ctx.moveTo(0, 38);
      for (var ax = 0; ax <= W; ax += 30) ctx.lineTo(ax, 26 + Math.sin(t * 1.4 + ax * 0.03) * 10);
      ctx.lineTo(W, 60); ctx.lineTo(0, 60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(14,50,82,0.72)";
      ctx.beginPath(); ctx.moveTo(0, fy);
      [0, 48, 95, 145, 205, 260, 315, W].forEach(function(px, idx) {
        ctx.lineTo(px, idx % 2 === 1 ? (36 + (idx * 13) % 34) : fy - 12);
      });
      ctx.lineTo(W, fy); ctx.closePath(); ctx.fill();
    } else if (id === "b_lava_caldera" || id === "b_demon_castle" || id === "b_chaos_dragons") {
      // Вулканические скалы / башни замка + пульсирующая лава!
      ctx.fillStyle = "rgba(35,8,10,0.78)";
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(40, 48); ctx.lineTo(95, fy - 10); ctx.lineTo(175, 32); ctx.lineTo(240, fy - 12); ctx.lineTo(310, 42); ctx.lineTo(W, fy); ctx.closePath(); ctx.fill();
      var glow = 0.25 + Math.sin(t * 3.5) * 0.1;
      ctx.fillStyle = "rgba(249,115,22," + glow.toFixed(2) + ")";
      ctx.fillRect(0, fy - 5, W, 8);
    } else if (id === "b_goblin_forest" || id === "b_predator_jungle" || id === "b_venom_swamp") {
      // Силуэты деревьев и свисающие лианы
      ctx.fillStyle = "rgba(5,22,12,0.75)";
      for (var tr = 0; tr < 8; tr++) {
        var tx = tr * 48 + 8;
        ctx.fillRect(tx, 34 + (tr % 3) * 14, 10, fy - 30);
        ctx.beginPath(); ctx.arc(tx + 5, 32 + (tr % 3) * 14, 22, 0, Math.PI * 2); ctx.fill();
      }
      if (id === "b_predator_jungle") {
        ctx.strokeStyle = "rgba(16,185,129,0.38)"; ctx.lineWidth = 2;
        for (var vn = 0; vn < 5; vn++) {
          var vx = 32 + vn * 74;
          ctx.beginPath(); ctx.moveTo(vx, 0); ctx.quadraticCurveTo(vx + Math.sin(t * 2 + vn) * 10, 35, vx + 4, 65); ctx.stroke();
        }
      }
    } else if (id === "b_spider_cavern") {
      // Паутины в верхних углах + сталактиты
      ctx.strokeStyle = "rgba(216,180,254,0.28)"; ctx.lineWidth = 1;
      [[0, 0, 1], [W, 0, -1]].forEach(function(cn) {
        for (var r = 18; r <= 72; r += 18) {
          ctx.beginPath(); ctx.arc(cn[0], cn[1], r, cn[2] > 0 ? 0 : Math.PI / 2, cn[2] > 0 ? Math.PI / 2 : Math.PI); ctx.stroke();
        }
        for (var sp = 0; sp <= 4; sp++) {
          var a = (cn[2] > 0 ? 0 : Math.PI / 2) + sp * (Math.PI / 8);
          ctx.beginPath(); ctx.moveTo(cn[0], cn[1]); ctx.lineTo(cn[0] + Math.cos(a) * 76, cn[1] + Math.sin(a) * 76); ctx.stroke();
        }
      });
    } else if (id === "b_crystal_mines") {
      // Сияющие кристаллы маны на фоне
      var crPts = [[24, fy, 14, 46, "#22d3ee"], [64, fy, 10, 30, "#a855f7"], [290, fy, 14, 44, "#38bdf8"], [332, fy, 12, 36, "#c084fc"]];
      crPts.forEach(function(cp) {
        ctx.fillStyle = cp[4] + "66"; ctx.strokeStyle = cp[4]; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cp[0] - cp[2] / 2, cp[1]); ctx.lineTo(cp[0], cp[1] - cp[3]); ctx.lineTo(cp[0] + cp[2] / 2, cp[1]); ctx.closePath();
        ctx.fill(); ctx.stroke();
      });
    } else if (id === "b_sand_desert") {
      // Пирамиды и раскалённое солнце/луна
      ctx.fillStyle = "rgba(251,191,36,0.26)";
      ctx.beginPath(); ctx.arc(W * 0.5, 48, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(68,36,12,0.72)";
      ctx.beginPath(); ctx.moveTo(20, fy); ctx.lineTo(86, 52); ctx.lineTo(152, fy); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(210, fy); ctx.lineTo(276, 64); ctx.lineTo(342, fy); ctx.closePath(); ctx.fill();
    } else if (id === "b_ancient_temple") {
      // Мраморные колонны Храма Картенона + силуэт гигантской Статуи!
      ctx.fillStyle = "rgba(30,41,59,0.68)";
      [18, 74, W - 88, W - 32].forEach(function(cx) { ctx.fillRect(cx, 16, 16, fy - 14); });
      ctx.fillStyle = "rgba(15,23,42,0.58)";
      ctx.beginPath(); ctx.arc(W / 2, 52, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(W / 2 - 30, 72, 60, fy - 70);
      ctx.fillStyle = "#fde047"; ctx.fillRect(W / 2 - 9, 48, 5, 3); ctx.fillRect(W / 2 + 4, 48, 5, 3);
    } else if (id === "b_blood_labyrinth") {
      // Кровавая луна!
      ctx.fillStyle = "rgba(225,29,72,0.38)";
      ctx.beginPath(); ctx.arc(W / 2, 46, 32, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(251,113,133,0.45)"; ctx.lineWidth = 1.5; ctx.stroke();
    } else if (id === "b_storm_peak") {
      if (Math.random() < 0.015) this._lightningAlpha = 0.65;
      if (this._lightningAlpha > 0) this._lightningAlpha = Math.max(0, this._lightningAlpha - 0.04);
      if (this._lightningAlpha > 0.15) {
        ctx.strokeStyle = "rgba(224,242,254," + this._lightningAlpha.toFixed(2) + ")"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(190, 0); ctx.lineTo(175, 42); ctx.lineTo(202, 68); ctx.lineTo(186, fy); ctx.stroke();
      }
    } else if (id === "b_mist_city" || id === "city_battle" || id === "alley") {
      // Силуэты небоскрёбов ночного Сеула
      ctx.fillStyle = "rgba(15,23,42,0.72)";
      for (var b = 0; b < 11; b++) {
        var bh = 36 + ((b * 37) % 58);
        ctx.fillRect(b * 34, fy - bh, 28, bh);
        ctx.fillStyle = "rgba(253,224,71,0.22)";
        ctx.fillRect(b * 34 + 6, fy - bh + 8, 4, 4);
        ctx.fillRect(b * 34 + 16, fy - bh + 18, 4, 4);
        ctx.fillStyle = "rgba(15,23,42,0.72)";
      }
    } else if (id === "monarch_throne" || id === "outer_rift") {
      // Парящие осколки измерений и гигантская фиолетовая воронка!
      var mr = 55 + Math.sin(t * 2) * 6;
      var mg = ctx.createRadialGradient(W / 2, 62, 6, W / 2, 62, mr);
      mg.addColorStop(0, "rgba(192,132,252,0.45)"); mg.addColorStop(1, "rgba(88,28,135,0)");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(W / 2, 62, mr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(216,180,254,0.35)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(W / 2, 62, mr * 0.9, mr * 0.35, t * 0.4, 0, Math.PI * 2); ctx.stroke();
    }

    // 2d. Перспективный пол арены + сетка + центральный рунный круг
    var fl = ctx.createLinearGradient(0, fy, 0, H);
    fl.addColorStop(0, bd.floor1); fl.addColorStop(1, bd.floor2);
    ctx.fillStyle = fl; ctx.fillRect(0, fy, W, H - fy);
    ctx.strokeStyle = bd.line + "88"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1;
    for (var gr = -4; gr <= 4; gr++) {
      ctx.beginPath(); ctx.moveTo(W / 2 + gr * 30, fy); ctx.lineTo(W / 2 + gr * 68, H); ctx.stroke();
    }
    ctx.strokeStyle = bd.line + "44"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(W / 2, fy + 44, 74, 16, 0, 0, Math.PI * 2); ctx.stroke();
  },

  // === 3. ДЕТЕКТОР РИГА МОНСТРА ПО ИМЕНИ / БИОМУ / ID МОНАРХА ===
  detectMonsterRig: function(s, c, e) {
    var id = String((e && e.id) || "").toLowerCase();
    var nm = String((e && (e.baseName || e.name)) || "").toLowerCase();
    var bId = (s && s.currentGate && s.currentGate.biomeId) ? s.currentGate.biomeId : "";

    // 9 Канонических Монархов + Архитектор + Внешние Боги
    if (id.indexOf("baran") !== -1 || /баран/.test(nm))
      return { rig: "demon", body: "#312e81", hi: "#e0f2fe", accent: "#38bdf8", eye: "#ffffff", aura: "#38bdf8", wings: true, crown: true };
    if (id.indexOf("queresha") !== -1 || /кереш/.test(nm))
      return { rig: "ant", body: "#14532d", hi: "#4ade80", accent: "#a3e635", eye: "#fde047", aura: "#84cc16", crown: true };
    if (id.indexOf("sillad") !== -1 || /силлад|мороз|зимы|барук|эльф/.test(nm))
      return { rig: "undead_mage", body: "#0c4a6e", hi: "#7dd3fc", accent: "#bae6fd", eye: "#38bdf8", aura: "#38bdf8", crown: /силлад|корол|барук/.test(nm) };
    if (id.indexOf("rakan") !== -1 || /ракан|звер/.test(nm))
      return { rig: "beast", body: "#451a03", hi: "#d97706", accent: "#fb923c", eye: "#fde047", aura: "#f97316", alpha: true };
    if (id.indexOf("legia") !== -1 || /леги|гигант|исполин|колосс|титан|голем|циклоп/.test(nm))
      return { rig: "orc_titan", body: "#334155", hi: "#94a3b8", accent: "#38bdf8", eye: "#38bdf8", aura: "#60a5fa", stone: true };
    if (id.indexOf("tarnak") !== -1 || /тарнак|железн/.test(nm))
      return { rig: "orc_titan", body: "#27272a", hi: "#a1a1aa", accent: "#fde047", eye: "#f43f5e", aura: "#f59e0b", stone: true };
    if (id.indexOf("yogumunt") !== -1 || /йогмунт|пространств|итар|апостол|бездн/.test(nm))
      return { rig: "undead_mage", body: "#3b0764", hi: "#c084fc", accent: "#e879f9", eye: "#fde047", aura: "#c084fc", crown: true };
    if (id.indexOf("ashborn") !== -1 || /ашборн/.test(nm))
      return { rig: "knight", body: "#09061a", hi: "#4c1d95", accent: "#a855f7", eye: "#c084fc", aura: "#a855f7", plume: "#a855f7", crown: true };
    if (id.indexOf("antares") !== -1 || /антарес|камиш|дракон|виверн|кайсел|дрейк|бахамут|фафнир|тиамат/.test(nm))
      return { rig: "dragon", body: /кайсел/.test(nm) ? "#312e81" : "#7f1d1d", hi: /кайсел/.test(nm) ? "#818cf8" : "#ef4444", accent: /кайсел/.test(nm) ? "#c084fc" : "#f97316", eye: "#fde047", aura: /кайсел/.test(nm) ? "#a855f7" : "#ef4444" };
    if (id.indexOf("architect") !== -1 || /архитектор|стату|картенон|идол|судья|архонт/.test(nm) || bId === "b_ancient_temple")
      return { rig: "statue", body: "#475569", hi: "#e2e8f0", accent: "#fde047", eye: "#38bdf8", aura: "#fde047" };

    // Обычные монстры и боссы 20 биомов
    if (/паук|арахн|вдова|шелкопряд|скорпион|сколопендр|кокон|клещ/.test(nm) || bId === "b_spider_cavern")
      return { rig: "spider", body: /скорпион/.test(nm) ? "#78350f" : "#2e1065", hi: /скорпион/.test(nm) ? "#f59e0b" : "#7c3aed", accent: /скорпион/.test(nm) ? "#fde047" : "#c084fc", eye: "#f43f5e", aura: "#a855f7", tail: /скорпион/.test(nm) };
    if (/мурав|беру|чеджу|улья|хитин|богомол/.test(nm) || bId === "b_ant_nest")
      return { rig: "ant", body: "#1e1b4b", hi: "#6366f1", accent: "#facc15", eye: "#ef4444", aura: "#a855f7", crown: /беру|корол|императ/.test(nm) };
    if (/змей|касак|гидр|василиск|левиафан|кракен|анаконд|червь|наг/.test(nm))
      return { rig: "serpent", body: "#0c4a6e", hi: "#0284c7", accent: "#22d3ee", eye: "#fde047", aura: "#06b6d4", hydra: /гидр|кракен/.test(nm) };
    if (/рыцар|игрис|латник|инквизитор|палач|гвард|паладин|валькир/.test(nm) || bId === "b_crimson_fort")
      return { rig: "knight", body: "#334155", hi: "#94a3b8", accent: "#ef4444", eye: "#fca5a5", aura: "#ef4444", plume: "#dc2626" };
    if (/демон|вулкан|ифрит|сурт|астарот|мефист|бельфегор|радис|бес|суккуб|эсил/.test(nm) || bId === "b_demon_castle" || bId === "b_lava_caldera")
      return { rig: "demon", body: "#7f1d1d", hi: "#dc2626", accent: "#f97316", eye: "#fde047", aura: "#f97316", wings: true };
    if (/орк|каргалган|громмаш|огр|тролл|йети/.test(nm) || bId === "b_high_orcs")
      return { rig: "orc_titan", body: /йети/.test(nm) ? "#94a3b8" : "#991b1b", hi: /йети/.test(nm) ? "#e2e8f0" : "#ef4444", accent: "#fbbf24", eye: "#fde047", aura: "#ef4444", horns: true };
    if (/гоблин|кобольд|гремлин|грук|крагг|зарг/.test(nm) || bId === "b_goblin_forest")
      return { rig: "goblin", body: "#365314", hi: "#65a30d", accent: "#a3e635", eye: "#fde047", aura: "#84cc16" };
    if (/волк|ликан|медвед|цербер|кабан|гонч|ягуар|шакал|крыс|варг|мамонт/.test(nm))
      return { rig: "beast", body: /ледян|снеж|бел/.test(nm) ? "#cbd5e1" : (/цербер|адск|огнен/.test(nm) ? "#7c2d12" : "#475569"), hi: /ледян|снеж|бел/.test(nm) ? "#f8fafc" : (/цербер|адск/.test(nm) ? "#f97316" : "#94a3b8"), accent: "#38bdf8", eye: "#fde047", aura: /цербер/.test(nm) ? "#f97316" : "#38bdf8", fiery: /цербер|адск|огнен/.test(nm) };
    if (/лич|метус|некро|скелет|муми|фараон|вампир|дракулис|жрец|шаман|колдун|банши|фантом|призрак|дух|элементал/.test(nm) || bId === "b_cursed_crypt" || bId === "b_mist_city" || bId === "b_blood_labyrinth")
      return { rig: "undead_mage", body: /вампир|дракулис|кров/.test(nm) ? "#4c0519" : "#1e1b4b", hi: /вампир|дракулис|кров/.test(nm) ? "#be123c" : "#6366f1", accent: "#c084fc", eye: "#67e8f9", aura: "#a855f7" };

    return { rig: "orc_titan", body: "#475569", hi: "#94a3b8", accent: "#f43f5e", eye: "#fde047", aura: "#f43f5e" };
  },

  // === 4. ОТРИСОВКА ДЕТАЛИЗИРОВАННОЙ АНИМИРОВАННОЙ МОДЕЛЬКИ МОНСТРА (facing = -1, СМОТРИТ НА ГЕРОЯ!) ===
  drawMonsterModel: function(ctx, cfg) {
    // cfg: { x, y, scale, rigObj, label, hpPct, t, selected, charging, shield, anim, animProg, hitFlash, isBoss }
    var t = cfg.t || 0;
    var r = cfg.rigObj || { rig: "orc_titan", body: "#7f1d1d", hi: "#ef4444", accent: "#fde047", eye: "#fde047", aura: "#f43f5e" };
    var sc = cfg.scale || 1.0;
    var ph = t * 4.2 + (cfg.x || 0) * 0.05;
    var bob = Math.sin(ph) * 2.2;
    var p = Math.max(0, Math.min(1, cfg.animProg || 0));
    var lungeX = cfg.anim === "dash" || cfg.anim === "strike" ? -Math.sin(p * Math.PI) * 18 : (cfg.anim === "hit" ? Math.sin(p * Math.PI) * 10 : 0);

    ctx.save();
    ctx.translate(cfg.x + lungeX, cfg.y);

    // Кольцо выбранной цели / зарядка ульты / аура босса
    if (cfg.selected) {
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 4 * sc, 24 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (cfg.charging) {
      var cr = (24 + Math.sin(t * 10) * 6) * sc;
      var cg = ctx.createRadialGradient(0, -26 * sc, 2, 0, -26 * sc, cr);
      cg.addColorStop(0, "rgba(244,63,94,0.68)"); cg.addColorStop(1, "rgba(244,63,94,0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, -26 * sc, cr, 0, Math.PI * 2); ctx.fill();
    }
    if (cfg.isBoss && r.aura) {
      var ag = ctx.createRadialGradient(0, 2 * sc, 3, 0, 2 * sc, 28 * sc);
      ag.addColorStop(0, r.aura + "66"); ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(0, 2 * sc, 28 * sc, 9 * sc, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Тень на земле
    ctx.fillStyle = "rgba(0,0,0,0.58)";
    ctx.beginPath(); ctx.ellipse(0, 4 * sc, 18 * sc, 6 * sc, 0, 0, Math.PI * 2); ctx.fill();

    // Рисуем сам риг (локально: смотрит ВЛЕВО, т.е. голова слева, хвост/плащ справа)
    ctx.save();
    ctx.scale(sc, sc);
    var bodyCol = (cfg.hitFlash > 0.35) ? "#ffffff" : r.body;
    var hiCol = (cfg.hitFlash > 0.35) ? "#ffffff" : r.hi;

    if (r.rig === "dragon") {
      // ДРАКОН / ВИВЕРНА (Камиш, Антарес, Кайсел)
      var wFlap = Math.sin(ph * 1.3) * 14;
      // Дальнее и ближнее крылья
      ctx.fillStyle = r.body; ctx.strokeStyle = r.accent; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(4, -34 + bob); ctx.lineTo(32, -62 + wFlap); ctx.lineTo(36, -24 + wFlap * 0.5); ctx.lineTo(12, -22 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = r.accent + "66";
      ctx.beginPath(); ctx.moveTo(-2, -32 + bob); ctx.lineTo(24, -56 + wFlap * 0.85); ctx.lineTo(26, -20 + wFlap * 0.4); ctx.closePath(); ctx.fill();
      // Хвост
      ctx.strokeStyle = bodyCol; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(12, -14 + bob); ctx.quadraticCurveTo(30, -6 + Math.sin(ph) * 6, 36, -18); ctx.stroke();
      // Тело + чешуя + ноги
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(0, -22 + bob, 16, 12, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hiCol; ctx.lineWidth = 1.5; ctx.stroke();
      // Мощная шея и рогатая голова дракона
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.moveTo(-10, -26 + bob); ctx.lineTo(-24, -42 + bob); ctx.lineTo(-14, -46 + bob); ctx.lineTo(-4, -30 + bob); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-22, -42 + bob, 10, 6.5, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = r.accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-17, -47 + bob); ctx.lineTo(-8, -56 + bob); ctx.moveTo(-20, -47 + bob); ctx.lineTo(-14, -54 + bob); ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(-26, -44 + bob, 4, 2.5);

    } else if (r.rig === "demon") {
      // ДЕМОН / БАРАН / ВУЛКАН
      var dw = Math.sin(ph) * 8;
      // Демонические крылья
      ctx.fillStyle = "#1e1b4b"; ctx.strokeStyle = r.accent; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(6, -38 + bob); ctx.lineTo(30, -56 + dw); ctx.lineTo(24, -22 + dw * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Ноги и торс
      ctx.fillStyle = bodyCol;
      ctx.fillRect(-9, -22, 6, 22); ctx.fillRect(3, -22, 6, 22);
      ctx.beginPath(); ctx.moveTo(-13, -46 + bob); ctx.lineTo(13, -46 + bob); ctx.lineTo(9, -20 + bob); ctx.lineTo(-9, -20 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hiCol; ctx.lineWidth = 1.4; ctx.stroke();
      // Рогатая голова + корона
      ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(-1, -54 + bob, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = r.accent; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, -60 + bob); ctx.quadraticCurveTo(-15, -70 + bob, -10, -76 + bob); ctx.moveTo(4, -60 + bob); ctx.quadraticCurveTo(13, -70 + bob, 9, -76 + bob); ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(-6, -56 + bob, 3.5, 2.2); ctx.fillRect(-1, -56 + bob, 3.5, 2.2);
      // Пылающий/грозовой клинок слева
      ctx.shadowColor = r.accent; ctx.shadowBlur = 10;
      ctx.fillStyle = hiCol;
      ctx.beginPath(); ctx.moveTo(-12, -32 + bob); ctx.lineTo(-36, -50 + bob); ctx.lineTo(-32, -42 + bob); ctx.lineTo(-10, -28 + bob); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;

    } else if (r.rig === "knight") {
      // БАГРОВЫЙ РЫЦАРЬ / ИГРИС / АШБОРН
      // Плащ и алый плюмаж
      var cw = Math.sin(ph * 1.4) * 5;
      ctx.fillStyle = r.plume || r.accent;
      ctx.beginPath(); ctx.moveTo(4, -46 + bob); ctx.quadraticCurveTo(22 + cw, -34, 24 + cw, -4); ctx.lineTo(10, -8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = r.plume || "#ef4444"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, -62 + bob); ctx.quadraticCurveTo(16, -68 + bob + cw * 0.5, 22 + cw, -48 + bob); ctx.stroke();
      // Латные ноги и кираса
      ctx.fillStyle = bodyCol;
      ctx.fillRect(-8, -24, 6.5, 24); ctx.fillRect(2, -24, 6.5, 24);
      ctx.beginPath(); ctx.moveTo(-11, -48 + bob); ctx.lineTo(11, -48 + bob); ctx.lineTo(8, -22 + bob); ctx.lineTo(-8, -22 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hiCol; ctx.lineWidth = 1.4; ctx.stroke();
      // Рыцарский шлем с забралом
      ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(0, -56 + bob, 8.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hiCol; ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(-6, -57 + bob, 6, 2.2);
      // Двуручный меч
      ctx.shadowColor = r.accent; ctx.shadowBlur = 8;
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.moveTo(-10, -34 + bob); ctx.lineTo(-40, -18 + bob); ctx.lineTo(-37, -14 + bob); ctx.lineTo(-8, -29 + bob); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;

    } else if (r.rig === "ant") {
      // МУРАВЕЙ ЧЕДЖУ / БЕРУ / КЕРЕША
      var af = Math.sin(ph * 2.2) * 8;
      // Вибрирующие крылья
      ctx.fillStyle = "rgba(192,132,252,0.34)"; ctx.strokeStyle = r.accent; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(14, -38 + bob + af * 0.4, 16, 6, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Сегментированный хитин (брюшко + грудь + голова)
      ctx.fillStyle = bodyCol; ctx.strokeStyle = hiCol; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(10, -18 + bob, 11, 8, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-2, -32 + bob, 9, 11, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-9, -48 + bob, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Жвалы, когти и горящие глаза
      ctx.strokeStyle = r.accent; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-8, -32 + bob); ctx.lineTo(-24, -22 + bob); ctx.moveTo(-6, -26 + bob); ctx.lineTo(-22, -14 + bob); ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(-15, -50 + bob, 4.5, 2.5);

    } else if (r.rig === "spider") {
      // ПАУК / СКОРПИОН
      ctx.strokeStyle = r.accent; ctx.lineWidth = 2;
      for (var lg = -1; lg <= 1; lg++) {
        var sw = Math.sin(ph + lg * 1.4) * 4;
        ctx.beginPath();
        ctx.moveTo(lg * 6, -12 + bob * 0.4); ctx.lineTo(lg * 10 - 12, -24 + sw); ctx.lineTo(lg * 12 - 18, 2);
        ctx.moveTo(lg * 6, -12 + bob * 0.4); ctx.lineTo(lg * 10 + 12, -22 - sw); ctx.lineTo(lg * 12 + 18, 2);
        ctx.stroke();
      }
      ctx.fillStyle = bodyCol; ctx.strokeStyle = hiCol; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(8, -16 + bob * 0.5, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-8, -14 + bob * 0.5, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (r.tail) {
        ctx.strokeStyle = r.accent; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(18, -18); ctx.quadraticCurveTo(28, -46, 6, -42); ctx.stroke();
        ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(4, -42, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = r.eye;
      [-13, -10, -7].forEach(function(ex) { ctx.beginPath(); ctx.arc(ex, -16 + bob * 0.5, 1.7, 0, Math.PI * 2); ctx.fill(); });

    } else if (r.rig === "serpent") {
      // ЗМЕЙ КАСАКА / ГИДРА / ЛЕВИАФАН
      for (var sg = 5; sg >= 0; sg--) {
        var sx = -10 + sg * 6.5;
        var sy = -10 - (5 - sg) * 5.2 + Math.sin(ph - sg * 0.7) * 4;
        var sr = sg === 0 ? 9 : Math.max(4, 8.5 - sg * 0.7);
        ctx.fillStyle = sg % 2 === 0 ? bodyCol : hiCol;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = r.accent; ctx.lineWidth = 1; ctx.stroke();
      }
      // Клыки и глаз
      var hy = -36 + Math.sin(ph) * 4;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-17, hy + 2); ctx.lineTo(-19, hy + 8); ctx.lineTo(-14, hy + 3); ctx.fill();
      ctx.fillStyle = r.eye; ctx.fillRect(-16, hy - 3, 4, 2.5);

    } else if (r.rig === "beast") {
      // ЗВЕРИ (Ликан, Волк, Ледяной Медведь, Цербер, Ракан)
      var bw = 17, bh = 10;
      ctx.strokeStyle = bodyCol; ctx.lineWidth = 3.6; ctx.lineCap = "round";
      var step = Math.sin(ph) * 4;
      ctx.beginPath();
      ctx.moveTo(-10, -10 + bob); ctx.lineTo(-12 - step, 3);
      ctx.moveTo(-5, -10 + bob);  ctx.lineTo(-4 + step, 3);
      ctx.moveTo(9, -10 + bob);   ctx.lineTo(11 + step, 3);
      ctx.moveTo(5, -10 + bob);   ctx.lineTo(4 - step, 3);
      ctx.stroke();
      ctx.fillStyle = bodyCol; ctx.strokeStyle = hiCol; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, -16 + bob, bw, bh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Голова + уши/грива
      ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.ellipse(-16, -24 + bob, 9, 7, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (r.fiery) {
        ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(-11, -31 + bob, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = r.eye; ctx.fillRect(-22, -26 + bob, 3.8, 2.4);

    } else if (r.rig === "statue") {
      // СТАТУЯ БОГА / АРХИТЕКТОР КАРТЕНОНА
      ctx.fillStyle = bodyCol; ctx.strokeStyle = hiCol; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-16, -54 + bob * 0.4); ctx.lineTo(16, -54 + bob * 0.4); ctx.lineTo(13, 0); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hiCol; ctx.beginPath(); ctx.arc(0, -64 + bob * 0.4, 10, 0, Math.PI * 2); ctx.fill();
      // Золотая корона и нимб
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -64 + bob * 0.4, 15, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(-5, -66 + bob * 0.4, 3.5, 2.2); ctx.fillRect(1.5, -66 + bob * 0.4, 3.5, 2.2);
      // Каменный меч/скрижаль
      ctx.fillStyle = "#fde047"; ctx.fillRect(-24, -46 + bob * 0.4, 5, 40);

    } else if (r.rig === "undead_mage") {
      // НЕКРОМАНТ / ЛИЧ / ВАМПИР / СИЛЛАД / ЙОГМУНТ / КАРГАЛГАН
      var fy = -8 + Math.sin(ph) * 4;
      ctx.fillStyle = bodyCol; ctx.strokeStyle = hiCol; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-11, fy - 42); ctx.lineTo(11, fy - 42); ctx.lineTo(16, fy + 4); ctx.lineTo(-14, fy + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(0, fy - 50, 7.5, 0, Math.PI * 2); ctx.fill();
      if (r.crown) {
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.moveTo(-7, fy - 56); ctx.lineTo(-5, fy - 64); ctx.lineTo(0, fy - 58); ctx.lineTo(5, fy - 64); ctx.lineTo(7, fy - 56); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = r.eye; ctx.fillRect(-5, fy - 52, 3, 2); ctx.fillRect(1, fy - 52, 3, 2);
      // Левитирующая сфера магии слева
      ctx.shadowColor = r.accent; ctx.shadowBlur = 12;
      ctx.fillStyle = r.accent; ctx.beginPath(); ctx.arc(-20, fy - 34 + Math.cos(ph * 1.5) * 4, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

    } else if (r.rig === "goblin") {
      // ГОБЛИН / ХОБГОБЛИН
      ctx.fillStyle = bodyCol;
      ctx.fillRect(-6, -16, 4.5, 16); ctx.fillRect(2, -16, 4.5, 16);
      ctx.beginPath(); ctx.ellipse(0, -24 + bob, 9, 10, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-3, -38 + bob, 7.5, 0, Math.PI * 2); ctx.fill();
      // Острые уши
      ctx.fillStyle = hiCol;
      ctx.beginPath(); ctx.moveTo(2, -40 + bob); ctx.lineTo(13, -44 + bob); ctx.lineTo(3, -35 + bob); ctx.fill();
      ctx.fillStyle = r.eye; ctx.fillRect(-8, -40 + bob, 3.5, 2.2);
      // Копьё/дубина
      ctx.strokeStyle = "#a16207"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-6, -22 + bob); ctx.lineTo(-26, -34 + bob); ctx.stroke();

    } else {
      // ОРК / ТИТАН / ГОЛЕМ / ГИГАНТ (orc_titan)
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.roundRect(-12, -22, 9, 22, 3); ctx.fill();
      ctx.beginPath(); ctx.roundRect(3, -22, 9, 22, 3); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-17, -50 + bob, 34, 30, 8); ctx.fill();
      ctx.strokeStyle = hiCol; ctx.lineWidth = 1.6; ctx.stroke();
      // Голова + клыки/рога
      ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(-2, -57 + bob, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (r.horns) {
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-7, -64 + bob); ctx.lineTo(-14, -72 + bob); ctx.moveTo(4, -64 + bob); ctx.lineTo(11, -72 + bob); ctx.stroke();
      }
      ctx.fillStyle = r.eye; ctx.fillRect(-8, -59 + bob, 4, 2.4); ctx.fillRect(-2, -59 + bob, 3.5, 2.4);
      // Огромная секира или каменный кулак
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-14, -30 + bob); ctx.lineTo(-32, -48 + bob); ctx.stroke();
      ctx.fillStyle = r.stone ? hiCol : "#cbd5e1";
      ctx.beginPath(); ctx.arc(-32, -48 + bob, 8.5, 0, Math.PI * 2); ctx.fill();
    }

    // Щит-купол на Боссе (если прикрыт Стражем Свиты!)
    if (cfg.shield) {
      ctx.strokeStyle = "rgba(56,189,248,0.75)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -30, 25, 36, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // Полоска ОЗ и имя под/над монстром
    if (typeof cfg.hpPct === "number") {
      var bw = 34 * sc;
      ctx.fillStyle = "rgba(2,6,23,0.88)"; ctx.fillRect(-bw / 2, 7 * sc, bw, 4);
      ctx.fillStyle = "#fb7185"; ctx.fillRect(-bw / 2, 7 * sc, bw * Math.max(0, Math.min(1, cfg.hpPct / 100)), 4);
    }
    if (cfg.label) {
      ctx.font = "800 8.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "#000"; ctx.fillText(cfg.label, 0.8, -72 * sc + 0.8);
      ctx.fillStyle = cfg.selected ? "#fde047" : "#fecdd3";
      ctx.fillText(cfg.label, 0, -72 * sc);
    }
    ctx.restore();
  },

  // === 5. МОДЕЛЬКИ 4 РОЛЕЙ СВИТЫ БОССА (ШАМАН / ЛЕКАРЬ / СТРАЖ / СТРЕЛОК) ===
  drawRetinueMinion: function(ctx, mn, x, y, sc, t, selected) {
    var role = mn.role || "buffer";
    var rigMap = {
      buffer:  { rig: "undead_mage", body: "#4c1d95", hi: "#a855f7", accent: "#fde047", eye: "#fde047", aura: "#a855f7" },
      healer:  { rig: "undead_mage", body: "#065f46", hi: "#34d399", accent: "#6ee7b7", eye: "#fef08a", aura: "#34d399" },
      tank:    { rig: "knight",      body: "#334155", hi: "#94a3b8", accent: "#38bdf8", eye: "#38bdf8", aura: "#38bdf8", plume: "#0284c7" },
      striker: { rig: "goblin",      body: "#7f1d1d", hi: "#fb7185", accent: "#f97316", eye: "#fde047", aura: "#fb7185" }
    };
    this.drawMonsterModel(ctx, {
      x: x, y: y, scale: sc, rigObj: rigMap[role] || rigMap.buffer,
      label: (mn.ico || "") + " " + (mn.roleLabel || mn.name.split(" ")[0]),
      hpPct: Math.round((mn.hp / Math.max(1, mn.maxHp)) * 100),
      t: t, selected: selected, shield: role === "tank"
    });
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ФОНОВ И МОДЕЛЕК МОНСТРОВ В JRPG-СЦЕНУ (v1.7.2)
// ==========================================
(function() {
  var J = SL.core.combatJRPG;
  var M = SL.core.combatModels171;
  var B = SL.core.combatMonsters172;
  if (!J || !M || !B) return;

  J.drawStage = function(cv) {
    var s = SL.core.state.run, c = s ? s.combat : null, e = c ? c.enemy : null;
    if (!s || !c || !e) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var fy = Math.round(H * 0.58);
    var bd = B.resolveBackdrop(s, c, e);
    this._hitBoxes = [];

    // 1. Богатый тематический фон биома / Колизея / Трона / Переулка!
    B.drawBackdrop(ctx, W, H, fy, bd, this._t);

    // Атмосферные частицы биома (снег, пепел, пузыри, споры, мана)
    this._ambient.forEach(function(a) {
      ctx.globalAlpha = a.a;
      ctx.fillStyle = bd.part;
      if (bd.id === "b_ice_wastes" || bd.id === "b_sunken_ruins") {
        ctx.beginPath(); ctx.arc(a.x, a.y, a.sz, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(a.x, a.y, a.sz, a.sz);
      }
    });
    ctx.globalAlpha = 1;

    var drawQueue = [];
    var self = this;

    // 2. ЛЕВАЯ СТОРОНА: СКЕЛЕТНЫЙ ОТРЯД + ГЕРОЙ + СТЕНД + КЛОНЫ
    var allies = (c.mode === "gate" && SL.core.combat.getSquad)
      ? SL.core.combat.getSquad().filter(function(m) { return m.alive !== false && !m.fled; }) : [];
    var frontAllies = allies.filter(function(m) { return m.line === "vanguard" || m.roleKey === "tank" || m.roleKey === "fighter"; });
    var rearAllies = allies.filter(function(m) { return frontAllies.indexOf(m) === -1; });

    rearAllies.slice(0, 4).forEach(function(m, idx) {
      var rx = 28 + (idx % 2) * 24, ry = fy + 22 + idx * 17;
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

    frontAllies.slice(0, 4).forEach(function(m, idx) {
      var fx = 76 + (idx % 2) * 20, fyP = fy + 26 + idx * 18;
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
        for (var cl = 0; cl < cloneCnt; cl++) {
          M.drawSkeletalUnit(ctx, {
            x: heroX - 18 - cl * 11, y: heroY - 6 + cl * 5, scale: 0.72, facing: 1,
            roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
            auraCol: "#c084fc", t: self._t + cl, alpha: 0.42
          });
        }
        if (standObj) M.drawStandAuraBehindHero(ctx, heroX, heroY, standObj, self._t);
        M.drawSkeletalUnit(ctx, {
          x: heroX, y: heroY, scale: 0.88, facing: 1,
          roleKey: hVis.roleKey, weaponStyle: hVis.weaponStyle, rank: hVis.rank, pal: hVis.pal,
          auraCol: hVis.auraCol, label: s.name.split(" ")[0], hpPct: heroHpP,
          t: self._t, shield: heroShield, isShadow: hVis.isShadow,
          anim: c.guarding ? "parry" : "idle"
        });
      }
    });

    // 3. ПРАВАЯ СТОРОНА: ВРАГИ-ЛЮДИ ИЛИ АНИМИРОВАННЫЕ МОНСТРЫ / ОРДЫ / СВИТА / МОНАРХИ!
    var sb = c.sb || null;
    var aliveMinions = (sb && Array.isArray(sb.minions)) ? sb.minions.filter(function(m) { return m.alive; }) : [];
    var tgtId = sb ? (sb.targetId || "boss") : "boss";

    if (M.isHumanEnemy(s, c, e) && !e.isHorde) {
      var eProf = M.inferHumanEnemyProfile(s, c, e);
      var ex = 258, ey = fy + 56;
      drawQueue.push({
        y: ey,
        draw: function() {
          M.drawSkeletalUnit(ctx, {
            x: ex, y: ey, scale: 0.90 * eProf.scale, facing: -1,
            roleKey: eProf.roleKey, rank: eProf.rank, pal: eProf.pal, auraCol: eProf.auraCol,
            label: eProf.name.split(" ")[0], hpPct: Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100),
            t: self._t, isEnemy: true, selected: tgtId === "boss", charging: !!e.charging,
            shield: !!(sb && sb.bossShield > 0), isShadow: eProf.isShadowMonarch
          });
        }
      });
      self._hitBoxes.push({ kind: "enemy", id: "boss", x: ex, y: ey - 28, r: 34 });
    } else if (e.isHorde && (e.count || 1) > 1) {
      // Живая стая из 2–6 настоящих анимированных монстров данного биома!
      var hRig = B.detectMonsterRig(s, c, e);
      var visCnt = Math.min(6, Math.max(2, Math.ceil((e.count / Math.max(1, e.maxCount)) * 6)));
      var coords = [[244, fy + 24], [286, fy + 26], [322, fy + 34], [238, fy + 54], [278, fy + 60], [318, fy + 66]];
      for (var h = 0; h < visCnt; h++) {
        (function(hIdx) {
          var cp = coords[hIdx];
          drawQueue.push({
            y: cp[1],
            draw: function() {
              B.drawMonsterModel(ctx, {
                x: cp[0], y: cp[1], scale: 0.64, rigObj: hRig,
                label: hIdx === 0 ? ("×" + e.count) : "",
                hpPct: null, t: self._t + hIdx * 0.7, charging: e.charging && hIdx === 0
              });
            }
          });
        })(h);
      }
    } else {
      var mRig = B.detectMonsterRig(s, c, e);
      var backMin = aliveMinions.filter(function(m) { return m.role !== "tank"; });
      var frontMin = aliveMinions.filter(function(m) { return m.role === "tank"; });

      backMin.forEach(function(mn, idx) {
        var mx = 324 - idx * 12, my = fy + 28 + idx * 32;
        drawQueue.push({
          y: my,
          draw: function() { B.drawRetinueMinion(ctx, mn, mx, my, 0.62, self._t + idx, tgtId === mn.id); }
        });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: mx, y: my - 22, r: 24 });
      });

      var bossX = aliveMinions.length ? 268 : 262, bossY = fy + 56;
      var bossSc = (c.isMonarch || c.isWorldBoss144 || c.mode === "architect_boss") ? 1.08 : (c.isBoss ? 0.98 : 0.84);
      drawQueue.push({
        y: bossY,
        draw: function() {
          B.drawMonsterModel(ctx, {
            x: bossX, y: bossY, scale: bossSc, rigObj: mRig,
            label: e.name.split(" ")[0],
            hpPct: Math.round((Math.max(0, e.hp) / Math.max(1, e.maxHp)) * 100),
            t: self._t, selected: tgtId === "boss", charging: !!e.charging,
            shield: !!(sb && sb.bossShield > 0), isBoss: !!(c.isBoss || c.isMonarch)
          });
        }
      });
      self._hitBoxes.push({ kind: "enemy", id: "boss", x: bossX, y: bossY - 28, r: 36 });

      frontMin.forEach(function(mn, idx) {
        var tx = 216, ty = fy + 58 + idx * 18;
        drawQueue.push({
          y: ty,
          draw: function() { B.drawRetinueMinion(ctx, mn, tx, ty, 0.68, self._t + 1.5, tgtId === mn.id); }
        });
        self._hitBoxes.push({ kind: "enemy", id: mn.id, x: tx, y: ty - 22, r: 24 });
      });
    }

    drawQueue.sort(function(a, b) { return a.y - b.y; });
    drawQueue.forEach(function(item) { item.draw(); });
  };

  // Версия v1.7.2 (Этап 5.3)
  if (SL.core && SL.core.state) {
    var origMig172 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig172.call(this, raw);
      if (s) s.version = "1.7.2";
      return s;
    };
    SL.core.state.VERSION = "1.7.2";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle172 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle172.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.7.2 (Этап 5.3) • 26 Фонов Биомов, Модельки всех Монстров, Орд, Свиты и 9 Монархов"
      );
    };
  }
})();
