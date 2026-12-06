window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1Б (v1.6.1):
// 1. 🐎 СКАЧКИ МОНСТРОВ 3.0+ (Погода на ипподроме, Табло 1-2-3-4, Слоу-мо Фотофиниш, Топ-2 и Точная Двойка ×11!)
// 2. ⛏️ ШАХТА КИРОК 2.0 (Красочный слот-выдаватель кирок, 3D-кубики с рудами/сундуками/кристаллами ×2,
//    ударные волны TNT, факелы, тряска камеры, летящие монеты и бонус глубины до ×25!)
// ==========================================

// ============================================================================
// ЧАСТЬ 1: АПГРЕЙД СКАЧЕК МОНСТРОВ 3.0+ (ПОВЕРХ derby_oval_v160.js)
// ============================================================================
(function() {
  var D = SL.core.derbyOval160;
  if (!D) return;

  D.WEATHERS_161 = [
    { id: "clear",  ico: "✨", name: "Ночные Прожекторы", tint: null },
    { id: "snow",   ico: "❄️", name: "Снежный Буран",     tint: "rgba(186,230,253,0.08)" },
    { id: "lava",   ico: "🔥", name: "Искры Кальдеры",    tint: "rgba(249,115,22,0.09)" },
    { id: "storm",  ico: "⚡", name: "Гроза Разлома",     tint: "rgba(96,165,250,0.09)" },
    { id: "shadow", ico: "🌑", name: "Теневой Туман",     tint: "rgba(168,85,247,0.10)" }
  ];

  // Новые поля состояния (3 вида ставок + погода + фотофиниш)
  D.st.betMode = "win";     // "win" (×3.8) | "top2" (×1.85) | "exacta" (×11.0)
  D.st.pick2 = 1;           // для Точной Двойки (2-е место)
  D.st.selectingSlot = 1;   // 1 или 2 (для Exacta)
  D.st.weather = D.WEATHERS_161[0];
  D.st.wParts = [];
  D.st.lightningAlpha = 0;
  D.st.photoFinish = false;
  D.st.photoFlash = 0;

  D.getModeOdds = function() {
    if (this.st.betMode === "top2") return 1.85;
    if (this.st.betMode === "exacta") return 11.0;
    return 3.8;
  };

  D.setBetMode = function(mode) {
    if (this.st.running) return;
    this.st.betMode = mode;
    this.st.odds = this.getModeOdds();
    if (mode === "exacta" && this.st.pick2 === this.st.pick) {
      this.st.pick2 = (this.st.pick + 1) % 4;
    }
    this.st.selectingSlot = 1;
    this.renderUI();
    this.drawFrame();
  };

  D.setSelectSlot = function(slot) {
    if (this.st.running) return;
    this.st.selectingSlot = slot;
    this.renderUI();
  };

  D.initWeatherParts = function() {
    var arr = [];
    for (var i = 0; i < 34; i++) {
      arr.push({
        x: Math.random() * 320,
        y: Math.random() * 236,
        vx: -10 - Math.random() * 24,
        vy: 18 + Math.random() * 35,
        sz: 1.5 + Math.random() * 2.5,
        a: 0.35 + Math.random() * 0.55
      });
    }
    this.st.wParts = arr;
  };

  var origRoll160 = D.rollLineup;
  D.rollLineup = function() {
    origRoll160.call(this);
    this.st.weather = this.WEATHERS_161[Math.floor(Math.random() * this.WEATHERS_161.length)];
    this.st.pick2 = (this.st.pick + 1) % 4;
    this.st.odds = this.getModeOdds();
    this.st.photoFinish = false;
    this.st.photoFlash = 0;
    this.initWeatherParts();
    this.st.feed = this.st.weather.ico + " " + this.st.weather.name + " • Полный рандом 360°! Выбери ставку и жми Старт.";
  };

  D.setPick = function(idx) {
    if (this.st.running) return;
    if (this.st.betMode === "exacta") {
      if (this.st.selectingSlot === 1) {
        this.st.pick = idx;
        if (this.st.pick2 === idx) this.st.pick2 = (idx + 1) % 4;
        this.st.selectingSlot = 2;
      } else {
        if (idx === this.st.pick) {
          this.st.pick = this.st.pick2;
        }
        this.st.pick2 = idx;
        this.st.selectingSlot = 1;
      }
    } else {
      this.st.pick = idx;
    }
    this.renderUI();
    this.drawFrame();
  };

  var origStart160 = D.startRace;
  D.startRace = function() {
    this.st.odds = this.getModeOdds();
    this.st.photoFinish = false;
    this.st.photoFlash = 0;
    this.st.lightningAlpha = 0;
    if (!this.st.wParts || !this.st.wParts.length) this.initWeatherParts();
    return origStart160.call(this);
  };

  // Переопределяем шаг физики: добавляем погоду, слоу-мо фотофиниш и живое табло 1-2-3-4!
  var origStep160 = D.stepPhysics;
  D.stepPhysics = function(dt) {
    var st = this.st;
    // Детект плотного финиша → включаем СЛОУ-МО ФОТОФИНИШ!
    var sorted = st.racers.slice().sort(function(a, b) {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.prog - a.prog;
    });
    var lead = sorted[0], second = sorted[1];
    var isCloseFinish = lead && second && !lead.finished && lead.prog >= 0.89 && (lead.prog - second.prog) <= 0.065;
    if (isCloseFinish && !st.photoFinish) {
      st.photoFinish = true;
      st.photoFlash = 0.85;
      st.feed = "📸 ФОТОФИНИШ! Ноздря в ноздрю на последней прямой!";
      var fEl = document.getElementById("d3-feed");
      if (fEl) fEl.textContent = st.feed;
      if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
    }
    if (st.winner !== -1) st.photoFinish = false;
    if (st.photoFlash > 0) st.photoFlash = Math.max(0, st.photoFlash - dt * 1.8);

    var effDt = st.photoFinish ? (dt * 0.36) : dt;

    // Погодные частицы
    var wId = st.weather ? st.weather.id : "clear";
    if (wId === "storm" && Math.random() < 0.015) st.lightningAlpha = 0.65;
    if (st.lightningAlpha > 0) st.lightningAlpha = Math.max(0, st.lightningAlpha - dt * 2.6);
    (st.wParts || []).forEach(function(wp) {
      if (wId === "lava") {
        wp.y -= wp.vy * 0.55 * dt; wp.x += Math.sin(st.t * 3 + wp.y * 0.05) * 14 * dt;
        if (wp.y < -5) { wp.y = 240; wp.x = Math.random() * 320; }
      } else {
        wp.x += wp.vx * dt; wp.y += wp.vy * dt;
        if (wp.y > 240) { wp.y = -4; wp.x = Math.random() * 320; }
        if (wp.x < -5) wp.x = 324;
      }
    });

    origStep160.call(this, effDt);

    // Живое табло 1-2-3-4
    var lbEl = document.getElementById("d3-live-order");
    if (lbEl && sorted.length === 4) {
      var medals = ["🥇", "🥈", "🥉", "4️⃣"];
      lbEl.innerHTML = sorted.map(function(r, pos) {
        return '<span style="color:' + r.laneCol + ';font-weight:900;">' + medals[pos] + ' #' + (r.lane + 1) + r.ico + '</span>';
      }).join(" <span style='opacity:.35;'>•</span> ");
    }
  };

  // Расширенный расчёт выигрыша под 3 вида ставок (Победитель / Топ-2 / Точная Двойка)!
  D.finishRace = function() {
    var s = SL.core.state.run, st = this.st;
    st.running = false;
    st.photoFinish = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    var ord = st.finishOrder;
    var r1 = st.racers[ord[0]], r2 = st.racers[ord[1]];
    var mult = this.getModeOdds();
    var wonBet = false;

    if (st.betMode === "win") wonBet = (ord[0] === st.pick);
    else if (st.betMode === "top2") wonBet = (ord[0] === st.pick || ord[1] === st.pick);
    else if (st.betMode === "exacta") wonBet = (ord[0] === st.pick && ord[1] === st.pick2);

    if (wonBet) {
      var payout = Math.round(st.bet * mult);
      s.won += payout;
      st.feed = "🏆 ЗАШЛО! 1-й: #" + (r1.lane + 1) + r1.ico + " • 2-й: #" + (r2.lane + 1) + r2.ico + " → +₩" + payout.toLocaleString("ru-RU") + " (×" + mult + ")!";
      if (SL.core.audio) SL.core.audio.playSfx(mult >= 10 ? "jackpot" : "victory");
      SL.ui.toast("🐎 Победа (×" + mult + "): +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.feed = "🏁 Финиш! 1-й: #" + (r1.lane + 1) + r1.ico + " " + r1.name + " • 2-й: #" + (r2.lane + 1) + r2.ico + " " + r2.name + ".";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    st.history.unshift({ ico: r1.ico, won: wonBet });
    if (st.history.length > 8) st.history.pop();

    SL.core.state.saveRun();
    var self = this;
    this.addTimer(setTimeout(function() {
      self.renderUI();
      self.drawFrame();
      SL.ui.render();
    }, 360));
  };

  // Дорисовываем погоду, прожекторы, лазерную линию и рамку Фотофиниша поверх стадиона!
  var origDraw160 = D.drawFrame;
  D.drawFrame = function() {
    origDraw160.call(this);
    var cv = document.getElementById("d3-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.st;
    var w = st.weather || this.WEATHERS_161[0];

    if (w.tint) {
      ctx.fillStyle = w.tint;
      ctx.fillRect(0, 0, W, H);
    }

    if (w.id === "clear") {
      // Движущиеся лучи прожекторов стадиона
      var a1 = Math.sin(st.t * 1.2) * 35;
      ctx.fillStyle = "rgba(253,224,71,0.06)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(130 + a1, H); ctx.lineTo(175 + a1, H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(190 - a1, H); ctx.lineTo(145 - a1, H); ctx.closePath(); ctx.fill();
    } else if (w.id === "snow" || w.id === "lava" || w.id === "storm" || w.id === "shadow") {
      (st.wParts || []).forEach(function(wp) {
        ctx.globalAlpha = wp.a;
        if (w.id === "snow") {
          ctx.fillStyle = "#e0f2fe";
          ctx.beginPath(); ctx.arc(wp.x, wp.y, wp.sz, 0, Math.PI * 2); ctx.fill();
        } else if (w.id === "lava") {
          ctx.fillStyle = wp.sz > 2.8 ? "#fde047" : "#f97316";
          ctx.fillRect(wp.x, wp.y, wp.sz, wp.sz);
        } else if (w.id === "storm") {
          ctx.strokeStyle = "#93c5fd"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(wp.x, wp.y); ctx.lineTo(wp.x - 4, wp.y + 9); ctx.stroke();
        } else {
          ctx.fillStyle = "#c084fc";
          ctx.beginPath(); ctx.arc(wp.x, wp.y, wp.sz * 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    }

    if (st.lightningAlpha > 0) {
      ctx.fillStyle = "rgba(224,242,254," + st.lightningAlpha.toFixed(2) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    // Эффект СЛОУ-МО ФОТОФИНИША!
    if (st.photoFinish || st.photoFlash > 0) {
      if (st.photoFlash > 0) {
        ctx.fillStyle = "rgba(255,255,255," + (st.photoFlash * 0.45).toFixed(2) + ")";
        ctx.fillRect(0, 0, W, H);
      }
      ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(160, 155); ctx.lineTo(160, 214); ctx.stroke();
      ctx.fillStyle = "rgba(15,23,42,0.82)";
      ctx.fillRect(88, 6, 144, 20);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5;
      ctx.strokeRect(88, 6, 144, 20);
      ctx.fillStyle = "#fde047";
      ctx.font = "900 10.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("📸 SLOW-MO ФОТОФИНИШ!", 160, 19);
    }
  };

  // Улучшенный UI с 3 режимами ставок, погодой и живым табло позиций 1-2-3-4!
  D.renderUI = function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;
    if (!st.racers.length) this.rollLineup();
    var run = st.running;
    var w = st.weather || this.WEATHERS_161[0];
    var mult = this.getModeOdds();

    var modeRow = '<div class="grid-3">' +
      [["win","🏆 1-й (×3.8)"],["top2","🥈 Топ-2 (×1.85)"],["exacta","🎯 1+2 (×11)"]].map(function(m) {
        return '<button class="chip ' + (st.betMode === m[0] ? "active" : "") + '" style="text-align:center;font-size:10px;padding:5px 2px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.derbyOval160.setBetMode(\'' + m[0] + '\')">' + m[1] + '</button>';
      }).join("") + '</div>';

    var exactaHint = (st.betMode === "exacta" && !run)
      ? '<div class="grid-2" style="gap:4px;">' +
          '<button class="chip ' + (st.selectingSlot === 1 ? "active" : "") + '" style="text-align:center;font-size:10px;" onclick="SL.core.derbyOval160.setSelectSlot(1)">🥇 1-е место: #' + (st.pick + 1) + ' ' + st.racers[st.pick].ico + '</button>' +
          '<button class="chip ' + (st.selectingSlot === 2 ? "active" : "") + '" style="text-align:center;font-size:10px;" onclick="SL.core.derbyOval160.setSelectSlot(2)">🥈 2-е место: #' + (st.pick2 + 1) + ' ' + st.racers[st.pick2].ico + '</button>' +
        '</div>'
      : '';

    var cardsHtml = '<div class="grid-2" style="gap:5px;">' + st.racers.map(function(r, idx) {
      var isP1 = st.pick === idx;
      var isP2 = (st.betMode === "exacta" && st.pick2 === idx);
      var isWin = st.winner === idx;
      var badge = isP1 ? (st.betMode === "exacta" ? "🥇" : "🎯") : (isP2 ? "🥈" : "");
      var borderC = isWin ? "#fde047" : (isP1 ? "#38bdf8" : (isP2 ? "#c084fc" : "rgba(148,163,184,0.22)"));
      return '<div class="card" style="padding:6px 8px;cursor:pointer;border-color:' + borderC + ';background:' + ((isP1 || isP2) ? "rgba(56,189,248,0.12)" : "") + ';" onclick="SL.core.derbyOval160.setPick(' + idx + ')">' +
        '<div class="row-between" style="font-size:11px;">' +
          '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:78%;">' +
            '<b style="color:' + r.laneCol + ';">#' + (idx + 1) + '</b> ' + badge + r.ico + ' <b>' + r.name + '</b>' +
          '</span>' +
          '<b id="d3-pct-' + idx + '" class="' + (isWin ? "txt-gold" : "txt-accent") + '" style="font-size:10.5px;">' + (r.finished ? ("#" + (st.finishOrder.indexOf(idx) + 1)) : (Math.round(r.prog * 100) + "%")) + '</b>' +
        '</div>' +
      '</div>';
    }).join("") + '</div>';

    var bets = [25000, 100000, 500000, 2000000, 5000000];
    var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
      return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.derbyOval160.setBet(' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';

    var sel1 = st.racers[st.pick], sel2 = st.racers[st.pick2];
    var btnLbl = st.betMode === "exacta"
      ? ("🏁 СТАРТ (🥇#" + (st.pick + 1) + sel1.ico + " + 🥈#" + (st.pick2 + 1) + sel2.ico + " • ×11)")
      : ("🏁 СТАРТ (#" + (st.pick + 1) + " " + sel1.ico + " • ×" + mult + " • ₩" + st.bet.toLocaleString("ru-RU") + ")");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🐎 СКАЧКИ 3.0+ • КРУГ 360° & ФОТОФИНИШ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b> • ' + w.ico + ' ' + w.name + '</span>' +
          (run ? '<button id="d3-spd-btn" class="chip active" style="padding:2px 8px !important;font-size:10.5px !important;" onclick="SL.core.derbyOval160.toggleSpeed()">' + (st.speed === 2 ? "⏩ ×2" : "▶ ×1") + '</button>'
               : '<button class="btn btn-ghost" style="width:auto;padding:3px 8px;font-size:10.5px;" onclick="SL.core.derbyOval160.reroll()">🔄 Новая четвёрка</button>') +
        '</div>' +
        '<div id="d3-live-order" class="card" style="text-align:center;font-size:11px;padding:4px 6px;">' +
          st.racers.map(function(r, i) { return '<span style="color:' + r.laneCol + ';font-weight:900;">#' + (i + 1) + r.ico + '</span>'; }).join(" • ") +
        '</div>' +
        '<div class="cas-canvas-wrap"><canvas id="d3-canvas" class="cas-canvas-el" width="320" height="236"></canvas></div>' +
        modeRow + exactaHint + cardsHtml +
        '<div id="d3-feed" class="card" style="text-align:center;font-weight:800;font-size:11px;padding:6px;">' + st.feed + '</div>' +
        betRow +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14px;font-weight:900;" ' + (run ? "disabled" : "") + ' onclick="SL.core.derbyOval160.startRace()">' +
          (run ? "🐎 ЗАБЕГ ИДЁТ..." : btnLbl) +
        '</button>' +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawFrame(); }, 10);
  };
})();

// ============================================================================
// ЧАСТЬ 2: ⛏️ ШАХТА КИРОК 2.0 (РЕАЛИСТИЧНАЯ КРАСОЧНАЯ КАЗИНО-ШАХТА НА CANVAS 60FPS)
// ============================================================================
SL.core.mineCasino161 = {
  _raf: null,
  _timers: [],

  PICK_TIERS: [
    { id: "wood",    rarity: "Обычная",     ico: "🪵", name: "Дубовая",     weight: 26, dur: 11, pwr: 1.2, bonus: 1.0,  col: "#d97706", edge: "#fef3c7", glow: "#f59e0b", trail: "rgba(245,158,11,0.35)" },
    { id: "stone",   rarity: "Необычная",   ico: "🪨", name: "Гранитная",   weight: 23, dur: 15, pwr: 1.8, bonus: 1.05, col: "#94a3b8", edge: "#f8fafc", glow: "#cbd5e1", trail: "rgba(203,213,225,0.35)" },
    { id: "iron",    rarity: "Редкая",      ico: "⛓️", name: "Стальная",    weight: 19, dur: 20, pwr: 2.6, bonus: 1.15, col: "#38bdf8", edge: "#e0f2fe", glow: "#0ea5e9", trail: "rgba(56,189,248,0.45)" },
    { id: "gold",    rarity: "Эпическая",   ico: "🪙", name: "Золотая",     weight: 14, dur: 25, pwr: 3.6, bonus: 1.40, col: "#facc15", edge: "#fef9c3", glow: "#eab308", trail: "rgba(250,204,21,0.55)" },
    { id: "diamond", rarity: "Легендарная", ico: "💎", name: "Алмазная",    weight: 10, dur: 33, pwr: 5.2, bonus: 1.35, col: "#22d3ee", edge: "#ecfeff", glow: "#06b6d4", trail: "rgba(34,211,238,0.6)", pierce: true },
    { id: "thunder", rarity: "Штормовая",   ico: "⚡", name: "Громовая",    weight: 5,  dur: 38, pwr: 6.4, bonus: 1.45, col: "#a855f7", edge: "#f3e8ff", glow: "#c084fc", trail: "rgba(192,132,252,0.65)", splash: true },
    { id: "mythic",  rarity: "МИФИЧЕСКАЯ",  ico: "🌌", name: "Кирка Бездны",weight: 3,  dur: 48, pwr: 8.5, bonus: 1.75, col: "#ec4899", edge: "#fdf2f8", glow: "#f43f5e", trail: "rgba(244,63,94,0.7)", splash: true, mega: true }
  ],

  LAYERS: [
    { minR: 0,  maxR: 3,  zone: "Верхний слой",     multZ: 1,  hp: 1.4, val: 0.025, base: "#78350f", top: "#a16207", side: "#451a03", ore: "#d97706", gem: null },
    { minR: 4,  maxR: 7,  zone: "Медные Жилы",      multZ: 1.5,hp: 2.6, val: 0.055, base: "#475569", top: "#64748b", side: "#1e293b", ore: "#fb923c", gem: "copper" },
    { minR: 8,  maxR: 11, zone: "Изумрудный Слой",  multZ: 2.5,hp: 4.2, val: 0.11,  base: "#334155", top: "#475569", side: "#0f172a", ore: "#34d399", gem: "emerald" },
    { minR: 12, maxR: 16, zone: "Золотая Шахта",    multZ: 4,  hp: 6.5, val: 0.22,  base: "#27272a", top: "#3f3f46", side: "#09090b", ore: "#facc15", gem: "gold" },
    { minR: 17, maxR: 21, zone: "Рубиновые Глубины",multZ: 7,  hp: 9.8, val: 0.45,  base: "#31102f", top: "#581c87", side: "#18061c", ore: "#fb7185", gem: "ruby" },
    { minR: 22, maxR: 25, zone: "Алмазная Бездна",  multZ: 12, hp: 14,  val: 0.95,  base: "#0c2461", top: "#1e40af", side: "#06102b", ore: "#38bdf8", gem: "diamond" },
    { minR: 26, maxR: 28, zone: "ТРОН СОКРОВИЩ",    multZ: 25, hp: 19,  val: 2.40,  base: "#4c1d95", top: "#7c3aed", side: "#2e1065", ore: "#fde047", gem: "vault" }
  ],

  COLS: 6,
  ROWS: 29,
  CELL: 44,
  LEFT: 28,
  TOP: 58,

  st: {
    bet: 100000,
    pack: 3, // 1 | 3 | 5
    speed: 1,
    phase: "idle", // idle | rolling | mining | done
    grid: [],
    picks: [],
    slotCards: [],
    particles: [],
    waves: [],
    coins: [],
    pops: [],
    camY: 0,
    shake: 0,
    earned: 0,
    runMult: 1, // удваивается при разбитии Кристалла ×2!
    maxDepth: 0,
    brokenCnt: 0,
    combo: 0,
    t: 0,
    lastMsg: "Запусти слот-выдачу кирок — ломай 3D-кубики, взрывай TNT и прорывайся к Сокровищнице (×25)!"
  },

  addTimer: function(t) { this._timers.push(t); return t; },

  stopAllTimers: function() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
      this._timers = [];
    }
    this.st.phase = "idle";
  },

  getTotalCost: function() {
    var k = this.st.pack === 5 ? 4.2 : (this.st.pack === 3 ? 2.6 : 1.0);
    return Math.round((this.st.bet * k) / 1000) * 1000;
  },

  rollPick: function() {
    var sum = 0;
    this.PICK_TIERS.forEach(function(p) { sum += p.weight; });
    var r = Math.random() * sum, acc = 0;
    for (var i = 0; i < this.PICK_TIERS.length; i++) {
      acc += this.PICK_TIERS[i].weight;
      if (r <= acc) return this.PICK_TIERS[i];
    }
    return this.PICK_TIERS[0];
  },

  buildGrid: function() {
    var rows = [];
    for (var r = 0; r < this.ROWS; r++) {
      var lr = this.LAYERS[0];
      for (var k = 0; k < this.LAYERS.length; k++) {
        if (r >= this.LAYERS[k].minR && r <= this.LAYERS[k].maxR) { lr = this.LAYERS[k]; break; }
      }
      var row = [];
      for (var c = 0; c < this.COLS; c++) {
        var rnd = Math.random();
        var kind = "ore"; // ore | tnt | chest | mult2 | vault
        if (lr.gem === "vault") kind = "vault";
        else if (r >= 2 && r <= 24 && rnd < 0.065) kind = "tnt";
        else if (r >= 4 && r <= 25 && rnd < 0.105) kind = "chest";
        else if (r >= 6 && r <= 24 && rnd < 0.125) kind = "mult2";

        var hp = kind === "tnt" ? 1.2 : (kind === "mult2" ? 2.4 : Number((lr.hp * (0.82 + Math.random() * 0.36)).toFixed(1)));
        var val = kind === "chest" ? (lr.val * 4.5) : (kind === "tnt" ? (lr.val * 1.4) : (kind === "mult2" ? (lr.val * 1.5) : lr.val));
        row.push({
          alive: true, r: r, c: c, kind: kind,
          hp: hp, maxHp: hp, val: val,
          base: kind === "tnt" ? "#991b1b" : (kind === "chest" ? "#78350f" : (kind === "mult2" ? "#4c1d95" : lr.base)),
          top:  kind === "tnt" ? "#ef4444" : (kind === "chest" ? "#f59e0b" : (kind === "mult2" ? "#a855f7" : lr.top)),
          side: kind === "tnt" ? "#450a0a" : (kind === "chest" ? "#451a03" : (kind === "mult2" ? "#2e1065" : lr.side)),
          ore:  lr.ore,
          gem:  lr.gem,
          hitFlash: 0,
          seed: (r * 31 + c * 17) % 100
        });
      }
      rows.push(row);
    }
    return rows;
  },

  openMine2: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    if (SL.core.casinoPhys154) SL.core.casinoPhys154.injectStyles();
    var st = this.st;
    st.phase = "idle";
    st.grid = this.buildGrid();
    st.picks = []; st.slotCards = []; st.particles = []; st.waves = []; st.coins = []; st.pops = [];
    st.camY = 0; st.shake = 0; st.earned = 0; st.runMult = 1; st.maxDepth = 0; st.brokenCnt = 0; st.combo = 0;
    this.renderUI();
    this.drawFrame();
  },

  setBet: function(v) {
    if (this.st.phase === "rolling" || this.st.phase === "mining") return;
    this.st.bet = v;
    this.renderUI();
  },

  setPack: function(n) {
    if (this.st.phase === "rolling" || this.st.phase === "mining") return;
    this.st.pack = n;
    this.renderUI();
  },

  toggleSpeed: function() {
    this.st.speed = this.st.speed === 1 ? 2 : 1;
    var b = document.getElementById("mn2-spd-btn");
    if (b) b.textContent = this.st.speed === 2 ? "⏩ ×2" : "▶ ×1";
  },

  startDrop: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.phase === "rolling" || st.phase === "mining") return;
    var cost = this.getTotalCost();
    if (s.won < cost) { SL.ui.toast("Не хватает Вон (нужно ₩" + cost.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= cost;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 5);
    st.phase = "rolling";
    st.grid = this.buildGrid();
    st.picks = []; st.particles = []; st.waves = []; st.coins = []; st.pops = [];
    st.camY = 0; st.shake = 0; st.earned = 0; st.runMult = 1; st.maxDepth = 0; st.brokenCnt = 0; st.combo = 0;

    // Генерируем итоговые кирки, но сначала крутим слот-барабан выдачи (0.85с)!
    var finalTiers = [];
    for (var i = 0; i < st.pack; i++) finalTiers.push(this.rollPick());
    st.slotCards = finalTiers.map(function() { return SL.core.mineCasino161.PICK_TIERS[0]; });
    st.lastMsg = "🎰 Крутим слот выдачи кирок...";
    SL.core.state.saveRun();
    this.renderUI();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    var self = this;
    var iv = this.addTimer(setInterval(function() {
      var bar = document.getElementById("mn2-slot-strip");
      if (!bar) return;
      var html = "";
      for (var k = 0; k < st.pack; k++) {
        var rndT = self.PICK_TIERS[Math.floor(Math.random() * self.PICK_TIERS.length)];
        html += '<span class="pill" style="border-color:' + rndT.col + ';color:' + rndT.edge + ';font-size:10.5px;">' + rndT.ico + ' ' + rndT.name + '</span>';
      }
      bar.innerHTML = html;
    }, 70));

    this.addTimer(setTimeout(function() {
      clearInterval(iv);
      st.slotCards = finalTiers;
      st.phase = "mining";

      for (var i = 0; i < finalTiers.length; i++) {
        var tp = finalTiers[i];
        var col = Math.floor((i + 0.5) * (self.COLS / finalTiers.length));
        st.picks.push({
          type: tp,
          x: self.LEFT + col * self.CELL + self.CELL / 2 + (Math.random() - 0.5) * 10,
          y: -14 - i * 32,
          vx: (Math.random() - 0.5) * 2.8,
          vy: 2.0,
          rot: 0,
          vrot: (Math.random() < 0.5 ? -1 : 1) * 0.24,
          dur: tp.dur,
          maxDur: tp.dur,
          trail: [],
          alive: true
        });
      }

      var hasRare = finalTiers.some(function(t) { return t.id === "diamond" || t.id === "thunder" || t.id === "mythic"; });
      st.lastMsg = (hasRare ? "🌟 ВЫПАЛА ТОП-КИРКА! " : "⛏️ ") + finalTiers.map(function(t) { return t.ico + t.name; }).join(" • ");
      if (hasRare && SL.core.audio) SL.core.audio.playSfx("jackpot");
      self.renderUI();
      self.runLoop();
    }, 820));
  },

  breakBlock: function(blk, bonusMult) {
    var st = this.st;
    if (!blk || !blk.alive) return;
    blk.alive = false;
    st.brokenCnt += 1;
    st.combo += 1;
    if (blk.r + 1 > st.maxDepth) st.maxDepth = blk.r + 1;

    var bx = this.LEFT + blk.c * this.CELL + this.CELL / 2;
    var by = this.TOP + blk.r * this.CELL + this.CELL / 2;

    if (blk.kind === "mult2") {
      st.runMult = Math.min(8, st.runMult * 2);
      st.waves.push({ x: bx, y: by, r: 8, maxR: 82, col: "#c084fc", life: 1.0 });
      st.pops.push({ x: bx, y: by - 10, text: "💎 МНОЖИТЕЛЬ ×" + st.runMult + "!", col: "#e879f9", life: 1.3 });
      st.shake = Math.max(st.shake, 7);
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    }

    var gain = Math.max(500, Math.round(st.bet * blk.val * (bonusMult || 1.0) * st.runMult));
    st.earned += gain;

    // Летящие золотые монеты/кристаллы из кубика в копилку сверху!
    var coinCnt = blk.kind === "chest" || blk.kind === "vault" ? 7 : (blk.r >= 12 ? 3 : 2);
    for (var cc = 0; cc < coinCnt; cc++) {
      st.coins.push({
        x: bx + (Math.random() - 0.5) * 14,
        y: by + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 2.5,
        vy: -3 - Math.random() * 2.5,
        col: (blk.kind === "vault" || blk.kind === "chest") ? "#fde047" : blk.ore,
        life: 1.0
      });
    }

    // Осколки породы + ударная волна
    var pCnt = blk.kind === "tnt" ? 22 : (blk.kind === "chest" ? 16 : 9);
    for (var i = 0; i < pCnt; i++) {
      st.particles.push({
        x: bx + (Math.random() - 0.5) * 14,
        y: by + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * (blk.kind === "tnt" ? 8.5 : 5.2),
        vy: -2 - Math.random() * (blk.kind === "tnt" ? 6.5 : 4.2),
        sz: 3 + Math.random() * 4.5,
        col: blk.kind === "tnt" ? (i % 2 === 0 ? "#f97316" : "#fde047") : (i % 2 === 0 ? blk.ore : blk.top),
        life: 1.0
      });
    }

    var lblVal = gain >= 1000000 ? ((gain / 1000000).toFixed(2) + "М") : (Math.round(gain / 1000) + "к");
    st.pops.push({
      x: bx, y: by - 6,
      text: (blk.kind === "tnt" ? "💥TNT +" : (blk.kind === "chest" ? "🎁СУНДУК +" : (blk.kind === "vault" ? "👑 +" : "+"))) + lblVal,
      col: (blk.kind === "vault" || blk.kind === "chest") ? "#fde047" : (blk.kind === "tnt" ? "#fb923c" : "#6ee7b7"),
      life: 1.05
    });

    if (blk.kind === "tnt") {
      st.shake = Math.max(st.shake, 11);
      st.waves.push({ x: bx, y: by, r: 10, maxR: 96, col: "#f97316", life: 1.0 });
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          var nr = blk.r + dr, nc = blk.c + dc;
          if (nr >= 0 && nr < this.ROWS && nc >= 0 && nc < this.COLS) {
            if (st.grid[nr][nc].alive) this.breakBlock(st.grid[nr][nc], bonusMult);
          }
        }
      }
    }
  },

  runLoop: function() {
    var self = this;
    var lastT = performance.now();
    function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000) * (self.st.speed || 1);
      lastT = now;
      self.stepPhysics(dt);
      self.drawFrame();
      if (self.st.phase === "mining") {
        self._raf = requestAnimationFrame(loop);
      }
    }
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(loop);
  },

  stepPhysics: function(dt) {
    var st = this.st;
    st.t += dt;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 26);

    var boardRight = this.LEFT + this.COLS * this.CELL;
    var anyAlive = false;
    var deepestY = 90;
    var self = this;

    // Угасание вспышки удара на кубиках
    for (var rr = 0; rr < this.ROWS; rr++) {
      for (var cc = 0; cc < this.COLS; cc++) {
        if (st.grid[rr][cc].hitFlash > 0) st.grid[rr][cc].hitFlash = Math.max(0, st.grid[rr][cc].hitFlash - dt * 5);
      }
    }

    st.picks.forEach(function(pk) {
      if (!pk.alive) return;
      anyAlive = true;
      pk.vy = Math.min(10.2, pk.vy + 19.5 * dt);
      pk.x += pk.vx;
      pk.y += pk.vy;
      pk.rot += pk.vrot;

      // Шлейф вращения
      pk.trail.push({ x: pk.x, y: pk.y });
      if (pk.trail.length > 7) pk.trail.shift();

      if (pk.x < self.LEFT + 13) { pk.x = self.LEFT + 13; pk.vx = Math.abs(pk.vx) * 0.85; }
      if (pk.x > boardRight - 13) { pk.x = boardRight - 13; pk.vx = -Math.abs(pk.vx) * 0.85; }

      var c = Math.floor((pk.x - self.LEFT) / self.CELL);
      var r = Math.floor((pk.y + 12 - self.TOP) / self.CELL);

      if (r >= self.ROWS) {
        pk.alive = false;
        var botBonus = Math.round(st.bet * 4.5 * st.runMult);
        st.earned += botBonus;
        st.shake = 12;
        st.waves.push({ x: pk.x, y: self.TOP + self.ROWS * self.CELL - 12, r: 10, maxR: 110, col: "#fde047", life: 1.0 });
        st.pops.push({ x: pk.x, y: self.TOP + self.ROWS * self.CELL - 26, text: "👑 ДЖЕКПОТ ДНА! +" + (botBonus >= 1000000 ? (botBonus / 1000000).toFixed(1) + "М" : Math.round(botBonus / 1000) + "к"), col: "#fde047", life: 1.5 });
        if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        return;
      }

      if (r >= 0 && r < self.ROWS && c >= 0 && c < self.COLS) {
        var blk = st.grid[r][c];
        if (blk && blk.alive) {
          blk.hp -= pk.type.pwr;
          blk.hitFlash = 1.0;
          pk.dur -= 1;

          // Если Алмазная/Мифическая пробила блок с 1 удара — прорезает глубже с меньшим отскоком!
          var broke = blk.hp <= 0;
          pk.y = self.TOP + r * self.CELL - 12;
          pk.vy = (broke && pk.type.pierce) ? -1.4 : (-3.6 - Math.random() * 1.9);
          pk.vx = (Math.random() - 0.5) * 4.6;
          pk.vrot = (pk.vx >= 0 ? 1 : -1) * 0.32;
          st.shake = Math.max(st.shake, pk.type.mega ? 6 : 2.8);

          if (broke) {
            self.breakBlock(blk, pk.type.bonus);
            if (pk.type.splash) {
              if (c > 0 && st.grid[r][c - 1].alive) self.breakBlock(st.grid[r][c - 1], pk.type.bonus);
              if (c < self.COLS - 1 && st.grid[r][c + 1].alive) self.breakBlock(st.grid[r][c + 1], pk.type.bonus);
              st.waves.push({ x: pk.x, y: pk.y + 12, r: 8, maxR: 58, col: pk.type.glow, life: 0.85 });
            }
            if (SL.core.audio && Math.random() < 0.5) SL.core.audio.playSfx("coin");
          } else {
            for (var sp = 0; sp < 4; sp++) {
              st.particles.push({ x: pk.x, y: pk.y + 12, vx: (Math.random() - 0.5) * 4, vy: -2.2 - Math.random() * 2, sz: 2.5, col: "#fde047", life: 0.65 });
            }
            if (SL.core.audio && Math.random() < 0.35) SL.core.audio.playSfx("ui_click");
          }

          if (pk.dur <= 0) {
            pk.alive = false;
            st.pops.push({ x: pk.x, y: pk.y - 10, text: "💔 Сломалась", col: "#cbd5e1", life: 0.9 });
          }
        }
      }
      if (pk.y > deepestY) deepestY = pk.y;
    });

    var maxCam = Math.max(0, this.ROWS * this.CELL - 210);
    var targetCam = Math.max(0, Math.min(maxCam, deepestY - 125));
    st.camY += (targetCam - st.camY) * Math.min(1, dt * 5.2);

    // Частицы, волны, летящие монеты и тексты
    for (var i = st.particles.length - 1; i >= 0; i--) {
      var p = st.particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 13 * dt; p.life -= dt * 1.5;
      if (p.life <= 0) st.particles.splice(i, 1);
    }
    for (var w = st.waves.length - 1; w >= 0; w--) {
      var wv = st.waves[w];
      wv.r += (wv.maxR - wv.r) * Math.min(1, dt * 9); wv.life -= dt * 2.1;
      if (wv.life <= 0) st.waves.splice(w, 1);
    }
    for (var cn = st.coins.length - 1; cn >= 0; cn--) {
      var co = st.coins[cn];
      co.x += (160 - co.x) * dt * 2.2 + co.vx;
      co.y += (st.camY + 12 - co.y) * dt * 2.8 + co.vy;
      co.vy *= 0.9; co.life -= dt * 1.25;
      if (co.life <= 0) st.coins.splice(cn, 1);
    }
    for (var j = st.pops.length - 1; j >= 0; j--) {
      var pp = st.pops[j];
      pp.y -= 24 * dt; pp.life -= dt * 1.1;
      if (pp.life <= 0) st.pops.splice(j, 1);
    }

    var eEl = document.getElementById("mn2-earned");
    var dEl = document.getElementById("mn2-depth");
    var mEl = document.getElementById("mn2-mult");
    if (eEl) eEl.textContent = "₩" + st.earned.toLocaleString("ru-RU");
    if (dEl) dEl.textContent = st.maxDepth + "/" + this.ROWS + "м";
    if (mEl) mEl.textContent = "×" + st.runMult;

    if (!anyAlive && st.phase === "mining") {
      st.phase = "done";
      if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
      var s = SL.core.state.run;
      if (s && st.earned > 0) s.won += st.earned;
      var cost = this.getTotalCost();
      var ratio = st.earned / Math.max(1, cost);
      st.lastMsg = (ratio >= 1.8 ? "🌟 МЕГА-ДОБЫЧА! " : (ratio >= 1 ? "💎 ПРОФИТ! " : "⛏️ СМЕНА ЗАВЕРШЕНА: ")) +
        "+₩" + st.earned.toLocaleString("ru-RU") + " (" + st.brokenCnt + " куб., глубина " + st.maxDepth + "м, ×" + st.runMult + ")!";
      if (SL.core.audio) SL.core.audio.playSfx(ratio >= 1.8 ? "jackpot" : (ratio >= 1 ? "victory" : "ui_notify"));
      if (ratio >= 1.8) SL.ui.toast("⛏️ Шахта Кирок: +₩" + st.earned.toLocaleString("ru-RU") + "!", "gold");
      SL.core.state.saveRun();
      this.renderUI();
      SL.ui.render();
    }
  },

  drawBlock3D: function(ctx, blk, x, y, sz) {
    var pad = 1.5, w = sz - pad * 2, h = sz - pad * 2;
    var bx = x + pad, by = y + pad;
    var bev = 5;

    // Основная грань + объёмная фаска сверху и тень снизу
    ctx.fillStyle = blk.hitFlash > 0 ? "#ffffff" : blk.base;
    ctx.fillRect(bx, by, w, h);

    if (blk.hitFlash <= 0) {
      // Верхняя грань (светлая)
      ctx.fillStyle = blk.top;
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx + w, by); ctx.lineTo(bx + w - bev, by + bev); ctx.lineTo(bx + bev, by + bev);
      ctx.closePath(); ctx.fill();
      // Нижняя и правая теневые грани
      ctx.fillStyle = blk.side;
      ctx.beginPath();
      ctx.moveTo(bx + w, by); ctx.lineTo(bx + w, by + h); ctx.lineTo(bx + w - bev, by + h - bev); ctx.lineTo(bx + w - bev, by + bev);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx, by + h); ctx.lineTo(bx + w, by + h); ctx.lineTo(bx + w - bev, by + h - bev); ctx.lineTo(bx + bev, by + h - bev);
      ctx.closePath(); ctx.fill();
    }

    ctx.strokeStyle = blk.kind === "vault" || blk.kind === "chest" ? "#fde047" : (blk.kind === "mult2" ? "#e879f9" : "rgba(0,0,0,0.48)");
    ctx.lineWidth = (blk.kind === "ore") ? 1 : 1.8;
    ctx.strokeRect(bx, by, w, h);

    var cx = bx + w / 2, cy = by + h / 2;
    if (blk.kind === "tnt") {
      // Реалистичный ящик TNT с белой полосой и мигающей искрой!
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(bx + 3, cy - 7, w - 6, 14);
      ctx.fillStyle = "#b91c1c";
      ctx.font = "900 10.5px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("TNT", cx, cy + 0.5);
      if (Math.floor(this.st.t * 8 + blk.c) % 2 === 0) {
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(bx + w - 7, by + 7, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (blk.kind === "chest") {
      ctx.fillStyle = "#fde047";
      ctx.fillRect(bx + 7, by + 11, w - 14, h - 18);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(bx + 9, by + 13, w - 18, h - 22);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(bx + 7, cy - 1, w - 14, 3);
      ctx.fillRect(cx - 3, cy - 3, 6, 7);
    } else if (blk.kind === "mult2") {
      ctx.fillStyle = "#fdf4ff";
      ctx.font = "900 13px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("×2", cx, cy + 1);
    } else if (blk.kind === "vault") {
      ctx.font = "18px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("👑", cx, cy + 1);
    } else if (blk.gem) {
      // Мерцающие кристаллы / самородки руды внутри 3D-кубика!
      var pulse = 0.72 + 0.28 * Math.sin(this.st.t * 4 + blk.seed);
      ctx.fillStyle = blk.ore;
      ctx.globalAlpha = pulse;
      var pts = [[bx + 10, by + 12, 6], [bx + w - 12, by + 16, 5.5], [bx + 15, by + h - 11, 5]];
      pts.forEach(function(pt) {
        ctx.beginPath();
        ctx.moveTo(pt[0], pt[1] - pt[2] * 0.7);
        ctx.lineTo(pt[0] + pt[2] * 0.7, pt[1]);
        ctx.lineTo(pt[0], pt[1] + pt[2] * 0.7);
        ctx.lineTo(pt[0] - pt[2] * 0.7, pt[1]);
        ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    // Трещины от ударов
    if (blk.hp < blk.maxHp) {
      var dmgR = 1 - blk.hp / blk.maxHp;
      ctx.strokeStyle = "rgba(0,0,0,0.9)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx + 8, by + 8); ctx.lineTo(cx, cy);
      if (dmgR > 0.35) { ctx.lineTo(bx + w - 7, by + 12); }
      if (dmgR > 0.65) { ctx.moveTo(cx, cy); ctx.lineTo(bx + 10, by + h - 7); ctx.moveTo(cx, cy); ctx.lineTo(bx + w - 9, by + h - 9); }
      ctx.stroke();
    }
  },

  drawFrame: function() {
    var cv = document.getElementById("mn2-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.st;
    var sz = this.CELL;

    // Фон шахты темнеет и становится фиолетово-неоновым на глубине!
    var depthRatio = Math.min(1, st.camY / Math.max(1, this.ROWS * sz - 240));
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, depthRatio > 0.6 ? "#140729" : "#0b0f1d");
    bg.addColorStop(1, depthRatio > 0.6 ? "#090414" : "#05070e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    var shX = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
    var shY = st.shake > 0 ? (Math.random() - 0.5) * st.shake : 0;
    ctx.translate(shX, -st.camY + shY);

    // Деревянные балки и мерцающие подземные факелы по краям шахты!
    var rightX = this.LEFT + this.COLS * sz;
    var totalH = this.TOP + this.ROWS * sz + 90;
    ctx.fillStyle = "#2b1205";
    ctx.fillRect(0, 0, this.LEFT, totalH);
    ctx.fillRect(rightX, 0, W - rightX, totalH);
    ctx.fillStyle = "#5c270c";
    ctx.fillRect(this.LEFT - 5, 0, 5, totalH);
    ctx.fillRect(rightX, 0, 5, totalH);

    var firstTorch = Math.max(0, Math.floor((st.camY - 60) / (sz * 3)));
    var lastTorch = Math.min(9, Math.ceil((st.camY + H + 60) / (sz * 3)));
    for (var ti = firstTorch; ti <= lastTorch; ti++) {
      var ty = this.TOP + ti * sz * 3 + 22;
      var flick = 10 + Math.sin(st.t * 14 + ti * 3) * 3;
      // Левый и правый факелы с тёплым свечением
      [12, rightX + 14].forEach(function(tx) {
        var tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, flick * 2.1);
        tg.addColorStop(0, "rgba(253,224,71,0.55)");
        tg.addColorStop(0.5, "rgba(249,115,22,0.20)");
        tg.addColorStop(1, "rgba(249,115,22,0)");
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.arc(tx, ty, flick * 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
      });
    }

    // 3D-кубики видимых рядов
    var r0 = Math.max(0, Math.floor((st.camY - 60) / sz));
    var r1 = Math.min(this.ROWS - 1, Math.ceil((st.camY + H + 40) / sz));
    for (var r = r0; r <= r1; r++) {
      for (var c = 0; c < this.COLS; c++) {
        var blk = st.grid[r] ? st.grid[r][c] : null;
        if (!blk || !blk.alive) continue;
        this.drawBlock3D(ctx, blk, this.LEFT + c * sz, this.TOP + r * sz, sz);
      }
      // Метки глубины/слоёв на правом бортике
      if (r === 0 || r === 4 || r === 8 || r === 12 || r === 17 || r === 22 || r === 26) {
        var lObj = this.LAYERS.find(function(x) { return x.minR === r; });
        if (lObj) {
          ctx.fillStyle = "#fde047";
          ctx.font = "900 8.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("×" + lObj.multZ, rightX + 14, this.TOP + r * sz + 14);
        }
      }
    }

    // Ударные волны (TNT, ×2, Громовая кирка)
    st.waves.forEach(function(wv) {
      ctx.globalAlpha = Math.max(0, wv.life * 0.75);
      ctx.strokeStyle = wv.col;
      ctx.lineWidth = 4 * wv.life;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Красочные 3D-кирки со светящимся шлейфом!
    st.picks.forEach(function(pk) {
      if (!pk.alive) return;
      // Шлейф
      for (var tIdx = 0; tIdx < pk.trail.length; tIdx++) {
        var tr = pk.trail[tIdx];
        ctx.fillStyle = pk.type.trail;
        ctx.globalAlpha = (tIdx / pk.trail.length) * 0.65;
        ctx.beginPath(); ctx.arc(tr.x, tr.y, 4 + tIdx * 1.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(pk.x, pk.y);
      ctx.rotate(pk.rot);
      // Аура редких кирок
      ctx.shadowColor = pk.type.glow;
      ctx.shadowBlur = 10;
      // Рукоять
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(10, -10); ctx.stroke();
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(-9, 9); ctx.stroke();
      // Изогнутая металлическая / кристаллическая голова кирки
      ctx.strokeStyle = pk.type.col; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(4, -4, 12.5, -Math.PI * 0.82, Math.PI * 0.14); ctx.stroke();
      ctx.strokeStyle = pk.type.edge; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(4, -4, 14, -Math.PI * 0.78, Math.PI * 0.10); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Бар прочности над киркой
      var dp = Math.max(0, pk.dur / pk.maxDur);
      ctx.fillStyle = "rgba(2,6,23,0.85)";
      ctx.fillRect(pk.x - 15, pk.y - 23, 30, 4.5);
      ctx.fillStyle = dp > 0.45 ? "#4ade80" : (dp > 0.2 ? "#facc15" : "#fb7185");
      ctx.fillRect(pk.x - 15, pk.y - 23, 30 * dp, 4.5);
    });

    // Летящие золотые монеты
    st.coins.forEach(function(co) {
      ctx.globalAlpha = Math.max(0, co.life);
      ctx.fillStyle = co.col;
      ctx.beginPath(); ctx.arc(co.x, co.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Осколки породы
    st.particles.forEach(function(p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y, p.sz, p.sz);
    });
    ctx.globalAlpha = 1;

    // Всплывающие +₩
    ctx.font = "900 11.5px sans-serif";
    ctx.textAlign = "center";
    st.pops.forEach(function(pp) {
      ctx.globalAlpha = Math.max(0, pp.life);
      ctx.fillStyle = "#000";
      ctx.fillText(pp.text, pp.x + 1, pp.y + 1);
      ctx.fillStyle = pp.col;
      ctx.fillText(pp.text, pp.x, pp.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  renderUI: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;
    var busy = (st.phase === "rolling" || st.phase === "mining");
    var cost = this.getTotalCost();

    var slotStrip = st.slotCards.length
      ? st.slotCards.map(function(tp) {
          return '<span class="pill" style="border-color:' + tp.col + ';color:' + tp.edge + ';font-size:10px;padding:2px 6px;">' + tp.ico + ' ' + tp.name + '</span>';
        }).join(" ")
      : '<span class="txt-dim" style="font-size:10.5px;">🪵 Дубовая → ⛓️ Сталь → 🪙 Золото → 💎 Алмаз → ⚡ Гром → 🌌 Бездна!</span>';

    var packRow = '<div class="grid-3">' +
      [[1,"⛏️ 1 Кирка"],[3,"⛏️ 3 Кирки (-13%)"],[5,"⛏️ 5 Кирок (VIP)"]].map(function(p) {
        return '<button class="chip ' + (st.pack === p[0] ? "active" : "") + '" style="text-align:center;font-size:10px;padding:5px 2px !important;" ' + (busy ? "disabled" : "") + ' onclick="SL.core.mineCasino161.setPack(' + p[0] + ')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var bets = [25000, 100000, 500000, 2000000, 5000000];
    var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
      return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" ' + (busy ? "disabled" : "") + ' onclick="SL.core.mineCasino161.setBet(' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⛏️ ШАХТА КИРОК 2.0 • MINE DROP ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span>' +
          '<span><b id="mn2-earned" class="txt-success">₩' + st.earned.toLocaleString("ru-RU") + '</b> • <b id="mn2-mult" class="txt-violet">×' + st.runMult + '</b> • <b id="mn2-depth" class="txt-accent">' + st.maxDepth + '/' + this.ROWS + 'м</b></span>' +
        '</div>' +
        '<div id="mn2-slot-strip" class="card" style="padding:5px 7px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;border-color:rgba(250,204,21,0.4);">' + slotStrip + '</div>' +
        '<div class="cas-canvas-wrap" style="position:relative;">' +
          '<canvas id="mn2-canvas" class="cas-canvas-el" width="320" height="278"></canvas>' +
          (st.phase === "mining" ? '<button id="mn2-spd-btn" class="chip active" style="position:absolute;top:6px;right:6px;z-index:5;padding:2px 8px !important;font-size:10.5px !important;" onclick="SL.core.mineCasino161.toggleSpeed()">' + (st.speed === 2 ? "⏩ ×2" : "▶ ×1") + '</button>' : '') +
        '</div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11px;padding:6px;">' + st.lastMsg + '</div>' +
        packRow + betRow +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14.5px;font-weight:900;" ' + (busy ? "disabled" : "") + ' onclick="SL.core.mineCasino161.startDrop()">' +
          (st.phase === "rolling" ? "🎰 ВЫДАЧА КИРОК..." : (st.phase === "mining" ? "⛏️ БУРЕНИЕ ШАХТЫ..." : ("⛏️ ЗАПУСТИТЬ " + st.pack + " КИРОК (₩" + cost.toLocaleString("ru-RU") + ")"))) +
        '</button>' +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawFrame(); }, 10);
  }
};

// ==========================================
// ИНТЕГРАЦИЯ v1.6.1 (Этап 1Б)
// ==========================================
(function() {
  if (SL.core.casinoPhys154) {
    SL.core.casinoPhys154.openMine = function() {
      return SL.core.mineCasino161.openMine2();
    };
  }
  if (SL.core.casinoPlus) {
    var origStop161 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop161) origStop161.call(this);
      SL.core.mineCasino161.stopAllTimers();
    };
    var origVip161 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip161.call(this);
      html = html
        .replace("Полный круг 360° • 18 3D-моделек • полный рандом ×3.8", "Круг 360° • Погода • Фотофиниш • Топ-2 и Exacta ×11")
        .replace("Кирки и TNT ломают 3D-кубики вниз!", "Слот 7 кирок • 3D-руды • Сундуки, ×2 и TNT!");
      return html;
    };
  }

  // Версия v1.6.1 (Этап 1Б)
  if (SL.core && SL.core.state) {
    var origMig161 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig161.call(this, raw);
      if (s) s.version = "1.6.1";
      return s;
    };
    SL.core.state.VERSION = "1.6.1";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle161 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle161.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.1 (Этап 1Б) • Скачки 3.0+ (Погода, Фотофиниш, ×11) и Шахта Кирок 2.0"
      );
    };
  }
})();
