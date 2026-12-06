window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ v1.5.4: РЕАЛИСТИЧНЫЕ ФИЗИЧЕСКИЕ ИГРЫ КАЗИНО (HTML5 CANVAS 60FPS)
// 1. 🏗️ БЕСКОНЕЧНАЯ БАШНЯ-НЕБОСКРЁБ (3D-кубики, кран-маятник, реальная физика шатания и обрушения!)
// 2. ⛏️ ШАХТА КИРОК (рандомные кирки + TNT падают и ломают 3D-кубики породы вниз к сокровищнице!)
// 3. 🎯 ДАРТС ГИЛЬДИИ (2-осевой прицел, 3D-полёт дротика, Буллзай ×10!)
// 4. 🪙 МОНЕТА МОНАРХА 3D (реалистичный 3D-подброс монеты с бликами, серия до ×50!)
// 5. 🃏 ВИДЕО-ПОКЕР 5 КАРТ (Jacks or Better с удержанием HOLD и Royal Flush ×50!)
// ==========================================
SL.core.casinoPhys154 = {
  _rafTower: null,
  _rafMine: null,
  _rafDarts: null,
  _rafCoin: null,
  _timers: [],

  addTimer: function(t) { this._timers.push(t); return t; },

  stopAllTimers: function() {
    if (this._rafTower) { cancelAnimationFrame(this._rafTower); this._rafTower = null; }
    if (this._rafMine)  { cancelAnimationFrame(this._rafMine);  this._rafMine = null; }
    if (this._rafDarts) { cancelAnimationFrame(this._rafDarts); this._rafDarts = null; }
    if (this._rafCoin)  { cancelAnimationFrame(this._rafCoin);  this._rafCoin = null; }
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
      this._timers = [];
    }
    this.tower.running = false;
    this.mine.running = false;
    this.darts.active = false;
    this.coin.flipping = false;
  },

  injectStyles: function() {
    if (document.getElementById("sl-casphys-v154-css")) return;
    var s = document.createElement("style");
    s.id = "sl-casphys-v154-css";
    s.textContent =
      ".cas-canvas-wrap{position:relative;border-radius:14px;overflow:hidden;border:2px solid rgba(251,191,36,0.55);background:#020617;box-shadow:0 8px 24px rgba(0,0,0,0.75);}" +
      ".cas-canvas-el{display:block;width:100%;height:auto;touch-action:manipulation;cursor:pointer;}" +
      ".vp-cards-row{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;padding:10px 6px;border-radius:12px;background:radial-gradient(ellipse at 50% 30%,#064e3b,#022c22 85%);border:2px solid #d97706;}" +
      ".vp-card{position:relative;height:88px;border-radius:8px;background:linear-gradient(160deg,#ffffff,#f1f5f9);color:#0f172a;border:2px solid #cbd5e1;display:flex;flex-direction:column;justify-content:space-between;padding:4px 5px;font-weight:900;cursor:pointer;transition:transform .16s,box-shadow .16s,border-color .16s;user-select:none;}" +
      ".vp-card.red{color:#dc2626;}" +
      ".vp-card.held{transform:translateY(-6px);border-color:#fde047;box-shadow:0 0 14px rgba(250,204,21,0.75);}" +
      ".vp-card.back{background:repeating-linear-gradient(45deg,#312e81,#312e81 5px,#4c1d95 5px,#4c1d95 10px);border-color:#a855f7;color:#fde047;align-items:center;justify-content:center;font-size:22px;}" +
      ".vp-hold-tag{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#facc15;color:#0f172a;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:999px;letter-spacing:.4px;box-shadow:0 2px 6px rgba(0,0,0,.6);}" +
      ".vp-pay-grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 8px;font-size:10px;background:rgba(2,6,23,.65);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,.2);}" +
      ".vp-pay-hit{color:#fde047;font-weight:900;text-shadow:0 0 6px rgba(250,204,21,.6);}";
    document.head.appendChild(s);
  },

  renderBetChips: function(gameKey, curBet, disabled) {
    var bets = [25000, 100000, 500000, 2000000, 5000000];
    return '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
      return '<button class="chip ' + (curBet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.setBet(\'' + gameKey + '\',' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';
  },

  setBet: function(key, val) {
    if (key === "tower" && !this.tower.running) { this.tower.bet = val; this.renderTowerUI(); }
    else if (key === "mine" && !this.mine.running) { this.mine.bet = val; this.renderMineUI(); }
    else if (key === "darts" && !this.darts.active) { this.darts.bet = val; this.renderDartsUI(); }
    else if (key === "coin" && !this.coin.flipping && this.coin.streak === 0) { this.coin.bet = val; this.renderCoinUI(); }
    else if (key === "vpoker" && this.vpoker.phase !== "hold") { this.vpoker.bet = val; this.renderVPokerUI(); }
  },

  // ============================================================================
  // 1. 🏗️ БЕСКОНЕЧНАЯ БАШНЯ-НЕБОСКРЁБ 2.0 (3D-КУБИКИ + РЕАЛЬНАЯ ФИЗИКА ШАТАНИЯ)
  // ============================================================================
  tower: {
    bet: 100000,
    running: false,
    phase: "idle", // idle | swing | fall | collapsing | cashed
    blocks: [],    // [{ offset, y, pal, perfect, winSeed }]
    cameraY: 0,
    targetCamY: 0,
    craneTime: 0,
    swingSpeed: 1.85,
    falling: null, // { x, y, vy, pal, winSeed, rot, vrot }
    debris: [],    // обломки, искры, всплывающие надписи
    pops: [],
    // Физика шатания башни!
    instability: 0,      // 0..100+ (накапливается при кривой установке!)
    comBias: 0,          // смещение центра тяжести влево/вправо
    swayPhase: 0,
    swayAngle: 0,        // текущий угол наклона башни (рад)
    collapseAngle: 0,
    collapseVel: 0,
    collapseDir: 1,
    perfectStreak: 0,
    mult: 1.0,
    bestFloor: 0,
    lastMsg: "Ставь 3D-этажи ровно! Бесконечная высота — кривые блоки расшатывают башню!"
  },

  TOWER_PALETTES: [
    { front: "#3b82f6", side: "#1d4ed8", top: "#93c5fd", win: "#fef08a", trim: "#dbeafe" },
    { front: "#6366f1", side: "#3730a3", top: "#a5b4fc", win: "#fde047", trim: "#e0e7ff" },
    { front: "#8b5cf6", side: "#5b21b6", top: "#c4b5fd", win: "#fef08a", trim: "#ede9fe" },
    { front: "#0ea5e9", side: "#0369a1", top: "#7dd3fc", win: "#fde047", trim: "#e0f2fe" },
    { front: "#14b8a6", side: "#0f766e", top: "#5eead4", win: "#fef08a", trim: "#ccfbf1" },
    { front: "#f59e0b", side: "#b45309", top: "#fde68a", win: "#ffffff", trim: "#fef3c7" },
    { front: "#ec4899", side: "#9d174d", top: "#f9a8d4", win: "#fef08a", trim: "#fce7f3" }
  ],

  BLOCK_W: 66,
  BLOCK_H: 40,

  calcTowerMult: function(floors, streak) {
    if (floors <= 0) return 1.0;
    // Бесконечная прогрессия: плавный старт, затем всё более щедрый рост на высоких этажах!
    var m = Math.pow(1.19, floors) + floors * 0.04 + streak * 0.12;
    return Number(m.toFixed(2));
  },

  openTower2: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    var st = this.tower;
    st.running = false;
    st.phase = "idle";
    st.blocks = [{ offset: 0, y: 0, pal: 0, perfect: false, winSeed: 7, isBase: true }];
    st.cameraY = 0; st.targetCamY = 0;
    st.instability = 0; st.comBias = 0; st.swayAngle = 0; st.swayPhase = 0;
    st.collapseAngle = 0; st.collapseVel = 0;
    st.falling = null; st.debris = []; st.pops = [];
    st.perfectStreak = 0; st.mult = 1.0;
    this.renderTowerUI();
    this.drawTowerFrame(0);
  },

  startTower2: function() {
    var s = SL.core.state.run, st = this.tower;
    if (!s || st.running) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.running = true;
    st.phase = "swing";
    st.blocks = [{ offset: 0, y: 0, pal: 0, perfect: false, winSeed: 7, isBase: true }];
    st.cameraY = 0; st.targetCamY = 0;
    st.craneTime = 0;
    st.swingSpeed = 1.85;
    st.instability = 0;
    st.comBias = 0;
    st.swayPhase = 0;
    st.swayAngle = 0;
    st.collapseAngle = 0;
    st.collapseVel = 0;
    st.falling = null;
    st.debris = [];
    st.pops = [];
    st.perfectStreak = 0;
    st.mult = 1.0;
    st.lastMsg = "🏗️ Тапни по экрану или кнопке, чтобы сбросить 3D-кубик!";
    SL.core.state.saveRun();
    this.renderTowerUI();
    this.runTowerLoop();
  },

  getTowerTopWorldPos: function() {
    var st = this.tower;
    var W = 320, baseY = 264;
    var topIdx = st.blocks.length - 1;
    var topB = st.blocks[topIdx];
    var hAboveBase = topIdx * this.BLOCK_H;
    var pivotX = W / 2, pivotY = baseY;
    var ang = st.phase === "collapsing" ? st.collapseAngle : st.swayAngle;
    var localX = topB.offset;
    var localY = -hAboveBase;
    var cosA = Math.cos(ang), sinA = Math.sin(ang);
    return {
      x: pivotX + localX * cosA - localY * sinA,
      y: pivotY + localX * sinA + localY * cosA
    };
  },

  getCraneHookPos: function() {
    var st = this.tower;
    var W = 320;
    var ropePivotX = W / 2;
    var ropePivotY = -st.cameraY - 12;
    var ropeLen = 68;
    var maxSwing = Math.min(0.92, 0.64 + Math.min(0.26, (st.blocks.length - 1) * 0.012));
    var angle = Math.sin(st.craneTime * st.swingSpeed) * maxSwing;
    return {
      px: ropePivotX,
      py: ropePivotY,
      x: ropePivotX + Math.sin(angle) * ropeLen,
      y: ropePivotY + Math.cos(angle) * ropeLen,
      angle: angle
    };
  },

  dropTowerCube: function() {
    var st = this.tower;
    if (!st.running || st.phase !== "swing") return;
    var hook = this.getCraneHookPos();
    var built = st.blocks.length - 1;
    st.phase = "fall";
    st.falling = {
      x: hook.x,
      y: hook.y + this.BLOCK_H * 0.5,
      vx: Math.cos(st.craneTime * st.swingSpeed) * 0.45,
      vy: 2.2,
      pal: (built + 1) % this.TOWER_PALETTES.length,
      winSeed: 1 + Math.floor(Math.random() * 999),
      missed: false,
      rot: hook.angle * 0.35,
      vrot: 0
    };
    if (SL.core.audio) SL.core.audio.playSfx("ui_click");
  },

  spawnTowerParticles: function(x, y, color, count) {
    for (var i = 0; i < count; i++) {
      this.tower.debris.push({
        x: x + (Math.random() - 0.5) * 36,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 5.2,
        vy: -1.5 - Math.random() * 4.2,
        sz: 3 + Math.random() * 4,
        color: color,
        life: 1.0
      });
    }
  },

  triggerTowerCollapse: function(dir, reason) {
    var s = SL.core.state.run, st = this.tower;
    st.phase = "collapsing";
    st.collapseAngle = st.swayAngle;
    st.collapseDir = dir >= 0 ? 1 : -1;
    st.collapseVel = st.collapseDir * 0.018;
    st.lastMsg = reason;
    if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    var topPos = this.getTowerTopWorldPos();
    this.spawnTowerParticles(topPos.x, topPos.y, "#fb7185", 22);
    this.updateTowerHudDOM();
    var self = this;
    this.addTimer(setTimeout(function() {
      st.running = false;
      st.phase = "idle";
      if (self._rafTower) { cancelAnimationFrame(self._rafTower); self._rafTower = null; }
      SL.core.state.saveRun();
      self.renderTowerUI();
      self.drawTowerFrame(0);
      SL.ui.render();
    }, 1350));
  },

  cashoutTower2: function() {
    var s = SL.core.state.run, st = this.tower;
    var built = st.blocks.length - 1;
    if (!s || !st.running || st.phase === "collapsing" || built < 1) return;
    st.running = false;
    st.phase = "cashed";
    if (this._rafTower) { cancelAnimationFrame(this._rafTower); this._rafTower = null; }
    var payout = Math.round(st.bet * st.mult);
    s.won += payout;
    if (built > st.bestFloor) st.bestFloor = built;
    st.lastMsg = "🏙️ БАШНЯ ЗАФИКСИРОВАНА (" + built + " эт. • ×" + st.mult.toFixed(2) + ")! +₩" + payout.toLocaleString("ru-RU") + "!";
    if (SL.core.audio) SL.core.audio.playSfx(built >= 6 ? "jackpot" : "victory");
    SL.ui.toast("🏗️ Башня (" + built + " эт.): +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderTowerUI();
    this.drawTowerFrame(0);
    SL.ui.render();
  },

  updateTowerHudDOM: function() {
    var st = this.tower;
    var built = Math.max(0, st.blocks.length - 1);
    var flEl = document.getElementById("tw2-floor");
    var mEl = document.getElementById("tw2-mult");
    var stabEl = document.getElementById("tw2-stab");
    var msgEl = document.getElementById("tw2-msg");
    var cashBtn = document.getElementById("tw2-cash-btn");
    if (flEl) flEl.textContent = built + " эт. (∞)";
    if (mEl) mEl.textContent = "×" + st.mult.toFixed(2);
    if (stabEl) {
      var ins = Math.round(st.instability);
      stabEl.textContent = ins < 20 ? "🟢 Ровно" : (ins < 48 ? "🟡 Шатается" : (ins < 78 ? "🟠 Сильная качка!" : "🔴 КРИТИЧЕСКИЙ КРЕН!"));
      stabEl.style.color = ins < 20 ? "#6ee7b7" : (ins < 48 ? "#fde047" : (ins < 78 ? "#fb923c" : "#fb7185"));
    }
    if (msgEl) msgEl.textContent = st.lastMsg;
    if (cashBtn) {
      cashBtn.disabled = (built < 1 || st.phase === "collapsing");
      cashBtn.textContent = "💰 ЗАБРАТЬ ₩" + Math.round(st.bet * st.mult).toLocaleString("ru-RU") + " (×" + st.mult.toFixed(2) + ")";
    }
  },

  runTowerLoop: function() {
    var self = this;
    var lastT = performance.now();
    function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      self.stepTowerPhysics(dt);
      self.drawTowerFrame(dt);
      if (self.tower.running) {
        self._rafTower = requestAnimationFrame(loop);
      }
    }
    if (this._rafTower) cancelAnimationFrame(this._rafTower);
    this._rafTower = requestAnimationFrame(loop);
  },

  stepTowerPhysics: function(dt) {
    var st = this.tower;
    st.craneTime += dt;
    // Плавная камера вверх за ростом башни!
    var built = st.blocks.length - 1;
    st.targetCamY = Math.max(0, (built - 2) * this.BLOCK_H);
    st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 5.5);

    // Реальная физика шатания башни (растёт с кривизной и высотой!)
    if (st.phase === "collapsing") {
      st.collapseVel += st.collapseDir * 1.45 * dt;
      st.collapseAngle += st.collapseVel;
      if (Math.abs(st.collapseAngle) > 1.35) {
        st.collapseAngle = st.collapseDir * 1.35;
      }
    } else if (st.instability > 0.5) {
      var freq = 1.6 + Math.min(1.6, st.instability * 0.018);
      st.swayPhase += dt * freq;
      // Амплитуда растёт с неустойчивостью и числом этажей (от лёгкого покачивания до сильной раскачки!)
      var maxAmp = Math.min(0.28, (st.instability / 100) * (0.14 + Math.min(0.14, built * 0.008)));
      var staticLean = Math.max(-0.09, Math.min(0.09, st.comBias * 0.0022));
      st.swayAngle = staticLean + Math.sin(st.swayPhase) * maxAmp;
    } else {
      st.swayAngle *= 0.92;
    }

    // Падение отпущенного 3D-кубика
    if (st.phase === "fall" && st.falling) {
      var f = st.falling;
      f.vy += 24 * dt;
      f.y += f.vy;
      f.x += f.vx;
      f.rot += f.vrot;

      if (!f.missed) {
        var topPos = this.getTowerTopWorldPos();
        var landY = topPos.y - this.BLOCK_H;
        if (f.y >= landY) {
          var dx = f.x - topPos.x;
          var absDx = Math.abs(dx);
          var maxOverhang = this.BLOCK_W * 0.58;

          if (absDx > maxOverhang) {
            // Промах мимо крыши — кубик срывается вниз!
            f.missed = true;
            f.vx = (dx >= 0 ? 1 : -1) * 3.2;
            f.vrot = (dx >= 0 ? 1 : -1) * 0.14;
            this.triggerTowerCollapse(dx >= 0 ? 1 : -1, "💥 ПРОМАХ на этаже #" + (built + 1) + "! Кубик сорвался, башня рухнула!");
          } else {
            // Кубик встал на крышу!
            var isPerfect = absDx <= 5.5;
            var prevB = st.blocks[st.blocks.length - 1];
            var snappedOffset = isPerfect ? prevB.offset : (prevB.offset + dx);

            st.blocks.push({
              offset: snappedOffset,
              y: st.blocks.length * this.BLOCK_H,
              pal: f.pal,
              perfect: isPerfect,
              winSeed: f.winSeed
            });

            if (isPerfect) {
              st.perfectStreak += 1;
              st.instability = Math.max(0, st.instability - 10);
              st.comBias *= 0.82;
              st.pops.push({ x: topPos.x, y: landY - 12, text: "✨ ИДЕАЛЬНО! ×" + st.perfectStreak, color: "#fde047", life: 1.0 });
              this.spawnTowerParticles(topPos.x, landY, "#fde047", 14);
              st.lastMsg = "✨ ИДЕАЛЬНЫЙ ЭТАЖ #" + (built + 1) + "! Башня стабилизирована (+комбо)!";
              if (SL.core.audio) SL.core.audio.playSfx("jackpot");
            } else {
              st.perfectStreak = 0;
              var addInst = 8 + (absDx / this.BLOCK_W) * 46;
              st.instability += addInst;
              st.comBias += dx * 0.42;
              var warnTxt = st.instability >= 75 ? "⚠️ СИЛЬНЫЙ КРЕН!" : (st.instability >= 35 ? "↔ Шатается!" : "🧱 Поставлен!");
              st.pops.push({ x: f.x, y: landY - 12, text: warnTxt, color: st.instability >= 75 ? "#fb7185" : "#38bdf8", life: 1.0 });
              this.spawnTowerParticles(f.x, landY + this.BLOCK_H * 0.5, "#cbd5e1", 7);
              st.lastMsg = "🧱 Этаж #" + (built + 1) + " встал криво (сдвиг " + Math.round(absDx) + "px) — шатание усилилось!";
              if (SL.core.audio) SL.core.audio.playSfx("coin");
            }

            st.falling = null;
            var newBuilt = st.blocks.length - 1;
            if (newBuilt > st.bestFloor) st.bestFloor = newBuilt;
            st.mult = this.calcTowerMult(newBuilt, st.perfectStreak);
            st.swingSpeed = Math.min(3.85, 1.85 + newBuilt * 0.055);

            // Проверка перегруза неустойчивости (слишком много кривых этажей подряд — башня не выдерживает и падает!)
            if (st.instability >= 100 || Math.abs(st.comBias) > this.BLOCK_W * 0.72) {
              this.triggerTowerCollapse(st.comBias >= 0 ? 1 : -1, "💥 БАШНЯ НЕ ВЫДЕРЖАЛА КРЕНА на этаже #" + newBuilt + " и рухнула!");
            } else {
              st.phase = "swing";
              this.updateTowerHudDOM();
            }
          }
        }
      }
    }

    // Обновление частиц и всплывающих текстов
    for (var i = st.debris.length - 1; i >= 0; i--) {
      var d = st.debris[i];
      d.x += d.vx; d.y += d.vy; d.vy += 12 * dt; d.life -= dt * 1.4;
      if (d.life <= 0) st.debris.splice(i, 1);
    }
    for (var j = st.pops.length - 1; j >= 0; j--) {
      var p = st.pops[j];
      p.y -= 28 * dt; p.life -= dt * 1.1;
      if (p.life <= 0) st.pops.splice(j, 1);
    }
  },

  drawCube3D: function(ctx, x, y, w, h, pal, winSeed, isBase, isPerfect) {
    var depth = 9;
    // Боковая 3D-грань справа
    ctx.fillStyle = pal.side;
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w + depth, y - depth * 0.65);
    ctx.lineTo(x + w + depth, y + h - depth * 0.65);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    // Верхняя 3D-крыша
    ctx.fillStyle = pal.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + depth, y - depth * 0.65);
    ctx.lineTo(x + w + depth, y - depth * 0.65);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();

    // Передний фасад кубика
    ctx.fillStyle = isBase ? "#334155" : pal.front;
    ctx.fillRect(x, y, w, h);

    // Карниз / рамка
    ctx.strokeStyle = isPerfect ? "#fde047" : "rgba(255,255,255,0.28)";
    ctx.lineWidth = isPerfect ? 2 : 1;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = isBase ? "#64748b" : pal.trim;
    ctx.fillRect(x, y, w, 3);

    // Реалистичные окна (3 окна на фасаде)
    if (isBase) {
      // Входная арка фундамента
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(x + w / 2 - 9, y + h - 22, 18, 22);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(x + w / 2 - 7, y + h - 20, 14, 18);
    } else {
      var cols = 3, padX = 8, gap = 6;
      var winW = (w - padX * 2 - gap * (cols - 1)) / cols;
      var winH = h - 18;
      for (var c = 0; c < cols; c++) {
        var lit = ((winSeed + c * 7) % 5) !== 0;
        var wx = x + padX + c * (winW + gap);
        var wy = y + 9;
        ctx.fillStyle = lit ? pal.win : "#1e293b";
        ctx.fillRect(wx, wy, winW, winH);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(wx, wy, winW, 3);
      }
    }
  },

  drawTowerFrame: function() {
    var cv = document.getElementById("tw2-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var st = this.tower;
    var built = Math.max(0, st.blocks.length - 1);

    // Небо меняется с высотой: Сеул ночью → стратосфера → открытый космос!
    var skyT = Math.min(1, built / 28);
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, skyT > 0.6 ? "#020617" : "#0b1120");
    grad.addColorStop(1, skyT > 0.6 ? "#1e1b4b" : "#1e293b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Звёзды
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    for (var s = 0; s < 26; s++) {
      var sx = (s * 47 + 13) % W;
      var sy = ((s * 71 + st.cameraY * 0.15) % (H - 40));
      ctx.fillRect(sx, sy, (s % 3 === 0) ? 2 : 1.3, (s % 3 === 0) ? 2 : 1.3);
    }

    ctx.save();
    ctx.translate(0, st.cameraY);

    // Городской горизонт Сеула у земли
    var groundY = 264;
    ctx.fillStyle = "#0f172a";
    for (var b = 0; b < 9; b++) {
      var bh = 35 + ((b * 29) % 55);
      ctx.fillRect(b * 38 - 4, groundY - bh, 32, bh);
    }
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, groundY, W, 60);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, groundY, W, 2);

    // Вся башня вращается вокруг точки опоры на фундаменте (реальная физика качки и падения!)
    ctx.save();
    ctx.translate(W / 2, groundY);
    ctx.rotate(st.phase === "collapsing" ? st.collapseAngle : st.swayAngle);

    for (var i = 0; i < st.blocks.length; i++) {
      var blk = st.blocks[i];
      var pal = this.TOWER_PALETTES[blk.pal % this.TOWER_PALETTES.length];
      var bx = blk.offset - this.BLOCK_W / 2;
      var by = -(i + 1) * this.BLOCK_H;
      this.drawCube3D(ctx, bx, by, this.BLOCK_W, this.BLOCK_H, pal, blk.winSeed, !!blk.isBase, !!blk.perfect);
    }
    ctx.restore();

    // Кран-маятник и висящий следующий 3D-кубик
    if (st.running && st.phase === "swing") {
      var hook = this.getCraneHookPos();
      // Балка крана
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, hook.py - 6, W, 8);
      // Трос
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hook.px, hook.py);
      ctx.lineTo(hook.x, hook.y);
      ctx.stroke();
      // Крюк
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(hook.x, hook.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      var nextPal = this.TOWER_PALETTES[(built + 1) % this.TOWER_PALETTES.length];
      ctx.save();
      ctx.translate(hook.x, hook.y);
      ctx.rotate(hook.angle * 0.35);
      this.drawCube3D(ctx, -this.BLOCK_W / 2, 2, this.BLOCK_W, this.BLOCK_H, nextPal, built * 13 + 5, false, false);
      ctx.restore();
    }

    // Падающий кубик
    if (st.falling) {
      var fl = st.falling;
      var fPal = this.TOWER_PALETTES[fl.pal % this.TOWER_PALETTES.length];
      ctx.save();
      ctx.translate(fl.x, fl.y);
      ctx.rotate(fl.rot);
      this.drawCube3D(ctx, -this.BLOCK_W / 2, -this.BLOCK_H / 2, this.BLOCK_W, this.BLOCK_H, fPal, fl.winSeed, false, false);
      ctx.restore();
    }

    // Частицы / искры
    st.debris.forEach(function(d) {
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.color;
      ctx.fillRect(d.x, d.y, d.sz, d.sz);
    });
    ctx.globalAlpha = 1;

    // Всплывающие подписи
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "center";
    st.pops.forEach(function(p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = "#000";
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  },

  renderTowerUI: function() {
    var s = SL.core.state.run, st = this.tower;
    if (!s) return;
    var built = Math.max(0, st.blocks.length - 1);
    var pot = Math.round(st.bet * st.mult);

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🏗️ БЕСКОНЕЧНАЯ БАШНЯ • 3D ФИЗИКА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span>' +
          '<span><b id="tw2-floor" class="txt-accent">' + built + ' эт. (∞)</b> • <b id="tw2-mult" class="txt-gold">×' + st.mult.toFixed(2) + '</b></span>' +
        '</div>' +
        '<div class="row-between" style="font-size:11px;">' +
          '<span id="tw2-stab" style="font-weight:900;color:#6ee7b7;">🟢 Ровно</span>' +
          '<span class="txt-dim">Рекорд сессии: <b>' + st.bestFloor + ' эт.</b></span>' +
        '</div>' +
        '<div class="cas-canvas-wrap">' +
          '<canvas id="tw2-canvas" class="cas-canvas-el" width="320" height="296" onclick="SL.core.casinoPhys154.dropTowerCube()"></canvas>' +
        '</div>' +
        '<div id="tw2-msg" class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.lastMsg + '</div>' +
        (!st.running
          ? this.renderBetChips("tower", st.bet, false) +
            '<button class="btn btn-gold" style="min-height:50px;font-size:15px;font-weight:900;" onclick="SL.core.casinoPhys154.startTower2()">🏗️ НАЧАТЬ СТРОЙКУ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>'
          : '<button class="btn btn-primary" style="min-height:56px;font-size:16px;font-weight:900;" onclick="SL.core.casinoPhys154.dropTowerCube()">🧱 СБРОСИТЬ КУБИК!</button>' +
            '<button id="tw2-cash-btn" class="btn btn-gold" style="min-height:44px;font-size:13px;" ' + (built < 1 ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.cashoutTower2()">💰 ЗАБРАТЬ ₩' + pot.toLocaleString("ru-RU") + ' (×' + st.mult.toFixed(2) + ')</button>') +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawTowerFrame(0); }, 10);
  },

  // ============================================================================
  // 2. ⛏️ ШАХТА КИРОК (MINE DROP: РАНДОМНЫЕ КИРКИ ЛОМАЮТ 3D-КУБИКИ ВНИЗ!)
  // ============================================================================
  PICKAXE_TYPES: [
    { id: "wood",    ico: "🪵", name: "Деревянная кирка",  weight: 30, dur: 9,  pwr: 1.0, bonus: 1.0,  color: "#b45309", head: "#d97706" },
    { id: "stone",   ico: "🪨", name: "Каменная кирка",    weight: 26, dur: 13, pwr: 1.5, bonus: 1.0,  color: "#64748b", head: "#94a3b8" },
    { id: "iron",    ico: "⛓️", name: "Железная кирка",    weight: 20, dur: 18, pwr: 2.3, bonus: 1.05, color: "#cbd5e1", head: "#f1f5f9" },
    { id: "gold",    ico: "🪙", name: "Золотая кирка",     weight: 12, dur: 22, pwr: 3.1, bonus: 1.30, color: "#f59e0b", head: "#fde047" },
    { id: "diamond", ico: "💎", name: "Алмазная кирка",    weight: 8,  dur: 30, pwr: 4.6, bonus: 1.20, color: "#06b6d4", head: "#67e8f9" },
    { id: "mythic",  ico: "🌌", name: "Мана-Кирка Бездны", weight: 4,  dur: 42, pwr: 7.0, bonus: 1.50, color: "#9333ea", head: "#e879f9", splash: true }
  ],

  MINE_ORES: [
    { minRow: 0,  maxRow: 3,  name: "Земля",        hp: 1.5, mult: 0.03, col: "#78350f", top: "#92400e", speck: "#451a03" },
    { minRow: 4,  maxRow: 8,  name: "Камень/Уголь", hp: 2.8, mult: 0.08, col: "#475569", top: "#64748b", speck: "#0f172a" },
    { minRow: 9,  maxRow: 13, name: "Железо",       hp: 4.8, mult: 0.19, col: "#334155", top: "#475569", speck: "#e2e8f0" },
    { minRow: 14, maxRow: 18, name: "Золото",       hp: 7.5, mult: 0.48, col: "#334155", top: "#475569", speck: "#facc15" },
    { minRow: 19, maxRow: 22, name: "Рубин/Мана",   hp: 11,  mult: 1.35, col: "#1e1b4b", top: "#312e81", speck: "#c084fc" },
    { minRow: 23, maxRow: 26, name: "Сокровищница", hp: 16,  mult: 4.50, col: "#4c1d95", top: "#7c3aed", speck: "#fde047", isVault: true }
  ],

  mine: {
    bet: 100000,
    pack: 3, // 1 | 3 | 5 кирок
    running: false,
    grid: [],
    picks: [],
    particles: [],
    pops: [],
    camY: 0,
    earned: 0,
    maxDepth: 0,
    brokenCnt: 0,
    rolledNames: [],
    lastMsg: "Запусти рандомные кирки в шахту — чем глубже кубики, тем выше добыча!"
  },

  MINE_COLS: 6,
  MINE_ROWS: 26,
  CELL_SZ: 48,

  rollRandomPickaxe: function() {
    var tot = 0;
    this.PICKAXE_TYPES.forEach(function(p) { tot += p.weight; });
    var r = Math.random() * tot, acc = 0;
    for (var i = 0; i < this.PICKAXE_TYPES.length; i++) {
      acc += this.PICKAXE_TYPES[i].weight;
      if (r <= acc) return this.PICKAXE_TYPES[i];
    }
    return this.PICKAXE_TYPES[0];
  },

  buildMineGrid: function() {
    var rows = [];
    for (var r = 0; r < this.MINE_ROWS; r++) {
      var ore = this.MINE_ORES[0];
      for (var k = 0; k < this.MINE_ORES.length; k++) {
        if (r >= this.MINE_ORES[k].minRow && r <= this.MINE_ORES[k].maxRow) { ore = this.MINE_ORES[k]; break; }
      }
      var row = [];
      for (var c = 0; c < this.MINE_COLS; c++) {
        // Редкий блок TNT или богатая жила в слое!
        var isTnt = (r >= 2 && r <= 22 && Math.random() < 0.055);
        var isRich = (!isTnt && Math.random() < 0.14);
        var hp = isTnt ? 1.5 : Number((ore.hp * (0.85 + Math.random() * 0.35)).toFixed(1));
        var mult = isTnt ? 0.15 : (ore.mult * (isRich ? 2.1 : 1.0));
        row.push({
          alive: true, r: r, c: c,
          hp: hp, maxHp: hp,
          mult: mult,
          col: isTnt ? "#b91c1c" : ore.col,
          top: isTnt ? "#ef4444" : ore.top,
          speck: isTnt ? "#fef08a" : (isRich ? "#38bdf8" : ore.speck),
          isTnt: isTnt,
          isRich: isRich,
          isVault: !!ore.isVault
        });
      }
      rows.push(row);
    }
    return rows;
  },

  openMine: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    var st = this.mine;
    st.running = false;
    st.grid = this.buildMineGrid();
    st.picks = []; st.particles = []; st.pops = [];
    st.camY = 0; st.earned = 0; st.maxDepth = 0; st.brokenCnt = 0;
    this.renderMineUI();
    this.drawMineFrame();
  },

  setMinePack: function(n) {
    if (this.mine.running) return;
    this.mine.pack = n;
    this.renderMineUI();
  },

  getMineTotalCost: function() {
    var mult = this.mine.pack === 5 ? 4.2 : (this.mine.pack === 3 ? 2.6 : 1.0);
    return Math.round((this.mine.bet * mult) / 1000) * 1000;
  },

  startMineDrop: function() {
    var s = SL.core.state.run, st = this.mine;
    if (!s || st.running) return;
    var cost = this.getMineTotalCost();
    if (s.won < cost) { SL.ui.toast("Не хватает Вон (нужно ₩" + cost.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= cost;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.running = true;
    st.grid = this.buildMineGrid();
    st.particles = [];
    st.pops = [];
    st.camY = 0;
    st.earned = 0;
    st.maxDepth = 0;
    st.brokenCnt = 0;
    st.picks = [];
    st.rolledNames = [];

    var boardLeft = 16;
    for (var i = 0; i < st.pack; i++) {
      var tp = this.rollRandomPickaxe();
      st.rolledNames.push(tp.ico + tp.name.split(" ")[0]);
      var col = Math.floor((i + 0.5) * (this.MINE_COLS / st.pack));
      st.picks.push({
        type: tp,
        x: boardLeft + col * this.CELL_SZ + this.CELL_SZ / 2 + (Math.random() - 0.5) * 10,
        y: -20 - i * 26,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() < 0.5 ? -1 : 1) * 0.16,
        dur: tp.dur,
        maxDur: tp.dur,
        alive: true
      });
    }
    st.lastMsg = "⛏️ Выпали: " + st.rolledNames.join(" • ") + "! Бурим шахту вниз!";
    SL.core.state.saveRun();
    this.renderMineUI();
    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
    this.runMineLoop();
  },

  breakMineBlock: function(blk, bonusMult) {
    var st = this.mine;
    if (!blk || !blk.alive) return;
    blk.alive = false;
    st.brokenCnt += 1;
    if (blk.r + 1 > st.maxDepth) st.maxDepth = blk.r + 1;

    var gain = Math.max(500, Math.round(st.bet * blk.mult * (bonusMult || 1.0)));
    st.earned += gain;
    var bx = 16 + blk.c * this.CELL_SZ + this.CELL_SZ / 2;
    var by = 52 + blk.r * this.CELL_SZ + this.CELL_SZ / 2;

    for (var i = 0; i < (blk.isTnt ? 18 : 8); i++) {
      st.particles.push({
        x: bx, y: by,
        vx: (Math.random() - 0.5) * (blk.isTnt ? 7.5 : 4.5),
        vy: -1.5 - Math.random() * (blk.isTnt ? 5.5 : 3.5),
        sz: 3 + Math.random() * 4,
        col: blk.isTnt ? "#f97316" : blk.speck,
        life: 1.0
      });
    }
    st.pops.push({
      x: bx, y: by - 6,
      text: (blk.isTnt ? "💥 TNT +" : "+") + (gain >= 1000000 ? ((gain / 1000000).toFixed(2) + "М") : (Math.round(gain / 1000) + "к")),
      col: blk.isVault ? "#fde047" : (blk.isTnt ? "#fb923c" : (blk.isRich ? "#38bdf8" : "#6ee7b7")),
      life: 1.0
    });

    // Цепной взрыв TNT (3×3 кубиков!)
    if (blk.isTnt) {
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          var nr = blk.r + dr, nc = blk.c + dc;
          if (nr >= 0 && nr < this.MINE_ROWS && nc >= 0 && nc < this.MINE_COLS) {
            if (st.grid[nr][nc].alive) this.breakMineBlock(st.grid[nr][nc], bonusMult);
          }
        }
      }
    }
  },

  runMineLoop: function() {
    var self = this;
    var lastT = performance.now();
    function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      self.stepMinePhysics(dt);
      self.drawMineFrame();
      if (self.mine.running) {
        self._rafMine = requestAnimationFrame(loop);
      }
    }
    if (this._rafMine) cancelAnimationFrame(this._rafMine);
    this._rafMine = requestAnimationFrame(loop);
  },

  stepMinePhysics: function(dt) {
    var st = this.mine;
    var boardLeft = 16, boardRight = boardLeft + this.MINE_COLS * this.CELL_SZ;
    var gridTop = 52;
    var anyAlive = false;
    var deepestY = 80;
    var self = this;

    st.picks.forEach(function(pk) {
      if (!pk.alive) return;
      anyAlive = true;
      pk.vy = Math.min(9.5, pk.vy + 18 * dt);
      pk.x += pk.vx;
      pk.y += pk.vy;
      pk.rot += pk.vrot;

      if (pk.x < boardLeft + 14) { pk.x = boardLeft + 14; pk.vx = Math.abs(pk.vx) * 0.85; }
      if (pk.x > boardRight - 14) { pk.x = boardRight - 14; pk.vx = -Math.abs(pk.vx) * 0.85; }

      var c = Math.floor((pk.x - boardLeft) / self.CELL_SZ);
      var r = Math.floor((pk.y + 12 - gridTop) / self.CELL_SZ);

      if (r >= self.MINE_ROWS) {
        // Дошли до самого дна — бонус Сокровищницы!
        pk.alive = false;
        st.earned += Math.round(st.bet * 3.0);
        st.pops.push({ x: pk.x, y: gridTop + self.MINE_ROWS * self.CELL_SZ - 20, text: "👑 ДНО ШАХТЫ! +×3", col: "#fde047", life: 1.2 });
        return;
      }

      if (r >= 0 && r < self.MINE_ROWS && c >= 0 && c < self.MINE_COLS) {
        var blk = st.grid[r][c];
        if (blk && blk.alive) {
          // Удар кирки о кубик!
          blk.hp -= pk.type.pwr;
          pk.dur -= 1;
          pk.y = gridTop + r * self.CELL_SZ - 12;
          pk.vy = -3.4 - Math.random() * 1.8;
          pk.vx = (Math.random() - 0.5) * 4.2;
          pk.vrot = (pk.vx >= 0 ? 1 : -1) * 0.28;

          if (blk.hp <= 0) {
            self.breakMineBlock(blk, pk.type.bonus);
            if (pk.type.splash) {
              if (c > 0 && st.grid[r][c - 1].alive) self.breakMineBlock(st.grid[r][c - 1], pk.type.bonus);
              if (c < self.MINE_COLS - 1 && st.grid[r][c + 1].alive) self.breakMineBlock(st.grid[r][c + 1], pk.type.bonus);
            }
            if (SL.core.audio && Math.random() < 0.45) SL.core.audio.playSfx("coin");
          } else {
            // Искры от удара по крепкой породе
            st.particles.push({ x: pk.x, y: pk.y + 12, vx: (Math.random() - 0.5) * 3, vy: -2.5, sz: 3, col: "#fde047", life: 0.7 });
            if (SL.core.audio && Math.random() < 0.35) SL.core.audio.playSfx("ui_click");
          }

          if (pk.dur <= 0) {
            pk.alive = false;
            st.pops.push({ x: pk.x, y: pk.y - 8, text: "💔 Сломалась", col: "#94a3b8", life: 0.9 });
          }
        }
      }

      if (pk.y > deepestY) deepestY = pk.y;
    });

    // Камера плавно следует вниз за самой глубокой киркой!
    var targetCam = Math.max(0, Math.min(this.MINE_ROWS * this.CELL_SZ - 200, deepestY - 115));
    st.camY += (targetCam - st.camY) * Math.min(1, dt * 5.0);

    for (var i = st.particles.length - 1; i >= 0; i--) {
      var pt = st.particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += 12 * dt; pt.life -= dt * 1.5;
      if (pt.life <= 0) st.particles.splice(i, 1);
    }
    for (var j = st.pops.length - 1; j >= 0; j--) {
      var pp = st.pops[j];
      pp.y -= 24 * dt; pp.life -= dt * 1.1;
      if (pp.life <= 0) st.pops.splice(j, 1);
    }

    // Обновляем живой счётчик добычи без перерисовки модалки
    var earnEl = document.getElementById("mn-earned");
    var depEl = document.getElementById("mn-depth");
    if (earnEl) earnEl.textContent = "₩" + st.earned.toLocaleString("ru-RU");
    if (depEl) depEl.textContent = st.maxDepth + " / " + this.MINE_ROWS + "м";

    if (!anyAlive && st.running) {
      st.running = false;
      if (this._rafMine) { cancelAnimationFrame(this._rafMine); this._rafMine = null; }
      var s = SL.core.state.run;
      if (s && st.earned > 0) s.won += st.earned;
      var cost = this.getMineTotalCost();
      var profit = st.earned - cost;
      st.lastMsg = (profit >= 0 ? "💎 ПРОФИТ! " : "⛏️ ИТОГ: ") + "Добыто +₩" + st.earned.toLocaleString("ru-RU") + " (Сломано " + st.brokenCnt + " куб., глубина " + st.maxDepth + "м)!";
      if (SL.core.audio) SL.core.audio.playSfx(st.earned >= cost * 2 ? "jackpot" : (profit >= 0 ? "victory" : "ui_notify"));
      if (st.earned >= cost * 1.8) SL.ui.toast("⛏️ Шахта Кирок: +₩" + st.earned.toLocaleString("ru-RU") + "!", "gold");
      SL.core.state.saveRun();
      this.renderMineUI();
      SL.ui.render();
    }
  },

  drawMineFrame: function() {
    var cv = document.getElementById("mn-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var st = this.mine;
    var boardLeft = 16, gridTop = 52, sz = this.CELL_SZ;

    ctx.fillStyle = "#090d1a";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(0, -st.camY);

    // Опоры шахты слева и справа
    ctx.fillStyle = "#451a03";
    ctx.fillRect(0, 0, boardLeft, this.MINE_ROWS * sz + 120);
    ctx.fillRect(boardLeft + this.MINE_COLS * sz, 0, W - (boardLeft + this.MINE_COLS * sz), this.MINE_ROWS * sz + 120);

    // Рисуем видимые 3D-кубики породы
    var startR = Math.max(0, Math.floor((st.camY - 60) / sz));
    var endR = Math.min(this.MINE_ROWS - 1, Math.ceil((st.camY + H + 40) / sz));
    for (var r = startR; r <= endR; r++) {
      for (var c = 0; c < this.MINE_COLS; c++) {
        var blk = st.grid[r] ? st.grid[r][c] : null;
        if (!blk || !blk.alive) continue;
        var x = boardLeft + c * sz + 2;
        var y = gridTop + r * sz + 2;
        var bw = sz - 4, bh = sz - 4;

        // 3D-фаска сверху и фасад кубика
        ctx.fillStyle = blk.col;
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = blk.top;
        ctx.fillRect(x, y, bw, 6);
        ctx.strokeStyle = "rgba(0,0,0,0.45)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, bw, bh);

        // Вкрапления руды или символ TNT / Сундука
        if (blk.isTnt) {
          ctx.fillStyle = "#fef08a";
          ctx.font = "900 11px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("TNT", x + bw / 2, y + bh / 2 + 4);
        } else if (blk.isVault) {
          ctx.font = "18px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("👑", x + bw / 2, y + bh / 2 + 6);
        } else {
          ctx.fillStyle = blk.speck;
          ctx.fillRect(x + 8, y + 12, 7, 6);
          ctx.fillRect(x + 25, y + 20, 8, 6);
          ctx.fillRect(x + 14, y + 29, 6, 5);
        }

        // Трещины на повреждённом кубике!
        if (blk.hp < blk.maxHp) {
          var dmgRatio = 1 - blk.hp / blk.maxHp;
          ctx.strokeStyle = "rgba(0,0,0,0.85)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(x + bw * 0.25, y + bh * 0.2);
          ctx.lineTo(x + bw * 0.52, y + bh * 0.55);
          if (dmgRatio > 0.45) {
            ctx.lineTo(x + bw * 0.8, y + bh * 0.35);
            ctx.moveTo(x + bw * 0.52, y + bh * 0.55);
            ctx.lineTo(x + bw * 0.35, y + bh * 0.85);
          }
          ctx.stroke();
        }
      }
    }

    // Рисуем падающие вращающиеся кирки!
    st.picks.forEach(function(pk) {
      if (!pk.alive) return;
      ctx.save();
      ctx.translate(pk.x, pk.y);
      ctx.rotate(pk.rot);
      // Рукоять
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, 10);
      ctx.lineTo(9, -9);
      ctx.stroke();
      // Изогнутая голова кирки
      ctx.strokeStyle = pk.type.head;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(4, -4, 11, -Math.PI * 0.8, Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();

      // Полоска прочности над киркой
      var dp = Math.max(0, pk.dur / pk.maxDur);
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(pk.x - 14, pk.y - 20, 28, 4);
      ctx.fillStyle = dp > 0.4 ? "#4ade80" : "#fb7185";
      ctx.fillRect(pk.x - 14, pk.y - 20, 28 * dp, 4);
    });

    // Осколки породы
    st.particles.forEach(function(p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y, p.sz, p.sz);
    });
    ctx.globalAlpha = 1;

    // Всплывающие +₩
    ctx.font = "900 12px sans-serif";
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

  renderMineUI: function() {
    var s = SL.core.state.run, st = this.mine;
    if (!s) return;
    var cost = this.getMineTotalCost();
    var packRow = '<div class="grid-3">' +
      [[1,"⛏️ 1 Кирка"],[3,"⛏️ 3 Кирки (скидка)"],[5,"⛏️ 5 Кирок (VIP)"]].map(function(p) {
        return '<button class="chip ' + (st.pack === p[0] ? "active" : "") + '" style="text-align:center;font-size:10.5px;" ' + (st.running ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.setMinePack(' + p[0] + ')">' + p[1] + '</button>';
      }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⛏️ КАЗИНО: ШАХТА КИРОК ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span>' +
          '<span>Добыто: <b id="mn-earned" class="txt-success">₩' + st.earned.toLocaleString("ru-RU") + '</b> • <b id="mn-depth" class="txt-accent">' + st.maxDepth + '/' + this.MINE_ROWS + 'м</b></span>' +
        '</div>' +
        '<div class="cas-canvas-wrap">' +
          '<canvas id="mn-canvas" class="cas-canvas-el" width="320" height="284"></canvas>' +
        '</div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.lastMsg + '</div>' +
        packRow +
        this.renderBetChips("mine", st.bet, st.running) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14.5px;font-weight:900;" ' + (st.running ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.startMineDrop()">' +
          (st.running ? "⛏️ КИРКИ ЛОМАЮТ ПОРОДУ..." : ("⛏️ СБРОСИТЬ " + st.pack + " КИРОК (₩" + cost.toLocaleString("ru-RU") + ")")) +
        '</button>' +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawMineFrame(); }, 10);
  },

  // ============================================================================
  // 3. 🎯 ДАРТС ГИЛЬДИИ (2-ОСЕВОЙ ПРИЦЕЛ + 3D ПОЛЁТ ДРОТИКА)
  // ============================================================================
  darts: {
    bet: 100000,
    active: false,
    phase: "idle", // idle | aimX | aimY | fly | done
    t: 0,
    aimX: 160,
    aimY: 130,
    flyProg: 0,
    hitX: 160,
    hitY: 130,
    lastMsg: "Поймай центр по горизонтали, потом по вертикали — Буллзай платит ×10!"
  },

  openDarts: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    this.darts.active = false;
    this.darts.phase = "idle";
    this.renderDartsUI();
    this.drawDartsFrame();
  },

  startDarts: function() {
    var s = SL.core.state.run, st = this.darts;
    if (!s || st.active) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 3);
    st.active = true;
    st.phase = "aimX";
    st.t = 0;
    st.aimX = 160; st.aimY = 130;
    st.lastMsg = "🎯 ШАГ 1/2: Тапни, чтобы зафиксировать ГОРИЗОНТАЛЬ (X)!";
    SL.core.state.saveRun();
    this.renderDartsUI();
    this.runDartsLoop();
  },

  tapDarts: function() {
    var st = this.darts;
    if (!st.active) return;
    if (st.phase === "aimX") {
      st.phase = "aimY";
      st.t = 0;
      st.lastMsg = "🎯 ШАГ 2/2: Теперь зафиксируй ВЕРТИКАЛЬ (Y) и бросай дротик!";
      if (SL.core.audio) SL.core.audio.playSfx("ui_click");
      var btn = document.getElementById("drt-act-btn");
      var msg = document.getElementById("drt-msg");
      if (btn) btn.textContent = "🎯 БРОСИТЬ ДРОТИК! (ШАГ 2/2)";
      if (msg) msg.textContent = st.lastMsg;
    } else if (st.phase === "aimY") {
      st.phase = "fly";
      st.flyProg = 0;
      // Небольшой реалистичный разброс руки (±5px)
      st.hitX = st.aimX + (Math.random() - 0.5) * 9;
      st.hitY = st.aimY + (Math.random() - 0.5) * 9;
      if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
    }
  },

  runDartsLoop: function() {
    var self = this;
    var lastT = performance.now();
    function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      var st = self.darts;
      st.t += dt;
      if (st.phase === "aimX") {
        st.aimX = 160 + Math.sin(st.t * 3.1) * 108;
      } else if (st.phase === "aimY") {
        st.aimY = 130 + Math.sin(st.t * 3.4) * 104;
      } else if (st.phase === "fly") {
        st.flyProg += dt * 3.6;
        if (st.flyProg >= 1) {
          st.flyProg = 1;
          st.phase = "done";
          st.active = false;
          self.resolveDartsHit();
        }
      }
      self.drawDartsFrame();
      if (st.active) self._rafDarts = requestAnimationFrame(loop);
    }
    if (this._rafDarts) cancelAnimationFrame(this._rafDarts);
    this._rafDarts = requestAnimationFrame(loop);
  },

  resolveDartsHit: function() {
    var s = SL.core.state.run, st = this.darts;
    var dx = st.hitX - 160, dy = st.hitY - 130;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var mult = 0, zone = "Мимо мишени";
    if (dist <= 11) { mult = 10.0; zone = "🎯 БУЛЛЗАЙ (ЯБЛОЧКО)!"; }
    else if (dist <= 24) { mult = 4.2; zone = "💚 Внутренний Булл!"; }
    else if (dist >= 54 && dist <= 65) { mult = 3.2; zone = "🔥 Кольцо Тройного!"; }
    else if (dist >= 92 && dist <= 104) { mult = 2.2; zone = "⚡ Кольцо Удвоения!"; }
    else if (dist < 54) { mult = 1.4; zone = "✔ Внутренний сектор"; }
    else if (dist < 92) { mult = 0.6; zone = "📉 Внешний сектор"; }
    else { mult = 0; zone = "💀 Мимо доски"; }

    var payout = Math.round(st.bet * mult);
    if (s && payout > 0) s.won += payout;
    st.lastMsg = zone + " (×" + mult + ")" + (payout > 0 ? (" → +₩" + payout.toLocaleString("ru-RU") + "!") : " — ставка сгорела.");
    if (SL.core.audio) SL.core.audio.playSfx(mult >= 4 ? "jackpot" : (mult >= 1 ? "coin" : "ui_error"));
    if (mult >= 4) SL.ui.toast("🎯 " + zone + " +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderDartsUI();
    SL.ui.render();
  },

  drawDartsFrame: function() {
    var cv = document.getElementById("drt-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, cx = 160, cy = 130;
    var st = this.darts;

    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, W, H);

    // Деревянный фон и внешняя чёрная кайма мишени
    ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a"; ctx.fill();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; ctx.stroke();

    // 20 секторов профессиональной мишени
    for (var i = 0; i < 20; i++) {
      var a0 = (i * 18 - 9) * Math.PI / 180;
      var a1 = ((i + 1) * 18 - 9) * Math.PI / 180;
      var even = i % 2 === 0;
      // Внешний Double
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 104, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#dc2626" : "#16a34a"; ctx.fill();
      // Внешний сектор
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 92, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#111827" : "#f8fafc"; ctx.fill();
      // Кольцо Triple
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 65, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#dc2626" : "#16a34a"; ctx.fill();
      // Внутренний сектор
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 54, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#111827" : "#f8fafc"; ctx.fill();
    }
    // Зелёный и красный Буллзай
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fillStyle = "#16a34a"; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fillStyle = "#dc2626"; ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5; ctx.stroke();

    // Линии прицела
    if (st.phase === "aimX" || st.phase === "aimY") {
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(st.aimX, 12); ctx.lineTo(st.aimX, H - 12); ctx.stroke();
      if (st.phase === "aimY") {
        ctx.strokeStyle = "#fde047";
        ctx.beginPath(); ctx.moveTo(20, st.aimY); ctx.lineTo(W - 20, st.aimY); ctx.stroke();
        ctx.beginPath(); ctx.arc(st.aimX, st.aimY, 8, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Дротик в полёте или воткнутый в доску!
    if (st.phase === "fly" || st.phase === "done") {
      var p = st.phase === "done" ? 1 : st.flyProg;
      var curX = 160 + (st.hitX - 160) * p;
      var curY = (H + 20) + (st.hitY - (H + 20)) * p - Math.sin(p * Math.PI) * 55;
      var sc = 2.2 - p * 1.2;
      ctx.save();
      ctx.translate(curX, curY);
      ctx.scale(sc, sc);
      // Тень
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.beginPath(); ctx.ellipse(4, 6, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      // Оперение и игла дротика
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, -16); ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.moveTo(10, -14); ctx.lineTo(20, -24); ctx.lineTo(15, -10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  },

  renderDartsUI: function() {
    var s = SL.core.state.run, st = this.darts;
    if (!s) return;
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎯 КАЗИНО: ДАРТС ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Буллзай ×10 • Triple ×3.2</span></div>' +
        '<div class="cas-canvas-wrap">' +
          '<canvas id="drt-canvas" class="cas-canvas-el" width="320" height="260" onclick="SL.core.casinoPhys154.tapDarts()"></canvas>' +
        '</div>' +
        '<div id="drt-msg" class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.lastMsg + '</div>' +
        (!st.active
          ? this.renderBetChips("darts", st.bet, false) +
            '<button class="btn btn-gold" style="min-height:50px;font-size:15px;font-weight:900;" onclick="SL.core.casinoPhys154.startDarts()">🎯 ВЗЯТЬ ДРОТИК (₩' + st.bet.toLocaleString("ru-RU") + ')</button>'
          : '<button id="drt-act-btn" class="btn btn-primary" style="min-height:54px;font-size:15px;font-weight:900;" onclick="SL.core.casinoPhys154.tapDarts()">🎯 ЗАФИКСИРОВАТЬ X (ШАГ 1/2)</button>') +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawDartsFrame(); }, 10);
  },

  // ============================================================================
  // 4. 🪙 МОНЕТА МОНАРХА 3D (ФИЗИЧЕСКИЙ ПОДБРОС + СЕРИЯ УДВОЕНИЙ)
  // ============================================================================
  coin: {
    bet: 100000,
    pick: "monarch", // monarch | shadow
    flipping: false,
    prog: 0,
    result: "monarch",
    streak: 0,
    mult: 1.0,
    lastMsg: "Выбери сторону монеты! Каждое угадывание умножает банк на ×1.92!",
    history: []
  },

  openCoin: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    this.coin.flipping = false;
    this.coin.prog = 1;
    this.renderCoinUI();
    this.drawCoinFrame();
  },

  setCoinPick: function(p) {
    if (this.coin.flipping) return;
    this.coin.pick = p;
    this.renderCoinUI();
  },

  flipCoin: function() {
    var s = SL.core.state.run, st = this.coin;
    if (!s || st.flipping) return;
    if (st.streak === 0) {
      if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
      s.won -= st.bet;
      if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 3);
      st.mult = 1.0;
    }
    st.flipping = true;
    st.prog = 0;
    st.result = Math.random() < 0.5 ? "monarch" : "shadow";
    st.lastMsg = "🪙 Монета в воздухе...";
    SL.core.state.saveRun();
    this.renderCoinUI();
    if (SL.core.audio) SL.core.audio.playSfx("coin");

    var self = this;
    var startT = performance.now();
    function loop(now) {
      st.prog = Math.min(1, (now - startT) / 1150);
      self.drawCoinFrame();
      if (st.prog < 1) {
        self._rafCoin = requestAnimationFrame(loop);
      } else {
        st.flipping = false;
        st.history.unshift(st.result);
        if (st.history.length > 8) st.history.pop();
        if (st.result === st.pick) {
          st.streak += 1;
          st.mult = Number(Math.min(50, Math.pow(1.92, st.streak)).toFixed(2));
          st.lastMsg = "✨ ВЫПАЛ " + (st.result === "monarch" ? "👑 МОНАРХ" : "🌑 ТЕНЬ") + "! Серия " + st.streak + " (×" + st.mult.toFixed(2) + ") — забери или удвой!";
          if (SL.core.audio) SL.core.audio.playSfx(st.streak >= 3 ? "jackpot" : "coin");
        } else {
          st.streak = 0;
          st.mult = 1.0;
          st.lastMsg = "💀 Выпал " + (st.result === "monarch" ? "👑 МОНАРХ" : "🌑 ТЕНЬ") + ". Ставка сгорела!";
          if (SL.core.audio) SL.core.audio.playSfx("ui_error");
        }
        SL.core.state.saveRun();
        self.renderCoinUI();
        SL.ui.render();
      }
    }
    this._rafCoin = requestAnimationFrame(loop);
  },

  cashoutCoin: function() {
    var s = SL.core.state.run, st = this.coin;
    if (!s || st.flipping || st.streak < 1) return;
    var payout = Math.round(st.bet * st.mult);
    s.won += payout;
    st.lastMsg = "💰 ЗАБРАНО +₩" + payout.toLocaleString("ru-RU") + " (Серия " + st.streak + " • ×" + st.mult.toFixed(2) + ")!";
    st.streak = 0; st.mult = 1.0;
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.ui.toast("🪙 Монета Монарха: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderCoinUI();
    SL.ui.render();
  },

  drawCoinFrame: function() {
    var cv = document.getElementById("cn-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.coin;
    var p = st.flipping ? st.prog : 1;

    var bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 160);
    bg.addColorStop(0, "#1e1b4b");
    bg.addColorStop(1, "#020617");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Высота подлёта по параболе + вращение вокруг оси X (3D-эффект толщины монеты!)
    var jump = Math.sin(p * Math.PI) * 68;
    var spins = st.result === "monarch" ? 8 : 7.5; // целое число полуоборотов -> нужная грань
    var theta = st.flipping ? (p * Math.PI * 2 * (st.result === "monarch" ? 4 : 3.5)) : (st.result === "monarch" ? 0 : Math.PI);
    var scaleY = Math.cos(theta);
    var isMonarchFace = scaleY >= 0;
    var absSy = Math.max(0.08, Math.abs(scaleY));
    var cx = W / 2, cy = 112 - jump;
    var rad = 46;

    // Тень на сукне
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath();
    ctx.ellipse(cx, 152, rad * (1 - jump / 160), 10 * (1 - jump / 160), 0, 0, Math.PI * 2);
    ctx.fill();

    // Ребро 3D-монеты
    ctx.fillStyle = isMonarchFace ? "#b45309" : "#4c1d95";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, rad, rad * absSy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Лицевая грань
    var g = ctx.createRadialGradient(cx - 12, cy - 10 * absSy, 4, cx, cy, rad);
    if (isMonarchFace) {
      g.addColorStop(0, "#fef08a"); g.addColorStop(0.65, "#f59e0b"); g.addColorStop(1, "#92400e");
    } else {
      g.addColorStop(0, "#c084fc"); g.addColorStop(0.65, "#581c87"); g.addColorStop(1, "#1e1b4b");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad, rad * absSy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isMonarchFace ? "#fef9c3" : "#e9d5ff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Чеканка символа на грани
    if (absSy > 0.22) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, absSy);
      ctx.font = "34px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(isMonarchFace ? "👑" : "🌑", 0, 2);
      ctx.restore();
    }
  },

  renderCoinUI: function() {
    var s = SL.core.state.run, st = this.coin;
    if (!s) return;
    var pot = Math.round(st.bet * st.mult);
    var histHtml = st.history.map(function(h) {
      return '<span class="cas-hist-dot" style="background:' + (h === "monarch" ? "#b45309" : "#581c87") + ';">' + (h === "monarch" ? "👑" : "🌑") + '</span>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🪙 КАЗИНО: МОНЕТА МОНАРХА 3D ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-success">Серия: ' + st.streak + ' • ×' + st.mult.toFixed(2) + '</span></div>' +
        (histHtml ? '<div class="cas-hist-row">' + histHtml + '</div>' : '') +
        '<div class="cas-canvas-wrap"><canvas id="cn-canvas" class="cas-canvas-el" width="320" height="172"></canvas></div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.lastMsg + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn ' + (st.pick === "monarch" ? "btn-gold" : "btn-ghost") + '" ' + (st.flipping ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.setCoinPick(\'monarch\')">👑 МОНАРХ</button>' +
          '<button class="btn ' + (st.pick === "shadow" ? "btn-violet" : "btn-ghost") + '" ' + (st.flipping ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.setCoinPick(\'shadow\')">🌑 ТЕНЬ</button>' +
        '</div>' +
        (st.streak === 0 ? this.renderBetChips("coin", st.bet, st.flipping) : '') +
        (st.streak > 0
          ? '<div class="grid-2">' +
              '<button class="btn btn-gold" style="min-height:48px;" ' + (st.flipping ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.cashoutCoin()">💰 ЗАБРАТЬ ₩' + pot.toLocaleString("ru-RU") + '</button>' +
              '<button class="btn btn-primary" style="min-height:48px;" ' + (st.flipping ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.flipCoin()">🪙 ЕЩЁ (×' + Number(Math.min(50, Math.pow(1.92, st.streak + 1)).toFixed(2)) + ')</button>' +
            '</div>'
          : '<button class="btn btn-gold" style="min-height:50px;font-size:15px;font-weight:900;" ' + (st.flipping ? "disabled" : "") + ' onclick="SL.core.casinoPhys154.flipCoin()">🪙 ПОДБРОСИТЬ МОНЕТУ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>') +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawCoinFrame(); }, 10);
  },

  // ============================================================================
  // 5. 🃏 ВИДЕО-ПОКЕР 5 КАРТ (JACKS OR BETTER С УДЕРЖАНИЕМ HOLD)
  // ============================================================================
  vpoker: {
    bet: 100000,
    phase: "idle", // idle | hold | done
    deck: [],
    hand: [],
    held: [false, false, false, false, false],
    winRank: "",
    lastMsg: "Сдай 5 карт, выбери какие УДЕРЖАТЬ (HOLD) и поменяй остальные! Флеш-Рояль ×50!"
  },

  VP_PAYTABLE: [
    { key: "royal",   name: "👑 Флеш-Рояль",  mult: 50 },
    { key: "sflush",  name: "🌟 Стрит-Флеш",  mult: 25 },
    { key: "four",    name: "💎 Каре (4×)",   mult: 15 },
    { key: "full",    name: "🏠 Фулл-Хаус",   mult: 8  },
    { key: "flush",   name: "♠ Флеш",         mult: 5  },
    { key: "straight",name: "📈 Стрит",       mult: 4  },
    { key: "three",   name: "🔥 Сет (3×)",    mult: 3  },
    { key: "twopair", name: "✌ Две пары",     mult: 2  },
    { key: "jacks",   name: "🃏 Пара J+",     mult: 1.2 }
  ],

  makeShuffledDeck: function() {
    var suits = [
      { s: "♠", red: false }, { s: "♣", red: false },
      { s: "♥", red: true },  { s: "♦", red: true }
    ];
    var lbls = { 11: "J", 12: "Q", 13: "K", 14: "A" };
    var d = [];
    suits.forEach(function(su) {
      for (var v = 2; v <= 14; v++) d.push({ v: v, lbl: lbls[v] || String(v), s: su.s, red: su.red });
    });
    for (var i = d.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = d[i]; d[i] = d[j]; d[j] = t;
    }
    return d;
  },

  evalVPoker: function(hand) {
    if (!hand || hand.length !== 5) return null;
    var vals = hand.map(function(c) { return c.v; }).sort(function(a, b) { return a - b; });
    var isFlush = hand.every(function(c) { return c.s === hand[0].s; });
    var isStraight = (vals[4] - vals[0] === 4 && new Set(vals).size === 5) ||
                     (vals[0] === 2 && vals[1] === 3 && vals[2] === 4 && vals[3] === 5 && vals[4] === 14);
    var cnts = {};
    vals.forEach(function(v) { cnts[v] = (cnts[v] || 0) + 1; });
    var groups = Object.keys(cnts).map(function(k) { return { v: Number(k), c: cnts[k] }; }).sort(function(a, b) { return b.c - a.c || b.v - a.v; });

    if (isFlush && isStraight && vals[0] === 10 && vals[4] === 14) return this.VP_PAYTABLE[0];
    if (isFlush && isStraight) return this.VP_PAYTABLE[1];
    if (groups[0].c === 4) return this.VP_PAYTABLE[2];
    if (groups[0].c === 3 && groups[1].c === 2) return this.VP_PAYTABLE[3];
    if (isFlush) return this.VP_PAYTABLE[4];
    if (isStraight) return this.VP_PAYTABLE[5];
    if (groups[0].c === 3) return this.VP_PAYTABLE[6];
    if (groups[0].c === 2 && groups[1].c === 2) return this.VP_PAYTABLE[7];
    if (groups[0].c === 2 && groups[0].v >= 11) return this.VP_PAYTABLE[8];
    return null;
  },

  openVPoker: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    this.renderVPokerUI();
  },

  dealVPoker: function() {
    var s = SL.core.state.run, st = this.vpoker;
    if (!s || st.phase === "hold") return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.deck = this.makeShuffledDeck();
    st.hand = st.deck.splice(0, 5);
    st.held = [false, false, false, false, false];
    st.phase = "hold";
    var curEv = this.evalVPoker(st.hand);
    st.winRank = curEv ? curEv.key : "";
    st.lastMsg = curEv ? ("✨ Уже есть «" + curEv.name + "»! Тапни по нужным картам (HOLD) и жми «Обменять»!") : "👆 Тапни по картам, которые хочешь оставить (HOLD), и жми «Обменять»!";
    if (SL.core.audio) SL.core.audio.playSfx("card_flip");
    SL.core.state.saveRun();
    this.renderVPokerUI();
  },

  toggleVPHold: function(idx) {
    var st = this.vpoker;
    if (st.phase !== "hold") return;
    st.held[idx] = !st.held[idx];
    if (SL.core.audio) SL.core.audio.playSfx("ui_click");
    this.renderVPokerUI();
  },

  drawVPoker: function() {
    var s = SL.core.state.run, st = this.vpoker;
    if (!s || st.phase !== "hold") return;
    for (var i = 0; i < 5; i++) {
      if (!st.held[i] && st.deck.length) {
        st.hand[i] = st.deck.shift();
      }
    }
    st.phase = "done";
    var res = this.evalVPoker(st.hand);
    st.winRank = res ? res.key : "";
    if (res) {
      var payout = Math.round(st.bet * res.mult);
      s.won += payout;
      st.lastMsg = "🏆 " + res.name.toUpperCase() + " (×" + res.mult + ") → +₩" + payout.toLocaleString("ru-RU") + "!";
      if (SL.core.audio) SL.core.audio.playSfx(res.mult >= 8 ? "jackpot" : "victory");
      if (res.mult >= 8) SL.ui.toast("🃏 Видео-Покер: " + res.name + " +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.lastMsg = "✕ Нет оплачиваемой комбинации (нужна минимум Пара Валетов J+).";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    SL.core.state.saveRun();
    this.renderVPokerUI();
    SL.ui.render();
  },

  renderVPokerUI: function() {
    var s = SL.core.state.run, st = this.vpoker;
    if (!s) return;

    var payHtml = '<div class="vp-pay-grid">' + this.VP_PAYTABLE.map(function(p) {
      var lit = st.winRank === p.key;
      return '<div class="row-between' + (lit ? " vp-pay-hit" : "") + '"><span>' + p.name + '</span><b>×' + p.mult + '</b></div>';
    }).join("") + '</div>';

    var cardsHtml = "";
    for (var i = 0; i < 5; i++) {
      var c = st.hand[i];
      if (!c) {
        cardsHtml += '<div class="vp-card back">♠</div>';
      } else {
        var held = !!st.held[i] && st.phase === "hold";
        cardsHtml += '<div class="vp-card ' + (c.red ? "red" : "") + (held ? " held" : "") + '" onclick="SL.core.casinoPhys154.toggleVPHold(' + i + ')">' +
          (held ? '<span class="vp-hold-tag">HOLD</span>' : '') +
          '<div style="font-size:12px;line-height:1;">' + c.lbl + c.s + '</div>' +
          '<div style="font-size:24px;text-align:center;line-height:1;">' + c.s + '</div>' +
          '<div style="font-size:11px;text-align:right;line-height:1;">' + c.lbl + '</div>' +
        '</div>';
      }
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🃏 КАЗИНО: ВИДЕО-ПОКЕР 5 КАРТ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Jacks or Better • до ×50</span></div>' +
        payHtml +
        '<div class="vp-cards-row">' + cardsHtml + '</div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.lastMsg + '</div>' +
        (st.phase !== "hold" ? this.renderBetChips("vpoker", st.bet, false) : '') +
        (st.phase === "hold"
          ? '<button class="btn btn-primary" style="min-height:52px;font-size:15px;font-weight:900;" onclick="SL.core.casinoPhys154.drawVPoker()">🔄 ОБМЕНЯТЬ НЕУДЕРЖАННЫЕ</button>'
          : '<button class="btn btn-gold" style="min-height:50px;font-size:15px;font-weight:900;" onclick="SL.core.casinoPhys154.dealVPoker()">🃏 РАЗДАТЬ 5 КАРТ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>') +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ v1.5.4 В VIP-ЗАЛ КАЗИНО
// ==========================================
(function() {
  SL.core.casinoPhys154.injectStyles();

  // Переключаем кнопку «🏗️ Построй Домик» на новую бесконечную 3D-Башню с физикой шатания!
  if (SL.core.casinoExtra143) {
    SL.core.casinoExtra143.openTower = function() {
      return SL.core.casinoPhys154.openTower2();
    };
  }

  if (SL.core.casinoPlus) {
    var origStop154 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop154) origStop154.call(this);
      SL.core.casinoPhys154.stopAllTimers();
    };

    var origVip154 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip154.call(this);
      html = html
        .replace("10 ИНТЕРАКТИВНЫХ ИГР • ∞ БЕЗ ЛИМИТА", "14 РЕАЛИСТИЧНЫХ ИГР • ∞ БЕЗ ЛИМИТА")
        .replace("Башня 12 эт. • до ×14.5", "∞ этажей • 3D-кубики и физика качки!");

      var newTiles =
        '<button class="cas-vip-tile" style="border-color:#f97316;background:linear-gradient(155deg,rgba(98,42,10,0.95),rgba(18,14,28,0.98));" onclick="SL.core.casinoPhys154.openMine()">' +
          '<span style="font-size:20px;">⛏️</span><b>Шахта Кирок</b><span style="font-size:10.5px;color:#fed7aa;">Кирки и TNT ломают 3D-кубики вниз!</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="border-color:#22c55e;background:linear-gradient(155deg,rgba(10,66,38,0.95),rgba(12,16,32,0.98));" onclick="SL.core.casinoPhys154.openDarts()">' +
          '<span style="font-size:20px;">🎯</span><b>Дартс Гильдии</b><span style="font-size:10.5px;color:#bbf7d0;">Прицел X/Y • 3D-бросок • ×10</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="border-color:#eab308;background:linear-gradient(155deg,rgba(82,58,8,0.95),rgba(20,14,34,0.98));" onclick="SL.core.casinoPhys154.openCoin()">' +
          '<span style="font-size:20px;">🪙</span><b>Монета Монарха 3D</b><span style="font-size:10.5px;color:#fef08a;">3D-бросок • серия ×1.92 → ×50</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="border-color:#38bdf8;background:linear-gradient(155deg,rgba(12,52,88,0.95),rgba(16,14,38,0.98));" onclick="SL.core.casinoPhys154.openVPoker()">' +
          '<span style="font-size:20px;">🃏</span><b>Видео-Покер 5</b><span style="font-size:10.5px;color:#bae6fd;">HOLD-удержание • Рояль ×50</span>' +
        '</button>';

      var lastDiv = html.lastIndexOf("</div>");
      if (lastDiv !== -1) {
        html = html.slice(0, lastDiv) + newTiles + html.slice(lastDiv);
      }
      return html;
    };
  }

  // Версия v1.5.4
  if (SL.core && SL.core.state) {
    var origMig154 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig154.call(this, raw);
      if (s) s.version = "1.5.4";
      return s;
    };
    SL.core.state.VERSION = "1.5.4";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle154 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle154.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.5.4 • Бесконечная 3D-Башня с Качкой, Шахта Кирок, Дартс, 3D-Монета и Видео-Покер"
      );
    };
  }
})();
