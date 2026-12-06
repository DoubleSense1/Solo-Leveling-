window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 2 • ЭТАП 2А (v1.6.2): БОИ 1 НА 1 В АРЕНЕ 2.0 (CANVAS 60FPS)
// - Реалистичные скелетные 2D-модельки (суставы, плащ, 7 классов оружия/брони)
// - Атмосферный ночной Колизей Сеула (колонны, факелы, прожекторы, мана-пыль)
// - Напряжённый бой: комбо-серии, блок/парирование с контратакой, уклонение с послеобразом,
//   кровотечение, «Второе дыхание» на <30% ОЗ и кинематографичный Лимит-Брейк!
// ==========================================
SL.core.arenaDuel162 = {
  _raf: null,
  _timers: [],

  st: {
    bet: 100000,
    league: "ALL", // ALL | MID | A | TOP
    pick: 0,
    running: false,
    speed: 1,
    fighters: [],
    odds: [1.9, 1.9],
    winner: -1,
    t: 0,
    shake: 0,
    dimAlpha: 0,
    bannerTxt: "",
    bannerTimer: 0,
    actionBusy: false,
    slashes: [],     // дуги ударов
    projectiles: [], // снаряды магов/стрелков
    particles: [],   // искры, кровь, мана, дым
    waves: [],       // ударные кольца
    pops: [],        // цифры урона и статусов
    ambient: [],     // парящие частицы Колизея
    lastMsg: "Выбери бойца и нажми «⚔️ НАЧАТЬ ДУЭЛЬ»!",
    history: []
  },

  addTimer: function(t) { this._timers.push(t); return t; },

  stopAllTimers: function() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
      this._timers = [];
    }
    this.st.running = false;
    this.st.actionBusy = false;
  },

  getRankColor: function(rk) {
    var m = { E: "#94a3b8", D: "#34d399", C: "#38bdf8", B: "#818cf8", A: "#f43f5e", S: "#facc15", "S+": "#fb923c", SS: "#c084fc" };
    return m[rk] || "#38bdf8";
  },

  // Палитра класса (легко расширяется именными скинами в Этапе 2Б!)
  getFighterPalette: function(f, side) {
    var base = side === 0
      ? { armor: "#1e3a8a", armorHi: "#3b82f6", cloth: "#172554", cape: "#1d4ed8", trim: "#93c5fd", hair: "#f8fafc", eye: "#38bdf8", blade: "#e2e8f0", edge: "#38bdf8", skin: "#f5cfa0" }
      : { armor: "#7f1d1d", armorHi: "#dc2626", cloth: "#450a0a", cape: "#991b1b", trim: "#fca5a5", hair: "#1e293b", eye: "#fb7185", blade: "#fef08a", edge: "#f97316", skin: "#f1c493" };

    var rk = f.roleKey || "fighter";
    if (rk === "assassin") {
      base.armor = side === 0 ? "#1e1b4b" : "#3b0764";
      base.armorHi = side === 0 ? "#4338ca" : "#7e22ce";
      base.cape = "#0f172a";
      base.edge = "#c084fc";
      base.eye = "#e879f9";
    } else if (rk === "tank") {
      base.armor = side === 0 ? "#334155" : "#451a03";
      base.armorHi = side === 0 ? "#64748b" : "#92400e";
      base.trim = "#facc15";
      base.edge = "#fde047";
    } else if (rk === "mage") {
      base.armor = side === 0 ? "#0c4a6e" : "#581c87";
      base.armorHi = side === 0 ? "#0284c7" : "#9333ea";
      base.trim = "#fde047";
      base.edge = side === 0 ? "#38bdf8" : "#e879f9";
    } else if (rk === "healer") {
      base.armor = "#e2e8f0";
      base.armorHi = "#ffffff";
      base.cloth = side === 0 ? "#1d4ed8" : "#9f1239";
      base.cape = side === 0 ? "#2563eb" : "#be123c";
      base.trim = "#f59e0b";
      base.edge = "#fde047";
    } else if (rk === "ranger") {
      base.armor = side === 0 ? "#064e3b" : "#4c0519";
      base.armorHi = side === 0 ? "#059669" : "#9f1239";
      base.trim = "#6ee7b7";
      base.edge = "#34d399";
    }
    return base;
  },

  makeFighter: function(h, side) {
    var rk = h.officialRank || h.rank || "B";
    var role = h.roleKey || "fighter";
    var spdMap = { assassin: 1.24, scout: 1.18, ranger: 1.15, fighter: 1.04, mage: 1.00, healer: 0.96, tank: 0.88 };
    var homeX = side === 0 ? 82 : 238;
    var f = {
      id: h.id, name: h.name, flag: h.flag || "🇰🇷",
      rank: rk, role: h.role || "Боец", roleKey: role,
      guild: h.guild || "Одиночка", signature: h.signature || "Техника Маны",
      power: h.power || 500,
      hp: Math.max(400, h.hp || 800), maxHp: Math.max(400, h.hp || 800),
      atk: Math.max(45, h.atk || 90), def: Math.max(15, h.def || 30),
      crit: Math.min(48, h.crit || 18),
      spd: spdMap[role] || 1.0,
      side: side, facing: side === 0 ? 1 : -1,
      homeX: homeX, x: homeX, y: 170,
      atb: 10 + Math.floor(Math.random() * 18),
      limit: 0, shield: 0, bleed: 0, secondWindUsed: false, secondWindBuff: 0,
      anim: "idle", animT: 0, animDur: 0.5,
      hitFlash: 0, auraBoost: 0,
      afterimages: [],
      isRanged: (role === "mage" || role === "ranger" || role === "healer")
    };
    f.pal = this.getFighterPalette(f, side);
    return f;
  },

  simulateWinRate: function(f0, f1) {
    var w0 = 0, N = 220;
    for (var r = 0; r < N; r++) {
      var a = { hp: f0.maxHp, maxHp: f0.maxHp, atk: f0.atk, def: f0.def, crit: f0.crit, spd: f0.spd, role: f0.roleKey, atb: 0, lim: 0, sh: 0, sw: false, swB: 0, bl: 0 };
      var b = { hp: f1.maxHp, maxHp: f1.maxHp, atk: f1.atk, def: f1.def, crit: f1.crit, spd: f1.spd, role: f1.roleKey, atb: 0, lim: 0, sh: 0, sw: false, swB: 0, bl: 0 };
      var g = 0;
      while (a.hp > 0 && b.hp > 0 && g < 380) {
        g++;
        a.atb += a.spd * (a.swB > 0 ? 14 : 12);
        b.atb += b.spd * (b.swB > 0 ? 14 : 12);
        var actList = [];
        if (a.atb >= 100) actList.push([a, b]);
        if (b.atb >= 100) actList.push([b, a]);
        for (var i = 0; i < actList.length; i++) {
          var att = actList[i][0], def = actList[i][1];
          if (att.hp <= 0 || def.hp <= 0) continue;
          att.atb -= 100;
          if (att.bl > 0) { att.hp -= Math.round(att.maxHp * 0.035); att.bl--; if (att.hp <= 0) break; }
          if (att.swB > 0) att.swB--;
          var isLim = att.lim >= 100;
          if (isLim) att.lim = 0;
          if (isLim && att.role === "healer") att.hp = Math.min(att.maxHp, att.hp + Math.round(att.maxHp * 0.24));
          if (isLim && att.role === "tank") att.sh += Math.round(att.maxHp * 0.20);

          var dodgeCh = def.role === "assassin" ? 0.14 : (def.role === "scout" ? 0.12 : 0.06);
          if (!isLim && Math.random() < dodgeCh) continue;

          var parryCh = def.role === "tank" ? 0.17 : (def.role === "fighter" ? 0.12 : 0.06);
          var parried = !isLim && Math.random() < parryCh;

          var hits = isLim ? 3 : ((att.role === "assassin" && Math.random() < 0.35) ? 2 : 1);
          var perMult = isLim ? 0.66 : (hits === 2 ? 0.62 : 1.0);
          var totalD = 0;
          for (var h = 0; h < hits; h++) {
            var raw = att.atk * perMult * (0.9 + Math.random() * 0.22) * (att.swB > 0 ? 1.18 : 1.0);
            var red = raw - def.def * (isLim ? 0.32 : 0.58);
            var d = Math.max(Math.round(att.atk * 0.26 * perMult), Math.round(red));
            if (Math.random() * 100 < att.crit + (isLim ? 20 : 0) + (att.swB > 0 ? 15 : 0)) d = Math.round(d * 1.52);
            if (parried) d = Math.round(d * 0.38);
            totalD += d;
          }
          if (def.sh > 0) { var ab = Math.min(def.sh, totalD); def.sh -= ab; totalD -= ab; }
          def.hp -= totalD;
          if (att.role === "assassin" && !parried && Math.random() < 0.28) def.bl = 2;
          if (parried && def.hp > 0) {
            var cD = Math.max(12, Math.round(def.atk * 0.62 - att.def * 0.45));
            att.hp -= cD;
          }
          if (!def.sw && def.hp > 0 && def.hp <= def.maxHp * 0.28) {
            def.sw = true; def.swB = 3; def.sh += Math.round(def.maxHp * 0.13);
          }
          att.lim = Math.min(100, att.lim + (isLim ? 0 : 25));
          def.lim = Math.min(100, def.lim + 34);
        }
      }
      if (a.hp > 0) w0++;
    }
    return Math.max(0.18, Math.min(0.82, w0 / N));
  },

  initAmbient: function() {
    var arr = [];
    for (var i = 0; i < 24; i++) {
      arr.push({ x: Math.random() * 320, y: Math.random() * 190, vy: -8 - Math.random() * 16, sz: 1 + Math.random() * 2, a: 0.2 + Math.random() * 0.5, col: i % 3 === 0 ? "#fde047" : (i % 3 === 1 ? "#38bdf8" : "#c084fc") });
    }
    this.st.ambient = arr;
  },

  rollMatch: function() {
    var st = this.st;
    if (st.running) return;
    var all = (SL.data.hunters || []).map(function(h) {
      return SL.core.world && SL.core.world.getHunterSnapshot ? SL.core.world.getHunterSnapshot(h) : h;
    }).filter(function(h) {
      return h && !h.isDead && h.id !== "kr_jinwoo" && (h.hp || 0) > 40;
    });
    var pool = all.filter(function(h) {
      var rk = h.officialRank || h.rank || "C";
      if (st.league === "MID") return rk === "D" || rk === "C" || rk === "B";
      if (st.league === "A") return rk === "A";
      if (st.league === "TOP") return rk === "S" || rk === "S+" || rk === "SS";
      return rk !== "E";
    });
    if (pool.length < 2) pool = all;
    if (pool.length < 2) return;

    var hA = pool[Math.floor(Math.random() * pool.length)];
    var near = pool.filter(function(x) { return x.id !== hA.id && x.power >= hA.power * 0.62 && x.power <= hA.power * 1.62; });
    var hB = near.length ? near[Math.floor(Math.random() * near.length)] : pool.find(function(x) { return x.id !== hA.id; });
    if (!hB) return;

    var c0 = this.makeFighter(hA, 0);
    var c1 = this.makeFighter(hB, 1);

    // Нормализуем HP для зрелищной дуэли (10–16 обменов ударами!)
    var avgAtk = Math.max(45, (c0.atk + c1.atk) / 2);
    var baseHp = avgAtk * 8.4;
    var r01 = Math.max(0.76, Math.min(1.34, c0.maxHp / Math.max(1, c1.maxHp)));
    c0.maxHp = Math.round(baseHp * Math.sqrt(r01)); c0.hp = c0.maxHp;
    c1.maxHp = Math.round(baseHp / Math.sqrt(r01)); c1.hp = c1.maxHp;

    var p0 = this.simulateWinRate(c0, c1);
    st.fighters = [c0, c1];
    st.odds = [
      Number(Math.max(1.22, Math.min(5.2, 0.94 / p0)).toFixed(2)),
      Number(Math.max(1.22, Math.min(5.2, 0.94 / (1 - p0))).toFixed(2))
    ];
    st.winner = -1;
    st.slashes = []; st.projectiles = []; st.particles = []; st.waves = []; st.pops = [];
    st.dimAlpha = 0; st.bannerTimer = 0; st.shake = 0;
    st.lastMsg = "Выбери бойца на арене Колизея и жми «⚔️ НАЧАТЬ ДУЭЛЬ»!";
    this.initAmbient();
  },

  openArena2: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    if (SL.core.casinoPhys154) SL.core.casinoPhys154.injectStyles();
    if (this.st.fighters.length < 2 || this.st.winner !== -1) this.rollMatch();
    this.renderUI();
    this.startIdleOrDraw();
  },

  startIdleOrDraw: function() {
    var self = this;
    var lastT = performance.now();
    if (this._raf) cancelAnimationFrame(this._raf);
    function loop(now) {
      var cv = document.getElementById("ad2-canvas");
      if (!cv) { self._raf = null; return; }
      var dt = Math.min(0.05, (now - lastT) / 1000) * (self.st.running ? (self.st.speed || 1) : 1);
      lastT = now;
      self.stepScene(dt);
      self.drawScene();
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  },

  setLeague: function(lg) { if (!this.st.running) { this.st.league = lg; this.rollMatch(); this.renderUI(); } },
  setPick: function(idx) { if (!this.st.running) { this.st.pick = idx; this.renderUI(); } },
  setBet: function(val) { if (!this.st.running) { this.st.bet = val; this.renderUI(); } },
  reroll: function() { if (!this.st.running) { this.rollMatch(); this.renderUI(); } },
  toggleSpeed: function() {
    this.st.speed = this.st.speed === 1 ? 2 : 1;
    var b = document.getElementById("ad2-spd-btn");
    if (b) b.textContent = this.st.speed === 2 ? "⏩ ×2" : "▶ ×1";
  },

  spawnSparks: function(x, y, col, n, spread) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = (spread || 75) * (0.3 + Math.random() * 0.9);
      this.st.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 25, sz: 2 + Math.random() * 3, col: col, life: 0.75 + Math.random() * 0.35 });
    }
  },

  spawnSlash: function(x, y, dir, col, big, angleOff) {
    this.st.slashes.push({ x: x, y: y, dir: dir, col: col, r: big ? 44 : 30, ang: angleOff || 0, life: 1.0 });
  },

  spawnPop: function(x, y, text, col, big) {
    this.st.pops.push({ x: x, y: y, text: text, col: col || "#fff", big: !!big, life: 1.0 });
  },

  setLog: function(txt) {
    this.st.lastMsg = txt;
    var el = document.getElementById("ad2-log");
    if (el) el.textContent = txt;
  },

  updateHudDOM: function() {
    for (var i = 0; i < 2; i++) {
      var f = this.st.fighters[i];
      if (!f) continue;
      var hpPct = Math.max(0, Math.round((f.hp / Math.max(1, f.maxHp)) * 100));
      var hb = document.getElementById("ad2-hp-" + i);
      var ht = document.getElementById("ad2-hptxt-" + i);
      var ab = document.getElementById("ad2-atb-" + i);
      var lb = document.getElementById("ad2-lim-" + i);
      if (hb) {
        hb.style.width = hpPct + "%";
        hb.style.background = hpPct <= 28 ? "linear-gradient(90deg,#dc2626,#fb7185)" : "linear-gradient(90deg,#16a34a,#4ade80)";
      }
      if (ht) ht.textContent = Math.max(0, f.hp).toLocaleString("ru-RU") + (f.shield > 0 ? (" 🛡" + f.shield) : "") + (f.bleed > 0 ? " 🩸" : "");
      if (ab) ab.style.width = Math.min(100, Math.round(f.atb)) + "%";
      if (lb) lb.style.width = Math.min(100, Math.round(f.limit)) + "%";
    }
  },

  startDuel: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.running) return;
    if (st.fighters.length < 2 || st.winner !== -1) this.rollMatch();
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 5);
    st.running = true;
    st.winner = -1;
    st.actionBusy = false;
    st.slashes = []; st.projectiles = []; st.particles = []; st.waves = []; st.pops = [];
    st.dimAlpha = 0; st.bannerTimer = 0; st.shake = 0;

    st.fighters.forEach(function(f, idx) {
      f.hp = f.maxHp; f.atb = 15 + idx * 6; f.limit = 0; f.shield = 0; f.bleed = 0;
      f.secondWindUsed = false; f.secondWindBuff = 0;
      f.x = f.homeX; f.anim = "idle"; f.animT = 0; f.hitFlash = 0; f.auraBoost = 0; f.afterimages = [];
    });

    st.lastMsg = "⚔️ ГОНГ КОЛИЗЕЯ! Дуэлянты вступили в схватку!";
    SL.core.state.saveRun();
    this.renderUI();
    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
    this.startIdleOrDraw();
  },

  // === ХОРЕОГРАФИЯ ОДНОГО НАПРЯЖЁННОГО ХОДА ===
  triggerTurn: function(attIdx) {
    var self = this, st = this.st;
    var defIdx = 1 - attIdx;
    var att = st.fighters[attIdx], def = st.fighters[defIdx];
    if (!att || !def || att.hp <= 0 || def.hp <= 0) return;

    st.actionBusy = true;
    att.atb = 0;
    var spd = st.speed || 1;
    var ms = function(v) { return Math.round(v / spd); };

    // Тик кровотечения у атакующего перед ходом
    if (att.bleed > 0) {
      var bD = Math.max(10, Math.round(att.maxHp * 0.035));
      att.hp = Math.max(0, att.hp - bD);
      att.bleed -= 1;
      this.spawnSparks(att.x, att.y - 36, "#ef4444", 7, 45);
      this.spawnPop(att.x, att.y - 72, "🩸 -" + bD, "#fb7185", false);
      this.updateHudDOM();
      if (att.hp <= 0) { this.finishMatch(defIdx); return; }
    }
    if (att.secondWindBuff > 0) att.secondWindBuff -= 1;

    var isLim = att.limit >= 100;
    if (isLim) {
      att.limit = 0;
      st.dimAlpha = 0.62;
      st.bannerTxt = "⚡ ЛИМИТ-БРЕЙК: " + att.name + " — «" + att.signature + "»!";
      st.bannerTimer = 1.35;
      att.auraBoost = 1.4;
      st.waves.push({ x: att.x, y: att.y - 34, r: 8, maxR: 72, col: "#fde047", life: 1.0 });
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    }

    // Спецэффекты Лимита Целителя и Танка
    if (isLim && att.roleKey === "healer") {
      var heal = Math.round(att.maxHp * 0.24);
      att.hp = Math.min(att.maxHp, att.hp + heal);
      this.spawnPop(att.x, att.y - 84, "💚 +" + heal.toLocaleString("ru-RU"), "#4ade80", true);
      this.spawnSparks(att.x, att.y - 36, "#4ade80", 14, 65);
    }
    if (isLim && att.roleKey === "tank") {
      var sh = Math.round(att.maxHp * 0.20);
      att.shield += sh;
      this.spawnPop(att.x, att.y - 84, "🛡 +" + sh.toLocaleString("ru-RU"), "#38bdf8", true);
      st.waves.push({ x: att.x, y: att.y - 34, r: 10, maxR: 54, col: "#38bdf8", life: 0.9 });
    }

    var dodgeCh = def.roleKey === "assassin" ? 0.14 : (def.roleKey === "scout" ? 0.12 : 0.06);
    var dodged = !isLim && (Math.random() < dodgeCh);
    var parryCh = def.roleKey === "tank" ? 0.17 : (def.roleKey === "fighter" ? 0.12 : 0.06);
    var parried = !isLim && !dodged && (Math.random() < parryCh);
    var hitsCount = isLim ? 3 : ((!dodged && !parried && att.roleKey === "assassin" && Math.random() < 0.38) ? 2 : 1);

    // Фаза 1: Замах / Рывок к цели (для ближников) или Каст снаряда (для дальников)
    var strikeX = def.homeX - att.facing * 42;
    if (att.isRanged) {
      att.anim = "cast"; att.animT = 0; att.animDur = 0.55;
      var pCol = att.roleKey === "healer" ? "#fde047" : (att.roleKey === "ranger" ? "#34d399" : att.pal.edge);
      this.addTimer(setTimeout(function() {
        var projCount = isLim ? 3 : 1;
        for (var pk = 0; pk < projCount; pk++) {
          (function(idxP) {
            self.addTimer(setTimeout(function() {
              st.projectiles.push({
                x: att.x + att.facing * 22, y: att.y - 42 + (idxP - (projCount - 1) / 2) * 10,
                tx: def.x, ty: def.y - 36,
                prog: 0, speed: 3.6, col: pCol, kind: att.roleKey, big: isLim
              });
            }, ms(idxP * 110)));
          })(pk);
        }
      }, ms(140)));
    } else {
      att.anim = "dash"; att.animT = 0; att.animDur = 0.24;
      att.dashFrom = att.x; att.dashTo = strikeX;
    }

    // Фаза 2: Контакт и нанесение серии ударов!
    var impactDelay = att.isRanged ? 340 : 230;
    this.addTimer(setTimeout(function() {
      if (!st.running) return;
      if (dodged) {
        def.anim = "dodge"; def.animT = 0; def.animDur = 0.38;
        def.afterimages.push({ x: def.x, y: def.y, alpha: 0.7 });
        self.spawnPop(def.x, def.y - 76, "💨 УКЛОН!", "#bae6fd", false);
        self.setLog("💨 " + def.name + " отпрыгнул от атаки " + att.name + "!");
        if (SL.core.audio) SL.core.audio.playSfx("ui_click");
        self.endTurnReturn(att, ms(360));
        return;
      }

      var totalDealt = 0, anyCrit = false;
      var perMult = isLim ? 0.66 : (hitsCount === 2 ? 0.62 : 1.0);

      for (var h = 0; h < hitsCount; h++) {
        (function(hitIdx) {
          self.addTimer(setTimeout(function() {
            if (!st.running || def.hp <= 0) return;
            if (!att.isRanged) {
              att.anim = (hitIdx % 2 === 0) ? "strike" : "combo2";
              att.animT = 0; att.animDur = 0.26;
            }
            var raw = att.atk * perMult * (0.9 + Math.random() * 0.22) * (att.secondWindBuff > 0 ? 1.18 : 1.0);
            var red = raw - def.def * (isLim ? 0.32 : 0.58);
            var dmg = Math.max(Math.round(att.atk * 0.26 * perMult), Math.round(red));
            var isCrit = Math.random() * 100 < (att.crit + (isLim ? 20 : 0) + (att.secondWindBuff > 0 ? 15 : 0));
            if (isCrit) { dmg = Math.round(dmg * 1.52); anyCrit = true; }
            if (parried) dmg = Math.round(dmg * 0.38);

            var blocked = 0;
            if (def.shield > 0) {
              blocked = Math.min(def.shield, dmg);
              def.shield -= blocked; dmg -= blocked;
            }
            def.hp = Math.max(0, def.hp - dmg);
            totalDealt += dmg;

            if (parried) {
              def.anim = "parry"; def.animT = 0; def.animDur = 0.36;
              self.spawnSparks(def.x - def.facing * 14, def.y - 40, "#fde047", 16, 95);
              st.waves.push({ x: def.x - def.facing * 14, y: def.y - 40, r: 5, maxR: 38, col: "#fde047", life: 0.75 });
              self.spawnPop(def.x, def.y - 84, "🛡 ПАРИРОВАНИЕ! -" + dmg, "#fde047", true);
              st.shake = Math.max(st.shake, 5);
            } else {
              def.anim = "hit"; def.animT = 0; def.animDur = 0.28;
              def.hitFlash = 1.0;
              self.spawnSlash(def.x, def.y - 38, att.facing, isLim ? "#fde047" : (isCrit ? "#fb923c" : att.pal.edge), isLim || isCrit, (hitIdx - 1) * 0.45);
              self.spawnSparks(def.x, def.y - 38, isLim ? "#fde047" : (isCrit ? "#fb923c" : "#fda4af"), isLim ? 14 : 9, isLim ? 105 : 75);
              if (isLim) st.waves.push({ x: def.x, y: def.y - 38, r: 6, maxR: 52, col: att.pal.edge, life: 0.8 });
              self.spawnPop(def.x + (hitIdx - (hitsCount - 1) / 2) * 14, def.y - 76 - hitIdx * 12, (isCrit ? "⚡-" : "-") + dmg.toLocaleString("ru-RU") + (blocked > 0 ? "🛡" : ""), isLim ? "#fde047" : (isCrit ? "#fb923c" : "#fda4af"), isLim || isCrit);
              st.shake = Math.max(st.shake, isLim ? 10 : (isCrit ? 7 : 3.5));
            }
            if (SL.core.audio) SL.core.audio.playSfx(isCrit || isLim ? "coin" : "ui_click");
            self.updateHudDOM();
          }, ms(hitIdx * 170)));
        })(h);
      }

      // Пост-обработка серии: кровоток, контратака при парировании, Второе дыхание, проверка K.O.!
      self.addTimer(setTimeout(function() {
        if (!st.running) return;
        att.limit = Math.min(100, att.limit + (isLim ? 0 : 25));
        def.limit = Math.min(100, def.limit + 34);

        if (def.hp <= 0) {
          self.finishMatch(attIdx);
          return;
        }

        // Кровотечение от Ассасина
        if (att.roleKey === "assassin" && !parried && Math.random() < 0.30) {
          def.bleed = 2;
          self.spawnPop(def.x, def.y - 94, "🩸 КРОВОТОК!", "#f43f5e", false);
        }

        // Контратака после Парирования!
        if (parried && def.hp > 0) {
          var ctrDmg = Math.max(15, Math.round(def.atk * 0.62 - att.def * 0.45));
          att.hp = Math.max(0, att.hp - ctrDmg);
          att.hitFlash = 0.9;
          def.anim = "strike"; def.animT = 0; def.animDur = 0.28;
          self.spawnSlash(att.x, att.y - 38, def.facing, "#fde047", false, 0.3);
          self.spawnSparks(att.x, att.y - 38, "#fde047", 10, 80);
          self.spawnPop(att.x, att.y - 80, "⚔️ КОНТРА -" + ctrDmg, "#38bdf8", true);
          self.setLog("🛡⚡ " + def.name + " спарировал и нанёс контрудар (-" + ctrDmg + " ОЗ)!");
          self.updateHudDOM();
          if (att.hp <= 0) { self.finishMatch(defIdx); return; }
        } else {
          var hitWord = hitsCount > 1 ? (" (Серия ×" + hitsCount + ")") : "";
          self.setLog((isLim ? "⚡ " : "⚔️ ") + att.name + hitWord + " → " + def.name + ": -" + totalDealt.toLocaleString("ru-RU") + " ОЗ" + (anyCrit ? " КРИТ!" : "!"));
        }

        // 🔥 ВТОРОЕ ДЫХАНИЕ при падении ниже 28% ОЗ (1 раз за бой — драматический камбэк!)
        if (!def.secondWindUsed && def.hp > 0 && def.hp <= def.maxHp * 0.28) {
          def.secondWindUsed = true;
          def.secondWindBuff = 3;
          var gritSh = Math.round(def.maxHp * 0.13);
          def.shield += gritSh;
          def.auraBoost = 1.6;
          st.waves.push({ x: def.x, y: def.y - 36, r: 8, maxR: 66, col: "#f97316", life: 1.0 });
          self.spawnPop(def.x, def.y - 96, "🔥 ВТОРОЕ ДЫХАНИЕ!", "#fb923c", true);
          self.setLog("🔥 " + def.name + " пробудил ВТОРОЕ ДЫХАНИЕ (+🛡" + gritSh + ", +АТК и Крит)!");
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        }

        self.updateHudDOM();
        self.endTurnReturn(att, ms(240));
      }, ms(hitsCount * 170 + 80)));
    }, ms(impactDelay)));
  },

  endTurnReturn: function(att, delayMs) {
    var self = this, st = this.st;
    this.addTimer(setTimeout(function() {
      if (!st.running) return;
      if (Math.abs(att.x - att.homeX) > 3) {
        att.anim = "return"; att.animT = 0; att.animDur = 0.22;
        att.dashFrom = att.x; att.dashTo = att.homeX;
      }
      self.addTimer(setTimeout(function() {
        att.x = att.homeX;
        att.anim = "idle";
        st.actionBusy = false;
      }, Math.round(230 / (st.speed || 1))));
    }, delayMs));
  },

  finishMatch: function(winIdx) {
    var s = SL.core.state.run, st = this.st;
    st.running = false;
    st.actionBusy = false;
    st.winner = winIdx;
    var winF = st.fighters[winIdx], loseF = st.fighters[1 - winIdx];
    winF.x = winF.homeX; winF.anim = "victory"; winF.animT = 0;
    loseF.anim = "ko"; loseF.animT = 0; loseF.hp = 0;
    st.shake = 12;
    st.waves.push({ x: loseF.x, y: loseF.y - 30, r: 8, maxR: 92, col: "#f43f5e", life: 1.0 });
    this.spawnSparks(loseF.x, loseF.y - 34, "#fde047", 22, 120);
    this.updateHudDOM();

    var wonBet = (winIdx === st.pick);
    if (wonBet) {
      var payout = Math.round(st.bet * st.odds[winIdx]);
      s.won += payout;
      st.lastMsg = "🏆 ПОБЕДИЛ " + winF.name.toUpperCase() + "! Выигрыш +₩" + payout.toLocaleString("ru-RU") + " (×" + st.odds[winIdx] + ")!";
      if (SL.core.audio) SL.core.audio.playSfx(st.odds[winIdx] >= 2.5 ? "jackpot" : "victory");
      SL.ui.toast("⚔️ Победа на Арене: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.lastMsg = "💀 K.O.! Победил " + winF.name + " (×" + st.odds[winIdx] + "). Ставка сгорела.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    st.history.unshift({ name: winF.name.split(" ")[0], won: wonBet, odd: st.odds[winIdx] });
    if (st.history.length > 6) st.history.pop();
    SL.core.state.saveRun();

    var self = this;
    this.addTimer(setTimeout(function() {
      self.renderUI();
      SL.ui.render();
    }, 850));
  },

  stepScene: function(dt) {
    var st = this.st;
    st.t += dt;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 28);
    if (st.dimAlpha > 0) st.dimAlpha = Math.max(0, st.dimAlpha - dt * 0.75);
    if (st.bannerTimer > 0) st.bannerTimer = Math.max(0, st.bannerTimer - dt);

    // ATB-наполнение во время боя
    if (st.running && !st.actionBusy && st.fighters.length === 2) {
      var f0 = st.fighters[0], f1 = st.fighters[1];
      f0.atb = Math.min(100, f0.atb + f0.spd * (f0.secondWindBuff > 0 ? 52 : 44) * dt);
      f1.atb = Math.min(100, f1.atb + f1.spd * (f1.secondWindBuff > 0 ? 52 : 44) * dt);
      this.updateHudDOM();
      if (f0.atb >= 100 && f1.atb >= 100) this.triggerTurn(Math.random() < 0.5 ? 0 : 1);
      else if (f0.atb >= 100) this.triggerTurn(0);
      else if (f1.atb >= 100) this.triggerTurn(1);
    }

    // Анимации бойцов
    st.fighters.forEach(function(f) {
      f.animT += dt;
      if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt * 4.5);
      if (f.auraBoost > 0) f.auraBoost = Math.max(0, f.auraBoost - dt * 1.1);
      if ((f.anim === "dash" || f.anim === "return") && f.animDur > 0) {
        var pr = Math.min(1, f.animT / f.animDur);
        var ease = 1 - Math.pow(1 - pr, 3);
        f.x = f.dashFrom + (f.dashTo - f.dashFrom) * ease;
        if (f.anim === "dash" && Math.random() < 0.55) {
          f.afterimages.push({ x: f.x, y: f.y, alpha: 0.45 });
        }
      } else if (f.anim === "dodge") {
        var dp = Math.min(1, f.animT / Math.max(0.01, f.animDur));
        f.x = f.homeX - f.facing * Math.sin(dp * Math.PI) * 26;
        if (dp >= 1) { f.x = f.homeX; f.anim = "idle"; }
      } else if (f.anim === "hit" && f.animT >= f.animDur) {
        f.anim = "idle";
      } else if ((f.anim === "strike" || f.anim === "combo2" || f.anim === "cast" || f.anim === "parry") && f.animT >= f.animDur) {
        f.anim = "idle";
      }
      for (var ai = f.afterimages.length - 1; ai >= 0; ai--) {
        f.afterimages[ai].alpha -= dt * 2.2;
        if (f.afterimages[ai].alpha <= 0) f.afterimages.splice(ai, 1);
      }
    });

    // Снаряды
    for (var pr = st.projectiles.length - 1; pr >= 0; pr--) {
      var pj = st.projectiles[pr];
      pj.prog += dt * pj.speed;
      var cx = pj.x + (pj.tx - pj.x) * pj.prog;
      var cy = pj.y + (pj.ty - pj.y) * pj.prog;
      if (Math.random() < 0.7) {
        st.particles.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 18, sz: pj.big ? 3.5 : 2.2, col: pj.col, life: 0.45 });
      }
      if (pj.prog >= 1) st.projectiles.splice(pr, 1);
    }

    // Дуги ударов, волны, частицы, фоновая мана и тексты
    for (var sl = st.slashes.length - 1; sl >= 0; sl--) { st.slashes[sl].life -= dt * 4.2; if (st.slashes[sl].life <= 0) st.slashes.splice(sl, 1); }
    for (var w = st.waves.length - 1; w >= 0; w--) { var wv = st.waves[w]; wv.r += (wv.maxR - wv.r) * Math.min(1, dt * 10); wv.life -= dt * 2.4; if (wv.life <= 0) st.waves.splice(w, 1); }
    for (var p = st.particles.length - 1; p >= 0; p--) { var pt = st.particles[p]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt * 1.8; if (pt.life <= 0) st.particles.splice(p, 1); }
    for (var pp = st.pops.length - 1; pp >= 0; pp--) { var po = st.pops[pp]; po.y -= 26 * dt; po.life -= dt * 1.15; if (po.life <= 0) st.pops.splice(pp, 1); }
    (st.ambient || []).forEach(function(am) { am.y += am.vy * dt; if (am.y < -5) { am.y = 195; am.x = Math.random() * 320; } });
  },

  // === СКЕЛЕТНАЯ ПРОРИСОВКА РЕАЛИСТИЧНОГО ОХОТНИКА ===
  drawSkeletalFighter: function(ctx, f, alphaOverride) {
    var t = this.st.t;
    var pal = f.pal;
    var rkCol = this.getRankColor(f.rank);
    var br = Math.sin(t * 3.6 + f.side * 2) * 1.6; // живое дыхание
    var p = Math.min(1, f.animT / Math.max(0.05, f.animDur || 0.3));

    // Вычисляем углы суставов по текущей анимации!
    var bodyLean = 0, bodyY = 0;
    var rArmAng = -0.35, rForeAng = -0.35; // правая рука с оружием
    var lArmAng = 0.35;                    // левая рука / щит
    var legF = 0.14, legB = -0.18;
    var koAngle = 0;

    if (f.anim === "dash") {
      bodyLean = 0.28; legF = 0.55; legB = -0.62; rArmAng = -1.15; lArmAng = 0.7;
    } else if (f.anim === "strike") {
      // Реалистичный замах -> рубящий пронос клинка!
      bodyLean = 0.22 - p * 0.1;
      rArmAng = -1.9 + p * 3.1;
      rForeAng = -0.4 + p * 0.5;
      legF = 0.42; legB = -0.48;
    } else if (f.anim === "combo2") {
      bodyLean = 0.18;
      rArmAng = 1.15 - p * 2.7;
      legF = 0.36; legB = -0.38;
    } else if (f.anim === "cast") {
      bodyLean = -0.08;
      rArmAng = -1.35 + Math.sin(p * Math.PI) * 0.45;
      lArmAng = -0.85;
    } else if (f.anim === "parry") {
      bodyLean = -0.12;
      rArmAng = -0.95; lArmAng = -0.75;
      legF = 0.32; legB = -0.35;
    } else if (f.anim === "dodge") {
      bodyLean = -0.26; bodyY = -Math.sin(p * Math.PI) * 16;
      legF = 0.4; legB = -0.1;
    } else if (f.anim === "hit") {
      bodyLean = -0.28 * Math.sin(p * Math.PI);
      rArmAng = 0.5; lArmAng = 0.6;
    } else if (f.anim === "ko") {
      var kp = Math.min(1, f.animT / 0.45);
      koAngle = -1.48 * kp;
      bodyY = kp * 14;
    } else if (f.anim === "victory") {
      bodyY = -Math.abs(Math.sin(t * 7)) * 10;
      rArmAng = -2.1 + Math.sin(t * 7) * 0.2;
    } else {
      rArmAng = -0.32 + Math.sin(t * 3.6 + f.side) * 0.06;
      lArmAng = 0.32 - Math.sin(t * 3.6 + f.side) * 0.06;
    }

    ctx.save();
    if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
    ctx.translate(f.x, f.y + bodyY);
    ctx.scale(f.facing, 1);

    // Аура ранга / Второго дыхания на земле
    if (alphaOverride === undefined && f.anim !== "ko") {
      var auraCol = f.secondWindBuff > 0 ? "#f97316" : (f.auraBoost > 0 ? "#fde047" : rkCol);
      var aRad = 22 + Math.sin(t * 5) * 3 + f.auraBoost * 8;
      var ag = ctx.createRadialGradient(0, 2, 2, 0, 2, aRad);
      ag.addColorStop(0, auraCol + "66");
      ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.ellipse(0, 2, aRad, aRad * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      // Тень
      ctx.fillStyle = "rgba(0,0,0,0.58)";
      ctx.beginPath(); ctx.ellipse(0, 3, 16, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.rotate(koAngle);

    // 1. Развевающийся плащ (многосегментный)
    var capeWave = Math.sin(t * 6 + f.side) * 5 + (f.anim === "dash" ? -12 : 0);
    ctx.fillStyle = pal.cape;
    ctx.beginPath();
    ctx.moveTo(-4, -52 + br);
    ctx.quadraticCurveTo(-18 + capeWave * 0.4, -34, -22 + capeWave, -10);
    ctx.lineTo(-8 + capeWave * 0.5, -12);
    ctx.lineTo(2, -48 + br);
    ctx.closePath();
    ctx.fill();

    // 2. Дальняя нога (бедро + голень + сапог)
    function drawLeg(hipX, hipY, ang, dark) {
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(ang);
      ctx.fillStyle = dark ? "#0f172a" : "#1e293b";
      ctx.beginPath(); ctx.roundRect(-4, 0, 8, 16, 3); ctx.fill();
      // Понож/сапог с бронированной пластиной
      ctx.fillStyle = dark ? pal.cloth : pal.armor;
      ctx.beginPath(); ctx.roundRect(-4.5, 14, 9, 15, 3); ctx.fill();
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-3.5, 14, 7, 2);
      ctx.beginPath(); ctx.roundRect(-4, 26, 12, 5, 2); ctx.fillStyle = dark ? pal.cloth : pal.armorHi; ctx.fill();
      ctx.restore();
    }
    drawLeg(-4, -30 + br * 0.5, legB, true);

    // 3. Дальняя рука (+ щит у Танка или второй кинжал у Ассасина)
    ctx.save();
    ctx.translate(-5, -50 + br);
    ctx.rotate(lArmAng + bodyLean);
    ctx.fillStyle = pal.cloth;
    ctx.beginPath(); ctx.roundRect(-3.5, 0, 7, 20, 3); ctx.fill();
    if (f.roleKey === "assassin") {
      // Второй кинжал
      ctx.fillStyle = pal.edge;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(14, 24); ctx.lineTo(3, 21); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 4. Передняя нога
    drawLeg(4, -30 + br * 0.5, legF, false);

    // 5. Торс (кираса с бликом, талия, пояс)
    ctx.save();
    ctx.translate(0, -30 + br);
    ctx.rotate(bodyLean);

    var tg = ctx.createLinearGradient(-10, -26, 10, 0);
    tg.addColorStop(0, pal.armor);
    tg.addColorStop(0.55, pal.armorHi);
    tg.addColorStop(1, pal.armor);
    ctx.fillStyle = f.hitFlash > 0.4 ? "#ffffff" : tg;
    ctx.beginPath();
    ctx.moveTo(-10, -25); ctx.lineTo(10, -25); ctx.lineTo(7, 0); ctx.lineTo(-7, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.2; ctx.stroke();

    // Нагрудный знак / пояс
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-8, -5, 16, 4);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(-2, -6, 4, 6);

    // Наплечник
    ctx.fillStyle = pal.armorHi;
    ctx.beginPath(); ctx.ellipse(9, -22, 6.5, 4.8, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.2; ctx.stroke();

    // 6. Голова, причёска/шлем и светящиеся глаза
    ctx.fillStyle = pal.skin;
    ctx.beginPath(); ctx.arc(1, -34, 8.2, 0, Math.PI * 2); ctx.fill();
    // Причёска / Шлем по классу
    if (f.roleKey === "tank") {
      ctx.fillStyle = pal.armorHi;
      ctx.beginPath(); ctx.arc(1, -35, 9, Math.PI, Math.PI * 2); ctx.lineTo(9, -30); ctx.lineTo(-7, -30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, -41); ctx.lineTo(-9, -49); ctx.moveTo(5, -41); ctx.lineTo(10, -49); ctx.stroke();
    } else if (f.roleKey === "assassin" || f.roleKey === "ranger") {
      ctx.fillStyle = pal.armor;
      ctx.beginPath(); ctx.moveTo(-9, -32); ctx.quadraticCurveTo(0, -47, 10, -35); ctx.lineTo(-4, -29); ctx.closePath(); ctx.fill();
    } else if (f.roleKey === "mage") {
      ctx.fillStyle = pal.armor;
      ctx.beginPath(); ctx.moveTo(-10, -38); ctx.lineTo(12, -38); ctx.lineTo(0, -52); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.3; ctx.stroke();
    } else {
      // Динамическая аниме-причёска воина/охотника
      ctx.fillStyle = pal.hair;
      ctx.beginPath();
      ctx.moveTo(-8, -34); ctx.lineTo(-10, -43); ctx.lineTo(-3, -41); ctx.lineTo(1, -47);
      ctx.lineTo(6, -41); ctx.lineTo(11, -43); ctx.lineTo(9, -35); ctx.closePath(); ctx.fill();
    }
    if (f.roleKey === "healer") {
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(1, -46, 9, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Глаз (светящийся взгляд охотника!)
    ctx.fillStyle = pal.eye;
    ctx.fillRect(3.5, -35.5, 4, 2.2);

    // 7. Передняя рука + детальное ОРУЖИЕ класса!
    ctx.save();
    ctx.translate(6, -21);
    ctx.rotate(rArmAng);
    // Плечо + предплечье + перчатка
    ctx.fillStyle = pal.armorHi;
    ctx.beginPath(); ctx.roundRect(-3.5, 0, 7, 13, 3); ctx.fill();
    ctx.translate(0, 12);
    ctx.rotate(rForeAng);
    ctx.fillStyle = pal.trim;
    ctx.beginPath(); ctx.roundRect(-3, 0, 6, 11, 2.5); ctx.fill();

    // Оружие в кисти (точка 0, 10)
    ctx.translate(0, 10);
    if (f.roleKey === "tank") {
      // Ростовой щит + тяжёлая булава
      ctx.fillStyle = pal.armorHi;
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(14, -12); ctx.lineTo(12, 16); ctx.lineTo(3, 22); ctx.lineTo(-3, 14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = rkCol; ctx.beginPath(); ctx.arc(5, 2, 4, 0, Math.PI * 2); ctx.fill();
    } else if (f.roleKey === "mage" || f.roleKey === "healer") {
      // Боевой посох с сияющей сферой маны
      ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -32); ctx.stroke();
      ctx.shadowColor = pal.edge; ctx.shadowBlur = 10;
      ctx.fillStyle = pal.edge;
      ctx.beginPath(); ctx.arc(0, -36, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-1.5, -37.5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    } else if (f.roleKey === "ranger") {
      // Энергетический лук
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-6, 0, 20, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(2, 18); ctx.stroke();
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(22, 0); ctx.stroke();
    } else if (f.roleKey === "assassin") {
      // Изогнутый светящийся кинжал
      ctx.shadowColor = pal.edge; ctx.shadowBlur = 8;
      ctx.fillStyle = pal.blade;
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(22, -8); ctx.lineTo(18, 2); ctx.lineTo(-1, 3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (f.roleKey === "scout") {
      // Длинное копьё/алебарда
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(30, 0); ctx.stroke();
      ctx.fillStyle = pal.edge;
      ctx.beginPath(); ctx.moveTo(28, -5); ctx.lineTo(42, 0); ctx.lineTo(28, 5); ctx.closePath(); ctx.fill();
    } else {
      // Двуручный Клинок Охотника с неоновой кромкой!
      ctx.shadowColor = pal.edge; ctx.shadowBlur = 9;
      ctx.fillStyle = pal.blade;
      ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(36, -5); ctx.lineTo(43, 0); ctx.lineTo(36, 4); ctx.lineTo(0, 3.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 1.6; ctx.stroke();
      // Гарда
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(-2, -7, 4, 14);
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // Сияющий щит-купол, если у бойца есть активный shield > 0!
    if (alphaOverride === undefined && f.shield > 0 && f.anim !== "ko") {
      ctx.strokeStyle = "rgba(56,189,248,0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(2, -16, 20, 34, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore(); // end torso
    ctx.restore(); // end fighter
  },

  drawScene: function() {
    var cv = document.getElementById("ad2-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.st;

    ctx.save();
    if (st.shake > 0) {
      ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
    }

    // 1. Ночное небо Колизея Сеула
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050816");
    sky.addColorStop(0.55, "#111834");
    sky.addColorStop(1, "#090d1c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Арки и колонны Колизея на заднем плане
    ctx.fillStyle = "rgba(30,41,59,0.62)";
    for (var col = 0; col < 7; col++) {
      var cx = col * 52 - 6;
      ctx.fillRect(cx, 38, 16, 108);
      ctx.beginPath();
      ctx.arc(cx + 34, 62, 18, Math.PI, 0);
      ctx.lineTo(cx + 52, 38); ctx.lineTo(cx + 16, 38); ctx.closePath();
      ctx.fill();
    }

    // Движущиеся лучи прожекторов стадиона
    var beamShift = Math.sin(st.t * 1.1) * 32;
    ctx.fillStyle = "rgba(56,189,248,0.065)";
    ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(115 + beamShift, 180); ctx.lineTo(165 + beamShift, 180); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(192,132,252,0.065)";
    ctx.beginPath(); ctx.moveTo(275, 0); ctx.lineTo(205 - beamShift, 180); ctx.lineTo(155 - beamShift, 180); ctx.closePath(); ctx.fill();

    // Две чаши огня (факелы Колизея слева и справа)
    [28, 292].forEach(function(bx, bi) {
      var flk = 12 + Math.sin(st.t * 12 + bi * 3) * 3;
      var bg = ctx.createRadialGradient(bx, 114, 2, bx, 114, flk * 2.2);
      bg.addColorStop(0, "rgba(253,224,71,0.7)");
      bg.addColorStop(0.5, "rgba(249,115,22,0.22)");
      bg.addColorStop(1, "rgba(249,115,22,0)");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, 114, flk * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#475569"; ctx.fillRect(bx - 7, 120, 14, 26);
      ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(bx, 115, 5, 0, Math.PI * 2); ctx.fill();
    });

    // 2. Перспективный пол Арены с магическим рунным кругом
    var flGrad = ctx.createLinearGradient(0, 142, 0, H);
    flGrad.addColorStop(0, "#1e293b");
    flGrad.addColorStop(1, "#090d1a");
    ctx.fillStyle = flGrad;
    ctx.fillRect(0, 142, W, H - 142);
    ctx.strokeStyle = "rgba(96,165,250,0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 142); ctx.lineTo(W, 142); ctx.stroke();

    // Перспективные линии плитки
    ctx.strokeStyle = "rgba(148,163,184,0.12)"; ctx.lineWidth = 1;
    for (var g = -4; g <= 4; g++) {
      ctx.beginPath(); ctx.moveTo(160 + g * 28, 142); ctx.lineTo(160 + g * 58, H); ctx.stroke();
    }

    // Светящийся рунный круг в центре арены
    ctx.strokeStyle = "rgba(168,85,247,0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(160, 174, 82, 18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(56,189,248,0.35)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(160, 174, 54, 11, 0, 0, Math.PI * 2); ctx.stroke();

    // Фоновые парящие искры маны
    (st.ambient || []).forEach(function(am) {
      ctx.globalAlpha = am.a; ctx.fillStyle = am.col;
      ctx.fillRect(am.x, am.y, am.sz, am.sz);
    });
    ctx.globalAlpha = 1;

    // Затемнение при Лимит-Брейке!
    if (st.dimAlpha > 0) {
      ctx.fillStyle = "rgba(2,6,23," + st.dimAlpha.toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Послеобразы и живые скелетные бойцы
    var self = this;
    st.fighters.forEach(function(f) {
      f.afterimages.forEach(function(ai) {
        var ghost = Object.assign({}, f, { x: ai.x, y: ai.y });
        self.drawSkeletalFighter(ctx, ghost, ai.alpha * 0.45);
      });
    });
    st.fighters.forEach(function(f) {
      self.drawSkeletalFighter(ctx, f);
    });

    // 4. Снаряды (стрелы, огненные шары, молнии)
    st.projectiles.forEach(function(pj) {
      var px = pj.x + (pj.tx - pj.x) * pj.prog;
      var py = pj.y + (pj.ty - pj.y) * pj.prog;
      ctx.save();
      ctx.shadowColor = pj.col; ctx.shadowBlur = 12;
      if (pj.kind === "ranger") {
        ctx.strokeStyle = pj.col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px - 10, py); ctx.lineTo(px + 10, py); ctx.stroke();
      } else {
        ctx.fillStyle = pj.col;
        ctx.beginPath(); ctx.arc(px, py, pj.big ? 9 : 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(px, py, pj.big ? 4 : 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // 5. Светящиеся дуги ударов (Arc Slash Trails!)
    st.slashes.forEach(function(sl) {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.scale(sl.dir, 1);
      ctx.rotate(sl.ang);
      ctx.globalAlpha = Math.max(0, sl.life);
      ctx.shadowColor = sl.col; ctx.shadowBlur = 14;
      ctx.strokeStyle = sl.col; ctx.lineWidth = 6 * sl.life; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-10, 0, sl.r, -1.1, 1.05); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.2 * sl.life;
      ctx.beginPath(); ctx.arc(-10, 0, sl.r, -0.85, 0.85); ctx.stroke();
      ctx.restore();
    });

    // 6. Ударные волны и частицы
    st.waves.forEach(function(wv) {
      ctx.globalAlpha = Math.max(0, wv.life * 0.75);
      ctx.strokeStyle = wv.col; ctx.lineWidth = 3.5 * wv.life;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2); ctx.stroke();
    });
    st.particles.forEach(function(pt) {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.col;
      ctx.fillRect(pt.x, pt.y, pt.sz, pt.sz);
    });
    ctx.globalAlpha = 1;

    // 7. Баннер Лимит-Брейка на сцене
    if (st.bannerTimer > 0 && st.bannerTxt) {
      ctx.fillStyle = "rgba(88,28,135,0.92)";
      ctx.fillRect(10, 8, W - 20, 24);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.6;
      ctx.strokeRect(10, 8, W - 20, 24);
      ctx.fillStyle = "#fef08a";
      ctx.font = "900 10.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(st.bannerTxt.slice(0, 44), W / 2, 23);
    }

    // 8. Цифры урона и статусы
    st.pops.forEach(function(po) {
      ctx.globalAlpha = Math.max(0, po.life);
      ctx.font = po.big ? "900 14px sans-serif" : "900 11.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#000"; ctx.fillText(po.text, po.x + 1, po.y + 1);
      ctx.fillStyle = po.col; ctx.fillText(po.text, po.x, po.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  renderUI: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;
    if (st.fighters.length < 2) this.rollMatch();
    var f0 = st.fighters[0], f1 = st.fighters[1];
    var run = st.running;

    function hudCard(f, idx) {
      var hpPct = Math.max(0, Math.round((f.hp / Math.max(1, f.maxHp)) * 100));
      var isPick = st.pick === idx;
      var borderC = st.winner === idx ? "#fde047" : (isPick ? "#38bdf8" : "rgba(148,163,184,0.28)");
      return '<div style="padding:6px;border-radius:8px;cursor:pointer;border:1.5px solid ' + borderC + ';background:' + (isPick ? "rgba(56,189,248,0.14)" : "rgba(2,6,23,0.5)") + ';" onclick="SL.core.arenaDuel162.setPick(' + idx + ')">' +
        '<div class="row-between" style="font-size:11px;margin-bottom:2px;">' +
          '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:74%;">' + (isPick ? "🎯" : "") + '<span class="rank-badge rank-' + f.rank + '" style="font-size:9px;padding:1px 4px;">' + f.rank + '</span> <b>' + f.name + '</b></span>' +
          '<span class="txt-gold" style="font-weight:900;">×' + st.odds[idx] + '</span>' +
        '</div>' +
        '<div class="txt-dim" style="font-size:9.5px;margin-bottom:4px;">' + f.role + ' • АТК ' + f.atk + ' • Защ ' + f.def + '</div>' +
        '<div class="row-between" style="font-size:9.5px;color:#86efac;"><span>HP</span><b id="ad2-hptxt-' + idx + '">' + Math.max(0, f.hp).toLocaleString("ru-RU") + '</b></div>' +
        '<div class="ff-bar-bg" style="margin-bottom:3px;"><div id="ad2-hp-' + idx + '" class="ff-bar-hp" style="width:' + hpPct + '%;"></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">' +
          '<div><div style="font-size:8.5px;color:#7dd3fc;">ATB</div><div class="ff-bar-bg" style="height:5px;"><div id="ad2-atb-' + idx + '" class="ff-bar-atb" style="width:' + Math.round(f.atb) + '%;"></div></div></div>' +
          '<div><div style="font-size:8.5px;color:#fde047;">LIMIT</div><div class="ff-bar-bg" style="height:5px;"><div id="ad2-lim-' + idx + '" class="ff-bar-lim" style="width:' + Math.round(f.limit) + '%;"></div></div></div>' +
        '</div>' +
      '</div>';
    }

    var leagues = '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' +
      [["ALL","Все"],["MID","D–B"],["A","A-Лига"],["TOP","S / SS"]].map(function(p) {
        return '<button class="chip ' + (st.league === p[0] ? "active" : "") + '" style="text-align:center;padding:4px 2px !important;font-size:10.5px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.setLeague(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var bets = [25000, 100000, 500000, 2000000, 5000000];
    var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
      return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.setBet(' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';

    var pickF = st.fighters[st.pick];

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚔️ КОЛИЗЕЙ СЕУЛА • ДУЭЛЬ 1 НА 1 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span>' +
          (run ? '<button id="ad2-spd-btn" class="chip active" style="padding:2px 8px !important;font-size:10.5px !important;" onclick="SL.core.arenaDuel162.toggleSpeed()">' + (st.speed === 2 ? "⏩ ×2" : "▶ ×1") + '</button>'
               : '<button class="btn btn-ghost" style="width:auto;padding:3px 8px;font-size:10.5px;" onclick="SL.core.arenaDuel162.reroll()">🔄 Другая пара</button>') +
        '</div>' +
        leagues +
        '<div class="cas-canvas-wrap"><canvas id="ad2-canvas" class="cas-canvas-el" width="320" height="204"></canvas></div>' +
        '<div class="ff-hud-box"><div class="grid-2" style="gap:6px;">' + hudCard(f0, 0) + hudCard(f1, 1) + '</div></div>' +
        '<div id="ad2-log" class="card" style="text-align:center;font-weight:800;font-size:11px;padding:6px;">' + st.lastMsg + '</div>' +
        betRow +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14px;font-weight:900;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaDuel162.startDuel()">' +
          (run ? "⚔️ ИДЁТ ДУЭЛЬ В КОЛИЗЕЕ..." : ("⚔️ ПОСТАВИТЬ НА " + pickF.name.toUpperCase() + " (×" + st.odds[st.pick] + " • ₩" + st.bet.toLocaleString("ru-RU") + ")")) +
        '</button>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ АРЕНЫ 2.0 (v1.6.2)
// ==========================================
(function() {
  if (SL.core.arenaBets152) {
    SL.core.arenaBets152.openArenaBets = function() {
      return SL.core.arenaDuel162.openArena2();
    };
  }
  if (SL.core.casinoPlus) {
    var origStop162 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop162) origStop162.call(this);
      SL.core.arenaDuel162.stopAllTimers();
    };
    var origVip162 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip162.call(this);
      html = html.replace(
        "Живые дуэли моделек охотников с ATB, снарядами и Лимит-Брейками • ставки до 5М ₩",
        "Скелетные 60fps модельки в Колизее • Парирования, Комбо, Второе дыхание и Лимиты!"
      );
      return html;
    };
  }

  // Версия v1.6.2 (Этап 2А)
  if (SL.core && SL.core.state) {
    var origMig162 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig162.call(this, raw);
      if (s) s.version = "1.6.2";
      return s;
    };
    SL.core.state.VERSION = "1.6.2";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle162 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle162.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.2 (Этап 2А) • Бои 1 на 1 в Колизее 2.0: Скелетные Модельки, Парирования и Комбо"
      );
    };
  }
})();
