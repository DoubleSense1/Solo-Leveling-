window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1 ПОЛИРОВКИ (v0.8.0):
// 1. УДАЛЕНИЕ АВТО-ЕДЫ + БЫСТРЫЙ ПЕРЕХОД К ЕДЕ В СЕУЛЕ (1 ТАП)
// 2. ИСПРАВЛЕНИЕ ВСЕХ БАГОВ ПОРЯДКА ХУКОВ БОЁВКИ 3.0
//    (анимации ударов по Свите, гранат, фаз Монархов, без наложения MVP)
// 3. ФИКС КВАДРАТА «⏻» → «🚪» НА ВЫХОДЕ И РЕДКИХ ANDROID-ЭМОДЗИ
// 4. НАВИГАЦИЯ 2.0: ЛИПКАЯ ПОЛОСА «← НАЗАД», ДОК БЫСТРОГО ДОСТУПА 3×3 (⚡),
//    ЖИВЫЕ ИНДИКАТОРЫ НА НИЖНЕЙ ПАНЕЛИ И ОБНОВЛЁННОЕ МЕНЮ (☰)
// 5. ФИКС ТЕКСТОВ 32 ГИЛЬДИЙ, БЕЗОПАСНЫЙ stripFirstChipRow И БАЛАНС АРЕНЫ
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.8.0";
}

// ==========================================
// 1. ПОЛНАЯ ОЧИСТКА ОТ РЕДКИХ ANDROID-ЭМОДЗИ (🪨/🪲/🪢/⏻)
// ==========================================
(function() {
  // 🪨 -> ⛰️ в объектах зала
  if (SL.core.combatTactics && Array.isArray(SL.core.combatTactics.ARENA_OBJECTS)) {
    SL.core.combatTactics.ARENA_OBJECTS.forEach(function(o) {
      if (o.id === "loose_vault") o.ico = "⛰️";
    });
  }
  // 🪲 -> 🦂 у Кереши
  if (Array.isArray(SL.data.canonicalMonarchs)) {
    SL.data.canonicalMonarchs.forEach(function(m) {
      if (m.id === "mon_queresha") m.ico = "🦂";
    });
  }
  // 🪢 -> ⛓️ в событии данжа #22
  if (SL.core.dungeonEvents && Array.isArray(SL.core.dungeonEvents.LIST)) {
    SL.core.dungeonEvents.LIST.forEach(function(ev) {
      if (ev.choices) {
        ev.choices.forEach(function(ch) {
          if (ch.label && ch.label.indexOf("🪢") !== -1) {
            ch.label = ch.label.replace(/🪢/g, "⛓️");
          }
        });
      }
    });
  }
})();

// ==========================================
// 2. ЯДРО НАВИГАЦИИ 2.0 И БЫСТРОГО ПЕРЕХОДА К ЕДЕ
// ==========================================
SL.core.nav2 = {
  _pendingMvp: null,

  goFood: function() {
    SL.ui.closeModal();
    SL.core.state.screen = "main";
    if (SL.core.uiHubs) {
      SL.core.uiHubs.shopView = "food";
      SL.core.uiHubs._skipReset = true;
      SL.core.uiHubs._lastShopTab = "food";
    }
    SL.ui.shopTab = "food";
    SL.ui.goTab("shop");
    window.scrollTo(0, 0);
  },

  goQuickTarget: function(key) {
    SL.ui.closeModal();
    if (SL.core.state.screen === "combat" || SL.core.state.screen === "gate") {
      SL.ui.toast("Сначала заверши бой / выйди из Врат!", "warn");
      return;
    }
    if (key === "food") { this.goFood(); return; }
    if (key === "solo") { if (SL.core.repSolo) SL.core.repSolo.openSoloHubModal(); return; }
    if (key === "monarchs") { if (SL.core.monarchs) SL.core.monarchs.openHallModal(); return; }
    if (key === "auction") { if (SL.core.seoulLife) SL.core.seoulLife.openAuctionModal(); return; }
    if (key === "newspaper") { if (SL.core.seoulLife) SL.core.seoulLife.openNewspaperModal(); return; }
    if (key === "quests") { if (SL.core.quests) SL.core.quests.openJournalModal(); return; }
    if (key === "reputation") { if (SL.core.repSolo) SL.core.repSolo.openReputationModal(); return; }
    if (key === "my_guild" || key === "arena" || key === "my_party") {
      SL.core.state.screen = "main";
      if (SL.core.uiHubs) {
        SL.core.uiHubs.worldView = key;
        SL.core.uiHubs._skipReset = true;
        SL.core.uiHubs._lastWorldTab = key;
      }
      SL.ui.worldTab = key;
      SL.ui.goTab("world");
      window.scrollTo(0, 0);
    }
  },

  openQuickDockModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
    if (SL.core.monarchs) SL.core.monarchs.ensureFields(s);

    var keys = (s.soloKeys && s.soloKeys.length) || 0;
    var boxes = s.systemLootboxes || 0;
    var uq = s.urgentSystemQuest;
    var uqReady = !!(uq && !uq.claimed && uq.progress >= uq.goal);
    var mDef = (s.defeatedMonarchs && s.defeatedMonarchs.length) || 0;
    var hasDuty = !!(s.joinedGuild && s.joinedGuild.mandatoryRaid && !s.joinedGuild.mandatoryRaid.completed);
    var hasTourney = !!(s.arenaState && s.arenaState.activeTourney);
    var unsold = (s.seoulState && s.seoulState.auctionLots) ? s.seoulState.auctionLots.filter(function(l) { return !l.sold; }).length : 0;
    var unreadPaper = !!(s.seoulState && s.seoulState.lastPaperReadDay !== s.day);
    var rInfo = SL.core.repSolo ? SL.core.repSolo.getRepLevelInfo() : { cur: { lvl: 1, soloMaxRank: "E" } };
    var hungry = (s.hunger || 0) <= 30;

    function tile(opts) {
      return '<button class="quick-dock-tile ' + (opts.cls || "") + '" onclick="SL.core.nav2.goQuickTarget(\'' + opts.key + '\')">' +
        (opts.badge ? '<span class="qd-badge">' + opts.badge + '</span>' : '') +
        '<span class="qd-ico">' + opts.ico + '</span>' +
        '<span class="qd-lbl">' + opts.lbl + '</span>' +
        '<span class="qd-sub">' + opts.sub + '</span>' +
      '</button>';
    }

    var grid =
      tile({ key: "food", ico: "🍜", lbl: "Еда и Зелья", sub: "Сыт. " + s.hunger + "%", cls: hungry ? "qd-danger" : "qd-green", badge: hungry ? "!" : "" }) +
      tile({ key: "solo", ico: "🗝", lbl: "Соло-Данжи", sub: "🗝" + keys + " • 🎁" + boxes, cls: "qd-violet", badge: (uqReady || keys > 0 || boxes > 0) ? (uqReady ? "!" : (keys + boxes)) : "" }) +
      tile({ key: "monarchs", ico: "👑", lbl: "9 Монархов", sub: mDef + "/9 пали", cls: "qd-violet" }) +
      tile({ key: "my_guild", ico: "🏛️", lbl: "Моя Гильдия", sub: hasDuty ? "РЕЙД!" : "Контракт", cls: hasDuty ? "qd-danger" : "qd-gold", badge: hasDuty ? "!" : "" }) +
      tile({ key: "arena", ico: "🏟️", lbl: "Арена / 32", sub: hasTourney ? "ТУРНИР!" : "PvP", cls: hasTourney ? "qd-gold" : "", badge: hasTourney ? "🏆" : "" }) +
      tile({ key: "auction", ico: "🔨", lbl: "Аукцион", sub: unsold + " лот.", cls: "qd-gold" }) +
      tile({ key: "newspaper", ico: "📰", lbl: "Газета", sub: "Вып. #" + s.day, badge: unreadPaper ? "NEW" : "" }) +
      tile({ key: "quests", ico: "📋", lbl: "Квесты", sub: "Сюжет 12 гл." }) +
      tile({ key: "reputation", ico: "★", lbl: "Репутация", sub: "Ур." + rInfo.cur.lvl + " • Соло " + rInfo.cur.soloMaxRank });

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-violet">[ ⚡ БЫСТРЫЙ ДОСТУП СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="quick-dock-grid">' + grid + '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-primary" style="min-height:42px;padding:8px;" onclick="SL.ui.closeModal();SL.ui.goScreen(\'profile\')">👤 Профиль</button>' +
          '<button class="btn btn-gold" style="min-height:42px;padding:8px;" onclick="SL.ui.closeModal();SL.core.notify.openCenterModal()">🔔 Уведомления</button>' +
        '</div>' +
      '</div>'
    );
  },

  // Живые точки-индикаторы на 6 нижних кнопках навигации
  applyBottomNavBadges: function(s) {
    var nav = document.querySelector(".bottom-nav");
    if (!nav || !s) return;
    var btns = nav.querySelectorAll(".nav-btn");
    if (!btns.length) return;

    var hasDuty = !!(s.joinedGuild && s.joinedGuild.mandatoryRaid && !s.joinedGuild.mandatoryRaid.completed);
    var cityAlert = (s.hunger <= 30) || (s.injuries && s.injuries.length > 0) || hasDuty || (s.statPoints > 0);
    var uq = s.urgentSystemQuest;
    var jobsAlert = !!(uq && !uq.claimed && uq.progress >= uq.goal);
    var gatesAlert = ((s.soloKeys && s.soloKeys.length > 0) || (s.systemLootboxes || 0) > 0);
    var lim = SL.core.state.getSkillLimit ? SL.core.state.getSkillLimit(s.level) : 4;
    var skillsAlert = (s.equippedSkills.length < lim && s.ownedSkills.length > s.equippedSkills.length);
    var shopAlert = (s.stones || 0) >= 10;
    var worldAlert = !!(s.worldCrisis || (s.arenaState && s.arenaState.activeTourney));

    var map = [
      { key: "city",   on: cityAlert,   cls: "dot-red" },
      { key: "jobs",   on: jobsAlert,   cls: "dot-gold" },
      { key: "gates",  on: gatesAlert,  cls: "dot-violet" },
      { key: "skills", on: skillsAlert, cls: "dot-green" },
      { key: "shop",   on: shopAlert,   cls: "dot-gold" },
      { key: "world",  on: worldAlert,  cls: "dot-gold" }
    ];

    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var oldDot = b.querySelector(".nav-dot");
      if (oldDot) oldDot.remove();
      var oc = b.getAttribute("onclick") || "";
      for (var j = 0; j < map.length; j++) {
        if (map[j].on && oc.indexOf("'" + map[j].key + "'") !== -1) {
          var d = document.createElement("span");
          d.className = "nav-dot " + map[j].cls;
          b.appendChild(d);
          break;
        }
      }
    }
  }
};

// ==========================================
// 3. ИНТЕГРАЦИЯ ВСЕХ ИСПРАВЛЕНИЙ v0.8.0
// ==========================================
(function() {
  // 1. Миграция + принудительное отключение старой Авто-Еды
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.autoEatEnabled = false;
    s.version = "0.8.0";
    return s;
  };

  // Полностью отключаем автоматическое поедание при ходе времени!
  if (SL.core.autoEat) {
    SL.core.autoEat.eatToFull = function() {
      SL.core.nav2.goFood();
      return false;
    };
    SL.core.autoEat.toggleAutoMode = function() {
      var s = SL.core.state.run;
      if (s) s.autoEatEnabled = false;
      SL.core.nav2.goFood();
    };
  }

  // 2. Заменяем панель Авто-Еды в 🏙 Сеул на чистую панель «🍜 Быстрый переход к Еде»!
  var origTabCity80 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity80.call(this);
    var s = SL.core.state.run;
    if (!s) return html;
    s.autoEatEnabled = false;

    var urgentH = (s.hunger || 0) <= 25;
    var disc = (SL.core.seoulLife && SL.core.seoulLife.getTodayMod && SL.core.seoulLife.getTodayMod().foodDisc) ? true : false;
    var foodJumpHtml =
      '<div class="food-jump-box ' + (urgentH ? "urgent-hunger" : "") + '">' +
        '<div style="min-width:0;">' +
          '<b style="font-size:13.5px;">🍜 Сытость: ' + s.hunger + '%' + (disc ? ' <span class="pill pill-gold">-30%</span>' : '') + '</b>' +
          '<div class="txt-dim" style="font-size:11.5px;">' + (urgentH ? 'Голод! Срочно перекуси!' : 'Блюда и зелья на рынке') + '</div>' +
        '</div>' +
        '<button class="btn ' + (urgentH ? "btn-danger pulse-alert" : "btn-success-ui") + '" style="width:auto;min-width:128px;min-height:44px;padding:8px 13px;font-size:13px;" onclick="SL.core.nav2.goFood()">🍜 К Еде ▸</button>' +
      '</div>';

    // Заменяем старый блок .autoeat-box на .food-jump-box!
    html = html.replace(/<div class="autoeat-box[^"]*">[\s\S]*?<\/button><\/div>/, foodJumpHtml);
    html = html.replace('Нажми «🍜 Авто-еда до 100%» ниже!', 'Нажми «🍜 К Еде ▸» ниже!');
    return html;
  };

  // 3. Обновлённое чистое Меню Системы (☰): БЕЗ авто-еды и с рабочим смайликом 🚪 вместо ⏻!
  SL.ui.openPauseMenu = function() {
    var s = SL.core.state.run;
    if (!s) return;
    var fm = SL.core.uiSettings ? SL.core.uiSettings.getFontMode() : "lg";
    var spd = SL.core.combat3 ? SL.core.combat3.getSpeed() : 1;
    var epLbl = s.epilogueUnlocked ? "🏆 Эпилог" : "📜 Карьера";

    this.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span>[ ☰ МЕНЮ СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card row-between" style="font-size:13px;"><span><span class="rank-badge rank-' + s.rank + '">' + s.rank + '</span> <b>' + s.name + '</b> • Ур.' + s.level + '</span><span class="pill">День ' + s.day + '</span></div>' +

        '<div class="pause-grid">' +
          '<button class="pause-tile" onclick="SL.ui.closeModal();SL.ui.goScreen(\'profile\')">👤 Профиль</button>' +
          '<button class="pause-tile pt-violet" onclick="SL.ui.closeModal();SL.core.epilogue.openEpilogueModal(false)">' + epLbl + '</button>' +
          '<button class="pause-tile pt-gold" onclick="SL.ui.closeModal();SL.ui._returnToGame=true;SL.ui.goScreen(\'saves\')">💾 Сохранить</button>' +
          '<button class="pause-tile" onclick="SL.ui.closeModal();SL.ui._returnToGame=true;SL.ui.goScreen(\'loads\')">📂 Загрузить</button>' +
          '<button class="pause-tile" onclick="SL.ui.closeModal();SL.core.state.saveRun();SL.ui.goScreen(\'title\')">🏠 Титульник</button>' +
          '<button class="pause-tile pt-danger" onclick="SL.ui.closeModal();SL.ui.doExit()">🚪 Выход</button>' +
        '</div>' +

        '<div class="card stack" style="gap:7px;">' +
          '<div class="row-between"><b style="font-size:12.5px;">🔤 Размер шрифта</b><span class="pill">' + (fm === "std" ? "Станд." : (fm === "xl" ? "Макс." : "Крупн.")) + '</span></div>' +
          '<div class="font-switch-row">' +
            '<button class="chip ' + (fm === "std" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.uiSettings.setFontMode(\'std\')">Аа Станд.</button>' +
            '<button class="chip ' + (fm === "lg" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.uiSettings.setFontMode(\'lg\')">Аа Крупн.</button>' +
            '<button class="chip ' + (fm === "xl" ? "active" : "") + '" style="text-align:center;" onclick="SL.core.uiSettings.setFontMode(\'xl\')">Аа Макс.</button>' +
          '</div>' +
          '<div class="row-between" style="margin-top:2px;"><b style="font-size:12.5px;">🎬 Темп анимации боя</b>' +
            '<button class="chip active" onclick="SL.core.combat3.toggleSpeed();SL.ui.openPauseMenu()">' + (spd === 1 ? "🎬 ×1 Кино" : "⏩ ×2 Быстро") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  };

  // 4. Безопасный stripFirstChipRow + Липкая полоса «← Назад» + фикс текстов «32 гильдии / 16 корейских / 16 зарубежных»!
  if (SL.core.uiHubs) {
    SL.core.uiHubs.renderBackBar = function(title, backAction) {
      return '<div class="hub-back-bar sticky-back">' +
        '<button class="btn btn-primary hub-back-btn" onclick="' + backAction + '">← Назад</button>' +
        '<div class="hub-back-title">' + title + '</div>' +
      '</div>';
    };

    // Удаляем ТОЛЬКО навигационные чипы переключения подвкладок (setWorldTab / setShopTab / setSkillClass), не трогая фильтры!
    SL.core.uiHubs.stripFirstChipRow = function(html) {
      return html.replace(/<div class="chip-row">([\s\S]*?)<\/div>/, function(full, inner) {
        if (/setWorldTab|setShopTab|setSkillClass/.test(inner)) return "";
        return full;
      });
    };
  }

  var origTabWorld80 = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var html = origTabWorld80.call(this);
    html = html
      .replace("ОТКРЫТ ТУРНИР 30 ГИЛЬДИЙ!", "ОТКРЫТ ТУРНИР 32 ГИЛЬДИЙ!")
      .replace("15 корейских гильдий:", "16 корейских гильдий:")
      .replace("15 зарубежных супер-гильдий", "16 зарубежных супер-гильдий")
      .replace("Вступи в одну из 30 гильдий", "Вступи в одну из 32 гильдий");
    return html;
  };

  // 5. ФИКС БАГОВ БОЁВКИ 3.0 (ВНЕШНЯЯ ОБЁРТКА ПОВЕРХ ВСЕХ МОДУЛЕЙ!)
  // Благодаря проверке `if (SL.core.combat3._capturing)` в combat_v3.js,
  // внешний захват здесь корректно ловит ВСЁ: атаки по Свите, 4 гранаты,
  // статусы combat_v3_tactics, ассисты/контрстойку, фазы 9 Монархов и откладывает MVP!
  if (SL.core.combat3) {
    // 5а. Корректная финализация enemyTurn (обновляет cap.enemyDmg после фаз Монархов, Свиты и Волны 30%!)
    var origEnTurn80 = SL.core.combat.enemyTurn;
    SL.core.combat.enemyTurn = function(extraCounter) {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var ret = origEnTurn80.call(this, extraCounter);
      if (SL.core.combat3._capturing && SL.core.combat3._cap && s && c) {
        var cap = SL.core.combat3._cap;
        cap.pHpAfterEnemy = Math.max(0, s.hp);
        if (typeof cap.pHpBeforeEnemy === "number") {
          cap.enemyDmg = Math.max(cap.enemyDmg || 0, Math.max(0, cap.pHpBeforeEnemy - cap.pHpAfterEnemy));
        }
      }
      return ret;
    };

    // 5б. Корректная финализация alliesTurn (включает урон ассиста Стрелка по Метке!)
    var origAllies80 = SL.core.combat.alliesTurn;
    SL.core.combat.alliesTurn = function() {
      var s = SL.core.state.run, c = s ? s.combat : null;
      var ePre = (c && c.enemy) ? Math.max(0, c.enemy.hp) : 0;
      var ret = origAllies80.call(this);
      if (SL.core.combat3._capturing && SL.core.combat3._cap && c && c.enemy) {
        var cap = SL.core.combat3._cap;
        cap.eHpAfterAllies = Math.max(0, c.enemy.hp);
        cap.alliesDmg = Math.max(cap.alliesDmg || 0, Math.max(0, ePre - cap.eHpAfterAllies));
      }
      return ret;
    };

    // 5в. Защита от наложения MVP модалки во время анимации или поверх окна Монарха/Соло-данжа!
    if (SL.core.combatSquadBoss && SL.core.combatSquadBoss.showMvpRecap) {
      var origShowMvp = SL.core.combatSquadBoss.showMvpRecap;
      SL.core.combatSquadBoss.showMvpRecap = function(stats, enemyName, isBoss) {
        var c = SL.core.state.run ? SL.core.state.run.combat : null;
        if (c && c.isMonarch) return; // У Монархов свой экран победы!
        if (SL.core.combat3._capturing || SL.core.combat3._playing) {
          SL.core.nav2._pendingMvp = { stats: stats, enemyName: enemyName, isBoss: isBoss };
          return;
        }
        return origShowMvp.call(this, stats, enemyName, isBoss);
      };

      var origFinEnd = SL.core.combat3.finalizePendingEnd;
      SL.core.combat3.finalizePendingEnd = function(origRenderFn) {
        origFinEnd.call(this, origRenderFn);
        if (SL.core.nav2._pendingMvp) {
          var mv = SL.core.nav2._pendingMvp;
          SL.core.nav2._pendingMvp = null;
          setTimeout(function() {
            var ov = document.getElementById("modal-overlay");
            if (ov && ov.classList.contains("hidden") && SL.core.state.screen !== "defeat") {
              origShowMvp.call(SL.core.combatSquadBoss, mv.stats, mv.enemyName, mv.isBoss);
            }
          }, 220);
        }
      };
    }

    // 5г. Внешний захват для playerAction (включая удары по Свите!), useSelectedPotion (включая 4 гранаты!), doPvpMove и forceHordeSurrender!
    function outerWrapCapture(obj, methodName, skipFn) {
      if (!obj || typeof obj[methodName] !== "function") return;
      var orig = obj[methodName];
      obj[methodName] = function() {
        if (SL.core.combat3._playing) return;
        var s = SL.core.state.run, c = s ? s.combat : null;
        if (!s || !c || !c.enemy || SL.core.combat3._capturing) {
          return orig.apply(this, arguments);
        }
        if (skipFn && skipFn.apply(this, arguments)) {
          return orig.apply(this, arguments);
        }

        // Проверяем, бьём ли сейчас миньона Свиты (чтобы поймать урон по миньону в попап!)
        var minTgt = (SL.core.combatSquadBoss && SL.core.combatSquadBoss.getActiveMinionTarget)
          ? SL.core.combatSquadBoss.getActiveMinionTarget(c) : null;
        var minHpBefore = minTgt ? minTgt.hp : 0;

        SL.core.combat3.beginCapture(s, c, arguments[0] || methodName);
        var ret;
        try {
          ret = orig.apply(this, arguments);
          // Если урон пришёл в миньона Свиты, отражаем его в cap.playerDmg и cap.eName!
          if (minTgt && SL.core.combat3._cap) {
            var mDealt = Math.max(0, minHpBefore - Math.max(0, minTgt.hp));
            if (mDealt > 0 && SL.core.combat3._cap.playerDmg === 0) {
              SL.core.combat3._cap.playerDmg = mDealt;
              SL.core.combat3._cap.eName = minTgt.ico + " " + minTgt.name;
            }
          }
        } finally {
          SL.core.combat3.finishAndPlay(s, c, SL.ui.render);
        }
        return ret;
      };
    }

    outerWrapCapture(SL.core.combat, "playerAction", function(act0) {
      return act0 === "berserk_serum" || act0 === "flee";
    });
    if (SL.core.combatUX) {
      outerWrapCapture(SL.core.combatUX, "useSelectedPotion", function(itemId, inCombat) {
        return !inCombat || itemId === "p_berserk_serum" || itemId === "p_teleport";
      });
    }
    if (SL.core.pvp) outerWrapCapture(SL.core.pvp, "doPvpMove");
  }

  // 6. Баланс поражения на Обычной Арене (рейтинг не падает ниже 500 ★ + обновление соперников под новый рейтинг!)
  var origDefArena80 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    var wasArena = !!(c && c.mode === "guild_arena");
    var ret = origDefArena80.call(this, cause, repPenalty);
    if (wasArena && s && s.arenaState) {
      if (s.arenaState.rating < 500) s.arenaState.rating = 500;
      if (SL.core.arenaV3 && SL.core.arenaV3.rollRankedOpponents) {
        SL.core.arenaV3.rollRankedOpponents(s);
      }
      SL.core.state.saveRun();
    }
    return ret;
  };

  // 7. Фикс квадрата «⏻» на Титульном экране + универсальное обновление заголовка версии v0.8.0!
  var origViewTitle80 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    var html = origViewTitle80.call(this);
    html = html.replace(/⏻/g, "🚪");
    html = html.replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.8.0 • Багфиксы Боёвки 3.0, Быстрый переход к Еде и Навигация 2.0"
    );
    return html;
  };

  // 8. ПОСТ-РЕНДЕР НАВИГАЦИИ 2.0:
  // - Кнопка ⚡ Быстрого Доступа в шапке
  // - Переменная --sl-hud-h для липкой полосы «← Назад»
  // - Живые точки-индикаторы на 6 нижних вкладках
  // - Замена любых случайных ⏻ в DOM на 🚪
  var origRender80 = SL.ui.render;
  SL.ui.render = function() {
    origRender80.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;
    var s = SL.core.state.run;
    if (!s) return;

    // 1. Синхронизируем CSS-переменную высоты шапки HUD для .hub-back-bar.sticky-back
    var hud = document.querySelector(".top-hud");
    if (hud && hud.offsetHeight > 40) {
      document.documentElement.style.setProperty("--sl-hud-h", (hud.offsetHeight + 4) + "px");
    }

    // 2. Вставляем кнопку Быстрого Доступа ⚡ слева от колокольчика 🔔 в шапке
    var hudRow1 = document.querySelector(".top-hud .hud-row-1");
    if (hudRow1 && !hudRow1.querySelector(".hud-dock-btn")) {
      var targetBtn = hudRow1.querySelector(".hud-bell-btn") || hudRow1.querySelector(".hud-menu-btn");
      if (targetBtn && targetBtn.parentNode) {
        var dockBtn = document.createElement("button");
        dockBtn.className = "hud-dock-btn";
        dockBtn.title = "Быстрый доступ (3×3)";
        dockBtn.textContent = "⚡";
        dockBtn.onclick = function() { SL.core.nav2.openQuickDockModal(); };
        targetBtn.parentNode.insertBefore(dockBtn, targetBtn);
      }
    }

    // 3. Живые индикаторы на 6 кнопках нижней навигации
    SL.core.nav2.applyBottomNavBadges(s);
  };
})();
