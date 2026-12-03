window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ОБНОВЛЕНИЕ 2/2 (v0.7.2): ПОЛНАЯ ПЕРЕСТРОЙКА НАВИГАЦИИ И РАСКЛАДКИ
// 1. БОЙ: Активные кнопки наверх → Персонажи (Отряд) → Журнал боя
// 2. СЕУЛ: Активные кнопки (Авто-Еда + Действия) выше всего контента
// 3. МИР, РЫНОК, НАВЫКИ, ДЕЛА: Чистый Хаб-список разделов → клик открывает экран с «← Назад»
// 4. ВРАТА 2.0: Удобная и красивая структура с быстрой разведкой прямо на карточке!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.7.2";
}

SL.core.uiHubs = {
  worldView: null,   // null = список | id подвкладки
  shopView: null,    // null = список | "stones" | "food" | "gear" | "artifacts" | "black" | "clothes" | "house"
  skillsView: null,  // null = список | "ALL" | "owned" | "EVO" | "SS" | "SHADOW" | classKey
  jobsView: null,    // null = список | "exclusive" | "legal" | "dark" | "assassins"
  _skipReset: false,
  _lastWorldTab: null,
  _lastShopTab: null,

  openWorld: function(id) {
    this.worldView = id;
    SL.ui.worldTab = id;
    this._lastWorldTab = id;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  backWorld: function() {
    this.worldView = null;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  openShop: function(id) {
    this.shopView = id;
    if (id !== "stones") {
      SL.ui.shopTab = id;
      this._lastShopTab = id;
    }
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  backShop: function() {
    this.shopView = null;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  openSkills: function(viewId) {
    this.skillsView = viewId;
    var f = SL.ui.skillFilter;
    f.search = "";
    f.page = 1;
    if (viewId === "ALL") {
      f.classKey = "ALL"; f.rank = "ALL"; f.type = "all";
    } else if (viewId === "owned") {
      f.classKey = "ALL"; f.rank = "ALL"; f.type = "owned";
    } else if (viewId === "SS") {
      f.classKey = "ALL"; f.rank = "SS"; f.type = "all";
    } else if (viewId === "SHADOW") {
      f.classKey = "ALL"; f.rank = "SHADOW"; f.type = "all";
    } else if (viewId === "EVO") {
      f.classKey = "ALL"; f.rank = "ALL"; f.type = "all";
    } else {
      f.classKey = viewId; f.rank = "ALL"; f.type = "all";
    }
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  backSkills: function() {
    this.skillsView = null;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  openJobs: function(viewId) {
    this.jobsView = viewId;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  backJobs: function() {
    this.jobsView = null;
    SL.ui.render();
    window.scrollTo(0, 0);
  },

  renderHubRow: function(opts) {
    var cls = opts.cls ? (" " + opts.cls) : "";
    var badge = opts.badge ? '<span class="pill ' + (opts.badgeCls || "") + '">' + opts.badge + '</span>' : '';
    return '<button class="hub-item' + cls + '" onclick="' + opts.onclick + '">' +
      '<div class="hub-ico-box">' + opts.ico + '</div>' +
      '<div class="hub-body">' +
        '<div class="hub-title">' + opts.title + '</div>' +
        '<div class="hub-sub">' + opts.sub + '</div>' +
      '</div>' +
      '<div class="hub-right">' + badge + '<span class="hub-arrow">›</span></div>' +
    '</button>';
  },

  renderBackBar: function(title, backAction) {
    return '<div class="hub-back-bar">' +
      '<button class="btn btn-primary hub-back-btn" onclick="' + backAction + '">← Назад</button>' +
      '<div class="hub-back-title">' + title + '</div>' +
    '</div>';
  },

  // === СПЕЦ-ЭКРАН: БИРЖА МАГИЧЕСКИХ КАМНЕЙ (ИЗ РЫНКА) ===
  renderStonesMarketView: function(s) {
    var arch = SL.core.karmaRep ? SL.core.karmaRep.getArchetype() : { title: "Охотник", stoneRate: 0.20, bmStoneRate: 0.38 };
    var assocPct = Math.round((arch.stoneRate || 0.20) * 100);
    var bmPct = Math.round((arch.bmStoneRate || 0.38) * 100);
    var assocNet = Math.floor(s.stones * s.stonePrice * (arch.stoneRate || 0.20));
    var bmNet = Math.floor(s.stones * s.stonePrice * (arch.bmStoneRate || 0.38));

    return this.renderBackBar("💎 Биржа Магических Камней", "SL.core.uiHubs.backShop()") +
      '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 💎 ПРОДАЖА МАГИЧЕСКИХ КАМНЕЙ ]</span><span class="pill pill-gold">У тебя: ' + s.stones + ' шт.</span></div>' +
        '<div class="card stack">' +
          '<div class="row-between"><span class="txt-dim">Текущий курс биржи Сеула:</span><b class="txt-gold">' + s.stonePrice.toLocaleString("ru-RU") + ' ₩/шт</b></div>' +
          '<div class="row-between"><span class="txt-dim">Твой статус (2D-Архетип):</span><b>' + arch.title + '</b></div>' +
          '<div class="row-between"><span class="txt-dim">Ассоциация (' + assocPct + '% на руки):</span><b class="txt-success">+' + assocNet.toLocaleString("ru-RU") + ' ₩</b></div>' +
          '<div class="row-between"><span class="txt-dim">Чёрный Рынок (' + bmPct + '%, -6 Кармы):</span><b class="txt-danger">+' + bmNet.toLocaleString("ru-RU") + ' ₩</b></div>' +
        '</div>' +
        '<button class="btn btn-success-ui" ' + (s.stones <= 0 ? "disabled" : "") + ' onclick="SL.ui.sellAllStones()">🏛 Сдать все камни в Ассоциацию (+' + assocNet.toLocaleString("ru-RU") + ' ₩)</button>' +
        '<button class="btn btn-danger" ' + (s.stones <= 0 ? "disabled" : "") + ' onclick="SL.core.world.sellBloodStones()">☠️ Сбыть на Чёрном Рынке (+' + bmNet.toLocaleString("ru-RU") + ' ₩, риск)</button>' +
        '<button class="btn btn-primary" onclick="SL.core.seoulLife.openInformantsModal()">🕵️ Купить прогноз курса на завтра у Информаторов</button>' +
      '</div>';
  },

  // === СПЕЦ-ЭКРАН: МИФИЧЕСКИЕ РАСТУЩИЕ НАВЫКИ СОЛО-ДАНЖЕЙ ===
  renderEvolvingSkillsView: function(s) {
    if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
    var cards = (SL.data.evolvingMythicSkills || []).map(function(sk) {
      var owned = s.ownedSkills.indexOf(sk.id) !== -1;
      var eq = s.equippedSkills.indexOf(sk.id) !== -1;
      var st = (s.evolvingSkills && s.evolvingSkills[sk.id]) ? s.evolvingSkills[sk.id] : { level: 1, xp: 0 };
      var req = st.level * 100;
      return '<div class="card ' + (owned ? "card-violet" : "card-locked") + ' stack" style="' + (owned ? "border-color:var(--gold);" : "") + '">' +
        '<div class="row-between"><div><span class="rank-badge rank-SS">SS</span> <b>' + sk.icon + ' ' + sk.name + '</b></div>' +
          '<span class="pill ' + (owned ? "pill-gold" : "") + '">' + (owned ? ("Ур." + st.level + "/10") : "🔒 Соло-Данж (10%)") + '</span></div>' +
        '<div class="txt-dim">' + sk.desc + '</div>' +
        (owned
          ? '<div class="row-between"><span class="pill">' + (eq ? "⚡ В ЯЧЕЙКЕ" : "✔ В запасе") + (st.level < 10 ? " • XP " + st.xp + "/" + req : " • MAX") + '</span><button class="btn btn-primary" style="width:auto;min-height:40px;padding:6px 11px;" onclick="SL.ui.goScreen(\'profile\')">В Ячейки</button></div>'
          : '<button class="btn btn-violet" onclick="SL.core.repSolo.openSoloHubModal()">🗝 Открыть Соло-Данжи и Лут-Боксы</button>') +
      '</div>';
    }).join("");

    return this.renderBackBar("👑 Мифические Растущие Навыки (6)", "SL.core.uiHubs.backSkills()") +
      '<div class="card card-violet">Эти 6 уникальных навыков уровня «Призыва Тени» нельзя купить в магазине — они выпадают с шансом <b>10%</b> с финальных боссов Соло-Подземелий и растут вместе с тобой до <b>Ур. 10</b>!</div>' +
      '<div class="stack">' + cards + '</div>';
  },

  // === УДАЛЕНИЕ СТАРОГО ВЕРХНЕГО РЯДА ЧИПОВ ВНУТРИ ОТКРЫТОГО РАЗДЕЛА ===
  stripFirstChipRow: function(html) {
    return html.replace(/<div class="chip-row">[\s\S]*?<\/div>/, "");
  },

  // === DOM-ПЕРЕСТРОЙКА ЭКРАНА БОЯ: АКТИВНЫЕ КНОПКИ НАВЕРХ → ПЕРСОНАЖИ → ЖУРНАЛ ===
  reorderCombatDOM: function() {
    var root = document.getElementById("screen-root");
    if (!root) return;
    var sticky = root.querySelector(".combat-sticky-hud");
    var main = root.querySelector(".main-content");
    if (!main) return;

    // Если липкая шапка боя на месте — прячем гигантский верхний баннер, чтобы кнопки были СРАЗУ наверху!
    if (sticky) {
      var banner = main.querySelector(".scene-banner");
      if (banner) banner.style.display = "none";
    }

    var panel = main.querySelector(".sys-panel");
    if (!panel) return;

    var kids = Array.prototype.slice.call(panel.children);
    var telegraphs = [];
    var actionBlocks = [];
    var characterBlocks = [];
    var logBlocks = [];
    var otherTop = [];

    kids.forEach(function(el) {
      var txt = el.textContent || "";
      var html = el.innerHTML || "";

      // 1. Убираем дублирующиеся бары врага/героя внутри панели, если sticky-HUD уже показывает их сверху!
      if (sticky) {
        if (el.querySelector(".bar-enemy") && !el.querySelector(".combat-tile")) {
          el.style.display = "none"; return;
        }
        if (el.querySelector(".bar-hp") && el.querySelector(".bar-mp") && !el.querySelector(".ally-grid") && !el.querySelector(".combat-tile")) {
          el.style.display = "none"; return;
        }
        if (el.classList.contains("card-danger") && (txt.indexOf("ОРДА:") !== -1 || txt.indexOf("ЧИСЛЕННОСТЬ ОРДЫ") !== -1)) {
          el.style.display = "none"; return;
        }
        if (el.querySelector(".bar-poise") && !el.querySelector("button")) {
          el.style.display = "none"; return;
        }
      }

      // 2. Предупреждение о мощной атаке босса — САМОЕ ПЕРВОЕ!
      if (el.classList.contains("pulse-alert") && txt.indexOf("МОЩНАЯ АТАКА") !== -1) {
        telegraphs.push(el);
        return;
      }

      // 3. Журнал боя — В САМЫЙ НИЗ!
      if (el.classList.contains("log-box")) {
        logBlocks.push(el);
        return;
      }

      // 4. Персонажи (Отряд, Синергия, Перки 50/80/100) — ПОСЛЕ КНОПОК!
      if (el.querySelector(".ally-grid") || el.classList.contains("ally-grid") || txt.indexOf("Синергия отряда") !== -1 || txt.indexOf("Перки 50/80/100") !== -1) {
        characterBlocks.push(el);
        return;
      }

      // 5. Активные боевые кнопки (колода ударов, навыки, Импульс, тактика, побег, сыворотка) — НАВЕРХ!
      if (el.querySelector(".combat-tile") || el.tagName === "BUTTON" || el.querySelector("button") || html.indexOf("playerAction") !== -1 || html.indexOf("openPotionModal") !== -1) {
        // Если это блок-обёртка с кнопками ударов — ставим его первым среди actionBlocks!
        if (el.querySelector(".combat-tile")) actionBlocks.unshift(el);
        else actionBlocks.push(el);
        return;
      }

      otherTop.push(el);
    });

    // Пересобираем DOM-порядок панели боя:
    // Телеграф → [АКТИВНЫЕ КНОПКИ] → [ПЕРСОНАЖИ / ОТРЯД] → Прочее → [ЖУРНАЛ БОЯ]
    var frag = document.createDocumentFragment();
    telegraphs.forEach(function(el) { frag.appendChild(el); });

    if (actionBlocks.length) {
      var hAct = document.createElement("div");
      hAct.className = "combat-section-hdr";
      hAct.textContent = "[ ⚔️ БОЕВЫЕ ДЕЙСТВИЯ И НАВЫКИ ]";
      frag.appendChild(hAct);
      actionBlocks.forEach(function(el) { frag.appendChild(el); });
    }

    if (characterBlocks.length) {
      var hCh = document.createElement("div");
      hCh.className = "combat-section-hdr";
      hCh.textContent = "[ 👥 ПЕРСОНАЖИ И ОТРЯД ]";
      frag.appendChild(hCh);
      characterBlocks.forEach(function(el) { frag.appendChild(el); });
    }

    otherTop.forEach(function(el) { frag.appendChild(el); });

    if (logBlocks.length) {
      var hLog = document.createElement("div");
      hLog.className = "combat-section-hdr";
      hLog.textContent = "[ 📜 ЖУРНАЛ БОЯ ]";
      frag.appendChild(hLog);
      logBlocks.forEach(function(el) {
        el.style.maxHeight = "165px";
        frag.appendChild(el);
      });
    }

    panel.appendChild(frag);
  },

  // === DOM-ПЕРЕСТРОЙКА СЕУЛА: АКТИВНЫЕ КНОПКИ ВЫШЕ! ===
  reorderSeoulDOM: function() {
    var main = document.querySelector("#screen-root .main-content");
    if (!main) return;
    var kids = Array.prototype.slice.call(main.children);
    var alerts = [];
    var actionsPanel = null;
    var liveSeoulPanel = null;
    var rest = [];

    kids.forEach(function(el) {
      var txt = el.textContent || "";
      if (txt.indexOf("[ ДЕЙСТВИЯ В РАЙОНЕ ]") !== -1) {
        actionsPanel = el;
      } else if (txt.indexOf("[ 🌆 ЖИВОЙ СЕУЛ") !== -1) {
        liveSeoulPanel = el;
      } else if (el.classList.contains("card-danger") || el.classList.contains("pulse-alert") || (el.tagName === "BUTTON" && (txt.indexOf("СВОБОДНЫЕ ОЧКИ") !== -1 || txt.indexOf("МИРОВОЙ КРИЗИС") !== -1 || txt.indexOf("ГРАНД-ТУРНИР") !== -1))) {
        alerts.push(el);
      } else {
        rest.push(el);
      }
    });

    if (!actionsPanel) return;
    var frag = document.createDocumentFragment();
    alerts.forEach(function(el) { frag.appendChild(el); });
    frag.appendChild(actionsPanel); // Активные кнопки Сеула СРАЗУ наверху!
    if (liveSeoulPanel) frag.appendChild(liveSeoulPanel);
    rest.forEach(function(el) { frag.appendChild(el); });
    main.appendChild(frag);
  }
};

// ==========================================
// ИНТЕГРАЦИЯ ХАБ-СПИСКОВ, ВРАТ 2.0 И ПЕРЕСТРОЙКИ ЭКРАНОВ (v0.7.2)
// ==========================================
(function() {
  // 1. Миграция версии
  var origMig = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig.call(this, raw);
    s.version = "0.7.2";
    return s;
  };

  // 2. Умный перехват навигации (goTab / setWorldTab / setShopTab / goShopCategory)
  var origGoTab = SL.ui.goTab;
  SL.ui.goTab = function(tab) {
    var hubs = SL.core.uiHubs;
    if (hubs._skipReset) {
      hubs._skipReset = false;
    } else {
      // Проверяем, не был ли это внешний диплинк (например SL.ui.worldTab='arena'; SL.ui.goTab('world'))
      if (tab === "world") {
        if (hubs._lastWorldTab !== null && SL.ui.worldTab !== hubs._lastWorldTab) {
          hubs.worldView = SL.ui.worldTab;
        } else {
          hubs.worldView = null;
        }
        hubs._lastWorldTab = SL.ui.worldTab;
      } else if (tab === "shop") {
        if (hubs._lastShopTab !== null && SL.ui.shopTab !== hubs._lastShopTab) {
          hubs.shopView = SL.ui.shopTab;
        } else {
          hubs.shopView = null;
        }
        hubs._lastShopTab = SL.ui.shopTab;
      } else if (tab === "skills") {
        hubs.skillsView = null;
      } else if (tab === "jobs") {
        hubs.jobsView = null;
      }
    }
    return origGoTab.call(this, tab);
  };

  var origSetWT = SL.ui.setWorldTab;
  SL.ui.setWorldTab = function(t) {
    SL.core.uiHubs.worldView = t;
    SL.core.uiHubs._lastWorldTab = t;
    return origSetWT.call(this, t);
  };

  var origSetST = SL.ui.setShopTab;
  SL.ui.setShopTab = function(t) {
    SL.core.uiHubs.shopView = t;
    SL.core.uiHubs._lastShopTab = t;
    return origSetST.call(this, t);
  };

  if (SL.core.uiSettings) {
    SL.core.uiSettings.goShopCategory = function(shopTab) {
      SL.core.uiHubs.shopView = shopTab;
      SL.core.uiHubs._skipReset = true;
      SL.ui.shopTab = shopTab;
      SL.core.uiHubs._lastShopTab = shopTab;
      SL.ui.goTab("shop");
    };
  }

  // 3. ХАБ-СПИСОК ДЛЯ 🌍 МИР (tabWorld)
  var origTabWorld = SL.ui.tabWorld;
  SL.ui.tabWorld = function() {
    var s = SL.core.state.run;
    if (!s) return origTabWorld.call(this);
    var hubs = SL.core.uiHubs;

    if (!hubs.worldView) {
      var partyCnt = 1 + SL.core.world.getPartyMembers().length;
      var myGuildSub = s.guild
        ? ("Своя гильдия «" + s.guild.name + "» • Ур." + s.guild.level)
        : (s.joinedGuild && SL.core.myGuild && SL.core.myGuild.getJoinedGuildObj()
          ? ("Состоишь в «" + SL.core.myGuild.getJoinedGuildObj().name + "»")
          : "Вступи в одну из 30 гильдий или оснуй свою");
      var arenaRating = (s.arenaState && s.arenaState.rating) ? s.arenaState.rating : 1000;
      var hasTourney = !!(s.arenaState && s.arenaState.activeTourney);
      var hasCrisis = !!s.worldCrisis;

      var items = [
        hubs.renderHubRow({ ico: "🏛️", title: "Моя Гильдия", sub: myGuildSub, badge: s.guild ? "ГЛАВА" : (s.joinedGuild ? "КАРЬЕРА" : "ВЫБОР"), badgeCls: "pill-gold", cls: "hub-gold", onclick: "SL.core.uiHubs.openWorld('my_guild')" }),
        hubs.renderHubRow({ ico: "👥", title: "Мой Отряд", sub: "Состав, синергия, перки 50/80/100 и личные арки", badge: partyCnt + "/8", onclick: "SL.core.uiHubs.openWorld('my_party')" }),
        hubs.renderHubRow({ ico: "🏟️", title: "Арена и Гранд-Турнир", sub: hasTourney ? "ОТКРЫТ ТУРНИР 30 ГИЛЬДИЙ!" : "Рейтинговые дуэли и Турнир раз в 100 дней", badge: hasTourney ? "🏆 ТУРНИР" : ("★ " + arenaRating), badgeCls: hasTourney ? "pill-gold" : "", cls: hasTourney ? "hub-gold" : "", onclick: "SL.core.uiHubs.openWorld('arena')" }),
        hubs.renderHubRow({ ico: "🤝", title: "Биржа Наёмников", sub: "Найм бойцов любых классов и рангов (E–SS)", badge: (SL.data.hunters ? SL.data.hunters.length : 550) + "+", onclick: "SL.core.uiHubs.openWorld('npcs')" }),
        hubs.renderHubRow({ ico: "🇰🇷", title: "Топ Охотников Кореи", sub: "Живой рейтинг по рангам S/A/B/C/D/E", onclick: "SL.core.uiHubs.openWorld('kr_hunters')" }),
        hubs.renderHubRow({ ico: "🏆", title: "Мировой Топ Сильнейших", sub: "Охотники Национального уровня и твоё место", onclick: "SL.core.uiHubs.openWorld('world_hunters')" }),
        hubs.renderHubRow({ ico: "🇰🇷", title: "Гильдии Кореи", sub: "15 корейских гильдий: составы, S-ранги, дипломатия", badge: (SL.data.koreanGuilds ? SL.data.koreanGuilds.length : 15), onclick: "SL.core.uiHubs.openWorld('kr_guilds')" }),
        hubs.renderHubRow({ ico: "🌍", title: "Мировые Гильдии", sub: "15 зарубежных супер-гильдий и дипломатия", badge: (SL.data.worldGuilds ? SL.data.worldGuilds.length : 15), onclick: "SL.core.uiHubs.openWorld('world_guilds')" }),
        hubs.renderHubRow({ ico: "🔥", title: "Эндгейм и Мировые Кризисы", sub: hasCrisis ? ("ТРЕВОГА: " + s.worldCrisis.title) : "Кризисы, титулы и история Второго Игрока", badge: hasCrisis ? "🚨 КРИЗИС" : "ЭНДГЕЙМ", badgeCls: hasCrisis ? "pill-danger" : "pill-violet", cls: hasCrisis ? "hub-danger" : "hub-violet", onclick: "SL.core.uiHubs.openWorld('endgame')" }),
        hubs.renderHubRow({ ico: "📜", title: "Хроника Мира", sub: "720-дневная шкала событий и новости Сеула", badge: "День " + s.day, onclick: "SL.core.uiHubs.openWorld('canon')" })
      ].join("");

      return '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 🌍 МИР ОХОТНИКОВ • РАЗДЕЛЫ ]</span><span class="pill">Сила: ' + SL.core.state.getPowerRating().toLocaleString("ru-RU") + '</span></div>' +
        '<div class="hub-list">' + items + '</div>' +
      '</div>';
    }

    // Внутри выбранного раздела Мира
    this.worldTab = hubs.worldView;
    var titlesW = {
      my_guild: "🏛️ Моя Гильдия", my_party: "👥 Мой Отряд", arena: "🏟️ Арена и Турнир",
      npcs: "🤝 Биржа Наёмников", kr_hunters: "🇰🇷 Топ Кореи", world_hunters: "🏆 Топ Мира",
      kr_guilds: "🇰🇷 Гильдии Кореи", world_guilds: "🌍 Мировые Гильдии", endgame: "🔥 Эндгейм", canon: "📜 Хроника Мира"
    };
    var inner = origTabWorld.call(this);
    inner = hubs.stripFirstChipRow(inner);
    return hubs.renderBackBar(titlesW[hubs.worldView] || "Мир", "SL.core.uiHubs.backWorld()") + inner;
  };

  // 4. ХАБ-СПИСОК ДЛЯ 🛍 РЫНОК (tabShop)
  var origTabShop = SL.ui.tabShop;
  SL.ui.tabShop = function() {
    var s = SL.core.state.run;
    if (!s) return origTabShop.call(this);
    var hubs = SL.core.uiHubs;

    if (!hubs.shopView) {
      var unsoldLots = (s.seoulState && s.seoulState.auctionLots) ? s.seoulState.auctionLots.filter(function(l) { return !l.sold; }).length : 4;
      var items = [
        hubs.renderHubRow({ ico: "💎", title: "Биржа Магических Камней", sub: "Курс " + s.stonePrice.toLocaleString("ru-RU") + " ₩/шт • Легальный и теневой сбыт", badge: s.stones + " шт.", badgeCls: s.stones > 0 ? "pill-gold" : "", cls: s.stones > 0 ? "hub-gold" : "", onclick: "SL.core.uiHubs.openShop('stones')" }),
        hubs.renderHubRow({ ico: "🧪", title: "Еда, Зелья и Расходники", sub: "Зелья HP/MP, бинты, эликсиры, Камень Возврата", cls: "hub-green", onclick: "SL.core.uiHubs.openShop('food')" }),
        hubs.renderHubRow({ ico: "⚔️", title: "Оружие и Броня", sub: "Снаряжение рангов E–SS с бонусами к статам", onclick: "SL.core.uiHubs.openShop('gear')" }),
        hubs.renderHubRow({ ico: "💍", title: "Артефакты", sub: "Кольца, амулеты и руны ядра для слотов Профиля", cls: "hub-violet", onclick: "SL.core.uiHubs.openShop('artifacts')" }),
        hubs.renderHubRow({ ico: "☠️", title: "Чёрный Рынок Хондэ", sub: "Проклятое снаряжение, сыворотка берсерка, кров. камни", badge: "РИСК", badgeCls: "pill-danger", cls: "hub-danger", onclick: "SL.core.uiHubs.openShop('black')" }),
        hubs.renderHubRow({ ico: "🧥", title: "Одежда и Стиль", sub: "Статус, авторитет и бонусы к оплате (Стиль: " + SL.core.state.getStyleScore() + ")", onclick: "SL.core.uiHubs.openShop('clothes')" }),
        hubs.renderHubRow({ ico: "🏠", title: "Жильё и База", sub: "Текущее: " + SL.core.state.getHousing().name, onclick: "SL.core.uiHubs.openShop('house')" }),
        hubs.renderHubRow({ ico: "🔨", title: "Закрытый Аукцион Каннама", sub: "Живые торги за эксклюзивные реликвии и Тома", badge: unsoldLots + " лот.", badgeCls: "pill-gold", cls: "hub-gold", onclick: "SL.core.seoulLife.openAuctionModal()" })
      ].join("");

      return '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 🛍 РЫНОК СЕУЛА • КАТЕГОРИИ ]</span><span class="pill pill-gold">₩ ' + s.won.toLocaleString("ru-RU") + '</span></div>' +
        '<div class="hub-list">' + items + '</div>' +
      '</div>';
    }

    if (hubs.shopView === "stones") {
      return hubs.renderStonesMarketView(s);
    }

    this.shopTab = hubs.shopView;
    var titlesS = {
      food: "🧪 Еда и Зелья", gear: "⚔️ Оружие и Броня", artifacts: "💍 Артефакты",
      black: "☠️ Чёрный Рынок Хондэ", clothes: "🧥 Одежда и Стиль", house: "🏠 Жильё и База"
    };
    var inner = origTabShop.call(this);
    inner = hubs.stripFirstChipRow(inner);
    return hubs.renderBackBar(titlesS[hubs.shopView] || "Рынок", "SL.core.uiHubs.backShop()") + inner;
  };

  // 5. ХАБ-СПИСОК ДЛЯ ⚡ НАВЫКИ (tabSkills)
  var origTabSkills = SL.ui.tabSkills;
  SL.ui.tabSkills = function() {
    var s = SL.core.state.run;
    if (!s) return origTabSkills.call(this);
    var hubs = SL.core.uiHubs;
    var lim = SL.core.state.getSkillLimit(s.level);

    if (!hubs.skillsView) {
      var visibleAll = (SL.data.skills || []).filter(function(sk) { return !sk.shadowShopRemoved && !sk.requiresJinWooDead; });
      var ownedEvoCnt = (SL.data.evolvingMythicSkills || []).filter(function(sk) { return s.ownedSkills.indexOf(sk.id) !== -1; }).length;

      var classRows = (SL.data.skillClasses || []).filter(function(c) { return c.id !== "ALL"; }).map(function(cl) {
        var cnt = visibleAll.filter(function(sk) { return sk.classKey === cl.id; }).length;
        return hubs.renderHubRow({
          ico: cl.ico, title: "Класс: " + cl.lbl,
          sub: "Активные и пассивные техники (" + cl.lbl + ")",
          badge: cnt + " шт.",
          onclick: "SL.core.uiHubs.openSkills('" + cl.id + "')"
        });
      }).join("");

      var topRows = [
        hubs.renderHubRow({ ico: "✔", title: "Мои купленные навыки", sub: "Настройка и просмотр твоих открытых техник", badge: s.ownedSkills.length + " шт.", badgeCls: "pill-gold", cls: "hub-green", onclick: "SL.core.uiHubs.openSkills('owned')" }),
        hubs.renderHubRow({ ico: "👑", title: "Мифические Растущие (Соло-Данж)", sub: "Уникальные навыки уровня Призыва Тени (Ур.1→10)", badge: ownedEvoCnt + "/6", badgeCls: "pill-gold", cls: "hub-violet", onclick: "SL.core.uiHubs.openSkills('EVO')" }),
        hubs.renderHubRow({ ico: "🌟", title: "Уникальные и Элитные SS-Навыки", sub: "14 легендарных с условиями + 56 элитных SS-техник", badge: visibleAll.filter(function(sk) { return sk.rank === "SS"; }).length + " SS", badgeCls: "pill-gold", cls: "hub-gold", onclick: "SL.core.uiHubs.openSkills('SS')" }),
        hubs.renderHubRow({ ico: "🔎", title: "Полный каталог и Поиск", sub: "Все " + visibleAll.length + " навыков Системы с поиском", onclick: "SL.core.uiHubs.openSkills('ALL')" })
      ].join("");

      var shadowRow = s.jinwooDead
        ? hubs.renderHubRow({ ico: "🌑", title: "Теневые Навыки (Слом Джин-Ву)", sub: "Запретная ветка Монарха Теней", badge: "ОТКРЫТО", badgeCls: "pill-violet", cls: "hub-violet", onclick: "SL.core.uiHubs.openSkills('SHADOW')" })
        : "";

      return '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ ⚡ НАВЫКИ СИСТЕМЫ • РАЗДЕЛЫ ]</span><span class="pill pill-gold">🪙 ' + s.gold.toLocaleString("ru-RU") + '</span></div>' +
        '<button class="btn btn-violet" onclick="SL.ui.goScreen(\'profile\')">👤 Настроить Ячейки Навыков (' + s.equippedSkills.length + ' / ' + lim + ') ▸</button>' +
        '<div class="hub-list">' + topRows + classRows + shadowRow + '</div>' +
      '</div>';
    }

    if (hubs.skillsView === "EVO") {
      return hubs.renderEvolvingSkillsView(s);
    }

    var titleMap = {
      ALL: "🔎 Полный каталог навыков", owned: "✔ Мои купленные навыки",
      SS: "🌟 Уникальные SS-Навыки", SHADOW: "🌑 Теневые Навыки",
      warrior: "⚔️ Воин", tank: "🛡 Танк", mage: "🔮 Маг", healer: "✚ Целитель",
      assassin: "🗡 Ассасин", ranger: "🏹 Стрелок", scout: "👁 Разведчик"
    };
    var inner = origTabSkills.call(this);
    // Убираем первый (классовый) ряд чипов, когда уже зашли в конкретный класс
    if (hubs.skillsView !== "ALL") {
      inner = hubs.stripFirstChipRow(inner);
    }
    return hubs.renderBackBar(titleMap[hubs.skillsView] || "Навыки", "SL.core.uiHubs.backSkills()") + inner;
  };

  // 6. ХАБ-СПИСОК ДЛЯ 💼 ДЕЛА (tabJobs)
  var origTabJobs = SL.ui.tabJobs;
  SL.ui.tabJobs = function() {
    var s = SL.core.state.run;
    if (!s) return origTabJobs.call(this);
    var hubs = SL.core.uiHubs;

    if (!hubs.jobsView) {
      var heat = s.assassinHeat || 0;
      var hasHit = !!(s.activeHitContract);
      var uq = s.urgentSystemQuest;
      var uqSub = uq ? (uq.claimed ? "Выполнено сегодня! Лут-боксов: " + (s.systemLootboxes || 0) : (uq.title + " (" + uq.progress + "/" + uq.goal + ")")) : "Выполняй и открывай Лут-боксы (5% Ключ)";
      var uqReady = uq && !uq.claimed && uq.progress >= uq.goal;
      var arch = SL.core.karmaRep ? SL.core.karmaRep.getArchetype() : { title: "Охотник" };

      var items = [
        hubs.renderHubRow({ ico: "🏛️", title: "Легальные подработки", sub: "Честная оплата по рангу, стилю и репутации", badge: "БЕЗОПАСНО", cls: "hub-green", onclick: "SL.core.uiHubs.openJobs('legal')" }),
        hubs.renderHubRow({ ico: "🌟", title: "Эксклюзивные операции статуса", sub: "VIP Ассоциации / Теневой Синдикат (" + arch.title + ")", badge: "1/ДЕНЬ", badgeCls: "pill-gold", cls: "hub-gold", onclick: "SL.core.uiHubs.openJobs('exclusive')" }),
        hubs.renderHubRow({ ico: "☠️", title: "Теневые дела и Подполье", sub: "Крупные деньги за -Карму и риск облавы Надзора", badge: "ТЕНЬ", badgeCls: "pill-danger", cls: "hub-danger", onclick: "SL.core.uiHubs.openJobs('dark')" }),
        hubs.renderHubRow({ ico: "🎯", title: "Доска Заказных Убийств", sub: hasHit ? ("Активная цель: " + s.activeHitContract.targetName) : ("Контракты на NPC • Розыск: " + heat + "%"), badge: hasHit ? "В РАБОТЕ" : (heat + "%"), badgeCls: "pill-danger", cls: "hub-danger", onclick: "SL.core.uiHubs.openJobs('assassins')" }),
        hubs.renderHubRow({ ico: "🎁", title: "Срочное задание и Лут-боксы", sub: uqSub, badge: uqReady ? "ЗАБРАТЬ!" : ("🎁 " + (s.systemLootboxes || 0)), badgeCls: "pill-gold", cls: "hub-violet", onclick: "SL.core.repSolo.openSoloHubModal()" }),
        hubs.renderHubRow({ ico: "📋", title: "Журнал Квестов и Сюжет (12 Глав)", sub: "Основные, гильдейские и сюжетные задания", badge: "ОТКРЫТЬ", onclick: "SL.core.quests.openJournalModal()" })
      ].join("");

      return '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 💼 ДЕЛА, РАБОТА И КОНТРАКТЫ ]</span><span class="pill">Уст.: ' + s.fatigue + '%</span></div>' +
        '<div class="hub-list">' + items + '</div>' +
      '</div>';
    }

    // Извлекаем нужную секцию из полного HTML origTabJobs() через безопасный DOM-парсер!
    var fullHtml = origTabJobs.call(this);
    var tmp = document.createElement("div");
    tmp.innerHTML = fullHtml;
    var nodes = Array.prototype.slice.call(tmp.children);

    var secExclusive = [], secLegal = [], secDark = [], secAssassins = [];
    var bucket = "top";
    nodes.forEach(function(n) {
      var txt = n.textContent || "";
      if (n.classList.contains("scene-banner")) return;
      if (txt.indexOf("ЭКСКЛЮЗИВНЫЕ ОПЕРАЦИИ") !== -1) { secExclusive.push(n.outerHTML); return; }
      if (txt.indexOf("ДОСКА ЗАКАЗНЫХ УБИЙСТВ") !== -1 || txt.indexOf("ЗАКАЗНОЕ УБИЙСТВО") !== -1 || txt.indexOf("КИЛЛЕР") !== -1) { secAssassins.push(n.outerHTML); return; }
      if (txt.indexOf("Легальные подработки") !== -1) { bucket = "legal"; secLegal.push(n.outerHTML); return; }
      if (txt.indexOf("Теневые") !== -1 || txt.indexOf("Тёмные") !== -1 || txt.indexOf("Подпольные") !== -1) {
        if (n.classList.contains("sys-title")) { bucket = "dark"; secDark.push(n.outerHTML); return; }
      }
      if (bucket === "legal") secLegal.push(n.outerHTML);
      else if (bucket === "dark") secDark.push(n.outerHTML);
    });

    var viewHtml = "";
    var titleJ = "Дела";
    if (hubs.jobsView === "exclusive") { titleJ = "🌟 Эксклюзивные операции"; viewHtml = secExclusive.join("") || '<div class="card txt-dim">Нет доступных операций.</div>'; }
    else if (hubs.jobsView === "legal") { titleJ = "🏛️ Легальные подработки"; viewHtml = secLegal.join("") || '<div class="card txt-dim">Нет подработок.</div>'; }
    else if (hubs.jobsView === "dark") { titleJ = "☠️ Теневые дела"; viewHtml = secDark.join("") || '<div class="card txt-dim">Нет теневых заказов.</div>'; }
    else if (hubs.jobsView === "assassins") { titleJ = "🎯 Заказные убийства"; viewHtml = secAssassins.join("") || '<div class="card txt-dim">Доска заказов пока пуста.</div>'; }

    return hubs.renderBackBar(titleJ, "SL.core.uiHubs.backJobs()") + '<div class="stack">' + viewHtml + '</div>';
  };

  // 7. КРАСИВАЯ И УДОБНАЯ ВКЛАДКА 🌀 ВРАТА 2.0 (tabGates)
  SL.ui.tabGates = function() {
    var s = SL.core.state.run;
    if (!s) return "";
    if (SL.core.dungeons) SL.core.dungeons.ensureFields(s);
    if (SL.core.repSolo) SL.core.repSolo.ensureFields(s);
    if (SL.core.seoulLife) SL.core.seoulLife.ensureFields(s);

    var myRankIdx = SL.core.state.getRankIndex(s.rank || "E");
    var rInfo = SL.core.repSolo ? SL.core.repSolo.getRepLevelInfo() : { cur: { lvl: 1, ico: "🌱", soloMaxRank: "E" } };
    var uq = s.urgentSystemQuest;
    var uqReady = uq && !uq.claimed && uq.progress >= uq.goal;
    var keysCnt = (s.soloKeys && s.soloKeys.length) || 0;
    var boxCnt = s.systemLootboxes || 0;

    var toolsGrid =
      '<div class="action-tile-grid">' +
        '<button class="action-tile tile-violet ' + (keysCnt > 0 || boxCnt > 0 || uqReady ? "pulse-alert" : "") + '" onclick="SL.core.repSolo.openSoloHubModal()">' +
          '<div class="action-tile-top"><span class="action-tile-ico">🗝</span><span class="action-tile-tag">🗝' + keysCnt + ' • 🎁' + boxCnt + '</span></div>' +
          '<div class="action-tile-title">Соло-Данжи</div>' +
          '<div class="action-tile-sub">' + (uqReady ? "⚡ Забери Лут-бокс!" : "Ключи и Срочные (1/1)") + '</div>' +
        '</button>' +
        '<button class="action-tile tile-blue" onclick="SL.core.repSolo.openReputationModal()">' +
          '<div class="action-tile-top"><span class="action-tile-ico">' + rInfo.cur.ico + '</span><span class="action-tile-tag">Ур.' + rInfo.cur.lvl + '/7</span></div>' +
          '<div class="action-tile-title">Соло-Допуск</div>' +
          '<div class="action-tile-sub">Соло до ' + rInfo.cur.soloMaxRank + '-ранга</div>' +
        '</button>' +
        '<button class="action-tile" onclick="SL.core.seoulLife.openInformantsModal()">' +
          '<div class="action-tile-top"><span class="action-tile-ico">🕵️</span><span class="action-tile-tag">Разведка</span></div>' +
          '<div class="action-tile-title">Информаторы</div>' +
          '<div class="action-tile-sub">Биом, сложность, Красные</div>' +
        '</button>' +
        '<button class="action-tile" onclick="SL.core.dungeons.openBestiaryModal()">' +
          '<div class="action-tile-top"><span class="action-tile-ico">📖</span><span class="action-tile-tag">' + (s.seenBiomes ? s.seenBiomes.length : 0) + '/20</span></div>' +
          '<div class="action-tile-title">Бестиарий</div>' +
          '<div class="action-tile-sub">Существ: ' + (s.seenCreatures ? s.seenCreatures.length : 0) + '/1000</div>' +
        '</button>' +
      '</div>';

    var postgameBtn = (s.epilogueUnlocked || myRankIdx >= 5)
      ? '<button class="btn btn-gold" onclick="SL.core.epilogue.summonPostgameGate()">🌀 Призвать новый разлом Новой Эры (' + (s.epilogueUnlocked ? "SS" : s.rank) + ')</button>'
      : '';

    var cards = (s.activeGates || []).map(function(g) {
      var cfg = SL.core.raid.getGateConfig(g.rank);
      var rankLocked = SL.core.state.getRankIndex(g.rank) > myRankIdx;
      var teamBadge = cfg.soloAllowed
        ? '<span class="pill pill-gold">👤 Соло 1/1 / Отряд</span>'
        : '<span class="pill">👥 Отряд ' + cfg.minTeam + '–8</span>';
      var feeTxt = g.entryFee
        ? (g.entryFee >= 1000000 ? (g.entryFee / 1000000).toFixed(1) + "М ₩" : Math.round(g.entryFee / 1000) + "к ₩")
        : "Бесплатно";
      var titleText = g.isCrisis ? g.district : ("Врата • " + g.district);
      var scoutCost = SL.core.seoulLife ? SL.core.seoulLife.getGateScoutCost(g.rank) : 20000;

      var intelRow = g.scoutedIntel
        ? '<span>' + g.scoutedBiomeIcon + ' <b>' + g.scoutedBiomeName + '</b> • <span class="pill ' + (g.scoutedDiffBadge || "") + '">' + g.scoutedDiffLabel + '</span>' + (g.isRed ? ' <b class="txt-danger">🚨КРАСНЫЕ</b>' : '') + '</span>'
        : '<span class="txt-dim">❓ Биом и сложность неизвестны</span>';

      var cardCls = "gate-card-v2" + (rankLocked ? " gate-locked" : "") + (g.isCrisis ? " gate-crisis" : "") + (g.scoutedIntel ? " gate-scouted" : "");
      var canInlineScout = !g.isCrisis && !g.scoutedIntel && !rankLocked;

      return '<div class="' + cardCls + '">' +
        '<div class="row-between">' +
          '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
            '<span class="rank-badge rank-' + g.rank + '">' + g.rank + '</span>' +
            '<b style="font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (rankLocked ? "🔒 " : "") + titleText + '</b>' +
          '</div>' +
          '<span class="pill ' + (g.daysLeft <= 2 ? "pill-danger" : "") + '">⏳ ' + g.daysLeft + ' дн.</span>' +
        '</div>' +
        '<div class="gate-v2-meta">' + intelRow + '</div>' +
        '<div class="row-between" style="font-size:12px;">' +
          '<span>Лицензия: <b class="txt-gold">' + feeTxt + '</b></span>' + teamBadge +
        '</div>' +
        (rankLocked
          ? '<button class="btn btn-ghost" disabled>🔒 НУЖНА ПЕРЕОЦЕНКА НА ' + g.rank + '-РАНГ</button>'
          : (canInlineScout
            ? '<div class="gate-v2-actions">' +
                '<button class="btn ' + (g.isCrisis ? "btn-danger" : "btn-primary") + '" onclick="SL.core.raid.openLobby(\'' + g.id + '\')">⚔️ ВОЙТИ (' + (cfg.soloAllowed ? "1–8" : cfg.minTeam + "–8") + ')</button>' +
                '<button class="btn btn-gold" style="width:auto;padding:10px 12px;" ' + (s.won < scoutCost ? "disabled" : "") + ' onclick="SL.core.seoulLife.scoutGateIntel(\'' + g.id + '\',false)">🕵️ ' + Math.round(scoutCost / 1000) + 'к</button>' +
              '</div>'
            : '<button class="btn ' + (g.isCrisis ? "btn-danger" : "btn-primary") + '" onclick="SL.core.raid.openLobby(\'' + g.id + '\')">⚔️ ВОЙТИ В РЕЙД (' + (cfg.soloAllowed ? "1–8" : cfg.minTeam + "–8") + ' чел.)</button>')) +
      '</div>';
    }).join("");

    return '<div class="sys-panel pad stack">' +
        '<div class="sys-title"><span>[ 🌀 РАДАР ВРАТ СЕУЛА • ДОПУСК ' + s.rank + ' ]</span><span class="pill pill-gold">Врат: ' + (s.activeGates ? s.activeGates.length : 0) + '</span></div>' +
        toolsGrid +
        postgameBtn +
      '</div>' +
      '<div class="stack">' + (cards || '<div class="card txt-dim">Активных Врат пока нет — наступит новый день и радар засёчёт разломы.</div>') + '</div>';
  };

  // 8. ПОСТ-РЕНДЕР ПЕРЕСТРОЙКА ЭКРАНА БОЯ И СЕУЛА!
  var origRenderHub = SL.ui.render;
  SL.ui.render = function() {
    origRenderHub.call(this);
    var st = SL.core.state;
    if (st.screen === "combat") {
      SL.core.uiHubs.reorderCombatDOM();
    } else if (st.screen === "main" && st.tab === "city") {
      SL.core.uiHubs.reorderSeoulDOM();
    }
  };

  // 9. Подзаголовок Главного Меню v0.7.2
  var origViewTitle = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle.call(this).replace(
      "v0.7.1 • Уровни Репутации, Соло-Допуск, Лут-Боксы и Соло-Данжи",
      "v0.7.2 • Хаб-Меню Всех Вкладок, Бой 2.0 (Кнопки Наверху) и Врата 2.0"
    );
  };
})();
