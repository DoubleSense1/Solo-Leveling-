window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 4 (v0.8.3): МИНИ-ИГРЫ СЕУЛА С РЕАЛЬНОЙ ВЫГОДОЙ!
// А. ПОДПОЛЬНОЕ КАЗИНО КАННАМА (Лимит 12 игр/день + VIP-Обменник):
//    1. 🃏 Блэкджек «21» (×2 / Натуральный 21 ×2.5 + 50 🪙)
//    2. 🎡 Рулетка Маны (×2 / ×3.5 / Зеро Монарха ×12 + 🎁 Лут-бокс!)
//    3. 🎰 Слот-машина Артефактов (Воны, Золото, 🎁 Лут-боксы, 🗝 Ключи Соло-Данжа, Джекпот ×20)
//    + VIP-Магазин: обмен VIP-очков на 🎁 Лут-боксы, Том Статов (+1) и 💍 Кольцо Короля Блефа!
// Б. 3 ПРОФИТНЫЕ МИНИ-ИГРЫ НА НАВЫК (БЕЗ СЛЕПОГО РАНДОМА!):
//    4. ⚡ Тренажёр Реакции Охотника (тайминг → бафф на день +15% крита/+10% уворота + вечный +1 AGI/PER за 3 идеала!)
//    5. 🔐 Взлом Рунного Сейфа (логика рун → Воны, Золото, Боевые гранаты/Камень Возврата + 30% Лут-бокс!)
//    6. 💎 Огранка Магических Камней (риск-крафт реальных камней до ×3.2 цены + Золото Системы!)
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.3";
}

// Уникальный артефакт Подпольного Казино Каннама
window.SL.data.casinoArtifacts = [
  {
    id: "cart_bluff_king_ring", rank: "S", slot: "ring",
    name: "Кольцо Короля Блефа", price: 0,
    mods: { crit: 14, dodge: 12, goldPct: 25, atkPct: 12 },
    desc: "VIP-приз Казино Каннама: +14% крита, +12% уворота, +12% урона и +25% Золота Системы!"
  }
];

SL.core.minigames = {
  CASINO_DAILY_LIMIT: 12,
  _reactTimer: null,
  _reactState: null,
  _bjState: null,
  _safeState: null,
  _gemState: null,
  _betAmount: 50000,
  _slotLast: ["🪙", "💎", "👑"],
  _slotMsg: "Сделай спин: 3×🎁 = Лут-бокс • 3×🗝 = Ключ Соло-Данжа • 3×👑 = ДЖЕКПОТ ×20!",
  _roulMsg: "Выбери цвет или сектор. 🟣 Зеро Монарха даёт ×12 и 🎁 Лут-бокс!",

  ensureFields: function(s) {
    if (!s) return;
    if (!s.mgState || typeof s.mgState !== "object") {
      s.mgState = {
        vipPts: 0,
        casinoDay: 0,
        casinoPlayedToday: 0,
        reactDay: 0,
        reactPerfectStreak: 0,
        reflexBuffDay: 0,
        reflexCrit: 0,
        reflexDodge: 0,
        safeDay: 0,
        gemDay: 0,
        gemCutsToday: 0,
        claimedCasinoRing: false
      };
    }
    var m = s.mgState;
    if (m.casinoDay !== s.day) { m.casinoDay = s.day; m.casinoPlayedToday = 0; }
    if (m.gemDay !== s.day) { m.gemDay = s.day; m.gemCutsToday = 0; }
  },

  stopReactLoop: function() {
    if (this._reactTimer) {
      clearInterval(this._reactTimer);
      this._reactTimer = null;
    }
  },

  getBetOptions: function(s) {
    var rIdx = SL.core.state.getRankIndex((s && s.rank) || "E");
    var base = [20000, 50000, 150000, 350000, 750000, 1500000, 3000000][rIdx] || 50000;
    return [base, base * 3, base * 8, base * 20];
  },

  setBet: function(val, reopenFn) {
    this._betAmount = val;
    if (reopenFn === "bj") this.openBlackjackModal();
    else if (reopenFn === "roul") this.openRouletteModal();
    else if (reopenFn === "slot") this.openSlotsModal();
  },

  // ==========================================
  // 1. ГЛАВНЫЙ ХАБ «🎰 КЛУБ И МИНИ-ИГРЫ СЕУЛА»
  // ==========================================
  openHubModal: function() {
    this.stopReactLoop();
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var casLeft = Math.max(0, this.CASINO_DAILY_LIMIT - m.casinoPlayedToday);
    var reactDone = (m.reactDay === s.day);
    var safeDone = (m.safeDay === s.day);
    var gemLeft = Math.max(0, 3 - (m.gemCutsToday || 0));
    var hasReflex = (m.reflexBuffDay === s.day && m.reflexCrit > 0);

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎰 КЛУБ И МИНИ-ИГРЫ СЕУЛА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.stopReactLoop();SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:12px;">' +
          '<span>💵 <b>' + s.won.toLocaleString("ru-RU") + ' ₩</b> • 💎 <b>' + s.stones + ' камн.</b></span>' +
          '<span class="pill pill-gold">🎟 VIP: ' + m.vipPts + '</span>' +
        '</div>' +
        (hasReflex ? '<div class="card" style="padding:7px 10px;border-color:var(--success);font-size:12px;">⚡ Бафф на сегодня активен: <b>+' + m.reflexCrit + '% Крита • +' + m.reflexDodge + '% Уворота</b></div>' : '') +

        '<div class="sys-title"><span>⚡ Игры на Навык (Гарантированная Выгода)</span></div>' +
        '<div class="hub-list">' +
          '<button class="hub-item hub-green" onclick="SL.core.minigames.openReactionModal()">' +
            '<div class="hub-ico-box">⚡</div>' +
            '<div class="hub-body"><div class="hub-title">Тренажёр Реакции Охотника</div><div class="hub-sub">Бафф +15% Крит/+10% Уворот на день • 3 идеала = +1 AGI/PER навсегда!</div></div>' +
            '<div class="hub-right"><span class="pill ' + (reactDone ? "" : "pill-gold") + '">' + (reactDone ? "✔ Завтра" : (m.reactPerfectStreak + "/3")) + '</span><span class="hub-arrow">›</span></div>' +
          '</button>' +
          '<button class="hub-item hub-violet" onclick="SL.core.minigames.openSafeModal()">' +
            '<div class="hub-ico-box">🔐</div>' +
            '<div class="hub-body"><div class="hub-title">Взлом Рунного Сейфа</div><div class="hub-sub">Логика рун → Воны, Золото, Гранаты/Телепорт + 30% 🎁 Лут-бокс!</div></div>' +
            '<div class="hub-right"><span class="pill ' + (safeDone ? "" : "pill-violet") + '">' + (safeDone ? "✔ Взломан" : "1/день") + '</span><span class="hub-arrow">›</span></div>' +
          '</button>' +
          '<button class="hub-item hub-gold" onclick="SL.core.minigames.openGemCutModal()">' +
            '<div class="hub-ico-box">💎</div>' +
            '<div class="hub-body"><div class="hub-title">Огранка Магических Камней</div><div class="hub-sub">Преврати свои камни (' + s.stones + ' шт.) в ×1.75–×3.2 Вон + 🪙 Золото!</div></div>' +
            '<div class="hub-right"><span class="pill pill-gold">' + gemLeft + '/3</span><span class="hub-arrow">›</span></div>' +
          '</button>' +
        '</div>' +

        '<div class="sys-title"><span>🎰 Подпольное Казино Каннама (Лимит: ' + casLeft + '/' + this.CASINO_DAILY_LIMIT + ')</span></div>' +
        '<div class="action-tile-grid">' +
          '<button class="action-tile tile-gold" onclick="SL.core.minigames.openBlackjackModal()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🃏</span><span class="action-tile-tag">×2 / ×2.5</span></div>' +
            '<div class="action-tile-title">Блэкджек 21</div>' +
            '<div class="action-tile-sub">21 = ×2.5 + 50 🪙</div>' +
          '</button>' +
          '<button class="action-tile tile-danger" onclick="SL.core.minigames.openRouletteModal()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🎡</span><span class="action-tile-tag">до ×12</span></div>' +
            '<div class="action-tile-title">Рулетка Маны</div>' +
            '<div class="action-tile-sub">Зеро = ×12 + 🎁</div>' +
          '</button>' +
          '<button class="action-tile tile-violet" onclick="SL.core.minigames.openSlotsModal()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🎰</span><span class="action-tile-tag">Джекпот</span></div>' +
            '<div class="action-tile-title">Слот Артефактов</div>' +
            '<div class="action-tile-sub">🎁 Боксы и 🗝 Ключи</div>' +
          '</button>' +
          '<button class="action-tile tile-blue" onclick="SL.core.minigames.openVipShopModal()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🎟</span><span class="action-tile-tag">' + m.vipPts + ' VIP</span></div>' +
            '<div class="action-tile-title">VIP-Обменник</div>' +
            '<div class="action-tile-sub">Лут-боксы, Стат, Кольцо</div>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  },

  // ==========================================
  // 2. VIP-ОБМЕННИК КАЗИНО (РЕАЛЬНАЯ ПРОГРЕССИЯ ЗА VIP-ОЧКИ!)
  // ==========================================
  openVipShopModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var hasRing = !!m.claimedCasinoRing;

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎟 VIP-ОБМЕННИК КАННАМА • ' + m.vipPts + ' VIP ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
        '<div class="txt-dim" style="font-size:12px;">VIP-очки начисляются за каждую игру в Казино (даже при проигрыше!). Меняй их на редчайшие награды:</div>' +

        '<div class="card row-between">' +
          '<div><b>🎁 Лут-бокс Системы</b><div class="txt-dim">Шанс на Стенды, Клоны, Формы и Ключи!</div></div>' +
          '<button class="btn btn-gold" style="width:auto;min-width:98px;" ' + (m.vipPts < 40 ? "disabled" : "") + ' onclick="SL.core.minigames.buyVipReward(\'box\')">40 VIP</button>' +
        '</div>' +
        '<div class="card row-between">' +
          '<div><b>📖 Том Мастера (+1 стат)</b><div class="txt-dim">+1 свободное очко характеристик навсегда!</div></div>' +
          '<button class="btn btn-violet" style="width:auto;min-width:98px;" ' + (m.vipPts < 90 ? "disabled" : "") + ' onclick="SL.core.minigames.buyVipReward(\'stat\')">90 VIP</button>' +
        '</div>' +
        '<div class="card row-between">' +
          '<div><b>🪙 Слиток Системы (+250 🪙)</b><div class="txt-dim">Чистое Золото Системы для навыков</div></div>' +
          '<button class="btn btn-primary" style="width:auto;min-width:98px;" ' + (m.vipPts < 35 ? "disabled" : "") + ' onclick="SL.core.minigames.buyVipReward(\'gold\')">35 VIP</button>' +
        '</div>' +
        '<div class="card card-violet row-between" style="border-color:var(--gold);">' +
          '<div><b>💍 Кольцо Короля Блефа [S]</b><div class="txt-dim">+14% крит, +12% уворот, +12% ур., +25% 🪙!</div></div>' +
          '<button class="btn btn-gold" style="width:auto;min-width:98px;" ' + (hasRing || m.vipPts < 160 ? "disabled" : "") + ' onclick="SL.core.minigames.buyVipReward(\'ring\')">' + (hasRing ? "✔ Есть" : "160 VIP") + '</button>' +
        '</div>' +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  buyVipReward: function(kind) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    if (kind === "box" && m.vipPts >= 40) {
      m.vipPts -= 40;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      SL.ui.toast("🎁 Получен Лут-бокс Системы!", "gold");
    } else if (kind === "stat" && m.vipPts >= 90) {
      m.vipPts -= 90;
      s.statPoints += 1;
      SL.core.state.addLog("sys", "🎟 VIP-Клуб: Получен Том Мастера (+1 свободное очко статов)!");
      SL.ui.toast("📖 +1 очко характеристик!", "gold");
    } else if (kind === "gold" && m.vipPts >= 35) {
      m.vipPts -= 35;
      s.gold += 250;
      SL.ui.toast("🪙 +250 Золота Системы!", "gold");
    } else if (kind === "ring" && !m.claimedCasinoRing && m.vipPts >= 160) {
      m.vipPts -= 160;
      m.claimedCasinoRing = true;
      s.ringId = "cart_bluff_king_ring";
      SL.core.state.recalcDerived(false);
      SL.core.state.addLog("sys", "💍 VIP-ПРИЗ КАЗИНО: Получено и надето «Кольцо Короля Блефа» [S]!");
      SL.ui.toast("💍 Кольцо Короля Блефа надето!", "gold");
    }
    SL.core.state.saveRun();
    this.openVipShopModal();
    SL.ui.render();
  },

  // ==========================================
  // 3. 🃏 БЛЭКДЖЕК «21» (РЕАЛЬНАЯ КАРТОЧНАЯ ИГРА)
  // ==========================================
  bjDraw: function() {
    var ranks = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
    var suits = ["♠","♥","♦","♣"];
    var r = ranks[Math.floor(Math.random() * ranks.length)];
    var su = suits[Math.floor(Math.random() * suits.length)];
    return { r: r, s: su, red: (su === "♥" || su === "♦") };
  },

  bjSum: function(cards) {
    var sum = 0, aces = 0;
    cards.forEach(function(c) {
      if (c.r === "A") { sum += 11; aces += 1; }
      else if (c.r === "K" || c.r === "Q" || c.r === "J") sum += 10;
      else sum += parseInt(c.r, 10);
    });
    while (sum > 21 && aces > 0) { sum -= 10; aces -= 1; }
    return sum;
  },

  openBlackjackModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var left = Math.max(0, this.CASINO_DAILY_LIMIT - m.casinoPlayedToday);
    var opts = this.getBetOptions(s);
    if (opts.indexOf(this._betAmount) === -1) this._betAmount = opts[0];
    var bj = this._bjState;

    var betRow = '<div class="chip-row">' + opts.map(function(v) {
      return '<button class="chip ' + (SL.core.minigames._betAmount === v ? "active" : "") + '" ' + (bj && bj.active ? "disabled" : "") + ' onclick="SL.core.minigames.setBet(' + v + ',\'bj\')">' + (v >= 1000000 ? (v / 1000000).toFixed(1) + "М" : Math.round(v / 1000) + "к") + ' ₩</button>';
    }).join("") + '</div>';

    var tableHtml = "";
    if (!bj) {
      tableHtml = '<div class="card txt-dim" style="text-align:center;">Натуральный <b>21</b> с раздачи платит <b>×2.5 + 50 🪙 Золота</b>! Обычная победа — <b>×2</b> + VIP-очки.</div>' +
        '<button class="btn btn-gold" ' + (left <= 0 || s.won < this._betAmount ? "disabled" : "") + ' onclick="SL.core.minigames.bjDeal()">🃏 РАЗДАТЬ КАРТЫ (-' + this._betAmount.toLocaleString("ru-RU") + ' ₩)</button>';
    } else {
      var dCards = bj.dealer.map(function(c, idx) {
        if (bj.active && idx === 1) return '<div class="bj-card hidden-card">?</div>';
        return '<div class="bj-card ' + (c.red ? "red" : "") + '"><span>' + c.r + '</span><span style="font-size:14px;">' + c.s + '</span></div>';
      }).join("");
      var pCards = bj.player.map(function(c) {
        return '<div class="bj-card ' + (c.red ? "red" : "") + '"><span>' + c.r + '</span><span style="font-size:14px;">' + c.s + '</span></div>';
      }).join("");
      var pVal = this.bjSum(bj.player);
      var dVal = bj.active ? this.bjSum([bj.dealer[0]]) : this.bjSum(bj.dealer);

      tableHtml =
        '<div class="mg-card">' +
          '<div class="row-between" style="font-size:12px;"><b>🎩 Дилер Каннама</b><span class="pill">' + (bj.active ? (dVal + " + ?") : dVal) + '</span></div>' +
          '<div class="bj-hand">' + dCards + '</div>' +
          '<div class="row-between" style="font-size:12px;margin-top:4px;"><b class="txt-gold">👤 Твоя рука (Ставка ' + bj.bet.toLocaleString("ru-RU") + ' ₩)</b><span class="pill pill-gold">' + pVal + '</span></div>' +
          '<div class="bj-hand">' + pCards + '</div>' +
        '</div>' +
        (bj.msg ? '<div class="card ' + (bj.tone === "win" ? "" : (bj.tone === "lose" ? "card-danger" : "")) + '" style="text-align:center;font-weight:900;">' + bj.msg + '</div>' : '') +
        (bj.active
          ? '<div class="grid-2">' +
              '<button class="btn btn-primary" onclick="SL.core.minigames.bjHit()">➕ Взять карту</button>' +
              '<button class="btn btn-success-ui" onclick="SL.core.minigames.bjStand()">✋ Хватит</button>' +
            '</div>' +
            (bj.player.length === 2 && s.won >= bj.bet ? '<button class="btn btn-gold" onclick="SL.core.minigames.bjDouble()">⚡ УДВОИТЬ СТАВКУ (×2) И 1 КАРТА</button>' : '')
          : '<button class="btn btn-gold" ' + (left <= 0 || s.won < this._betAmount ? "disabled" : "") + ' onclick="SL.core.minigames.bjDeal()">🃏 Сыграть ещё (-' + this._betAmount.toLocaleString("ru-RU") + ' ₩)</button>');
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🃏 БЛЭКДЖЕК «21» • ЛИМИТ ' + left + '/' + this.CASINO_DAILY_LIMIT + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-success">' + s.won.toLocaleString("ru-RU") + ' ₩</b></span><span class="pill pill-gold">🎟 ' + m.vipPts + ' VIP</span></div>' +
        betRow +
        tableHtml +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  bjDeal: function() {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var m = s.mgState;
    if (m.casinoPlayedToday >= this.CASINO_DAILY_LIMIT) { SL.ui.toast("Дневной лимит Казино исчерпан!", "warn"); return; }
    if (s.won < this._betAmount) { SL.ui.toast("Не хватает Вон для ставки!", "danger"); return; }

    s.won -= this._betAmount;
    m.casinoPlayedToday += 1;
    var p = [this.bjDraw(), this.bjDraw()];
    var d = [this.bjDraw(), this.bjDraw()];
    this._bjState = { active: true, bet: this._betAmount, player: p, dealer: d, msg: "", tone: "" };

    if (this.bjSum(p) === 21) {
      this.bjFinish(true);
    } else {
      SL.core.state.saveRun();
      this.openBlackjackModal();
      SL.ui.render();
    }
  },

  bjHit: function() {
    var bj = this._bjState;
    if (!bj || !bj.active) return;
    bj.player.push(this.bjDraw());
    if (this.bjSum(bj.player) >= 21) this.bjFinish(false);
    else this.openBlackjackModal();
  },

  bjDouble: function() {
    var s = SL.core.state.run, bj = this._bjState;
    if (!bj || !bj.active || s.won < bj.bet) return;
    s.won -= bj.bet;
    bj.bet *= 2;
    bj.player.push(this.bjDraw());
    this.bjFinish(false);
  },

  bjStand: function() {
    this.bjFinish(false);
  },

  bjFinish: function(isNatural) {
    var s = SL.core.state.run, bj = this._bjState;
    if (!bj) return;
    bj.active = false;
    var pVal = this.bjSum(bj.player);
    while (pVal <= 21 && this.bjSum(bj.dealer) < 17) {
      bj.dealer.push(this.bjDraw());
    }
    var dVal = this.bjSum(bj.dealer);
    var m = s.mgState;

    if (pVal > 21) {
      m.vipPts += 4;
      bj.tone = "lose";
      bj.msg = "✕ Перебор (" + pVal + ")! Дилер забрал ставку (+4 VIP).";
    } else if (isNatural && dVal !== 21) {
      var prizeNat = Math.round(bj.bet * 2.5);
      s.won += prizeNat;
      s.gold += 50;
      m.vipPts += 14;
      bj.tone = "win";
      bj.msg = "👑 БЛЭКДЖЕК 21! Выигрыш +" + prizeNat.toLocaleString("ru-RU") + " ₩, +50 🪙 и +14 VIP!";
      SL.core.state.addLog("good", "🃏 Блэкджек 21: +" + prizeNat.toLocaleString("ru-RU") + " ₩ и +50 🪙!");
    } else if (dVal > 21 || pVal > dVal) {
      var prize = bj.bet * 2;
      s.won += prize;
      m.vipPts += 9;
      bj.tone = "win";
      bj.msg = "✔ ПОБЕДА (" + pVal + " vs " + dVal + ")! Выигрыш +" + prize.toLocaleString("ru-RU") + " ₩ и +9 VIP!";
    } else if (pVal === dVal) {
      s.won += bj.bet;
      m.vipPts += 3;
      bj.tone = "draw";
      bj.msg = "⚖ Ничья (" + pVal + ") — ставка возвращена (+3 VIP).";
    } else {
      m.vipPts += 4;
      bj.tone = "lose";
      bj.msg = "✕ Дилер сильнее (" + dVal + " vs " + pVal + "). (+4 VIP)";
    }

    SL.core.state.saveRun();
    this.openBlackjackModal();
    SL.ui.render();
  },

  // ==========================================
  // 4. 🎡 РУЛЕТКА МАНЫ (×2 / ×3.5 / ЗЕРО ×12 + ЛУТ-БОКС!)
  // ==========================================
  openRouletteModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var left = Math.max(0, this.CASINO_DAILY_LIMIT - m.casinoPlayedToday);
    var opts = this.getBetOptions(s);
    if (opts.indexOf(this._betAmount) === -1) this._betAmount = opts[0];
    var dis = (left <= 0 || s.won < this._betAmount) ? "disabled" : "";

    var betRow = '<div class="chip-row">' + opts.map(function(v) {
      return '<button class="chip ' + (SL.core.minigames._betAmount === v ? "active" : "") + '" onclick="SL.core.minigames.setBet(' + v + ',\'roul\')">' + (v >= 1000000 ? (v / 1000000).toFixed(1) + "М" : Math.round(v / 1000) + "к") + ' ₩</button>';
    }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎡 РУЛЕТКА МАНЫ • ЛИМИТ ' + left + '/' + this.CASINO_DAILY_LIMIT + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-success">' + s.won.toLocaleString("ru-RU") + ' ₩</b></span><span class="pill pill-gold">🎟 ' + m.vipPts + ' VIP</span></div>' +
        betRow +
        '<div class="roulette-display">' + this._roulMsg + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" ' + dis + ' onclick="SL.core.minigames.spinRoulette(\'blue\')">🔵 Синий (×2)</button>' +
          '<button class="btn btn-danger" ' + dis + ' onclick="SL.core.minigames.spinRoulette(\'red\')">🔴 Красный (×2)</button>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-gold" ' + dis + ' onclick="SL.core.minigames.spinRoulette(\'rank\')">⚡ Сектор S (×3.5)</button>' +
          '<button class="btn btn-violet" ' + dis + ' onclick="SL.core.minigames.spinRoulette(\'zero\')">🟣 Зеро (×12 + 🎁)</button>' +
        '</div>' +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  spinRoulette: function(choice) {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var m = s.mgState;
    if (m.casinoPlayedToday >= this.CASINO_DAILY_LIMIT || s.won < this._betAmount) return;

    s.won -= this._betAmount;
    m.casinoPlayedToday += 1;

    // 0 = Зеро (1/14), 1..6 = Синий, 7..12 = Красный, 13 = Сектор S (также 1..4 относятся к Сектору S для шанса ~28%)
    var num = Math.floor(Math.random() * 14);
    var color = num === 0 ? "zero" : (num <= 6 ? "blue" : "red");
    var isRankSec = (num >= 1 && num <= 4);
    var icon = color === "zero" ? "🟣 ЗЕРО (0)" : (color === "blue" ? ("🔵 Синий #" + num) : ("🔴 Красный #" + num));

    var win = 0, bonusTxt = "";
    if (choice === "zero" && color === "zero") {
      win = this._betAmount * 12;
      if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
      s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      m.vipPts += 25;
      bonusTxt = " + 🎁 ЛУТ-БОКС!";
    } else if (choice === "rank" && isRankSec) {
      win = Math.round(this._betAmount * 3.5);
      m.vipPts += 12;
    } else if (choice === color) {
      win = this._betAmount * 2;
      m.vipPts += 8;
    } else {
      m.vipPts += 4;
    }

    if (win > 0) {
      s.won += win;
      this._roulMsg = icon + '<div style="font-size:13px;color:#6ee7b7;margin-top:4px;">✔ ПОБЕДА! +' + win.toLocaleString("ru-RU") + ' ₩' + bonusTxt + '</div>';
      SL.core.state.addLog("good", "🎡 Рулетка Маны (" + icon + "): +" + win.toLocaleString("ru-RU") + " ₩" + bonusTxt);
    } else {
      this._roulMsg = icon + '<div style="font-size:13px;color:#fda4af;margin-top:4px;">✕ Мимо! (+4 VIP)</div>';
    }

    SL.core.state.saveRun();
    this.openRouletteModal();
    SL.ui.render();
  },

  // ==========================================
  // 5. 🎰 СЛОТ-МАШИНА АРТЕФАКТОВ (ЛУТ-БОКСЫ, КЛЮЧИ, ДЖЕКПОТ ×20!)
  // ==========================================
  openSlotsModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var left = Math.max(0, this.CASINO_DAILY_LIMIT - m.casinoPlayedToday);
    var opts = this.getBetOptions(s);
    if (opts.indexOf(this._betAmount) === -1) this._betAmount = opts[0];
    var dis = (left <= 0 || s.won < this._betAmount) ? "disabled" : "";

    var betRow = '<div class="chip-row">' + opts.map(function(v) {
      return '<button class="chip ' + (SL.core.minigames._betAmount === v ? "active" : "") + '" onclick="SL.core.minigames.setBet(' + v + ',\'slot\')">' + (v >= 1000000 ? (v / 1000000).toFixed(1) + "М" : Math.round(v / 1000) + "к") + ' ₩</button>';
    }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎰 СЛОТ АРТЕФАКТОВ • ЛИМИТ ' + left + '/' + this.CASINO_DAILY_LIMIT + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-success">' + s.won.toLocaleString("ru-RU") + ' ₩</b></span><span class="pill pill-gold">🎟 ' + m.vipPts + ' VIP</span></div>' +
        betRow +
        '<div class="slot-machine-row">' +
          '<div class="slot-reel">' + this._slotLast[0] + '</div>' +
          '<div class="slot-reel">' + this._slotLast[1] + '</div>' +
          '<div class="slot-reel">' + this._slotLast[2] + '</div>' +
        '</div>' +
        '<div class="card" style="text-align:center;font-size:12.5px;font-weight:800;">' + this._slotMsg + '</div>' +
        '<button class="btn btn-gold" ' + dis + ' onclick="SL.core.minigames.spinSlots()">🎰 КРУТИТЬ БАРАБАНЫ (-' + this._betAmount.toLocaleString("ru-RU") + ' ₩)</button>' +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  spinSlots: function() {
    var s = SL.core.state.run;
    this.ensureFields(s);
    var m = s.mgState;
    if (m.casinoPlayedToday >= this.CASINO_DAILY_LIMIT || s.won < this._betAmount) return;

    s.won -= this._betAmount;
    m.casinoPlayedToday += 1;

    var pool = ["🪙","🪙","🪙","💎","💎","💎","⚔️","⚔️","🎁","🎁","🗝","👑"];
    var r1 = pool[Math.floor(Math.random() * pool.length)];
    var r2 = pool[Math.floor(Math.random() * pool.length)];
    var r3 = pool[Math.floor(Math.random() * pool.length)];
    this._slotLast = [r1, r2, r3];

    if (r1 === r2 && r2 === r3) {
      if (r1 === "👑") {
        var jp = this._betAmount * 20;
        s.won += jp; s.gold += 300; m.vipPts += 35;
        this._slotMsg = "👑 ДЖЕКПОТ 3×👑! +" + jp.toLocaleString("ru-RU") + " ₩, +300 🪙 и +35 VIP!";
        SL.core.state.addLog("sys", "🎰 ДЖЕКПОТ В КАЗИНО КАННАМА! +" + jp.toLocaleString("ru-RU") + " ₩ и +300 🪙!");
      } else if (r1 === "🗝") {
        if (SL.core.repSolo) {
          SL.core.repSolo.ensureFields(s);
          var key = SL.core.repSolo.generateSoloKey(s);
          s.soloKeys.push(key);
        }
        s.won += this._betAmount * 3; m.vipPts += 25;
        this._slotMsg = "🗝 3×🗝! Выигран КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ и ×3 Вон (+25 VIP)!";
      } else if (r1 === "🎁") {
        if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
        s.systemLootboxes = (s.systemLootboxes || 0) + 1;
        s.won += this._betAmount * 2; m.vipPts += 20;
        this._slotMsg = "🎁 3×🎁! Получен 🎁 ЛУТ-БОКС СИСТЕМЫ и ×2 Вон (+20 VIP)!";
      } else {
        var w3 = this._betAmount * 5;
        s.won += w3; s.gold += 60; m.vipPts += 15;
        this._slotMsg = "🔥 ТРОЙНОЕ СОВПАДЕНИЕ (" + r1 + r2 + r3 + ")! +" + w3.toLocaleString("ru-RU") + " ₩ и +60 🪙!";
      }
    } else if (r1 === r2 || r2 === r3 || r1 === r3) {
      var pairSym = (r1 === r2 || r1 === r3) ? r1 : r2;
      var w2 = Math.round(this._betAmount * (pairSym === "👑" || pairSym === "🗝" || pairSym === "🎁" ? 1.85 : 1.35));
      s.won += w2; m.vipPts += 7;
      this._slotMsg = "✔ Пара " + pairSym + pairSym + "! Выигрыш +" + w2.toLocaleString("ru-RU") + " ₩ (+7 VIP)!";
    } else {
      m.vipPts += 4;
      this._slotMsg = "✕ Без совпадений — начислено +4 VIP-очка.";
    }

    SL.core.state.saveRun();
    this.openSlotsModal();
    SL.ui.render();
  },

  // ==========================================
  // 6. ⚡ ТРЕНАЖЁР РЕАКЦИИ ОХОТНИКА (ТАЙМИНГ → БАФФ + ВЕЧНЫЙ +1 AGI/PER!)
  // ==========================================
  openReactionModal: function() {
    this.stopReactLoop();
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var doneToday = (m.reactDay === s.day);

    this._reactState = {
      running: false, round: 1, maxRounds: 3, hits: 0, crits: 0,
      pos: 10, dir: 1, speed: 2.3, zoneStart: 36, zoneWidth: 28, critStart: 45, critWidth: 10,
      log: []
    };

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ ⚡ ТРЕНАЖЁР РЕАКЦИИ ОХОТНИКА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.stopReactLoop();SL.core.minigames.openHubModal()">←</button></div>' +
        '<div class="card" style="font-size:12px;">Останови луч в <b>зелёной/золотой зоне</b> 3 раза подряд!<br>• 3/3 попадания → <b>Бафф дня +15% Крит / +10% Уворот</b> + прогресс к вечному <b>+1 AGI/PER</b> (' + m.reactPerfectStreak + '/3)!<br>• 2/3 → Бафф +8% Крит / +6% Уворот + EXP.</div>' +
        '<div id="mg-react-area" class="stack">' +
          (doneToday
            ? '<div class="card" style="text-align:center;border-color:var(--success);">✔ Тренировка реакции сегодня уже пройдена! Приходи завтра.<br>Прогресс до вечного +1 AGI/PER: <b class="txt-gold">' + m.reactPerfectStreak + ' / 3</b></div>'
            : '<button class="btn btn-primary" onclick="SL.core.minigames.startReactionRound()">⚡ НАЧАТЬ 3 РАУНДА РЕАКЦИИ</button>') +
        '</div>' +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.stopReactLoop();SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  startReactionRound: function() {
    var st = this._reactState;
    if (!st) return;
    this.stopReactLoop();

    // Сужаем зону и ускоряем маркер с каждым раундом!
    st.running = true;
    st.pos = 4;
    st.dir = 1;
    st.speed = 2.0 + (st.round - 1) * 0.95;
    st.zoneWidth = Math.max(18, 30 - (st.round - 1) * 5);
    st.zoneStart = 20 + Math.floor(Math.random() * (60 - st.zoneWidth));
    st.critWidth = 8;
    st.critStart = st.zoneStart + Math.floor((st.zoneWidth - st.critWidth) / 2);

    var area = document.getElementById("mg-react-area");
    if (!area) return;
    area.innerHTML =
      '<div class="row-between" style="font-size:12.5px;"><b>Раунд ' + st.round + ' / ' + st.maxRounds + '</b><span class="pill pill-gold">Попаданий: ' + st.hits + '</span></div>' +
      '<div class="react-track">' +
        '<div class="react-zone-good" style="left:' + st.zoneStart + '%;width:' + st.zoneWidth + '%;"></div>' +
        '<div class="react-zone-crit" style="left:' + st.critStart + '%;width:' + st.critWidth + '%;"></div>' +
        '<div id="mg-react-cur" class="react-cursor" style="left:' + st.pos + '%;"></div>' +
      '</div>' +
      '<button class="btn btn-gold" style="min-height:60px;font-size:17px;" onclick="SL.core.minigames.tapReaction()">⚡ УДАР В ЗОНУ!</button>' +
      (st.log.length ? '<div class="txt-dim" style="font-size:11.5px;text-align:center;">' + st.log.join(" • ") + '</div>' : '');

    var self = this;
    this._reactTimer = setInterval(function() {
      if (!st.running) { self.stopReactLoop(); return; }
      st.pos += st.dir * st.speed;
      if (st.pos >= 98) { st.pos = 98; st.dir = -1; }
      if (st.pos <= 2)  { st.pos = 2;  st.dir = 1; }
      var curEl = document.getElementById("mg-react-cur");
      if (curEl) curEl.style.left = st.pos + "%";
      else self.stopReactLoop();
    }, 24);
  },

  tapReaction: function() {
    var st = this._reactState;
    if (!st || !st.running) return;
    st.running = false;
    this.stopReactLoop();

    var inCrit = (st.pos >= st.critStart && st.pos <= (st.critStart + st.critWidth));
    var inGood = (st.pos >= st.zoneStart && st.pos <= (st.zoneStart + st.zoneWidth));

    if (inCrit) { st.hits += 1; st.crits += 1; st.log.push("Р" + st.round + ": 💥 ИДЕАЛ!"); }
    else if (inGood) { st.hits += 1; st.log.push("Р" + st.round + ": ✔ Точно!"); }
    else { st.log.push("Р" + st.round + ": ✕ Мимо"); }

    if (st.round < st.maxRounds) {
      st.round += 1;
      var self = this;
      setTimeout(function() { self.startReactionRound(); }, 280);
      return;
    }

    // Финал 3 раундов → выдаём реальную выгоду!
    var s = SL.core.state.run, m = s.mgState;
    m.reactDay = s.day;
    var resMsg = "";

    if (st.hits === 3) {
      m.reflexBuffDay = s.day;
      m.reflexCrit = 15 + st.crits * 2;
      m.reflexDodge = 10 + st.crits;
      m.reactPerfectStreak = (m.reactPerfectStreak || 0) + 1;
      s.exp += 120;
      resMsg = "🔥 ИДЕАЛЬНО (3/3)! Бафф на день: <b>+" + m.reflexCrit + "% Крита, +" + m.reflexDodge + "% Уворота</b> и +120 EXP!";
      if (m.reactPerfectStreak >= 3) {
        m.reactPerfectStreak = 0;
        var statKey = Math.random() < 0.5 ? "agi" : "per";
        s.stats[statKey] += 1;
        SL.core.state.recalcDerived(false);
        resMsg += "<br><b class=\"txt-gold\">👑 3 ИДЕАЛЬНЫЕ ТРЕНИРОВКИ: +1 " + (statKey === "agi" ? "Ловкости (AGI)" : "Восприятия (PER)") + " НАВСЕГДА!</b>";
        SL.core.state.addLog("sys", "⚡ ТРЕНАЖЁР РЕАКЦИИ (3/3): Получено +1 " + statKey.toUpperCase() + " НАВСЕГДА!");
      }
    } else if (st.hits === 2) {
      m.reflexBuffDay = s.day;
      m.reflexCrit = 8; m.reflexDodge = 6;
      s.exp += 65;
      resMsg = "✔ Хорошо (2/3)! Бафф на день: <b>+8% Крита, +6% Уворота</b> и +65 EXP!";
    } else {
      s.exp += 25;
      resMsg = "Разминка (" + st.hits + "/3): +25 EXP. Попробуй снова завтра!";
    }

    SL.core.state.saveRun();
    var area = document.getElementById("mg-react-area");
    if (area) {
      area.innerHTML = '<div class="card card-violet" style="text-align:center;">' + resMsg + '<div class="txt-dim" style="margin-top:5px;">' + st.log.join(" • ") + '</div></div>';
    }
    SL.ui.render();
  },

  // ==========================================
  // 7. 🔐 ВЗЛОМ РУННОГО СЕЙФА (ЛОГИКА «БЫКИ И КОРОВЫ» → РЕДКИЙ ЛУТ!)
  // ==========================================
  SAFE_RUNES: ["🔥", "❄️", "⚡", "🌑", "💎", "🌿"],

  openSafeModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;

    if (m.safeDay === s.day && (!this._safeState || this._safeState.done)) {
      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-violet">[ 🔐 ВЗЛОМ РУННОГО СЕЙФА ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
          '<div class="card" style="text-align:center;">✔ Контрабандный сейф дня уже открыт (или заблокирован до завтра).</div>' +
          '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
        '</div>'
      );
      return;
    }

    if (!this._safeState || this._safeState.day !== s.day) {
      var pool = this.SAFE_RUNES.slice();
      var code = [];
      for (var i = 0; i < 3; i++) code.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      this._safeState = { day: s.day, code: code, pick: [], attempts: [], maxAttempts: 5, done: false, won: false, rewardTxt: "" };
    }

    var sf = this._safeState;
    var slotsHtml = [0, 1, 2].map(function(idx) {
      var r = sf.pick[idx] || "";
      return '<div class="rune-slot-box ' + (r ? "filled" : "") + '" onclick="SL.core.minigames.safeRemove(' + idx + ')">' + (r || "?") + '</div>';
    }).join("");

    var padHtml = this.SAFE_RUNES.map(function(r) {
      return '<button class="rune-key-btn" ' + (sf.done ? "disabled" : "") + ' onclick="SL.core.minigames.safeAdd(\'' + r + '\')">' + r + '</button>';
    }).join("");

    var histHtml = !sf.attempts.length
      ? '<div class="txt-dim" style="font-size:11.5px;text-align:center;">Угадай 3 разные руны за 5 попыток! 🟢 = на своём месте, 🟡 = есть в коде, но в другом слоте.</div>'
      : sf.attempts.map(function(a, idx) {
        return '<div class="card row-between" style="padding:6px 10px;font-size:13px;"><span>#' + (idx + 1) + ': ' + a.guess.join(" ") + '</span><span><b class="txt-success">🟢 ' + a.exact + '</b> • <b class="txt-gold">🟡 ' + a.misplaced + '</b></span></div>';
      }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ 🔐 ВЗЛОМ СЕЙФА • ПОПЫТКИ ' + sf.attempts.length + '/' + sf.maxAttempts + ' ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
        '<div class="rune-slots-row">' + slotsHtml + '</div>' +
        (!sf.done
          ? '<div class="rune-pad-grid">' + padHtml + '</div>' +
            '<button class="btn btn-violet" ' + (sf.pick.length < 3 ? "disabled" : "") + ' onclick="SL.core.minigames.safeSubmit()">🔐 ПРОВЕРИТЬ КОД</button>'
          : '<div class="card ' + (sf.won ? "card-violet" : "card-danger") + '" style="text-align:center;">' + sf.rewardTxt + '</div>') +
        '<div class="stack" style="gap:5px;">' + histHtml + '</div>' +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  safeAdd: function(rune) {
    var sf = this._safeState;
    if (!sf || sf.done || sf.pick.length >= 3) return;
    if (sf.pick.indexOf(rune) !== -1) { SL.ui.toast("Все 3 руны в коде разные!", "warn"); return; }
    sf.pick.push(rune);
    this.openSafeModal();
  },

  safeRemove: function(idx) {
    var sf = this._safeState;
    if (!sf || sf.done || !sf.pick[idx]) return;
    sf.pick.splice(idx, 1);
    this.openSafeModal();
  },

  safeSubmit: function() {
    var s = SL.core.state.run, sf = this._safeState;
    if (!s || !sf || sf.done || sf.pick.length < 3) return;

    var exact = 0, misplaced = 0;
    for (var i = 0; i < 3; i++) {
      if (sf.pick[i] === sf.code[i]) exact += 1;
      else if (sf.code.indexOf(sf.pick[i]) !== -1) misplaced += 1;
    }
    sf.attempts.push({ guess: sf.pick.slice(), exact: exact, misplaced: misplaced });
    sf.pick = [];

    if (exact === 3) {
      sf.done = true; sf.won = true;
      s.mgState.safeDay = s.day;
      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var mult = Math.max(1.0, 1.6 - (sf.attempts.length - 1) * 0.14);
      var wonGain = Math.round(((45000 + rIdx * 65000) * mult) / 1000) * 1000;
      var goldGain = Math.round((45 + rIdx * 35) * mult);
      s.won += wonGain;
      s.gold += goldGain;

      // Полезный боевой предмет из сейфа (граната или Камень Возврата!)
      var bonusIds = ["g_flash", "g_shred", "g_frag", "g_cleanse", "p_teleport"];
      var itemPick = bonusIds[Math.floor(Math.random() * bonusIds.length)];
      var itemObj = (SL.data.items.consumables || []).find(function(x) { return x.id === itemPick; });
      s.inventory[itemPick] = (s.inventory[itemPick] || 0) + 1;

      var gotBox = Math.random() < 0.30;
      if (gotBox) {
        if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
        s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      }

      sf.rewardTxt = "🔓 <b>СЕЙФ ВЗЛОМАН за " + sf.attempts.length + " поп.!</b><br>" +
        "<span class=\"txt-success\">+₩" + wonGain.toLocaleString("ru-RU") + "</span> • <span class=\"txt-gold\">+" + goldGain + " 🪙</span><br>" +
        "Трофей: <b>" + (itemObj ? itemObj.name : "Граната") + "</b>" + (gotBox ? " + <b class=\"txt-gold\">🎁 ЛУТ-БОКС!</b>" : "");
      SL.core.state.addLog("sys", "🔐 Взлом сейфа: +₩" + wonGain.toLocaleString("ru-RU") + ", +" + goldGain + " 🪙" + (gotBox ? " + 🎁 Лут-бокс!" : "!"));
      SL.core.state.saveRun();
    } else if (sf.attempts.length >= sf.maxAttempts) {
      sf.done = true; sf.won = false;
      s.mgState.safeDay = s.day;
      sf.rewardTxt = "🔒 Сейф заблокировался! Код был: <b>" + sf.code.join(" ") + "</b>. Попробуй завтра!";
      SL.core.state.saveRun();
    }

    this.openSafeModal();
    SL.ui.render();
  },

  // ==========================================
  // 8. 💎 ОГРАНКА МАГИЧЕСКИХ КАМНЕЙ (РИСК-КРАФТ ×1.0 → ×3.2!)
  // ==========================================
  GEM_STAGES: [
    { lvl: 0, name: "Сырой",        mult: 1.00, chance: 100 },
    { lvl: 1, name: "Огранённый",   mult: 1.38, chance: 82  },
    { lvl: 2, name: "Чистый",       mult: 1.80, chance: 68  },
    { lvl: 3, name: "Безупречный",  mult: 2.40, chance: 55  },
    { lvl: 4, name: "Сердце Маны",  mult: 3.25, chance: 44  }
  ],

  openGemCutModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var m = s.mgState;
    var left = Math.max(0, 3 - (m.gemCutsToday || 0));
    var gs = this._gemState;
    var archRate = (SL.core.karmaRep && SL.core.karmaRep.getArchetype) ? (SL.core.karmaRep.getArchetype().stoneRate || 0.20) : 0.20;
    var statBonus = Math.min(18, Math.floor(((s.stats.int || 4) + (s.stats.per || 4)) * 0.45));

    var body = "";
    if (!gs) {
      var batchBtns = [3, 5, 10].map(function(cnt) {
        return '<button class="btn btn-gold" ' + (left <= 0 || s.stones < cnt ? "disabled" : "") + ' onclick="SL.core.minigames.gemStart(' + cnt + ')">💎 Взять ' + cnt + ' камн.</button>';
      }).join("");
      body =
        '<div class="card" style="font-size:12px;">Ограняй добытые Магические камни, чтобы продать их в <b>1.4× – 3.25× дороже</b> курса биржи!<br>Твои <b>INT + PER</b> дают <b>+' + statBonus + '%</b> к шансу успеха на каждом этапе. На максимуме «Сердце Маны» дополнительно <b>+25 🪙 Золота</b>!</div>' +
        '<div class="card row-between" style="font-size:12.5px;"><span>Магических камней у тебя:</span><b class="txt-accent">' + s.stones + ' шт. (курс ' + s.stonePrice.toLocaleString("ru-RU") + ' ₩)</b></div>' +
        '<div class="font-switch-row">' + batchBtns + '</div>';
    } else {
      var curSt = this.GEM_STAGES[gs.stage];
      var nxtSt = this.GEM_STAGES[gs.stage + 1] || null;
      var nxtChance = nxtSt ? Math.min(94, nxtSt.chance + statBonus) : 0;
      var curCash = Math.floor(gs.count * s.stonePrice * archRate * curSt.mult);
      var nxtCash = nxtSt ? Math.floor(gs.count * s.stonePrice * archRate * nxtSt.mult) : curCash;

      var pills = '<div class="gem-stage-steps">' + this.GEM_STAGES.map(function(st) {
        var cls = st.lvl === gs.stage ? "gs-active" : (st.lvl < gs.stage ? "gs-done" : "");
        return '<div class="gem-step-pill ' + cls + '">' + st.name.slice(0, 7) + '<br>×' + st.mult.toFixed(2) + '</div>';
      }).join("") + '</div>';

      body = pills +
        '<div class="mg-card mg-gold" style="text-align:center;">' +
          '<div style="font-size:13px;">Партия: <b>' + gs.count + ' камн.</b> • Качество: <b class="txt-gold">' + curSt.name + ' (×' + curSt.mult.toFixed(2) + ')</b></div>' +
          '<div style="font-size:20px;font-weight:900;color:#6ee7b7;margin:4px 0;">💰 ' + curCash.toLocaleString("ru-RU") + ' ₩</div>' +
          (gs.stage === 4 ? '<div class="txt-gold" style="font-size:12px;">👑 МАКСИМУМ! +25 🪙 Золота при продаже!</div>' : '') +
        '</div>' +
        (nxtSt
          ? '<button class="btn btn-violet" onclick="SL.core.minigames.gemPolish()">⚒ ОГРАНИТЬ ДО «' + nxtSt.name + '» (Шанс ' + nxtChance + '% → ' + nxtCash.toLocaleString("ru-RU") + ' ₩)</button>'
          : '') +
        '<button class="btn btn-success-ui" onclick="SL.core.minigames.gemCashout()">💰 ЗАБРАТЬ И ПРОДАТЬ (+' + curCash.toLocaleString("ru-RU") + ' ₩' + (gs.stage === 4 ? ' + 25 🪙' : '') + ')</button>';
    }

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 💎 ОГРАНКА КАМНЕЙ • ПАРТИЙ ' + left + '/3 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.minigames.openHubModal()">←</button></div>' +
        body +
        '<button class="btn btn-ghost" onclick="SL.core.minigames.openHubModal()">← Назад в Клуб</button>' +
      '</div>'
    );
  },

  gemStart: function(cnt) {
    var s = SL.core.state.run;
    this.ensureFields(s);
    if (s.mgState.gemCutsToday >= 3) { SL.ui.toast("Сегодня все 3 огранки использованы!", "warn"); return; }
    if (s.stones < cnt) { SL.ui.toast("Не хватает Магических камней!", "danger"); return; }
    s.stones -= cnt;
    s.mgState.gemCutsToday += 1;
    this._gemState = { count: cnt, stage: 0 };
    SL.core.state.saveRun();
    this.openGemCutModal();
    SL.ui.render();
  },

  gemPolish: function() {
    var s = SL.core.state.run, gs = this._gemState;
    if (!s || !gs) return;
    var nxt = this.GEM_STAGES[gs.stage + 1];
    if (!nxt) return;
    var statBonus = Math.min(18, Math.floor(((s.stats.int || 4) + (s.stats.per || 4)) * 0.45));
    var ch = Math.min(94, nxt.chance + statBonus);

    if (Math.random() * 100 < ch) {
      gs.stage += 1;
      SL.ui.toast("✨ Успех! Качество: " + nxt.name + " (×" + nxt.mult.toFixed(2) + ")!", "gold");
      this.openGemCutModal();
    } else {
      // Партия треснула — возвращаем 35% пыли в Воны
      var archRate = (SL.core.karmaRep && SL.core.karmaRep.getArchetype) ? (SL.core.karmaRep.getArchetype().stoneRate || 0.20) : 0.20;
      var dustWon = Math.floor(gs.count * s.stonePrice * archRate * 0.35);
      s.won += dustWon;
      this._gemState = null;
      SL.core.state.addLog("warn", "💎 Камни треснули при огранке! Продажа пыли вернула +" + dustWon.toLocaleString("ru-RU") + " ₩.");
      SL.ui.toast("💥 Камни треснули! Возвращено +" + dustWon.toLocaleString("ru-RU") + " ₩ пылью.", "danger");
      SL.core.state.saveRun();
      this.openGemCutModal();
      SL.ui.render();
    }
  },

  gemCashout: function() {
    var s = SL.core.state.run, gs = this._gemState;
    if (!s || !gs) return;
    var st = this.GEM_STAGES[gs.stage];
    var archRate = (SL.core.karmaRep && SL.core.karmaRep.getArchetype) ? (SL.core.karmaRep.getArchetype().stoneRate || 0.20) : 0.20;
    var cash = Math.floor(gs.count * s.stonePrice * archRate * st.mult);
    s.won += cash;
    var gBonus = gs.stage === 4 ? 25 : 0;
    if (gBonus) s.gold += gBonus;
    if (SL.core.repSolo) SL.core.repSolo.progressUrgent("stones", gs.count);
    SL.core.state.addLog("good", "💎 Огранка (" + gs.count + " камн. → " + st.name + " ×" + st.mult.toFixed(2) + "): +" + cash.toLocaleString("ru-RU") + " ₩" + (gBonus ? " + 25 🪙!" : "!"));
    SL.ui.toast("💰 Продано за +" + cash.toLocaleString("ru-RU") + " ₩!", "gold");
    this._gemState = null;
    SL.core.state.saveRun();
    this.openGemCutModal();
    SL.ui.render();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ МИНИ-ИГР В ИГРУ (v0.8.3)
// ==========================================
(function() {
  // 1. Регистрируем VIP-артефакт в getAllArtifacts
  var origAllArt83 = SL.core.state.getAllArtifacts;
  SL.core.state.getAllArtifacts = function() {
    return origAllArt83.call(this).concat(SL.data.casinoArtifacts || []);
  };

  // 2. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.minigames.ensureFields(s);
    s.version = "0.8.3";
    return s;
  };

  // 3. Применяем дневной бафф Тренажёра Реакции (+15% крита / +10% уворота) в getPassiveTotals!
  var origPass83 = SL.core.state.getPassiveTotals;
  SL.core.state.getPassiveTotals = function() {
    var p = origPass83.call(this);
    var s = this.run;
    if (s && s.mgState && s.mgState.reflexBuffDay === s.day) {
      p.crit = (p.crit || 0) + (s.mgState.reflexCrit || 0);
      p.dodge = (p.dodge || 0) + (s.mgState.reflexDodge || 0);
    }
    return p;
  };

  // 4. Кнопка «🎰 Клуб и Мини-Игры» в 🏙 Сеул ([ Живой Сеул ]), в 💼 Дела и в ⚡ Док Быстрого Доступа!
  var origTabCity83 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity83.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.minigames.ensureFields(s);
    var btn = '<button class="btn btn-gold" onclick="SL.core.minigames.openHubModal()">🎰 Клуб и Мини-Игры Сеула (Казино, Реакция, Сейф, Огранка ▸)</button>';
    var anchor = 'onclick="SL.core.seoulLife.openNewspaperModal()"';
    var idx = html.indexOf(anchor);
    if (idx !== -1) {
      var endBtn = html.indexOf('</button>', idx);
      if (endBtn !== -1) html = html.slice(0, endBtn + 9) + btn + html.slice(endBtn + 9);
    }
    return html;
  };

  var origTabJobs83 = SL.ui.tabJobs;
  SL.ui.tabJobs = function() {
    var html = origTabJobs83.call(this);
    var s = SL.core.state.run;
    if (s && SL.core.uiHubs && !SL.core.uiHubs.jobsView) {
      SL.core.minigames.ensureFields(s);
      var row = SL.core.uiHubs.renderHubRow({
        ico: "🎰", title: "Клуб и Мини-Игры Сеула",
        sub: "Казино Каннама (21/Рулетка/Слоты), Реакция (+стат), Сейф, Огранка камней",
        badge: "VIP " + s.mgState.vipPts, badgeCls: "pill-gold", cls: "hub-gold",
        onclick: "SL.core.minigames.openHubModal()"
      });
      var anchor = '<div class="hub-list">';
      var idx = html.indexOf(anchor);
      if (idx !== -1) html = html.slice(0, idx + anchor.length) + row + html.slice(idx + anchor.length);
    }
    return html;
  };

  if (SL.core.nav2 && SL.core.nav2.openQuickDockModal) {
    var origDock83 = SL.core.nav2.openQuickDockModal;
    SL.core.nav2.openQuickDockModal = function() {
      origDock83.call(this);
      var box = document.getElementById("modal-box");
      if (!box) return;
      var btn = '<button class="btn btn-gold" style="min-height:42px;padding:8px;" onclick="SL.ui.closeModal();SL.core.minigames.openHubModal()">🎰 Клуб и Мини-Игры Сеула (Казино / Навык) ▸</button>';
      var idx = box.innerHTML.lastIndexOf('</div>');
      if (idx !== -1) box.innerHTML = box.innerHTML.slice(0, idx) + btn + box.innerHTML.slice(idx);
    };
  }

  // 5. Версия v0.8.3 на Титульном экране
  var origViewTitle83 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle83.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.3 • Клуб и Мини-Игры Сеула: Казино Каннама, Реакция, Сейф и Огранка"
    );
  };
})();
