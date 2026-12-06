window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1А (v1.6.0): СКАЧКИ МОНСТРОВ 3.0 — ПОЛНЫЙ ОВАЛЬНЫЙ КРУГ 360°
// HTML5 Canvas 60fps, прорисованные анимированные модельки всех 18 монстров,
// полный непредсказуемый рандом, смена лидеров на виражах и шлейфы частиц!
// ==========================================
SL.core.derbyOval160 = {
  _raf: null,
  _timers: [],

  ROSTER: [
    { id: "m_lycan",     rig: "quad",   ico: "🐺", name: "Стальной Ликан",      body: "#64748b", accent: "#38bdf8", eye: "#fef08a", laneCol: "#38bdf8" },
    { id: "m_kasaka",    rig: "snake",  ico: "🐍", name: "Синий Змей Касака",   body: "#0284c7", accent: "#67e8f9", eye: "#fde047", laneCol: "#06b6d4" },
    { id: "m_goblin",    rig: "human",  ico: "👺", name: "Гоблин-Наездник",     body: "#65a30d", accent: "#a3e635", eye: "#fef08a", laneCol: "#84cc16", hat: "hood" },
    { id: "m_spider",    rig: "spider", ico: "🕷️", name: "Пещерный Арахнид",    body: "#3b0764", accent: "#a855f7", eye: "#f43f5e", laneCol: "#a78bfa" },
    { id: "m_icebear",   rig: "quad",   ico: "🐻‍❄️", name: "Ледяной Медведь",     body: "#e2e8f0", accent: "#7dd3fc", eye: "#0ea5e9", laneCol: "#7dd3fc", bulky: true },
    { id: "m_iceelf",    rig: "human",  ico: "🧝", name: "Ледяной Эльф",        body: "#0284c7", accent: "#bae6fd", eye: "#38bdf8", laneCol: "#38bdf8", hat: "crest" },
    { id: "m_highorc",   rig: "titan",  ico: "👹", name: "Высший Орк-Берсерк",  body: "#b91c1c", accent: "#fb7185", eye: "#fde047", laneCol: "#fb7185", horns: true },
    { id: "m_igris",     rig: "human",  ico: "🛡️", name: "Багровый Рыцарь",     body: "#334155", accent: "#ef4444", eye: "#fca5a5", laneCol: "#f43f5e", hat: "plume" },
    { id: "m_cerberus",  rig: "quad",   ico: "🐕", name: "Адский Цербер",       body: "#7c2d12", accent: "#f97316", eye: "#fde047", laneCol: "#f97316", fiery: true },
    { id: "m_radiru",    rig: "human",  ico: "😈", name: "Демон Клана Радис",   body: "#581c87", accent: "#e879f9", eye: "#fde047", laneCol: "#c084fc", hat: "horns" },
    { id: "m_ant",       rig: "wing",   ico: "🐜", name: "Муравей Чеджу",       body: "#1e1b4b", accent: "#facc15", eye: "#ef4444", laneCol: "#facc15", insect: true },
    { id: "m_beru",      rig: "wing",   ico: "🪲", name: "Крылатый Беру-Скаут", body: "#312e81", accent: "#c084fc", eye: "#38bdf8", laneCol: "#a855f7", insect: true },
    { id: "m_golem",     rig: "titan",  ico: "🗿", name: "Каменный Гигант",     body: "#475569", accent: "#94a3b8", eye: "#38bdf8", laneCol: "#94a3b8" },
    { id: "m_kaisel",    rig: "wing",   ico: "🐉", name: "Виверна Кайсел",      body: "#3730a3", accent: "#818cf8", eye: "#c084fc", laneCol: "#818cf8" },
    { id: "m_dragonkin", rig: "wing",   ico: "🐲", name: "Драконид Хаоса",      body: "#991b1b", accent: "#f97316", eye: "#fef08a", laneCol: "#ef4444" },
    { id: "m_yeti",      rig: "titan",  ico: "🦍", name: "Йети-Громила",        body: "#cbd5e1", accent: "#38bdf8", eye: "#0284c7", laneCol: "#7dd3fc" },
    { id: "m_wraith",    rig: "ghost",  ico: "👻", name: "Фантом Подземелья",   body: "#4c1d95", accent: "#e879f9", eye: "#67e8f9", laneCol: "#e879f9" },
    { id: "m_scorpion",  rig: "spider", ico: "🦂", name: "Хитиновый Скорпион",  body: "#854d0e", accent: "#facc15", eye: "#ef4444", laneCol: "#eab308", tail: true }
  ],

  st: {
    bet: 100000,
    pick: 0,
    running: false,
    speed: 1,
    odds: 3.8, // Полный честный рандом 4 участников -> ×3.8 на любого!
    racers: [], // 4 участника текущего забега
    particles: [],
    pops: [],
    winner: -1,
    finishOrder: [],
    feed: "Выбери монстра — полный рандом, бегут целый круг по стадиону!",
    history: [],
    t: 0
  },

  addTimer: function(tm) { this._timers.push(tm); return tm; },

  stopAllTimers: function() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
      this._timers = [];
    }
    this.st.running = false;
  },

  // === ГЕОМЕТРИЯ ОВАЛЬНОГО ИППОДРОМА (ПОЛНЫЙ КРУГ 360°) ===
  // Прогресс p in [0..1]:
  //   старт (p=0): центр нижней прямой (x=160, y=bottomLane), бегут ПРОТИВ ЧАСОВОЙ:
  //   нижняя прямая вправо -> правый полукруг вверх -> верхняя прямая влево -> левый полукруг вниз -> финиш на нижней прямой!
  getTrackPoint: function(p, laneIdx) {
    var cx = 160, cy = 118;
    var straightHalf = 66; // полная длина прямой = 132px
    var baseR = 46 + laneIdx * 13; // 4 дорожки: r = 46, 59, 72, 85
    var straightLen = straightHalf * 2;
    var arcLen = Math.PI * baseR;
    var totalLen = 2 * straightLen + 2 * arcLen;

    // Нормализуем прогресс (допускаем небольшой выкат за финиш p > 1)
    var wp = ((p % 1) + 1) % 1;
    // Стартовая линия на середине нижней прямой (сдвигаем начало от правого конца нижней прямой назад на straightHalf)
    var d = wp * totalLen;
    var s1 = straightHalf;                    // 0 .. half bottom straight (вправо)
    var s2 = s1 + arcLen;                     // правый вираж (снизу вверх)
    var s3 = s2 + straightLen;                // верхняя прямая (влево)
    var s4 = s3 + arcLen;                     // левый вираж (сверху вниз)
    // остаток s4 .. totalLen: первая половина нижней прямой (вправо до финиша)

    var x, y, ang;
    if (d < s1) {
      x = cx + d;
      y = cy + baseR;
      ang = 0;
    } else if (d < s2) {
      var frac1 = (d - s1) / arcLen;
      var a1 = Math.PI / 2 - frac1 * Math.PI; // +90° -> -90°
      x = (cx + straightHalf) + Math.cos(a1) * baseR;
      y = cy + Math.sin(a1) * baseR;
      ang = a1 - Math.PI / 2;
    } else if (d < s3) {
      var d3 = d - s2;
      x = (cx + straightHalf) - d3;
      y = cy - baseR;
      ang = Math.PI;
    } else if (d < s4) {
      var frac2 = (d - s3) / arcLen;
      var a2 = -Math.PI / 2 - frac2 * Math.PI; // -90° -> -270°
      x = (cx - straightHalf) + Math.cos(a2) * baseR;
      y = cy + Math.sin(a2) * baseR;
      ang = a2 - Math.PI / 2;
    } else {
      var d5 = d - s4;
      x = (cx - straightHalf) + d5;
      y = cy + baseR;
      ang = 0;
    }
    return { x: x, y: y, ang: ang };
  },

  rollLineup: function() {
    var st = this.st;
    if (st.running) return;
    var picked = this.ROSTER.slice().sort(function() { return Math.random() - 0.5; }).slice(0, 4);
    st.racers = picked.map(function(m, idx) {
      return Object.assign({}, m, {
        lane: idx,
        prog: 0,
        curSpd: 0.085,
        targetSpd: 0.085,
        stateTimer: 0.3 + Math.random() * 0.5,
        boostTimer: 0,
        stumbleTimer: 0,
        finished: false,
        finishTime: 0,
        animPhase: Math.random() * 6.28
      });
    });
    st.pick = 0;
    st.winner = -1;
    st.finishOrder = [];
    st.particles = [];
    st.pops = [];
    st.feed = "Полный рандом! Все 4 монстра равны на старте (×" + st.odds.toFixed(1) + ") — выбери своего!";
  },

  openDerby3: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    if (SL.core.casinoPhys154) SL.core.casinoPhys154.injectStyles();
    if (!this.st.racers.length || this.st.winner !== -1) this.rollLineup();
    this.renderUI();
    this.drawFrame();
  },

  reroll: function() {
    if (this.st.running) return;
    this.rollLineup();
    this.renderUI();
    this.drawFrame();
  },

  setPick: function(idx) {
    if (this.st.running) return;
    this.st.pick = idx;
    this.renderUI();
    this.drawFrame();
  },

  setBet: function(val) {
    if (this.st.running) return;
    this.st.bet = val;
    this.renderUI();
  },

  toggleSpeed: function() {
    this.st.speed = this.st.speed === 1 ? 2 : 1;
    var b = document.getElementById("d3-spd-btn");
    if (b) b.textContent = this.st.speed === 2 ? "⏩ ×2" : "▶ ×1";
  },

  startRace: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.running) return;
    if (!st.racers.length || st.winner !== -1) this.rollLineup();
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 5);
    st.running = true;
    st.winner = -1;
    st.finishOrder = [];
    st.particles = [];
    st.pops = [];
    st.t = 0;

    // Сбрасываем позиции на старт (полный рандом: одинаковый базовый потенциал!)
    st.racers.forEach(function(r) {
      r.prog = 0;
      r.curSpd = 0.08 + Math.random() * 0.02;
      r.targetSpd = 0.085 + Math.random() * 0.03;
      r.stateTimer = 0.25 + Math.random() * 0.55;
      r.boostTimer = 0;
      r.stumbleTimer = 0;
      r.finished = false;
      r.finishTime = 0;
    });

    st.feed = "🔫 СТАРТ ДАН! Монстры уходят на полный круг 360°!";
    SL.core.state.saveRun();
    this.renderUI();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");
    this.runLoop();
  },

  runLoop: function() {
    var self = this;
    var lastT = performance.now();
    function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000) * (self.st.speed || 1);
      lastT = now;
      self.stepPhysics(dt);
      self.drawFrame();
      if (self.st.running) {
        self._raf = requestAnimationFrame(loop);
      }
    }
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(loop);
  },

  stepPhysics: function(dt) {
    var st = this.st;
    st.t += dt;
    var self = this;
    var allFinished = true;

    // Вычисляем лидера для лёгкой резинки (чтобы гонка всегда была плотной и напряжённой, при этом сохраняя 100% рандом!)
    var maxProg = 0;
    st.racers.forEach(function(r) { if (r.prog > maxProg) maxProg = r.prog; });

    st.racers.forEach(function(r) {
      if (r.finished) {
        // Плавное замедление после финишной черты
        r.curSpd *= Math.pow(0.25, dt);
        r.prog += r.curSpd * dt;
        r.animPhase += dt * (4 + r.curSpd * 80);
        return;
      }
      allFinished = false;
      r.stateTimer -= dt;
      if (r.boostTimer > 0) r.boostTimer -= dt;
      if (r.stumbleTimer > 0) r.stumbleTimer -= dt;

      if (r.stateTimer <= 0) {
        r.stateTimer = 0.35 + Math.random() * 0.65;
        var roll = Math.random();
        var behindGap = maxProg - r.prog;
        if (roll < 0.24 + (behindGap > 0.08 ? 0.14 : 0)) {
          // Внезапный Турбо-Рывок!
          r.targetSpd = 0.125 + Math.random() * 0.055;
          r.boostTimer = 0.55;
          var ptB = self.getTrackPoint(r.prog, r.lane);
          st.pops.push({ x: ptB.x, y: ptB.y - 14, text: "⚡РЫВОК!", col: "#fde047", life: 0.85 });
          if (Math.random() < 0.55) {
            st.feed = "⚡ " + r.ico + " " + r.name + " рванул вперёд на вираже!";
            var fEl = document.getElementById("d3-feed");
            if (fEl) fEl.textContent = st.feed;
          }
        } else if (roll > 0.85) {
          // Сбой ритма / споткнулся
          r.targetSpd = 0.042 + Math.random() * 0.025;
          r.stumbleTimer = 0.45;
          var ptS = self.getTrackPoint(r.prog, r.lane);
          st.pops.push({ x: ptS.x, y: ptS.y - 14, text: "💨СБОЙ", col: "#fda4af", life: 0.75 });
        } else {
          // Обычная смена темпа (полный рандом)
          r.targetSpd = 0.072 + Math.random() * 0.052;
        }
      }

      // Финишный спурт на последней четверти круга (p > 0.78)
      var spurt = (r.prog > 0.78 && Math.random() < 0.05) ? 0.025 : 0;
      r.curSpd += (r.targetSpd + spurt - r.curSpd) * Math.min(1, dt * 4.5);
      r.prog += r.curSpd * dt;
      r.animPhase += dt * (8 + r.curSpd * 115);

      // Частицы пыли/искр из-под лап!
      if (Math.random() < (r.boostTimer > 0 ? 0.85 : 0.35)) {
        var pt = self.getTrackPoint(r.prog, r.lane);
        st.particles.push({
          x: pt.x - Math.cos(pt.ang) * 7 + (Math.random() - 0.5) * 4,
          y: pt.y - Math.sin(pt.ang) * 7 + (Math.random() - 0.5) * 4,
          vx: -Math.cos(pt.ang) * 14 + (Math.random() - 0.5) * 10,
          vy: -Math.sin(pt.ang) * 14 + (Math.random() - 0.5) * 10,
          sz: r.boostTimer > 0 ? 3.5 : 2.2,
          col: r.boostTimer > 0 ? "#fde047" : (r.rig === "ghost" ? "#e879f9" : "#94a3b8"),
          life: 0.65
        });
      }

      if (r.prog >= 1.0) {
        r.finished = true;
        r.finishTime = st.t;
        st.finishOrder.push(r.lane);
        if (st.winner === -1) {
          st.winner = r.lane;
          var ptW = self.getTrackPoint(1.0, r.lane);
          for (var k = 0; k < 18; k++) {
            st.particles.push({
              x: ptW.x, y: ptW.y,
              vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90,
              sz: 3 + Math.random() * 3,
              col: (k % 2 === 0) ? "#fde047" : r.accent,
              life: 1.0
            });
          }
          if (SL.core.audio) SL.core.audio.playSfx(st.winner === st.pick ? "jackpot" : "ui_notify");
        }
      }
    });

    // Обновление частиц и надписей
    for (var i = st.particles.length - 1; i >= 0; i--) {
      var p = st.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.6;
      if (p.life <= 0) st.particles.splice(i, 1);
    }
    for (var j = st.pops.length - 1; j >= 0; j--) {
      var pp = st.pops[j];
      pp.y -= 18 * dt; pp.life -= dt * 1.2;
      if (pp.life <= 0) st.pops.splice(j, 1);
    }

    // Обновляем % прогресса на карточках участников без перерисовки модалки
    st.racers.forEach(function(r, idx) {
      var el = document.getElementById("d3-pct-" + idx);
      if (el) el.textContent = r.finished ? ("#" + (st.finishOrder.indexOf(idx) + 1)) : (Math.min(99, Math.round(r.prog * 100)) + "%");
    });

    if (allFinished && st.running) {
      this.finishRace();
    }
  },

  finishRace: function() {
    var s = SL.core.state.run, st = this.st;
    st.running = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    var winR = st.racers[st.winner];
    var wonBet = (st.winner === st.pick);

    if (wonBet) {
      var payout = Math.round(st.bet * st.odds);
      s.won += payout;
      st.feed = "🏆 ПОБЕДИЛ " + winR.ico + " " + winR.name.toUpperCase() + "! Выигрыш +₩" + payout.toLocaleString("ru-RU") + " (×" + st.odds.toFixed(1) + ")!";
      if (SL.core.audio) SL.core.audio.playSfx("victory");
      SL.ui.toast("🐎 Победа в Скачках: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.feed = "🏁 Финиш! Победил #" + (st.winner + 1) + " " + winR.ico + " " + winR.name + ". Ставка сгорела.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    st.history.unshift({ ico: winR.ico, won: wonBet });
    if (st.history.length > 8) st.history.pop();

    SL.core.state.saveRun();
    var self = this;
    this.addTimer(setTimeout(function() {
      self.renderUI();
      self.drawFrame();
      SL.ui.render();
    }, 350));
  },

  // === ПРОРИСОВКА 3D-МОДЕЛЕК ВСЕХ 18 МОНСТРОВ (7 УНИКАЛЬНЫХ РИГОВ!) ===
  drawMonsterModel: function(ctx, r, x, y, ang, isSelected) {
    var ph = r.animPhase || 0;
    var swing = Math.sin(ph);
    var swing2 = Math.cos(ph);
    var facingLeft = Math.cos(ang) < 0;

    ctx.save();
    ctx.translate(x, y);

    // Кольцо выбора под ногами твоего монстра!
    if (isSelected) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 4, 15, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Тень под моделькой
    ctx.fillStyle = "rgba(0,0,0,0.52)";
    ctx.beginPath();
    ctx.ellipse(0, 5, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Зеркалим модельку по направлению бега (влево / вправо)
    ctx.save();
    if (facingLeft) ctx.scale(-1, 1);
    var bob = Math.abs(swing) * 2.2;

    if (r.rig === "quad") {
      // Четвероногие хищники (Ликан, Медведь, Цербер)
      var bw = r.bulky ? 12 : 10, bh = r.bulky ? 7.5 : 6;
      // Лапы (бегут в противофазе!)
      ctx.strokeStyle = r.body; ctx.lineWidth = r.bulky ? 3.2 : 2.4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-6, 1 - bob); ctx.lineTo(-7 - swing * 5, 6);
      ctx.moveTo(-4, 1 - bob); ctx.lineTo(-3 + swing * 5, 6);
      ctx.moveTo(5, 1 - bob);  ctx.lineTo(6 + swing * 5, 6);
      ctx.moveTo(3, 1 - bob);  ctx.lineTo(2 - swing * 5, 6);
      ctx.stroke();
      // Хвост
      ctx.strokeStyle = r.accent; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-bw, -2 - bob); ctx.quadraticCurveTo(-bw - 6, -6 - swing * 3, -bw - 8, -2 - bob); ctx.stroke();
      // Тело
      ctx.fillStyle = r.body;
      ctx.beginPath(); ctx.ellipse(0, -2 - bob, bw, bh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = r.accent; ctx.lineWidth = 1.2; ctx.stroke();
      // Голова (у Цербера огненная грива + 2-я боковая голова!)
      ctx.fillStyle = r.body;
      ctx.beginPath(); ctx.ellipse(bw - 1, -6 - bob, 5.5, 4.5, 0.15, 0, Math.PI * 2); ctx.fill();
      if (r.fiery) {
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.arc(bw - 4, -9 - bob, 4, 0, Math.PI * 2); ctx.fill();
      }
      // Уши и глаз
      ctx.fillStyle = r.accent;
      ctx.beginPath(); ctx.moveTo(bw - 3, -10 - bob); ctx.lineTo(bw - 1, -14 - bob); ctx.lineTo(bw + 1, -9 - bob); ctx.fill();
      ctx.fillStyle = r.eye; ctx.fillRect(bw + 1, -7.5 - bob, 2.6, 2);

    } else if (r.rig === "snake") {
      // Синий Змей Касака: извивающиеся сегменты!
      for (var seg = 4; seg >= 0; seg--) {
        var sx = -seg * 4.6 + 6;
        var sy = Math.sin(ph - seg * 0.9) * 3.5 - 1;
        var sr = seg === 0 ? 5.2 : Math.max(2.5, 4.8 - seg * 0.55);
        ctx.fillStyle = seg % 2 === 0 ? r.body : r.accent;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      // Язык и глаз
      ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(11, Math.sin(ph) * 3.5 - 1); ctx.lineTo(15, Math.sin(ph) * 3.5 - 1); ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(7.5, Math.sin(ph) * 3.5 - 3, 2.5, 2);

    } else if (r.rig === "spider") {
      // Арахнид и Скорпион: 6 бегущих хитиновых лап!
      ctx.strokeStyle = r.accent; ctx.lineWidth = 1.6;
      for (var lg = -1; lg <= 1; lg++) {
        var off = (lg % 2 === 0 ? swing : -swing) * 3.5;
        ctx.beginPath();
        ctx.moveTo(lg * 4, -1 - bob * 0.5); ctx.lineTo(lg * 5 + off, 6);
        ctx.moveTo(lg * 4, -3 - bob * 0.5); ctx.lineTo(lg * 5 - off, -9);
        ctx.stroke();
      }
      // Брюшко + голова
      ctx.fillStyle = r.body;
      ctx.beginPath(); ctx.ellipse(-4, -2 - bob * 0.5, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -2 - bob * 0.5, 4.5, 0, Math.PI * 2); ctx.fill();
      if (r.tail) {
        // Загнутый хвост скорпиона с жалом!
        ctx.strokeStyle = r.accent; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-9, -3); ctx.quadraticCurveTo(-15, -14, -4, -13); ctx.stroke();
        ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(-3, -13, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = r.eye; ctx.fillRect(6, -4, 2, 2); ctx.fillRect(6, -1, 2, 2);

    } else if (r.rig === "wing") {
      // Крылатые: Виверна Кайсел, Драконид, Муравей Чеджу, Беру!
      var wingY = Math.sin(ph * 1.4) * 9;
      var flyY = -4 - Math.cos(ph * 1.4) * 2.5;
      // Дальнее и ближнее крылья
      ctx.fillStyle = r.accent; ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(0, flyY);
      ctx.lineTo(-10, flyY - 10 + wingY);
      ctx.lineTo(7, flyY - 4 + wingY * 0.6);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      // Корпус + хвост
      ctx.fillStyle = r.body;
      ctx.beginPath(); ctx.ellipse(0, flyY, 9.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = r.accent; ctx.lineWidth = 1.4; ctx.stroke();
      // Голова и глаз
      ctx.beginPath(); ctx.arc(9, flyY - 2, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r.eye; ctx.fillRect(10.5, flyY - 3.5, 2.5, 2);

    } else if (r.rig === "ghost") {
      // Фантом Подземелья: парящий саван!
      var fy = -4 + Math.sin(ph) * 2.5;
      ctx.fillStyle = r.body; ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(-8, fy + 8);
      ctx.quadraticCurveTo(-9, fy - 9, 1, fy - 10);
      ctx.quadraticCurveTo(10, fy - 8, 8, fy + 8);
      ctx.lineTo(3, fy + 5 + swing * 2);
      ctx.lineTo(-2, fy + 8);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = r.accent; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = r.eye; ctx.fillRect(2, fy - 5, 2.6, 2.2); ctx.fillRect(6, fy - 5, 2.2, 2.2);

    } else if (r.rig === "titan") {
      // Титаны (Высший Орк, Каменный Гигант, Йети)
      ctx.strokeStyle = r.body; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3, 0 - bob); ctx.lineTo(-4 - swing * 4.5, 6);
      ctx.moveTo(3, 0 - bob);  ctx.lineTo(4 + swing * 4.5, 6);
      ctx.stroke();
      // Мощный торс и плечи
      ctx.fillStyle = r.body;
      ctx.beginPath(); ctx.roundRect(-8, -11 - bob, 16, 12, 4); ctx.fill();
      ctx.strokeStyle = r.accent; ctx.lineWidth = 1.5; ctx.stroke();
      // Голова + рога у Орка
      ctx.fillStyle = r.body;
      ctx.beginPath(); ctx.arc(1, -13 - bob, 5, 0, Math.PI * 2); ctx.fill();
      if (r.horns) {
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-2, -16 - bob); ctx.lineTo(-6, -20 - bob); ctx.moveTo(4, -16 - bob); ctx.lineTo(8, -20 - bob); ctx.stroke();
      }
      ctx.fillStyle = r.eye; ctx.fillRect(2.5, -14.5 - bob, 2.6, 2);

    } else {
      // Гуманоиды (Багровый Рыцарь, Гоблин, Ледяной Эльф, Демон Радис)
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, -1 - bob); ctx.lineTo(-3 - swing * 5, 6);
      ctx.moveTo(2, -1 - bob);  ctx.lineTo(3 + swing * 5, 6);
      ctx.stroke();
      // Развевающийся плащ
      ctx.fillStyle = r.accent;
      ctx.beginPath(); ctx.moveTo(-3, -10 - bob); ctx.lineTo(-11 - swing2 * 2, -2 - bob); ctx.lineTo(-2, -3 - bob); ctx.closePath(); ctx.fill();
      // Торс
      ctx.fillStyle = r.body;
      ctx.fillRect(-4.5, -11 - bob, 9, 10);
      // Голова + плюмаж/рога
      ctx.beginPath(); ctx.arc(0, -14 - bob, 4.5, 0, Math.PI * 2); ctx.fill();
      if (r.hat === "plume") {
        ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, -18 - bob); ctx.quadraticCurveTo(-8, -21 - bob, -12, -14 - bob); ctx.stroke();
      } else if (r.hat === "horns") {
        ctx.strokeStyle = "#e879f9"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-2, -17 - bob); ctx.lineTo(-5, -22 - bob); ctx.moveTo(2, -17 - bob); ctx.lineTo(5, -22 - bob); ctx.stroke();
      }
      ctx.fillStyle = r.eye; ctx.fillRect(1.5, -15 - bob, 2.5, 1.8);
    }

    ctx.restore();

    // Номер дорожки (бейдж 1..4) сверху
    ctx.fillStyle = isSelected ? "#fde047" : r.laneCol;
    ctx.beginPath(); ctx.arc(0, -22, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 9px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(r.lane + 1), 0, -21.5);

    ctx.restore();
  },

  drawOvalPath: function(ctx, cx, cy, straightHalf, radius) {
    ctx.beginPath();
    ctx.moveTo(cx - straightHalf, cy - radius);
    ctx.lineTo(cx + straightHalf, cy - radius);
    ctx.arc(cx + straightHalf, cy, radius, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(cx - straightHalf, cy + radius);
    ctx.arc(cx - straightHalf, cy, radius, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();
  },

  drawFrame: function() {
    var cv = document.getElementById("d3-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    var cx = 160, cy = 118, sh = 66;
    var st = this.st;

    // 1. Ночной стадион и трибуны
    var bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 200);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(1, "#020617");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Огоньки зрителей на трибунах вокруг овала
    for (var sp = 0; sp < 40; sp++) {
      var sa = (sp / 40) * Math.PI * 2;
      var sx = cx + Math.cos(sa) * 148;
      var sy = cy + Math.sin(sa) * 108;
      ctx.fillStyle = (sp % 3 === 0) ? "rgba(250,204,21,0.45)" : ((sp % 3 === 1) ? "rgba(56,189,248,0.4)" : "rgba(192,132,252,0.4)");
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }

    // 2. Внешний бортик и дорожки ипподрома
    this.drawOvalPath(ctx, cx, cy, sh, 94);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Покрытие 4 дорожек (грунт/песок стадиона)
    this.drawOvalPath(ctx, cx, cy, sh, 92);
    ctx.fillStyle = "#292524";
    ctx.fill();

    // Разделительные линии между 4 дорожками
    [52.5, 65.5, 78.5].forEach(function(rLine) {
      SL.core.derbyOval160.drawOvalPath(ctx, cx, cy, sh, rLine);
      ctx.strokeStyle = "rgba(248,250,252,0.22)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Внутренний газон стадиона
    this.drawOvalPath(ctx, cx, cy, sh, 39);
    var grass = ctx.createRadialGradient(cx, cy, 4, cx, cy, 95);
    grass.addColorStop(0, "#14532d");
    grass.addColorStop(1, "#052e16");
    ctx.fillStyle = grass;
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Эмблема в центре поля
    ctx.fillStyle = "rgba(253,224,71,0.18)";
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SEOUL GATE DERBY", cx, cy - 3);
    ctx.fillStyle = "rgba(148,163,184,0.45)";
    ctx.font = "800 9.5px sans-serif";
    ctx.fillText("ПОЛНЫЙ КРУГ 360° • ×3.8", cx, cy + 11);

    // 3. Стартово-финишная клетчатая линия (на нижней прямой x = cx)
    var fy0 = cy + 39, fy1 = cy + 92;
    var sq = 6.6;
    for (var row = 0; row < 8; row++) {
      for (var col = 0; col < 2; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#ffffff" : "#0f172a";
        ctx.fillRect(cx - sq + col * sq, fy0 + row * sq, sq, sq);
      }
    }
    ctx.fillStyle = "#fde047";
    ctx.font = "900 8.5px sans-serif";
    ctx.fillText("START / FINISH", cx, fy1 + 10);

    // 4. Частицы пыли и рывков
    st.particles.forEach(function(p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 5. Рисуем 4 модельки монстров (сортируем по Y, чтобы передние красиво перекрывали дальних!)
    var drawList = st.racers.map(function(r) {
      var pt = SL.core.derbyOval160.getTrackPoint(r.prog, r.lane);
      return { r: r, pt: pt };
    });
    drawList.sort(function(a, b) { return a.pt.y - b.pt.y; });
    drawList.forEach(function(item) {
      SL.core.derbyOval160.drawMonsterModel(ctx, item.r, item.pt.x, item.pt.y, item.pt.ang, st.pick === item.r.lane);
    });

    // 6. Всплывающие подписи событий (⚡РЫВОК / 💨СБОЙ)
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    st.pops.forEach(function(pp) {
      ctx.globalAlpha = Math.max(0, pp.life);
      ctx.fillStyle = "#000";
      ctx.fillText(pp.text, pp.x + 1, pp.y + 1);
      ctx.fillStyle = pp.col;
      ctx.fillText(pp.text, pp.x, pp.y);
    });
    ctx.globalAlpha = 1;
  },

  renderUI: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;
    if (!st.racers.length) this.rollLineup();
    var run = st.running;

    var cardsHtml = '<div class="grid-2" style="gap:5px;">' + st.racers.map(function(r, idx) {
      var isPick = st.pick === idx;
      var isWin = st.winner === idx;
      var borderC = isWin ? "#fde047" : (isPick ? r.laneCol : "rgba(148,163,184,0.22)");
      return '<div class="card" style="padding:6px 8px;cursor:pointer;border-color:' + borderC + ';background:' + (isPick ? "rgba(56,189,248,0.12)" : "") + ';" onclick="SL.core.derbyOval160.setPick(' + idx + ')">' +
        '<div class="row-between" style="font-size:11px;">' +
          '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:78%;">' +
            '<b style="color:' + r.laneCol + ';">#' + (idx + 1) + '</b> ' + (isPick ? "🎯" : "") + r.ico + ' <b>' + r.name + '</b>' +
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

    var histHtml = st.history.map(function(h) {
      return '<span class="cas-hist-dot" style="background:' + (h.won ? "#059669" : "#334155") + ';">' + h.ico + '</span>';
    }).join("");

    var selR = st.racers[st.pick];

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🐎 СКАЧКИ МОНСТРОВ 3.0 • КРУГ 360° ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span>' +
          '<span>' +
            (run ? '<button id="d3-spd-btn" class="chip active" style="padding:2px 8px !important;font-size:10.5px !important;" onclick="SL.core.derbyOval160.toggleSpeed()">' + (st.speed === 2 ? "⏩ ×2" : "▶ ×1") + '</button>'
                 : '<button class="btn btn-ghost" style="width:auto;padding:3px 8px;font-size:10.5px;" onclick="SL.core.derbyOval160.reroll()">🔄 Новая четвёрка</button>') +
          '</span>' +
        '</div>' +
        '<div class="cas-canvas-wrap">' +
          '<canvas id="d3-canvas" class="cas-canvas-el" width="320" height="236"></canvas>' +
        '</div>' +
        cardsHtml +
        '<div id="d3-feed" class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.feed + '</div>' +
        (histHtml ? '<div class="cas-hist-row">' + histHtml + '</div>' : '') +
        betRow +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14.5px;font-weight:900;" ' + (run ? "disabled" : "") + ' onclick="SL.core.derbyOval160.startRace()">' +
          (run ? "🐎 ЗАБЕГ ПО КРУГУ ИДЁТ..." : ("🏁 СТАРТ ЗАБЕГА (#" + (st.pick + 1) + " " + selR.ico + " ×" + st.odds.toFixed(1) + " • ₩" + st.bet.toLocaleString("ru-RU") + ")")) +
        '</button>' +
      '</div>'
    );
    var self = this;
    setTimeout(function() { self.drawFrame(); }, 10);
  }
};

// ==========================================
// ИНТЕГРАЦИЯ СКАЧЕК 3.0 (v1.6.0)
// ==========================================
(function() {
  if (SL.core.casinoGames151) {
    SL.core.casinoGames151.openDerby2 = function() {
      return SL.core.derbyOval160.openDerby3();
    };
  }
  if (SL.core.casinoExtra143) {
    SL.core.casinoExtra143.openDerby = function() {
      return SL.core.derbyOval160.openDerby3();
    };
  }
  if (SL.core.casinoPlus) {
    var origStop160 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop160) origStop160.call(this);
      SL.core.derbyOval160.stopAllTimers();
    };
    var origVip160 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip160.call(this);
      html = html.replace("18 видов монстров • погода и абилки • ×1.85–×8.5", "Полный круг 360° • 18 3D-моделек • полный рандом ×3.8");
      return html;
    };
  }

  // Версия v1.6.0 (Этап 1А)
  if (SL.core && SL.core.state) {
    var origMig160 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig160.call(this, raw);
      if (s) s.version = "1.6.0";
      return s;
    };
    SL.core.state.VERSION = "1.6.0";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle160 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle160.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.0 (Этап 1А) • Скачки Монстров 3.0: Полный Овальный Круг 360° и 18 Моделек"
      );
    };
  }
})();
