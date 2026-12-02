window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// UI-ЭТАП 1/3 (v0.6.11): УМНАЯ АВТО-ЕДА ДО 100% +
// ИНТЕРАКТИВНЫЕ КРУПНЫЕ ПЛИТКИ В СЕУЛЕ + АДАПТАЦИЯ ЛИПКОЙ ШАПКИ!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.11";
}

SL.core.autoEat = {
  ensureFields: function(s) {
    if (!s) return;
    if (typeof s.autoEatEnabled !== "boolean") s.autoEatEnabled = false;
  },

  getFoodDiscount: function() {
    if (SL.core.seoulLife && SL.core.seoulLife.getTodayMod) {
      var mod = SL.core.seoulLife.getTodayMod();
      if (mod && mod.foodDisc) return mod.foodDisc;
    }
    return 1.0;
  },

  getDiscountedPrice: function(foodItem) {
    var disc = this.getFoodDiscount();
    if (disc >= 0.999) return foodItem.price;
    return Math.max(1000, Math.round((foodItem.price * disc) / 500) * 500);
  },

  // Точный подбор самой дешёвой комбинации блюд из SL.data.food до 100% сытости!
  planMeal: function(s) {
    if (!s) s = SL.core.state.run;
    if (!s) return { need: 0, totalCost: 0, gainHunger: 0, items: [], canReachFull: true };
    var need = Math.max(0, 100 - Math.round(s.hunger || 0));
    if (need <= 0) return { need: 0, totalCost: 0, gainHunger: 0, items: [], canReachFull: true };

    var self = this;
    var menu = (SL.data.food || []).filter(function(f) { return f.hunger > 0; }).map(function(f) {
      return {
        raw: f,
        price: self.getDiscountedPrice(f),
        hunger: f.hunger
      };
    });
    if (!menu.length) return { need: need, totalCost: 0, gainHunger: 0, items: [], canReachFull: false };

    // Динамическое программирование: dp[h] = минимальная стоимость, чтобы набрать >= h сытости (h = 0..need)
    var INF = 1e15;
    var dp = new Array(need + 1);
    var pick = new Array(need + 1);
    for (var i = 0; i <= need; i++) { dp[i] = INF; pick[i] = null; }
    dp[0] = 0;

    for (var h = 0; h < need; h++) {
      if (dp[h] >= INF) continue;
      for (var j = 0; j < menu.length; j++) {
        var it = menu[j];
        var nxt = Math.min(need, h + it.hunger);
        var candCost = dp[h] + it.price;
        if (candCost < dp[nxt]) {
          dp[nxt] = candCost;
          pick[nxt] = { prev: h, item: it };
        }
      }
    }

    // Если хватает денег дойти до 100% — восстанавливаем оптимальный набор!
    if (dp[need] < INF && s.won >= dp[need]) {
      var chosen = [];
      var cur = need;
      var guard = 0;
      while (cur > 0 && pick[cur] && guard < 30) {
        chosen.push(pick[cur].item);
        cur = pick[cur].prev;
        guard += 1;
      }
      var sumH = 0;
      chosen.forEach(function(x) { sumH += x.hunger; });
      return { need: need, totalCost: dp[need], gainHunger: Math.min(need, sumH), items: chosen, canReachFull: true };
    }

    // Если на 100% денег не хватает — подбираем максимум сытости на имеющиеся Воны!
    var bestH = 0;
    for (var k = need; k >= 1; k--) {
      if (dp[k] <= s.won) { bestH = k; break; }
    }
    if (bestH > 0) {
      var part = [];
      var curP = bestH, g2 = 0;
      while (curP > 0 && pick[curP] && g2 < 30) {
        part.push(pick[curP].item);
        curP = pick[curP].prev;
        g2 += 1;
      }
      return { need: need, totalCost: dp[bestH], gainHunger: bestH, items: part, canReachFull: false, fullCost: dp[need] < INF ? dp[need] : 0 };
    }

    return { need: need, totalCost: dp[need] < INF ? dp[need] : 0, gainHunger: 0, items: [], canReachFull: false, noMoney: true };
  },

  eatToFull: function(isAutoTrigger) {
    var s = SL.core.state.run;
    if (!s) return false;
    this.ensureFields(s);
    if (s.hunger >= 100) {
      if (!isAutoTrigger) SL.ui.toast("Ты уже сыт на 100%!", "gold");
      return false;
    }

    var plan = this.planMeal(s);
    if (!plan.items.length || plan.noMoney) {
      if (!isAutoTrigger) SL.ui.toast("Не хватает Вон даже на самый дешёвый перекус!", "danger");
      return false;
    }

    var hpAdd = 0, mpAdd = 0, fatDelta = 0;
    var counts = {};
    plan.items.forEach(function(entry) {
      var f = entry.raw;
      s.hunger = Math.min(100, s.hunger + f.hunger);
      if (f.hp) { s.hp = Math.min(s.maxHp, s.hp + f.hp); hpAdd += f.hp; }
      if (f.mp) { s.mp = Math.min(s.maxMp, s.mp + f.mp); mpAdd += f.mp; }
      if (f.fat) { s.fatigue = Math.max(0, s.fatigue + f.fat); fatDelta += f.fat; }
      counts[f.name] = (counts[f.name] || 0) + 1;
    });

    s.won = Math.max(0, s.won - plan.totalCost);
    var mealSummary = Object.keys(counts).map(function(nm) {
      return counts[nm] > 1 ? (nm + " ×" + counts[nm]) : nm;
    }).join(", ");

    var prefix = isAutoTrigger ? "⚡ АВТО-ЕДА (≤30%): " : "🍜 АВТО-ЕДА: ";
    SL.core.state.addLog("good", prefix + mealSummary + " (-" + plan.totalCost.toLocaleString("ru-RU") + " ₩) → Сытость " + s.hunger + "%!");
    if (!isAutoTrigger) {
      SL.ui.spawnFloatText("🍜 СЫТОСТЬ " + s.hunger + "%", "#10b981");
    }
    SL.ui.toast((isAutoTrigger ? "⚡ Авто-еда: " : "🍜 Поел до ") + s.hunger + "% (-" + plan.totalCost.toLocaleString("ru-RU") + " ₩)", "gold");
    SL.core.state.saveRun();
    if (!isAutoTrigger) SL.ui.render();
    return true;
  },

  toggleAutoMode: function() {
    var s = SL.core.state.run;
    if (!s) return;
    this.ensureFields(s);
    s.autoEatEnabled = !s.autoEatEnabled;
    SL.ui.toast(s.autoEatEnabled ? "⚡ Авто-еда ВКЛ: сам поешь при Сытости ≤ 30%!" : "Авто-еда по порогу ВЫКЛ.", s.autoEatEnabled ? "gold" : "");
    // Если уже голоден <= 30% прямо сейчас в городе — сразу поедим!
    if (s.autoEatEnabled && !s.currentGate && s.hunger <= 30) {
      this.eatToFull(true);
    }
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// ИНТЕГРАЦИЯ АВТО-ЕДЫ И КРУПНЫХ ПЛИТОК В 🏙 СЕУЛ (v0.6.11)
// ==========================================
(function() {
  // 1. Миграция
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    SL.core.autoEat.ensureFields(s);
    s.version = "0.6.11";
    return s;
  };

  // 2. Авто-срабатывание Авто-еды при падении сытости <= 30% в городе!
  var origAdv = SL.core.time.advancePhase;
  SL.core.time.advancePhase = function(steps, extraHunger) {
    origAdv.call(this, steps, extraHunger);
    var s = SL.core.state.run;
    if (s && s.autoEatEnabled && !s.currentGate && SL.core.state.screen !== "defeat" && s.hunger <= 30) {
      SL.core.autoEat.eatToFull(true);
    }
  };

  // 3. Обновляем блок [ ДЕЙСТВИЯ В РАЙОНЕ ] в tabCity на крупные интерактивные плитки + панель Авто-еды!
  var origTabCity = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    SL.core.autoEat.ensureFields(s);

    var kEff = SL.core.state.getKarmaEffects();
    var nextReq = SL.core.world.getNextRankInfo();
    var clinicCost = Math.floor((55000 + s.injuries.length * 25000) * kEff.clinicMult);
    var evUsed = (s.lastCityEventDay === s.day);
    var restBlocked = (s.debt > 0 || s.hunger <= 20);
    var hObj = SL.core.state.getHousing();

    // Расчёт Авто-Еды
    var plan = SL.core.autoEat.planMeal(s);
    var isFull = s.hunger >= 100;
    var urgentH = s.hunger <= 25;
    var foodDisc = SL.core.autoEat.getFoodDiscount();
    var eatBtnText = isFull
      ? "✔ Сытость 100% (перекус не нужен)"
      : (plan.noMoney
        ? "🔒 Не хватает Вон на еду"
        : (plan.canReachFull
          ? "🍜 Авто-еда до 100% (-" + plan.totalCost.toLocaleString("ru-RU") + " ₩)"
          : "🍜 Поесть на все до " + Math.min(100, s.hunger + plan.gainHunger) + "% (-" + plan.totalCost.toLocaleString("ru-RU") + " ₩)"));

    var autoEatPanel =
      '<div class="autoeat-box ' + (urgentH ? "urgent-hunger" : "") + '">' +
        '<div class="row-between">' +
          '<b style="font-size:13.5px;">🍜 БЫСТРАЯ ЕДА • СЫТОСТЬ ' + s.hunger + '%' + (foodDisc < 1 ? ' <span class="pill pill-gold">-30%</span>' : '') + '</b>' +
          '<button class="toggle-pill ' + (s.autoEatEnabled ? "on" : "") + '" onclick="SL.core.autoEat.toggleAutoMode()">⚡ Авто (≤30%): ' + (s.autoEatEnabled ? "ВКЛ" : "ВЫКЛ") + '</button>' +
        '</div>' +
        '<button class="btn ' + (isFull ? "btn-ghost" : (urgentH ? "btn-danger pulse-alert" : "btn-success-ui")) + '" ' + (isFull || plan.noMoney ? "disabled" : "") + ' onclick="SL.core.autoEat.eatToFull(false)">' + eatBtnText + '</button>' +
      '</div>';

    // Крупные интерактивные плитки действий в районе!
    var inDojo = (s.zoneId === "zone_dojo");
    var restSub = s.debt > 0 ? "Закрыто из-за долга!" : (s.hunger <= 20 ? "Сначала поешь!" : ("-" + hObj.restFat + "% усталости"));
    var retestSub = nextReq ? ("Ур." + nextReq.level + " • Сила " + nextReq.power + " • Реп." + nextReq.rep) : "Максимальный ранг!";

    var newActionPanel =
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ДЕЙСТВИЯ В РАЙОНЕ ]</span><button class="btn-ghost" style="border:none;font-size:12.5px;font-weight:800;cursor:pointer;color:var(--accent);" onclick="SL.ui.goScreen(\'profile\')">👤 Профиль ▸</button></div>' +
        autoEatPanel +
        '<div class="action-tile-grid">' +
          '<button class="action-tile ' + (evUsed ? "" : "tile-blue") + '" ' + (evUsed ? "disabled" : "") + ' onclick="SL.core.world.triggerCityEvent()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🎲</span><span class="action-tile-tag">' + (evUsed ? "Завтра" : "1/день") + '</span></div>' +
            '<div class="action-tile-title">Событие</div>' +
            '<div class="action-tile-sub">' + (evUsed ? "Сегодня уже было" : "Встреча в районе") + '</div>' +
          '</button>' +
          '<button class="action-tile" onclick="SL.ui.showTrainModal()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🏋️</span><span class="action-tile-tag">' + (inDojo ? "Додзё" : "Улица") + '</span></div>' +
            '<div class="action-tile-title">Тренировка</div>' +
            '<div class="action-tile-sub">' + (inDojo ? "Выше шанс • -25к ₩" : "Бесплатно • +стат") + '</div>' +
          '</button>' +
          '<button class="action-tile ' + (restBlocked ? "tile-danger" : "") + '" onclick="SL.core.world.doRest(false)">' +
            '<div class="action-tile-top"><span class="action-tile-ico">' + (restBlocked ? "🔒" : "🛏️") + '</span><span class="action-tile-tag">Дом</span></div>' +
            '<div class="action-tile-title">Отдых дома</div>' +
            '<div class="action-tile-sub">' + restSub + '</div>' +
          '</button>' +
          '<button class="action-tile tile-gold" onclick="SL.core.world.doRest(true)">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🏥</span><span class="action-tile-tag">-' + Math.round(clinicCost / 1000) + 'к ₩</span></div>' +
            '<div class="action-tile-title">Клиника</div>' +
            '<div class="action-tile-sub">100% HP/MP и травмы</div>' +
          '</button>' +
          '<button class="action-tile" onclick="SL.ui.goScreen(\'bank\')">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🏦</span><span class="action-tile-tag">' + s.loans.length + '/2</span></div>' +
            '<div class="action-tile-title">Банк / Займы</div>' +
            '<div class="action-tile-sub">Кредиты и долги</div>' +
          '</button>' +
          '<button class="action-tile tile-violet" onclick="SL.core.world.doRetestRank()">' +
            '<div class="action-tile-top"><span class="action-tile-ico">🏛️</span><span class="action-tile-tag">' + (nextReq ? "→ " + nextReq.rank : "MAX") + '</span></div>' +
            '<div class="action-tile-title">Переоценка</div>' +
            '<div class="action-tile-sub">' + retestSub + '</div>' +
          '</button>' +
        '</div>' +
        (s.zoneId === "zone_alley" ? '<button class="btn btn-danger" onclick="SL.ui.shopTab=\'black\';SL.ui.goTab(\'shop\')">☠ Войти на Чёрный Рынок Хондэ</button>' : '') +
        (nextReq ? '<div class="txt-dim" style="text-align:center;">Твои показатели для ' + nextReq.rank + ': Сила <b>' + SL.core.state.getPowerRating() + '/' + nextReq.power + '</b> • Реп. <b>' + s.reputation + '/' + nextReq.rep + '</b> • Пошлина <b>' + Math.round(nextReq.fee / 1000) + 'к ₩</b></div>' : '') +
      '</div>';

    // Аккуратно заменяем старую панель [ ДЕЙСТВИЯ В РАЙОНЕ ], сохраняя ВСЕ баннеры сверху и снизу!
    var startMark = '<div class="sys-panel pad stack"><div class="sys-title"><span>[ ДЕЙСТВИЯ В РАЙОНЕ ]</span>';
    var sIdx = html.indexOf(startMark);
    if (sIdx !== -1) {
      // Находим начало следующей секции (либо Живой Сеул, либо Районы Сеула)
      var nextSeoul = html.indexOf('[ 🌆 ЖИВОЙ СЕУЛ', sIdx);
      var nextZones = html.indexOf('[ РАЙОНЫ СЕУЛА ]', sIdx);
      var cutAnchor = -1;
      if (nextSeoul !== -1) cutAnchor = html.lastIndexOf('<div class="sys-panel', nextSeoul);
      else if (nextZones !== -1) cutAnchor = html.lastIndexOf('<div class="sys-panel', nextZones);
      if (cutAnchor > sIdx) {
        html = html.slice(0, sIdx) + newActionPanel + html.slice(cutAnchor);
      }
    }

    // Убираем старую подсказку «Купи еду во вкладке Рынок», так как Авто-еда теперь прямо здесь!
    html = html.replace('Купи еду во вкладке «Рынок»!', 'Нажми «🍜 Авто-еда до 100%» ниже!');
    return html;
  };

  // 4. Синхронизируем отступ под липкой шапкой при изменении ширины экрана
  window.addEventListener("resize", function() {
    var hudEl = document.querySelector(".top-hud");
    var mainEl = document.querySelector(".top-hud + .main-content");
    if (hudEl && mainEl && hudEl.offsetHeight > 40) {
      mainEl.style.setProperty("padding-top", (hudEl.offsetHeight + 12) + "px", "important");
    }
  });

  // 5. Подзаголовок Главного Меню v0.6.11
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.10 • Хардкор-Враги Данжей, 60 Событий (30+30) и Липкая Шапка HUD",
      "v0.6.11 (UI 1/3) • Премиум-Интерфейс, Крупные Плитки и Авто-Еда в Сеуле"
    );
  };
})();
