window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// МЕГА-ПАТЧ СТАБИЛЬНОСТИ И ИСПРАВЛЕНИЯ 12 БАГОВ (v0.9.7)
// Исправляет все найденные баги UI, Боёвки, Тюрьмы, Банд, Ассоциации,
// Золотого Магазина и Мастера Новой Игры за один проход!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.8";
}

SL.core.stability97 = {
  // 1. Глобальный санитайзер состояния — гарантирует отсутствие NaN, Infinity и битых массивов
  sanitizeRun: function(s) {
    if (!s || typeof s !== "object") return;
    var numFields = ["won", "gold", "stones", "reputation", "level", "exp", "statPoints", "day", "hp", "maxHp", "mp", "maxMp", "hunger", "fatigue", "karma"];
    numFields.forEach(function(k) {
      if (typeof s[k] !== "number" || !isFinite(s[k]) || isNaN(s[k])) {
        s[k] = (k === "day" || k === "level") ? 1 : (k === "maxHp" ? 95 : (k === "maxMp" ? 65 : 0));
      }
    });
    if (s.won < 0) s.won = 0;
    if (s.gold < 0) s.gold = 0;
    if (s.stones < 0) s.stones = 0;
    if (s.karma < -100) s.karma = -100;
    if (s.karma > 100) s.karma = 100;
    if (s.hunger < 0) s.hunger = 0;
    if (s.hunger > 100) s.hunger = 100;
    if (s.fatigue < 0) s.fatigue = 0;
    if (s.fatigue > 100) s.fatigue = 100;
    if (!s.stonePrice || isNaN(s.stonePrice) || s.stonePrice < 5000) s.stonePrice = 12000;
    if (!s.stats || typeof s.stats !== "object") s.stats = { str: 5, agi: 5, vit: 5, int: 5, per: 5 };
    ["str", "agi", "vit", "int", "per"].forEach(function(k) {
      if (typeof s.stats[k] !== "number" || isNaN(s.stats[k]) || s.stats[k] < 1) s.stats[k] = 5;
    });
    if (!s.inventory || typeof s.inventory !== "object") s.inventory = {};
    if (!Array.isArray(s.ownedSkills)) s.ownedSkills = [];
    if (!Array.isArray(s.equippedSkills)) s.equippedSkills = [];
    if (!Array.isArray(s.party)) s.party = [];
    if (!Array.isArray(s.deadHunters)) s.deadHunters = [];
    if (!Array.isArray(s.news)) s.news = [];
    if (!Array.isArray(s.log)) s.log = [];

    // Если обе Ассоциации уничтожены — старая Жара/Облава банды навсегда отключается!
    if (s.assocState && s.assocState.koreaDestroyed && s.assocState.worldDestroyed) {
      s.assocState.wantedLevel = 0;
      s.assocState.activeEvent = null;
      if (s.gangState) {
        s.gangState.heat = 0;
        s.gangState.activeCrackdown = null;
      }
    }
  },

  // 2. Вырезает оставшуюся дублирующую кнопку «🍜 Авто-еда до 100%» из вкладки Сеул!
  stripStrayAutoEat: function(html) {
    if (!html || typeof html !== "string") return html;
    // Удаляем любую кнопку с текстом Авто-еда до 100% или autoEatNow()
    html = html.replace(/<button[^>]*>[\s\S]*?Авто-еда до 100%[\s\S]*?<\/button>/gi, "");
    html = html.replace(/<button[^>]*autoEat[^>]*>[\s\S]*?<\/button>/gi, "");
    return html;
  },

  // 3. Проверка: заблокирован ли переход из-за Тюрьмы Ассоциации
  guardPrisonBlock: function(label) {
    if (SL.core.prison && SL.core.prison.isInPrison()) {
      SL.ui.toast("⛓️ " + (label || "Этот раздел") + " недоступен в Спецтюрьме «Тартар»!", "danger");
      SL.core.state.screen = "main";
      SL.core.state.tab = "prison";
      SL.ui.render();
      return true;
    }
    return false;
  },

  // 4. В Золотом Магазине переход из Профиля без двойного рендера и с проверкой Тюрьмы
  openGoldBagFromProfile: function() {
    if (this.guardPrisonBlock("Системный Арсенал")) return;
    SL.core.state.screen = "main";
    SL.core.state.tab = "shop";
    if (SL.core.goldShop) SL.core.goldShop._mode = "owned";
    if (SL.core.uiHubs) SL.core.uiHubs.shopView = "gold_shop";
    SL.ui.render();
    window.scrollTo(0, 0);
  }
};

(function() {
  // ==========================================
  // ФИКС 1 & 12: САНИТАЙЗЕР НА КАЖДОЙ МИГРАЦИИ И СОХРАНЕНИИ
  // ==========================================
  var origMig97 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig97.call(this, raw);
    SL.core.stability97.sanitizeRun(s);
    s.version = "0.9.8";
    return s;
  };

  var origSave97 = SL.core.state.saveRun;
  SL.core.state.saveRun = function() {
    if (this.run) SL.core.stability97.sanitizeRun(this.run);
    return origSave97.call(this);
  };

  // ==========================================
  // ФИКС 2: УБИРАЕМ ДУБЛИКАТ КНОПКИ «🍜 Авто-еда до 100%» В СЕУЛЕ!
  // ==========================================
  var origTabCity97 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity97.call(this);
    return SL.core.stability97.stripStrayAutoEat(html);
  };

  // ==========================================
  // ФИКС 4: ЗАКРЫВАЕМ ВСЕ ДЫРЫ ПОБЕГА ИЗ ТЮРЬМЫ + ЗАМОРАЖИВАЕМ НАЛЁТЫ В ТЮРЬМЕ!
  // ==========================================
  var origGoScr97 = SL.ui.goScreen;
  SL.ui.goScreen = function(scr) {
    if (SL.core.prison && SL.core.prison.isInPrison()) {
      // В тюрьме разрешены только main (Тюрьма), combat (Яма/Бунт), title (выход в меню) и saves!
      if (scr !== "main" && scr !== "combat" && scr !== "title" && scr !== "saves" && scr !== "loads" && scr !== "exited") {
        SL.ui.toast("⛓️ В Тюрьме нельзя выходить в этот экран! Работай или играй для выхода.", "danger");
        return;
      }
    }
    return origGoScr97.call(this, scr);
  };

  if (SL.core.notify && SL.core.notify.triggerAction) {
    var origNotif97 = SL.core.notify.triggerAction;
    SL.core.notify.triggerAction = function(notifId, action) {
      if (SL.core.prison && SL.core.prison.isInPrison()) {
        SL.ui.closeModal();
        SL.ui.toast("⛓️ Переходы по уведомлениям заблокированы до освобождения из Тюрьмы!", "danger");
        return;
      }
      return origNotif97.call(this, notifId, action);
    };
  }

  if (SL.core.minigames && SL.core.minigames.openHubModal) {
    var origMg97 = SL.core.minigames.openHubModal;
    SL.core.minigames.openHubModal = function() {
      if (SL.core.stability97.guardPrisonBlock("Клуб Сеула")) return;
      return origMg97.call(this);
    };
  }

  // Заморозка налётов банд и войн за районы, пока игрок сидит в Тюрьме!
  if (SL.core.empire && SL.core.empire.tickDailyEmpire) {
    var origTickEmp97 = SL.core.empire.tickDailyEmpire;
    SL.core.empire.tickDailyEmpire = function(s) {
      if (SL.core.prison && SL.core.prison.isInPrison(s)) {
        if (s.empire && s.empire.activeRaid) s.empire.activeRaid.dueDay += 1;
        return;
      }
      return origTickEmp97.call(this, s);
    };
  }

  if (SL.core.gangs && SL.core.gangs.tickDailyGangs) {
    var origTickGang97 = SL.core.gangs.tickDailyGangs;
    SL.core.gangs.tickDailyGangs = function(s) {
      if (SL.core.prison && SL.core.prison.isInPrison(s)) {
        if (s.gangState && s.gangState.activeWar) s.gangState.activeWar.dueDay += 1;
        if (s.gangState && s.gangState.activeCrackdown) s.gangState.activeCrackdown.dueDay += 1;
        return;
      }
      // ФИКС 5: Синхронизация со старой облавой Надзора из empire_gangs.js!
      if (s && s.assocState) {
        if (s.assocState.koreaDestroyed && s.assocState.worldDestroyed && s.gangState) {
          s.gangState.heat = 0;
          s.gangState.activeCrackdown = null;
        }
      }
      var ret = origTickGang97.call(this, s);
      // Если уже активна облава Ассоциации v0.9.3 — не дублируем старую облаву v0.8.5 одновременно!
      if (s && s.assocState && (s.assocState.activeEvent || (s.assocState.koreaDestroyed && s.assocState.worldDestroyed)) && s.gangState) {
        s.gangState.activeCrackdown = null;
      }
      return ret;
    };
  }

  if (SL.core.guildWars && SL.core.guildWars.tickDailyGuildWars) {
    var origTickGw97 = SL.core.guildWars.tickDailyGuildWars;
    SL.core.guildWars.tickDailyGuildWars = function(s) {
      if (SL.core.prison && SL.core.prison.isInPrison(s)) return;
      return origTickGw97.call(this, s);
    };
  }

  // Защита денег и жилья от минуса при отбое в Тюрьме
  if (SL.core.prison && SL.core.prison.sleepPrisonDay) {
    var origSleepP97 = SL.core.prison.sleepPrisonDay;
    SL.core.prison.sleepPrisonDay = function() {
      var s = SL.core.state.run;
      var ret = origSleepP97.call(this);
      if (s && SL.core.prison.isInPrison(s)) {
        if (s.won < 0) s.won = 0;
        if (s.hp <= 0) s.hp = Math.max(10, Math.floor(s.maxHp * 0.35));
      }
      return ret;
    };
  }

  // ==========================================
  // ФИКС 6: ЕДИНЫЙ ЖЕЛЕЗНЫЙ ЗАМОК НА onVictory И triggerDefeat ДЛЯ ВСЕХ БОЁВ!
  // Исключает двойные награды, двойные модалки и победу при смерти!
  // ==========================================
  var origVic97 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c) return;
    if (s.hp <= 0 || (SL.core.combat3 && SL.core.combat3._pendingDefeat)) return;
    var curEnKey = c.enemy ? ((c.enemy.id || c.enemy.name || "e") + "_" + (c.shadowWaveIdx || 0) + "_" + (c.pantheonPhase2Done ? 2 : 1)) : "none";
    if (c._v97VicLock && c._v97VicLockKey === curEnKey) return;
    c._v97VicLock = true;
    c._v97VicLockKey = curEnKey;
    return origVic97.call(this);
  };

  var origDef97 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c) {
      if (c._v97DefLock) return;
      c._v97DefLock = true;
    }
    return origDef97.call(this, cause, repPenalty);
  };

  // ==========================================
  // ФИКС 8: ЧИСТАЯ ДВОЙНАЯ АТАКА ОТ ЛОВКОСТИ (AGI) СО ВСПЛЫВАЮЩИМ ОКНОМ!
  // ==========================================
  if (SL.core.combat3 && SL.core.combat3.snapshotAfterPlayer && SL.core.statsV2) {
    var origSnap97 = SL.core.combat3.snapshotAfterPlayer;
    SL.core.combat3.snapshotAfterPlayer = function(s, c) {
      var cap = this._cap, e = c ? c.enemy : null;
      var hpBefore = e ? e.hp : 0;
      var ret = origSnap97.call(this, s, c);
      // Если в логе боя только что сработала «⚡ [ДВОЙНАЯ АТАКА» — показываем золотое окно!
      if (c && Array.isArray(c.log) && c.log.length > 0 && hpBefore > 0 && e && e.hp < hpBefore) {
        var lastLine = c.log[c.log.length - 1];
        if (lastLine && typeof lastLine.text === "string" && lastLine.text.indexOf("ДВОЙНАЯ АТАКА") !== -1 && SL.core.combat3.spawnPop) {
          SL.core.combat3.spawnPop("⚡ ДВОЙНОЙ УДАР!", "pop-crit", "zone-enemy", "Ловкость сработала!");
        }
      }
      return ret;
    };
  }

  // ==========================================
  // ФИКС 9: БЕЗОПАСНАЯ ВСТАВКА ИНТЕРАКТИВНОЙ КАРТЫ В БАНДАХ (без indexOf(-1)!)
  // ==========================================
  if (SL.core.gangs && SL.core.gangs.renderDarkSideScreen && SL.core.gangsV2) {
    var origDark97 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      var html = origDark97.call(this);
      // Если вдруг карта не вставилась или вставилась дважды — чиним аккуратно
      var mapCount = (html.match(/class="seoul-turf-map"/g) || []).length;
      if (this._activeSubTab === "map" && mapCount === 0 && SL.core.state.run && SL.core.state.run.gangState && SL.core.state.run.gangState.created) {
        var pos = html.indexOf('<div class="gw-subtab-grid">');
        if (pos === -1) pos = html.indexOf('<div class="font-switch-row">');
        if (pos !== -1) {
          var endPos = html.indexOf('</div>', pos);
          if (endPos !== -1) {
            html = html.slice(0, endPos + 6) + SL.core.gangsV2.renderInteractiveTurfMap(SL.core.state.run) + html.slice(endPos + 6);
          }
        }
      }
      return html;
    };
  }

  // ==========================================
  // ФИКС 10: ЗОЛОТОЙ МАГАЗИН — ПЕРЕХОД ИЗ ПРОФИЛЯ + УДОБНЫЙ ПОИСК С КНОПКОЙ СБРОСА
  // ==========================================
  var origProf97 = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = origProf97.call(this);
    html = html.replace(
      /onclick="SL\.core\.state\.screen='main';SL\.core\.state\.tab='shop';SL\.core\.uiHubs\.openShop\('gold_shop'\);SL\.core\.goldShop\.setMode\('bag'\)"/g,
      'onclick="SL.core.stability97.openGoldBagFromProfile()"'
    );
    return html;
  };

  if (SL.core.goldShop && SL.core.goldShop.renderGoldShopView) {
    var origGs97 = SL.core.goldShop.renderGoldShopView;
    SL.core.goldShop.renderGoldShopView = function(s) {
      var html = origGs97.call(this, s);
      if (this._mode === "catalog" && this._search) {
        var resetBtn = '<button class="btn btn-ghost" style="min-height:36px;padding:5px 10px;font-size:11.5px;" onclick="SL.core.goldShop.setSearch(\'\')">✕ Сбросить поиск («' + this._search.replace(/</g, "&lt;") + '»)</button>';
        var inpPos = html.indexOf('placeholder="🔎 Поиск:');
        if (inpPos !== -1) {
          var endInp = html.indexOf('/>', inpPos);
          if (endInp !== -1) html = html.slice(0, endInp + 2) + resetBtn + html.slice(endInp + 2);
        }
      }
      return html;
    };
  }

  // ==========================================
  // ФИКС 11: ИСКЛЮЧАЕМ СКРЫТЫЕ КЛАДЫ В СПЕЦ-ИНСТАНСАХ (Ассоциация / Засады / Тюрьма)
  // ==========================================
  if (SL.core.statsV2 && SL.core.statsV2.rollRoomTreasure) {
    var origRollTr97 = SL.core.statsV2.rollRoomTreasure;
    SL.core.statsV2.rollRoomTreasure = function(s, manualScan) {
      var g = s ? s.currentGate : null;
      if (g && (g.isAssocBattle || g.isGangGateAmbush || g.isGangMapEvent || g.isPrisonFight)) return false;
      return origRollTr97.call(this, s, manualScan);
    };
  }

  // ==========================================
  // ФИКС 1 & 7: ПРОВЕРКА БАННЕРА И КОМПАКТНОГО БОЯ ПОСЛЕ РЕНДЕРА
  // ==========================================
  var origRender97 = SL.ui.render;
  SL.ui.render = function() {
    origRender97.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;

    // Гарантируем, что в .scene-banner.has-jpg-bg текст не сдвинут и виден поверх картинки!
    var banners = document.querySelectorAll(".scene-banner.has-jpg-bg");
    for (var i = 0; i < banners.length; i++) {
      var b = banners[i];
      var svgs = b.querySelectorAll(":scope > svg");
      for (var k = 0; k < svgs.length; k++) svgs[k].style.display = "none";
    }
  };

  // Обновляем версию на Титульном экране до v0.9.7
  var origViewTitle97 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle97.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.8 • Единая Экипировка Героя, Продажа ₩/🪙 и Аукцион (раз в 7 дн.)"
    );
  };
})();
