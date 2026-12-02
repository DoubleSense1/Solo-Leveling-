window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ФОТО-БАННЕРЫ ВСЕХ 15 ЛОКАЦИЙ (v0.9.6):
// Подключает настоящие .jpg из папки assets/ (с автоматическим фолбэком на корень ./),
// перекрывая старые SVG-заглушки во всех вкладках, Вратах, Боях, Казино, Арене,
// Зале Духовных Компаньонов, Цитадели Монархов, Ассоциации и Тюрьме!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.6";
}

SL.core.banners = {
  // Точные имена 15 .jpg файлов, загруженных в репозиторий
  FILES: {
    city:      "city_seoul.jpg",
    dojo:      "training_dojo.jpg",
    gate:      "gate_blue.jpg",
    red_gate:  "solo_red_gate.jpg",
    boss:      "gate_boss.jpg",
    monarch:   "monarchs_throne.jpg",
    shop:      "system_shop.jpg",
    guild:     "guild_district.jpg",
    arena:     "arena_tourney.jpg",
    casino:    "casino_gangnam.jpg",
    stands:    "stands_hall.jpg",
    light:     "empire_light.jpg",
    dark:      "empire_dark.jpg",
    alley:     "dark_alley.jpg",
    crisis:    "world_crisis.jpg"
  },

  // Определяем нужный JPG для главного экрана / текущей вкладки / боя
  pickCurrentJpg: function() {
    var st = SL.core.state;
    if (!st) return this.FILES.city;
    var s = st.run, scr = st.screen, tab = st.tab || "city";

    if (scr === "title" || scr === "create" || scr === "saves" || scr === "loads") {
      return this.FILES.gate;
    }
    if (scr === "profile") return this.FILES.stands;

    if (scr === "combat" && s && s.combat) {
      var c = s.combat;
      if (c.isMonarch) return this.FILES.monarch;
      if (c.isPrisonFight) return this.FILES.alley;
      if (c.isAssocBattle || c.isGuildSiege) return this.FILES.crisis;
      if (c.isGangWar || c.isGangMapEvent || c.isBizDefense) return this.FILES.dark;
      if (c.isGangGateAmbush) return this.FILES.red_gate;
      if (c.mode === "guild_arena" || c.isTourneyMatch) return this.FILES.arena;
      if (c.isBoss) return this.FILES.boss;
      if (s.currentGate && s.currentGate.isRed) return this.FILES.red_gate;
      return this.FILES.gate;
    }

    if (scr === "gate" && s && s.currentGate) {
      if (s.currentGate.isRed || s.currentGate.isSolo) return this.FILES.red_gate;
      if (s.currentGate.room && s.currentGate.roomsTotal && s.currentGate.room >= s.currentGate.roomsTotal) return this.FILES.boss;
      return this.FILES.gate;
    }

    // Если игрок в Тюрьме
    if (SL.core.prison && SL.core.prison.isInPrison(s)) return this.FILES.alley;

    if (tab === "city") return this.FILES.city;
    if (tab === "jobs") return this.FILES.dojo;
    if (tab === "gates") return (s && s.worldCrisis) ? this.FILES.crisis : this.FILES.gate;
    if (tab === "skills") return this.FILES.stands;
    if (tab === "shop") {
      if (SL.core.uiHubs && SL.core.uiHubs.shopView === "black") return this.FILES.alley;
      return this.FILES.shop;
    }
    if (tab === "world") {
      var wv = SL.core.uiHubs ? SL.core.uiHubs.worldView : null;
      if (wv === "arena") return this.FILES.arena;
      if (wv === "association") return this.FILES.crisis;
      return this.FILES.guild;
    }
    if (tab === "empire") {
      if (SL.core.empire && SL.core.empire._view === "dark_preview") return this.FILES.dark;
      if (SL.core.empire && SL.core.empire._view === "light") return this.FILES.light;
      return (s && s.karma < 0) ? this.FILES.dark : this.FILES.light;
    }
    return this.FILES.city;
  },

  // Создаёт <img> с двойным фолбэком: сначала assets/<file>, если не найден -> ./<file>!
  createBgImg: function(filename) {
    var img = document.createElement("img");
    img.className = "sl-banner-img";
    img.alt = "";
    img.dataset.file = filename;
    img.src = "assets/" + filename;
    img.onerror = function() {
      if (!this.dataset.triedRoot) {
        this.dataset.triedRoot = "1";
        this.src = filename;
      } else {
        // Если файла нет вообще — просто скрываем img, оставляя исходный SVG видимым
        this.style.display = "none";
        if (this.parentNode) this.parentNode.classList.remove("has-jpg-bg");
      }
    };
    return img;
  },

  // Вставляет фото-фон в существующий элемент .scene-banner
  applyToBannerEl: function(bannerEl, filename) {
    if (!bannerEl || !filename) return;
    var existing = bannerEl.querySelector(".sl-banner-img");
    if (existing && existing.dataset.file === filename) return;
    if (existing) existing.remove();
    var oldShade = bannerEl.querySelector(".sl-banner-shade");
    if (oldShade) oldShade.remove();

    bannerEl.classList.add("has-jpg-bg");
    var img = this.createBgImg(filename);
    var shade = document.createElement("div");
    shade.className = "sl-banner-shade";
    bannerEl.insertBefore(shade, bannerEl.firstChild);
    bannerEl.insertBefore(img, shade);
  },

  // Строит отдельный фото-баннер для новых экранов и модалок (где .scene-banner не было!)
  buildExtraBannerEl: function(filename, tag, title, sub, compact) {
    var wrap = document.createElement("div");
    wrap.className = "sl-extra-banner" + (compact ? " eb-compact" : "");
    wrap.dataset.slExtraBanner = filename;
    var img = this.createBgImg(filename);
    var shade = document.createElement("div");
    shade.className = "sl-banner-shade";
    var content = document.createElement("div");
    content.className = "sl-extra-banner-content";
    content.innerHTML =
      '<span class="sl-extra-banner-tag">' + tag + '</span>' +
      '<div class="sl-extra-banner-title">' + title + '</div>' +
      (sub ? '<div class="sl-extra-banner-sub">' + sub + '</div>' : '');
    wrap.appendChild(img);
    wrap.appendChild(shade);
    wrap.appendChild(content);
    return wrap;
  },

  // Применяем JPG ко всем видимым баннерам на экране
  decorateScreen: function() {
    var root = document.getElementById("screen-root");
    if (!root) return;
    var jpg = this.pickCurrentJpg();

    // 1. Все классические .scene-banner получают реальный .jpg!
    var banners = root.querySelectorAll(".scene-banner");
    if (banners.length > 0) {
      for (var i = 0; i < banners.length; i++) {
        this.applyToBannerEl(banners[i], jpg);
      }
      return;
    }

    // 2. Если на текущем экране (Путь / Арена / Ассоциация / Золотой магазин / Тюрьма / Мир / Рынок / Навыки) нет .scene-banner — добавляем красивый фото-баннер в начало!
    var st = SL.core.state, s = st ? st.run : null;
    if (!st || st.screen !== "main" || !s) return;
    var mc = root.querySelector(".main-content");
    if (!mc || mc.querySelector(".sl-extra-banner")) return;

    var meta = null;
    if (SL.core.prison && SL.core.prison.isInPrison(s)) {
      meta = { file: this.FILES.alley, tag: "СПЕЦТЮРЬМА АССОЦИАЦИИ", title: "Тартар-Сеул • Особый Режим", sub: "Работы, мини-игры и 4 пути досрочного освобождения" };
    } else if (st.tab === "empire") {
      var isDark = (SL.core.empire && SL.core.empire._view === "dark_preview") || (s.karma < 0 && (!SL.core.empire || SL.core.empire._view === "split"));
      meta = isDark
        ? { file: this.FILES.dark, tag: "ТЁМНАЯ СТОРОНА СЕУЛА", title: "Преступный Синдикат и 8 Районов", sub: "Войны банд, засады у Врат и захват 32 гильдий" }
        : { file: this.FILES.light, tag: "СВЕТЛАЯ СТОРОНА СЕУЛА", title: "Бизнес-Империя Каннама", sub: "15 видов бизнеса, контракты и влияние на Арену" };
    } else if (st.tab === "world") {
      var wv = SL.core.uiHubs ? SL.core.uiHubs.worldView : null;
      if (wv === "arena") meta = { file: this.FILES.arena, tag: "КОЛИЗЕЙ СЕУЛА", title: "Арена и Гранд-Турнир 32 Гильдий", sub: "Рейтинговые PvP-дуэли и чемпионская сетка" };
      else if (wv === "association") meta = { file: this.FILES.crisis, tag: "НАДЗОР ОХОТНИКОВ", title: "Ассоциация Охотников и Розыск", sub: "50 бойцов Кореи • Мировая Ассоциация WHA" };
      else meta = { file: this.FILES.guild, tag: "КАРТА МИРА", title: "Гильдии, Рейтинги и Союзники", sub: "32 гильдии Кореи и Мира" };
    } else if (st.tab === "shop") {
      meta = (SL.core.uiHubs && SL.core.uiHubs.shopView === "black")
        ? { file: this.FILES.alley, tag: "ПОДПОЛЬЕ ХОНДЭ", title: "Чёрный Рынок Пробуждённых", sub: "Запрещённые артефакты и сыворотки" }
        : { file: this.FILES.shop, tag: "ТОРГОВЫЙ КВАРТАЛ", title: "Рынок Сеула и Золотой Магазин", sub: "120 эксклюзивов Системы и 7-дневный Аукцион" };
    } else if (st.tab === "skills") {
      meta = { file: this.FILES.stands, tag: "АРХИВ СИСТЕМЫ", title: "Навыки, Трансформации и Духовные Компаньоны", sub: "Эволюция техник и астральная мощь" };
    } else if (st.tab === "jobs") {
      meta = { file: this.FILES.dojo, tag: "ДЕЛА ОХОТНИКА", title: "Тренировки, Контракты и Поручения", sub: "Заработок Вон, Репутации и Золота" };
    } else if (st.tab === "gates") {
      meta = { file: (s.worldCrisis ? this.FILES.crisis : this.FILES.gate), tag: "РАЗЛОМЫ ПРОСТРАНСТВА", title: "Активные Врата Сеула", sub: "Разведка, скрытые клады и рейды" };
    }

    if (meta) {
      var el = this.buildExtraBannerEl(meta.file, meta.tag, meta.title, meta.sub, true);
      // Вставляем после hub-back-bar (если он первый), иначе в самый верх main-content
      var backBar = mc.querySelector(":scope > .hub-back-bar");
      if (backBar && backBar.nextSibling) mc.insertBefore(el, backBar.nextSibling);
      else mc.insertBefore(el, mc.firstChild);
    }
  },

  // Вставляем тематические JPG-баннеры в ключевые модалки (Казино, Зал Духовных Компаньонов, Монархи, Соло-Данж)!
  decorateModal: function() {
    var box = document.getElementById("modal-box");
    if (!box || box.querySelector(".sl-extra-banner")) return;
    var txt = box.textContent || "";
    var meta = null;

    if (/КАЗИНО КАННАМА|КЛУБ И МИНИ-ИГРЫ|БЛЭКДЖЕК|РУЛЕТКА МАНЫ|СЛОТ-МАШИНА/i.test(txt)) {
      meta = { file: this.FILES.casino, tag: "VIP-КЛУБ КАННАМА", title: "Подпольное Казино и Мини-Игры", sub: "Блэкджек 21 • Рулетка Маны • Слоты • Сейф" };
    } else if (/ЗАЛ ДУХОВНЫХ КОМПАНЬОНОВ|ЗАЛ ДУХОВНЫХ СТЕНДОВ/i.test(txt)) {
      meta = { file: this.FILES.stands, tag: "АСТРАЛЬНОЕ СВЯТИЛИЩЕ", title: "Духовные Компаньоны", sub: "Древние духи-союзники Системы" };
    } else if (/ЦИТАДЕЛЬ.*МОНАРХ|9 КАНОНИЧЕСКИХ МОНАРХОВ|МОНАРХИ/i.test(txt)) {
      meta = { file: this.FILES.monarch, tag: "РАЗЛОМ ВЕЧНОСТИ", title: "Цитадель 9 Монархов", sub: "Финальные битвы за абсолютные реликвии" };
    } else if (/СОЛО-ПОДЗЕМЕЛЬ|КЛЮЧ.*СОЛО/i.test(txt)) {
      meta = { file: this.FILES.red_gate, tag: "ИНСТАНС-ВРАТА", title: "Красные Соло-Подземелья", sub: "Испытание без союзников и награды Системы" };
    } else if (/СЕТКА 32 ГИЛЬДИЙ|ГРАНД-ТУРНИР/i.test(txt)) {
      meta = { file: this.FILES.arena, tag: "ЧЕМПИОНАТ МИРА", title: "Турнир 32 Гильдий", sub: "Плей-офф 1/16 → Гранд-Финал" };
    }

    if (meta) {
      var stack = box.querySelector(".stack") || box;
      var hdr = stack.querySelector(".sys-title");
      var el = this.buildExtraBannerEl(meta.file, meta.tag, meta.title, meta.sub, true);
      if (hdr && hdr.nextSibling) stack.insertBefore(el, hdr.nextSibling);
      else stack.insertBefore(el, stack.firstChild);
    }
  }
};

(function() {
  var origMig96 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig96.call(this, raw);
    s.version = "0.9.6";
    return s;
  };

  var origRender96 = SL.ui.render;
  SL.ui.render = function() {
    origRender96.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;
    SL.core.banners.decorateScreen();
  };

  var origOpenM96 = SL.ui.openModal;
  SL.ui.openModal = function(html) {
    origOpenM96.call(this, html);
    SL.core.banners.decorateModal();
  };

  var origViewTitle96 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle96.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.6 • 15 JPG-баннеров локаций, Бой 3.5 и Тюрьма Ассоциации"
    );
  };
})();
