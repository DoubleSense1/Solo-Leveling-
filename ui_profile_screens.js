window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// UI-ЭТАП 3/3 (v0.6.13): ПРОФИЛЬ 2.0 (ВИЗУАЛЬНАЯ СЕТКА СЛОТОВ ЭКИПИРОВКИ),
// ПЕРЕКЛЮЧАТЕЛЬ РАЗМЕРА ШРИФТА В МЕНЮ (СТАНДАРТ / КРУПНЫЙ / МАКСИМУМ)
// И ФИНАЛЬНАЯ ПОЛИРОВКА ЭКРАНОВ РЫНКА, НАВЫКОВ И МОДАЛОК!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.6.13";
}

SL.core.uiSettings = {
  FONT_KEY: "sl_ui_font_mode_v1",

  getFontMode: function() {
    try {
      var v = localStorage.getItem(this.FONT_KEY);
      if (v === "std" || v === "lg" || v === "xl") return v;
    } catch (e) {}
    return "lg"; // По умолчанию крупный удобный шрифт
  },

  setFontMode: function(mode) {
    if (mode !== "std" && mode !== "lg" && mode !== "xl") mode = "lg";
    try { localStorage.setItem(this.FONT_KEY, mode); } catch (e) {}
    this.applyFontMode();
    var lbl = mode === "std" ? "Стандартный" : (mode === "xl" ? "Максимальный" : "Крупный");
    SL.ui.toast("Размер шрифта: " + lbl, "gold");
    // Если открыто Меню Системы — перерисуем его, чтобы подсветить выбранный режим
    var overlay = document.getElementById("modal-overlay");
    if (overlay && !overlay.classList.contains("hidden") && SL.ui.openPauseMenu) {
      SL.ui.openPauseMenu();
    }
    SL.ui.render();
  },

  applyFontMode: function() {
    var m = this.getFontMode();
    document.body.classList.remove("font-std", "font-lg", "font-xl");
    document.body.classList.add("font-" + m);
    // Пересчитываем отступ под липкой шапкой HUD
    setTimeout(function() {
      var hudEl = document.querySelector(".top-hud");
      var mainEl = document.querySelector(".top-hud + .main-content");
      if (hudEl && mainEl && hudEl.offsetHeight > 40) {
        mainEl.style.setProperty("padding-top", (hudEl.offsetHeight + 12) + "px", "important");
      }
    }, 30);
  },

  goShopCategory: function(shopTab) {
    SL.ui.shopTab = shopTab;
    SL.ui.goTab("shop");
  }
};

// Применяем выбранный размер шрифта сразу при загрузке!
SL.core.uiSettings.applyFontMode();

(function() {
  // 1. Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.6.13";
    return s;
  };

  // 2. Обновлённое Меню Системы (☰) с переключателем размера шрифта (Стандарт / Крупный / Макс.) + быстрые кнопки!
  SL.ui.openPauseMenu = function() {
    var s = SL.core.state.run;
    if (!s) return;
    var fm = SL.core.uiSettings.getFontMode();
    var autoOn = !!s.autoEatEnabled;

    this.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ ☰ МЕНЮ СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:13px;"><span><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span> <b>' + s.name + '</b> • Ур.' + s.level + '</span><span class="pill">День ' + s.day + '</span></div>' +

        '<div class="card stack" style="gap:7px;">' +
          '<div class="row-between"><b style="font-size:13px;">🔤 Размер шрифта и кнопок</b><span class="pill">' + (fm === "std" ? "Стандарт" : (fm === "xl" ? "Макс." : "Крупный")) + '</span></div>' +
          '<div class="font-switch-row">' +
            '<button class="chip ' + (fm === "std" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.uiSettings.setFontMode(\'std\')">Аа Станд.</button>' +
            '<button class="chip ' + (fm === "lg" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.uiSettings.setFontMode(\'lg\')">Аа Крупн.</button>' +
            '<button class="chip ' + (fm === "xl" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.uiSettings.setFontMode(\'xl\')">Аа Макс.</button>' +
          '</div>' +
          '<button class="toggle-pill ' + (autoOn ? "on" : "") + '" style="justify-content:center;width:100%;padding:9px;" onclick="SL.core.autoEat.toggleAutoMode();SL.ui.openPauseMenu()">🍜 Авто-еда в городе (≤30%): ' + (autoOn ? "ВКЛЮЧЕНА" : "ВЫКЛЮЧЕНА") + '</button>' +
        '</div>' +

        '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.goScreen(\'profile\')">👤 Профиль, Экипировка и Ячейки</button>' +
        '<div class="grid-2">' +
          '<button class="btn btn-gold" onclick="SL.ui.closeModal();SL.ui._returnToGame=true;SL.ui.goScreen(\'saves\')">💾 Сохранить</button>' +
          '<button class="btn" onclick="SL.ui.closeModal();SL.ui._returnToGame=true;SL.ui.goScreen(\'loads\')">📂 Загрузить</button>' +
        '</div>' +
        '<button class="btn btn-ghost" onclick="SL.ui.closeModal();SL.core.state.saveRun();SL.ui.goScreen(\'title\')">🏠 В Главное Меню</button>' +
        '<button class="btn btn-danger" onclick="SL.ui.closeModal();SL.ui.doExit()">⏻ Выход</button>' +
      '</div>'
    );
  };

  // 3. ПРОФИЛЬ 2.0: Визуальная сетка 6 слотов экипировки + 4 KPI-плитки сверху!
  var origViewProfile = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origViewProfile.call(this);
    var s = SL.core.state.run;
    if (!s) return html;

    var w = SL.core.state.getWeapon();
    var a = SL.core.state.getArmor();
    var r = SL.core.state.getArtifact("ring");
    var am = SL.core.state.getArtifact("amulet");
    var rn = SL.core.state.getArtifact("rune");
    var cl = SL.core.state.getClothes();
    var h = SL.core.state.getHousing();
    var myP = SL.core.state.getPowerRating();
    var aWins = (s.arenaState && s.arenaState.wins) ? s.arenaState.wins : 0;

    var kpiPanel =
      '<div class="profile-kpi-grid">' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">ЛИЧНАЯ СИЛА МАНЫ</div><div class="profile-kpi-val txt-accent">' + myP.toLocaleString("ru-RU") + '</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">HP / MP ГЕРОЯ</div><div class="profile-kpi-val"><span class="txt-danger">' + s.maxHp + '</span> / <span class="txt-accent">' + s.maxMp + '</span></div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">ВРАТА / МОНСТРЫ</div><div class="profile-kpi-val txt-gold">' + s.gatesCleared + ' • ' + s.monstersKilled + '</div></div>' +
        '<div class="profile-kpi"><div class="profile-kpi-lbl">УБИТО ЛЮДЕЙ / АРЕНА</div><div class="profile-kpi-val"><span class="txt-danger">☠ ' + (s.humansKilled || 0) + '</span> • <span class="txt-success">🏟 ' + aWins + '</span></div></div>' +
      '</div>';

    var equipPanel =
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ⚔️ СЛОТЫ ЭКИПИРОВКИ И АРТЕФАКТОВ ]</span><span class="txt-dim" style="font-size:11px;">Нажми → Рынок</span></div>' +
        '<div class="equip-grid">' +
          '<button class="equip-tile ' + (w.id === "w_none" ? "eq-empty" : "") + '" onclick="SL.core.uiSettings.goShopCategory(\'gear\')">' +
            '<div class="equip-tile-head"><span>⚔️ ОРУЖИЕ</span><span class="rank-badge rank-' + w.rank + '" style="height:19px;min-width:19px;font-size:10px;">' + w.rank + '</span></div>' +
            '<div class="equip-tile-name">' + w.name + '</div>' +
            '<div class="equip-tile-sub">АТК +' + w.atk + ' • Крит +' + w.crit + '%</div>' +
          '</button>' +
          '<button class="equip-tile ' + (a.id === "a_none" ? "eq-empty" : "") + '" onclick="SL.core.uiSettings.goShopCategory(\'gear\')">' +
            '<div class="equip-tile-head"><span>🛡 БРОНЯ</span><span class="rank-badge rank-' + a.rank + '" style="height:19px;min-width:19px;font-size:10px;">' + a.rank + '</span></div>' +
            '<div class="equip-tile-name">' + a.name + '</div>' +
            '<div class="equip-tile-sub">Защ. +' + a.def + ' • HP +' + a.hp + '</div>' +
          '</button>' +
          '<button class="equip-tile eq-art ' + (!r ? "eq-empty" : "") + '" onclick="' + (r ? "SL.core.state.unequipArtifact('ring')" : "SL.core.uiSettings.goShopCategory('artifacts')") + '">' +
            '<div class="equip-tile-head"><span>💍 КОЛЬЦО</span><span>' + (r ? "✕ Снять" : "+ Купить") + '</span></div>' +
            '<div class="equip-tile-name">' + (r ? r.name : "Пустой слот") + '</div>' +
            '<div class="equip-tile-sub">' + (r ? "Ранг " + r.rank : "Перейти к артефактам") + '</div>' +
          '</button>' +
          '<button class="equip-tile eq-art ' + (!am ? "eq-empty" : "") + '" onclick="' + (am ? "SL.core.state.unequipArtifact('amulet')" : "SL.core.uiSettings.goShopCategory('artifacts')") + '">' +
            '<div class="equip-tile-head"><span>📿 АМУЛЕТ</span><span>' + (am ? "✕ Снять" : "+ Купить") + '</span></div>' +
            '<div class="equip-tile-name">' + (am ? am.name : "Пустой слот") + '</div>' +
            '<div class="equip-tile-sub">' + (am ? "Ранг " + am.rank : "Перейти к артефактам") + '</div>' +
          '</button>' +
          '<button class="equip-tile eq-art ' + (!rn ? "eq-empty" : "") + '" onclick="' + (rn ? "SL.core.state.unequipArtifact('rune')" : "SL.core.uiSettings.goShopCategory('artifacts')") + '">' +
            '<div class="equip-tile-head"><span>🔮 РУНА ЯДРА</span><span>' + (rn ? "✕ Снять" : "+ Купить") + '</span></div>' +
            '<div class="equip-tile-name">' + (rn ? rn.name : "Пустой слот") + '</div>' +
            '<div class="equip-tile-sub">' + (rn ? "Ранг " + rn.rank : "Перейти к артефактам") + '</div>' +
          '</button>' +
          '<button class="equip-tile" onclick="SL.core.uiSettings.goShopCategory(\'clothes\')">' +
            '<div class="equip-tile-head"><span>🧥 СТИЛЬ / БЫТ</span><span class="pill" style="font-size:10px;">Стиль ' + SL.core.state.getStyleScore() + '</span></div>' +
            '<div class="equip-tile-name">' + cl.name + '</div>' +
            '<div class="equip-tile-sub">🏠 ' + h.name + '</div>' +
          '</button>' +
        '</div>' +
      '</div>';

    // Вставляем KPI и визуальные слоты экипировки сразу после кнопки «← Вернуться в игру»!
    var backBtn = '<button class="btn btn-primary" onclick="SL.ui.goScreen(\'main\')">← Вернуться в игру</button>';
    if (html.indexOf(backBtn) !== -1) {
      html = html.replace(backBtn, backBtn + kpiPanel + equipPanel);
    }
    return html;
  };

  // 4. Подзаголовок Главного Меню v0.6.13
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.6.12 (UI 2/3) • Боевой UI 2.0, Экран Данжа и Сбалансированные Врата",
      "v0.6.13 (UI 3/3) • Профиль 2.0, Слоты Экипировки и Настройка Шрифта"
    );
  };
})();
