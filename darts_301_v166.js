window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 4 • ЭТАП 4А (v1.6.6): ПОЛНОЦЕННЫЙ ДАРТС 301 / 501 (CANVAS 60FPS)
// - Реальные правила 301 / 501, 20 секторов по стандарту, Double/Triple/25/50 и Bust
// - Участники: Дуэль 1 на 1 (×1.9) или Турнир на 4 игроков (×3.6 + 35🪙) с анимированными бросками NPC
// - Улучшенный бросок: перетаскивание/тап цели + живое покачивание руки + шкала выпуска
// - 3D-полёт дротика по дуге с тенью, втыканием и вибрацией оперения (все 3 дротика остаются в мишени)
// ==========================================
SL.core.darts301_166 = {
  _raf: null,
  _timers: [],

  // Официальный порядок 20 секторов по часовой стрелке от 12 часов!
  SECTORS: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5],
  CX: 160,
  CY: 126,
  R_BOARD: 96,

  NPC_POOL: [
    { id: "d_jinho",  name: "Ю Джин Хо",    ico: "🛡", flightCol: "#38bdf8", skill: 0.72, lbl: "Любитель" },
    { id: "d_song",   name: "Сон Чи Ёль",   ico: "🔥", flightCol: "#fb923c", skill: 0.78, lbl: "Ветеран" },
    { id: "d_baek",   name: "Пэк Юн Хо",    ico: "🐯", flightCol: "#e2e8f0", skill: 0.80, lbl: "Уверенный" },
    { id: "d_taeshik",name: "Кан Тхэ Шик",  ico: "🗡", flightCol: "#c084fc", skill: 0.83, lbl: "Меткий" },
    { id: "d_haein",  name: "Ча Хэ Ин",     ico: "⚔️", flightCol: "#f43f5e", skill: 0.86, lbl: "Мастер" },
    { id: "d_lim",    name: "Лим Тхэ Гю",   ico: "🏹", flightCol: "#facc15", skill: 0.89, lbl: "Снайпер S" }
  ],

  st: {
    bet: 100000,
    startScore: 301,     // 301 | 501
    playerCount: 2,      // 2 (1 на 1) | 4 (Турнир 4 игроков)
    running: false,
    phase: "idle",       // idle | aim | power | fly | npc | finished
    players: [],         // [{ idx, isHuman, name, ico, flightCol, score, turnStartScore, dartsLeft, lastVisit, bestVisit, skill }]
    turnIdx: 0,
    dartNum: 0,          // 0..2 внутри подхода
    visitPts: 0,
    visitHits: [],       // ["T20", "S20", "D10"]
    stuckDarts: [],      // [{ x, y, col, wobble, label }] — остаются в мишени до конца подхода!
    flyingDart: null,    // { sx, sy, tx, ty, prog, col, hitInfo, isHuman }
    aimBaseX: 160,
    aimBaseY: 68,        // по умолчанию целимся в T20!
    aimCurX: 160,
    aimCurY: 68,
    lockedX: 160,
    lockedY: 68,
    powerVal: 50,        // 0..100 (идеал 43..57)
    powerDir: 1,
    powerSpeed: 135,
    t: 0,
    shake: 0,
    winnerIdx: -1,
    pops: [],
    sparks: [],
    msg: "Выбери режим (301/501, 1 на 1 или 4 игрока) и начни матч!"
  },

  addTimer: function(t) { this._timers.push(t); return t; },

  stopAllTimers: function() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
      this._timers = [];
    }
    this.st.running = false;
    this.st.phase = "idle";
  },

  // === ТОЧНАЯ ГЕОМЕТРИЯ И ПОДСЧЁТ ОЧКОВ МИШЕНИ ===
  evalHit: function(x, y) {
    var dx = x - this.CX, dy = y - this.CY;
    var r = Math.sqrt(dx * dx + dy * dy);
    if (r <= 7.5) return { pts: 50, mult: 2, base: 25, label: "BULL 50", isBull: true, isTriple: false, isDouble: true, miss: false };
    if (r <= 17.5) return { pts: 25, mult: 1, base: 25, label: "25", isBull: true, isTriple: false, isDouble: false, miss: false };
    if (r > this.R_BOARD) return { pts: 0, mult: 0, base: 0, label: "МИМО", isBull: false, isTriple: false, isDouble: false, miss: true };

    var deg = (Math.atan2(dy, dx) * 180 / Math.PI) + 90 + 9;
    deg = ((deg % 360) + 360) % 360;
    var secIdx = Math.floor(deg / 18) % 20;
    var base = this.SECTORS[secIdx];

    if (r > 52 && r <= 62) {
      return { pts: base * 3, mult: 3, base: base, label: "T" + base, isBull: false, isTriple: true, isDouble: false, miss: false };
    }
    if (r > 85 && r <= this.R_BOARD) {
      return { pts: base * 2, mult: 2, base: base, label: "D" + base, isBull: false, isTriple: false, isDouble: true, miss: false };
    }
    return { pts: base, mult: 1, base: base, label: String(base), isBull: false, isTriple: false, isDouble: false, miss: false };
  },

  getTargetCoords: function(baseVal, ring) {
    if (baseVal === 50 || ring === "bull") return { x: this.CX, y: this.CY };
    if (baseVal === 25 || ring === "obull") return { x: this.CX, y: this.CY - 12 };
    var idx = this.SECTORS.indexOf(baseVal);
    if (idx === -1) idx = 0;
    var rad = (idx * 18 - 90) * Math.PI / 180;
    var dist = ring === "T" ? 57 : (ring === "D" ? 90.5 : 73);
    return { x: this.CX + Math.cos(rad) * dist, y: this.CY + Math.sin(rad) * dist };
  },

  pickAiTarget: function(score) {
    if (score === 50) return this.getTargetCoords(50, "bull");
    if (score === 25) return this.getTargetCoords(25, "obull");
    if (score <= 20) return this.getTargetCoords(score, "S");
    if (score <= 40 && score % 2 === 0) return this.getTargetCoords(score / 2, "D");
    if (score <= 60 && score % 3 === 0) return this.getTargetCoords(score / 3, "T");
    if (score > 60) {
      return Math.random() < 0.72 ? this.getTargetCoords(20, "T") : this.getTargetCoords(19, "T");
    }
    // Если осталось например 43 -> целимся в 20 или T11
    return this.getTargetCoords(Math.min(20, score - 10 > 0 ? 20 : score), "S");
  },

  getPrizeMult: function() {
    return this.st.playerCount === 4 ? 3.6 : 1.9;
  },

  // === ОТКРЫТИЕ, НАСТРОЙКИ И СТАРТ МАТЧА ===
  openDarts2: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    if (SL.core.casinoPhys154) SL.core.casinoPhys154.injectStyles();
    this.st.running = false;
    this.st.phase = "idle";
    this.st.stuckDarts = [];
    this.st.flyingDart = null;
    this.st.pops = [];
    this.st.sparks = [];
    this.st.winnerIdx = -1;
    this.renderUI();
    this.startLoop();
  },

  setStartScore: function(sc) { if (!this.st.running) { this.st.startScore = sc; this.renderUI(); } },
  setPlayerCount: function(n) { if (!this.st.running) { this.st.playerCount = n; this.renderUI(); } },
  setBet: function(v) { if (!this.st.running) { this.st.bet = v; this.renderUI(); } },

  setQuickAim: function(baseVal, ring) {
    if (!this.st.running || this.st.phase !== "aim") return;
    var pt = this.getTargetCoords(baseVal, ring);
    this.st.aimBaseX = pt.x;
    this.st.aimBaseY = pt.y;
    if (SL.core.audio) SL.core.audio.playSfx("ui_click");
  },

  onCanvasPointer: function(ev) {
    var st = this.st;
    if (!st.running) return;
    var cv = document.getElementById("drt2-canvas");
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * (cv.width / Math.max(1, rect.width));
    var y = (ev.clientY - rect.top) * (cv.height / Math.max(1, rect.height));

    if (st.phase === "aim") {
      // Перемещаем точку прицеливания туда, куда тапнул игрок!
      st.aimBaseX = Math.max(46, Math.min(274, x));
      st.aimBaseY = Math.max(22, Math.min(230, y));
      if (SL.core.audio) SL.core.audio.playSfx("ui_click");
    } else if (st.phase === "power") {
      this.releasePlayerDart();
    }
  },

  startMatch: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.running) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, st.playerCount === 4 ? 6 : 4);
    st.running = true;
    st.winnerIdx = -1;
    st.stuckDarts = [];
    st.flyingDart = null;
    st.pops = [];
    st.sparks = [];
    st.turnIdx = 0;

    var opps = this.NPC_POOL.slice().sort(function() { return Math.random() - 0.5; }).slice(0, st.playerCount - 1);
    st.players = [{
      idx: 0, isHuman: true, name: s.name || "Ты", ico: "👤", flightCol: "#4ade80",
      score: st.startScore, turnStartScore: st.startScore, lastVisit: 0, bestVisit: 0, skill: 1.0
    }];
    opps.forEach(function(o, i) {
      st.players.push({
        idx: i + 1, isHuman: false, name: o.name, ico: o.ico, flightCol: o.flightCol,
        score: st.startScore, turnStartScore: st.startScore, lastVisit: 0, bestVisit: 0, skill: o.skill
      });
    });

    SL.core.state.saveRun();
    this.beginVisit(0);
  },

  beginVisit: function(pIdx) {
    var st = this.st;
    if (!st.running) return;
    st.turnIdx = pIdx;
    st.dartNum = 0;
    st.visitPts = 0;
    st.visitHits = [];
    st.stuckDarts = [];
    st.flyingDart = null;
    var p = st.players[pIdx];
    p.turnStartScore = p.score;

    if (p.isHuman) {
      st.phase = "aim";
      // Умно ставим прицел по умолчанию: если осталось <= 60, подводим ближе к закрытию, иначе T20!
      var defPt = p.score <= 60 ? this.pickAiTarget(p.score) : this.getTargetCoords(20, "T");
      st.aimBaseX = defPt.x;
      st.aimBaseY = defPt.y;
      st.msg = "🎯 Твой подход (3 дротика • осталось " + p.score + ")! Тапни по мишени для цели и жми «Зарядить».";
      this.renderUI();
    } else {
      st.phase = "npc";
      st.msg = "🏹 Подход " + p.ico + " " + p.name + " (осталось " + p.score + ")...";
      this.renderUI();
      var self = this;
      this.addTimer(setTimeout(function() { self.throwNpcDart(); }, 550));
    }
  },

  // === ШАГ 1 -> ШАГ 2 БРОСКА ИГРОКА ===
  lockAimStartPower: function() {
    var st = this.st;
    if (!st.running || st.phase !== "aim") return;
    st.lockedX = st.aimCurX;
    st.lockedY = st.aimCurY;
    st.phase = "power";
    st.powerVal = 12 + Math.random() * 16;
    st.powerDir = 1;
    st.powerSpeed = 138 + st.dartNum * 12;
    st.msg = "⚡ Поймай ЗЕЛЁНУЮ ЗОНУ по центру шкалы силы и жми «Бросить»!";
    if (SL.core.audio) SL.core.audio.playSfx("ui_click");
    this.renderUI();
  },

  releasePlayerDart: function() {
    var st = this.st;
    if (!st.running || st.phase !== "power") return;
    var p = st.players[0];
    // Отклонение от центра (50): >50 летит чуть выше (сильнее), <50 чуть ниже (слабее)!
    var diff = st.powerVal - 50; // -50..+50
    var absD = Math.abs(diff);
    var inSweet = absD <= 7.5;
    var vertShift = -diff * 0.42;
    var scatter = inSweet ? 2.2 : (4.5 + absD * 0.32);

    var hitX = st.lockedX + (Math.random() - 0.5) * scatter * 2;
    var hitY = st.lockedY + vertShift + (Math.random() - 0.5) * scatter * 1.6;
    this.launchDart(hitX, hitY, p.flightCol, true);
  },

  throwNpcDart: function() {
    var st = this.st;
    if (!st.running || st.phase !== "npc") return;
    var p = st.players[st.turnIdx];
    if (!p || p.isHuman) return;

    var tgt = this.pickAiTarget(p.score);
    // Разброс NPC зависит от его skill (0.72..0.89): иногда мажет в соседний сектор, иногда бьёт в T20!
    var spread = (1 - p.skill) * 78 + 4;
    var a = Math.random() * Math.PI * 2;
    var d = Math.pow(Math.random(), 0.72) * spread;
    var hitX = tgt.x + Math.cos(a) * d;
    var hitY = tgt.y + Math.sin(a) * d;
    this.launchDart(hitX, hitY, p.flightCol, false);
  },

  launchDart: function(tx, ty, col, isHuman) {
    var st = this.st;
    st.phase = "fly";
    var hitInfo = this.evalHit(tx, ty);
    st.flyingDart = {
      sx: 160 + (isHuman ? 0 : (Math.random() - 0.5) * 40),
      sy: 256,
      tx: tx, ty: ty,
      prog: 0,
      col: col,
      hitInfo: hitInfo,
      isHuman: isHuman
    };
    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
  },

  onDartLanded: function(fd) {
    var st = this.st;
    var p = st.players[st.turnIdx];
    if (!p || !st.running) return;

    var hi = fd.hitInfo;
    st.stuckDarts.push({ x: fd.tx, y: fd.ty, col: fd.col, wobble: 1.0, label: hi.label });
    st.dartNum += 1;

    var newScore = p.score - hi.pts;
    var isBust = (newScore < 0);

    if (isBust) {
      p.score = p.turnStartScore;
      st.visitPts = 0;
      st.visitHits.push("💥BUST");
      st.shake = 7;
      st.pops.push({ x: fd.tx, y: fd.ty - 14, text: "💥 ПЕРЕБОР (BUST)!", col: "#fb7185", big: true, life: 1.25 });
      st.msg = "💥 ПЕРЕБОР у " + p.name + "! Очки возвращены на " + p.score + ".";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      this.endVisitAfterDelay(950);
      return;
    }

    p.score = newScore;
    st.visitPts += hi.pts;
    st.visitHits.push(hi.label);

    var popCol = hi.isBull ? "#fde047" : (hi.isTriple ? "#c084fc" : (hi.isDouble ? "#38bdf8" : (hi.miss ? "#94a3b8" : "#6ee7b7")));
    var popTxt = hi.miss ? "💨 МИМО" : (hi.label + " (+" + hi.pts + ")");
    st.pops.push({ x: fd.tx, y: fd.ty - 12, text: popTxt, col: popCol, big: hi.isBull || hi.isTriple, life: 1.15 });

    if (hi.isBull || hi.isTriple) {
      st.shake = hi.isBull ? 5.5 : 3.5;
      for (var k = 0; k < 12; k++) {
        var a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 65;
        st.sparks.push({ x: fd.tx, y: fd.ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 2.5, col: popCol, life: 0.75 });
      }
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    } else {
      if (SL.core.audio) SL.core.audio.playSfx(hi.miss ? "ui_error" : "coin");
    }

    // Проверка точного закрытия на 0 (ПОБЕДА!)
    if (p.score === 0) {
      p.lastVisit = st.visitPts;
      if (st.visitPts > p.bestVisit) p.bestVisit = st.visitPts;
      this.finishMatch(p.idx);
      return;
    }

    // Конец подхода (все 3 дротика брошены)
    if (st.dartNum >= 3) {
      p.lastVisit = st.visitPts;
      if (st.visitPts > p.bestVisit) p.bestVisit = st.visitPts;
      st.msg = p.ico + " " + p.name + " выбил " + st.visitPts + " (" + st.visitHits.join(" • ") + ") → осталось " + p.score + ".";
      this.endVisitAfterDelay(900);
      return;
    }

    // Продолжаем подход (остались дротики)
    st.msg = p.ico + " " + p.name + ": " + st.visitHits.join(" • ") + " (Сумма: " + st.visitPts + ", ост. " + p.score + ")";
    if (p.isHuman) {
      st.phase = "aim";
      this.renderUI();
    } else {
      st.phase = "npc";
      this.renderUI();
      var self = this;
      this.addTimer(setTimeout(function() { self.throwNpcDart(); }, 620));
    }
  },

  endVisitAfterDelay: function(delayMs) {
    var self = this, st = this.st;
    st.phase = "npc";
    this.renderUI();
    this.addTimer(setTimeout(function() {
      if (!st.running) return;
      var nextIdx = (st.turnIdx + 1) % st.players.length;
      self.beginVisit(nextIdx);
    }, delayMs));
  },

  finishMatch: function(winIdx) {
    var s = SL.core.state.run, st = this.st;
    st.running = false;
    st.phase = "finished";
    st.winnerIdx = winIdx;
    var wP = st.players[winIdx];
    var mult = this.getPrizeMult();

    if (winIdx === 0) {
      var payout = Math.round(st.bet * mult);
      s.won += payout;
      var goldB = st.playerCount === 4 ? 35 : 0;
      if (goldB > 0) s.gold += goldB;
      st.msg = "🏆 ПОБЕДА В ДАРТС " + st.startScore + "! Выигрыш +₩" + payout.toLocaleString("ru-RU") + (goldB ? (" + " + goldB + " 🪙") : "") + "!";
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
      SL.ui.toast("🎯 Дартс " + st.startScore + ": +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.msg = "💀 Победил " + wP.ico + " " + wP.name + " (закрыл 0 первым!). Ставка сгорела.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    SL.core.state.saveRun();
    this.renderUI();
    SL.ui.render();
  },

  // === 60FPS ЦИКЛ И РЕНДЕР МИШЕНИ + 3D-ДРОТИКОВ ===
  startLoop: function() {
    var self = this;
    var lastT = performance.now();
    if (this._raf) cancelAnimationFrame(this._raf);
    function loop(now) {
      var cv = document.getElementById("drt2-canvas");
      if (!cv) { self._raf = null; return; }
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      self.step(dt);
      self.draw();
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  },

  step: function(dt) {
    var st = this.st;
    st.t += dt;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 24);

    // Плавное живое покачивание руки игрока (фигура Лиссажу)
    if (st.phase === "aim") {
      var swayX = Math.sin(st.t * 2.4) * 12 + Math.cos(st.t * 4.1) * 4;
      var swayY = Math.cos(st.t * 2.9) * 11 + Math.sin(st.t * 3.7) * 3.5;
      st.aimCurX = st.aimBaseX + swayX;
      st.aimCurY = st.aimBaseY + swayY;
    } else if (st.phase === "power") {
      st.powerVal += st.powerDir * st.powerSpeed * dt;
      if (st.powerVal >= 100) { st.powerVal = 100; st.powerDir = -1; }
      else if (st.powerVal <= 0) { st.powerVal = 0; st.powerDir = 1; }
    } else if (st.phase === "fly" && st.flyingDart) {
      st.flyingDart.prog += dt * 3.4;
      if (st.flyingDart.prog >= 1) {
        var fd = st.flyingDart;
        st.flyingDart = null;
        this.onDartLanded(fd);
      }
    }

    st.stuckDarts.forEach(function(d) {
      if (d.wobble > 0) d.wobble = Math.max(0, d.wobble - dt * 2.8);
    });
    for (var i = st.sparks.length - 1; i >= 0; i--) {
      var sp = st.sparks[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 90 * dt; sp.life -= dt * 1.6;
      if (sp.life <= 0) st.sparks.splice(i, 1);
    }
    for (var j = st.pops.length - 1; j >= 0; j--) {
      var po = st.pops[j];
      po.y -= 24 * dt; po.life -= dt * 1.1;
      if (po.life <= 0) st.pops.splice(j, 1);
    }
  },

  drawDart3D: function(ctx, x, y, scale, flightCol, wobbleAmt, shadowDist) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Динамическая тень дротика на доске
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(5 + shadowDist * 0.35, 8 + shadowDist * 0.45, 5, 2.5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Вибрация оперения после попадания
    var wb = wobbleAmt > 0 ? Math.sin(this.st.t * 46) * wobbleAmt * 3.2 : 0;
    // Игла и металлический баррель
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10 + wb, -14); ctx.stroke();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(3 + wb * 0.3, -4); ctx.lineTo(7 + wb * 0.7, -10); ctx.stroke();
    // Оперение (хвостовик)
    ctx.fillStyle = flightCol || "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(9 + wb, -13);
    ctx.lineTo(19 + wb * 1.3, -23);
    ctx.lineTo(15 + wb * 1.2, -10);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(9 + wb, -13);
    ctx.lineTo(12 + wb * 1.2, -25);
    ctx.lineTo(19 + wb * 1.3, -23);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  draw: function() {
    var cv = document.getElementById("drt2-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, cx = this.CX, cy = this.CY, st = this.st;

    ctx.save();
    if (st.shake > 0) ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);

    // Фон бара / зала гильдии
    var bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 185);
    bg.addColorStop(0, "#1e293b");
    bg.addColorStop(1, "#060913");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Внешнее чёрное числовое кольцо (Number Ring)
    ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fillStyle = "#090d16"; ctx.fill();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.5; ctx.stroke();

    // 20 секторов по официальному порядку!
    for (var i = 0; i < 20; i++) {
      var a0 = (i * 18 - 99) * Math.PI / 180;
      var a1 = ((i + 1) * 18 - 99) * Math.PI / 180;
      var even = (i % 2 === 0);

      // Double ring (85..96)
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 96, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#dc2626" : "#16a34a"; ctx.fill();
      // Outer single (62..85)
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 85, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#111827" : "#f5f0dc"; ctx.fill();
      // Triple ring (52..62)
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 62, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#dc2626" : "#16a34a"; ctx.fill();
      // Inner single (17.5..52)
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 52, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#111827" : "#f5f0dc"; ctx.fill();

      // Проволока разделителя секторов
      ctx.strokeStyle = "rgba(203,213,225,0.42)"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * 17.5, cy + Math.sin(a0) * 17.5);
      ctx.lineTo(cx + Math.cos(a0) * 96, cy + Math.sin(a0) * 96); ctx.stroke();

      // Цифры 1..20 вокруг доски!
      var midA = (i * 18 - 90) * Math.PI / 180;
      var nx = cx + Math.cos(midA) * 105;
      var ny = cy + Math.sin(midA) * 105;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 9.5px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(this.SECTORS[i]), nx, ny);
    }

    // Кольца проволоки (Double / Triple / Bull)
    [96, 85, 62, 52].forEach(function(rad) {
      ctx.strokeStyle = "rgba(226,232,240,0.48)"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    });

    // Внешний (25) и внутренний (50) Буллзай
    ctx.beginPath(); ctx.arc(cx, cy, 17.5, 0, Math.PI * 2); ctx.fillStyle = "#16a34a"; ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 2); ctx.fillStyle = "#dc2626"; ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.1; ctx.stroke();

    // Воткнутые дротики текущего подхода
    var self = this;
    st.stuckDarts.forEach(function(d) {
      self.drawDart3D(ctx, d.x, d.y, 1.0, d.col, d.wobble, 0);
    });

    // Прицел игрока (дышащий в фазе aim / зафиксированный в фазе power)
    if (st.phase === "aim" || st.phase === "power") {
      var ax = st.phase === "aim" ? st.aimCurX : st.lockedX;
      var ay = st.phase === "aim" ? st.aimCurY : st.lockedY;
      var hoverInfo = this.evalHit(ax, ay);
      ctx.strokeStyle = st.phase === "power" ? "#fde047" : "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax - 15, ay); ctx.lineTo(ax - 5, ay);
      ctx.moveTo(ax + 5, ay);  ctx.lineTo(ax + 15, ay);
      ctx.moveTo(ax, ay - 15); ctx.lineTo(ax, ay - 5);
      ctx.moveTo(ax, ay + 5);  ctx.lineTo(ax, ay + 15);
      ctx.stroke();

      // Маленький бейдж сектора под прицелом
      ctx.fillStyle = "rgba(2,6,23,0.85)";
      ctx.fillRect(6, 6, 72, 18);
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1; ctx.strokeRect(6, 6, 72, 18);
      ctx.fillStyle = "#e0f2fe"; ctx.font = "900 9.5px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🎯 " + hoverInfo.label + " (" + hoverInfo.pts + ")", 42, 15);
    }

    // Шкала выпуска силы внизу Canvas в фазе power!
    if (st.phase === "power") {
      var bx = 34, by = H - 20, bw = W - 68, bh = 12;
      ctx.fillStyle = "rgba(2,6,23,0.9)";
      ctx.beginPath(); ctx.roundRect(bx - 2, by - 2, bw + 4, bh + 4, 6); ctx.fill();
      var gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      gr.addColorStop(0, "#dc2626");
      gr.addColorStop(0.35, "#f59e0b");
      gr.addColorStop(0.5, "#22c55e");
      gr.addColorStop(0.65, "#f59e0b");
      gr.addColorStop(1, "#dc2626");
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.fill();
      // Зелёный идеал в центре
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + bw * 0.425, by, bw * 0.15, bh);
      // Бегунок
      var mx = bx + (st.powerVal / 100) * bw;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(mx - 2.5, by - 3, 5, bh + 6);
    }

    // Летящий в 3D дротик!
    if (st.flyingDart) {
      var fd = st.flyingDart;
      var p = Math.min(1, fd.prog);
      var dx = fd.sx + (fd.tx - fd.sx) * p;
      var dy = fd.sy + (fd.ty - fd.sy) * p - Math.sin(p * Math.PI) * 52;
      var sc = 2.35 - p * 1.35;
      this.drawDart3D(ctx, dx, dy, sc, fd.col, 0, (1 - p) * 28);
    }

    // Искры и всплывающие очки
    st.sparks.forEach(function(sp) {
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.col; ctx.fillRect(sp.x, sp.y, sp.sz, sp.sz);
    });
    ctx.globalAlpha = 1;
    st.pops.forEach(function(po) {
      ctx.globalAlpha = Math.max(0, po.life);
      ctx.font = po.big ? "900 13.5px sans-serif" : "900 11px sans-serif";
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
    var run = st.running;
    var mult = this.getPrizeMult();

    var boardTableHtml = "";
    if (st.players.length > 0) {
      boardTableHtml = '<div class="grid-2" style="gap:4px;">' + st.players.map(function(p, idx) {
        var isTurn = run && st.turnIdx === idx;
        var isWin = st.winnerIdx === idx;
        var borderC = isWin ? "#fde047" : (isTurn ? p.flightCol : "rgba(148,163,184,0.22)");
        return '<div class="card" style="padding:5px 7px;border-color:' + borderC + ';background:' + (isTurn ? "rgba(56,189,248,0.12)" : "") + ';">' +
          '<div class="row-between" style="font-size:11px;">' +
            '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:70%;">' + (isTurn ? "▶ " : "") + p.ico + ' <b>' + p.name + '</b></span>' +
            '<b style="font-size:14px;color:' + (p.score <= 60 ? "#fde047" : p.flightCol) + ';">' + p.score + '</b>' +
          '</div>' +
          '<div class="row-between txt-dim" style="font-size:9.5px;">' +
            '<span>' + (isTurn ? ("🎯 " + (3 - st.dartNum) + "/3 дротиков") : ("Посл: " + p.lastVisit)) + '</span>' +
            '<span>Лучш: ' + p.bestVisit + '</span>' +
          '</div>' +
        '</div>';
      }).join("") + '</div>';
    }

    var setupHtml = "";
    if (!run) {
      var modeRow = '<div class="grid-2" style="gap:5px;">' +
        '<button class="chip ' + (st.startScore === 301 ? "active" : "") + '" style="text-align:center;font-size:11px;" onclick="SL.core.darts301_166.setStartScore(301)">🎯 301 (Быстрый)</button>' +
        '<button class="chip ' + (st.startScore === 501 ? "active" : "") + '" style="text-align:center;font-size:11px;" onclick="SL.core.darts301_166.setStartScore(501)">🏆 501 (Классика)</button>' +
      '</div>';
      var cntRow = '<div class="grid-2" style="gap:5px;">' +
        '<button class="chip ' + (st.playerCount === 2 ? "active" : "") + '" style="text-align:center;font-size:11px;" onclick="SL.core.darts301_166.setPlayerCount(2)">⚔️ 1 на 1 (×1.9)</button>' +
        '<button class="chip ' + (st.playerCount === 4 ? "active" : "") + '" style="text-align:center;font-size:11px;" onclick="SL.core.darts301_166.setPlayerCount(4)">🏆 Турнир 4 игр. (×3.6 + 35🪙)</button>' +
      '</div>';
      var bets = [25000, 100000, 500000, 2000000, 5000000];
      var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
        var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
        return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" onclick="SL.core.darts301_166.setBet(' + b + ')">' + lbl + '</button>';
      }).join("") + '</div>';

      setupHtml = modeRow + cntRow + betRow +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14.5px;font-weight:900;" onclick="SL.core.darts301_166.startMatch()">🎯 НАЧАТЬ МАТЧ ' + st.startScore + ' (×' + mult + ' • ₩' + st.bet.toLocaleString("ru-RU") + ')</button>';
    } else if (st.phase === "aim") {
      setupHtml =
        '<div class="grid-3" style="gap:4px;">' +
          '<button class="chip" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setQuickAim(20,\'T\')">🔥 Цель T20 (60)</button>' +
          '<button class="chip" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setQuickAim(50,\'bull\')">🎯 Буллзай (50)</button>' +
          '<button class="chip" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setQuickAim(19,\'T\')">⚡ Цель T19 (57)</button>' +
        '</div>' +
        '<button class="btn btn-primary" style="min-height:52px;font-size:15px;font-weight:900;" onclick="SL.core.darts301_166.lockAimStartPower()">🎯 ЗАФИКСИРОВАТЬ ПРИЦЕЛ (Дротик ' + (st.dartNum + 1) + '/3)</button>';
    } else if (st.phase === "power") {
      setupHtml = '<button class="btn btn-gold" style="min-height:56px;font-size:16px;font-weight:900;" onclick="SL.core.darts301_166.releasePlayerDart()">🚀 БРОСИТЬ ДРОТИК!</button>';
    } else {
      setupHtml = '<div class="card txt-dim" style="text-align:center;font-size:11.5px;padding:10px;">⏳ Бросок в процессе...</div>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎯 ДАРТС ' + st.startScore + ' • ЧЕМПИОНАТ ГИЛЬДИИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Тап по мишени = наведение цели</span></div>' +
        boardTableHtml +
        '<div class="cas-canvas-wrap"><canvas id="drt2-canvas" class="cas-canvas-el" width="320" height="252" onclick="SL.core.darts301_166.onCanvasPointer(event)"></canvas></div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11px;padding:6px;">' + st.msg + '</div>' +
        setupHtml +
      '</div>'
    );
    this.startLoop();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ДАРТС 301/501 (v1.6.6)
// ==========================================
(function() {
  if (SL.core.casinoPhys154) {
    SL.core.casinoPhys154.openDarts = function() {
      return SL.core.darts301_166.openDarts2();
    };
  }
  if (SL.core.casinoPlus) {
    var origStop166 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop166) origStop166.call(this);
      SL.core.darts301_166.stopAllTimers();
    };
    var origVip166 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      return origVip166.call(this)
        .replace("<b>Дартс Гильдии</b>", "<b>Дартс 301 / 501</b>")
        .replace("Прицел X/Y • 3D-бросок • ×10", "Турнир 1v1 / 4 игр. • 3 дротика • T20 & Bull!");
    };
  }

  // Версия v1.6.6 (Этап 4А)
  if (SL.core && SL.core.state) {
    var origMig166 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig166.call(this, raw);
      if (s) s.version = "1.6.6";
      return s;
    };
    SL.core.state.VERSION = "1.6.6";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle166 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle166.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.6 (Этап 4А) • Полноценный Дартс 301/501 с Участниками и 3D-Броском"
      );
    };
  }
})();
