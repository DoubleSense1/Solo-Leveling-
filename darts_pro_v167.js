window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 4 • ЭТАП 4Б (v1.6.7): ДАРТС 301 / 501 PRO
// 1. Премиальная мишень (текстура сизаля, 3D металлическая сетка-паук, прожектор, объёмные цифры)
// 2. Лупа приближения (2.3× Zoom Loupe) в момент попадания и при выпуске дротика
// 3. Автоматическая подсказка лучшего закрытия (Checkout) + кнопка быстрого наведения
// 4. Спецэффекты и стадионные баннеры на 180!, TON+, Triple 20, Bullseye 50 и Checkout!
// 5. Выбор сложности соперников (Новички / Мастера / S-Лига) и режим Double-Out (+25% к призу)
// ==========================================
(function() {
  var D = SL.core.darts301_166;
  if (!D) return;

  D.DIFFS_167 = [
    { id: "novice", lbl: "🟢 Новички", mult: 1.0,  skillMin: 0.66, skillMax: 0.75 },
    { id: "master", lbl: "🟡 Мастера", mult: 1.25, skillMin: 0.78, skillMax: 0.85 },
    { id: "srank",  lbl: "🔴 S-Лига",  mult: 1.60, skillMin: 0.87, skillMax: 0.93 }
  ];

  // Расширяем состояние Дартс PRO
  D.st.diffId = "master";     // novice | master | srank
  D.st.doubleOut = false;     // true = закрытие строго в Double или Bull 50 (+25% к призу!)
  D.st.bannerTxt = "";
  D.st.bannerCol = "#fde047";
  D.st.bannerTimer = 0;
  D.st.loupe = null;          // { x, y, timer, label }
  D.st.confetti = [];
  D._boardCache = null;

  D.setDifficulty = function(id) {
    if (this.st.running) return;
    this.st.diffId = id;
    this.renderUI();
  };

  D.toggleDoubleOut = function() {
    if (this.st.running) return;
    this.st.doubleOut = !this.st.doubleOut;
    this.renderUI();
  };

  D.getPrizeMult = function() {
    var base = this.st.playerCount === 4 ? 3.6 : 1.9;
    var df = this.DIFFS_167.find(function(x) { return x.id === D.st.diffId; }) || this.DIFFS_167[1];
    var dOutM = this.st.doubleOut ? 1.25 : 1.0;
    return Number((base * df.mult * dOutM).toFixed(2));
  };

  D.showHypeBanner = function(txt, col, confettiCnt) {
    this.st.bannerTxt = txt;
    this.st.bannerCol = col || "#fde047";
    this.st.bannerTimer = 1.65;
    if (confettiCnt > 0) {
      var cols = ["#fde047", "#38bdf8", "#c084fc", "#4ade80", "#fb7185"];
      for (var i = 0; i < confettiCnt; i++) {
        this.st.confetti.push({
          x: 40 + Math.random() * 240,
          y: 12 + Math.random() * 35,
          vx: (Math.random() - 0.5) * 90,
          vy: 25 + Math.random() * 70,
          sz: 2.5 + Math.random() * 3,
          col: cols[i % cols.length],
          life: 1.2 + Math.random() * 0.5
        });
      }
    }
  };

  // === УМНЫЙ КАЛЬКУЛЯТОР ЗАКРЫТИЯ (CHECKOUT) ДЛЯ DOUBLE-OUT И STRAIGHT-OUT ===
  D.ALL_THROWS_167 = (function() {
    var list = [];
    list.push({ pts: 50, base: 50, ring: "bull", lbl: "BULL", isDouble: true });
    for (var n = 20; n >= 1; n--) {
      list.push({ pts: n * 3, base: n, ring: "T", lbl: "T" + n, isDouble: false });
    }
    for (var d = 20; d >= 1; d--) {
      list.push({ pts: d * 2, base: d, ring: "D", lbl: "D" + d, isDouble: true });
    }
    list.push({ pts: 25, base: 25, ring: "obull", lbl: "25", isDouble: false });
    for (var s = 20; s >= 1; s--) {
      list.push({ pts: s, base: s, ring: "S", lbl: String(s), isDouble: false });
    }
    return list;
  })();

  D.getCheckoutPlan = function(score, dartsLeft, doubleOut) {
    if (score <= 0 || dartsLeft <= 0) return null;
    if (doubleOut && (score > 170 || score === 1)) return null;
    if (!doubleOut && score > dartsLeft * 60) return null;

    var all = this.ALL_THROWS_167;
    var finishers = doubleOut
      ? all.filter(function(t) { return t.isDouble; })
      : all;

    // 1 дротик
    for (var i = 0; i < finishers.length; i++) {
      if (finishers[i].pts === score) return [finishers[i]];
    }
    if (dartsLeft < 2) return null;

    // 2 дротика
    for (var a = 0; a < all.length; a++) {
      var rem1 = score - all[a].pts;
      if (rem1 <= 0) continue;
      for (var b = 0; b < finishers.length; b++) {
        if (finishers[b].pts === rem1) return [all[a], finishers[b]];
      }
    }
    if (dartsLeft < 3) return null;

    // 3 дротика (перебираем сначала топ-сектора T20..T15, S20..S10 для мгновенного ответа!)
    var pref = all.filter(function(t) { return t.pts >= 15 || t.isDouble; });
    for (var x = 0; x < pref.length; x++) {
      var r1 = score - pref[x].pts;
      if (r1 <= 0 || r1 > 110) continue;
      for (var y = 0; y < pref.length; y++) {
        var r2 = r1 - pref[y].pts;
        if (r2 <= 0) continue;
        for (var z = 0; z < finishers.length; z++) {
          if (finishers[z].pts === r2) return [pref[x], pref[y], finishers[z]];
        }
      }
    }
    return null;
  };

  D.aimCheckout = function() {
    var st = this.st;
    if (!st.running || st.phase !== "aim") return;
    var p = st.players[0];
    if (!p) return;
    var plan = this.getCheckoutPlan(p.score, 3 - st.dartNum, st.doubleOut);
    if (!plan || !plan.length) return;
    var first = plan[0];
    var pt = this.getTargetCoords(first.base, first.ring);
    st.aimBaseX = pt.x;
    st.aimBaseY = pt.y;
    if (SL.core.audio) SL.core.audio.playSfx("ui_click");
  };

  // Умный AI-таргетинг с поддержкой Double-Out!
  D.pickAiTarget = function(score) {
    var plan = this.getCheckoutPlan(score, Math.max(1, 3 - this.st.dartNum), this.st.doubleOut);
    if (plan && plan.length) {
      return this.getTargetCoords(plan[0].base, plan[0].ring);
    }
    if (this.st.doubleOut && score <= 40 && score % 2 === 1) {
      return this.getTargetCoords(1, "S");
    }
    if (score > 60) {
      return Math.random() < 0.74 ? this.getTargetCoords(20, "T") : this.getTargetCoords(19, "T");
    }
    return this.getTargetCoords(Math.min(20, score), "S");
  };

  // Применяем выбранную сложность к NPC при старте матча
  var origStart166 = D.startMatch;
  D.startMatch = function() {
    var ret = origStart166.call(this);
    if (this.st.running && this.st.players.length > 1) {
      var df = this.DIFFS_167.find(function(x) { return x.id === D.st.diffId; }) || this.DIFFS_167[1];
      for (var i = 1; i < this.st.players.length; i++) {
        this.st.players[i].skill = df.skillMin + Math.random() * (df.skillMax - df.skillMin);
      }
      this.st.bannerTimer = 0;
      this.st.loupe = null;
      this.st.confetti = [];
    }
    return ret;
  };

  // Обновлённый обработчик попадания: Double-Out, Лупа приближения, 180! / TON+ / Bullseye / T20 баннеры!
  D.onDartLanded = function(fd) {
    var st = this.st;
    var p = st.players[st.turnIdx];
    if (!p || !st.running) return;

    var hi = fd.hitInfo;
    st.stuckDarts.push({ x: fd.tx, y: fd.ty, col: fd.col, wobble: 1.0, label: hi.label });
    st.dartNum += 1;

    // Включаем Лупу Приближения прямо на точку попадания!
    st.loupe = { x: fd.tx, y: fd.ty, timer: 1.45, label: hi.miss ? "МИМО" : (hi.label + " (+" + hi.pts + ")") };

    var newScore = p.score - hi.pts;
    var isBust = (newScore < 0);
    if (st.doubleOut) {
      if (newScore === 1) isBust = true;
      if (newScore === 0 && !hi.isDouble) isBust = true;
    }

    if (isBust) {
      p.score = p.turnStartScore;
      st.visitPts = 0;
      st.visitHits.push("💥BUST");
      st.shake = 7;
      var bustReason = (st.doubleOut && newScore === 0) ? "НУЖЕН DOUBLE!" : (st.doubleOut && newScore === 1 ? "ОСТАТОК 1 — BUST!" : "ПЕРЕБОР (BUST)!");
      st.pops.push({ x: fd.tx, y: fd.ty - 14, text: "💥 " + bustReason, col: "#fb7185", big: true, life: 1.25 });
      this.showHypeBanner("💥 " + bustReason, "#fb7185", 0);
      st.msg = "💥 " + p.name + ": " + bustReason + " Очки возвращены на " + p.score + ".";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      this.endVisitAfterDelay(1050);
      return;
    }

    p.score = newScore;
    st.visitPts += hi.pts;
    st.visitHits.push(hi.label);

    var popCol = hi.isBull ? "#fde047" : (hi.isTriple ? "#c084fc" : (hi.isDouble ? "#38bdf8" : (hi.miss ? "#94a3b8" : "#6ee7b7")));
    var popTxt = hi.miss ? "💨 МИМО" : (hi.label + " (+" + hi.pts + ")");
    st.pops.push({ x: fd.tx, y: fd.ty - 12, text: popTxt, col: popCol, big: hi.isBull || hi.isTriple, life: 1.15 });

    // Громкие стадионные баннеры на крутые попадания!
    if (st.visitPts === 180) {
      this.showHypeBanner("🔥 ONE HUNDRED AND EIGHTY! (180!)", "#fde047", 36);
      st.shake = 9;
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    } else if (hi.pts === 50) {
      this.showHypeBanner("🎯 BULLSEYE 50!", "#fde047", 20);
      st.shake = 6;
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    } else if (hi.label === "T20") {
      this.showHypeBanner("⚡ TRIPLE 20 (+60)!", "#c084fc", 14);
      st.shake = 4.5;
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    } else if (hi.isTriple) {
      st.shake = 3.5;
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    } else {
      if (SL.core.audio) SL.core.audio.playSfx(hi.miss ? "ui_error" : "coin");
    }

    if (hi.isBull || hi.isTriple) {
      for (var k = 0; k < 12; k++) {
        var a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 65;
        st.sparks.push({ x: fd.tx, y: fd.ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 2.5, col: popCol, life: 0.75 });
      }
    }

    if (p.score === 0) {
      p.lastVisit = st.visitPts;
      if (st.visitPts > p.bestVisit) p.bestVisit = st.visitPts;
      this.showHypeBanner("🏆 CHECKOUT! " + p.name.toUpperCase() + "!", "#fde047", 38);
      this.finishMatch(p.idx);
      return;
    }

    if (st.dartNum >= 3) {
      p.lastVisit = st.visitPts;
      if (st.visitPts > p.bestVisit) p.bestVisit = st.visitPts;
      if (st.visitPts >= 100 && st.visitPts < 180) {
        this.showHypeBanner("⚡ TON+ ПОДХОД: " + st.visitPts + " ОЧКОВ!", "#38bdf8", 16);
      }
      st.msg = p.ico + " " + p.name + " выбил " + st.visitPts + " (" + st.visitHits.join(" • ") + ") → ост. " + p.score + ".";
      this.endVisitAfterDelay(1050);
      return;
    }

    st.msg = p.ico + " " + p.name + ": " + st.visitHits.join(" • ") + " (Сумма: " + st.visitPts + ", ост. " + p.score + ")";
    if (p.isHuman) {
      st.phase = "aim";
      this.renderUI();
    } else {
      st.phase = "npc";
      this.renderUI();
      var self = this;
      this.addTimer(setTimeout(function() { self.throwNpcDart(); }, 680));
    }
  };

  // === ОФФСКРИН-КЭШ ПРЕМИАЛЬНОЙ СИЗАЛЕВОЙ МИШЕНИ (60FPS БЕЗ ТОРМОЗОВ!) ===
  D.getPremiumBoardCanvas = function() {
    if (this._boardCache) return this._boardCache;
    var c = document.createElement("canvas");
    c.width = 320; c.height = 252;
    var ctx = c.getContext("2d");
    var cx = this.CX, cy = this.CY;

    // 1. Тёплый деревянный фон бара + виньетка прожектора сверху
    var wall = ctx.createRadialGradient(cx, cy - 30, 18, cx, cy, 195);
    wall.addColorStop(0, "#292524");
    wall.addColorStop(0.55, "#151214");
    wall.addColorStop(1, "#05070e");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, 320, 252);

    // Мягкая тень самой доски на стене
    ctx.fillStyle = "rgba(0,0,0,0.72)";
    ctx.beginPath(); ctx.arc(cx + 3, cy + 5, 118, 0, Math.PI * 2); ctx.fill();

    // Внешний металлический обод + чёрное числовое кольцо
    ctx.beginPath(); ctx.arc(cx, cy, 116, 0, Math.PI * 2);
    var rim = ctx.createLinearGradient(cx - 116, cy - 116, cx + 116, cy + 116);
    rim.addColorStop(0, "#fef08a"); rim.addColorStop(0.35, "#b45309"); rim.addColorStop(0.7, "#78350f"); rim.addColorStop(1, "#fde047");
    ctx.fillStyle = rim; ctx.fill();

    ctx.beginPath(); ctx.arc(cx, cy, 113, 0, Math.PI * 2);
    ctx.fillStyle = "#0a0d14"; ctx.fill();

    // 2. 20 секторов с богатыми матовыми оттенками профессиональной доски
    for (var i = 0; i < 20; i++) {
      var a0 = (i * 18 - 99) * Math.PI / 180;
      var a1 = ((i + 1) * 18 - 99) * Math.PI / 180;
      var even = (i % 2 === 0);

      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 96, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#b91c1c" : "#15803d"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 85, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#12151c" : "#f3ebd3"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 62, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#b91c1c" : "#15803d"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 52, a0, a1); ctx.closePath();
      ctx.fillStyle = even ? "#12151c" : "#f3ebd3"; ctx.fill();
    }

    // Внешний (25) и внутренний (50) Буллзай
    ctx.beginPath(); ctx.arc(cx, cy, 17.5, 0, Math.PI * 2); ctx.fillStyle = "#15803d"; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 2); ctx.fillStyle = "#b91c1c"; ctx.fill();

    // 3. Органическая текстура прессованного сизаля (мелкие поры и волокна)
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, 96, 0, Math.PI * 2); ctx.clip();
    for (var s = 0; s < 1400; s++) {
      var ang = (s * 2.39996) % (Math.PI * 2);
      var rad = Math.sqrt(s / 1400) * 96;
      var px = cx + Math.cos(ang) * rad;
      var py = cy + Math.sin(ang) * rad;
      ctx.fillStyle = (s % 2 === 0) ? "rgba(0,0,0,0.085)" : "rgba(255,255,255,0.065)";
      ctx.fillRect(px, py, 1.3, 1.3);
    }
    // Мягкий объёмный свет прожектора сверху мишени
    var light = ctx.createRadialGradient(cx - 18, cy - 34, 8, cx, cy, 108);
    light.addColorStop(0, "rgba(255,250,235,0.16)");
    light.addColorStop(0.6, "rgba(255,255,255,0)");
    light.addColorStop(1, "rgba(0,0,0,0.34)");
    ctx.fillStyle = light;
    ctx.fillRect(cx - 98, cy - 98, 196, 196);
    ctx.restore();

    // 4. 3D металлическая сетка-паук (сначала тень, потом стальной блик!)
    [0, 1].forEach(function(pass) {
      var off = pass === 0 ? 1.1 : 0;
      ctx.strokeStyle = pass === 0 ? "rgba(0,0,0,0.62)" : "#e2e8f0";
      ctx.lineWidth = pass === 0 ? 1.5 : 0.95;
      for (var k = 0; k < 20; k++) {
        var aa = (k * 18 - 99) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(cx + off + Math.cos(aa) * 17.5, cy + off + Math.sin(aa) * 17.5);
        ctx.lineTo(cx + off + Math.cos(aa) * 96, cy + off + Math.sin(aa) * 96);
        ctx.stroke();
      }
      [96, 85, 62, 52, 17.5, 7.5].forEach(function(rWire) {
        ctx.beginPath(); ctx.arc(cx + off, cy + off, rWire, 0, Math.PI * 2); ctx.stroke();
      });
    });

    // Внешнее проволочное кольцо чисел и объёмные цифры
    ctx.strokeStyle = "rgba(226,232,240,0.32)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 105, 0, Math.PI * 2); ctx.stroke();
    for (var n = 0; n < 20; n++) {
      var midA = (n * 18 - 90) * Math.PI / 180;
      var nx = cx + Math.cos(midA) * 104.5;
      var ny = cy + Math.sin(midA) * 104.5;
      ctx.font = "900 10px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#000"; ctx.fillText(String(this.SECTORS[n]), nx + 1, ny + 1);
      ctx.fillStyle = "#f8fafc"; ctx.fillText(String(this.SECTORS[n]), nx, ny);
    }

    this._boardCache = c;
    return c;
  };

  var origStep166 = D.step;
  D.step = function(dt) {
    origStep166.call(this, dt);
    var st = this.st;
    if (st.bannerTimer > 0) st.bannerTimer = Math.max(0, st.bannerTimer - dt);
    if (st.loupe) {
      st.loupe.timer -= dt;
      if (st.loupe.timer <= 0) st.loupe = null;
    }
    for (var i = st.confetti.length - 1; i >= 0; i--) {
      var c = st.confetti[i];
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 80 * dt; c.life -= dt * 0.95;
      if (c.life <= 0) st.confetti.splice(i, 1);
    }
  };

  // === ПРЕМИАЛЬНАЯ ОТРИСОВКА С СИЗАЛЕМ, ЛУПОЙ ПРИБЛИЖЕНИЯ И БАННЕРАМИ ===
  D.draw = function() {
    var cv = document.getElementById("drt2-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.st;

    ctx.save();
    if (st.shake > 0) ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);

    // 1. Кэшированная сизалевая мишень
    ctx.drawImage(this.getPremiumBoardCanvas(), 0, 0);

    // 2. Воткнутые дротики
    var self = this;
    st.stuckDarts.forEach(function(d) {
      self.drawDart3D(ctx, d.x, d.y, 1.0, d.col, d.wobble, 0);
    });

    // 3. Прицел игрока + бейдж сектора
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

      ctx.fillStyle = "rgba(2,6,23,0.88)";
      ctx.beginPath(); ctx.roundRect(6, 6, 76, 19, 5); ctx.fill();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = "#e0f2fe"; ctx.font = "900 9.5px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🎯 " + hoverInfo.label + " (" + hoverInfo.pts + ")", 44, 15.5);
    }

    // 4. Летящий в 3D дротик
    if (st.flyingDart) {
      var fd = st.flyingDart;
      var p = Math.min(1, fd.prog);
      var dx = fd.sx + (fd.tx - fd.sx) * p;
      var dy = fd.sy + (fd.ty - fd.sy) * p - Math.sin(p * Math.PI) * 52;
      var sc = 2.35 - p * 1.35;
      this.drawDart3D(ctx, dx, dy, sc, fd.col, 0, (1 - p) * 28);
    }

    // 5. 🔍 ЛУПА ПРИБЛИЖЕНИЯ (2.3× ZOOM) ПРИ ПОПАДАНИИ ИЛИ ЗАЖАТИИ ПРИЦЕЛА!
    var loupeTarget = st.loupe || (st.phase === "power" ? { x: st.lockedX, y: st.lockedY, label: this.evalHit(st.lockedX, st.lockedY).label, timer: 1 } : null);
    if (loupeTarget) {
      var lr = 31;
      // Выбираем противоположный угол, чтобы лупа не закрывала точку попадания
      var lx = loupeTarget.x > W * 0.52 ? 40 : (W - 40);
      var ly = 42;
      var zoom = 2.25;
      ctx.save();
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fillStyle = "#090d16"; ctx.fill();
      ctx.clip();
      // Отрисовываем увеличенную мишень + воткнутые дротики вокруг точки!
      ctx.translate(lx, ly);
      ctx.scale(zoom, zoom);
      ctx.translate(-loupeTarget.x, -loupeTarget.y);
      ctx.drawImage(this.getPremiumBoardCanvas(), 0, 0);
      st.stuckDarts.forEach(function(d) {
        self.drawDart3D(ctx, d.x, d.y, 0.9, d.col, d.wobble, 0);
      });
      // Красная точка фокуса
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(loupeTarget.x, loupeTarget.y, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Обод и стеклянный блик лупы
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx - 10, ly - 10, 7, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill();
      // Подпись сектора под лупой
      ctx.fillStyle = "rgba(2,6,23,0.92)";
      ctx.beginPath(); ctx.roundRect(lx - 32, ly + lr - 6, 64, 15, 5); ctx.fill();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.font = "900 8.5px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🔍 " + loupeTarget.label, lx, ly + lr + 1.5);
    }

    // 6. Шкала силы выпуска
    if (st.phase === "power") {
      var bx = 34, by = H - 20, bw = W - 68, bh = 12;
      ctx.fillStyle = "rgba(2,6,23,0.92)";
      ctx.beginPath(); ctx.roundRect(bx - 2, by - 2, bw + 4, bh + 4, 6); ctx.fill();
      var gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      gr.addColorStop(0, "#dc2626"); gr.addColorStop(0.35, "#f59e0b"); gr.addColorStop(0.5, "#22c55e");
      gr.addColorStop(0.65, "#f59e0b"); gr.addColorStop(1, "#dc2626");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + bw * 0.425, by, bw * 0.15, bh);
      var mx = bx + (st.powerVal / 100) * bw;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(mx - 2.5, by - 3, 5, bh + 6);
    }

    // 7. Конфетти, искры и всплывающие очки
    st.confetti.forEach(function(cf) {
      ctx.globalAlpha = Math.max(0, cf.life);
      ctx.fillStyle = cf.col; ctx.fillRect(cf.x, cf.y, cf.sz, cf.sz * 1.4);
    });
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

    // 8. Стадионный баннер (180! / BULLSEYE / TRIPLE 20 / CHECKOUT!)
    if (st.bannerTimer > 0 && st.bannerTxt) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, st.bannerTimer * 1.8);
      ctx.fillStyle = "rgba(15,23,42,0.94)";
      ctx.beginPath(); ctx.roundRect(22, H / 2 - 16, W - 44, 30, 8); ctx.fill();
      ctx.strokeStyle = st.bannerCol; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = st.bannerCol; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(st.bannerTxt, W / 2, H / 2 - 1);
      ctx.restore();
    }

    ctx.restore();
  };

  // === РАСШИРЕННЫЙ UI ДАРТС PRO (СЛОЖНОСТЬ, DOUBLE-OUT, ПОДСКАЗКА CHECKOUT) ===
  D.renderUI = function() {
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

    // Подсказка Checkout для игрока!
    var checkoutBar = "";
    if (run && st.turnIdx === 0 && st.players[0]) {
      var plan = this.getCheckoutPlan(st.players[0].score, Math.max(1, 3 - st.dartNum), st.doubleOut);
      if (plan && plan.length) {
        var routeTxt = plan.map(function(x) { return x.lbl; }).join(" → ");
        checkoutBar = '<div class="card row-between" style="padding:5px 8px;border-color:#fde047;background:rgba(250,204,21,0.12);font-size:11px;">' +
          '<span>🏆 <b>CHECKOUT:</b> <b class="txt-gold">' + routeTxt + '</b></span>' +
          (st.phase === "aim" ? '<button class="btn btn-gold" style="width:auto;padding:3px 8px;font-size:10px;" onclick="SL.core.darts301_166.aimCheckout()">🎯 Навести ' + plan[0].lbl + '</button>' : '') +
        '</div>';
      }
    }

    var setupHtml = "";
    if (!run) {
      var modeRow = '<div class="grid-3" style="gap:4px;">' +
        '<button class="chip ' + (st.startScore === 301 ? "active" : "") + '" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setStartScore(301)">🎯 301</button>' +
        '<button class="chip ' + (st.startScore === 501 ? "active" : "") + '" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setStartScore(501)">🏆 501</button>' +
        '<button class="chip ' + (st.doubleOut ? "active" : "") + '" style="text-align:center;font-size:10px;" onclick="SL.core.darts301_166.toggleDoubleOut()">' + (st.doubleOut ? "🔥 Double-Out (+25%)" : "Обычный финиш") + '</button>' +
      '</div>';
      var cntRow = '<div class="grid-2" style="gap:5px;">' +
        '<button class="chip ' + (st.playerCount === 2 ? "active" : "") + '" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setPlayerCount(2)">⚔️ Дуэль 1 на 1</button>' +
        '<button class="chip ' + (st.playerCount === 4 ? "active" : "") + '" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setPlayerCount(4)">🏆 Турнир 4 игр. (+35🪙)</button>' +
      '</div>';
      var diffRow = '<div class="grid-3" style="gap:4px;">' + this.DIFFS_167.map(function(df) {
        return '<button class="chip ' + (st.diffId === df.id ? "active" : "") + '" style="text-align:center;font-size:10px;padding:5px 2px !important;" onclick="SL.core.darts301_166.setDifficulty(\'' + df.id + '\')">' + df.lbl + ' ×' + df.mult + '</button>';
      }).join("") + '</div>';
      var bets = [25000, 100000, 500000, 2000000, 5000000];
      var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
        var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
        return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" onclick="SL.core.darts301_166.setBet(' + b + ')">' + lbl + '</button>';
      }).join("") + '</div>';

      setupHtml = modeRow + cntRow + diffRow + betRow +
        '<button class="btn btn-gold" style="min-height:48px;font-size:14px;font-weight:900;" onclick="SL.core.darts301_166.startMatch()">🎯 СТАРТ ДАРТС ' + st.startScore + ' (×' + mult + ' • ₩' + st.bet.toLocaleString("ru-RU") + ')</button>';
    } else if (st.phase === "aim") {
      setupHtml =
        '<div class="grid-3" style="gap:4px;">' +
          '<button class="chip" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setQuickAim(20,\'T\')">🔥 T20 (60)</button>' +
          '<button class="chip" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setQuickAim(50,\'bull\')">🎯 Bull (50)</button>' +
          '<button class="chip" style="text-align:center;font-size:10.5px;" onclick="SL.core.darts301_166.setQuickAim(19,\'T\')">⚡ T19 (57)</button>' +
        '</div>' +
        '<button class="btn btn-primary" style="min-height:50px;font-size:14.5px;font-weight:900;" onclick="SL.core.darts301_166.lockAimStartPower()">🎯 ЗАФИКСИРОВАТЬ ПРИЦЕЛ (Дротик ' + (st.dartNum + 1) + '/3)</button>';
    } else if (st.phase === "power") {
      setupHtml = '<button class="btn btn-gold" style="min-height:54px;font-size:16px;font-weight:900;" onclick="SL.core.darts301_166.releasePlayerDart()">🚀 БРОСИТЬ ДРОТИК!</button>';
    } else {
      setupHtml = '<div class="card txt-dim" style="text-align:center;font-size:11.5px;padding:9px;">⏳ Бросок в процессе...</div>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎯 ДАРТС ' + st.startScore + ' PRO' + (st.doubleOut ? ' • DOUBLE-OUT' : '') + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-accent">Приз: <b>×' + mult + '</b></span></div>' +
        boardTableHtml +
        checkoutBar +
        '<div class="cas-canvas-wrap"><canvas id="drt2-canvas" class="cas-canvas-el" width="320" height="252" onclick="SL.core.darts301_166.onCanvasPointer(event)"></canvas></div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11px;padding:5px 7px;">' + st.msg + '</div>' +
        setupHtml +
      '</div>'
    );
    this.startLoop();
  };

  if (SL.core.casinoPlus && SL.core.casinoPlus.renderVipSectionHtml) {
    var origVip167 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      return origVip167.call(this)
        .replace("Турнир 1v1 / 4 игр. • 3 дротика • T20 & Bull!", "Сизаль • Лупа ×2.3 • Checkout • Double-Out & 180!");
    };
  }

  // Версия v1.6.7 (Финал Блока 4)
  if (SL.core && SL.core.state) {
    var origMig167 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig167.call(this, raw);
      if (s) s.version = "1.6.7";
      return s;
    };
    SL.core.state.VERSION = "1.6.7";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle167 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle167.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.7 (Финал Блока 4) • Дартс 301/501 PRO: Сизаль, Лупа, Checkout и Double-Out"
      );
    };
  }
})();
