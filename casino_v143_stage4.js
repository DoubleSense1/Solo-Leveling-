window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 4 (v1.4.3): НОВЫЕ ИГРЫ КАЗИНО (🏗️ ПОСТРОЙ ДОМИК, 🎲 БОЛЬШЕ/МЕНЬШЕ, 🐎 СКАЧКИ МОНСТРОВ)
// ==========================================
SL.core.casinoExtra143 = {
  _towerTimer: null,
  _derbyTimer: null,

  // 1. 🏗️ ПОСТРОЙ ДОМИК (TOWER STACKER)
  tower: {
    bet: 100000,
    active: false,
    over: false,
    floors: [],       // [{ left, width, color, perfect }]
    curLeft: 10,
    curWidth: 54,
    dir: 1,
    speed: 1.45,
    perfectStreak: 0,
    mult: 1.0,
    lastMsg: ""
  },

  TOWER_MULTS: [1.0, 1.18, 1.42, 1.75, 2.15, 2.70, 3.40, 4.30, 5.50, 7.00, 9.00, 11.50, 14.50],
  TOWER_COLORS: ["#38bdf8", "#818cf8", "#a78bfa", "#c084fc", "#f472b6", "#fb7185", "#fb923c", "#facc15", "#4ade80", "#2dd4bf"],

  // 2. 🎲 БОЛЬШЕ / МЕНЬШЕ (HI-LO КАРТЫ)
  hilo: {
    bet: 100000,
    active: false,
    curCard: null,    // { val: 2..14, lbl, suit, red }
    history: [],
    streak: 0,
    mult: 1.0,
    lastMsg: ""
  },

  // 3. 🐎 СКАЧКИ МОНСТРОВ ВРАТ (MONSTER DERBY)
  derby: {
    bet: 100000,
    pick: 0,
    running: false,
    racers: [
      { id: 0, ico: "🐺", name: "Стальной Ликан",     odds: 2.1, baseSpd: 3.05, burstCh: 0.14, burstAdd: 2.8, color: "#38bdf8" },
      { id: 1, ico: "🕷️", name: "Пещерный Паук",      odds: 3.0, baseSpd: 2.75, burstCh: 0.22, burstAdd: 3.6, color: "#a78bfa" },
      { id: 2, ico: "👹", name: "Высший Орк-Берсерк", odds: 4.6, baseSpd: 2.50, burstCh: 0.24, burstAdd: 4.5, color: "#fb7185" },
      { id: 3, ico: "🐜", name: "Муравей Чеджу",      odds: 7.2, baseSpd: 2.25, burstCh: 0.26, burstAdd: 5.8, color: "#facc15" }
    ],
    pos: [0, 0, 0, 0],
    winner: -1,
    lastMsg: ""
  },

  stopAllTimers: function() {
    if (this._towerTimer) { clearInterval(this._towerTimer); this._towerTimer = null; }
    if (this._derbyTimer) { clearInterval(this._derbyTimer); this._derbyTimer = null; }
    this.derby.running = false;
  },

  setBet: function(gameKey, amount) {
    if (gameKey === "tower" && !this.tower.active) { this.tower.bet = amount; this.renderTowerModal(); }
    else if (gameKey === "hilo" && !this.hilo.active) { this.hilo.bet = amount; this.renderHiLoModal(); }
    else if (gameKey === "derby" && !this.derby.running) { this.derby.bet = amount; this.renderDerbyModal(); }
  },

  renderBetChips: function(gameKey, curBet, disabled) {
    var bets = [25000, 100000, 500000, 2000000];
    return '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М ₩") : ((b / 1000) + "к ₩");
      return '<button class="chip ' + (curBet === b ? "active" : "") + '" style="text-align:center;padding:6px 2px !important;font-size:11px !important;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.casinoExtra143.setBet(\'' + gameKey + '\',' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';
  },

  // ==========================================
  // ИГРА 5: 🏗️ ПОСТРОЙ ДОМИК (TOWER STACKER)
  // ==========================================
  openTower: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.tower.active = false;
    this.tower.over = false;
    this.tower.floors = [{ left: 23, width: 54, color: "#64748b", perfect: false }];
    this.tower.curLeft = 23;
    this.tower.curWidth = 54;
    this.tower.mult = 1.0;
    this.tower.perfectStreak = 0;
    this.tower.lastMsg = "Ставь этажи ровно друг на друга! Чем выше домик — тем больше множитель.";
    this.renderTowerModal();
  },

  startTower: function() {
    var s = SL.core.state.run, st = this.tower;
    if (!s || st.active) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.active = true;
    st.over = false;
    st.floors = [{ left: 23, width: 54, color: "#475569", perfect: false }];
    st.curWidth = 54;
    st.curLeft = 4;
    st.dir = 1;
    st.speed = 1.55;
    st.perfectStreak = 0;
    st.mult = 1.0;
    st.lastMsg = "🏗️ Стройка началась! Жми «Поставить этаж» в нужный момент!";
    SL.core.state.saveRun();
    this.renderTowerModal();
    this.startTowerLoop();
  },

  startTowerLoop: function() {
    var self = this;
    if (this._towerTimer) clearInterval(this._towerTimer);
    this._towerTimer = setInterval(function() {
      var st = self.tower;
      if (!st.active) { clearInterval(self._towerTimer); self._towerTimer = null; return; }
      st.curLeft += st.dir * st.speed;
      var maxLeft = 100 - st.curWidth;
      if (st.curLeft >= maxLeft) { st.curLeft = maxLeft; st.dir = -1; }
      else if (st.curLeft <= 0) { st.curLeft = 0; st.dir = 1; }
      var el = document.getElementById("tw-moving-block");
      if (el) el.style.left = st.curLeft.toFixed(2) + "%";
    }, 28);
  },

  dropTowerBlock: function() {
    var s = SL.core.state.run, st = this.tower;
    if (!s || !st.active) return;
    var prev = st.floors[st.floors.length - 1];
    var diff = Math.abs(st.curLeft - prev.left);
    var floorNum = st.floors.length; // 1, 2, 3...
    var color = this.TOWER_COLORS[(floorNum - 1) % this.TOWER_COLORS.length];

    if (diff <= 3.0) {
      // Идеальное совпадение!
      st.perfectStreak += 1;
      var newW = Math.min(54, prev.width + 2);
      var newL = Math.max(0, Math.min(100 - newW, prev.left - (newW - prev.width) / 2));
      st.floors.push({ left: newL, width: newW, color: color, perfect: true });
      st.curWidth = newW;
      st.lastMsg = "✨ ИДЕАЛЬНЫЙ ЭТАЖ #" + floorNum + "! (Комбо ×" + st.perfectStreak + ", +0.15 к множителю!)";
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    } else {
      var overlapL = Math.max(st.curLeft, prev.left);
      var overlapR = Math.min(st.curLeft + st.curWidth, prev.left + prev.width);
      var overlapW = overlapR - overlapL;
      if (overlapW < 7) {
        // Дом рухнул!
        st.active = false;
        st.over = true;
        this.stopAllTimers();
        st.lastMsg = "💥 ОБРУШЕНИЕ на этаже #" + floorNum + "! Ставка ₩" + st.bet.toLocaleString("ru-RU") + " сгорела.";
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
        SL.core.state.saveRun();
        this.renderTowerModal();
        SL.ui.render();
        return;
      }
      st.perfectStreak = 0;
      st.floors.push({ left: overlapL, width: overlapW, color: color, perfect: false });
      st.curWidth = overlapW;
      st.lastMsg = "🧱 Этаж #" + floorNum + " поставлен! (Ширина: " + Math.round(overlapW) + "%) — забери или строй выше!";
      if (SL.core.audio) SL.core.audio.playSfx("coin");
    }

    var built = st.floors.length - 1;
    var baseM = this.TOWER_MULTS[Math.min(this.TOWER_MULTS.length - 1, built)] || (14.5 + (built - 12) * 2.5);
    st.mult = Number((baseM + st.perfectStreak * 0.15).toFixed(2));
    st.speed = Math.min(4.4, 1.55 + built * 0.24);
    st.curLeft = (built % 2 === 0) ? 2 : Math.max(0, 98 - st.curWidth);
    st.dir = (built % 2 === 0) ? 1 : -1;

    // Авто-победа на вершине 12-го этажа (небоскрёб завершён!)
    if (built >= 12) {
      this.cashoutTower();
      return;
    }

    this.renderTowerModal();
  },

  cashoutTower: function() {
    var s = SL.core.state.run, st = this.tower;
    if (!s || !st.active || st.floors.length <= 1) return;
    st.active = false;
    this.stopAllTimers();
    var built = st.floors.length - 1;
    var payout = Math.round(st.bet * st.mult);
    s.won += payout;
    st.lastMsg = "🏙️ ДОМ ПОСТРОЕН (" + built + " эт. • ×" + st.mult.toFixed(2) + ")! Выигрыш +₩" + payout.toLocaleString("ru-RU") + "!";
    if (SL.core.audio) SL.core.audio.playSfx(built >= 6 ? "jackpot" : "victory");
    SL.ui.toast("🏗️ Дом построен (" + built + " эт.): +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderTowerModal();
    SL.ui.render();
  },

  renderTowerModal: function() {
    var s = SL.core.state.run, st = this.tower;
    if (!s) return;
    var built = Math.max(0, st.floors.length - 1);
    var potWin = Math.round(st.bet * st.mult);

    // Показываем верхние 8 этажей, чтобы башня всегда помещалась на экране телефона
    var visibleFloors = st.floors.slice(-8);
    var floorsHtml = visibleFloors.map(function(fl, i) {
      var realIdx = st.floors.length - visibleFloors.length + i;
      var bottomPx = i * 20;
      var glow = fl.perfect ? "box-shadow:0 0 12px #fde047;border:1.5px solid #fde047;" : "border:1px solid rgba(255,255,255,0.28);";
      return '<div style="position:absolute;bottom:' + bottomPx + 'px;left:' + fl.left.toFixed(2) + '%;width:' + fl.width.toFixed(2) + '%;height:19px;border-radius:4px;background:' + fl.color + ';' + glow + 'display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:900;color:#0f172a;">' +
        (realIdx === 0 ? "ФУНДАМЕНТ" : ("ЭТ. " + realIdx)) +
      '</div>';
    }).join("");

    var movingHtml = st.active
      ? '<div id="tw-moving-block" style="position:absolute;bottom:' + (visibleFloors.length * 20 + 6) + 'px;left:' + st.curLeft.toFixed(2) + '%;width:' + st.curWidth.toFixed(2) + '%;height:19px;border-radius:4px;background:linear-gradient(90deg,#fde047,#fb923c);border:1.5px solid #fffbeb;box-shadow:0 0 14px rgba(250,204,21,0.75);display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:900;color:#0f172a;">🏗️ #' + (built + 1) + '</div>'
      : '';

    var stageHtml =
      '<div style="position:relative;height:202px;border-radius:12px;overflow:hidden;border:1.5px solid rgba(56,189,248,0.45);background:linear-gradient(180deg,#020617 0%,#0f172a 65%,#1e293b 100%);">' +
        '<div style="position:absolute;top:6px;left:8px;font-size:10.5px;color:#94a3b8;">Этажей: <b style="color:#fde047;">' + built + '/12</b></div>' +
        '<div style="position:absolute;top:6px;right:8px;font-size:11px;color:#6ee7b7;font-weight:900;">×' + st.mult.toFixed(2) + '</div>' +
        floorsHtml + movingHtml +
      '</div>';

    var controls = !st.active
      ? this.renderBetChips("tower", st.bet, false) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" onclick="SL.core.casinoExtra143.startTower()">🏗️ НАЧАТЬ СТРОЙКУ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>'
      : '<button class="btn btn-primary" style="min-height:56px;font-size:16px;font-weight:900;" onclick="SL.core.casinoExtra143.dropTowerBlock()">🧱 ПОСТАВИТЬ ЭТАЖ #' + (built + 1) + '!</button>' +
        '<button class="btn btn-gold" style="min-height:44px;font-size:13px;" ' + (built < 1 ? "disabled" : "") + ' onclick="SL.core.casinoExtra143.cashoutTower()">💰 ЗАБРАТЬ ₩' + potWin.toLocaleString("ru-RU") + ' (×' + st.mult.toFixed(2) + ')</button>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🏗️ КАЗИНО: ПОСТРОЙ ДОМИК ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">12 этажей → до ×14.5</span></div>' +
        stageHtml +
        (st.lastMsg ? '<div class="card" style="text-align:center;font-weight:800;font-size:12px;padding:7px;">' + st.lastMsg + '</div>' : '') +
        controls +
      '</div>'
    );
  },

  // ==========================================
  // ИГРА 6: 🎲 БОЛЬШЕ / МЕНЬШЕ (HI-LO КАРТЫ)
  // ==========================================
  drawHiLoCard: function() {
    var vals = [2,3,4,5,6,7,8,9,10,11,12,13,14];
    var lbls = { 11: "J", 12: "Q", 13: "K", 14: "A" };
    var suits = [
      { s: "♠", red: false }, { s: "♣", red: false },
      { s: "♥", red: true },  { s: "♦", red: true }
    ];
    var v = vals[Math.floor(Math.random() * vals.length)];
    var su = suits[Math.floor(Math.random() * suits.length)];
    return { val: v, lbl: lbls[v] || String(v), suit: su.s, red: su.red };
  },

  getHiLoOdds: function(val) {
    var higherCnt = Math.max(0, 14 - val);
    var lowerCnt = Math.max(0, val - 2);
    return {
      hi: higherCnt > 0 ? Number(Math.max(1.06, (12 / higherCnt) * 0.94).toFixed(2)) : 0,
      lo: lowerCnt > 0 ? Number(Math.max(1.06, (12 / lowerCnt) * 0.94).toFixed(2)) : 0
    };
  },

  openHiLo: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.hilo.active = false;
    this.hilo.curCard = this.drawHiLoCard();
    this.hilo.history = [];
    this.hilo.streak = 0;
    this.hilo.mult = 1.0;
    this.hilo.lastMsg = "Угадай, будет ли следующая карта выше или ниже текущей!";
    this.renderHiLoModal();
  },

  startHiLo: function() {
    var s = SL.core.state.run, st = this.hilo;
    if (!s || st.active) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 3);
    st.active = true;
    st.curCard = this.drawHiLoCard();
    st.history = [st.curCard];
    st.streak = 0;
    st.mult = 1.0;
    st.lastMsg = "Карта на столе: " + st.curCard.lbl + st.curCard.suit + ". Следующая выше или ниже?";
    SL.core.state.saveRun();
    this.renderHiLoModal();
  },

  guessHiLo: function(pick) {
    var s = SL.core.state.run, st = this.hilo;
    if (!s || !st.active || !st.curCard) return;
    var odds = this.getHiLoOdds(st.curCard.val);
    var chosenOdd = pick === "hi" ? odds.hi : odds.lo;
    if (!chosenOdd) return;

    var next = this.drawHiLoCard();
    st.history.push(next);
    if (st.history.length > 7) st.history.shift();

    if (next.val === st.curCard.val) {
      st.curCard = next;
      st.lastMsg = "🤝 НИЧЬЯ (" + next.lbl + next.suit + ")! Серия сохранена — выбирай снова!";
      if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      this.renderHiLoModal();
      return;
    }

    var won = (pick === "hi" && next.val > st.curCard.val) || (pick === "lo" && next.val < st.curCard.val);
    st.curCard = next;

    if (won) {
      st.streak += 1;
      st.mult = Number(Math.min(50, st.mult * chosenOdd).toFixed(2));
      st.lastMsg = "✔ ВЕРНО! Вышла " + next.lbl + next.suit + " → Множитель ×" + st.mult.toFixed(2) + "!";
      if (SL.core.audio) SL.core.audio.playSfx(st.mult >= 4 ? "jackpot" : "coin");
    } else {
      st.active = false;
      st.lastMsg = "💀 МИМО! Вышла " + next.lbl + next.suit + ". Ставка ₩" + st.bet.toLocaleString("ru-RU") + " сгорела.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      SL.core.state.saveRun();
      SL.ui.render();
    }
    this.renderHiLoModal();
  },

  cashoutHiLo: function() {
    var s = SL.core.state.run, st = this.hilo;
    if (!s || !st.active || st.streak < 1) return;
    st.active = false;
    var payout = Math.round(st.bet * st.mult);
    s.won += payout;
    st.lastMsg = "💰 ЗАБРАНО! Серия " + st.streak + " (×" + st.mult.toFixed(2) + ") → +₩" + payout.toLocaleString("ru-RU") + "!";
    if (SL.core.audio) SL.core.audio.playSfx("victory");
    SL.ui.toast("🎲 Больше/Меньше: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderHiLoModal();
    SL.ui.render();
  },

  renderHiLoModal: function() {
    var s = SL.core.state.run, st = this.hilo;
    if (!s) return;
    var c = st.curCard || { val: 7, lbl: "7", suit: "♠", red: false };
    var odds = this.getHiLoOdds(c.val);
    var potWin = Math.round(st.bet * st.mult);

    var histHtml = st.history.map(function(h) {
      return '<span class="pill" style="font-size:11px;color:' + (h.red ? "#fb7185" : "#e2e8f0") + ';">' + h.lbl + h.suit + '</span>';
    }).join(" ");

    var cardBox =
      '<div style="display:flex;justify-content:center;padding:10px 0;">' +
        '<div style="width:94px;height:128px;border-radius:12px;background:#f8fafc;color:' + (c.red ? "#dc2626" : "#0f172a") + ';border:3px solid #fde047;box-shadow:0 8px 24px rgba(0,0,0,0.6);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;">' +
          '<div style="font-size:34px;line-height:1;">' + c.lbl + '</div>' +
          '<div style="font-size:32px;line-height:1.1;">' + c.suit + '</div>' +
        '</div>' +
      '</div>';

    var controls = !st.active
      ? this.renderBetChips("hilo", st.bet, false) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" onclick="SL.core.casinoExtra143.startHiLo()">🎴 РАЗДАТЬ КАРТУ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>'
      : '<div class="grid-2">' +
          '<button class="btn btn-primary" style="min-height:52px;font-size:13.5px;" ' + (!odds.hi ? "disabled" : "") + ' onclick="SL.core.casinoExtra143.guessHiLo(\'hi\')">⬆ БОЛЬШЕ<br><span style="font-size:11px;">×' + (odds.hi || "—") + '</span></button>' +
          '<button class="btn btn-danger" style="min-height:52px;font-size:13.5px;" ' + (!odds.lo ? "disabled" : "") + ' onclick="SL.core.casinoExtra143.guessHiLo(\'lo\')">⬇ МЕНЬШЕ<br><span style="font-size:11px;">×' + (odds.lo || "—") + '</span></button>' +
        '</div>' +
        '<button class="btn btn-gold" style="min-height:44px;font-size:13px;" ' + (st.streak < 1 ? "disabled" : "") + ' onclick="SL.core.casinoExtra143.cashoutHiLo()">💰 ЗАБРАТЬ ₩' + potWin.toLocaleString("ru-RU") + ' (×' + st.mult.toFixed(2) + ')</button>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎲 КАЗИНО: БОЛЬШЕ / МЕНЬШЕ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-success">Серия: ' + st.streak + ' • ×' + st.mult.toFixed(2) + '</span></div>' +
        cardBox +
        (histHtml ? '<div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap;">' + histHtml + '</div>' : '') +
        (st.lastMsg ? '<div class="card" style="text-align:center;font-weight:800;font-size:12px;padding:7px;">' + st.lastMsg + '</div>' : '') +
        controls +
      '</div>'
    );
  },

  // ==========================================
  // ИГРА 7: 🐎 СКАЧКИ МОНСТРОВ ВРАТ (MONSTER DERBY)
  // ==========================================
  openDerby: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.derby.running = false;
    this.derby.pos = [0, 0, 0, 0];
    this.derby.winner = -1;
    this.derby.lastMsg = "Выбери монстра подземелья и поставь на забег!";
    this.renderDerbyModal();
  },

  pickDerbyRacer: function(idx) {
    if (this.derby.running) return;
    this.derby.pick = idx;
    this.renderDerbyModal();
  },

  startDerby: function() {
    var s = SL.core.state.run, st = this.derby;
    if (!s || st.running) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }
    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.running = true;
    st.pos = [0, 0, 0, 0];
    st.winner = -1;
    st.lastMsg = "🏁 ЗАБЕГ НАЧАЛСЯ! Монстры рванули к финишу!";
    SL.core.state.saveRun();
    this.renderDerbyModal();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    var self = this;
    this._derbyTimer = setInterval(function() {
      if (!st.running) { clearInterval(self._derbyTimer); self._derbyTimer = null; return; }
      var finIdx = -1, maxP = 0;
      for (var i = 0; i < st.racers.length; i++) {
        var r = st.racers[i];
        var step = r.baseSpd * (0.45 + Math.random() * 1.15);
        if (Math.random() < r.burstCh) step += Math.random() * r.burstAdd;
        if (Math.random() < 0.08) step *= 0.25; // споткнулся!
        st.pos[i] = Math.min(100, st.pos[i] + step);
        var bar = document.getElementById("derby-bar-" + i);
        var tok = document.getElementById("derby-tok-" + i);
        if (bar) bar.style.width = st.pos[i].toFixed(1) + "%";
        if (tok) tok.style.left = Math.min(90, st.pos[i]).toFixed(1) + "%";
        if (st.pos[i] >= 100 && st.pos[i] > maxP) { maxP = st.pos[i]; finIdx = i; }
      }
      if (finIdx !== -1) {
        st.running = false;
        st.winner = finIdx;
        clearInterval(self._derbyTimer);
        self._derbyTimer = null;
        var winR = st.racers[finIdx];
        if (finIdx === st.pick) {
          var payout = Math.round(st.bet * winR.odds);
          s.won += payout;
          st.lastMsg = "🏆 ПОБЕДИЛ " + winR.ico + " " + winR.name.toUpperCase() + "! Выигрыш +₩" + payout.toLocaleString("ru-RU") + " (×" + winR.odds + ")!";
          if (SL.core.audio) SL.core.audio.playSfx(winR.odds >= 4 ? "jackpot" : "victory");
          SL.ui.toast("🐎 Ставка сыграла: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
        } else {
          st.lastMsg = "🏁 Победил " + winR.ico + " " + winR.name + ". Твой монстр отстал — ставка сгорела.";
          if (SL.core.audio) SL.core.audio.playSfx("ui_error");
        }
        SL.core.state.saveRun();
        self.renderDerbyModal();
        SL.ui.render();
      }
    }, 75);
  },

  renderDerbyModal: function() {
    var s = SL.core.state.run, st = this.derby;
    if (!s) return;

    var lanesHtml = st.racers.map(function(r, idx) {
      var isPick = st.pick === idx;
      var isWin = st.winner === idx;
      var p = st.pos[idx] || 0;
      return '<div class="card" style="padding:7px 9px;cursor:pointer;border-color:' + (isWin ? "#fde047" : (isPick ? r.color : "rgba(148,163,184,0.22)")) + ';background:' + (isPick ? "rgba(56,189,248,0.10)" : "") + ';" onclick="SL.core.casinoExtra143.pickDerbyRacer(' + idx + ')">' +
        '<div class="row-between" style="font-size:11.5px;margin-bottom:4px;">' +
          '<span>' + (isPick ? "🎯 " : "") + '<b>' + r.ico + ' ' + r.name + '</b></span>' +
          '<span class="pill ' + (isWin ? "pill-gold" : "") + '">×' + r.odds + '</span>' +
        '</div>' +
        '<div style="position:relative;height:18px;border-radius:9px;background:#0b1120;border:1px solid rgba(148,163,184,0.2);overflow:hidden;">' +
          '<div id="derby-bar-' + idx + '" style="height:100%;width:' + p.toFixed(1) + '%;background:' + r.color + ';opacity:0.45;"></div>' +
          '<div id="derby-tok-' + idx + '" style="position:absolute;top:-1px;left:' + Math.min(90, p).toFixed(1) + '%;font-size:14px;">' + r.ico + '</div>' +
          '<div style="position:absolute;right:4px;top:0;font-size:11px;opacity:0.7;">🏁</div>' +
        '</div>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🐎 КАЗИНО: СКАЧКИ МОНСТРОВ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Ставка: ' + st.racers[st.pick].ico + ' ×' + st.racers[st.pick].odds + '</span></div>' +
        '<div class="stack" style="gap:5px;">' + lanesHtml + '</div>' +
        (st.lastMsg ? '<div class="card" style="text-align:center;font-weight:800;font-size:12px;padding:7px;">' + st.lastMsg + '</div>' : '') +
        this.renderBetChips("derby", st.bet, st.running) +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (st.running ? "disabled" : "") + ' onclick="SL.core.casinoExtra143.startDerby()">🏁 ЗАПУСТИТЬ ЗАБЕГ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ 3 НОВЫХ ИГР В VIP-ЗАЛ КАЗИНО + ВЕРСИЯ v1.4.3
// ==========================================
(function() {
  if (SL.core.casinoPlus) {
    var origStop143 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop143) origStop143.call(this);
      SL.core.casinoExtra143.stopAllTimers();
    };

    var origVip143 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip143.call(this);
      html = html.replace("4 НОВЫЕ ИГРЫ С АНИМАЦИЕЙ", "6 ИНТЕРАКТИВНЫХ ИГР • ∞ БЕЗ ЛИМИТА");
      var extraTiles =
        '<button class="cas-vip-tile" style="border-color:#facc15;background:linear-gradient(155deg,rgba(85,55,10,0.94),rgba(18,16,36,0.98));" onclick="SL.core.casinoExtra143.openTower()">' +
          '<span style="font-size:20px;">🏗️</span><b>Построй Домик</b><span style="font-size:10.5px;color:#fef08a;">Башня 12 эт. • до ×14.5</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="border-color:#c084fc;background:linear-gradient(155deg,rgba(62,18,92,0.94),rgba(18,14,34,0.98));" onclick="SL.core.casinoExtra143.openHiLo()">' +
          '<span style="font-size:20px;">🎲</span><b>Больше / Меньше</b><span style="font-size:10.5px;color:#e9d5ff;">Серия карт • до ×50</span>' +
        '</button>' +
        '<button class="cas-vip-tile" style="grid-column:1/-1;border-color:#34d399;background:linear-gradient(155deg,rgba(8,64,54,0.94),rgba(14,18,36,0.98));" onclick="SL.core.casinoExtra143.openDerby()">' +
          '<span style="font-size:20px;">🐎</span><b>Скачки Монстров Врат</b><span style="font-size:10.5px;color:#a7f3d0;">4 твари подземелья • коэффициенты ×2.1 – ×7.2</span>' +
        '</button>';
      var lastDiv = html.lastIndexOf("</div>");
      if (lastDiv !== -1) {
        html = html.slice(0, lastDiv) + extraTiles + html.slice(lastDiv);
      }
      return html;
    };
  }

  // Версия v1.4.3 (Этап 4/5)
  if (SL.core && SL.core.state) {
    var origMig143 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig143.call(this, raw);
      if (s) s.version = "1.4.3";
      return s;
    };
    SL.core.state.VERSION = "1.4.3";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle143 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle143.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.4.3 (Этап 4/5) • Цены Золота ×6, Баланс, Фикс Колеса и 3 Новые Игры Казино"
      );
    };
  }
})();
