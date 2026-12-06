window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ (v0.9.9):
// 1. АВТО-ЕДА НА РЫНКЕ НАПРОТИВ ОБЫЧНОЙ ЕДЫ (ЦЕНА ×2)
// 2. АВТО-СОН В САМОМ ПОСЛЕДНЕМ (ТОПОВОМ) ДОМЕ
// 3. VIP-ЗАЛ КАЗИНО: 4 ПРОРАБОТАННЫЕ ИГРЫ С АНИМАЦИЕЙ
//    - 🚀 Краш Маны (живой график + полёт ракеты + авто-вывод)
//    - 💣 Мины Подземелья 5×5 (3D-переворот плиток + выбор 3/5/8 мин)
//    - 🎴 Баккара VIP (настоящие правила + анимация раздачи и переворота карт)
//    - 🎡 Колесо Фортуны Монархов (12 секторов + плавное вращение)
// 4. ФИКС РЕЙТИНГОВОЙ ДУЭЛИ:
//    Кнопки «Ограбить / Пожать руку / Добить» ПОЛНОСТЬЮ УБРАНЫ из официальных
//    матчей и рейтинговых дуэлей Арены (работают ТОЛЬКО вне официальных матчей)!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.9";
}

// ==========================================
// 1. АВТО-ЕДА (×2 ЦЕНА) И АВТО-СОН В ПОСЛЕДНЕМ ДОМЕ (SL.core.qol99)
// ==========================================
SL.core.qol99 = {
  _checkingAuto: false,
  _autoSleepQueued: false,

  ensureFields: function(s) {
    if (!s) return;
    if (!s.qolAuto || typeof s.qolAuto !== "object") {
      s.qolAuto = {
        autoFoodEnabled: false,
        autoFoodId: null,
        autoFoodName: "Доставка Рамёна и Риса",
        autoFoodPrice: 6500,
        autoFoodHunger: 50,
        autoFoodHp: 0,
        autoFoodWarnDay: -1,
        autoSleepEnabled: false
      };
    }
    var q = s.qolAuto;
    if (typeof q.autoFoodPrice !== "number" || q.autoFoodPrice <= 0) q.autoFoodPrice = 6500;
    if (typeof q.autoFoodHunger !== "number" || q.autoFoodHunger <= 0) q.autoFoodHunger = 50;
  },

  // Поиск каталога обычной еды из движка
  getFoodList: function() {
    var d = SL.data || {};
    var arr = d.foods || d.food || d.meals || null;
    if (Array.isArray(arr) && arr.length) return arr;
    if (Array.isArray(d.shopFoods) && d.shopFoods.length) return d.shopFoods;
    return [];
  },

  findFoodById: function(id) {
    if (!id) return null;
    return this.getFoodList().find(function(x) { return x && x.id === id; }) || null;
  },

  // Поиск каталога жилья и САМОГО ПОСЛЕДНЕГО (топового) дома!
  getHousingList: function() {
    var d = SL.data || {};
    var arr = d.housing || d.houses || d.homes || d.apartments || null;
    if (Array.isArray(arr) && arr.length) return arr;
    return [];
  },

  getTopHouse: function() {
    var list = this.getHousingList();
    if (!list.length) return null;
    // Берём последний дом в списке (топовый особняк/пентхаус)
    return list[list.length - 1];
  },

  ownsTopHouse: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s) return false;
    var top = this.getTopHouse();
    if (!top) return false;
    if (s.housingId === top.id || s.homeId === top.id || s.houseId === top.id) return true;
    if (Array.isArray(s.ownedHousing) && s.ownedHousing.indexOf(top.id) !== -1) return true;
    return false;
  },

  // === ПЕРЕКЛЮЧЕНИЕ АВТО-ЕДЫ (×2 ЦЕНА) ДЛЯ ВЫБРАННОГО БЛЮДА ===
  toggleAutoFoodItem: function(foodId, fallbackName, fallbackPrice, fallbackHunger, fallbackHp) {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var q = s.qolAuto;

    var fObj = this.findFoodById(foodId);
    var name = (fObj && fObj.name) ? fObj.name : (fallbackName || "Обычная еда");
    var basePrice = (fObj && (fObj.price || fObj.cost)) ? (fObj.price || fObj.cost) : (fallbackPrice || 5000);
    var hungerGain = (fObj && (fObj.hunger || fObj.restore || fObj.food)) ? (fObj.hunger || fObj.restore || fObj.food) : (fallbackHunger || 45);
    var hpGain = (fObj && fObj.hp) ? fObj.hp : (fallbackHp || 0);

    if (q.autoFoodEnabled && q.autoFoodId === foodId) {
      q.autoFoodEnabled = false;
      SL.ui.toast("🤖 Авто-еда (×2) выключена.");
    } else {
      q.autoFoodEnabled = true;
      q.autoFoodId = foodId;
      q.autoFoodName = name;
      q.autoFoodPrice = Math.max(1000, Math.round(basePrice));
      q.autoFoodHunger = Math.max(15, Math.round(hungerGain));
      q.autoFoodHp = Math.max(0, Math.round(hpGain));
      if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      SL.ui.toast("🤖 Авто-еда ВКЛ: «" + name + "» (цена ×2 = ₩" + (q.autoFoodPrice * 2).toLocaleString("ru-RU") + ")!", "gold");
      this.checkAutoFood(s);
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  toggleAutoFoodGlobal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    var q = s.qolAuto;
    if (q.autoFoodEnabled) {
      q.autoFoodEnabled = false;
      SL.ui.toast("🤖 Авто-еда (×2) выключена.");
    } else {
      // Если конкретное блюдо ещё не выбрано — берём среднее блюдо из каталога
      if (!q.autoFoodId) {
        var list = this.getFoodList();
        var pick = list.length ? list[Math.min(1, list.length - 1)] : null;
        if (pick) {
          q.autoFoodId = pick.id;
          q.autoFoodName = pick.name;
          q.autoFoodPrice = pick.price || pick.cost || 6500;
          q.autoFoodHunger = pick.hunger || pick.restore || 50;
          q.autoFoodHp = pick.hp || 0;
        }
      }
      q.autoFoodEnabled = true;
      SL.ui.toast("🤖 Авто-еда (×2) ВКЛ: «" + q.autoFoodName + "» (-₩" + (q.autoFoodPrice * 2).toLocaleString("ru-RU") + ")!", "gold");
      this.checkAutoFood(s);
    }
    SL.core.state.saveRun();
    SL.ui.render();
  },

  checkAutoFood: function(s) {
    if (!s || this._checkingAuto) return;
    if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
    this.ensureFields(s);
    var q = s.qolAuto;
    if (!q.autoFoodEnabled) return;
    if ((s.hunger || 0) > 45) return;

    this._checkingAuto = true;
    try {
      var cost2x = Math.max(2000, Math.round((q.autoFoodPrice || 6500) * 2));
      var ate = 0;
      while ((s.hunger || 0) <= 45 && ate < 2) {
        if (s.won < cost2x) {
          if (q.autoFoodWarnDay !== s.day) {
            q.autoFoodWarnDay = s.day;
            SL.ui.toast("⚠ Не хватает ₩" + cost2x.toLocaleString("ru-RU") + " на Авто-еду (×2)!", "warn");
          }
          break;
        }
        s.won -= cost2x;
        s.hunger = Math.min(100, (s.hunger || 0) + (q.autoFoodHunger || 45));
        if (q.autoFoodHp > 0) s.hp = Math.min(s.maxHp, (s.hp || 0) + q.autoFoodHp);
        ate += 1;
      }
      if (ate > 0) {
        var totalCost = cost2x * ate;
        SL.core.state.addLog("sys", "🤖 [АВТО-ЕДА ×2] Доставлено «" + q.autoFoodName + "» ×" + ate + " (-₩" + totalCost.toLocaleString("ru-RU") + ") → Сытость " + s.hunger + "%!");
        SL.ui.toast("🤖 Авто-еда ×2: «" + q.autoFoodName + "» (-₩" + totalCost.toLocaleString("ru-RU") + ")", "gold");
      }
    } finally {
      this._checkingAuto = false;
    }
  },

  // === АВТОМАТИЧЕСКИЙ СОН В САМОМ ПОСЛЕДНЕМ ДОМЕ ===
  toggleAutoSleep: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    if (!this.ownsTopHouse(s)) {
      var top = this.getTopHouse();
      SL.ui.toast("🏰 Авто-сон открывается после покупки самого последнего дома" + (top ? (" («" + top.name + "»)") : "") + "!", "warn");
      return;
    }
    s.qolAuto.autoSleepEnabled = !s.qolAuto.autoSleepEnabled;
    if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
    SL.ui.toast(s.qolAuto.autoSleepEnabled ? "🛏️ Автоматический сон особняка ВКЛЮЧЁН!" : "🛏️ Автоматический сон выключен.", s.qolAuto.autoSleepEnabled ? "gold" : undefined);
    SL.core.state.saveRun();
    SL.ui.render();
    if (s.qolAuto.autoSleepEnabled) this.scheduleAutoSleepCheck();
  },

  scheduleAutoSleepCheck: function() {
    var self = this;
    if (this._autoSleepQueued) return;
    this._autoSleepQueued = true;
    setTimeout(function() {
      self._autoSleepQueued = false;
      var s = SL.core.state.run;
      if (!s || SL.core.state.screen !== "main" || s.combat || s.currentGate) return;
      if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
      self.ensureFields(s);
      if (!s.qolAuto.autoSleepEnabled || !self.ownsTopHouse(s)) return;
      // Срабатывает автоматически, когда усталость >= 75%!
      if ((s.fatigue || 0) < 75) return;

      // Проверяем, не открыта ли сейчас модалка (например, казино или важный выбор)
      var mo = document.getElementById("modal-overlay");
      if (mo && !mo.classList.contains("hidden")) return;

      var top = self.getTopHouse();
      s.fatigue = 0;
      s.hp = s.maxHp;
      s.mp = s.maxMp;
      if (typeof s.timeSlot === "number") s.timeSlot = 0;

      // Переходим в следующее утро ровно на +1 день
      var dayBefore = s.day || 1;
      if (SL.core.time && typeof SL.core.time.onNewDay === "function") {
        s.day = dayBefore + 1;
        SL.core.time.onNewDay();
        if (s.day > dayBefore + 1) s.day = dayBefore + 1;
      } else {
        s.day = dayBefore + 1;
      }

      self.checkAutoFood(s);
      SL.core.state.addLog("good", "🛏️ [АВТО-СОН • " + (top ? top.name.toUpperCase() : "ОСОБНЯК") + "] Усталость снята до 0%, HP и MP 100%! Наступило утро Дня " + s.day + ".");
      SL.ui.toast("🛏️ Авто-сон Особняка: 100% HP/MP, 0% усталости (День " + s.day + ")!", "gold");
      SL.core.state.saveRun();
      SL.ui.render();
    }, 180);
  },

  // Вставка кнопок «🤖 Авто ×2» напротив каждого обычного блюда на Рынке!
  injectAutoFoodUI: function(html, s) {
    this.ensureFields(s);
    var q = s.qolAuto;
    var self = this;

    // 1. Вставляем кнопку «🤖 Авто ×2» прямо напротив каждой кнопки покупки обычной еды!
    var foodList = this.getFoodList();
    var foodById = {};
    foodList.forEach(function(f) { if (f && f.id) foodById[f.id] = f; });

    var replacedAny = false;
    var btnRx = /<button([^>]*onclick="([^"]+)"[^>]*)>([\s\S]*?)<\/button>/gi;
    html = html.replace(btnRx, function(full, attrs, onclickStr, inner) {
      // Пропускаем кнопки навигации / назад / уже обработанные
      if (/backShop|openShop|qol99|hub-back|goldShop|chip/.test(onclickStr + " " + attrs)) return full;
      // Ищем вызов покупки/съедания еды с id в кавычках
      var mId = onclickStr.match(/\(\s*['"]([^'"]+)['"]\s*(?:,|\))/);
      var fId = mId ? mId[1] : null;
      var fObj = fId ? foodById[fId] : null;
      var looksFood = !!(fObj || /buyFood|eatFood|buyMeal|eat\(/i.test(onclickStr));
      if (!looksFood) return full;

      // Пропускаем зелья HP/MP, если вдруг оказались на той же странице
      if (!fObj && /зель|potion|hp|mp|маны|бинты|аптеч/i.test(inner) && !/сыт|рам|кимп|еда|ужин|обед|мяс|суп|рис|пицц|стейк/i.test(inner)) {
        return full;
      }

      replacedAny = true;
      var safeId = fId || ("food_" + Math.abs(inner.length));
      var basePrice = (fObj && (fObj.price || fObj.cost)) ? (fObj.price || fObj.cost) : 5000;
      if (!fObj) {
        var pm = inner.replace(/\s+/g, "").match(/(\d{3,7})₩|₩(\d{3,7})/);
        if (pm) basePrice = parseInt(pm[1] || pm[2], 10) || 5000;
      }
      var price2x = Math.round(basePrice * 2);
      var fName = (fObj && fObj.name) ? fObj.name : inner.replace(/<[^>]+>/g, "").replace(/[-+]?\d[\d\s]*₩.*/g, "").trim().slice(0, 28);
      var fHung = (fObj && (fObj.hunger || fObj.restore || fObj.food)) ? (fObj.hunger || fObj.restore || fObj.food) : 45;
      var fHp = (fObj && fObj.hp) ? fObj.hp : 0;
      var isOn = !!(q.autoFoodEnabled && q.autoFoodId === safeId);
      var escName = (fName || "Блюдо").replace(/'/g, "");

      var autoBtn =
        '<button class="qol-autofood-btn ' + (isOn ? "is-on" : "") + '" onclick="SL.core.qol99.toggleAutoFoodItem(\'' + safeId + '\',\'' + escName + '\',' + basePrice + ',' + fHung + ',' + fHp + ')">' +
          '<span>' + (isOn ? '✔ АВТО ×2' : '🤖 Авто ×2') + '</span>' +
          '<span style="font-size:10px;opacity:0.9;">₩' + price2x.toLocaleString("ru-RU") + '</span>' +
        '</button>';

      return '<div class="qol-food-pair">' + full + autoBtn + '</div>';
    });

    // 2. Вставляем компактную статус-панель Авто-еды (×2) сверху раздела Еды
    if (replacedAny || (SL.core.uiHubs && (SL.core.uiHubs.shopView === "food" || SL.core.uiHubs.shopView === "eat"))) {
      var banner =
        '<div class="qol-auto-banner ' + (q.autoFoodEnabled ? "qol-active" : "") + '">' +
          '<div class="row-between">' +
            '<b>🤖 Авто-потребление еды (цена ×2)</b>' +
            '<span class="pill ' + (q.autoFoodEnabled ? "pill-gold" : "") + '">' + (q.autoFoodEnabled ? "ВКЛ" : "ВЫКЛ") + '</span>' +
          '</div>' +
          '<div class="txt-dim" style="font-size:11.5px;">' +
            (q.autoFoodEnabled
              ? ('Выбрано: <b>' + q.autoFoodName + '</b> (₩' + (q.autoFoodPrice * 2).toLocaleString("ru-RU") + ' за авто-доставку при сытости ≤ 45%).')
              : 'Нажми <b>«🤖 Авто ×2»</b> напротив любого обычного блюда ниже — доставка сработает автоматически при сытости ≤ 45% по цене ×2.') +
          '</div>' +
          '<button class="btn ' + (q.autoFoodEnabled ? "btn-ghost" : "btn-gold") + '" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.qol99.toggleAutoFoodGlobal()">' +
            (q.autoFoodEnabled ? "⏹ Выключить Авто-еду (×2)" : ("🤖 Включить Авто-еду (×2 • ₩" + (q.autoFoodPrice * 2).toLocaleString("ru-RU") + ")")) +
          '</button>' +
        '</div>';

      var hStart = html.indexOf('hub-back-bar');
      var backEnd = -1;
      if (hStart !== -1) {
        var tEnd = html.indexOf('</div>', hStart);
        var outerEnd = tEnd !== -1 ? html.indexOf('</div>', tEnd + 6) : -1;
        backEnd = (outerEnd !== -1 && html.slice(hStart, tEnd).indexOf('hub-back-title') !== -1) ? outerEnd : tEnd;
      }
      if (backEnd !== -1) html = html.slice(0, backEnd + 6) + banner + html.slice(backEnd + 6);
      else html = banner + html;
    }

    return html;
  },

  // Вставка блока «🛏️ Автоматический сон» в раздел Жилья (для самого последнего дома!)
  injectAutoSleepUI: function(html, s) {
    this.ensureFields(s);
    var q = s.qolAuto;
    var top = this.getTopHouse();
    if (!top) return html;
    var owned = this.ownsTopHouse(s);

    // Подсвечиваем название самого последнего дома бейджем «✨ + 🤖 АВТО-СОН»
    if (top.name && html.indexOf(top.name) !== -1 && html.indexOf("АВТО-СОН") === -1) {
      html = html.replace(top.name, top.name + ' <span class="pill pill-gold">🛏️ АВТО-СОН</span>');
    }

    var sleepCard = owned
      ? '<div class="qol-auto-banner ' + (q.autoSleepEnabled ? "qol-active" : "") + '">' +
          '<div class="row-between"><b>🏰 Умный Особняк («' + top.name + '»)</b><span class="pill ' + (q.autoSleepEnabled ? "pill-gold" : "") + '">' + (q.autoSleepEnabled ? "АВТО-СОН ВКЛ" : "ВЫКЛ") + '</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">При усталости ≥ 75% в городе герой автоматически высыпается в твоём доме: 0% усталости и 100% HP/MP!</div>' +
          '<button class="btn ' + (q.autoSleepEnabled ? "btn-success-ui" : "btn-gold") + '" style="min-height:42px;padding:8px;font-size:12.5px;" onclick="SL.core.qol99.toggleAutoSleep()">' +
            (q.autoSleepEnabled ? "✔ Автоматический сон: ВКЛ (Нажми, чтобы выключить)" : "🛏️ Включить Автоматический сон") +
          '</button>' +
        '</div>'
      : '<div class="qol-auto-banner">' +
          '<div class="row-between"><b class="txt-gold">🏰 Бонус последнего дома: 🤖 АВТО-СОН</b><span class="pill">🔒 Не куплено</span></div>' +
          '<div class="txt-dim" style="font-size:11.5px;">Купи самый последний дом (<b>«' + top.name + '»</b>) — в нём появится кнопка <b>Автоматического сна</b>!</div>' +
        '</div>';

    var hStart2 = html.indexOf('hub-back-bar');
    var backEnd = -1;
    if (hStart2 !== -1) {
      var tEnd2 = html.indexOf('</div>', hStart2);
      var outerEnd2 = tEnd2 !== -1 ? html.indexOf('</div>', tEnd2 + 6) : -1;
      backEnd = (outerEnd2 !== -1 && html.slice(hStart2, tEnd2).indexOf('hub-back-title') !== -1) ? outerEnd2 : tEnd2;
    }
    if (backEnd !== -1) html = html.slice(0, backEnd + 6) + sleepCard + html.slice(backEnd + 6);
    else html = sleepCard + html;
    return html;
  }
};

// ==========================================
// 2. VIP-ЗАЛ КАЗИНО: 4 НОВЫЕ ИГРЫ С АНИМАЦИЕЙ (SL.core.casinoPlus)
// ==========================================
SL.core.casinoPlus = {
  // Общие таймеры (гарантированно очищаются при закрытии модалки!)
  _crashTimer: null,
  _wheelTimer: null,
  _baccTimers: [],

  // Состояния 4 игр
  crash: {
    bet: 100000, autoCash: 0, running: false, crashed: false, cashedOut: false,
    mult: 1.00, crashAt: 2.00, history: [1.45, 3.82, 1.12, 6.40, 2.15]
  },
  mines: {
    bet: 100000, mineCount: 5, active: false, boom: false,
    board: [], revealed: [], safeFound: 0
  },
  bacc: {
    bet: 100000, pick: "player", dealing: false,
    pCards: [], bCards: [], shownP: 0, shownB: 0,
    resultMsg: "", winner: null, road: ["P", "B", "P", "P", "T", "B"]
  },
  wheel: {
    bet: 100000, spinning: false, angle: 0, lastMsg: "",
    sectors: [
      { lbl: "👑 ×5.5",  mult: 5.5,  isJackpot: true, color: "#7c3aed" },
      { lbl: "💀 ×0",    mult: 0,    color: "#1e293b" },
      { lbl: "📉 ×0.25", mult: 0.25, color: "#334155" },
      { lbl: "💀 ×0",    mult: 0,    color: "#0f172a" },
      { lbl: "💙 ×1.5",  mult: 1.5,  color: "#0284c7" },
      { lbl: "💀 ×0",    mult: 0,    color: "#1e293b" },
      { lbl: "⚡ ×0.5",  mult: 0.5,  color: "#475569" },
      { lbl: "💀 ×0",    mult: 0,    color: "#0f172a" },
      { lbl: "💚 ×2.5",  mult: 2.5,  color: "#059669" },
      { lbl: "📉 ×0.25", mult: 0.25, color: "#334155" },
      { lbl: "💀 ×0",    mult: 0,    color: "#1e293b" },
      { lbl: "⚡ ×0.5",  mult: 0.5,  color: "#475569" }
    ]
  },

  stopAllTimers: function() {
    if (this._crashTimer) { clearInterval(this._crashTimer); this._crashTimer = null; }
    if (this._wheelTimer) { clearTimeout(this._wheelTimer); this._wheelTimer = null; }
    if (this._baccTimers.length) {
      this._baccTimers.forEach(function(t) { clearTimeout(t); });
      this._baccTimers = [];
    }
    this.crash.running = false;
    this.wheel.spinning = false;
    this.bacc.dealing = false;
  },

  addVipXp: function(s, pts) {
    if (!s) return;
    if (SL.core.minigames && SL.core.minigames.ensureFields) SL.core.minigames.ensureFields(s);
    if (s.mgState) s.mgState.vipPoints = (s.mgState.vipPoints || 0) + pts;
  },

  backToClub: function() {
    this.stopAllTimers();
    if (SL.core.minigames && SL.core.minigames.openHubModal) SL.core.minigames.openHubModal();
    else SL.ui.closeModal();
  },

  // Хелперы ставок
  renderBetChips: function(gameKey, curBet, disabled) {
    var bets = [25000, 100000, 500000, 2000000];
    return '<div class="font-switch-row" style="grid-template-columns:repeat(4,1fr);">' + bets.map(function(b) {
      var lbl = b >= 1000000 ? ((b / 1000000) + "М ₩") : ((b / 1000) + "к ₩");
      return '<button class="chip ' + (curBet === b ? "active" : "") + '" style="text-align:center;padding:6px 2px !important;font-size:11px !important;" ' + (disabled ? "disabled" : "") + ' onclick="SL.core.casinoPlus.setBet(\'' + gameKey + '\',' + b + ')">' + lbl + '</button>';
    }).join("") + '</div>';
  },

  setBet: function(gameKey, amount) {
    if (gameKey === "crash" && !this.crash.running) { this.crash.bet = amount; this.renderCrashModal(); }
    else if (gameKey === "mines" && !this.mines.active) { this.mines.bet = amount; this.renderMinesModal(); }
    else if (gameKey === "bacc" && !this.bacc.dealing) { this.bacc.bet = amount; this.renderBaccModal(); }
    else if (gameKey === "wheel" && !this.wheel.spinning) { this.wheel.bet = amount; this.renderWheelModal(); }
  },

  // ==========================================
  // ИГРА 1: 🚀 КРАШ МАНЫ (AVIATOR С ЖИВОЙ АНИМАЦИЕЙ)
  // ==========================================
  openCrash: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    this.stopAllTimers();
    this.crash.crashed = false;
    this.crash.cashedOut = false;
    this.crash.mult = 1.00;
    this.renderCrashModal();
  },

  setCrashAuto: function(val) {
    if (this.crash.running) return;
    this.crash.autoCash = val;
    this.renderCrashModal();
  },

  startCrash: function() {
    var s = SL.core.state.run, st = this.crash;
    if (!s || st.running) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    this.addVipXp(s, 3);
    st.running = true;
    st.crashed = false;
    st.cashedOut = false;
    st.mult = 1.00;
    // Честная формула экспоненциального краша (средний RTP ~96%, бывают взлёты до ×30!)
    var r = Math.max(0.02, Math.random());
    st.crashAt = Math.min(35.0, Math.max(1.03, Math.floor((0.96 / r) * 100) / 100));
    if (Math.random() < 0.05) st.crashAt = 1.00; // редкий мгновенный срыв портала

    SL.core.state.saveRun();
    this.renderCrashModal();
    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");

    var self = this;
    var startTime = Date.now();
    this._crashTimer = setInterval(function() {
      if (!st.running) return;
      var elapsed = (Date.now() - startTime) / 1000;
      st.mult = Math.round(Math.pow(Math.E, 0.24 * elapsed) * 100) / 100;

      // Авто-вывод, если настроен
      if (st.autoCash > 0 && st.mult >= st.autoCash && st.mult < st.crashAt) {
        st.mult = st.autoCash;
        self.cashoutCrash();
        return;
      }

      if (st.mult >= st.crashAt) {
        st.mult = st.crashAt;
        st.running = false;
        st.crashed = true;
        clearInterval(self._crashTimer);
        self._crashTimer = null;
        st.history.unshift(st.crashAt);
        if (st.history.length > 8) st.history.pop();
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
        self.renderCrashModal();
        SL.ui.render();
        return;
      }

      // Плавное обновление DOM без перерисовки всей модалки (60fps-плавность!)
      var numEl = document.getElementById("crash-mult-val");
      var subEl = document.getElementById("crash-cash-btn");
      var rktEl = document.getElementById("crash-rocket-ico");
      var stgEl = document.getElementById("crash-stage-box");
      if (numEl) numEl.textContent = "×" + st.mult.toFixed(2);
      if (subEl) subEl.textContent = "💰 ЗАБРАТЬ СЕЙЧАС (+₩" + Math.round(st.bet * st.mult).toLocaleString("ru-RU") + ")";
      if (rktEl) {
        var prog = Math.min(1, elapsed / 7.5);
        rktEl.style.left = (10 + prog * 78) + "%";
        rktEl.style.bottom = (12 + Math.pow(prog, 1.35) * 72) + "%";
      }
      if (stgEl && st.mult >= 2.5) stgEl.classList.add("is-high");
    }, 55);
  },

  cashoutCrash: function() {
    var s = SL.core.state.run, st = this.crash;
    if (!s || !st.running) return;
    st.running = false;
    st.cashedOut = true;
    if (this._crashTimer) { clearInterval(this._crashTimer); this._crashTimer = null; }

    var payout = Math.round(st.bet * st.mult);
    s.won += payout;
    this.addVipXp(s, st.mult >= 3 ? 10 : 5);
    st.history.unshift(st.mult);
    if (st.history.length > 8) st.history.pop();

    if (SL.core.audio) SL.core.audio.playSfx(st.mult >= 3 ? "jackpot" : "coin");
    SL.ui.toast("🚀 ЗАБРАНО НА ×" + st.mult.toFixed(2) + "! Выигрыш: +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderCrashModal();
    SL.ui.render();
  },

  renderCrashModal: function() {
    var s = SL.core.state.run, st = this.crash;
    if (!s) return;
    var stageCls = st.crashed ? "is-crashed" : (st.running ? (st.mult >= 2.5 ? "is-flying is-high" : "is-flying") : "");
    var histHtml = '<div class="crash-hist-row">' + st.history.map(function(h) {
      var c = h < 1.5 ? "ch-low" : (h < 3 ? "ch-mid" : (h < 10 ? "ch-gold" : "ch-epic"));
      return '<span class="crash-hist-pill ' + c + '">×' + h.toFixed(2) + '</span>';
    }).join("") + '</div>';

    var autoRow = '<div class="font-switch-row" style="grid-template-columns:repeat(5,1fr);">' +
      [[0,"Вручную"],[1.5,"×1.5"],[2,"×2"],[3,"×3"],[5,"×5"]].map(function(a) {
        return '<button class="chip ' + (st.autoCash === a[0] ? "active" : "") + '" style="padding:5px 2px !important;font-size:10.5px !important;text-align:center;" ' + (st.running ? "disabled" : "") + ' onclick="SL.core.casinoPlus.setCrashAuto(' + a[0] + ')">' + a[1] + '</button>';
      }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ 🚀 КАЗИНО: КРАШ МАНЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Успей забрать до взрыва!</span></div>' +
        histHtml +
        '<div id="crash-stage-box" class="crash-stage ' + stageCls + '">' +
          '<div id="crash-rocket-ico" class="crash-rocket" style="left:' + (st.running ? "12%" : (st.crashed ? "62%" : "14%")) + ';bottom:' + (st.running ? "14%" : (st.crashed ? "52%" : "18%")) + ';">' + (st.crashed ? "💥" : "🚀") + '</div>' +
          '<div class="crash-mult-readout">' +
            '<div id="crash-mult-val" class="crash-mult-num">×' + st.mult.toFixed(2) + '</div>' +
            '<div style="font-size:12px;font-weight:900;color:' + (st.crashed ? "#fda4af" : (st.cashedOut ? "#6ee7b7" : "#bae6fd")) + ';">' +
              (st.crashed ? "ПОРТАЛ СХЛОПНУЛСЯ!" : (st.cashedOut ? ("✔ ЗАБРАНО +₩" + Math.round(st.bet * st.mult).toLocaleString("ru-RU")) : (st.running ? "ПОЛЁТ В РАЗЛОМЕ..." : "ГОТОВ К ЗАПУСКУ"))) +
            '</div>' +
          '</div>' +
        '</div>' +
        (st.running
          ? '<button id="crash-cash-btn" class="btn btn-success-ui" style="min-height:56px;font-size:15px;" onclick="SL.core.casinoPlus.cashoutCrash()">💰 ЗАБРАТЬ СЕЙЧАС (+₩' + Math.round(st.bet * st.mult).toLocaleString("ru-RU") + ')</button>'
          : '<button class="btn btn-gold" style="min-height:52px;font-size:15px;" onclick="SL.core.casinoPlus.startCrash()">🚀 ЗАПУСТИТЬ ПОРТАЛ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>') +
        '<div class="txt-dim" style="font-size:11px;font-weight:800;">Ставка:</div>' +
        this.renderBetChips("crash", st.bet, st.running) +
        '<div class="txt-dim" style="font-size:11px;font-weight:800;">Авто-вывод на множителе:</div>' +
        autoRow +
      '</div>'
    );
  },

  // ==========================================
  // ИГРА 2: 💣 МИНЫ ПОДЗЕМЕЛЬЯ 5×5 (3D ПЕРЕВОРОТ ПЛИТОК)
  // ==========================================
  openMines: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    this.stopAllTimers();
    this.renderMinesModal();
  },

  setMinesCount: function(n) {
    if (this.mines.active) return;
    this.mines.mineCount = n;
    this.renderMinesModal();
  },

  calcMinesMult: function(mCount, safeFound) {
    if (safeFound <= 0) return 1.00;
    var prod = 1.0;
    for (var i = 0; i < safeFound; i++) {
      prod *= (25 - i) / (25 - mCount - i);
    }
    return Math.max(1.03, Math.round(prod * 0.96 * 100) / 100);
  },

  startMines: function() {
    var s = SL.core.state.run, st = this.mines;
    if (!s || st.active) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    this.addVipXp(s, 3);
    st.active = true;
    st.boom = false;
    st.safeFound = 0;
    st.board = new Array(25).fill(0);
    st.revealed = new Array(25).fill(false);

    var placed = 0;
    while (placed < st.mineCount) {
      var idx = Math.floor(Math.random() * 25);
      if (st.board[idx] === 0) { st.board[idx] = 1; placed += 1; }
    }

    if (SL.core.audio) SL.core.audio.playSfx("safe_beep");
    SL.core.state.saveRun();
    this.renderMinesModal();
    SL.ui.render();
  },

  tapMineTile: function(idx) {
    var s = SL.core.state.run, st = this.mines;
    if (!s || !st.active || st.revealed[idx]) return;
    st.revealed[idx] = true;

    if (st.board[idx] === 1) {
      st.active = false;
      st.boom = true;
      if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      SL.ui.toast("💥 ПОДОРВАЛСЯ НА МИНЕ! Ставка сгорела.", "danger");
      this.renderMinesModal();
      return;
    }

    st.safeFound += 1;
    if (SL.core.audio) SL.core.audio.playSfx("react_hit");
    if (st.safeFound >= 25 - st.mineCount) {
      this.cashoutMines();
      return;
    }
    this.renderMinesModal();
  },

  cashoutMines: function() {
    var s = SL.core.state.run, st = this.mines;
    if (!s || !st.active || st.safeFound <= 0) return;
    var mult = this.calcMinesMult(st.mineCount, st.safeFound);
    var payout = Math.round(st.bet * mult);
    st.active = false;
    s.won += payout;
    this.addVipXp(s, mult >= 3 ? 10 : 5);
    if (SL.core.audio) SL.core.audio.playSfx(mult >= 3 ? "jackpot" : "coin");
    SL.ui.toast("💎 ЗАБРАНО ×" + mult.toFixed(2) + ": +₩" + payout.toLocaleString("ru-RU") + "!", "gold");
    SL.core.state.saveRun();
    this.renderMinesModal();
    SL.ui.render();
  },

  renderMinesModal: function() {
    var s = SL.core.state.run, st = this.mines;
    if (!s) return;
    var curMult = this.calcMinesMult(st.mineCount, st.safeFound);
    var nextMult = this.calcMinesMult(st.mineCount, st.safeFound + 1);
    var curCash = Math.round(st.bet * curMult);

    var gridHtml = '<div class="mines-grid-5 ' + (st.boom ? "board-boom" : "") + '">';
    for (var i = 0; i < 25; i++) {
      var isRev = st.revealed[i];
      var isMine = st.board[i] === 1;
      var cls = "";
      var glyph = "?";
      if (isRev) {
        cls = isMine ? "mt-bomb" : "mt-gem";
        glyph = isMine ? "💣" : "💎";
      } else if (!st.active && st.board.length === 25) {
        cls = "mt-reveal";
        glyph = isMine ? "💣" : "🔹";
      }
      gridHtml += '<button class="mine-tile ' + cls + '" ' + ((!st.active || isRev) ? "disabled" : "") + ' onclick="SL.core.casinoPlus.tapMineTile(' + i + ')">' + glyph + '</button>';
    }
    gridHtml += '</div>';

    var minesSel = '<div class="font-switch-row">' + [3, 5, 8].map(function(m) {
      return '<button class="chip ' + (st.mineCount === m ? "active" : "") + '" style="text-align:center;" ' + (st.active ? "disabled" : "") + ' onclick="SL.core.casinoPlus.setMinesCount(' + m + ')">💣 ' + m + ' мин</button>';
    }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-success">[ 💣 КАЗИНО: МИНЫ ПОДЗЕМЕЛЬЯ 5×5 ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span>Множ.: <b class="txt-success">×' + curMult.toFixed(2) + '</b> (след. ×' + nextMult.toFixed(2) + ')</span></div>' +
        gridHtml +
        (st.active
          ? '<button class="btn btn-success-ui" style="min-height:50px;" ' + (st.safeFound <= 0 ? "disabled" : "") + ' onclick="SL.core.casinoPlus.cashoutMines()">💰 ЗАБРАТЬ ВЫИГРЫШ (+₩' + curCash.toLocaleString("ru-RU") + ')</button>'
          : '<button class="btn btn-gold" style="min-height:50px;" onclick="SL.core.casinoPlus.startMines()">💎 НАЧАТЬ РАУНД (₩' + st.bet.toLocaleString("ru-RU") + ')</button>') +
        minesSel +
        this.renderBetChips("mines", st.bet, st.active) +
      '</div>'
    );
  },

  // ==========================================
  // ИГРА 3: 🎴 БАККАРА VIP (АНИМИРОВАННАЯ РАЗДАЧА КАРТ)
  // ==========================================
  openBaccarat: function() { this.backToClub(); },

  setBaccPick: function(p) {
    if (this.bacc.dealing) return;
    this.bacc.pick = p;
    this.renderBaccModal();
  },

  drawCardObj: function() {
    var ranks = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
    var suits = ["♠","♥","♦","♣"];
    var r = ranks[Math.floor(Math.random() * ranks.length)];
    var s = suits[Math.floor(Math.random() * suits.length)];
    var v = (r === "A") ? 1 : (["10","J","Q","K"].indexOf(r) !== -1 ? 0 : parseInt(r, 10));
    return { rank: r, suit: s, val: v, red: (s === "♥" || s === "♦") };
  },

  baccScore: function(cards, count) {
    var sum = 0;
    for (var i = 0; i < Math.min(cards.length, count); i++) sum += cards[i].val;
    return sum % 10;
  },

  dealBaccarat: function() {
    var s = SL.core.state.run, st = this.bacc;
    if (!s || st.dealing) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    this.addVipXp(s, 3);
    st.dealing = true;
    st.winner = null;
    st.resultMsg = "Раздаём карты...";

    var pC = [this.drawCardObj(), this.drawCardObj()];
    var bC = [this.drawCardObj(), this.drawCardObj()];
    var p2 = (pC[0].val + pC[1].val) % 10;
    var b2 = (bC[0].val + bC[1].val) % 10;

    // Настоящие правила 3-й карты Баккара (Punto Banco)!
    if (p2 < 8 && b2 < 8) {
      var p3Val = null;
      if (p2 <= 5) {
        var c3 = this.drawCardObj();
        pC.push(c3);
        p3Val = c3.val;
      }
      if (p3Val === null) {
        if (b2 <= 5) bC.push(this.drawCardObj());
      } else {
        var bDraw = (b2 <= 2) ||
          (b2 === 3 && p3Val !== 8) ||
          (b2 === 4 && p3Val >= 2 && p3Val <= 7) ||
          (b2 === 5 && p3Val >= 4 && p3Val <= 7) ||
          (b2 === 6 && (p3Val === 6 || p3Val === 7));
        if (bDraw) bC.push(this.drawCardObj());
      }
    }

    st.pCards = pC; st.bCards = bC;
    st.shownP = 0; st.shownB = 0;
    SL.core.state.saveRun();
    this.renderBaccModal();

    var self = this;
    var steps = [
      function() { st.shownP = 1; if (SL.core.audio) SL.core.audio.playSfx("card_flip"); self.renderBaccModal(); },
      function() { st.shownB = 1; if (SL.core.audio) SL.core.audio.playSfx("card_flip"); self.renderBaccModal(); },
      function() { st.shownP = 2; if (SL.core.audio) SL.core.audio.playSfx("card_flip"); self.renderBaccModal(); },
      function() { st.shownB = 2; if (SL.core.audio) SL.core.audio.playSfx("card_flip"); self.renderBaccModal(); }
    ];
    if (pC.length === 3) steps.push(function() { st.shownP = 3; if (SL.core.audio) SL.core.audio.playSfx("card_flip"); self.renderBaccModal(); });
    if (bC.length === 3) steps.push(function() { st.shownB = 3; if (SL.core.audio) SL.core.audio.playSfx("card_flip"); self.renderBaccModal(); });

    steps.push(function() {
      st.dealing = false;
      var pf = self.baccScore(pC, pC.length);
      var bf = self.baccScore(bC, bC.length);
      var winSide = pf > bf ? "player" : (bf > pf ? "banker" : "tie");
      var isPair = (pC[0].rank === pC[1].rank) || (bC[0].rank === bC[1].rank);
      st.winner = winSide;
      st.road.unshift(winSide === "player" ? "P" : (winSide === "banker" ? "B" : "T"));
      if (st.road.length > 10) st.road.pop();

      var payout = 0;
      if (st.pick === "pair" && isPair) payout = Math.round(st.bet * 11);
      else if (st.pick === "tie" && winSide === "tie") payout = Math.round(st.bet * 9);
      else if (st.pick === "player" && winSide === "player") payout = Math.round(st.bet * 2);
      else if (st.pick === "banker" && winSide === "banker") payout = Math.round(st.bet * 1.95);
      else if (winSide === "tie" && (st.pick === "player" || st.pick === "banker")) {
        payout = st.bet; // Возврат ставки при ничьей в Баккара!
        st.resultMsg = "🟢 НИЧЬЯ (" + pf + ":" + bf + ") — возврат ставки!";
      }

      if (payout > st.bet) {
        s.won += payout;
        self.addVipXp(s, 6);
        st.resultMsg = "🎉 ПОБЕДА! Выигрыш +₩" + payout.toLocaleString("ru-RU") + " (" + pf + " vs " + bf + ")!";
        if (SL.core.audio) SL.core.audio.playSfx(payout >= st.bet * 5 ? "jackpot" : "coin");
      } else if (payout === st.bet) {
        s.won += payout;
        if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      } else {
        st.resultMsg = "😔 Победил " + (winSide === "player" ? "Игрок" : (winSide === "banker" ? "Банкир" : "Ничья")) + " (" + pf + " : " + bf + ").";
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      }
      SL.core.state.saveRun();
      self.renderBaccModal();
      SL.ui.render();
    });

    this._baccTimers = steps.map(function(fn, idx) {
      return setTimeout(fn, 280 * (idx + 1));
    });
  },

  renderBaccModal: function() {
    var s = SL.core.state.run, st = this.bacc;
    if (!s) return;
    var pScr = this.baccScore(st.pCards, st.shownP);
    var bScr = this.baccScore(st.bCards, st.shownB);

    function renderHand(cards, shown) {
      if (!shown) return '<div class="txt-dim" style="font-size:11px;">Ждём раздачу...</div>';
      var h = '<div class="bj-hand">';
      for (var i = 0; i < Math.min(cards.length, shown); i++) {
        var c = cards[i];
        h += '<div class="bj-card bacc-card-anim ' + (c.red ? "red" : "") + '"><span>' + c.rank + '</span><span style="font-size:14px;">' + c.suit + '</span></div>';
      }
      return h + '</div>';
    }

    var roadHtml = '<div class="crash-hist-row">' + st.road.map(function(r) {
      var cls = r === "P" ? "ch-mid" : (r === "B" ? "ch-low" : "ch-gold");
      return '<span class="crash-hist-pill ' + cls + '">' + (r === "P" ? "🔵 Игрок" : (r === "B" ? "🔴 Банк" : "🟢 Ничья")) + '</span>';
    }).join("") + '</div>';

    var pickGrid = '<div class="grid-2">' +
      [
        ["player", "🔵 Игрок (×2.0)"],
        ["banker", "🔴 Банкир (×1.95)"],
        ["tie",    "🟢 Ничья (×9.0)"],
        ["pair",   "👑 Пара (×11.0)"]
      ].map(function(p) {
        return '<button class="chip ' + (st.pick === p[0] ? "active" : "") + '" style="text-align:center;" ' + (st.dealing ? "disabled" : "") + ' onclick="SL.core.casinoPlus.setBaccPick(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🎴 КАЗИНО: БАККАРА VIP ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">Цель: ближе к 9</span></div>' +
        roadHtml +
        '<div class="bacc-table">' +
          '<div class="bacc-side ' + (st.winner === "player" ? "bs-winner" : "") + '">' +
            '<div class="row-between"><b style="color:#7dd3fc;">🔵 ИГРОК</b><span class="pill pill-gold">' + pScr + '</span></div>' +
            renderHand(st.pCards, st.shownP) +
          '</div>' +
          '<div class="bacc-side bs-banker ' + (st.winner === "banker" ? "bs-winner" : "") + '">' +
            '<div class="row-between"><b style="color:#fda4af;">🔴 БАНКИР</b><span class="pill pill-gold">' + bScr + '</span></div>' +
            renderHand(st.bCards, st.shownB) +
          '</div>' +
        '</div>' +
        (st.resultMsg ? '<div class="card" style="text-align:center;font-weight:900;font-size:13px;">' + st.resultMsg + '</div>' : '') +
        pickGrid +
        this.renderBetChips("bacc", st.bet, st.dealing) +
        '<button class="btn btn-gold" style="min-height:50px;" ' + (st.dealing ? "disabled" : "") + ' onclick="SL.core.casinoPlus.dealBaccarat()">🎴 РАЗДАТЬ КАРТЫ (₩' + st.bet.toLocaleString("ru-RU") + ')</button>' +
      '</div>'
    );
  },

  // ==========================================
  // ИГРА 4: 🎡 КОЛЕСО ФОРТУНЫ МОНАРХОВ (ПЛАВНОЕ ВРАЩЕНИЕ 12 СЕКТОРОВ)
  // ==========================================
  openWheel: function() {
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Казино")) return;
    this.stopAllTimers();
    this.renderWheelModal();
  },

  spinWheel: function() {
    var s = SL.core.state.run, st = this.wheel;
    if (!s || st.spinning) return;
    if (s.won < st.bet) { SL.ui.toast("Не хватает Вон (нужно ₩" + st.bet.toLocaleString("ru-RU") + ")!", "danger"); return; }

    s.won -= st.bet;
    this.addVipXp(s, 4);
    st.spinning = true;
    st.lastMsg = "🎡 Колесо вращается...";
    SL.core.state.saveRun();

    // Выбираем выигрышный сектор (0..11)
    var secIdx = Math.floor(Math.random() * st.sectors.length);
    var secCenter = secIdx * 30 + 15; // угол центра сектора от 12 часов
    var targetMod = (360 - secCenter + 360) % 360;
    var curMod = st.angle % 360;
    var delta = (targetMod - curMod + 360) % 360;
    var jitter = Math.floor(Math.random() * 14) - 7;
    st.angle = st.angle + 360 * 6 + delta + jitter;

    this.renderWheelModal();
    if (SL.core.audio) SL.core.audio.playSfx("roulette_spin");

    // Плавно запускаем CSS-поворот на следующий кадр
    setTimeout(function() {
      var disc = document.getElementById("fortune-wheel-disc");
      if (disc) disc.style.transform = "rotate(" + st.angle + "deg)";
    }, 35);

    var self = this;
    this._wheelTimer = setTimeout(function() {
      st.spinning = false;
      var sec = st.sectors[secIdx];
      var payout = Math.round(st.bet * (sec.mult || 0));
      if (payout > 0) s.won += payout;
      if (sec.bonusGold) s.gold += sec.bonusGold;
      if (sec.bonusBox) {
        if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
        s.systemLootboxes = (s.systemLootboxes || 0) + 1;
      }

      if (sec.isJackpot) {
        var extraG = (Math.random() < 0.25) ? 40 : 0;
        if (extraG) s.gold += extraG;
        st.lastMsg = "👑 РЕДКИЙ ДЖЕКПОТ ×5.5 (+₩" + payout.toLocaleString("ru-RU") + ")" + (extraG ? " + " + extraG + " 🪙!" : "!");
        if (SL.core.audio) SL.core.audio.playSfx("jackpot");
        SL.ui.toast("👑 ДЖЕКПОТ ×5.5 НА КОЛЕСЕ!", "gold");
      } else if (sec.bonusGold) {
        st.lastMsg = "🪙 ВЫПАЛО ЗОЛОТО СИСТЕМЫ: +" + sec.bonusGold + " 🪙!";
        if (SL.core.audio) SL.core.audio.playSfx("jackpot");
      } else if (payout > st.bet) {
        st.lastMsg = "🎉 СЕКТОР " + sec.lbl + " → Выигрыш +₩" + payout.toLocaleString("ru-RU") + "!";
        if (SL.core.audio) SL.core.audio.playSfx(sec.mult >= 5 ? "jackpot" : "coin");
      } else if (payout > 0) {
        st.lastMsg = "⚡ Сектор " + sec.lbl + " — возврат ₩" + payout.toLocaleString("ru-RU") + ".";
        if (SL.core.audio) SL.core.audio.playSfx("ui_notify");
      } else {
        st.lastMsg = "💀 Сектор Пусто (×0). Крути ещё!";
        if (SL.core.audio) SL.core.audio.playSfx("ui_error");
      }

      SL.core.state.saveRun();
      self.renderWheelModal();
      SL.ui.render();
    }, 3800);
  },

  renderWheelModal: function() {
    var s = SL.core.state.run, st = this.wheel;
    if (!s) return;
    var labelsHtml = st.sectors.map(function(sec, idx) {
      var rot = idx * 30 + 15;
      return '<div class="wheel-lbl" style="transform:rotate(' + rot + 'deg) translateY(-76px) rotate(-' + rot + 'deg);">' + sec.lbl.split(" ")[0] + '</div>';
    }).join("");

    var startRot = st.spinning ? (st.angle - 360 * 6) : st.angle;
    var gradStops = st.sectors.map(function(sec, idx) {
      return (sec.color || "#1e293b") + " " + (idx * 30) + "deg " + ((idx + 1) * 30) + "deg";
    }).join(", ");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-gold">[ 🎡 КАЗИНО: КОЛЕСО ФОРТУНЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.core.casinoPlus.backToClub()">← Клуб</button></div>' +
        '<div class="row-between" style="font-size:12px;"><span>Баланс: <b class="txt-gold">₩' + s.won.toLocaleString("ru-RU") + '</b></span><span class="txt-dim">3 приза / 9 рисков • Макс ×5.5</span></div>' +
        '<div class="wheel-stage">' +
          '<div class="wheel-pointer"></div>' +
          '<div id="fortune-wheel-disc" class="wheel-disc" style="background:conic-gradient(' + gradStops + ');transform:rotate(' + startRot + 'deg);">' + labelsHtml + '</div>' +
          '<div class="wheel-hub-cap">👑</div>' +
        '</div>' +
        (st.lastMsg ? '<div class="card" style="text-align:center;font-weight:900;font-size:12.5px;">' + st.lastMsg + '</div>' : '') +
        this.renderBetChips("wheel", st.bet, st.spinning) +
        '<button class="btn btn-gold" style="min-height:52px;font-size:15px;" ' + (st.spinning ? "disabled" : "") + ' onclick="SL.core.casinoPlus.spinWheel()">🎡 КРУТИТЬ КОЛЕСО (₩' + st.bet.toLocaleString("ru-RU") + ')</button>' +
      '</div>'
    );
  },

  // Панель 4 новых игр, вставляемая в Клуб и Мини-Игры Сеула!
  renderVipSectionHtml: function() {
    return '<div class="sys-title" style="margin-top:4px;"><span class="txt-gold">👑 VIP-ЗАЛ КАЗИНО (4 НОВЫЕ ИГРЫ С АНИМАЦИЕЙ)</span></div>' +
      '<div class="cas-vip-grid">' +
        '<button class="cas-vip-tile ct-crash" onclick="SL.core.casinoPlus.openCrash()">' +
          '<span style="font-size:20px;">🚀</span><b>Краш Маны</b><span style="font-size:10.5px;color:#bae6fd;">Живой взлёт до ×35</span>' +
        '</button>' +
        '<button class="cas-vip-tile ct-mines" onclick="SL.core.casinoPlus.openMines()">' +
          '<span style="font-size:20px;">💣</span><b>Мины 5×5</b><span style="font-size:10.5px;color:#a7f3d0;">3D-плитки • 3/5/8 мин</span>' +
        '</button>' +

        '<button class="cas-vip-tile ct-wheel" onclick="SL.core.casinoPlus.openWheel()">' +
          '<span style="font-size:20px;">🎡</span><b>Колесо Фортуны</b><span style="font-size:10.5px;color:#fde68a;">Хардкор 12 сект. • ×5.5</span>' +
        '</button>' +
      '</div>';
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ВСЕХ 4 ФИЧ v0.9.9
// ==========================================
(function() {
  // 1. Миграция и проверка Авто-еды / Авто-сна
  var origMig99 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig99.call(this, raw);
    SL.core.qol99.ensureFields(s);
    s.version = "0.9.9";
    return s;
  };

  var origSave99 = SL.core.state.saveRun;
  SL.core.state.saveRun = function() {
    if (this.run) SL.core.qol99.checkAutoFood(this.run);
    return origSave99.call(this);
  };

  // 2. Вставка «🤖 Авто ×2» напротив обычной еды и «🛏️ Авто-сон» в жилье (tabShop)
  var origTabShop99 = SL.ui.tabShop;
  SL.ui.tabShop = function() {
    var html = origTabShop99.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    var sv = (SL.core.uiHubs && SL.core.uiHubs.shopView) ? SL.core.uiHubs.shopView : null;
    if (!sv || sv === "gold_shop" || sv === "gear" || sv === "artifacts" || sv === "black") return html;

    // Если это раздел Еды / Питания / Припасов — добавляем «🤖 Авто ×2» напротив обычной еды!
    if (sv === "food" || sv === "eat" || sv === "consumables" || /buyFood|eatFood|buyMeal/i.test(html)) {
      html = SL.core.qol99.injectAutoFoodUI(html, s);
    }

    // Если это раздел Жилья / Быта / Стиля — добавляем блок Автоматического сна для последнего дома!
    if (sv === "housing" || sv === "home" || sv === "life" || sv === "style" || /buyHousing|rentHousing|Жильё|Квартира|Особняк|Пентхаус/i.test(html)) {
      html = SL.core.qol99.injectAutoSleepUI(html, s);
    }
    return html;
  };

  // 3. В Сеуле (tabCity) добавляем быстрый статус-индикатор Авто-сна (если куплен последний дом) и Авто-еды ×2!
  var origTabCity99 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity99.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.qol99.ensureFields(s);
    var q = s.qolAuto;

    var pills = "";
    if (SL.core.qol99.ownsTopHouse(s)) {
      pills += '<button class="karma-pill-btn ' + (q.autoSleepEnabled ? "kp-hero" : "kp-neutral") + '" onclick="SL.core.qol99.toggleAutoSleep()">' +
        '<span>🛏️ Авто-сон Особняка: <b>' + (q.autoSleepEnabled ? "ВКЛ (при уст. ≥75%)" : "ВЫКЛ") + '</b></span>' +
        '<span class="pill ' + (q.autoSleepEnabled ? "pill-gold" : "") + '">' + (q.autoSleepEnabled ? "✔" : "Вкл ▸") + '</span>' +
      '</button>';
    }
    if (q.autoFoodEnabled) {
      pills += '<button class="karma-pill-btn kp-hero" onclick="SL.core.qol99.toggleAutoFoodGlobal()">' +
        '<span>🤖 Авто-еда ×2: <b>' + q.autoFoodName + '</b> (-₩' + (q.autoFoodPrice * 2).toLocaleString("ru-RU") + ')</span>' +
        '<span class="pill pill-gold">✔ ВКЛ</span>' +
      '</button>';
    }

    if (pills) {
      var kPos = html.indexOf('<button class="karma-pill-btn');
      if (kPos !== -1) {
        var kEnd = html.indexOf('</button>', kPos);
        if (kEnd !== -1) html = html.slice(0, kEnd + 9) + pills + html.slice(kEnd + 9);
      }
    }
    return html;
  };

  // 4. Авто-проверка сна при рендере в городе
  var origRender99 = SL.ui.render;
  SL.ui.render = function() {
    origRender99.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;
    SL.core.qol99.scheduleAutoSleepCheck();
  };

  // 5. Встраиваем 4 новые анимированные игры в модалку «🎰 Клуб и Мини-Игры Сеула»!
  var origOpenM99 = SL.ui.openModal;
  SL.ui.openModal = function(html) {
    if (typeof html === "string" && /КЛУБ И МИНИ-ИГРЫ|КАЗИНО КАННАМА/i.test(html) && html.indexOf("cas-vip-grid") === -1) {
      var vipChunk = SL.core.casinoPlus.renderVipSectionHtml();
      var titleEnd = html.indexOf('</div>', html.indexOf('sys-title'));
      if (titleEnd !== -1) {
        html = html.slice(0, titleEnd + 6) + vipChunk + html.slice(titleEnd + 6);
      } else {
        html = vipChunk + html;
      }
    }
    return origOpenM99.call(this, html);
  };

  // Очищаем таймеры всех 4 игр при закрытии модалки!
  var origCloseM99 = SL.ui.closeModal;
  SL.ui.closeModal = function() {
    SL.core.casinoPlus.stopAllTimers();
    return origCloseM99.call(this);
  };

  // 6. ЖЕЛЕЗНЫЙ ФИКС РЕЙТИНГОВОЙ ДУЭЛИ:
  //    В официальных матчах (Рейтинговая дуэль Арены + Турнир 32 Гильдий)
  //    НИКОГДА не показываются кнопки «Ограбить / Пожать руку / Добить»!
  //    Они работают ТОЛЬКО вне официальных матчей (уличные войны банд, засады, стычки)!
  if (SL.core.gangsV2 && SL.core.gangsV2.openMercyOrKillModal) {
    var origMercy99 = SL.core.gangsV2.openMercyOrKillModal;
    SL.core.gangsV2.openMercyOrKillModal = function(info) {
      if (!info || info.isPvp || info.isOfficial) return;
      return origMercy99.call(this, info);
    };
  }

  // Также добавляем выбор «Добить / Ограбить / Отпустить» после победы над бандитами при защите бизнеса (уличная стычка вне арены!)
  if (SL.core.empire && SL.core.empire.onBizDefenseVictory && SL.core.gangsV2 && SL.core.gangsV2.openMercyOrKillModal) {
    var origBizVic99 = SL.core.empire.onBizDefenseVictory;
    SL.core.empire.onBizDefenseVictory = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var eName = (c && c.enemy) ? (c.enemy.baseName || c.enemy.name) : "Главарь налётчиков";
      var eRank = (c && c.enemy) ? (c.enemy.rank || "C") : "C";
      origBizVic99.call(this);
      setTimeout(function() {
        SL.core.gangsV2.openMercyOrKillModal({ name: eName, rank: eRank, isPvp: false, isOfficial: false, hunterId: null });
      }, 260);
    };
  }

  // 7. Версия v0.9.9 на Титульном экране
  var origViewTitle99 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle99.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.9 • Авто-еда ×2, Авто-сон Особняка, 4 VIP-игры Казино и Чистая Арена"
    );
  };
})();
