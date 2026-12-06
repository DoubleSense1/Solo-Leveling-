window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 3 • ЭТАП 3Б (v1.6.5): ТЕХАССКИЙ ХОЛДЕМ PRO
// 1. 🏆 Режим Турнира Sit & Go на выбывание (5 игроков, рост блайндов, призы 1-е ×3.5 + 80🪙 / 2-е ×1.2)
// 2. 💎 Лимит Хайроллер (500к/1М, бай-ин 40М ₩)
// 3. 😤 Эмоции, Тильт и Живые Реплики соперников за столом (Speech Bubbles на Canvas)
// 4. 🃏 Анимация раздачи карт из колоды + сгребание банка из 14 фишек и конфетти
// 5. 📊 Оценка шансов Win% и подсказка Дро / Аутов (Флеш-дро, Стрит-дро, Гатшот)
// ==========================================
(function() {
  var P = SL.core.holdem164;
  if (!P) return;

  // Добавляем 4-й лимит стола: Хайроллер!
  if (P.BUYIN_PRESETS.length < 4) {
    P.BUYIN_PRESETS.push({ id: "whale", lbl: "Хайроллер (500к/1М)", sb: 500000, bb: 1000000, buyin: 40000000 });
  }

  // Новые поля состояния Hold'em PRO
  P.st.gameMode = "cash";   // "cash" | "sng"
  P.st.sngBuyin = 0;
  P.st.sngHandNum = 0;
  P.st.sngBlindLv = 0;
  P.st.sngFinished = false;
  P.st.sngPlace = 0;
  P.st.bubbles = [];        // [{ seat, text, col, life }]
  P.st.cachedEquity = null; // { sig, winPct, draws }

  P.SNG_BLIND_MULTS = [1, 1.5, 2, 3, 5, 8, 12];

  P.NPC_QUIPS_165 = {
    raise:   ["Поднимаю! Слабо?", "Пора поднять ставки!", "Рейз! Посмотрим, кто смелый.", "Давлю банком!"],
    bluff:   ["У меня натс, сбрасывай 😏", "Уверен, что хочешь коллить?", "Всё под контролем...", "Рискнём!"],
    allin:   ["ВА-БАНК! Всё или ничего!", "ALL-IN! Проверяй!", "Ставлю всё на эту руку!"],
    call:    ["Уравняю, глянем карты.", "Не верю твоему блефу!", "Колл — покажи, что там."],
    fold:    ["Пас, не стоит риска.", "Забирай, в другой раз.", "Слишком дорого..."],
    tilt:    ["Да как так?! Поднимаю! 😡", "Хватит меня переезжать!", "Сейчас отыграюсь!"],
    win:     ["Ха! Забираю весь банк!", "Чистая победа!", "Фишки мои! 💰"],
    lose:    ["Чёрт, на ривере переехал! 😡", "Невероятно... вот же повезло!", "Ладно, запомню это."]
  };

  P.MOOD_ICO_165 = {
    calm: "",
    smirk: "😏",
    tilt: "😡",
    sweat: "😰",
    happy: "😎"
  };

  P.setGameMode = function(mode) {
    if (this.st.seated) return;
    this.st.gameMode = mode === "sng" ? "sng" : "cash";
    this.renderUI();
  };

  P.sayNpc = function(p, kind) {
    if (!p || p.isHuman) return;
    var arr = this.NPC_QUIPS_165[kind] || this.NPC_QUIPS_165.call;
    var txt = arr[Math.floor(Math.random() * arr.length)];
    this.st.bubbles = this.st.bubbles.filter(function(b) { return b.seat !== p.seat; });
    this.st.bubbles.push({ seat: p.seat, text: txt, col: p.col || "#38bdf8", life: 2.1 });
  };

  // === АНИМАЦИЯ ПОЛЁТА КАРТ ИЗ КОЛОДЫ (160, 44) И СГРЕБАНИЯ БАНКА ===
  P.spawnDealCard = function(tx, ty, delaySec, faceUp, cardObj) {
    this.st.flyingCards.push({
      x: 160, y: 44, tx: tx, ty: ty,
      delay: delaySec || 0, prog: 0,
      faceUp: !!faceUp, card: cardObj || null
    });
  };

  P.spawnPotSweep = function(winSeat) {
    var sc = this.getSeatCoords(winSeat);
    var cols = ["#fde047", "#f59e0b", "#38bdf8", "#4ade80", "#e879f9"];
    for (var i = 0; i < 14; i++) {
      this.st.flyingChips.push({
        x: 160 + (Math.random() - 0.5) * 28,
        y: 86 + (Math.random() - 0.5) * 14,
        tx: sc.x + (Math.random() - 0.5) * 16,
        ty: sc.y + (Math.random() - 0.5) * 12,
        prog: -i * 0.055,
        col: cols[i % cols.length]
      });
    }
    for (var k = 0; k < 22; k++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 28 + Math.random() * 64;
      this.st.sparkles.push({
        x: sc.x, y: sc.y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24,
        sz: 2.2 + Math.random() * 2.8,
        col: k % 2 === 0 ? "#fde047" : "#4ade80",
        life: 0.95 + Math.random() * 0.4
      });
    }
  };

  // === РАСШИРЕННАЯ ОЦЕНКА ШАНСОВ (WIN%) И ПОДСКАЗКА ДРО / АУТОВ ===
  P.detectDraws = function(hand, board) {
    if (!hand || hand.length !== 2 || !board || board.length < 3 || board.length >= 5) return [];
    var all = hand.concat(board);
    var draws = [];

    // 1. Флеш-дро (4 карты одной масти из 5–6 карт)
    var suitCnt = [0, 0, 0, 0];
    all.forEach(function(c) { suitCnt[c.sid] += 1; });
    var hasFlush = suitCnt.some(function(n) { return n >= 5; });
    if (!hasFlush && suitCnt.some(function(n) { return n === 4; })) {
      draws.push("♠ Флеш-дро (9 аутов)");
    }

    // 2. Стрит-дро (Двусторонний 8 аутов / Гатшот 4 аута)
    var vals = [];
    all.forEach(function(c) {
      if (vals.indexOf(c.v) === -1) vals.push(c.v);
      if (c.v === 14 && vals.indexOf(1) === -1) vals.push(1);
    });
    vals.sort(function(a, b) { return a - b; });
    var hasStr = false;
    for (var s = 1; s <= 10; s++) {
      var c5 = 0;
      for (var d = 0; d < 5; d++) if (vals.indexOf(s + d) !== -1) c5++;
      if (c5 === 5) { hasStr = true; break; }
    }
    if (!hasStr) {
      var openEnded = false, gutshot = false;
      for (var w = 2; w <= 10; w++) {
        if (vals.indexOf(w) !== -1 && vals.indexOf(w + 1) !== -1 && vals.indexOf(w + 2) !== -1 && vals.indexOf(w + 3) !== -1) {
          openEnded = true; break;
        }
      }
      if (openEnded) draws.push("📈 Стрит-дро (8 аутов)");
      else {
        for (var g = 1; g <= 10; g++) {
          var cnt4 = 0;
          for (var j = 0; j < 5; j++) if (vals.indexOf(g + j) !== -1) cnt4++;
          if (cnt4 === 4) { gutshot = true; break; }
        }
        if (gutshot) draws.push("🎯 Гатшот (4 аута)");
      }
    }
    return draws;
  };

  P.analyzePlayerHand = function() {
    var st = this.st, me = st.players[0];
    if (!me || me.folded || me.eliminated || me.hand.length !== 2) return null;
    var oppCnt = Math.max(1, this.getActiveInHand().length - 1);
    var sig = st.stage + "|" + st.board.length + "|" + oppCnt + "|" + me.hand[0].key + "|" + me.hand[1].key;
    if (st.cachedEquity && st.cachedEquity.sig === sig) return st.cachedEquity;

    var draws = this.detectDraws(me.hand, st.board);
    var winPct = 50;

    if (st.board.length === 0) {
      // Быстрая формула силы карманки на префлопе с учётом числа соперников
      var a = me.hand[0], b = me.hand[1];
      var hi = Math.max(a.v, b.v), lo = Math.min(a.v, b.v);
      var raw = (hi + lo) / 28;
      if (a.v === b.v) raw = 0.56 + (hi / 14) * 0.34;
      else {
        if (a.sid === b.sid) raw += 0.06;
        if (hi - lo <= 2) raw += 0.04;
        if (hi === 14 && lo >= 10) raw += 0.14;
      }
      winPct = Math.max(12, Math.min(86, Math.round(raw * 100 - (oppCnt - 1) * 7)));
    } else {
      // Компактный Монте-Карло (65 прогонов — мгновенно и точно!)
      var used = {};
      me.hand.forEach(function(c) { used[c.key] = true; });
      st.board.forEach(function(c) { used[c.key] = true; });
      var pool = this.makeDeck().filter(function(c) { return !used[c.key]; });
      var wins = 0, ties = 0, trials = 65;
      var needB = 5 - st.board.length;

      for (var t = 0; t < trials; t++) {
        // Частичное перемешивание Фишера-Йетса на нужное число карт
        var needTot = needB + oppCnt * 2;
        for (var k = 0; k < needTot; k++) {
          var rIdx = k + Math.floor(Math.random() * (pool.length - k));
          var tmp = pool[k]; pool[k] = pool[rIdx]; pool[rIdx] = tmp;
        }
        var simBoard = st.board.slice();
        for (var bb = 0; bb < needB; bb++) simBoard.push(pool[bb]);
        var mySc = this.evalBest(me.hand.concat(simBoard)).score;
        var beat = false, tied = false;
        for (var o = 0; o < oppCnt; o++) {
          var oSc = this.evalBest([pool[needB + o * 2], pool[needB + o * 2 + 1]].concat(simBoard)).score;
          if (oSc > mySc) { beat = true; break; }
          if (oSc === mySc) tied = true;
        }
        if (!beat) { if (tied) ties += 1; else wins += 1; }
      }
      winPct = Math.max(4, Math.min(99, Math.round(((wins + ties * 0.5) / trials) * 100)));
    }

    st.cachedEquity = { sig: sig, winPct: winPct, draws: draws };
    return st.cachedEquity;
  };

  // === ПЕРЕОПРЕДЕЛЕНИЕ cashOutToWallet С УЧЁТОМ SIT & GO ===
  P.cashOutToWallet = function(silent) {
    var s = SL.core.state.run, st = this.st;
    if (!s || !st.seated || !st.players[0]) return;
    if (st.gameMode === "cash") {
      var back = Math.max(0, Math.round(st.players[0].stack || 0));
      if (back > 0) {
        s.won += back;
        st.players[0].stack = 0;
      }
      if (!silent) SL.ui.toast("💰 Стек ₩" + back.toLocaleString("ru-RU") + " возвращён на баланс!", "gold");
    } else if (!silent && !st.sngFinished) {
      SL.ui.toast("🏳️ Выход из турнира Sit & Go до финала (приз не начислен).", "warn");
    }
    st.seated = false;
    st.stage = "idle";
    st.turnIdx = -1;
    st.bubbles = [];
    st.flyingCards = [];
    this.clearTimersOnly();
    SL.core.state.saveRun();
    if (!silent) SL.ui.render();
  };

  // === ПОСАДКА ЗА СТОЛ (КЭШ ИЛИ ТУРНИР SIT & GO!) ===
  P.sitDown = function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.seated) return;
    var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];

    var isSng = (st.gameMode === "sng");
    var buyin = isSng ? pr.buyin : Math.min(s.won, pr.buyin);
    if (isSng && s.won < pr.buyin) {
      SL.ui.toast("Для турнира Sit & Go нужен полный бай-ин ₩" + pr.buyin.toLocaleString("ru-RU") + "!", "danger");
      return;
    }
    if (!isSng && buyin < pr.bb * 4) {
      SL.ui.toast("Нужно минимум ₩" + (pr.bb * 4).toLocaleString("ru-RU") + " для этого стола!", "danger");
      return;
    }

    s.won -= buyin;
    st.seated = true;
    st.sngBuyin = isSng ? buyin : 0;
    st.sngHandNum = 0;
    st.sngBlindLv = 0;
    st.sngFinished = false;
    st.sngPlace = 0;
    st.sb = pr.sb;
    st.bb = pr.bb;
    st.dealerIdx = Math.floor(Math.random() * 5);
    st.bubbles = [];
    st.flyingCards = [];
    st.cachedEquity = null;

    var npcs = this.NPC_POOL.slice().sort(function() { return Math.random() - 0.5; }).slice(0, 4);
    st.players = [{
      seat: 0, isHuman: true, name: s.name || "Ты", rank: s.rank || "E", ico: "👤",
      style: "human", styleLbl: "Игрок", col: "#4ade80",
      stack: buyin, bet: 0, totalBet: 0, hand: [], folded: false, allIn: false, acted: false, lastAct: "",
      eliminated: false, mood: "calm", tilt: 0
    }];
    npcs.forEach(function(n, i) {
      st.players.push({
        seat: i + 1, isHuman: false, name: n.name, rank: n.rank, ico: n.ico,
        style: n.style, styleLbl: n.styleLbl, col: n.col,
        stack: isSng ? buyin : (Math.round(pr.buyin * (0.85 + Math.random() * 0.45) / 1000) * 1000),
        bet: 0, totalBet: 0, hand: [], folded: false, allIn: false, acted: false, lastAct: "",
        eliminated: false, mood: "calm", tilt: 0
      });
    });

    SL.core.state.saveRun();
    this.startNewHand();
  };

  P.getAliveTablePlayers = function() {
    return this.st.players.filter(function(p) { return !p.eliminated; });
  };

  P.getNextAliveSeat = function(fromSeat) {
    for (var k = 1; k <= 5; k++) {
      var cand = this.st.players[(fromSeat + k) % 5];
      if (cand && !cand.eliminated) return cand.seat;
    }
    return fromSeat;
  };

  // === СТАРТ РАЗДАЧИ С ПОДДЕРЖКОЙ SIT & GO, РОСТА БЛАЙНДОВ И АНИМАЦИИ РАЗДАЧИ КАРТ! ===
  P.startNewHand = function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || !st.seated) return;
    this.clearTimersOnly();
    st.cachedEquity = null;

    var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];

    if (st.gameMode === "sng") {
      if (st.sngFinished) { this.renderUI(); return; }
      // Выбывают игроки с 0 стека
      st.players.forEach(function(p) {
        if (p.stack <= 0) { p.eliminated = true; p.folded = true; p.hand = []; p.lastAct = "☠ ВЫБЫЛ"; }
      });
      var alive = this.getAliveTablePlayers();
      if (st.players[0].eliminated) {
        st.sngFinished = true;
        st.sngPlace = alive.length + 1;
        st.stage = "idle";
        if (st.sngPlace === 2) {
          var p2 = Math.round(st.sngBuyin * 1.2);
          s.won += p2;
          if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 10);
          st.msg = "🥈 2-Е МЕСТО В SIT & GO! Приз +₩" + p2.toLocaleString("ru-RU") + " и +10 VIP!";
          SL.ui.toast("🥈 Sit & Go 2-е место: +₩" + p2.toLocaleString("ru-RU") + "!", "gold");
        } else {
          st.msg = "☠️ Ты выбыл из турнира Sit & Go на " + st.sngPlace + "-м месте!";
        }
        SL.core.state.saveRun();
        this.renderUI();
        SL.ui.render();
        return;
      }
      if (alive.length === 1 && alive[0].isHuman) {
        st.sngFinished = true;
        st.sngPlace = 1;
        st.stage = "idle";
        var p1 = Math.round(st.sngBuyin * 3.5);
        s.won += p1;
        s.gold += 80;
        if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 25);
        st.msg = "🏆 ЧЕМПИОН SIT & GO! Приз +₩" + p1.toLocaleString("ru-RU") + ", +80 🪙 и +25 VIP!";
        this.spawnPotSweep(0);
        if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        SL.ui.toast("🏆 ПОБЕДА В ТУРНИРЕ SIT & GO! +₩" + p1.toLocaleString("ru-RU") + " + 80 🪙!", "gold");
        SL.core.state.saveRun();
        this.renderUI();
        SL.ui.render();
        return;
      }

      st.sngHandNum += 1;
      var newLv = Math.min(this.SNG_BLIND_MULTS.length - 1, Math.floor((st.sngHandNum - 1) / 3));
      if (newLv > st.sngBlindLv) {
        st.sngBlindLv = newLv;
        var bm = this.SNG_BLIND_MULTS[newLv];
        st.sb = Math.round(pr.sb * bm);
        st.bb = Math.round(pr.bb * bm);
        SL.ui.toast("🔥 Блайнды Sit & Go выросли: " + Math.round(st.sb / 1000) + "к/" + Math.round(st.bb / 1000) + "к!", "gold");
      }
    } else {
      // Кэш-стол: авто-докупка NPC
      for (var i = 1; i < st.players.length; i++) {
        if (st.players[i].stack < st.bb * 2) {
          st.players[i].stack = Math.round(pr.buyin * (0.9 + Math.random() * 0.3) / 1000) * 1000;
        }
      }
      if (st.players[0].stack <= 0) {
        st.stage = "idle";
        st.msg = "💸 Твой стек пуст! Докупи фишки или выйди в Клуб.";
        this.renderUI();
        return;
      }
    }

    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.dealerIdx = this.getNextAliveSeat(st.dealerIdx);
    st.deck = this.makeDeck();
    st.board = [];
    st.pot = 0;
    st.stage = "preflop";
    st.winnerIds = [];
    st.winHandName = "";
    st.winCardKeys = {};
    st.sparkles = [];
    st.flyingCards = [];

    var aliveSeats = this.getAliveTablePlayers();
    var self = this;
    var dealIdx = 0;
    st.players.forEach(function(p) {
      p.bet = 0; p.totalBet = 0; p.acted = false;
      if (p.eliminated) {
        p.folded = true; p.allIn = false; p.hand = []; p.lastAct = "☠ ВЫБЫЛ";
        return;
      }
      p.hand = [st.deck.pop(), st.deck.pop()];
      p.folded = false; p.allIn = false; p.lastAct = "";
      if (p.tilt > 0) p.tilt = Math.max(0, p.tilt - 15);
      p.mood = p.tilt >= 45 ? "tilt" : "calm";
      var sc = self.getSeatCoords(p.seat);
      self.spawnDealCard(sc.x - 10, sc.y, dealIdx * 0.055, p.isHuman, p.hand[0]);
      self.spawnDealCard(sc.x + 10, sc.y, dealIdx * 0.055 + 0.08, p.isHuman, p.hand[1]);
      dealIdx++;
    });

    // В Heads-Up (2 живых игрока) дилер ставит SB, второй — BB!
    var sbIdx = aliveSeats.length === 2 ? st.dealerIdx : this.getNextAliveSeat(st.dealerIdx);
    var bbIdx = this.getNextAliveSeat(sbIdx);
    this.postChips(st.players[sbIdx], st.sb);
    st.players[sbIdx].lastAct = "SB";
    this.postChips(st.players[bbIdx], st.bb);
    st.players[bbIdx].lastAct = "BB";

    st.currentBet = st.bb;
    st.minRaise = st.bb;
    st.raiseAmt = Math.min(st.players[0].stack + st.players[0].bet, st.bb * 2);
    st.turnIdx = this.getNextAliveSeat(bbIdx);
    st.msg = (st.gameMode === "sng" ? ("🏆 Раздача #" + st.sngHandNum + " (живых " + aliveSeats.length + "/5) • ") : "🃏 Новая раздача! ") +
      "Блайнды " + Math.round(st.sb / 1000) + "к/" + Math.round(st.bb / 1000) + "к ₩.";

    if (SL.core.audio) SL.core.audio.playSfx("card_flip");
    this.renderUI();
    this.processNextTurn();
  };

  // Анимация полёта общих карт при открытии Флопа / Тёрна / Ривера!
  var origAdv164 = P.advanceStage;
  P.advanceStage = function() {
    var prevLen = this.st.board.length;
    this.st.cachedEquity = null;
    var ret = origAdv164.call(this);
    var newLen = this.st.board.length;
    if (newLen > prevLen) {
      var startX = 160 - (5 * 32 + 4 * 5) / 2;
      for (var i = prevLen; i < newLen; i++) {
        this.spawnDealCard(startX + i * 37 + 16, 114, (i - prevLen) * 0.09, true, this.st.board[i]);
      }
    }
    return ret;
  };

  // Переопределяем AI NPC: добавляем эмоции, тильт и реплики!
  P.runNpcDecision = function(p) {
    var st = this.st;
    if (!st.seated || st.stage === "showdown" || st.turnIdx !== p.seat) return;
    var toCall = Math.max(0, st.currentBet - p.bet);
    var str = this.estimateNpcStrength(p);
    var potOdds = toCall > 0 ? (toCall / Math.max(1, st.pot + toCall)) : 0;

    var isTilted = (p.tilt || 0) >= 45;
    var bluffMod = (p.style === "bluffer" ? 0.24 : (p.style === "aggro" ? 0.14 : (p.style === "pro" ? 0.08 : 0.02))) + (isTilted ? 0.16 : 0);
    var tightMod = (p.style === "tight" ? -0.10 : (p.style === "aggro" ? 0.08 : 0)) + (isTilted ? 0.10 : 0);
    var effStr = str + tightMod + (Math.random() - 0.5) * 0.16;

    if (toCall === 0) {
      if (effStr > 0.66 || Math.random() < bluffMod) {
        var rSize = st.bb * (effStr > 0.82 ? 3 : 2);
        var isBluff = effStr <= 0.55;
        p.mood = isTilted ? "tilt" : (isBluff ? "smirk" : "happy");
        if (Math.random() < 0.62) this.sayNpc(p, isTilted ? "tilt" : (isBluff ? "bluff" : "raise"));
        this.applyAction(p, "raise", p.bet + rSize);
      } else {
        p.mood = "calm";
        this.applyAction(p, "check");
      }
      return;
    }

    if (effStr < potOdds + 0.16 && !(p.style === "bluffer" && Math.random() < 0.12) && !(isTilted && Math.random() < 0.20)) {
      p.mood = "sweat";
      if (Math.random() < 0.32) this.sayNpc(p, "fold");
      this.applyAction(p, "fold");
    } else if ((effStr > 0.78 || (Math.random() < bluffMod * 0.55 && st.currentBet < st.bb * 6)) && p.stack > toCall + st.minRaise) {
      var raiseTo = st.currentBet + Math.max(st.minRaise, Math.round((st.pot * 0.55) / 1000) * 1000);
      var goingAllIn = raiseTo >= p.stack + p.bet;
      p.mood = isTilted ? "tilt" : (effStr < 0.6 ? "smirk" : "happy");
      if (Math.random() < 0.72) this.sayNpc(p, goingAllIn ? "allin" : (isTilted ? "tilt" : (effStr < 0.6 ? "bluff" : "raise")));
      this.applyAction(p, "raise", raiseTo);
    } else {
      p.mood = toCall >= st.bb * 4 ? "sweat" : "calm";
      if (Math.random() < 0.35) this.sayNpc(p, "call");
      this.applyAction(p, "call");
    }
  };

  // Обновляем Showdown: сгребание стека фишек, эмоции, тильт проигравших и авто-проверка финала Sit & Go!
  var origShow164 = P.resolveShowdown;
  P.resolveShowdown = function(byFold) {
    var st = this.st;
    var activeBefore = this.getActiveInHand();
    var potSnap = st.pot;
    origShow164.call(this, byFold);

    var self = this;
    st.winnerIds.forEach(function(wid) {
      self.spawnPotSweep(wid);
      var wp = st.players[wid];
      if (wp && !wp.isHuman) {
        wp.mood = "happy";
        wp.tilt = Math.max(0, (wp.tilt || 0) - 35);
        self.sayNpc(wp, "win");
      }
    });

    // Проигравшие в крупном банке получают Тильт и выдают реплику!
    activeBefore.forEach(function(p) {
      if (p.isHuman || st.winnerIds.indexOf(p.seat) !== -1) return;
      if (potSnap >= st.bb * 6) {
        p.tilt = Math.min(100, (p.tilt || 0) + 45);
        p.mood = p.tilt >= 45 ? "tilt" : "sweat";
        if (Math.random() < 0.65) self.sayNpc(p, "lose");
      }
    });

    // В Sit & Go сразу отмечаем выбывших после вскрытия
    if (st.gameMode === "sng") {
      st.players.forEach(function(p) {
        if (p.stack <= 0 && !p.eliminated) {
          p.eliminated = true;
          p.lastAct = "☠ ВЫБЫЛ";
        }
      });
      var aliveNow = this.getAliveTablePlayers();
      if (st.players[0].eliminated || (aliveNow.length === 1 && aliveNow[0].isHuman)) {
        // Завершаем турнир через короткую паузу, чтобы игрок увидел вскрытие карт!
        this.addTimer(setTimeout(function() {
          if (st.seated && st.gameMode === "sng" && !st.sngFinished) self.startNewHand();
        }, 1250));
      }
    }
  };

  // Расширяем цикл анимации (летящие карты, конфетти и пузырьки речи)
  P.startAnimLoop = function() {
    var self = this;
    var lastT = performance.now();
    if (this._raf) cancelAnimationFrame(this._raf);
    function loop(now) {
      var cv = document.getElementById("pk-canvas");
      if (!cv) { self._raf = null; return; }
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      var st = self.st;
      st.t += dt;

      for (var i = st.flyingChips.length - 1; i >= 0; i--) {
        st.flyingChips[i].prog += dt * 2.8;
        if (st.flyingChips[i].prog >= 1) st.flyingChips.splice(i, 1);
      }
      for (var c = st.flyingCards.length - 1; c >= 0; c--) {
        var fc = st.flyingCards[c];
        if (fc.delay > 0) { fc.delay -= dt; continue; }
        fc.prog += dt * 4.2;
        if (fc.prog >= 1) st.flyingCards.splice(c, 1);
      }
      for (var sp = st.sparkles.length - 1; sp >= 0; sp--) {
        var sObj = st.sparkles[sp];
        sObj.x += sObj.vx * dt; sObj.y += sObj.vy * dt; sObj.vy += 85 * dt; sObj.life -= dt * 1.1;
        if (sObj.life <= 0) st.sparkles.splice(sp, 1);
      }
      for (var b = st.bubbles.length - 1; b >= 0; b--) {
        st.bubbles[b].life -= dt;
        if (st.bubbles[b].life <= 0) st.bubbles.splice(b, 1);
      }

      self.drawTable();
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  };

  // Дорисовываем колоду карт, летящие карты, эмоции/тильт, конфетти и пузырьки речи поверх стола!
  var origDrawT164 = P.drawTable;
  P.drawTable = function() {
    origDrawT164.call(this);
    var cv = document.getElementById("pk-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, st = this.st;
    if (!st.seated) return;

    // 1. Красивая колода карт сверху-центра стола
    for (var dk = 2; dk >= 0; dk--) {
      this.drawMiniCard(ctx, null, 150 - dk * 1.2, 33 - dk * 1.2, 20, 26, false, false);
    }

    // 2. Иконки эмоций / тильта на плашках NPC
    for (var i = 1; i < st.players.length; i++) {
      var p = st.players[i];
      if (!p || p.eliminated) continue;
      var emo = this.MOOD_ICO_165[p.mood || "calm"];
      if (emo) {
        var pos = this.getSeatCoords(i);
        ctx.font = "12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(emo, pos.x - 36, pos.y - 16);
      }
    }

    // 3. Летящие карты раздачи
    var self = this;
    st.flyingCards.forEach(function(fc) {
      if (fc.delay > 0) return;
      var ease = 1 - Math.pow(1 - Math.min(1, fc.prog), 3);
      var cx = fc.x + (fc.tx - fc.x) * ease;
      var cy = fc.y + (fc.ty - fc.y) * ease - Math.sin(ease * Math.PI) * 14;
      self.drawMiniCard(ctx, fc.card, cx - 10, cy - 13, 20, 27, fc.faceUp && fc.prog > 0.65, false);
    });

    // 4. Золотые искры/конфетти при выигрыше банка
    st.sparkles.forEach(function(sp) {
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.col;
      ctx.fillRect(sp.x, sp.y, sp.sz, sp.sz);
    });
    ctx.globalAlpha = 1;

    // 5. Реплики NPC (Speech Bubbles)
    st.bubbles.forEach(function(b) {
      var pos = self.getSeatCoords(b.seat);
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 1.5);
      ctx.font = "800 9px sans-serif";
      var tw = Math.min(144, ctx.measureText(b.text).width + 12);
      var bx = Math.max(5, Math.min(W - tw - 5, pos.x - tw / 2));
      var by = Math.max(4, pos.y - 44);
      ctx.fillStyle = "rgba(15,23,42,0.94)";
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 18, 6); ctx.fill();
      ctx.strokeStyle = b.col; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = "#f8fafc"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(b.text.slice(0, 26), bx + tw / 2, by + 9);
      ctx.restore();
    });
  };

  // Расширенный UI Холдема PRO (Выбор Кэш / Турнир Sit & Go, 4 лимита, Шанс Win% и Дро/Ауты!)
  var origUi164 = P.renderUI;
  P.renderUI = function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;

    if (!st.seated) {
      var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];
      var isSng = (st.gameMode === "sng");
      var modeRow = '<div class="grid-2">' +
        '<button class="chip ' + (!isSng ? "active" : "") + '" style="text-align:center;font-size:11px;padding:6px 4px !important;" onclick="SL.core.holdem164.setGameMode(\'cash\')">💵 Кэш-Стол (выход в любой момент)</button>' +
        '<button class="chip ' + (isSng ? "active" : "") + '" style="text-align:center;font-size:11px;padding:6px 4px !important;" onclick="SL.core.holdem164.setGameMode(\'sng\')">🏆 Турнир Sit & Go (×3.5 + 80🪙)</button>' +
      '</div>';

      var presetRow = '<div class="grid-2" style="gap:5px;">' + this.BUYIN_PRESETS.map(function(p, i) {
        return '<button class="chip ' + (st.presetIdx === i ? "active" : "") + '" style="text-align:center;font-size:10px;padding:6px 4px !important;" onclick="SL.core.holdem164.setPreset(' + i + ')">' + p.lbl + '</button>';
      }).join("") + '</div>';

      var infoTxt = isSng
        ? ('🏆 <b>ТУРНИР SIT & GO (5 игроков на выбывание):</b> все начинают с равным стеком, блайнды растут каждые 3 раздачи.<br>🥇 1-е место: <b class="txt-gold">₩' + Math.round(pr.buyin * 3.5).toLocaleString("ru-RU") + ' + 80 🪙 + 25 VIP</b> • 🥈 2-е: <b>₩' + Math.round(pr.buyin * 1.2).toLocaleString("ru-RU") + '</b>')
        : ('💵 <b>КЭШ-СТОЛ (5 игроков):</b> бай-ин до <b>₩' + Math.min(s.won, pr.buyin).toLocaleString("ru-RU") + '</b>, эмоции и тильт соперников, оценка шансов Win% и аутов. Стек забирается в кошелёк в любой момент!');

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🃏 ТЕХАССКИЙ ХОЛДЕМ PRO • 5 ИГРОКОВ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
          '<div class="row-between" style="font-size:12px;"><span>Твой баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Вход: ₩' + (isSng ? pr.buyin : Math.min(s.won, pr.buyin)).toLocaleString("ru-RU") + '</span></div>' +
          '<div class="cas-canvas-wrap"><canvas id="pk-canvas" class="cas-canvas-el" width="320" height="224"></canvas></div>' +
          modeRow +
          '<div class="card" style="text-align:center;font-size:11px;">' + infoTxt + '</div>' +
          presetRow +
          '<button class="btn btn-gold" style="min-height:50px;font-size:14.5px;font-weight:900;" onclick="SL.core.holdem164.sitDown()">' +
            (isSng ? ('🏆 СТАРТ ТУРНИРА SIT & GO (₩' + pr.buyin.toLocaleString("ru-RU") + ')') : ('🪑 СЕСТЬ ЗА СТОЛ (' + pr.lbl + ')')) +
          '</button>' +
        '</div>'
      );
      this.startAnimLoop();
      return;
    }

    origUi164.call(this);

    // Инъекция полосы Шанса Победы (Win%), Дро/Аутов и бейджа Sit & Go в открытую модалку!
    var mb = document.getElementById("modal-box");
    if (!mb) return;
    var eq = this.analyzePlayerHand();
    var isSngActive = (st.gameMode === "sng");
    var leaveBtn = mb.querySelector('button[onclick="SL.core.holdem164.leaveTable()"]');
    if (leaveBtn && isSngActive) {
      leaveBtn.textContent = st.sngFinished ? "← В Клуб" : "🏳️ Сдаться";
    }
    if (isSngActive && st.sngFinished) {
      var rebuyBtn = mb.querySelector('button[onclick="SL.core.holdem164.rebuyPlayer()"]');
      if (rebuyBtn) {
        rebuyBtn.textContent = "🏆 ЗАВЕРШИТЬ ТУРНИР (НОВЫЙ СТОЛ)";
        rebuyBtn.setAttribute("onclick", "SL.core.holdem164.cashOutToWallet(true);SL.core.holdem164.renderUI();");
      }
    }

    var wrap = mb.querySelector(".cas-canvas-wrap");
    if (wrap && (eq || isSngActive)) {
      var bar = document.createElement("div");
      bar.className = "row-between";
      bar.style.cssText = "font-size:10.5px;padding:4px 8px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.35);";
      var leftT = isSngActive
        ? ('<b class="txt-gold">🏆 Sit & Go • Живых: ' + this.getAliveTablePlayers().length + '/5 • Блайнд ' + Math.round(st.sb / 1000) + 'к/' + Math.round(st.bb / 1000) + 'к</b>')
        : (eq && eq.draws.length ? ('<b style="color:#67e8f9;">' + eq.draws.join(" • ") + '</b>') : '<span class="txt-dim">Анализ руки в реальном времени</span>');
      var rightT = eq
        ? ('<span>Шанс: <b style="color:' + (eq.winPct >= 55 ? "#4ade80" : (eq.winPct >= 32 ? "#fde047" : "#fb7185")) + ';">~' + eq.winPct + '%</b></span>')
        : '';
      bar.innerHTML = leftT + rightT;
      wrap.parentNode.insertBefore(bar, wrap.nextSibling);
    }
  };

  if (SL.core.casinoPlus && SL.core.casinoPlus.renderVipSectionHtml) {
    var origVip165 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      return origVip165.call(this)
        .replace("Стол 5 игроков • Префлоп→Ривер • Рейз/Блеф!", "Кэш & Турнир Sit & Go • Win% • Эмоции и Тильт!");
    };
  }

  // Версия v1.6.5 (Этап 3Б)
  if (SL.core && SL.core.state) {
    var origMig165 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig165.call(this, raw);
      if (s) s.version = "1.6.5";
      return s;
    };
    SL.core.state.VERSION = "1.6.5";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle165 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle165.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.5 (Этап 3Б) • Техасский Холдем PRO: Турнир Sit & Go, Эмоции, Тильт и Win%"
      );
    };
  }
})();
