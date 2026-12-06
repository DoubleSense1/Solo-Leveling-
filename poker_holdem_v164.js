window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// БЛОК 3 • ЭТАП 3А (v1.6.4): ПОЛНОЦЕННЫЙ ТЕХАССКИЙ ХОЛДЕМ ПОКЕР (5 ИГРОКОВ)
// - Овальный стол на HTML5 Canvas 60fps с раздачей карт и полётом фишек в банк
// - 4 NPC-охотника с разными стилями (Осторожный / Агрессор / Блефовщик / Профи)
// - Префлоп -> Флоп -> Тёрн -> Ривер -> Вскрытие (Showdown) + Side Pots & Split Pot
// - Check / Call / Raise (слайдер + пресеты) / All-In / Fold + точный оценщик 7 карт
// ==========================================
SL.core.holdem164 = {
  _raf: null,
  _timers: [],

  NPC_POOL: [
    { id: "p_jinho",  name: "Ю Джин Хо",     rank: "D", ico: "🛡", style: "tight",   styleLbl: "Осторожный", col: "#38bdf8" },
    { id: "p_dongsu", name: "Хван Дон Су",   rank: "S", ico: "💀", style: "aggro",   styleLbl: "Агрессор",   col: "#fb7185" },
    { id: "p_taeshik",name: "Кан Тхэ Шик",   rank: "B", ico: "🗡", style: "bluffer", styleLbl: "Блефовщик",  col: "#c084fc" },
    { id: "p_haein",  name: "Ча Хэ Ин",      rank: "S", ico: "⚔️", style: "pro",     styleLbl: "Профи",      col: "#facc15" },
    { id: "p_choi",   name: "Чхве Джон Ин",  rank: "S", ico: "🔥", style: "pro",     styleLbl: "Профи",      col: "#f97316" },
    { id: "p_baek",   name: "Пэк Юн Хо",     rank: "S", ico: "🐯", style: "aggro",   styleLbl: "Агрессор",   col: "#e2e8f0" },
    { id: "p_orlov",  name: "Юрий Орлов",    rank: "S", ico: "💎", style: "bluffer", styleLbl: "Блефовщик",  col: "#22d3ee" },
    { id: "p_song",   name: "Сон Чи Ёль",    rank: "C", ico: "🔥", style: "tight",   styleLbl: "Осторожный", col: "#34d399" }
  ],

  BUYIN_PRESETS: [
    { id: "low",  lbl: "Мапо (5к/10к)",    sb: 5000,   bb: 10000,  buyin: 400000 },
    { id: "mid",  lbl: "Каннам (25к/50к)", sb: 25000,  bb: 50000,  buyin: 2000000 },
    { id: "high", lbl: "VIP (100к/200к)",  sb: 100000, bb: 200000, buyin: 8000000 }
  ],

  HAND_NAMES: [
    "Старшая карта", "Пара", "Две пары", "Сет (Тройка)", "Стрит",
    "Флеш", "Фулл-Хаус", "Каре", "Стрит-Флеш", "Флеш-Рояль"
  ],

  st: {
    seated: false,
    presetIdx: 0,
    sb: 5000,
    bb: 10000,
    dealerIdx: 0,
    stage: "idle", // idle | preflop | flop | turn | river | showdown
    deck: [],
    board: [],
    pot: 0,
    currentBet: 0,
    minRaise: 10000,
    raiseAmt: 20000,
    turnIdx: -1,
    players: [],   // 5 seats: 0 = Player, 1..4 = NPCs
    winnerIds: [],
    winHandName: "",
    winCardKeys: {},
    flyingChips: [],
    flyingCards: [],
    sparkles: [],
    t: 0,
    msg: "Выбери лимит стола и садись играть в Техасский Холдем с 4 охотниками!"
  },

  addTimer: function(t) { this._timers.push(t); return t; },

  clearTimersOnly: function() {
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
      this._timers = [];
    }
  },

  stopAllTimers: function() {
    this.clearTimersOnly();
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    // Безопасный возврат стека игрока в кошелёк при закрытии окна!
    if (this.st.seated && this.st.players[0]) {
      this.cashOutToWallet(true);
    }
  },

  cashOutToWallet: function(silent) {
    var s = SL.core.state.run, st = this.st;
    if (!s || !st.seated || !st.players[0]) return;
    var back = Math.max(0, Math.round(st.players[0].stack || 0));
    if (back > 0) {
      s.won += back;
      st.players[0].stack = 0;
    }
    st.seated = false;
    st.stage = "idle";
    st.turnIdx = -1;
    this.clearTimersOnly();
    SL.core.state.saveRun();
    if (!silent) {
      SL.ui.toast("💰 Стек ₩" + back.toLocaleString("ru-RU") + " возвращён на баланс!", "gold");
      SL.ui.render();
    }
  },

  // === КОЛОДА И ТОЧНЫЙ 7-КАРТОЧНЫЙ ОЦЕНЩИК ===
  makeDeck: function() {
    var suits = [
      { s: "♠", id: 0, red: false },
      { s: "♥", id: 1, red: true  },
      { s: "♦", id: 2, red: true  },
      { s: "♣", id: 3, red: false }
    ];
    var lbls = { 11: "J", 12: "Q", 13: "K", 14: "A" };
    var d = [];
    suits.forEach(function(su) {
      for (var v = 2; v <= 14; v++) {
        d.push({ v: v, lbl: lbls[v] || String(v), s: su.s, sid: su.id, red: su.red, key: v + "_" + su.id });
      }
    });
    for (var i = d.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = d[i]; d[i] = d[j]; d[j] = tmp;
    }
    return d;
  },

  eval5: function(cards) {
    var vals = cards.map(function(c) { return c.v; }).sort(function(a, b) { return b - a; });
    var isFlush = cards[0].sid === cards[1].sid && cards[1].sid === cards[2].sid && cards[2].sid === cards[3].sid && cards[3].sid === cards[4].sid;

    var uniq = [];
    for (var i = 0; i < 5; i++) { if (uniq.indexOf(vals[i]) === -1) uniq.push(vals[i]); }
    var isStraight = false, straightHi = 0;
    if (uniq.length === 5) {
      if (uniq[0] - uniq[4] === 4) { isStraight = true; straightHi = uniq[0]; }
      else if (uniq[0] === 14 && uniq[1] === 5 && uniq[2] === 4 && uniq[3] === 3 && uniq[4] === 2) { isStraight = true; straightHi = 5; }
    }

    var cnt = {};
    vals.forEach(function(v) { cnt[v] = (cnt[v] || 0) + 1; });
    var grp = Object.keys(cnt).map(function(k) { return { v: Number(k), c: cnt[k] }; })
      .sort(function(a, b) { return b.c - a.c || b.v - a.v; });

    var rank = 0, tb = [];
    if (isFlush && isStraight) {
      rank = straightHi === 14 ? 9 : 8;
      tb = [straightHi];
    } else if (grp[0].c === 4) {
      rank = 7; tb = [grp[0].v, grp[1].v];
    } else if (grp[0].c === 3 && grp[1].c === 2) {
      rank = 6; tb = [grp[0].v, grp[1].v];
    } else if (isFlush) {
      rank = 5; tb = vals;
    } else if (isStraight) {
      rank = 4; tb = [straightHi];
    } else if (grp[0].c === 3) {
      rank = 3; tb = [grp[0].v, grp[1].v, grp[2].v];
    } else if (grp[0].c === 2 && grp[1].c === 2) {
      rank = 2; tb = [grp[0].v, grp[1].v, grp[2].v];
    } else if (grp[0].c === 2) {
      rank = 1; tb = [grp[0].v, grp[1].v, grp[2].v, grp[3].v];
    } else {
      rank = 0; tb = vals;
    }

    var score = rank * 1e10;
    for (var k = 0; k < tb.length; k++) {
      score += tb[k] * Math.pow(15, 4 - k);
    }
    return { rank: rank, score: score, name: this.HAND_NAMES[rank], cards: cards };
  },

  evalBest: function(allCards) {
    if (!allCards || allCards.length < 2) return { rank: 0, score: 0, name: "—", cards: [] };
    if (allCards.length < 5) {
      // Префлоп оценка 2 карт для подсказки игроку
      var a = allCards[0], b = allCards[1];
      if (a.v === b.v) return { rank: 1, score: 1e10 + a.v * 1e6, name: "Карманная пара " + a.lbl + a.lbl, cards: allCards };
      var hi = Math.max(a.v, b.v);
      var lbl = a.v >= b.v ? a.lbl : b.lbl;
      return { rank: 0, score: hi * 1e6, name: "Старшая " + lbl + (a.sid === b.sid ? " (одномаст.)" : ""), cards: allCards };
    }
    var n = allCards.length;
    var best = null;
    for (var i = 0; i < n - 4; i++) {
      for (var j = i + 1; j < n - 3; j++) {
        for (var k = j + 1; k < n - 2; k++) {
          for (var l = k + 1; l < n - 1; l++) {
            for (var m = l + 1; m < n; m++) {
              var ev = this.eval5([allCards[i], allCards[j], allCards[k], allCards[l], allCards[m]]);
              if (!best || ev.score > best.score) best = ev;
            }
          }
        }
      }
    }
    return best;
  },

  // === СТАРТ СТОЛА И РАЗДАЧИ ===
  openHoldem: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    if (SL.core.casinoPhys154) SL.core.casinoPhys154.injectStyles();
    this.renderUI();
    this.startAnimLoop();
  },

  setPreset: function(idx) {
    if (this.st.seated) return;
    this.st.presetIdx = idx;
    this.renderUI();
  },

  sitDown: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.seated) return;
    var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];
    var buyin = Math.min(s.won, pr.buyin);
    if (buyin < pr.bb * 4) {
      SL.ui.toast("Нужно минимум ₩" + (pr.bb * 4).toLocaleString("ru-RU") + " для этого стола!", "danger");
      return;
    }
    s.won -= buyin;
    st.seated = true;
    st.sb = pr.sb;
    st.bb = pr.bb;
    st.dealerIdx = Math.floor(Math.random() * 5);

    var npcs = this.NPC_POOL.slice().sort(function() { return Math.random() - 0.5; }).slice(0, 4);
    st.players = [{
      seat: 0, isHuman: true, name: s.name || "Ты", rank: s.rank || "E", ico: "👤",
      style: "human", styleLbl: "Игрок", col: "#4ade80",
      stack: buyin, bet: 0, totalBet: 0, hand: [], folded: false, allIn: false, acted: false, lastAct: ""
    }];
    npcs.forEach(function(n, i) {
      st.players.push({
        seat: i + 1, isHuman: false, name: n.name, rank: n.rank, ico: n.ico,
        style: n.style, styleLbl: n.styleLbl, col: n.col,
        stack: Math.round(pr.buyin * (0.85 + Math.random() * 0.45) / 1000) * 1000,
        bet: 0, totalBet: 0, hand: [], folded: false, allIn: false, acted: false, lastAct: ""
      });
    });

    SL.core.state.saveRun();
    this.startNewHand();
  },

  leaveTable: function() {
    this.cashOutToWallet(false);
    if (SL.core.casinoPlus) SL.core.casinoPlus.backToClub();
  },

  rebuyPlayer: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || !st.seated || !st.players[0]) return;
    var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];
    var add = Math.min(s.won, pr.buyin);
    if (add < pr.bb * 2) { SL.ui.toast("Не хватает Вон для докупки!", "danger"); return; }
    s.won -= add;
    st.players[0].stack += add;
    SL.core.state.saveRun();
    SL.ui.toast("💰 Докупка стека: +₩" + add.toLocaleString("ru-RU") + "!", "gold");
    this.startNewHand();
  },

  getSeatCoords: function(seatIdx) {
    // 5 мест вокруг овального стола (320×228)
    var map = [
      { x: 160, y: 196, chipX: 160, chipY: 160 }, // 0: Игрок снизу
      { x: 46,  y: 146, chipX: 86,  chipY: 136 }, // 1: Левый нижний
      { x: 64,  y: 44,  chipX: 98,  chipY: 74  }, // 2: Левый верхний
      { x: 256, y: 44,  chipX: 222, chipY: 74  }, // 3: Правый верхний
      { x: 274, y: 146, chipX: 234, chipY: 136 }  // 4: Правый нижний
    ];
    return map[seatIdx] || map[0];
  },

  spawnChipFlight: function(fromSeat, toCenter, col) {
    var sc = this.getSeatCoords(fromSeat);
    this.st.flyingChips.push({
      x: toCenter ? sc.x : 160, y: toCenter ? sc.y : 114,
      tx: toCenter ? 160 : sc.x, ty: toCenter ? 114 : sc.y,
      prog: 0, col: col || "#fde047"
    });
  },

  postChips: function(p, amount) {
    var put = Math.min(p.stack, Math.max(0, Math.round(amount)));
    p.stack -= put;
    p.bet += put;
    p.totalBet += put;
    this.st.pot += put;
    if (p.stack <= 0) { p.stack = 0; p.allIn = true; }
    if (put > 0) this.spawnChipFlight(p.seat, true, p.col);
    return put;
  },

  startNewHand: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || !st.seated) return;
    this.clearTimersOnly();

    var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];
    // Авто-докупка вылетевших NPC между раздачами, чтобы за столом всегда было 5 человек!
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

    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 4);
    st.dealerIdx = (st.dealerIdx + 1) % 5;
    st.deck = this.makeDeck();
    st.board = [];
    st.pot = 0;
    st.stage = "preflop";
    st.winnerIds = [];
    st.winHandName = "";
    st.winCardKeys = {};
    st.sparkles = [];

    st.players.forEach(function(p) {
      p.bet = 0; p.totalBet = 0; p.hand = [st.deck.pop(), st.deck.pop()];
      p.folded = false; p.allIn = false; p.acted = false; p.lastAct = "";
    });

    // Малый и Большой блайнд
    var sbIdx = (st.dealerIdx + 1) % 5;
    var bbIdx = (st.dealerIdx + 2) % 5;
    this.postChips(st.players[sbIdx], st.sb);
    st.players[sbIdx].lastAct = "SB";
    this.postChips(st.players[bbIdx], st.bb);
    st.players[bbIdx].lastAct = "BB";

    st.currentBet = st.bb;
    st.minRaise = st.bb;
    st.raiseAmt = Math.min(st.players[0].stack + st.players[0].bet, st.bb * 2);
    st.turnIdx = (st.dealerIdx + 3) % 5;
    st.msg = "🃏 Новая раздача! Блайнды " + Math.round(st.sb / 1000) + "к/" + Math.round(st.bb / 1000) + "к ₩.";

    if (SL.core.audio) SL.core.audio.playSfx("card_flip");
    this.renderUI();
    this.processNextTurn();
  },

  getActiveInHand: function() {
    return this.st.players.filter(function(p) { return !p.folded; });
  },

  getCanActPlayers: function() {
    return this.st.players.filter(function(p) { return !p.folded && !p.allIn; });
  },

  isBettingRoundDone: function() {
    var st = this.st;
    var active = this.getActiveInHand();
    if (active.length <= 1) return true;
    var canAct = this.getCanActPlayers();
    if (canAct.length === 0) return true;
    if (canAct.length === 1 && canAct[0].bet >= st.currentBet && canAct[0].acted) return true;
    return canAct.every(function(p) { return p.acted && p.bet === st.currentBet; });
  },

  advanceStage: function() {
    var st = this.st;
    var active = this.getActiveInHand();
    if (active.length === 1) {
      this.resolveShowdown(true);
      return;
    }

    // Сбрасываем ставки раунда
    st.players.forEach(function(p) {
      p.bet = 0; p.acted = false;
      if (!p.folded && !p.allIn) p.lastAct = "";
    });
    st.currentBet = 0;
    st.minRaise = st.bb;

    if (st.stage === "preflop") {
      st.stage = "flop";
      st.board.push(st.deck.pop(), st.deck.pop(), st.deck.pop());
      st.msg = "🃏 ФЛОП открыт (3 общие карты)!";
    } else if (st.stage === "flop") {
      st.stage = "turn";
      st.board.push(st.deck.pop());
      st.msg = "🃏 ТЁРН открыт (4-я карта)!";
    } else if (st.stage === "turn") {
      st.stage = "river";
      st.board.push(st.deck.pop());
      st.msg = "🃏 РИВЕР открыт (финальная 5-я карта)!";
    } else {
      this.resolveShowdown(false);
      return;
    }

    if (SL.core.audio) SL.core.audio.playSfx("card_flip");

    // Если торговаться больше некому (все в All-In кроме ≤1 игрока) — красиво прокручиваем оставшиеся карты до Вскрытия!
    if (this.getCanActPlayers().length <= 1) {
      st.turnIdx = -1;
      this.renderUI();
      var self = this;
      this.addTimer(setTimeout(function() { self.advanceStage(); }, 750));
      return;
    }

    // Первым ходит первый живой после дилера
    var first = (st.dealerIdx + 1) % 5;
    for (var k = 0; k < 5; k++) {
      var cand = st.players[(first + k) % 5];
      if (!cand.folded && !cand.allIn) { st.turnIdx = cand.seat; break; }
    }
    st.raiseAmt = Math.min(st.players[0].stack, st.bb * 2);
    this.renderUI();
    this.processNextTurn();
  },

  processNextTurn: function() {
    var st = this.st;
    if (!st.seated || st.stage === "showdown" || st.stage === "idle") return;
    if (this.isBettingRoundDone()) {
      var self = this;
      st.turnIdx = -1;
      this.renderUI();
      this.addTimer(setTimeout(function() { self.advanceStage(); }, 520));
      return;
    }

    // Ищем следующего, кто может ходить
    var cur = st.players[st.turnIdx];
    if (!cur || cur.folded || cur.allIn) {
      for (var k = 1; k <= 5; k++) {
        var nx = st.players[(st.turnIdx + k) % 5];
        if (!nx.folded && !nx.allIn) { st.turnIdx = nx.seat; cur = nx; break; }
      }
    }

    if (cur.isHuman) {
      var toCall = Math.max(0, st.currentBet - cur.bet);
      var minTotal = Math.min(cur.stack + cur.bet, st.currentBet + st.minRaise);
      if (st.raiseAmt < minTotal || st.raiseAmt > cur.stack + cur.bet) st.raiseAmt = minTotal;
      st.msg = toCall > 0
        ? ("👉 Твой ход! Колл ₩" + Math.min(cur.stack, toCall).toLocaleString("ru-RU") + ", Рейз или Фолд.")
        : "👉 Твой ход! Можно Чек или сделать ставку.";
      this.renderUI();
    } else {
      st.msg = "🤔 Думает " + cur.ico + " " + cur.name + "...";
      this.renderUI();
      var self2 = this;
      this.addTimer(setTimeout(function() { self2.runNpcDecision(cur); }, 480 + Math.floor(Math.random() * 240)));
    }
  },

  applyAction: function(p, type, raiseToTotal) {
    var st = this.st;
    if (!p || p.folded || p.allIn) return;
    var toCall = Math.max(0, st.currentBet - p.bet);

    if (type === "fold") {
      p.folded = true; p.acted = true; p.lastAct = "FOLD";
      if (SL.core.audio) SL.core.audio.playSfx("ui_click");
    } else if (type === "check") {
      p.acted = true; p.lastAct = "CHECK";
      if (SL.core.audio) SL.core.audio.playSfx("ui_click");
    } else if (type === "call") {
      var paid = this.postChips(p, toCall);
      p.acted = true;
      p.lastAct = p.allIn ? "ALL-IN!" : ("CALL " + Math.round(paid / 1000) + "к");
      if (SL.core.audio) SL.core.audio.playSfx("coin");
    } else if (type === "raise" || type === "allin") {
      var target = type === "allin" ? (p.stack + p.bet) : Math.min(p.stack + p.bet, Math.max(st.currentBet + st.minRaise, raiseToTotal));
      var add = Math.max(0, target - p.bet);
      this.postChips(p, add);
      if (p.bet > st.currentBet) {
        st.minRaise = Math.max(st.bb, p.bet - st.currentBet);
        st.currentBet = p.bet;
        st.players.forEach(function(o) { if (o.seat !== p.seat && !o.folded && !o.allIn) o.acted = false; });
      }
      p.acted = true;
      p.lastAct = p.allIn ? "ALL-IN!" : ((toCall === 0 ? "BET " : "RAISE ") + Math.round(p.bet / 1000) + "к");
      if (SL.core.audio) SL.core.audio.playSfx(p.allIn ? "jackpot" : "coin");
    }

    st.turnIdx = (p.seat + 1) % 5;
    this.processNextTurn();
  },

  // === УМНЫЙ AI ДЛЯ 4 СТИЛЕЙ ОХОТНИКОВ ===
  estimateNpcStrength: function(p) {
    var st = this.st;
    if (st.board.length === 0) {
      var a = p.hand[0], b = p.hand[1];
      var hi = Math.max(a.v, b.v), lo = Math.min(a.v, b.v);
      var s = (hi + lo) / 28;
      if (a.v === b.v) s = 0.56 + (hi / 14) * 0.42;
      else {
        if (a.sid === b.sid) s += 0.08;
        if (hi - lo <= 2) s += 0.06;
        if (hi === 14 && lo >= 10) s += 0.16;
      }
      return Math.min(0.99, s);
    }
    var ev = this.evalBest(p.hand.concat(st.board));
    var base = [0.22, 0.50, 0.68, 0.78, 0.84, 0.89, 0.94, 0.97, 0.99, 1.0][ev.rank] || 0.25;
    // Учёт силы кикера / старшей пары
    if (ev.rank === 1) {
      var boardMax = Math.max.apply(null, st.board.map(function(c) { return c.v; }));
      if (p.hand[0].v === boardMax || p.hand[1].v === boardMax || (p.hand[0].v === p.hand[1].v && p.hand[0].v >= boardMax)) base += 0.12;
    }
    return Math.min(0.99, base);
  },

  runNpcDecision: function(p) {
    var st = this.st;
    if (!st.seated || st.stage === "showdown" || st.turnIdx !== p.seat) return;
    var toCall = Math.max(0, st.currentBet - p.bet);
    var str = this.estimateNpcStrength(p);
    var potOdds = toCall > 0 ? (toCall / Math.max(1, st.pot + toCall)) : 0;

    var bluffMod = p.style === "bluffer" ? 0.24 : (p.style === "aggro" ? 0.14 : (p.style === "pro" ? 0.08 : 0.02));
    var tightMod = p.style === "tight" ? -0.10 : (p.style === "aggro" ? 0.08 : 0);
    var effStr = str + tightMod + (Math.random() - 0.5) * 0.16;

    if (toCall === 0) {
      if (effStr > 0.66 || Math.random() < bluffMod) {
        var rSize = st.bb * (effStr > 0.82 ? 3 : 2);
        this.applyAction(p, "raise", p.bet + rSize);
      } else {
        this.applyAction(p, "check");
      }
      return;
    }

    // Есть ставка для колла
    if (effStr < potOdds + 0.16 && !(p.style === "bluffer" && Math.random() < 0.12)) {
      this.applyAction(p, "fold");
    } else if ((effStr > 0.78 || (Math.random() < bluffMod * 0.55 && st.currentBet < st.bb * 6)) && p.stack > toCall + st.minRaise) {
      var raiseTo = st.currentBet + Math.max(st.minRaise, Math.round((st.pot * 0.55) / 1000) * 1000);
      this.applyAction(p, "raise", raiseTo);
    } else {
      this.applyAction(p, "call");
    }
  },

  // === ДЕЙСТВИЯ ИГРОКА ===
  playerAct: function(type) {
    var st = this.st;
    if (!st.seated || st.turnIdx !== 0 || st.stage === "showdown" || st.stage === "idle") return;
    var p = st.players[0];
    if (type === "raise") {
      this.applyAction(p, "raise", st.raiseAmt);
    } else {
      this.applyAction(p, type);
    }
  },

  setRaiseAmt: function(val) {
    var st = this.st, p = st.players[0];
    if (!p) return;
    var minR = Math.min(p.stack + p.bet, st.currentBet + st.minRaise);
    var maxR = p.stack + p.bet;
    st.raiseAmt = Math.max(minR, Math.min(maxR, Math.round(Number(val) / 1000) * 1000));
    var lbl = document.getElementById("pk-raise-val");
    if (lbl) lbl.textContent = "₩" + st.raiseAmt.toLocaleString("ru-RU");
    var btn = document.getElementById("pk-raise-btn");
    if (btn) btn.textContent = "⬆ РЕЙЗ ДО ₩" + st.raiseAmt.toLocaleString("ru-RU");
  },

  // === ВСКРЫТИЕ (SHOWDOWN) С ПОДДЕРЖКОЙ SIDE POTS И SPLIT POT ===
  resolveShowdown: function(byFold) {
    var s = SL.core.state.run, st = this.st;
    st.stage = "showdown";
    st.turnIdx = -1;
    var active = this.getActiveInHand();

    if (byFold && active.length === 1) {
      var sole = active[0];
      sole.stack += st.pot;
      st.winnerIds = [sole.seat];
      st.winHandName = "Все сбросили";
      st.msg = "🏆 " + sole.ico + " " + sole.name + " забирает банк ₩" + st.pot.toLocaleString("ru-RU") + " (все соперники в Фолд)!";
      this.spawnChipFlight(sole.seat, false, "#fde047");
      if (SL.core.audio) SL.core.audio.playSfx(sole.isHuman ? "victory" : "ui_notify");
      st.pot = 0;
      SL.core.state.saveRun();
      this.renderUI();
      return;
    }

    // Оцениваем всех не сбросивших
    var evals = {};
    active.forEach(function(p) {
      evals[p.seat] = SL.core.holdem164.evalBest(p.hand.concat(st.board));
    });

    // Считаем честные Side Pots по уникальным уровням totalBet
    var levels = [];
    st.players.forEach(function(p) { if (p.totalBet > 0 && levels.indexOf(p.totalBet) === -1) levels.push(p.totalBet); });
    levels.sort(function(a, b) { return a - b; });

    var prev = 0, payouts = {}, mainWinners = [], bestScoreOverall = -1;
    levels.forEach(function(lv) {
      var slice = 0;
      st.players.forEach(function(p) {
        if (p.totalBet > prev) slice += Math.min(p.totalBet, lv) - prev;
      });
      var elig = active.filter(function(p) { return p.totalBet >= lv; });
      if (slice > 0 && elig.length > 0) {
        var topSc = -1;
        elig.forEach(function(p) { if (evals[p.seat].score > topSc) topSc = evals[p.seat].score; });
        var wList = elig.filter(function(p) { return evals[p.seat].score === topSc; });
        var share = Math.floor(slice / wList.length);
        var rem = slice - share * wList.length;
        wList.forEach(function(w, idx) {
          var add = share + (idx === 0 ? rem : 0);
          w.stack += add;
          payouts[w.seat] = (payouts[w.seat] || 0) + add;
        });
        if (topSc > bestScoreOverall) { bestScoreOverall = topSc; mainWinners = wList; }
      }
      prev = lv;
    });

    st.winnerIds = Object.keys(payouts).map(Number);
    var topWin = mainWinners[0] || active[0];
    var topEval = evals[topWin.seat];
    st.winHandName = topEval ? topEval.name : "";
    st.winCardKeys = {};
    if (topEval && topEval.cards) {
      topEval.cards.forEach(function(c) { st.winCardKeys[c.key] = true; });
    }

    st.winnerIds.forEach(function(sid) {
      SL.core.holdem164.spawnChipFlight(sid, false, "#fde047");
    });

    var playerWon = !!payouts[0];
    if (playerWon) {
      st.msg = "🏆 ТЫ ВЫИГРАЛ ₩" + payouts[0].toLocaleString("ru-RU") + "! Комбинация: " + evals[0].name.toUpperCase() + "!";
      if (SL.core.audio) SL.core.audio.playSfx(evals[0].rank >= 4 ? "jackpot" : "victory");
      if (payouts[0] >= st.bb * 15) SL.ui.toast("🃏 Холдем: +₩" + payouts[0].toLocaleString("ru-RU") + " (" + evals[0].name + ")!", "gold");
    } else {
      var names = st.winnerIds.map(function(id) { return st.players[id].name + " (" + evals[id].name + ")"; }).join(", ");
      st.msg = "🃏 Банк забрал: " + names + ".";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }
    st.pot = 0;
    SL.core.state.saveRun();
    this.renderUI();
  },

  // === 60FPS CANVAS ОВАЛЬНОГО СТОЛА ===
  startAnimLoop: function() {
    var self = this;
    var lastT = performance.now();
    if (this._raf) cancelAnimationFrame(this._raf);
    function loop(now) {
      var cv = document.getElementById("pk-canvas");
      if (!cv) { self._raf = null; return; }
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      self.st.t += dt;
      for (var i = self.st.flyingChips.length - 1; i >= 0; i--) {
        self.st.flyingChips[i].prog += dt * 3.2;
        if (self.st.flyingChips[i].prog >= 1) self.st.flyingChips.splice(i, 1);
      }
      self.drawTable();
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  },

  drawMiniCard: function(ctx, c, x, y, w, h, faceUp, highlight) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    if (!faceUp) {
      ctx.fillStyle = "#312e81"; ctx.fill();
      ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = "rgba(253,224,71,0.38)"; ctx.lineWidth = 1;
      ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
      ctx.fillStyle = "#fde047"; ctx.font = "900 9px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("✦", x + w / 2, y + h / 2);
    } else {
      ctx.fillStyle = "#ffffff"; ctx.fill();
      ctx.strokeStyle = highlight ? "#fde047" : "#cbd5e1";
      ctx.lineWidth = highlight ? 2.2 : 1.2;
      if (highlight) { ctx.shadowColor = "#fde047"; ctx.shadowBlur = 9; }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = c.red ? "#dc2626" : "#0f172a";
      ctx.font = "900 " + (w >= 30 ? "11px" : "9px") + " sans-serif";
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText(c.lbl, x + 2.5, y + 2);
      ctx.font = (w >= 30 ? "14px" : "10px") + " sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(c.s, x + w / 2, y + h * 0.62);
    }
    ctx.restore();
  },

  drawTable: function() {
    var cv = document.getElementById("pk-canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height, st = this.st;

    // Тёмный VIP-зал
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, W, H);

    // Овальный борт красного дерева + золотая кромка
    ctx.save();
    ctx.beginPath(); ctx.ellipse(160, 114, 146, 88, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#451a03"; ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3; ctx.stroke();

    // Изумрудное казиношное сукно
    ctx.beginPath(); ctx.ellipse(160, 114, 134, 76, 0, 0, Math.PI * 2);
    var felt = ctx.createRadialGradient(160, 100, 10, 160, 114, 136);
    felt.addColorStop(0, "#0f6e43");
    felt.addColorStop(0.7, "#064e3b");
    felt.addColorStop(1, "#022c22");
    ctx.fillStyle = felt; ctx.fill();
    ctx.strokeStyle = "rgba(253,224,71,0.35)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();

    // Надпись и Банк (POT) в центре стола
    ctx.textAlign = "center";
    if (!st.seated) {
      ctx.fillStyle = "rgba(254,240,138,0.85)";
      ctx.font = "900 13px sans-serif";
      ctx.fillText("♠ TEXAS HOLD'EM VIP ♥", 160, 106);
      ctx.fillStyle = "rgba(209,250,229,0.75)";
      ctx.font = "700 10.5px sans-serif";
      ctx.fillText("5 игроков • Блайнды • Блеф • Showdown", 160, 124);
      return;
    }

    // Отображение Банка сверху общих карт
    var potTxt = "💰 БАНК: ₩" + st.pot.toLocaleString("ru-RU");
    ctx.fillStyle = "rgba(2,6,23,0.75)";
    ctx.beginPath(); ctx.roundRect(92, 66, 136, 19, 9); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.font = "900 10.5px sans-serif"; ctx.textBaseline = "middle";
    ctx.fillText(potTxt, 160, 75.5);

    // 5 слотов общих карт (Community Board)
    var bw = 32, bh = 44, gap = 5;
    var startX = 160 - (5 * bw + 4 * gap) / 2;
    for (var b = 0; b < 5; b++) {
      var bx = startX + b * (bw + gap), by = 92;
      if (st.board[b]) {
        var hl = (st.stage === "showdown" && !!st.winCardKeys[st.board[b].key]);
        this.drawMiniCard(ctx, st.board[b], bx, by, bw, bh, true, hl);
      } else {
        ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.stroke();
      }
    }

    // 4 NPC-участника вокруг стола
    for (var i = 1; i < st.players.length; i++) {
      var p = st.players[i];
      var pos = this.getSeatCoords(i);
      var isTurn = (st.turnIdx === i);
      var isWin = st.winnerIds.indexOf(i) !== -1;

      ctx.save();
      if (p.folded) ctx.globalAlpha = 0.45;
      // Плашка участника
      ctx.fillStyle = isWin ? "rgba(180,83,9,0.92)" : "rgba(15,23,42,0.92)";
      ctx.beginPath(); ctx.roundRect(pos.x - 42, pos.y - 22, 84, 38, 8); ctx.fill();
      ctx.strokeStyle = isWin ? "#fde047" : (isTurn ? "#38bdf8" : p.col);
      ctx.lineWidth = (isTurn || isWin) ? 2.2 : 1.2; ctx.stroke();

      ctx.fillStyle = "#f8fafc"; ctx.font = "900 9.5px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText((p.ico + " " + p.name).slice(0, 13), pos.x, pos.y - 19);
      ctx.fillStyle = "#fde047"; ctx.font = "800 9px sans-serif";
      ctx.fillText("₩" + (p.stack >= 1000000 ? ((p.stack / 1000000).toFixed(2) + "М") : (Math.round(p.stack / 1000) + "к")), pos.x, pos.y - 6);
      ctx.fillStyle = "#94a3b8"; ctx.font = "700 8px sans-serif";
      ctx.fillText(p.lastAct || p.styleLbl, pos.x, pos.y + 5);

      // 2 карманные карты NPC (вскрываются на Showdown!)
      if (p.hand.length === 2 && !p.folded) {
        var reveal = (st.stage === "showdown");
        var cy = pos.y + 18;
        if (i === 1 || i === 4) cy = pos.y - 48;
        this.drawMiniCard(ctx, p.hand[0], pos.x - 21, cy, 20, 27, reveal, reveal && !!st.winCardKeys[p.hand[0].key]);
        this.drawMiniCard(ctx, p.hand[1], pos.x + 1,  cy, 20, 27, reveal, reveal && !!st.winCardKeys[p.hand[1].key]);
      }

      // Фишка дилера (D)
      if (st.dealerIdx === i) {
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(pos.x + 36, pos.y - 16, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a"; ctx.font = "900 8.5px sans-serif"; ctx.textBaseline = "middle";
        ctx.fillText("D", pos.x + 36, pos.y - 15.5);
      }

      // Ставка в текущем раунде
      if (p.bet > 0) {
        ctx.fillStyle = "rgba(2,6,23,0.82)";
        ctx.beginPath(); ctx.roundRect(pos.chipX - 20, pos.chipY - 8, 40, 15, 7); ctx.fill();
        ctx.fillStyle = "#6ee7b7"; ctx.font = "900 8.5px sans-serif"; ctx.textBaseline = "middle";
        ctx.fillText(Math.round(p.bet / 1000) + "к", pos.chipX, pos.chipY);
      }
      ctx.restore();
    }

    // 5. Игрок снизу (Seat 0): 2 крупные карманные карты прямо на столе!
    var me = st.players[0];
    if (me) {
      var myTurn = (st.turnIdx === 0);
      var myWin = st.winnerIds.indexOf(0) !== -1;
      if (me.hand.length === 2) {
        this.drawMiniCard(ctx, me.hand[0], 124, 168, 34, 48, true, myWin || (st.stage === "showdown" && !!st.winCardKeys[me.hand[0].key]));
        this.drawMiniCard(ctx, me.hand[1], 162, 168, 34, 48, true, myWin || (st.stage === "showdown" && !!st.winCardKeys[me.hand[1].key]));
      }
      if (st.dealerIdx === 0) {
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(114, 184, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a"; ctx.font = "900 9px sans-serif"; ctx.textBaseline = "middle";
        ctx.fillText("D", 114, 184.5);
      }
      if (me.bet > 0) {
        ctx.fillStyle = "rgba(2,6,23,0.85)";
        ctx.beginPath(); ctx.roundRect(136, 146, 48, 16, 8); ctx.fill();
        ctx.fillStyle = myTurn ? "#fde047" : "#6ee7b7"; ctx.font = "900 9px sans-serif"; ctx.textBaseline = "middle";
        ctx.fillText(Math.round(me.bet / 1000) + "к", 160, 154);
      }
    }

    // 6. Летящие фишки в банк / победителю
    st.flyingChips.forEach(function(fc) {
      var cx = fc.x + (fc.tx - fc.x) * fc.prog;
      var cy = fc.y + (fc.ty - fc.y) * fc.prog - Math.sin(fc.prog * Math.PI) * 18;
      ctx.fillStyle = fc.col;
      ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.stroke();
    });
  },

  renderUI: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;

    if (!st.seated) {
      var pr = this.BUYIN_PRESETS[st.presetIdx] || this.BUYIN_PRESETS[0];
      var presetRow = '<div class="grid-3">' + this.BUYIN_PRESETS.map(function(p, i) {
        return '<button class="chip ' + (st.presetIdx === i ? "active" : "") + '" style="text-align:center;font-size:10px;padding:6px 2px !important;" onclick="SL.core.holdem164.setPreset(' + i + ')">' + p.lbl + '</button>';
      }).join("") + '</div>';

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🃏 ТЕХАССКИЙ ХОЛДЕМ • 5 ИГРОКОВ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
          '<div class="row-between" style="font-size:12px;"><span>Твой баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Бай-ин: ₩' + Math.min(s.won, pr.buyin).toLocaleString("ru-RU") + '</span></div>' +
          '<div class="cas-canvas-wrap"><canvas id="pk-canvas" class="cas-canvas-el" width="320" height="224"></canvas></div>' +
          '<div class="card" style="text-align:center;font-size:11.5px;">Полноценный <b>Texas Hold\'em</b> против 4 охотников Сеула (Префлоп → Флоп → Тёрн → Ривер → Вскрытие). Стек в любой момент возвращается в кошелёк!</div>' +
          presetRow +
          '<button class="btn btn-gold" style="min-height:52px;font-size:15px;font-weight:900;" onclick="SL.core.holdem164.sitDown()">🪑 СЕСТЬ ЗА СТОЛ (' + pr.lbl + ')</button>' +
        '</div>'
      );
      this.startAnimLoop();
      return;
    }

    var me = st.players[0];
    var myBest = (me && me.hand.length === 2 && !me.folded) ? this.evalBest(me.hand.concat(st.board)) : null;
    var isMyTurn = (st.turnIdx === 0 && st.stage !== "showdown" && st.stage !== "idle");
    var toCall = me ? Math.max(0, st.currentBet - me.bet) : 0;
    var callPay = me ? Math.min(me.stack, toCall) : 0;
    var minRaiseTot = me ? Math.min(me.stack + me.bet, st.currentBet + st.minRaise) : st.bb * 2;
    var maxRaiseTot = me ? (me.stack + me.bet) : st.bb * 2;
    var canRaise = isMyTurn && me && me.stack > toCall;

    var controlsHtml = "";
    if (st.stage === "showdown" || st.stage === "idle") {
      controlsHtml = (me && me.stack > 0)
        ? '<button class="btn btn-gold" style="min-height:50px;font-size:15px;font-weight:900;" onclick="SL.core.holdem164.startNewHand()">🃏 СЛЕДУЮЩАЯ РАЗДАЧА</button>'
        : '<button class="btn btn-primary" style="min-height:50px;font-size:14px;font-weight:900;" onclick="SL.core.holdem164.rebuyPlayer()">💰 ДОКУПИТЬ СТЕК И ПРОДОЛЖИТЬ</button>';
    } else if (isMyTurn) {
      var halfPot = Math.min(maxRaiseTot, Math.max(minRaiseTot, st.currentBet + Math.round(st.pot * 0.5 / 1000) * 1000));
      var fullPot = Math.min(maxRaiseTot, Math.max(minRaiseTot, st.currentBet + Math.round(st.pot / 1000) * 1000));
      controlsHtml =
        '<div class="grid-3" style="gap:5px;">' +
          '<button class="btn btn-danger" style="min-height:46px;font-size:12px;" onclick="SL.core.holdem164.playerAct(\'fold\')">❌ ФОЛД</button>' +
          (toCall === 0
            ? '<button class="btn btn-primary" style="min-height:46px;font-size:12px;" onclick="SL.core.holdem164.playerAct(\'check\')">✔ ЧЕК</button>'
            : '<button class="btn btn-primary" style="min-height:46px;font-size:12px;" onclick="SL.core.holdem164.playerAct(\'call\')">💵 КОЛЛ ' + (callPay >= 1000000 ? (callPay / 1000000).toFixed(1) + "М" : Math.round(callPay / 1000) + "к") + '</button>') +
          '<button class="btn btn-violet" style="min-height:46px;font-size:12px;" onclick="SL.core.holdem164.playerAct(\'allin\')">🔥 ALL-IN</button>' +
        '</div>' +
        (canRaise
          ? '<div class="card stack" style="gap:5px;padding:6px 8px;">' +
              '<div class="row-between" style="font-size:11px;"><span>Сумма рейза:</span><b id="pk-raise-val" class="txt-gold">₩' + st.raiseAmt.toLocaleString("ru-RU") + '</b></div>' +
              '<input type="range" min="' + minRaiseTot + '" max="' + maxRaiseTot + '" step="' + Math.max(1000, st.sb) + '" value="' + st.raiseAmt + '" oninput="SL.core.holdem164.setRaiseAmt(this.value)" style="width:100%;accent-color:#facc15;" />' +
              '<div class="grid-3" style="gap:4px;">' +
                '<button class="chip" style="text-align:center;font-size:10px;" onclick="SL.core.holdem164.setRaiseAmt(' + minRaiseTot + ')">Мин</button>' +
                '<button class="chip" style="text-align:center;font-size:10px;" onclick="SL.core.holdem164.setRaiseAmt(' + halfPot + ')">½ Банка</button>' +
                '<button class="chip" style="text-align:center;font-size:10px;" onclick="SL.core.holdem164.setRaiseAmt(' + fullPot + ')">Банк</button>' +
              '</div>' +
              '<button id="pk-raise-btn" class="btn btn-gold" style="min-height:42px;font-size:13px;font-weight:900;" onclick="SL.core.holdem164.playerAct(\'raise\')">⬆ РЕЙЗ ДО ₩' + st.raiseAmt.toLocaleString("ru-RU") + '</button>' +
            '</div>'
          : '');
    } else {
      controlsHtml = '<div class="card txt-dim" style="text-align:center;font-size:11.5px;padding:10px;">⏳ Ход соперников...</div>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🃏 ТЕХАССКИЙ ХОЛДЕМ • ' + st.stage.toUpperCase() + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.holdem164.leaveTable()">💰 Забрать стек</button></div>' +
        '<div class="row-between" style="font-size:11.5px;">' +
          '<span>Твой стек: <b class="txt-success">₩' + (me ? me.stack.toLocaleString("ru-RU") : 0) + '</b></span>' +
          '<span class="pill pill-gold" style="font-size:10px;">' + (myBest ? ("✦ " + myBest.name) : "Фолд") + '</span>' +
        '</div>' +
        '<div class="cas-canvas-wrap"><canvas id="pk-canvas" class="cas-canvas-el" width="320" height="224"></canvas></div>' +
        '<div class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.msg + '</div>' +
        controlsHtml +
      '</div>'
    );
    this.startAnimLoop();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ТЕХАССКОГО ХОЛДЕМА (v1.6.4)
// ==========================================
(function() {
  if (SL.core.casinoPhys154) {
    SL.core.casinoPhys154.openVPoker = function() {
      return SL.core.holdem164.openHoldem();
    };
  }
  if (SL.core.casinoPlus) {
    var origStop164 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop164) origStop164.call(this);
      SL.core.holdem164.stopAllTimers();
    };
    var origVip164 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      return origVip164.call(this)
        .replace("<b>Видео-Покер 5</b>", "<b>Техасский Холдем</b>")
        .replace("HOLD-удержание • Рояль ×50", "Стол 5 игроков • Префлоп→Ривер • Рейз/Блеф!");
    };
  }

  // Версия v1.6.4 (Этап 3А)
  if (SL.core && SL.core.state) {
    var origMig164 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig164.call(this, raw);
      if (s) s.version = "1.6.4";
      return s;
    };
    SL.core.state.VERSION = "1.6.4";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle164 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle164.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.6.4 (Этап 3А) • Полноценный Покер: Техасский Холдем на 5 Игроков"
      );
    };
  }
})();
