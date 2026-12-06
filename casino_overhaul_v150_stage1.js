window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1 (v1.5.0): КАЗИНО 2.0 — БЕЗ ЛИМИТА, БЕЗ БАККАРА,
// ИГРОВОЙ АВТОМАТ СЛОТОВ, АНИМИРОВАННАЯ РУЛЕТКА МАНЫ И РЕДИЗАЙН ИГР!
// ==========================================
SL.core.casinoUI150 = {
  _slotSpinning: false,
  _slotTimers: [],
  _slotWinState: "", // "" | "win" | "jackpot" | "lose"
  _slotHistory: [],

  _roulSpinning: false,
  _roulTimer: null,
  _roulWheelAngle: 0,
  _roulBallAngle: 0,
  _roulChoice: "blue",
  _roulLastNum: null,
  _roulHistory: [],

  // 14 секторов Рулетки Маны (индекс 0..13)
  ROUL_POCKETS: [
    { num: 0,  color: "zero", label: "0",  bg: "#7c3aed", rankS: false },
    { num: 1,  color: "blue", label: "1⚡", bg: "#0284c7", rankS: true  },
    { num: 7,  color: "red",  label: "7",  bg: "#dc2626", rankS: false },
    { num: 2,  color: "blue", label: "2⚡", bg: "#0369a1", rankS: true  },
    { num: 8,  color: "red",  label: "8",  bg: "#b91c1c", rankS: false },
    { num: 3,  color: "blue", label: "3⚡", bg: "#0284c7", rankS: true  },
    { num: 9,  color: "red",  label: "9",  bg: "#dc2626", rankS: false },
    { num: 4,  color: "blue", label: "4⚡", bg: "#0369a1", rankS: true  },
    { num: 10, color: "red",  label: "10", bg: "#b91c1c", rankS: false },
    { num: 5,  color: "blue", label: "5",  bg: "#0284c7", rankS: false },
    { num: 11, color: "red",  label: "11", bg: "#dc2626", rankS: false },
    { num: 6,  color: "blue", label: "6",  bg: "#0369a1", rankS: false },
    { num: 12, color: "red",  label: "12", bg: "#b91c1c", rankS: false },
    { num: 13, color: "red",  label: "13", bg: "#991b1b", rankS: false }
  ],

  stopAllTimers: function() {
    if (this._slotTimers && this._slotTimers.length) {
      this._slotTimers.forEach(function(t) { clearInterval(t); clearTimeout(t); });
      this._slotTimers = [];
    }
    if (this._roulTimer) { clearTimeout(this._roulTimer); this._roulTimer = null; }
    this._slotSpinning = false;
    this._roulSpinning = false;
  },

  injectStyles: function() {
    if (document.getElementById("sl-casino-v150-css")) return;
    var st = document.createElement("style");
    st.id = "sl-casino-v150-css";
    st.textContent =
      "@keyframes casBulbBlink{0%,100%{opacity:1;box-shadow:0 0 8px #fde047}50%{opacity:.35;box-shadow:none}}" +
      "@keyframes casReelSpin{0%{transform:translateY(-8px) scaleY(1.12);filter:blur(1.5px)}50%{transform:translateY(8px) scaleY(.92);filter:blur(1.8px)}100%{transform:translateY(-8px) scaleY(1.12);filter:blur(1.5px)}}" +
      "@keyframes casReelLand{0%{transform:translateY(-14px) scale(1.15)}65%{transform:translateY(5px) scale(.96)}100%{transform:translateY(0) scale(1)}}" +
      "@keyframes casCardPop{0%{opacity:0;transform:translateY(-16px) scale(.82) rotate(-6deg)}100%{opacity:1;transform:translateY(0) scale(1) rotate(0)}}" +
      "@keyframes casJackpotPulse{0%,100%{box-shadow:0 0 18px rgba(250,204,21,.55)}50%{box-shadow:0 0 34px rgba(250,204,21,.95),0 0 14px rgba(192,132,252,.75)}}" +
      ".slot-cab{background:linear-gradient(180deg,#2a1046 0%,#140b29 45%,#0b0718 100%);border:2.5px solid #f59e0b;border-radius:16px;padding:10px;position:relative;box-shadow:0 10px 28px rgba(0,0,0,.7),inset 0 0 24px rgba(168,85,247,.25);}" +
      ".slot-cab.is-jackpot{animation:casJackpotPulse .7s ease-in-out infinite;border-color:#fde047;}" +
      ".slot-marquee{background:linear-gradient(90deg,#7c2d12,#b45309,#f59e0b,#b45309,#7c2d12);border-radius:10px;padding:6px 10px;text-align:center;border:1.5px solid #fef08a;margin-bottom:8px;position:relative;}" +
      ".slot-bulbs{display:flex;justify-content:space-between;margin-bottom:4px;padding:0 4px;}" +
      ".slot-bulb{width:7px;height:7px;border-radius:50%;background:#fde047;animation:casBulbBlink 1.1s infinite;}" +
      ".slot-bulb:nth-child(even){animation-delay:.55s;background:#38bdf8;}" +
      ".slot-window{position:relative;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;background:linear-gradient(180deg,#020617,#0f172a 50%,#020617);padding:12px 10px;border-radius:12px;border:2px solid #475569;box-shadow:inset 0 8px 18px rgba(0,0,0,.9),inset 0 -8px 18px rgba(0,0,0,.9);overflow:hidden;}" +
      ".slot-payline{position:absolute;left:4px;right:4px;top:50%;height:2px;background:linear-gradient(90deg,transparent,rgba(244,63,94,.85),#fde047,rgba(244,63,94,.85),transparent);pointer-events:none;z-index:4;box-shadow:0 0 8px #f43f5e;}" +
      ".slot-drum{height:82px;border-radius:10px;background:linear-gradient(180deg,#1e293b 0%,#f8fafc 22%,#ffffff 50%,#f8fafc 78%,#1e293b 100%);border:2px solid #94a3b8;display:flex;align-items:center;justify-content:center;font-size:38px;position:relative;z-index:2;box-shadow:inset 0 6px 10px rgba(0,0,0,.45),inset 0 -6px 10px rgba(0,0,0,.45);}" +
      ".slot-drum.spinning span{display:inline-block;animation:casReelSpin .14s linear infinite;}" +
      ".slot-drum.landed span{display:inline-block;animation:casReelLand .28s ease-out;}" +
      ".slot-drum.win-glow{border-color:#fde047;box-shadow:0 0 16px rgba(250,204,21,.85),inset 0 0 12px rgba(250,204,21,.5);}" +
      ".slot-paytable{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:10.5px;margin-top:8px;background:rgba(2,6,23,.65);padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,.2);}" +
      ".roul-stage{position:relative;width:236px;height:236px;margin:4px auto;display:flex;align-items:center;justify-content:center;}" +
      ".roul-rim{position:relative;width:230px;height:230px;border-radius:50%;background:radial-gradient(circle,#451a03 60%,#78350f 82%,#f59e0b 100%);padding:10px;box-shadow:0 10px 28px rgba(0,0,0,.78),0 0 22px rgba(245,158,11,.35);display:flex;align-items:center;justify-content:center;}" +
      ".roul-wheel{position:relative;width:206px;height:206px;border-radius:50%;border:3px solid #fde047;transition:transform 3.4s cubic-bezier(.12,.82,.18,1);box-shadow:inset 0 0 16px rgba(0,0,0,.75);}" +
      ".roul-pocket-lbl{position:absolute;top:50%;left:50%;width:32px;margin-left:-16px;margin-top:-8px;text-align:center;font-size:9.5px;font-weight:900;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;}" +
      ".roul-ball-orbit{position:absolute;inset:0;pointer-events:none;z-index:6;transition:transform 3.4s cubic-bezier(.1,.78,.2,1);}" +
      ".roul-ball{position:absolute;top:14px;left:50%;margin-left:-7px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffffff,#e2e8f0 55%,#64748b);box-shadow:0 0 10px #fff,0 2px 6px rgba(0,0,0,.85);transition:top 3.4s cubic-bezier(.55,.05,.65,1);}" +
      ".roul-ball.dropped{top:27px;}" +
      ".roul-center{position:absolute;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle,#fde047,#b45309 70%,#451a03);border:2.5px solid #fef08a;z-index:7;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;color:#0f172a;box-shadow:0 4px 12px rgba(0,0,0,.8);}" +
      ".bj-felt{background:radial-gradient(ellipse at 50% 35%,#0f5132 0%,#064e3b 55%,#022c22 100%);border:2.5px solid #d97706;border-radius:14px;padding:12px 10px;box-shadow:inset 0 0 28px rgba(0,0,0,.65),0 6px 18px rgba(0,0,0,.55);}" +
      ".bj-card-v2{width:54px;height:76px;border-radius:8px;background:linear-gradient(160deg,#ffffff,#f1f5f9);color:#0f172a;border:1.5px solid #cbd5e1;box-shadow:0 4px 10px rgba(0,0,0,.55);display:flex;flex-direction:column;justify-content:space-between;padding:4px 5px;font-weight:900;animation:casCardPop .28s ease-out;}" +
      ".bj-card-v2.red{color:#dc2626;}" +
      ".bj-card-v2.back{background:repeating-linear-gradient(45deg,#7f1d1d,#7f1d1d 5px,#991b1b 5px,#991b1b 10px);border:2px solid #fde047;color:#fde047;align-items:center;justify-content:center;font-size:20px;}" +
      ".cas-hist-row{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;min-height:22px;}" +
      ".cas-hist-dot{padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:900;color:#fff;border:1px solid rgba(255,255,255,.25);}";
    document.head.appendChild(st);
  },

  // ==========================================
  // 1. 🎰 ИГРОВОЙ АВТОМАТ «СЛОТ АРТЕФАКТОВ 2.0»
  // ==========================================
  renderSlotsArcade: function() {
    var mg = SL.core.minigames;
    var s = SL.core.state.run;
    if (!s || !mg) return;
    mg.ensureFields(s);
    this.injectStyles();
    var m = s.mgState;
    var opts = mg.getBetOptions(s);
    if (opts.indexOf(mg._betAmount) === -1) mg._betAmount = opts[0];
    var spinning = this._slotSpinning;
    var dis = (spinning || s.won < mg._betAmount) ? "disabled" : "";

    var betRow = '<div class="chip-row">' + opts.map(function(v) {
      return '<button class="chip ' + (mg._betAmount === v ? "active" : "") + '" ' + (spinning ? "disabled" : "") + ' onclick="SL.core.minigames.setBet(' + v + ',\'slot\')">' + (v >= 1000000 ? (v / 1000000).toFixed(1) + "М" : Math.round(v / 1000) + "к") + ' ₩</button>';
    }).join("") + '</div>';

    var bulbs = "";
    for (var b = 0; b < 11; b++) bulbs += '<span class="slot-bulb"></span>';

    var winCls = this._slotWinState === "jackpot" ? " is-jackpot" : "";
    var drumGlow = (this._slotWinState === "win" || this._slotWinState === "jackpot") ? " win-glow" : "";
    var jpAmt = (mg._betAmount * 20).toLocaleString("ru-RU");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎰 АВТОМАТ АРТЕФАКТОВ • ∞ БЕЗ ЛИМИТА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoUI150.stopAllTimers();SL.core.minigames.openHubModal()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-success">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="pill pill-gold">🎟 ' + m.vipPts + ' VIP</span></div>' +
        '<div class="slot-cab' + winCls + '">' +
          '<div class="slot-bulbs">' + bulbs + '</div>' +
          '<div class="slot-marquee">' +
            '<div style="font-size:10px;letter-spacing:1.5px;color:#fef9c3;font-weight:900;">★ GRAND JACKPOT 3×👑 ★</div>' +
            '<div style="font-size:16px;font-weight:900;color:#ffffff;text-shadow:0 2px 6px #000;">₩' + jpAmt + ' + 300 🪙</div>' +
          '</div>' +
          '<div class="slot-window">' +
            '<div class="slot-payline"></div>' +
            '<div id="sl-drum-0" class="slot-drum' + (spinning ? " spinning" : drumGlow) + '"><span>' + mg._slotLast[0] + '</span></div>' +
            '<div id="sl-drum-1" class="slot-drum' + (spinning ? " spinning" : drumGlow) + '"><span>' + mg._slotLast[1] + '</span></div>' +
            '<div id="sl-drum-2" class="slot-drum' + (spinning ? " spinning" : drumGlow) + '"><span>' + mg._slotLast[2] + '</span></div>' +
          '</div>' +
          '<div class="slot-paytable">' +
            '<span>👑👑👑 = <b class="txt-gold">×20 + 300🪙</b></span>' +
            '<span>🗝🗝🗝 = <b class="txt-violet">Ключ + ×3</b></span>' +
            '<span>🎁🎁🎁 = <b class="txt-accent">Лут-бокс + ×2</b></span>' +
            '<span>3×Прочие = <b class="txt-success">×5 + 60🪙</b></span>' +
          '</div>' +
        '</div>' +
        '<div class="card" style="text-align:center;font-size:12px;font-weight:800;padding:7px;">' + mg._slotMsg + '</div>' +
        betRow +
        '<button class="btn btn-gold" style="min-height:54px;font-size:15px;font-weight:900;" ' + dis + ' onclick="SL.core.minigames.spinSlots()">' +
          (spinning ? "🎰 БАРАБАНЫ КРУТЯТСЯ..." : ("🕹️ ДЁРНУТЬ РЫЧАГ • SPIN (₩" + mg._betAmount.toLocaleString("ru-RU") + ")")) +
        '</button>' +
      '</div>'
    );
  },

  spinSlotsArcade: function() {
    var mg = SL.core.minigames;
    var s = SL.core.state.run;
    if (!s || !mg || this._slotSpinning) return;
    mg.ensureFields(s);
    if (s.won < mg._betAmount) { SL.ui.toast("Не хватает Вон для ставки!", "danger"); return; }

    var m = s.mgState;
    var bet = mg._betAmount;
    s.won -= bet;
    this._slotSpinning = true;
    this._slotWinState = "";
    mg._slotMsg = "🎰 Барабаны раскручиваются...";
    SL.core.state.saveRun();

    var pool = ["🪙","🪙","🪙","💎","💎","💎","⚔️","⚔️","🎁","🎁","🗝","👑"];
    var r1 = pool[Math.floor(Math.random() * pool.length)];
    var r2 = pool[Math.floor(Math.random() * pool.length)];
    var r3 = pool[Math.floor(Math.random() * pool.length)];
    var finalSyms = [r1, r2, r3];

    this.renderSlotsArcade();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    var self = this;
    var locked = [false, false, false];
    var animSyms = ["🪙", "💎", "⚔️", "🎁", "🗝", "👑"];

    var iv = setInterval(function() {
      for (var i = 0; i < 3; i++) {
        if (locked[i]) continue;
        var el = document.getElementById("sl-drum-" + i);
        if (el) {
          var sp = el.querySelector("span");
          if (sp) sp.textContent = animSyms[Math.floor(Math.random() * animSyms.length)];
        }
      }
    }, 65);
    this._slotTimers.push(iv);

    function stopDrum(idx, delayMs) {
      var tm = setTimeout(function() {
        locked[idx] = true;
        var el = document.getElementById("sl-drum-" + idx);
        if (el) {
          el.classList.remove("spinning");
          el.classList.add("landed");
          var sp = el.querySelector("span");
          if (sp) sp.textContent = finalSyms[idx];
        }
        if (SL.core.audio) SL.core.audio.playSfx("ui_click");
      }, delayMs);
      self._slotTimers.push(tm);
    }

    stopDrum(0, 620);
    stopDrum(1, 1120);
    var t3Delay = (r1 === r2) ? 1850 : 1550; // интрига на 3-м барабане при 2 одинаковых!
    stopDrum(2, t3Delay);

    var finishTm = setTimeout(function() {
      clearInterval(iv);
      self._slotTimers = [];
      self._slotSpinning = false;
      mg._slotLast = finalSyms;

      if (r1 === r2 && r2 === r3) {
        if (r1 === "👑") {
          var jp = bet * 20;
          s.won += jp; s.gold += 300; m.vipPts += 35;
          self._slotWinState = "jackpot";
          mg._slotMsg = "👑 МЕГА-ДЖЕКПОТ 3×👑! +" + jp.toLocaleString("ru-RU") + " ₩, +300 🪙 и +35 VIP!";
          SL.core.state.addLog("sys", "🎰 ДЖЕКПОТ В АВТОМАТЕ КАННАМА! +" + jp.toLocaleString("ru-RU") + " ₩ и +300 🪙!");
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
          SL.ui.toast("👑 ДЖЕКПОТ 3×👑! +₩" + jp.toLocaleString("ru-RU") + "!", "gold");
        } else if (r1 === "🗝") {
          if (SL.core.repSolo) {
            SL.core.repSolo.ensureFields(s);
            s.soloKeys.push(SL.core.repSolo.generateSoloKey(s));
          }
          s.won += bet * 3; m.vipPts += 25;
          self._slotWinState = "jackpot";
          mg._slotMsg = "🗝 3×🗝! Выигран КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ и ×3 Вон (+25 VIP)!";
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        } else if (r1 === "🎁") {
          if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
          s.systemLootboxes = (s.systemLootboxes || 0) + 1;
          s.won += bet * 2; m.vipPts += 20;
          self._slotWinState = "jackpot";
          mg._slotMsg = "🎁 3×🎁! Получен 🎁 ЛУТ-БОКС СИСТЕМЫ и ×2 Вон (+20 VIP)!";
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        } else {
          var w3 = bet * 5;
          s.won += w3; s.gold += 60; m.vipPts += 15;
          self._slotWinState = "win";
          mg._slotMsg = "🔥 ЛИНИЯ " + r1 + r2 + r3 + "! +" + w3.toLocaleString("ru-RU") + " ₩ и +60 🪙!";
          if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        }
      } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        var pairSym = (r1 === r2 || r1 === r3) ? r1 : r2;
        var w2 = Math.round(bet * (pairSym === "👑" || pairSym === "🗝" || pairSym === "🎁" ? 1.85 : 1.35));
        s.won += w2; m.vipPts += 7;
        self._slotWinState = "win";
        mg._slotMsg = "✔ Пара " + pairSym + pairSym + "! Выигрыш +" + w2.toLocaleString("ru-RU") + " ₩ (+7 VIP)!";
        if (SL.core.audio) SL.core.audio.playSfx("coin");
      } else {
        m.vipPts += 4;
        self._slotWinState = "lose";
        mg._slotMsg = "✕ Без совпадений — начислено +4 VIP-очка. Крути ещё!";
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      }

      SL.core.state.saveRun();
      self.renderSlotsArcade();
      SL.ui.render();
    }, t3Delay + 240);
    this._slotTimers.push(finishTm);
  },

  // ==========================================
  // 2. 🎡 АНИМИРОВАННАЯ РУЛЕТКА МАНЫ 2.0 (КОЛЕСО + ШАРИК)
  // ==========================================
  setRoulChoice: function(ch) {
    if (this._roulSpinning) return;
    this._roulChoice = ch;
    this.renderRoulette2();
  },

  renderRoulette2: function() {
    var mg = SL.core.minigames;
    var s = SL.core.state.run;
    if (!s || !mg) return;
    mg.ensureFields(s);
    this.injectStyles();
    var m = s.mgState;
    var opts = mg.getBetOptions(s);
    if (opts.indexOf(mg._betAmount) === -1) mg._betAmount = opts[0];
    var spin = this._roulSpinning;
    var dis = (spin || s.won < mg._betAmount) ? "disabled" : "";
    var pkts = this.ROUL_POCKETS;
    var stepDeg = 360 / pkts.length;

    var gradStops = pkts.map(function(p, idx) {
      return p.bg + " " + (idx * stepDeg).toFixed(2) + "deg " + ((idx + 1) * stepDeg).toFixed(2) + "deg";
    }).join(", ");

    var lblsHtml = pkts.map(function(p, idx) {
      var rot = idx * stepDeg + stepDeg / 2;
      return '<div class="roul-pocket-lbl" style="transform:rotate(' + rot.toFixed(1) + 'deg) translateY(-82px) rotate(-' + rot.toFixed(1) + 'deg);">' + p.label + '</div>';
    }).join("");

    var betRow = '<div class="chip-row">' + opts.map(function(v) {
      return '<button class="chip ' + (mg._betAmount === v ? "active" : "") + '" ' + (spin ? "disabled" : "") + ' onclick="SL.core.minigames.setBet(' + v + ',\'roul\')">' + (v >= 1000000 ? (v / 1000000).toFixed(1) + "М" : Math.round(v / 1000) + "к") + ' ₩</button>';
    }).join("") + '</div>';

    var histHtml = this._roulHistory.map(function(h) {
      return '<span class="cas-hist-dot" style="background:' + h.bg + ';">' + h.label + '</span>';
    }).join("");

    var ch = this._roulChoice || "blue";
    var centerTxt = spin ? "✨" : (this._roulLastNum !== null ? String(this._roulLastNum) : "🎡");
    var startW = spin ? (this._roulWheelAngle - 360 * 4) : this._roulWheelAngle;
    var startB = spin ? (this._roulBallAngle + 360 * 6) : this._roulBallAngle;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎡 РУЛЕТКА МАНЫ 2.0 • ∞ БЕЗ ЛИМИТА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoUI150.stopAllTimers();SL.core.minigames.openHubModal()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-success">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="pill pill-gold">🎟 ' + m.vipPts + ' VIP</span></div>' +
        (histHtml ? '<div class="cas-hist-row">' + histHtml + '</div>' : '') +
        '<div class="roul-stage">' +
          '<div class="roul-rim">' +
            '<div id="roul2-wheel" class="roul-wheel" style="background:conic-gradient(' + gradStops + ');transform:rotate(' + startW.toFixed(1) + 'deg);">' + lblsHtml + '</div>' +
            '<div id="roul2-orbit" class="roul-ball-orbit" style="transform:rotate(' + startB.toFixed(1) + 'deg);"><div id="roul2-ball" class="roul-ball' + (!spin && this._roulLastNum !== null ? " dropped" : "") + '"></div></div>' +
            '<div class="roul-center">' + centerTxt + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="card" style="text-align:center;font-size:12.5px;font-weight:800;padding:7px;">' + mg._roulMsg + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn ' + (ch === "blue" ? "btn-primary" : "btn-ghost") + '" style="border-color:#38bdf8;" ' + (spin ? "disabled" : "") + ' onclick="SL.core.casinoUI150.setRoulChoice(\'blue\')">' + (ch === "blue" ? "🎯 " : "") + '🔵 Синий (×2)</button>' +
          '<button class="btn ' + (ch === "red" ? "btn-danger" : "btn-ghost") + '" style="border-color:#f43f5e;" ' + (spin ? "disabled" : "") + ' onclick="SL.core.casinoUI150.setRoulChoice(\'red\')">' + (ch === "red" ? "🎯 " : "") + '🔴 Красный (×2)</button>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn ' + (ch === "rank" ? "btn-gold" : "btn-ghost") + '" style="border-color:#facc15;" ' + (spin ? "disabled" : "") + ' onclick="SL.core.casinoUI150.setRoulChoice(\'rank\')">' + (ch === "rank" ? "🎯 " : "") + '⚡ Сектор 1–4 (×3.5)</button>' +
          '<button class="btn ' + (ch === "zero" ? "btn-violet" : "btn-ghost") + '" style="border-color:#c084fc;" ' + (spin ? "disabled" : "") + ' onclick="SL.core.casinoUI150.setRoulChoice(\'zero\')">' + (ch === "zero" ? "🎯 " : "") + '🟣 Зеро 0 (×12 + 🎁)</button>' +
        '</div>' +
        betRow +
        '<button class="btn btn-gold" style="min-height:52px;font-size:15px;font-weight:900;" ' + dis + ' onclick="SL.core.minigames.spinRoulette(\'' + ch + '\')">' +
          (spin ? "🎡 ШАРИК КАТИТСЯ..." : ("🎡 ЗАПУСТИТЬ ШАРИК (₩" + mg._betAmount.toLocaleString("ru-RU") + ")")) +
        '</button>' +
      '</div>'
    );
  },

  spinRoulette2: function(choice) {
    var mg = SL.core.minigames;
    var s = SL.core.state.run;
    if (!s || !mg || this._roulSpinning) return;
    mg.ensureFields(s);
    if (s.won < mg._betAmount) { SL.ui.toast("Не хватает Вон для ставки!", "danger"); return; }

    var m = s.mgState;
    var bet = mg._betAmount;
    choice = choice || this._roulChoice || "blue";
    this._roulChoice = choice;
    s.won -= bet;
    this._roulSpinning = true;
    mg._roulMsg = "🎡 Колесо запущено! Шарик мчится по ободу...";
    SL.core.state.saveRun();

    var pkts = this.ROUL_POCKETS;
    var idx = Math.floor(Math.random() * pkts.length);
    var pkt = pkts[idx];
    var stepDeg = 360 / pkts.length;
    var pocketCenter = idx * stepDeg + stepDeg / 2;

    // Вращаем колесо по часовой (+4 оборота), шарик — против часовой (-6 оборотов), так чтобы шарик упал точно в сектор!
    var targetWheel = this._roulWheelAngle + 360 * 4 + Math.floor(Math.random() * 180);
    var finalPocketWorldAngle = (targetWheel + pocketCenter) % 360;
    var curBallMod = ((this._roulBallAngle % 360) + 360) % 360;
    var ballDelta = ((finalPocketWorldAngle - curBallMod) + 360) % 360;
    var targetBall = this._roulBallAngle - 360 * 6 + ballDelta - 360;

    this._roulWheelAngle = targetWheel;
    this._roulBallAngle = targetBall;

    this.renderRoulette2();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    setTimeout(function() {
      var wEl = document.getElementById("roul2-wheel");
      var oEl = document.getElementById("roul2-orbit");
      var bEl = document.getElementById("roul2-ball");
      if (wEl) wEl.style.transform = "rotate(" + targetWheel.toFixed(1) + "deg)";
      if (oEl) oEl.style.transform = "rotate(" + targetBall.toFixed(1) + "deg)";
      if (bEl) bEl.classList.add("dropped");
    }, 35);

    var self = this;
    this._roulTimer = setTimeout(function() {
      self._roulSpinning = false;
      self._roulLastNum = pkt.num;
      self._roulHistory.unshift(pkt);
      if (self._roulHistory.length > 8) self._roulHistory.pop();

      var icon = pkt.color === "zero" ? "🟣 ЗЕРО (0)" : (pkt.color === "blue" ? ("🔵 Синий #" + pkt.num) : ("🔴 Красный #" + pkt.num));
      var win = 0, bonusTxt = "";
      if (choice === "zero" && pkt.color === "zero") {
        win = bet * 12;
        if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
        s.systemLootboxes = (s.systemLootboxes || 0) + 1;
        m.vipPts += 25;
        bonusTxt = " + 🎁 ЛУТ-БОКС!";
      } else if (choice === "rank" && pkt.rankS) {
        win = Math.round(bet * 3.5);
        m.vipPts += 12;
      } else if (choice === pkt.color) {
        win = bet * 2;
        m.vipPts += 8;
      } else {
        m.vipPts += 4;
      }

      if (win > 0) {
        s.won += win;
        mg._roulMsg = icon + ' → <span style="color:#6ee7b7;">✔ ПОБЕДА! +' + win.toLocaleString("ru-RU") + ' ₩' + bonusTxt + '</span>';
        SL.core.state.addLog("good", "🎡 Рулетка Маны (" + icon + "): +" + win.toLocaleString("ru-RU") + " ₩" + bonusTxt);
        if (SL.core.audio) SL.core.audio.playSfx(win >= bet * 3 ? "jackpot" : "coin");
      } else {
        mg._roulMsg = icon + ' → <span style="color:#fda4af;">✕ Мимо! (+4 VIP)</span>';
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      }

      SL.core.state.saveRun();
      self.renderRoulette2();
      SL.ui.render();
    }, 3500);
  },

  // ==========================================
  // 3. 🃏 БЛЭКДЖЕК 21 НА ИЗУМРУДНОМ СУКНЕ (БЕЗ ЛИМИТА!)
  // ==========================================
  renderBlackjack2: function() {
    var mg = SL.core.minigames;
    var s = SL.core.state.run;
    if (!s || !mg) return;
    mg.ensureFields(s);
    this.injectStyles();
    var m = s.mgState;
    var opts = mg.getBetOptions(s);
    if (opts.indexOf(mg._betAmount) === -1) mg._betAmount = opts[0];
    var bj = mg._bjState;

    var betRow = '<div class="chip-row">' + opts.map(function(v) {
      return '<button class="chip ' + (mg._betAmount === v ? "active" : "") + '" ' + (bj && bj.active ? "disabled" : "") + ' onclick="SL.core.minigames.setBet(' + v + ',\'bj\')">' + (v >= 1000000 ? (v / 1000000).toFixed(1) + "М" : Math.round(v / 1000) + "к") + ' ₩</button>';
    }).join("") + '</div>';

    function cardEl(c, hidden) {
      if (hidden) return '<div class="bj-card-v2 back">✦</div>';
      return '<div class="bj-card-v2 ' + (c.red ? "red" : "") + '">' +
        '<div style="font-size:12px;line-height:1;">' + c.r + c.s + '</div>' +
        '<div style="font-size:24px;text-align:center;line-height:1;">' + c.s + '</div>' +
        '<div style="font-size:11px;text-align:right;line-height:1;">' + c.r + '</div>' +
      '</div>';
    }

    var tableHtml = "";
    if (!bj) {
      tableHtml =
        '<div class="bj-felt stack" style="text-align:center;gap:10px;padding:18px 12px;">' +
          '<div style="font-size:28px;">🃏✨</div>' +
          '<div style="font-size:13px;font-weight:900;color:#fef08a;">VIP-СТОЛ БЛЭКДЖЕК 21</div>' +
          '<div style="font-size:11.5px;color:#d1fae5;">Натуральный <b>21</b> с раздачи платит <b>×2.5 + 50 🪙</b>! Обычная победа — <b>×2</b> + VIP.</div>' +
        '</div>' +
        '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (s.won < mg._betAmount ? "disabled" : "") + ' onclick="SL.core.minigames.bjDeal()">🃏 РАЗДАТЬ КАРТЫ (₩' + mg._betAmount.toLocaleString("ru-RU") + ')</button>';
    } else {
      var dCards = bj.dealer.map(function(c, idx) { return cardEl(c, bj.active && idx === 1); }).join("");
      var pCards = bj.player.map(function(c) { return cardEl(c, false); }).join("");
      var pVal = mg.bjSum(bj.player);
      var dVal = bj.active ? mg.bjSum([bj.dealer[0]]) : mg.bjSum(bj.dealer);

      tableHtml =
        '<div class="bj-felt stack" style="gap:8px;">' +
          '<div class="row-between" style="font-size:12px;"><b style="color:#ecfdf5;">🎩 Дилер Каннама</b><span class="pill" style="background:rgba(0,0,0,.45);">' + (bj.active ? (dVal + " + ?") : dVal) + '</span></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">' + dCards + '</div>' +
          '<div style="height:1px;background:rgba(253,224,71,.28);margin:2px 0;"></div>' +
          '<div class="row-between" style="font-size:12px;"><b class="txt-gold">👤 Твоя рука (₩' + bj.bet.toLocaleString("ru-RU") + ')</b><span class="pill pill-gold">' + pVal + '</span></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">' + pCards + '</div>' +
        '</div>' +
        (bj.msg ? '<div class="card ' + (bj.tone === "lose" ? "card-danger" : "") + '" style="text-align:center;font-weight:900;font-size:12.5px;">' + bj.msg + '</div>' : '') +
        (bj.active
          ? '<div class="grid-2">' +
              '<button class="btn btn-primary" style="min-height:48px;" onclick="SL.core.minigames.bjHit()">➕ Взять карту</button>' +
              '<button class="btn btn-success-ui" style="min-height:48px;" onclick="SL.core.minigames.bjStand()">✋ Хватит</button>' +
            '</div>' +
            (bj.player.length === 2 && s.won >= bj.bet ? '<button class="btn btn-gold" onclick="SL.core.minigames.bjDouble()">⚡ УДВОИТЬ СТАВКУ (×2) И 1 КАРТА</button>' : '')
          : '<button class="btn btn-gold" style="min-height:50px;font-size:15px;" ' + (s.won < mg._betAmount ? "disabled" : "") + ' onclick="SL.core.minigames.bjDeal()">🃏 НОВАЯ РАЗДАЧА (₩' + mg._betAmount.toLocaleString("ru-RU") + ')</button>');
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🃏 БЛЭКДЖЕК «21» • ∞ БЕЗ ЛИМИТА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-success">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="pill pill-gold">🎟 ' + m.vipPts + ' VIP</span></div>' +
        betRow +
        tableHtml +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ КАЗИНО 2.0 (v1.5.0)
// ==========================================
(function() {
  SL.core.casinoUI150.injectStyles();

  if (SL.core.minigames) {
    SL.core.minigames.openSlotsModal = function() { return SL.core.casinoUI150.renderSlotsArcade(); };
    SL.core.minigames.spinSlots = function() { return SL.core.casinoUI150.spinSlotsArcade(); };
    SL.core.minigames.openRouletteModal = function() { return SL.core.casinoUI150.renderRoulette2(); };
    SL.core.minigames.spinRoulette = function(choice) { return SL.core.casinoUI150.spinRoulette2(choice); };
    SL.core.minigames.openBlackjackModal = function() { return SL.core.casinoUI150.renderBlackjack2(); };
  }

  if (SL.core.casinoPlus && SL.core.casinoPlus.stopAllTimers) {
    var origStop150 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      origStop150.call(this);
      SL.core.casinoUI150.stopAllTimers();
    };
  }

  // Версия v1.5.0 (Этап 1/4)
  if (SL.core && SL.core.state) {
    var origMig150 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig150.call(this, raw);
      if (s) s.version = "1.5.0";
      return s;
    };
    SL.core.state.VERSION = "1.5.0";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle150 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle150.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.5.0 (Этап 1/4) • Безлимитное Казино 2.0: Игровой Автомат, Рулетка с Шариком и Блэкджек"
      );
    };
  }
})();
