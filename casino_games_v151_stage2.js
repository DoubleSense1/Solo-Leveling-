window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 2 (v1.5.1): 18 МОНСТРОВ В СКАЧКАХ 2.0 + 3 НОВЫЕ ИНТЕРАКТИВНЫЕ ИГРЫ КАЗИНО
// (🔮 ПЛИНКО МАНЫ, 🎩 СУНДУКИ ТЕНЕЙ / НАПЁРСТКИ, 🎲 КОСТИ ДРАКОНА 2d6)
// ==========================================
SL.core.casinoGames151 = {
  _timers: [],

  // === 1. БАЗА 18 РАЗНОВИДНОСТЕЙ МОНСТРОВ ДЛЯ СКАЧЕК 2.0 ===
  DERBY_ROSTER: [
    { id: "m_lycan",     ico: "🐺", name: "Стальной Ликан",      tag: "Рывок на старте",     trait: "start",   base: 2.95, burstCh: 0.16, burst: 2.7, stum: 0.06, color: "#38bdf8", pref: "dry" },
    { id: "m_kasaka",    ico: "🐍", name: "Синий Змей Касака",   tag: "Скользит без сбоев",  trait: "steady",  base: 2.85, burstCh: 0.14, burst: 2.4, stum: 0.01, color: "#06b6d4", pref: "storm" },
    { id: "m_goblin",    ico: "👺", name: "Гоблин-Наездник",     tag: "Шальные рывки",       trait: "wild",    base: 2.55, burstCh: 0.28, burst: 4.4, stum: 0.11, color: "#84cc16", pref: "dry" },
    { id: "m_spider",    ico: "🕷️", name: "Пещерный Арахнид",    tag: "Паутинный прыжок",    trait: "mid",     base: 2.78, burstCh: 0.21, burst: 3.5, stum: 0.06, color: "#a78bfa", pref: "shadow" },
    { id: "m_icebear",   ico: "🐻‍❄️", name: "Ледяной Медведь",     tag: "Лёд +20% скорости",   trait: "ice",     base: 2.80, burstCh: 0.15, burst: 3.1, stum: 0.05, color: "#7dd3fc", pref: "ice" },
    { id: "m_iceelf",    ico: "🧝", name: "Ледяной Эльф",        tag: "Холодный спринт",     trait: "ice",     base: 2.92, burstCh: 0.18, burst: 3.0, stum: 0.04, color: "#bae6fd", pref: "ice" },
    { id: "m_highorc",   ico: "👹", name: "Высший Орк-Берсерк",  tag: "Ярость на финише!",   trait: "finish",  base: 2.58, burstCh: 0.24, burst: 4.3, stum: 0.08, color: "#fb7185", pref: "lava" },
    { id: "m_igris",     ico: "🛡️", name: "Багровый Рыцарь",     tag: "Ровный элитный шаг",  trait: "steady",  base: 3.02, burstCh: 0.14, burst: 2.5, stum: 0.02, color: "#f43f5e", pref: "shadow" },
    { id: "m_cerberus",  ico: "🐕", name: "Адский Цербер",       tag: "Пламенный форсаж",    trait: "lava",    base: 2.72, burstCh: 0.24, burst: 4.2, stum: 0.07, color: "#f97316", pref: "lava" },
    { id: "m_radiru",    ico: "😈", name: "Демон Клана Радис",   tag: "Телепорт по тени",    trait: "blink",   base: 2.62, burstCh: 0.22, burst: 4.8, stum: 0.08, color: "#c084fc", pref: "lava" },
    { id: "m_ant",       ico: "🐜", name: "Муравей Чеджу",       tag: "Сверхзвуковой скачок",trait: "finish",  base: 2.48, burstCh: 0.27, burst: 5.4, stum: 0.09, color: "#facc15", pref: "storm" },
    { id: "m_beru",      ico: "🪲", name: "Крылатый Беру-Скаут", tag: "Безумный рывок",      trait: "blink",   base: 2.96, burstCh: 0.20, burst: 3.6, stum: 0.05, color: "#a855f7", pref: "shadow" },
    { id: "m_golem",     ico: "🗿", name: "Каменный Гигант",     tag: "Непоколебимый ход",   trait: "steady",  base: 2.70, burstCh: 0.11, burst: 3.8, stum: 0.00, color: "#94a3b8", pref: "dry" },
    { id: "m_kaisel",    ico: "🐉", name: "Виверна Кайсел",      tag: "Пике с небес",        trait: "finish",  base: 2.86, burstCh: 0.21, burst: 3.9, stum: 0.06, color: "#818cf8", pref: "storm" },
    { id: "m_dragonkin", ico: "🐲", name: "Драконид Хаоса",      tag: "Огненный прорыв",     trait: "lava",    base: 2.76, burstCh: 0.23, burst: 4.1, stum: 0.07, color: "#ef4444", pref: "lava" },
    { id: "m_yeti",      ico: "🦍", name: "Йети-Громила",        tag: "Разгон по снегу",     trait: "ice",     base: 2.66, burstCh: 0.20, burst: 4.0, stum: 0.07, color: "#38bdf8", pref: "ice" },
    { id: "m_wraith",    ico: "👻", name: "Фантом Подземелья",   tag: "Фазовый рывок",       trait: "blink",   base: 2.54, burstCh: 0.25, burst: 5.1, stum: 0.09, color: "#e879f9", pref: "shadow" },
    { id: "m_scorpion",  ico: "🦂", name: "Хитиновый Скорпион",  tag: "Резкий выпад",        trait: "start",   base: 2.74, burstCh: 0.20, burst: 3.6, stum: 0.06, color: "#eab308", pref: "dry" }
  ],

  DERBY_WEATHERS: [
    { id: "dry",    ico: "🌤", name: "Сухой Песок",    desc: "Бонус +12% наземным хищникам и гигантам" },
    { id: "ice",    ico: "❄️", name: "Ледяная Трасса", desc: "Бонус +14% ледяным монстрам, прочим скользко" },
    { id: "lava",   ico: "🔥", name: "Лавовый Трек",   desc: "Бонус +14% демонам, оркам и драконам" },
    { id: "shadow", ico: "🌑", name: "Теневой Туман",  desc: "Бонус +14% фантомам, паукам и теням" },
    { id: "storm",  ico: "⛈", name: "Мана-Шторм",     desc: "Бонус +14% крылатым, змеям и муравьям" }
  ],

  derby2: {
    bet: 100000,
    pick: 0,
    running: false,
    weather: null,
    lineup: [],
    pos: [0, 0, 0, 0],
    winner: -1,
    feed: "",
    lastMsg: ""
  },

  // === 2. 🔮 ПЛИНКО МАНЫ ===
  plinko: {
    bet: 100000,
    risk: "mid", // low | mid | hard
    dropping: false,
    ballRow: -1,
    ballCol: 0,
    hitPinKey: "",
    lastSlot: -1,
    lastMult: 0,
    lastMsg: "Выбери риск и брось сферу маны вниз по пирамиде!",
    history: []
  },

  PLINKO_MULTS: {
    low:  [4.0,  1.8, 1.1, 0.6, 0.6, 1.1, 1.8, 4.0],
    mid:  [9.0,  2.5, 1.1, 0.3, 0.3, 1.1, 2.5, 9.0],
    hard: [20.0, 3.2, 0.6, 0.1, 0.1, 0.6, 3.2, 20.0]
  },

  // === 3. 🎩 СУНДУКИ ТЕНЕЙ (НАПЁРСТКИ) ===
  shells: {
    bet: 100000,
    count: 3, // 3 или 4 сундука
    phase: "idle", // idle | peek | shuffling | pick | won | lost
    order: [0, 1, 2], // слот -> id сундука (или сундук i находится на позиции posOf[i])
    posOf: [0, 1, 2],
    gemChest: 0,
    pickedChest: -1,
    round: 0,
    mult: 1.0,
    lastMsg: "Запомни сундук с Кристаллом Маны и проследи за перемешиванием!"
  },

  // === 4. 🎲 КОСТИ ДРАКОНА (2d6) ===
  dice: {
    bet: 100000,
    pick: "over7", // under7 | over7 | exact7 | double | extreme
    rolling: false,
    d1: 6,
    d2: 6,
    lastMsg: "Выбери ставку и брось две Кости Дракона!",
    history: []
  },

  DICE_BETS: [
    { id: "under7",  lbl: "⬇ Меньше 7 (2–6)",  mult: 2.2 },
    { id: "over7",   lbl: "⬆ Больше 7 (8–12)", mult: 2.2 },
    { id: "exact7",  lbl: "🎯 Ровно 7",         mult: 5.5 },
    { id: "double",  lbl: "👯 Дубль (1-1..6-6)",mult: 5.5 },
    { id: "extreme", lbl: "🐉 2 или 12 (Край)", mult: 16.0 }
  ],

  addTimer: function(t) {
    this._timers.push(t);
    return t;
  },

  stopAllTimers: function() {
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearInterval(t); clearTimeout(t); });
      this._timers = [];
    }
    this.derby2.running = false;
    this.plinko.dropping = false;
    this.dice.rolling = false;
    if (this.shells.phase === "peek" || this.shells.phase === "shuffling") {
      this.shells.phase = "idle";
    }
  },

  injectStyles: function() {
    if (document.getElementById("sl-casino-v151-css")) return;
    var st = document.createElement("style");
    st.id = "sl-casino-v151-css";
    st.textContent =
      "@keyframes d2Shake{0%{transform:rotate(0) scale(1)}25%{transform:rotate(-16deg) scale(1.12)}50%{transform:rotate(14deg) scale(.94)}75%{transform:rotate(-12deg) scale(1.08)}100%{transform:rotate(0) scale(1)}}" +
      "@keyframes pinGlow{0%{transform:scale(1.9);background:#fde047;box-shadow:0 0 12px #fde047}100%{transform:scale(1);background:#94a3b8;box-shadow:none}}" +
      ".plinko-board{position:relative;height:218px;border-radius:12px;background:radial-gradient(circle at 50% 10%,#1e1b4b,#020617 85%);border:1.5px solid rgba(168,85,247,.55);overflow:hidden;}" +
      ".plinko-pin{position:absolute;width:7px;height:7px;margin-left:-3.5px;margin-top:-3.5px;border-radius:50%;background:#94a3b8;box-shadow:0 0 4px rgba(148,163,184,.5);}" +
      ".plinko-pin.hit{animation:pinGlow .35s ease-out;}" +
      ".plinko-ball{position:absolute;width:14px;height:14px;margin-left:-7px;margin-top:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fef08a,#f59e0b 55%,#c084fc);box-shadow:0 0 14px #fde047,0 0 6px #fff;transition:left .17s ease-in-out,top .17s ease-in;z-index:5;}" +
      ".plinko-slots{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;position:absolute;bottom:6px;left:6px;right:6px;}" +
      ".plinko-slot{text-align:center;font-size:10px;font-weight:900;padding:5px 1px;border-radius:6px;border:1px solid rgba(255,255,255,.22);color:#fff;}" +
      ".plinko-slot.lit{transform:scale(1.12);box-shadow:0 0 14px #fde047;border-color:#fde047;}" +
      ".shell-stage{position:relative;height:132px;border-radius:12px;background:radial-gradient(ellipse at 50% 65%,#1e1b4b,#090d1e 85%);border:1.5px solid rgba(251,191,36,.45);overflow:hidden;}" +
      ".shell-chest{position:absolute;top:24px;width:68px;margin-left:-34px;text-align:center;transition:left .32s cubic-bezier(.45,.05,.55,.95),transform .2s;cursor:pointer;user-select:none;}" +
      ".shell-chest-box{width:64px;height:64px;margin:0 auto;border-radius:12px;background:linear-gradient(160deg,#4c1d95,#1e1b4b);border:2px solid #f59e0b;display:flex;align-items:center;justify-content:center;font-size:32px;box-shadow:0 6px 14px rgba(0,0,0,.65);}" +
      ".shell-chest.is-open .shell-chest-box{background:linear-gradient(160deg,#065f46,#022c22);border-color:#fde047;box-shadow:0 0 20px rgba(250,204,21,.7);transform:translateY(-6px);}" +
      ".shell-chest.is-miss .shell-chest-box{background:linear-gradient(160deg,#7f1d1d,#1f1216);border-color:#f43f5e;}" +
      ".dice-tray{display:flex;justify-content:center;gap:18px;padding:16px 10px;border-radius:14px;background:radial-gradient(circle at 50% 40%,#450a0a,#1a060b 75%);border:2px solid #f59e0b;box-shadow:inset 0 0 22px rgba(0,0,0,.7);}" +
      ".dice-cube{width:68px;height:68px;border-radius:14px;background:linear-gradient(145deg,#fffbeb,#e2e8f0);border:2.5px solid #f59e0b;box-shadow:0 6px 16px rgba(0,0,0,.65);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:8px;gap:3px;}" +
      ".dice-cube.rolling{animation:d2Shake .18s linear infinite;}" +
      ".dice-pip{width:100%;height:100%;border-radius:50%;background:transparent;}" +
      ".dice-pip.on{background:#0f172a;box-shadow:inset 0 1px 2px rgba(255,255,255,.35);}" +
      ".dice-cube.is-six .dice-pip.on{background:#dc2626;}";
    document.head.appendChild(st);
  },

  renderBetChips: function(gameKey, curBet, disabled) {
    var bets = [25000, 100000, 500000, 2000000];
    return '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М ₩") : ((b / 1000) + "к ₩");
      return '<button class="chip ' + (curBet === b ? "active" : "") + '" style="text-align:center;padding:6px 2px !important;font-size:11px !important;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.casinoGames151.setBet(\'' + gameKey + '\',' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';
  },

  setBet: function(gameKey, amount) {
    if (gameKey === "derby2" && !this.derby2.running) { this.derby2.bet = amount; this.renderDerby2(); }
    else if (gameKey === "plinko" && !this.plinko.dropping) { this.plinko.bet = amount; this.renderPlinko(); }
    else if (gameKey === "shells" && (this.shells.phase === "idle" || this.shells.phase === "won" || this.shells.phase === "lost")) { this.shells.bet = amount; this.renderShells(); }
    else if (gameKey === "dice" && !this.dice.rolling) { this.dice.bet = amount; this.renderDice(); }
  },

  // ==========================================
  // 1. 🐎 СКАЧКИ МОНСТРОВ 2.0 (18 ВИДОВ + ПОГОДА + АБИЛКИ)
  // ==========================================
  rollDerby2Lineup: function() {
    var st = this.derby2;
    if (st.running) return;
    st.weather = this.DERBY_WEATHERS[Math.floor(Math.random() * this.DERBY_WEATHERS.length)];
    var pool = this.DERBY_ROSTER.slice().sort(function() { return Math.random() - 0.5; }).slice(0, 4);

    // Оцениваем рейтинг каждого из 4 монстров с учётом погоды трассы для честных коэффициентов!
    var scores = pool.map(function(m) {
      var wBonus = (m.pref === st.weather.id) ? 1.14 : (st.weather.id === "ice" && m.pref !== "ice" ? 0.94 : 1.0);
      return (m.base + m.burstCh * m.burst * 0.55 - m.stum * 1.4) * wBonus;
    });
    var sumExp = 0;
    var weights = scores.map(function(sc) { var w = Math.exp((sc - 2.9) * 2.4); sumExp += w; return w; });

    st.lineup = pool.map(function(m, idx) {
      var prob = Math.max(0.11, Math.min(0.49, weights[idx] / sumExp));
      var odds = Number(Math.max(1.85, Math.min(8.5, 0.93 / prob)).toFixed(2));
      return Object.assign({}, m, { odds: odds, weatherFit: m.pref === st.weather.id });
    });
    st.pick = 0;
    st.pos = [0, 0, 0, 0];
    st.winner = -1;
    st.feed = "";
    st.lastMsg = "Выбери монстра из 4 участников (всего 18 видов в базе)!";
  },

  openDerby2: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    if (!this.derby2.lineup.length || this.derby2.winner !== -1) this.rollDerby2Lineup();
    this.renderDerby2();
  },

  rerollDerby2: function() {
    if (this.derby2.running) return;
    this.rollDerby2Lineup();
    this.renderDerby2();
  },

  pickDerby2: function(idx) {
    if (this.derby2.running) return;
    this.derby2.pick = idx;
    this.renderDerby2();
  },

  startDerby2: function() {
    var s = SL.core.state.run, st = this.derby2;
    if (!s || st.running) return;
    if (!st.lineup.length) this.rollDerby2Lineup();
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.running = true;
    st.pos = [0, 0, 0, 0];
    st.winner = -1;
    st.feed = "🏁 Старт дан! Погода: " + st.weather.ico + " " + st.weather.name;
    st.lastMsg = "🏁 ЗАБЕГ ИДЁТ!";
    SL.core.state.saveRun();
    this.renderDerby2();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    var self = this;
    var tick = 0;
    var iv = this.addTimer(setInterval(function() {
      if (!st.running) { clearInterval(iv); return; }
      tick += 1;
      var finIdx = -1, maxP = 0;
      for (var i = 0; i < st.lineup.length; i++) {
        var r = st.lineup[i];
        var wMod = r.weatherFit ? 1.12 : (st.weather.id === "ice" ? 0.94 : 1.0);
        var step = r.base * wMod * (0.45 + Math.random() * 1.1);
        // Уникальные абилки трассы!
        if (r.trait === "start" && tick <= 5) step *= 1.32;
        if (r.trait === "finish" && st.pos[i] >= 65) {
          step *= 1.38;
          if (Math.random() < 0.25) st.feed = "🔥 " + r.ico + " " + r.name + " включил ФИНИШНЫЙ ФОРСАЖ!";
        }
        if (Math.random() < r.burstCh) {
          step += Math.random() * r.burst;
          if (r.trait === "blink" && Math.random() < 0.45) st.feed = "🌑 " + r.ico + " " + r.name + " совершил ТЕНЕВОЙ СКАЧОК!";
        }
        if (Math.random() < r.stum) {
          step *= 0.22;
          if (Math.random() < 0.35) st.feed = "💨 " + r.ico + " " + r.name + " споткнулся на трассе!";
        }

        st.pos[i] = Math.min(100, st.pos[i] + step);
        var bar = document.getElementById("d2-bar-" + i);
        var tok = document.getElementById("d2-tok-" + i);
        if (bar) bar.style.width = st.pos[i].toFixed(1) + "%";
        if (tok) tok.style.left = Math.min(89, st.pos[i]).toFixed(1) + "%";
        if (st.pos[i] >= 100 && st.pos[i] > maxP) { maxP = st.pos[i]; finIdx = i; }
      }
      var fEl = document.getElementById("d2-live-feed");
      if (fEl && st.feed) fEl.textContent = st.feed;

      if (finIdx !== -1) {
        st.running = false;
        st.winner = finIdx;
        clearInterval(iv);
        var winR = st.lineup[finIdx];
        if (finIdx === st.pick) {
          var payout = Math.round(st.bet * winR.odds);
          s.won += payout;
          st.lastMsg = "🏆 ПОБЕДИЛ " + winR.ico + " " + winR.name.toUpperCase() + "! Выигрыш +₩" + payout.toLocaleString("ru-RU") + " (×" + winR.odds + ")!";
          if (SL.core.audio) SL.core.audio.playSfx(winR.odds >= 4 ? "jackpot" : "victory");
          SL.ui.toast("🐎 Победа в Скачках: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
        } else {
          st.lastMsg = "🏁 Победил " + winR.ico + " " + winR.name + " (×" + winR.odds + "). Ставка сгорела.";
          if (SL.core.audio) SL.core.audio.playSfx("ui_error");
        }
        SL.core.state.saveRun();
        self.renderDerby2();
        SL.ui.render();
      }
    }, 70));
  },

  renderDerby2: function() {
    var s = SL.core.state.run, st = this.derby2;
    if (!s) return;
    if (!st.lineup.length) this.rollDerby2Lineup();
    var w = st.weather || this.DERBY_WEATHERS[0];

    var lanesHtml = st.lineup.map(function(r, idx) {
      var isPick = st.pick === idx;
      var isWin = st.winner === idx;
      var p = st.pos[idx] || 0;
      return '<div class="card" style="padding:7px 9px;cursor:pointer;border-color:' + (isWin ? "#fde047" : (isPick ? r.color : "rgba(148,163,184,0.22)")) + ';background:' + (isPick ? "rgba(56,189,248,0.11)" : "") + ';" onclick="SL.core.casinoGames151.pickDerby2(' + idx + ')">' +
        '<div class="row-between" style="font-size:11.5px;margin-bottom:2px;">' +
          '<span>' + (isPick ? "🎯 " : "") + '<b>' + r.ico + ' ' + r.name + '</b>' + (r.weatherFit ? ' <span style="color:#6ee7b7;font-size:10px;">★Погода</span>' : '') + '</span>' +
          '<span class="pill ' + (isWin ? "pill-gold" : "") + '">×' + r.odds + '</span>' +
        '</div>' +
        '<div class="txt-dim" style="font-size:10px;margin-bottom:4px;">' + r.tag + '</div>' +
        '<div style="position:relative;height:18px;border-radius:9px;background:#0b1120;border:1px solid rgba(148,163,184,0.2);overflow:hidden;">' +
          '<div id="d2-bar-' + idx + '" style="height:100%;width:' + p.toFixed(1) + '%;background:' + r.color + ';opacity:0.48;"></div>' +
          '<div id="d2-tok-' + idx + '" style="position:absolute;top:-1px;left:' + Math.min(89, p).toFixed(1) + '%;font-size:14px;">' + r.ico + '</div>' +
          '<div style="position:absolute;right:4px;top:0;font-size:11px;opacity:0.75;">🏁</div>' +
        '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🐎 СКАЧКИ МОНСТРОВ 2.0 (18 ВИДОВ) ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><button class="btn btn-ghost" style="width:auto;padding:3px 8px;font-size:10.5px;" ' + (st.running ? "disabled" : "") + ' onclick="SL.core.casinoGames151.rerollDerby2()">🔄 Новые участники</button></div>' +
        '<div class="card row-between" style="padding:6px 9px;font-size:11px;border-color:rgba(56,189,248,0.4);"><span>' + w.ico + ' <b>' + w.name + '</b></span><span class="txt-dim">' + w.desc + '</span></div>' +
        '<div class="stack" style="gap:5px;">' + lanesHtml + '</div>' +
        '<div id="d2-live-feed" class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + (st.running ? st.feed : st.lastMsg) + '</div>' +
        this.renderBetChips("derby2", st.bet, st.running) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (st.running ? "disabled" : "") + ' onclick="SL.core.casinoGames151.startDerby2()">🏁 СТАРТ ЗАБЕГА (' + st.lineup[st.pick].ico + ' ×' + st.lineup[st.pick].odds + ' • ₩' + st.bet.toLocaleString("ru-RU") + ')</button>' +
      '</div>'
    );
  },

  // ==========================================
  // 2. 🔮 ПЛИНКО МАНЫ (PLINKO С ФИЗИКОЙ ОТСКОКОВ)
  // ==========================================
  openPlinko: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    this.plinko.dropping = false;
    this.plinko.ballRow = -1;
    this.plinko.lastSlot = -1;
    this.renderPlinko();
  },

  setPlinkoRisk: function(r) {
    if (this.plinko.dropping) return;
    this.plinko.risk = r;
    this.plinko.lastSlot = -1;
    this.renderPlinko();
  },

  getPlinkoXY: function(row, col) {
    // 7 рядов штырьков: ряд 0 имеет 2 штырька, ряд 6 имеет 8 штырьков; слоты снизу (row=7): 0..7
    var stepX = 11.2;
    var leftPct = 50 + (col - row / 2) * stepX;
    var topPx = 18 + row * 23;
    return { x: leftPct, y: topPx };
  },

  dropPlinkoBall: function() {
    var s = SL.core.state.run, st = this.plinko;
    if (!s || st.dropping) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 3);
    st.dropping = true;
    st.lastSlot = -1;
    st.ballRow = 0;
    st.ballCol = 0;
    st.lastMsg = "🔮 Сфера маны падает сквозь пирамиду...";
    SL.core.state.saveRun();

    // Генерируем честный путь из 7 отскоков (влево 0 / вправо 1)
    var path = [{ row: 0, col: 0 }];
    var col = 0;
    for (var r = 1; r <= 7; r++) {
      if (Math.random() < 0.5) col += 1;
      path.push({ row: r, col: col });
    }
    var finalSlot = col; // 0..7

    this.renderPlinko();
    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");

    var self = this;
    var stepIdx = 0;
    var iv = this.addTimer(setInterval(function() {
      stepIdx += 1;
      if (stepIdx < path.length) {
        var pt = path[stepIdx];
        var xy = self.getPlinkoXY(pt.row, pt.col);
        var bEl = document.getElementById("plinko-ball-el");
        if (bEl) {
          bEl.style.left = xy.x.toFixed(1) + "%";
          bEl.style.top = xy.y + "px";
        }
        // Подсвечиваем задетый штырёк
        var pinEl = document.getElementById("ppin-" + (pt.row - 1) + "-" + Math.min(pt.row - 1, pt.col));
        if (pinEl) {
          pinEl.classList.remove("hit");
          void pinEl.offsetWidth;
          pinEl.classList.add("hit");
        }
        if (SL.core.audio) SL.core.audio.playSfx("ui_click");
      } else {
        clearInterval(iv);
        st.dropping = false;
        st.lastSlot = finalSlot;
        var mults = self.PLINKO_MULTS[st.risk] || self.PLINKO_MULTS.mid;
        var m = mults[finalSlot] || 0.3;
        st.lastMult = m;
        var payout = Math.round(st.bet * m);
        if (payout > 0) s.won += payout;
        st.history.unshift(m);
        if (st.history.length > 8) st.history.pop();

        if (m >= 4) {
          st.lastMsg = "🌟 МЕГА-ПОПАДАНИЕ В ×" + m + "! Выигрыш +₩" + payout.toLocaleString("ru-RU") + "!";
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
          SL.ui.toast("🔮 ПЛИНКО ×" + m + ": +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
        } else if (m >= 1) {
          st.lastMsg = "✔ Слот ×" + m + " → +₩" + payout.toLocaleString("ru-RU") + "!";
          if (SL.core.audio) SL.core.audio.playSfx("coin");
        } else {
          st.lastMsg = "⚡ Слот ×" + m + " — возврат ₩" + payout.toLocaleString("ru-RU") + ".";
          if (SL.core.audio) SL.core.audio.playSfx("ui_error");
        }
        SL.core.state.saveRun();
        self.renderPlinko();
        SL.ui.render();
      }
    }, 185));
  },

  renderPlinko: function() {
    var s = SL.core.state.run, st = this.plinko;
    if (!s) return;
    var mults = this.PLINKO_MULTS[st.risk] || this.PLINKO_MULTS.mid;
    var pinsHtml = "";
    for (var r = 0; r < 7; r++) {
      var cnt = r + 2;
      for (var c = 0; c < cnt; c++) {
        var x = 50 + (c - (cnt - 1) / 2) * 11.2;
        var y = 26 + r * 23;
        pinsHtml += '<div id="ppin-' + r + '-' + c + '" class="plinko-pin" style="left:' + x.toFixed(1) + '%;top:' + y + 'px;"></div>';
      }
    }

    var slotColors = ["#7c3aed", "#0284c7", "#059669", "#334155", "#334155", "#059669", "#0284c7", "#7c3aed"];
    var slotsHtml = '<div class="plinko-slots">' + mults.map(function(m, i) {
      return '<div class="plinko-slot' + (st.lastSlot === i ? " lit" : "") + '" style="background:' + slotColors[i] + ';">×' + m + '</div>';
    }).join("") + '</div>';

    var initXY = st.dropping ? this.getPlinkoXY(0, 0) : (st.lastSlot >= 0 ? this.getPlinkoXY(7, st.lastSlot) : { x: 50, y: 12 });
    var ballHtml = (st.dropping || st.lastSlot >= 0)
      ? '<div id="plinko-ball-el" class="plinko-ball" style="left:' + initXY.x.toFixed(1) + '%;top:' + initXY.y + 'px;"></div>'
      : '';

    var riskRow = '<div class="grid-3">' +
      [["low","🟢 Низкий (×4)"],["mid","🟡 Средний (×9)"],["hard","🔴 Хардкор (×20)"]].map(function(p) {
        return '<button class="chip ' + (st.risk === p[0] ? "active" : "") + '" style="text-align:center;font-size:10.5px;" ' + (st.dropping ? "disabled" : "") + ' onclick="SL.core.casinoGames151.setPlinkoRisk(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var histHtml = st.history.map(function(m) {
      var bg = m >= 4 ? "#7c3aed" : (m >= 1 ? "#059669" : "#334155");
      return '<span class="cas-hist-dot" style="background:' + bg + ';">×' + m + '</span>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 🔮 КАЗИНО: ПЛИНКО МАНЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Пирамида 7 рядов • до ×20</span></div>' +
        (histHtml ? '<div class="cas-hist-row">' + histHtml + '</div>' : '') +
        '<div class="plinko-board">' + pinsHtml + ballHtml + slotsHtml + '</div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:12px;padding:7px;">' + st.lastMsg + '</div>' +
        riskRow +
        this.renderBetChips("plinko", st.bet, st.dropping) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (st.dropping ? "disabled" : "") + ' onclick="SL.core.casinoGames151.dropPlinkoBall()">🔮 БРОСИТЬ СФЕРУ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>' +
      '</div>'
    );
  },

  // ==========================================
  // 3. 🎩 СУНДУКИ ТЕНЕЙ (АНИМИРОВАННЫЕ НАПЁРСТКИ)
  // ==========================================
  openShells: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    this.shells.phase = "idle";
    this.shells.round = 0;
    this.shells.mult = 1.0;
    this.shells.pickedChest = -1;
    this.shells.posOf = this.shells.count === 4 ? [0, 1, 2, 3] : [0, 1, 2];
    this.shells.lastMsg = "Запомни сундук с Кристаллом Маны и угадай его после перемешивания!";
    this.renderShells();
  },

  setShellCount: function(n) {
    if (this.shells.phase !== "idle" && this.shells.phase !== "lost") return;
    this.shells.count = n;
    this.shells.posOf = n === 4 ? [0, 1, 2, 3] : [0, 1, 2];
    this.renderShells();
  },

  startShellRound: function(isContinue) {
    var s = SL.core.state.run, st = this.shells;
    if (!s) return;
    if (!isContinue) {
      if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
      s.won -= st.bet;
      if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
      st.round = 1;
      st.mult = 1.0;
    } else {
      st.round += 1;
    }
    var n = st.count;
    st.posOf = n === 4 ? [0, 1, 2, 3] : [0, 1, 2];
    st.gemChest = Math.floor(Math.random() * n);
    st.pickedChest = -1;
    st.phase = "peek";
    st.lastMsg = "👁️ ЗАПОМНИ! Кристалл спрятан в сундуке #" + (st.gemChest + 1) + "...";
    SL.core.state.saveRun();
    this.renderShells();
    if (SL.core.audio) SL.core.audio.playSfx("ui_modal");

    var self = this;
    this.addTimer(setTimeout(function() {
      st.phase = "shuffling";
      st.lastMsg = "🌀 Сундуки перемешиваются! Не отводи глаз!";
      self.renderShells();

      var swaps = 6 + Math.min(5, st.round);
      var swapSpeed = Math.max(250, 410 - st.round * 28);
      var done = 0;

      var iv = self.addTimer(setInterval(function() {
        done += 1;
        var a = Math.floor(Math.random() * n);
        var b = (a + 1 + Math.floor(Math.random() * (n - 1))) % n;
        var tmp = st.posOf[a];
        st.posOf[a] = st.posOf[b];
        st.posOf[b] = tmp;

        for (var i = 0; i < n; i++) {
          var el = document.getElementById("sh-chest-" + i);
          if (el) el.style.left = self.getShellLeftPct(st.posOf[i], n) + "%";
        }
        if (SL.core.audio) SL.core.audio.playSfx("ui_click");

        if (done >= swaps) {
          clearInterval(iv);
          self.addTimer(setTimeout(function() {
            st.phase = "pick";
            st.lastMsg = "👆 ТАПНИ ПО СУНДУКУ, где спрятан 💎 Кристалл!";
            self.renderShells();
          }, 340));
        }
      }, swapSpeed));
    }, 1050));
  },

  getShellLeftPct: function(slotIdx, n) {
    if (n === 4) return [14, 38, 62, 86][slotIdx] || 50;
    return [20, 50, 80][slotIdx] || 50;
  },

  pickShell: function(chestId) {
    var s = SL.core.state.run, st = this.shells;
    if (!s || st.phase !== "pick") return;
    st.pickedChest = chestId;
    var perRoundM = st.count === 4 ? 3.5 : 2.65;

    if (chestId === st.gemChest) {
      st.phase = "won";
      st.mult = Number(Math.min(45, st.mult * perRoundM).toFixed(2));
      st.lastMsg = "💎 УГАДАЛ! Кристалл твой → ×" + st.mult.toFixed(2) + " (₩" + Math.round(st.bet * st.mult).toLocaleString("ru-RU") + ")!";
      if (SL.core.audio) SL.core.audio.playSfx(st.round >= 2 ? "jackpot" : "coin");
    } else {
      st.phase = "lost";
      st.lastMsg = "💀 ПУСТО! Кристалл был в другом сундуке — ставка сгорела.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      SL.core.state.saveRun();
      SL.ui.render();
    }
    this.renderShells();
  },

  cashoutShells: function() {
    var s = SL.core.state.run, st = this.shells;
    if (!s || st.phase !== "won") return;
    var payout = Math.round(st.bet * st.mult);
    s.won += payout;
    st.phase = "idle";
    st.lastMsg = "💰 ЗАБРАНО +₩" + payout.toLocaleString("ru-RU") + " (×" + st.mult.toFixed(2) + ")!";
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.ui.toast("🎩 Сундуки Теней: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderShells();
    SL.ui.render();
  },

  renderShells: function() {
    var s = SL.core.state.run, st = this.shells;
    if (!s) return;
    var n = st.count;
    var self = this;
    var lockedCtrl = (st.phase === "peek" || st.phase === "shuffling" || st.phase === "pick" || st.phase === "won");

    var chestsHtml = "";
    for (var i = 0; i < n; i++) {
      var leftPct = self.getShellLeftPct(st.posOf[i], n);
      var showGem = (st.phase === "peek" || st.phase === "won" || st.phase === "lost") && i === st.gemChest;
      var isMiss = st.phase === "lost" && i === st.pickedChest && i !== st.gemChest;
      var cls = "shell-chest" + (showGem ? " is-open" : "") + (isMiss ? " is-miss" : "");
      var ico = showGem ? "💎" : (isMiss ? "💨" : "🧰");
      chestsHtml += '<div id="sh-chest-' + i + '" class="' + cls + '" style="left:' + leftPct + '%;" onclick="SL.core.casinoGames151.pickShell(' + i + ')">' +
        '<div class="shell-chest-box">' + ico + '</div>' +
        '<div style="font-size:10px;color:#cbd5e1;margin-top:4px;font-weight:800;">' + (showGem ? "КРИСТАЛЛ!" : ("Сундук " + (i + 1))) + '</div>' +
      '</div>';
    }

    var modeRow = '<div class="grid-2">' +
      '<button class="chip ' + (n === 3 ? "active" : "") + '" style="text-align:center;" ' + (lockedCtrl ? "disabled" : "") + ' onclick="SL.core.casinoGames151.setShellCount(3)">🧰 3 Сундука (×2.65)</button>' +
      '<button class="chip ' + (n === 4 ? "active" : "") + '" style="text-align:center;" ' + (lockedCtrl ? "disabled" : "") + ' onclick="SL.core.casinoGames151.setShellCount(4)">🧰 4 Сундука (×3.5)</button>' +
    '</div>';

    var actionBtns = "";
    if (st.phase === "won") {
      var pot = Math.round(st.bet * st.mult);
      actionBtns = '<div class="grid-2">' +
        '<button class="btn btn-gold" style="min-height:48px;" onclick="SL.core.casinoGames151.cashoutShells()">💰 ЗАБРАТЬ ₩' + pot.toLocaleString("ru-RU") + '</button>' +
        '<button class="btn btn-violet" style="min-height:48px;" onclick="SL.core.casinoGames151.startShellRound(true)">🔥 ЕЩЁ РАУНД (×' + (n === 4 ? "3.5" : "2.65") + ')</button>' +
      '</div>';
    } else {
      actionBtns = this.renderBetChips("shells", st.bet, lockedCtrl) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (lockedCtrl ? "disabled" : "") + ' onclick="SL.core.casinoGames151.startShellRound(false)">' +
          (st.phase === "pick" ? "👆 ВЫБЕРИ СУНДУК СВЕРХУ!" : (lockedCtrl ? "🌀 СЛЕДИ ЗА СУНДУКАМИ..." : ("🎩 СПРЯТАТЬ КРИСТАЛЛ (₩" + st.bet.toLocaleString("ru-RU") + ")"))) +
        '</button>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎩 КАЗИНО: СУНДУКИ ТЕНЕЙ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-success">Раунд ' + st.round + ' • ×' + st.mult.toFixed(2) + '</span></div>' +
        '<div class="shell-stage">' + chestsHtml + '</div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:12px;padding:7px;">' + st.lastMsg + '</div>' +
        modeRow +
        actionBtns +
      '</div>'
    );
  },

  // ==========================================
  // 4. 🎲 КОСТИ ДРАКОНА (2d6 С АНИМАЦИЕЙ КУБИКОВ)
  // ==========================================
  openDice: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    this.dice.rolling = false;
    this.renderDice();
  },

  setDicePick: function(id) {
    if (this.dice.rolling) return;
    this.dice.pick = id;
    this.renderDice();
  },

  renderDieCubeHtml: function(val, rolling, idAttr) {
    var pipMaps = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    var on = pipMaps[val] || [4];
    var cells = "";
    for (var i = 0; i < 9; i++) {
      cells += '<span class="dice-pip' + (on.indexOf(i) !== -1 ? " on" : "") + '"></span>';
    }
    return '<div id="' + idAttr + '" class="dice-cube' + (rolling ? " rolling" : "") + (val === 6 ? " is-six" : "") + '">' + cells + '</div>';
  },

  rollDice: function() {
    var s = SL.core.state.run, st = this.dice;
    if (!s || st.rolling) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 3);
    st.rolling = true;
    st.lastMsg = "🎲 Кости Дракона катятся по столу...";
    SL.core.state.saveRun();
    this.renderDice();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    var self = this;
    var f1 = 1 + Math.floor(Math.random() * 6);
    var f2 = 1 + Math.floor(Math.random() * 6);

    var iv = this.addTimer(setInterval(function() {
      var c1 = document.getElementById("dc-wrap-1");
      var c2 = document.getElementById("dc-wrap-2");
      if (c1) c1.innerHTML = self.renderDieCubeHtml(1 + Math.floor(Math.random() * 6), true, "dc-die-1");
      if (c2) c2.innerHTML = self.renderDieCubeHtml(1 + Math.floor(Math.random() * 6), true, "dc-die-2");
    }, 85));

    this.addTimer(setTimeout(function() {
      clearInterval(iv);
      st.rolling = false;
      st.d1 = f1;
      st.d2 = f2;
      var sum = f1 + f2;
      var isDouble = (f1 === f2);
      st.history.unshift(sum + (isDouble ? "✦" : ""));
      if (st.history.length > 8) st.history.pop();

      var bDef = self.DICE_BETS.find(function(x) { return x.id === st.pick; }) || self.DICE_BETS[0];
      var won = (st.pick === "under7" && sum < 7) ||
                (st.pick === "over7" && sum > 7) ||
                (st.pick === "exact7" && sum === 7) ||
                (st.pick === "double" && isDouble) ||
                (st.pick === "extreme" && (sum === 2 || sum === 12));

      if (won) {
        var payout = Math.round(st.bet * bDef.mult);
        s.won += payout;
        st.lastMsg = "🔥 ВЫПАЛО " + f1 + " + " + f2 + " = " + sum + "! Победа (×" + bDef.mult + ") → +₩" + payout.toLocaleString("ru-RU") + "!";
        if (SL.core.audio) SL.core.audio.playSfx(bDef.mult >= 5 ? "jackpot" : "coin");
        if (bDef.mult >= 5) SL.ui.toast("🎲 КОСТИ ДРАКОНА ×" + bDef.mult + ": +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
      } else {
        st.lastMsg = "✕ Выпало " + f1 + " + " + f2 + " = " + sum + ". Ставка не сыграла.";
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      }

      SL.core.state.saveRun();
      self.renderDice();
      SL.ui.render();
    }, 950));
  },

  renderDice: function() {
    var s = SL.core.state.run, st = this.dice;
    if (!s) return;
    var sum = st.d1 + st.d2;

    var picksHtml = '<div class="grid-2">' + this.DICE_BETS.slice(0, 4).map(function(b) {
      return '<button class="chip ' + (st.pick === b.id ? "active" : "") + '" style="text-align:center;font-size:11px;padding:7px 4px !important;" ' + (st.rolling ? "disabled" : "") + ' onclick="SL.core.casinoGames151.setDicePick(\'' + b.id + '\')">' + b.lbl + ' <b>×' + b.mult + '</b></button>';
    }).join("") + '</div>' +
    '<button class="chip ' + (st.pick === "extreme" ? "active" : "") + '" style="width:100%;text-align:center;font-size:11.5px;padding:7px !important;border-color:#f59e0b;" ' + (st.rolling ? "disabled" : "") + ' onclick="SL.core.casinoGames151.setDicePick(\'extreme\')">🐉 2 (1+1) или 12 (6+6) — <b>×16.0</b></button>';

    var histHtml = st.history.map(function(h) {
      return '<span class="cas-hist-dot" style="background:#7c2d12;">' + h + '</span>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🎲 КАЗИНО: КОСТИ ДРАКОНА 2d6 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-accent">Сумма: <b>' + (st.rolling ? "?" : sum) + '</b></span></div>' +
        (histHtml ? '<div class="cas-hist-row">' + histHtml + '</div>' : '') +
        '<div class="dice-tray">' +
          '<div id="dc-wrap-1">' + this.renderDieCubeHtml(st.d1, st.rolling, "dc-die-1") + '</div>' +
          '<div id="dc-wrap-2">' + this.renderDieCubeHtml(st.d2, st.rolling, "dc-die-2") + '</div>' +
        '</div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:12px;padding:7px;">' + st.lastMsg + '</div>' +
        picksHtml +
        this.renderBetChips("dice", st.bet, st.rolling) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (st.rolling ? "disabled" : "") + ' onclick="SL.core.casinoGames151.rollDice()">🎲 БРОСИТЬ КОСТИ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ЭТАПА 2 (v1.5.1) В VIP-ЗАЛ КАЗИНО
// ==========================================
(function() {
  SL.core.casinoGames151.injectStyles();

  // Переключаем старую кнопку Скачек на Скачки 2.0 (18 монстров!)
  if (SL.core.casinoExtra143) {
    SL.core.casinoExtra143.openDerby = function() {
      return SL.core.casinoGames151.openDerby2();
    };
  }

  if (SL.core.casinoPlus) {
    var origStop151 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop151) origStop151.call(this);
      SL.core.casinoGames151.stopAllTimers();
    };

    var origVip151 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip151.call(this);
      html = html
        .replace("6 ИНТЕРАКТИВНЫХ ИГР • ∞ БЕЗ ЛИМИТА", "9 ИНТЕРАКТИВНЫХ ИГР • ∞ БЕЗ ЛИМИТА")
        .replace("4 твари подземелья • коэффициенты ×2.1 – ×7.2", "18 видов монстров • погода и абилки • ×1.85–×8.5")
        .replace('style="grid-column:1/-1;border-color:#34d399;', 'style="border-color:#34d399;');

      var newTiles =
        '<button class="cas-vip-tile" style="border-color:#a855f7;background:linear-gradient(155deg,rgba(68,16,96,0.94),rgba(14,14,38,0.98));" onclick="SL.core.casinoGames151.openPlinko()">' +
          '<span style="font-size:20px;">🔮</span><b>Плинко Маны</b><span style="font-size:10.5px;color:#e9d5ff;">Физика отскоков • до ×20</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="border-color:#f59e0b;background:linear-gradient(155deg,rgba(92,48,12,0.94),rgba(20,14,34,0.98));" onclick="SL.core.casinoGames151.openShells()">' +
          '<span style="font-size:20px;">🎩</span><b>Сундуки Теней</b><span style="font-size:10.5px;color:#fde68a;">Напёрстки 3/4 • до ×45</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="border-color:#fb7185;background:linear-gradient(155deg,rgba(102,16,32,0.94),rgba(22,12,30,0.98));" onclick="SL.core.casinoGames151.openDice()">' +
          '<span style="font-size:20px;">🎲</span><b>Кости Дракона</b><span style="font-size:10.5px;color:#fecdd3;">Бросок 2d6 • до ×16</span>' +
        '</button>';

      var lastDiv = html.lastIndexOf("</div>");
      if (lastDiv !== -1) {
        html = html.slice(0, lastDiv) + newTiles + html.slice(lastDiv);
      }
      return html;
    };
  }

  // Версия v1.5.1 (Этап 2/4)
  if (SL.core && SL.core.state) {
    var origMig151 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig151.call(this, raw);
      if (s) s.version = "1.5.1";
      return s;
    };
    SL.core.state.VERSION = "1.5.1";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle151 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle151.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.5.1 (Этап 2/4) • 18 Монстров в Скачках, Плинко Маны, Сундуки Теней и Кости Дракона"
      );
    };
  }
})();
