window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 3 (v1.5.2): ТОТАЛИЗАТОР АРЕНЫ В СТИЛЕ FINAL FANTASY
// Живые 2D-дуэли анимированных моделек охотников с ATB-шкалами,
// рывками, снарядами, Лимит-Брейками и ставками на победителя!
// ==========================================
SL.core.arenaBets152 = {
  _timers: [],
  _loop: null,
  _busyAnim: false,

  st: {
    bet: 100000,
    league: "ALL", // ALL | MID | A | TOP
    pick: 0,       // 0 = левый боец, 1 = правый боец
    running: false,
    speed: 1,      // 1 | 2
    fighters: [],  // [left, right]
    odds: [1.9, 1.9],
    winner: -1,
    bannerTxt: "",
    lastMsg: "Выбери бойца и поставь на исход живой дуэли Арены!",
    history: []
  },

  addTimer: function(t) {
    this._timers.push(t);
    return t;
  },

  stopAllTimers: function() {
    if (this._loop) { clearInterval(this._loop); this._loop = null; }
    if (this._timers.length) {
      this._timers.forEach(function(t) { clearInterval(t); clearTimeout(t); });
      this._timers = [];
    }
    this.st.running = false;
    this._busyAnim = false;
  },

  injectStyles: function() {
    if (document.getElementById("sl-ffarena-v152-css")) return;
    var el = document.createElement("style");
    el.id = "sl-ffarena-v152-css";
    el.textContent =
      "@keyframes ffIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}" +
      "@keyframes ffHitShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}45%{transform:translateX(8px)}70%{transform:translateX(-5px)}90%{transform:translateX(4px)}}" +
      "@keyframes ffFloatDmg{0%{opacity:1;transform:translate(-50%,0) scale(1.18)}70%{opacity:1;transform:translate(-50%,-34px) scale(1)}100%{opacity:0;transform:translate(-50%,-48px) scale(.92)}}" +
      "@keyframes ffSlashFx{0%{opacity:0;transform:scale(.4) rotate(-30deg)}35%{opacity:1;transform:scale(1.25) rotate(10deg)}100%{opacity:0;transform:scale(1.5) rotate(28deg)}}" +
      "@keyframes ffWinJump{0%,100%{transform:translateY(0)}50%{transform:translateY(-11px)}}" +
      "@keyframes ffAuraPulse{0%,100%{opacity:.55;transform:scaleX(1)}50%{opacity:.95;transform:scaleX(1.12)}}" +
      ".ff-stage{position:relative;height:192px;border-radius:14px;overflow:hidden;border:2px solid #60a5fa;background:radial-gradient(ellipse at 50% 20%,#1e1b4b 0%,#0f172a 55%,#020617 100%);box-shadow:inset 0 0 30px rgba(56,189,248,.22),0 8px 24px rgba(0,0,0,.75);}" +
      ".ff-floor{position:absolute;left:-10%;right:-10%;bottom:0;height:74px;background:repeating-linear-gradient(90deg,rgba(56,189,248,.12) 0 1px,transparent 1px 28px),linear-gradient(180deg,rgba(30,41,59,.85) 0%,rgba(15,23,42,.98) 100%);border-top:2px solid rgba(125,211,252,.45);transform:perspective(220px) rotateX(28deg);transform-origin:bottom center;}" +
      ".ff-rune-ring{position:absolute;left:50%;bottom:18px;width:132px;height:32px;margin-left:-66px;border-radius:50%;border:2px solid rgba(168,85,247,.55);box-shadow:0 0 16px rgba(168,85,247,.45),inset 0 0 12px rgba(56,189,248,.35);pointer-events:none;}" +
      ".ff-limit-banner{position:absolute;top:8px;left:10px;right:10px;z-index:12;text-align:center;padding:4px 8px;border-radius:8px;font-size:11px;font-weight:900;letter-spacing:.4px;color:#fef08a;background:linear-gradient(90deg,rgba(88,28,135,.92),rgba(180,83,9,.92),rgba(88,28,135,.92));border:1.5px solid #fde047;box-shadow:0 0 16px rgba(250,204,21,.6);opacity:0;transform:translateY(-8px);transition:opacity .2s,transform .2s;pointer-events:none;}" +
      ".ff-limit-banner.show{opacity:1;transform:translateY(0);}" +
      ".ff-fighter{position:absolute;bottom:22px;width:88px;height:106px;z-index:5;transition:transform .22s cubic-bezier(.22,.82,.35,1),filter .15s,opacity .35s;display:flex;align-items:flex-end;justify-content:center;}" +
      ".ff-fighter.left{left:10%;}" +
      ".ff-fighter.right{right:10%;}" +
      ".ff-fighter .ff-spr-wrap{width:84px;height:96px;animation:ffIdle 1.8s ease-in-out infinite;position:relative;z-index:2;}" +
      ".ff-fighter.right .ff-spr-inner{transform:scaleX(-1);}" +
      ".ff-fighter.lunge-l{transform:translateX(112px) scale(1.06);z-index:9;}" +
      ".ff-fighter.lunge-r{transform:translateX(-112px) scale(1.06);z-index:9;}" +
      ".ff-fighter.cast-glow{filter:drop-shadow(0 0 14px #fde047) brightness(1.22);}" +
      ".ff-fighter.hit{filter:brightness(1.9) drop-shadow(0 0 14px #f43f5e);}" +
      ".ff-fighter.hit .ff-spr-wrap{animation:ffHitShake .32s ease-out;}" +
      ".ff-fighter.ko{opacity:.42;filter:grayscale(.85);}" +
      ".ff-fighter.ko .ff-spr-wrap{animation:none;transform:rotate(-82deg) translateY(18px);}" +
      ".ff-fighter.right.ko .ff-spr-wrap{transform:rotate(82deg) translateY(18px);}" +
      ".ff-fighter.win .ff-spr-wrap{animation:ffWinJump .55s ease-in-out infinite;}" +
      ".ff-shadow{position:absolute;bottom:2px;width:62px;height:14px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.8),transparent 72%);z-index:1;}" +
      ".ff-aura{position:absolute;bottom:0;width:72px;height:16px;border-radius:50%;z-index:1;animation:ffAuraPulse 1.6s ease-in-out infinite;}" +
      ".ff-proj{position:absolute;bottom:68px;width:24px;height:24px;border-radius:50%;z-index:11;pointer-events:none;display:flex;align-items:center;justify-content:center;font-size:18px;transition:left .26s linear;opacity:0;}" +
      ".ff-slash{position:absolute;bottom:52px;z-index:11;font-size:38px;pointer-events:none;opacity:0;}" +
      ".ff-slash.pop{animation:ffSlashFx .36s ease-out forwards;}" +
      ".ff-dmg-pop{position:absolute;bottom:108px;z-index:14;font-weight:900;font-size:15px;text-shadow:0 2px 5px #000,0 0 8px rgba(0,0,0,.95);pointer-events:none;white-space:nowrap;animation:ffFloatDmg .85s ease-out forwards;}" +
      ".ff-hud-box{background:linear-gradient(180deg,#0c2461 0%,#08143b 100%);border:2px solid #e2e8f0;border-radius:10px;padding:8px;box-shadow:inset 0 0 12px rgba(56,189,248,.25),0 4px 14px rgba(0,0,0,.65);}" +
      ".ff-bar-bg{height:7px;border-radius:999px;background:rgba(2,6,23,.85);border:1px solid rgba(148,163,184,.3);overflow:hidden;}" +
      ".ff-bar-hp{height:100%;background:linear-gradient(90deg,#16a34a,#4ade80);transition:width .24s ease-out;}" +
      ".ff-bar-hp.low{background:linear-gradient(90deg,#dc2626,#fb7185);}" +
      ".ff-bar-atb{height:100%;background:linear-gradient(90deg,#0284c7,#38bdf8);transition:width .06s linear;}" +
      ".ff-bar-lim{height:100%;background:linear-gradient(90deg,#d97706,#fde047);transition:width .18s ease-out;}";
    document.head.appendChild(el);
  },

  // === ГЕНЕРАТОР ДЕТАЛЬНЫХ SVG-МОДЕЛЕК В СТИЛЕ FINAL FANTASY ===
  getRankGlow: function(rk) {
    var map = {
      E: "#94a3b8", D: "#34d399", C: "#38bdf8", B: "#818cf8",
      A: "#f43f5e", S: "#facc15", "S+": "#fb923c", SS: "#c084fc"
    };
    return map[rk] || "#38bdf8";
  },

  renderSpriteSvg: function(roleKey, rank, side) {
    var rkCol = this.getRankGlow(rank);
    var p = side === 0
      ? { armor: "#2563eb", trim: "#93c5fd", cape: "#1d4ed8", hair: "#fde047", eye: "#38bdf8", weapon: "#e2e8f0" }
      : { armor: "#b91c1c", trim: "#fca5a5", cape: "#7f1d1d", hair: "#e2e8f0", eye: "#f43f5e", weapon: "#fde047" };

    if (roleKey === "assassin") { p.armor = side === 0 ? "#312e81" : "#4c1d95"; p.cape = "#1e1b4b"; p.weapon = "#c084fc"; }
    else if (roleKey === "mage") { p.armor = side === 0 ? "#0369a1" : "#7e22ce"; p.trim = "#fde047"; }
    else if (roleKey === "healer") { p.armor = "#f1f5f9"; p.trim = "#f59e0b"; p.cape = "#0284c7"; }
    else if (roleKey === "tank") { p.armor = side === 0 ? "#475569" : "#78350f"; p.trim = "#facc15"; }
    else if (roleKey === "ranger") { p.armor = side === 0 ? "#065f46" : "#831843"; p.trim = "#6ee7b7"; }

    var weaponSvg = "";
    var headExtra = "";
    if (roleKey === "tank") {
      headExtra = '<path d="M27,21 L22,10 L31,16 M47,21 L52,10 L43,16" stroke="' + p.trim + '" stroke-width="2.5" fill="none"/>';
      weaponSvg =
        '<path d="M49,38 L66,42 L64,70 L55,78 L47,68 Z" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="2.2"/>' +
        '<path d="M56,46 L56,69 M50,56 L62,56" stroke="' + p.trim + '" stroke-width="2"/>' +
        '<rect x="14" y="34" width="5" height="32" rx="2" fill="#94a3b8" transform="rotate(-18 16 50)"/>' +
        '<circle cx="13" cy="31" r="7" fill="#cbd5e1" stroke="' + rkCol + '" stroke-width="2"/>';
    } else if (roleKey === "mage") {
      headExtra = '<polygon points="24,19 37,3 50,19" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="1.5"/>';
      weaponSvg =
        '<line x1="57" y1="22" x2="62" y2="86" stroke="#b45309" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="57" cy="18" r="8" fill="' + rkCol + '" opacity="0.88" stroke="#fff" stroke-width="1.8"/>' +
        '<circle cx="57" cy="18" r="3" fill="#fff"/>';
    } else if (roleKey === "healer") {
      headExtra = '<ellipse cx="37" cy="8" rx="11" ry="3.5" fill="none" stroke="#fde047" stroke-width="2.2"/>';
      weaponSvg =
        '<line x1="57" y1="26" x2="60" y2="86" stroke="#fde047" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M51,22 C51,12 64,12 64,22 C60,18 55,18 51,22 Z" fill="#fef08a" stroke="#f59e0b" stroke-width="1.5"/>';
    } else if (roleKey === "assassin") {
      headExtra = '<path d="M24,25 Q37,6 50,25 Z" fill="' + p.cape + '" stroke="' + p.trim + '" stroke-width="1.4"/>';
      weaponSvg =
        '<polygon points="52,48 77,32 69,46 53,54" fill="' + p.weapon + '" stroke="#fff" stroke-width="1"/>' +
        '<polygon points="22,52 6,66 15,67 26,57" fill="' + p.weapon + '" stroke="#fff" stroke-width="1"/>';
    } else if (roleKey === "ranger") {
      weaponSvg =
        '<path d="M52,20 Q72,50 52,78" fill="none" stroke="#d97706" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="52" y1="22" x2="52" y2="76" stroke="#e2e8f0" stroke-width="1.2"/>' +
        '<line x1="40" y1="49" x2="73" y2="49" stroke="' + rkCol + '" stroke-width="2.4"/>' +
        '<polygon points="78,49 70,45 70,53" fill="#fde047"/>';
    } else if (roleKey === "scout") {
      weaponSvg =
        '<line x1="20" y1="74" x2="74" y2="18" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>' +
        '<polygon points="79,13 67,18 73,25" fill="' + rkCol + '" stroke="#fff" stroke-width="1"/>';
    } else {
      // Fighter / Warrior: FF-style Buster Greatsword!
      headExtra = '<polygon points="25,18 29,8 35,15 41,7 46,16 51,13 48,22 26,22" fill="' + p.hair + '"/>';
      weaponSvg =
        '<polygon points="50,48 79,12 82,19 56,55" fill="#e2e8f0" stroke="' + rkCol + '" stroke-width="1.8"/>' +
        '<line x1="47" y1="46" x2="58" y2="57" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>';
    }

    return '<svg viewBox="0 0 84 96" width="84" height="96" xmlns="http://www.w3.org/2000/svg">' +
      // Плащ
      '<path d="M27,36 L14,82 L32,78 L34,42 Z" fill="' + p.cape + '" opacity="0.9"/>' +
      // Ноги и сапоги
      '<rect x="28" y="64" width="8" height="24" rx="3" fill="#1e293b"/>' +
      '<rect x="39" y="64" width="8" height="24" rx="3" fill="#1e293b"/>' +
      '<rect x="27" y="81" width="11" height="8" rx="3" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="1.2"/>' +
      '<rect x="39" y="81" width="11" height="8" rx="3" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="1.2"/>' +
      // Торс / Кираса
      '<path d="M25,36 L49,36 L46,66 L28,66 Z" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="1.8"/>' +
      '<rect x="28" y="59" width="18" height="5" fill="#f59e0b"/>' +
      // Наплечники
      '<ellipse cx="25" cy="39" rx="7" ry="5" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="1.6"/>' +
      '<ellipse cx="49" cy="39" rx="7" ry="5" fill="' + p.armor + '" stroke="' + p.trim + '" stroke-width="1.6"/>' +
      // Голова и глаза
      '<circle cx="37" cy="24" r="10.5" fill="#fde68a" stroke="#1e293b" stroke-width="1.4"/>' +
      headExtra +
      '<rect x="39" y="22" width="4.5" height="3" rx="1" fill="' + p.eye + '"/>' +
      '<rect x="32" y="22" width="3.5" height="3" rx="1" fill="' + p.eye + '"/>' +
      // Рука и Оружие
      '<path d="M46,40 L55,52" stroke="' + p.armor + '" stroke-width="6" stroke-linecap="round"/>' +
      weaponSvg +
    '</svg>';
  },

  // === ПОДБОР ПАРЫ ОХОТНИКОВ И ЧЕСТНЫЙ РАСЧЁТ КОЭФФИЦИЕНТОВ ===
  makeFighterCopy: function(h) {
    var rk = h.officialRank || h.rank || "B";
    var role = h.roleKey || "fighter";
    var baseHp = Math.max(400, h.hp || 800);
    var baseAtk = Math.max(45, h.atk || 90);
    var baseDef = Math.max(15, h.def || 30);
    // Нормализуем длительность боя (~8–14 ходов), сохраняя реальное соотношение сил пары!
    var spdMap = { assassin: 1.24, ranger: 1.16, scout: 1.18, fighter: 1.04, mage: 1.00, healer: 0.96, tank: 0.88 };
    return {
      id: h.id,
      name: h.name,
      flag: h.flag || "🇰🇷",
      rank: rk,
      role: h.role || "Боец",
      roleKey: role,
      guild: h.guild || "Одиночка",
      signature: h.signature || "Удар Маны",
      power: h.power || 500,
      hp: baseHp,
      maxHp: baseHp,
      atk: baseAtk,
      def: baseDef,
      crit: Math.min(48, h.crit || 18),
      spd: spdMap[role] || 1.0,
      atb: Math.floor(Math.random() * 25),
      limit: 0,
      shield: 0,
      isRanged: (role === "mage" || role === "ranger" || role === "healer")
    };
  },

  simulatePairWinRate: function(f0, f1) {
    var wins0 = 0, runs = 220;
    for (var r = 0; r < runs; r++) {
      var a = { hp: f0.maxHp, maxHp: f0.maxHp, atk: f0.atk, def: f0.def, crit: f0.crit, spd: f0.spd, atb: 0, lim: 0, role: f0.roleKey, sh: 0 };
      var b = { hp: f1.maxHp, maxHp: f1.maxHp, atk: f1.atk, def: f1.def, crit: f1.crit, spd: f1.spd, atb: 0, lim: 0, role: f1.roleKey, sh: 0 };
      var guard = 0;
      while (a.hp > 0 && b.hp > 0 && guard < 400) {
        guard += 1;
        a.atb += a.spd * 12;
        b.atb += b.spd * 12;
        var actors = [];
        if (a.atb >= 100) actors.push([a, b]);
        if (b.atb >= 100) actors.push([b, a]);
        for (var i = 0; i < actors.length; i++) {
          var att = actors[i][0], def = actors[i][1];
          if (att.hp <= 0 || def.hp <= 0) continue;
          att.atb -= 100;
          var isLim = att.lim >= 100;
          if (isLim) att.lim = 0;
          if (isLim && att.role === "healer") {
            att.hp = Math.min(att.maxHp, att.hp + Math.round(att.maxHp * 0.24));
          }
          if (isLim && att.role === "tank") {
            att.sh += Math.round(att.maxHp * 0.18);
          }
          var dodgeCh = def.role === "assassin" ? 0.14 : (def.role === "scout" ? 0.12 : 0.06);
          if (!isLim && Math.random() < dodgeCh) continue;
          var raw = att.atk * (isLim ? 1.85 : (0.9 + Math.random() * 0.22));
          var red = raw - def.def * (isLim ? 0.35 : 0.62);
          var dmg = Math.max(Math.round(att.atk * 0.32), Math.round(red));
          if (Math.random() * 100 < att.crit + (isLim ? 20 : 0)) dmg = Math.round(dmg * 1.55);
          if (def.sh > 0) {
            var abs = Math.min(def.sh, dmg);
            def.sh -= abs; dmg -= abs;
          }
          def.hp -= dmg;
          att.lim = Math.min(100, att.lim + 24);
          def.lim = Math.min(100, def.lim + 32);
        }
      }
      if (a.hp > 0) wins0 += 1;
    }
    return Math.max(0.18, Math.min(0.82, wins0 / runs));
  },

  rollMatch: function() {
    var st = this.st;
    if (st.running) return;
    var all = (SL.data.hunters || []).map(function(h) {
      return SL.core.world && SL.core.world.getHunterSnapshot ? SL.core.world.getHunterSnapshot(h) : h;
    }).filter(function(h) {
      return h && !h.isDead && h.id !== "kr_jinwoo" && (h.hp || 0) > 40;
    });

    var pool = all.filter(function(h) {
      var rk = h.officialRank || h.rank || "C";
      if (st.league === "MID") return rk === "D" || rk === "C" || rk === "B";
      if (st.league === "A") return rk === "A";
      if (st.league === "TOP") return rk === "S" || rk === "S+" || rk === "SS";
      return rk !== "E";
    });
    if (pool.length < 2) pool = all;
    if (pool.length < 2) return;

    // Берём случайного первого бойца и подбираем близкого по мощи соперника (0.65x..1.5x)
    var fA = pool[Math.floor(Math.random() * pool.length)];
    var near = pool.filter(function(x) {
      return x.id !== fA.id && x.power >= fA.power * 0.62 && x.power <= fA.power * 1.62;
    });
    var fB = near.length ? near[Math.floor(Math.random() * near.length)] : pool.find(function(x) { return x.id !== fA.id; });
    if (!fB) return;

    var c0 = this.makeFighterCopy(fA);
    var c1 = this.makeFighterCopy(fB);
    // Нормализуем HP так, чтобы дуэль гарантированно длилась ~8-13 ходов (зрелищно, не за 2 секунды и не на 3 минуты!)
    var avgAtk = Math.max(40, (c0.atk + c1.atk) / 2);
    var targetHpBase = avgAtk * 7.5;
    var ratio01 = Math.max(0.75, Math.min(1.35, c0.maxHp / Math.max(1, c1.maxHp)));
    c0.maxHp = Math.round(targetHpBase * Math.sqrt(ratio01)); c0.hp = c0.maxHp;
    c1.maxHp = Math.round(targetHpBase / Math.sqrt(ratio01)); c1.hp = c1.maxHp;

    var p0 = this.simulatePairWinRate(c0, c1);
    var p1 = 1 - p0;
    st.fighters = [c0, c1];
    st.odds = [
      Number(Math.max(1.22, Math.min(5.2, 0.94 / p0)).toFixed(2)),
      Number(Math.max(1.22, Math.min(5.2, 0.94 / p1)).toFixed(2))
    ];
    st.winner = -1;
    st.bannerTxt = "";
    st.lastMsg = "Выбери бойца и жми «⚔️ НАЧАТЬ ДУЭЛЬ»!";
  },

  openArenaBets: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    if (SL.core.casinoPlus) SL.core.casinoPlus.stopAllTimers();
    this.stopAllTimers();
    this.injectStyles();
    if (this.st.fighters.length < 2 || this.st.winner !== -1) this.rollMatch();
    this.renderModal();
  },

  setLeague: function(lg) {
    if (this.st.running) return;
    this.st.league = lg;
    this.rollMatch();
    this.renderModal();
  },

  setPick: function(idx) {
    if (this.st.running) return;
    this.st.pick = idx;
    this.renderModal();
  },

  setBet: function(val) {
    if (this.st.running) return;
    this.st.bet = val;
    this.renderModal();
  },

  toggleSpeed: function() {
    this.st.speed = this.st.speed === 1 ? 2 : 1;
    var btn = document.getElementById("ff-spd-btn");
    if (btn) btn.textContent = this.st.speed === 2 ? "⏩ ×2" : "▶ ×1";
  },

  rerollMatch: function() {
    if (this.st.running) return;
    this.rollMatch();
    this.renderModal();
  },

  // === ЖИВАЯ FINAL FANTASY АНИМАЦИЯ ХОДА ===
  spawnPop: function(sideIdx, text, color) {
    var stage = document.getElementById("ff-arena-stage");
    if (!stage) return;
    var pop = document.createElement("div");
    pop.className = "ff-dmg-pop";
    pop.style.left = sideIdx === 0 ? "22%" : "78%";
    pop.style.color = color || "#ffffff";
    pop.textContent = text;
    stage.appendChild(pop);
    this.addTimer(setTimeout(function() { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 880));
  },

  showBanner: function(txt) {
    var bn = document.getElementById("ff-limit-bn");
    if (!bn) return;
    bn.textContent = txt;
    bn.classList.add("show");
    this.addTimer(setTimeout(function() { bn.classList.remove("show"); }, 1150 / this.st.speed));
  },

  updateBarsDOM: function() {
    for (var i = 0; i < 2; i++) {
      var f = this.st.fighters[i];
      if (!f) continue;
      var hpPct = Math.max(0, Math.round((f.hp / Math.max(1, f.maxHp)) * 100));
      var hpBar = document.getElementById("ff-hp-" + i);
      var hpTxt = document.getElementById("ff-hptxt-" + i);
      var atbBar = document.getElementById("ff-atb-" + i);
      var limBar = document.getElementById("ff-lim-" + i);
      if (hpBar) {
        hpBar.style.width = hpPct + "%";
        if (hpPct <= 30) hpBar.classList.add("low");
        else hpBar.classList.remove("low");
      }
      if (hpTxt) hpTxt.textContent = Math.max(0, f.hp).toLocaleString("ru-RU") + (f.shield > 0 ? (" (🛡" + f.shield + ")") : "");
      if (atbBar) atbBar.style.width = Math.min(100, Math.round(f.atb)) + "%";
      if (limBar) limBar.style.width = Math.min(100, Math.round(f.limit)) + "%";
    }
  },

  executeTurn: function(attIdx) {
    var self = this, st = this.st;
    var defIdx = 1 - attIdx;
    var att = st.fighters[attIdx], def = st.fighters[defIdx];
    if (!att || !def || att.hp <= 0 || def.hp <= 0) return;

    this._busyAnim = true;
    att.atb = 0;
    var spd = st.speed || 1;
    var isLim = att.limit >= 100;
    if (isLim) att.limit = 0;

    var attEl = document.getElementById("ff-f-" + attIdx);
    var defEl = document.getElementById("ff-f-" + defIdx);
    var slashEl = document.getElementById("ff-slash-" + defIdx);
    var projEl = document.getElementById("ff-proj");
    var logEl = document.getElementById("ff-battle-log");

    if (isLim) {
      this.showBanner("⚡ ЛИМИТ-БРЕЙК: " + att.name + " — «" + att.signature + "»!");
      if (SL.core.audio) SL.core.audio.playSfx("jackpot");
    }

    // Спецэффекты хила/щита на Лимите
    if (isLim && att.roleKey === "healer") {
      var heal = Math.round(att.maxHp * 0.24);
      att.hp = Math.min(att.maxHp, att.hp + heal);
      this.spawnPop(attIdx, "💚 +" + heal.toLocaleString("ru-RU"), "#4ade80");
    }
    if (isLim && att.roleKey === "tank") {
      var sh = Math.round(att.maxHp * 0.18);
      att.shield += sh;
      this.spawnPop(attIdx, "🛡 +" + sh.toLocaleString("ru-RU"), "#38bdf8");
    }

    // Анимация удара: Ближний бой (рывок) vs Дальний/Магия (снаряд)
    if (att.isRanged) {
      if (attEl) attEl.classList.add("cast-glow");
      if (projEl) {
        projEl.textContent = att.roleKey === "ranger" ? "🏹" : (att.roleKey === "healer" ? "✨" : (isLim ? "☄️" : "🔥"));
        projEl.style.transition = "none";
        projEl.style.left = attIdx === 0 ? "22%" : "72%";
        projEl.style.opacity = "1";
        void projEl.offsetWidth;
        projEl.style.transition = "left " + (240 / spd) + "ms linear";
        projEl.style.left = attIdx === 0 ? "72%" : "22%";
      }
    } else {
      if (attEl) attEl.classList.add(attIdx === 0 ? "lunge-l" : "lunge-r");
    }

    this.addTimer(setTimeout(function() {
      if (projEl) projEl.style.opacity = "0";
      var dodgeCh = def.roleKey === "assassin" ? 0.14 : (def.roleKey === "scout" ? 0.12 : 0.06);
      var dodged = !isLim && (Math.random() < dodgeCh);

      if (dodged) {
        self.spawnPop(defIdx, "💨 УКЛОН!", "#bae6fd");
        if (logEl) logEl.textContent = "💨 " + def.name + " ловко уклонился от выпада " + att.name + "!";
        if (SL.core.audio) SL.core.audio.playSfx("ui_click");
      } else {
        var raw = att.atk * (isLim ? 1.85 : (0.90 + Math.random() * 0.22));
        var red = raw - def.def * (isLim ? 0.35 : 0.62);
        var dmg = Math.max(Math.round(att.atk * 0.32), Math.round(red));
        var isCrit = Math.random() * 100 < (att.crit + (isLim ? 20 : 0));
        if (isCrit) dmg = Math.round(dmg * 1.55);

        var blocked = 0;
        if (def.shield > 0) {
          blocked = Math.min(def.shield, dmg);
          def.shield -= blocked;
          dmg -= blocked;
        }
        def.hp = Math.max(0, def.hp - dmg);
        att.limit = Math.min(100, att.limit + (isLim ? 0 : 25));
        def.limit = Math.min(100, def.limit + 33);

        if (defEl) {
          defEl.classList.add("hit");
          self.addTimer(setTimeout(function() { if (defEl) defEl.classList.remove("hit"); }, 310 / spd));
        }
        if (slashEl) {
          slashEl.textContent = isLim ? "💥" : (att.isRanged ? "✨" : "⚔️");
          slashEl.classList.remove("pop");
          void slashEl.offsetWidth;
          slashEl.classList.add("pop");
        }
        var popTxt = (isCrit ? "⚡КРИТ -" : "-") + dmg.toLocaleString("ru-RU") + (blocked > 0 ? " 🛡" : "");
        self.spawnPop(defIdx, popTxt, isLim ? "#fde047" : (isCrit ? "#fb923c" : "#fda4af"));
        if (logEl) {
          logEl.textContent = (isLim ? "⚡ " : "⚔️ ") + att.name + " → " + def.name + ": -" + dmg.toLocaleString("ru-RU") + " ОЗ" + (isCrit ? " (КРИТ!)" : "") + "!";
        }
        if (SL.core.audio) SL.core.audio.playSfx(isCrit || isLim ? "coin" : "ui_click");
      }

      self.updateBarsDOM();

      self.addTimer(setTimeout(function() {
        if (attEl) attEl.classList.remove("lunge-l", "lunge-r", "cast-glow");
        if (def.hp <= 0) {
          self.finishMatch(attIdx);
        } else {
          self._busyAnim = false;
        }
      }, 240 / spd));
    }, 250 / spd));
  },

  startDuel: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s || st.running) return;
    if (st.fighters.length < 2 || st.winner !== -1) this.rollMatch();
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    if (SL.core.casinoPlus) SL.core.casinoPlus.addVipXp(s, 5);
    st.running = true;
    st.winner = -1;
    st.fighters[0].hp = st.fighters[0].maxHp; st.fighters[0].atb = 10; st.fighters[0].limit = 0; st.fighters[0].shield = 0;
    st.fighters[1].hp = st.fighters[1].maxHp; st.fighters[1].atb = 10; st.fighters[1].limit = 0; st.fighters[1].shield = 0;
    st.lastMsg = "⚔️ ГОНГ! Бойцы вышли на Арену!";
    SL.core.state.saveRun();
    this.renderModal();
    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");

    var self = this;
    this._loop = setInterval(function() {
      if (!st.running || self._busyAnim) return;
      var stepM = 4.6 * (st.speed || 1);
      st.fighters[0].atb = Math.min(100, st.fighters[0].atb + st.fighters[0].spd * stepM);
      st.fighters[1].atb = Math.min(100, st.fighters[1].atb + st.fighters[1].spd * stepM);
      self.updateBarsDOM();

      if (st.fighters[0].atb >= 100 && st.fighters[1].atb >= 100) {
        self.executeTurn(Math.random() < 0.5 ? 0 : 1);
      } else if (st.fighters[0].atb >= 100) {
        self.executeTurn(0);
      } else if (st.fighters[1].atb >= 100) {
        self.executeTurn(1);
      }
    }, 55);
  },

  finishMatch: function(winIdx) {
    var s = SL.core.state.run, st = this.st;
    this.stopAllTimers();
    st.winner = winIdx;
    var winF = st.fighters[winIdx];
    var loseF = st.fighters[1 - winIdx];

    var winEl = document.getElementById("ff-f-" + winIdx);
    var loseEl = document.getElementById("ff-f-" + (1 - winIdx));
    if (winEl) winEl.classList.add("win");
    if (loseEl) loseEl.classList.add("ko");

    var wonBet = (winIdx === st.pick);
    if (wonBet) {
      var payout = Math.round(st.bet * st.odds[winIdx]);
      s.won += payout;
      st.lastMsg = "🏆 ПОБЕДИЛ " + winF.name.toUpperCase() + "! Ставка ×" + st.odds[winIdx] + " сыграла → +₩" + payout.toLocaleString("ru-RU") + "!";
      if (SL.core.audio) SL.core.audio.playSfx(st.odds[winIdx] >= 2.5 ? "jackpot" : "victory");
      SL.ui.toast("⚔️ Ставка на Арену: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    } else {
      st.lastMsg = "💀 Победил " + winF.name + " (K.O. для " + loseF.name + "). Ставка сгорела.";
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
    }

    st.history.unshift({ name: winF.name.split(" ")[0], won: wonBet, odd: st.odds[winIdx] });
    if (st.history.length > 6) st.history.pop();
    SL.core.state.saveRun();

    var self = this;
    this.addTimer(setTimeout(function() {
      self.renderModal();
      SL.ui.render();
    }, 650));
  },

  renderModal: function() {
    var s = SL.core.state.run, st = this.st;
    if (!s) return;
    if (st.fighters.length < 2) this.rollMatch();
    var f0 = st.fighters[0], f1 = st.fighters[1];
    var run = st.running;

    var hp0Pct = Math.max(0, Math.round((f0.hp / Math.max(1, f0.maxHp)) * 100));
    var hp1Pct = Math.max(0, Math.round((f1.hp / Math.max(1, f1.maxHp)) * 100));
    var aura0 = this.getRankGlow(f0.rank), aura1 = this.getRankGlow(f1.rank);

    var stageHtml =
      '<div id="ff-arena-stage" class="ff-stage">' +
        '<div id="ff-limit-bn" class="ff-limit-banner"></div>' +
        '<div class="ff-floor"></div>' +
        '<div class="ff-rune-ring"></div>' +
        '<div id="ff-proj" class="ff-proj" style="left:50%;">🔥</div>' +
        '<div id="ff-slash-0" class="ff-slash" style="left:16%;">⚔️</div>' +
        '<div id="ff-slash-1" class="ff-slash" style="right:16%;">⚔️</div>' +
        // Левый боец
        '<div id="ff-f-0" class="ff-fighter left' + (st.winner === 0 ? " win" : (st.winner === 1 ? " ko" : "")) + '">' +
          '<div class="ff-aura" style="background:radial-gradient(ellipse,' + aura0 + '66,transparent 70%);"></div>' +
          '<div class="ff-shadow"></div>' +
          '<div class="ff-spr-wrap"><div class="ff-spr-inner">' + this.renderSpriteSvg(f0.roleKey, f0.rank, 0) + '</div></div>' +
        '</div>' +
        // Правый боец
        '<div id="ff-f-1" class="ff-fighter right' + (st.winner === 1 ? " win" : (st.winner === 0 ? " ko" : "")) + '">' +
          '<div class="ff-aura" style="background:radial-gradient(ellipse,' + aura1 + '66,transparent 70%);"></div>' +
          '<div class="ff-shadow"></div>' +
          '<div class="ff-spr-wrap"><div class="ff-spr-inner">' + this.renderSpriteSvg(f1.roleKey, f1.rank, 1) + '</div></div>' +
        '</div>' +
        // Кнопка скорости на сцене во время боя
        (run ? '<button id="ff-spd-btn" class="chip active" style="position:absolute;top:6px;right:6px;z-index:13;padding:3px 8px !important;font-size:10.5px !important;" onclick="SL.core.arenaBets152.toggleSpeed()">' + (st.speed === 2 ? "⏩ ×2" : "▶ ×1") + '</button>' : '') +
      '</div>';

    // Классический FF-HUD внизу арены
    function hudCol(f, idx, hpPct) {
      var isPick = st.pick === idx;
      var borderC = st.winner === idx ? "#fde047" : (isPick ? "#38bdf8" : "rgba(148,163,184,0.28)");
      return '<div style="padding:6px;border-radius:8px;cursor:pointer;border:1.5px solid ' + borderC + ';background:' + (isPick ? "rgba(56,189,248,0.14)" : "rgba(2,6,23,0.45)") + ';" onclick="SL.core.arenaBets152.setPick(' + idx + ')">' +
        '<div class="row-between" style="font-size:11px;margin-bottom:3px;">' +
          '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:74%;">' + (isPick ? "🎯" : "") + '<span class="rank-badge rank-' + f.rank + '" style="font-size:9px;padding:1px 4px;">' + f.rank + '</span> <b>' + f.name + '</b></span>' +
          '<span class="txt-gold" style="font-weight:900;">×' + st.odds[idx] + '</span>' +
        '</div>' +
        '<div class="txt-dim" style="font-size:9.5px;margin-bottom:4px;">' + f.role + ' • АТК ' + f.atk + ' • Защ ' + f.def + '</div>' +
        '<div class="row-between" style="font-size:9.5px;color:#86efac;"><span>HP</span><b id="ff-hptxt-' + idx + '">' + Math.max(0, f.hp).toLocaleString("ru-RU") + '</b></div>' +
        '<div class="ff-bar-bg" style="margin-bottom:3px;"><div id="ff-hp-' + idx + '" class="ff-bar-hp' + (hpPct <= 30 ? " low" : "") + '" style="width:' + hpPct + '%;"></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">' +
          '<div><div style="font-size:8.5px;color:#7dd3fc;">ATB</div><div class="ff-bar-bg" style="height:5px;"><div id="ff-atb-' + idx + '" class="ff-bar-atb" style="width:' + Math.round(f.atb) + '%;"></div></div></div>' +
          '<div><div style="font-size:8.5px;color:#fde047;">LIMIT</div><div class="ff-bar-bg" style="height:5px;"><div id="ff-lim-' + idx + '" class="ff-bar-lim" style="width:' + Math.round(f.limit) + '%;"></div></div></div>' +
        '</div>' +
      '</div>';
    }

    var leagues = '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' +
      [["ALL","Все"],["MID","D–B"],["A","A-Лига"],["TOP","S / SS"]].map(function(p) {
        return '<button class="chip ' + (st.league === p[0] ? "active" : "") + '" style="text-align:center;padding:4px 2px !important;font-size:10.5px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaBets152.setLeague(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    var bets = [25000, 100000, 500000, 2000000, 5000000];
    var betRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М") : ((b / 1000) + "к");
      return '<button class="chip ' + (st.bet === b ? "active" : "") + '" style="text-align:center;padding:5px 2px !important;font-size:10.5px !important;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaBets152.setBet(' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';

    var pickF = st.fighters[st.pick];
    var histHtml = st.history.map(function(h) {
      return '<span class="cas-hist-dot" style="background:' + (h.won ? "#059669" : "#475569") + ';">' + (h.won ? "✔ " : "✕ ") + h.name + ' ×' + h.odd + '</span>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ ⚔️ ТОТАЛИЗАТОР АРЕНЫ • FF-ДУЭЛИ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:11.5px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><button class="btn btn-ghost" style="width:auto;padding:3px 8px;font-size:10.5px;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaBets152.rerollMatch()">🔄 Другая пара</button></div>' +
        leagues +
        stageHtml +
        '<div class="ff-hud-box"><div class="grid-2" style="gap:6px;">' + hudCol(f0, 0, hp0Pct) + hudCol(f1, 1, hp1Pct) + '</div></div>' +
        '<div id="ff-battle-log" class="card" style="text-align:center;font-weight:800;font-size:11.5px;padding:6px;">' + st.lastMsg + '</div>' +
        (histHtml ? '<div class="cas-hist-row">' + histHtml + '</div>' : '') +
        betRow +
        '<button class="btn btn-gold" style="min-height:50px;font-size:14.5px;font-weight:900;" ' + (run ? "disabled" : "") + ' onclick="SL.core.arenaBets152.startDuel()">' +
          (run ? "⚔️ ИДЁТ ДУЭЛЬ НА АРЕНЕ..." : (st.winner !== -1 ? ("⚔️ НОВАЯ ДУЭЛЬ • ₩" + st.bet.toLocaleString("ru-RU")) : ("⚔️ ПОСТАВИТЬ НА " + pickF.name.toUpperCase() + " (×" + st.odds[st.pick] + ")"))) +
        '</button>' +
      '</div>'
    );
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ТОТАЛИЗАТОРА АРЕНЫ (FF) В КАЗИНО + ВЕРСИЯ v1.5.2
// ==========================================
(function() {
  SL.core.arenaBets152.injectStyles();

  if (SL.core.casinoPlus) {
    var origStop152 = SL.core.casinoPlus.stopAllTimers;
    SL.core.casinoPlus.stopAllTimers = function() {
      if (origStop152) origStop152.call(this);
      SL.core.arenaBets152.stopAllTimers();
    };

    var origVip152 = SL.core.casinoPlus.renderVipSectionHtml;
    SL.core.casinoPlus.renderVipSectionHtml = function() {
      var html = origVip152.call(this);
      html = html.replace("9 ИНТЕРАКТИВНЫХ ИГР • ∞ БЕЗ ЛИМИТА", "10 ИНТЕРАКТИВНЫХ ИГР • ∞ БЕЗ ЛИМИТА");

      var arenaTile =
        '<button class="cas-vip-tile" style="grid-column:1/-1;border-color:#60a5fa;background:linear-gradient(135deg,rgba(12,36,97,0.96),rgba(76,29,149,0.92),rgba(15,23,42,0.98));box-shadow:0 0 18px rgba(96,165,250,0.32);" onclick="SL.core.arenaBets152.openArenaBets()">' +
          '<div class="row-between" style="width:100%;"><span><span style="font-size:20px;">⚔️</span> <b style="font-size:14px;">Тотализатор Арены (FF-Дуэли)</b></span><span class="pill pill-gold">NEW • ATB</span></div>' +
          '<span style="font-size:11px;color:#bfdbfe;">Живые дуэли моделек охотников с ATB, снарядами и Лимит-Брейками • ставки до 5М ₩</span>' +
        '</button>';

      // Ставим Тотализатор Арены в самый верх VIP-сетки, чтобы сразу бросался в глаза!
      var gridStart = html.indexOf('<div class="cas-vip-grid">');
      if (gridStart !== -1) {
        var ins = gridStart + '<div class="cas-vip-grid">'.length;
        html = html.slice(0, ins) + arenaTile + html.slice(ins);
      }
      return html;
    };
  }

  // Версия v1.5.2 (Этап 3/4)
  if (SL.core && SL.core.state) {
    var origMig152 = SL.core.state.migrateRun;
    SL.core.state.migrateRun = function(raw) {
      var s = origMig152.call(this, raw);
      if (s) s.version = "1.5.2";
      return s;
    };
    SL.core.state.VERSION = "1.5.2";
  }
  if (SL.ui && SL.ui.viewTitle) {
    var origTitle152 = SL.ui.viewTitle;
    SL.ui.viewTitle = function() {
      return origTitle152.call(this).replace(
        /v[01]\.\d+\.\d+[^<"]*/,
        "v1.5.2 (Этап 3/4) • Тотализатор Арены (FF-Дуэли с живыми модельками, ATB и Лимит-Брейками)"
      );
    };
  }
})();
