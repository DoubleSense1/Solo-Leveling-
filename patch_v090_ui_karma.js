window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// ЭТАП 1 (v0.9.0): ФИКСЫ UI, ПЕРЕРАБОТКА SS-НАВЫКОВ, ДУХОВНЫЕ КОМПАНЬОНЫ И ИНТЕРАКТИВНАЯ КАРМА
// 1. 100% фикс 7-й вкладки «⚖️ Путь» в нижней панели (исчезает пустое место после «Мир»!)
// 2. Перенос кнопок Клуба/Мини-Игр и Газеты в Сеуле строго ПОД блок Еды (.food-jump-box)
// 3. Усложнение получения уникальных SS-навыков (шанс 2% вместо 6%, гарант 35 коробок, мин. B-ранг / Ур.25)
// 4. Полная замена «Стендов JoJo» на «Духовный Компаньон» (в стиле Solo Leveling)
// 5. Интерактивная кнопка Кармы + красивое окно «⚖️ Статус Кармы» с 7 ступенями по полочкам!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "0.9.0";
}

// ==========================================
// 1. ИНТЕРАКТИВНАЯ СИСТЕМА КАРМЫ (7 СТУПЕНЕЙ ПО ПОЛОЧКАМ)
// ==========================================
SL.core.karmaUI = {
  TIERS: [
    {
      id: "saint", min: 75, max: 100, ico: "✨", name: "Святой Охотник", cls: "kp-saint",
      summary: "Живая легенда и моральный ориентир Кореи. Граждане и Ассоциация доверяют тебе безоговорочно.",
      effects: [
        "+12% к ежедневной выручке всех легальных бизнесов",
        "Максимальный авторитет у Ассоциации и светлых гильдий",
        "Светлые напарники (Ча Хэ Ин и др.) быстрее укрепляют связь",
        "Закрыты тёмные пути (Банды, Войны с Гильдиями, Засады)"
      ]
    },
    {
      id: "hero", min: 40, max: 74, ico: "🛡️", name: "Герой Сеула", cls: "kp-hero",
      summary: "Надёжный защитник города, чьё имя часто появляется на первых полосах «Вестника Сеула».",
      effects: [
        "+12% к доходу бизнесов и высокий шанс VIP-клиентов S-ранга",
        "Доступ к титулу «Столп Экономики Кореи» (2 бизнеса Ур.5)",
        "Скидки и тёплый приём у белых гильдий",
        "Ассоциация Охотников не ведёт слежку"
      ]
    },
    {
      id: "honest", min: 15, max: 39, ico: "☀️", name: "Честный Рейдер", cls: "kp-hero",
      summary: "Законопослушный охотник с чистой репутацией. Открыта дорога в крупный легальный бизнес.",
      effects: [
        "Полный доступ к 15 видам легального бизнеса (лимит 2)",
        "Устойчивые отношения с честными напарниками",
        "Войны с гильдиями и криминал заблокированы"
      ]
    },
    {
      id: "loner", min: -14, max: 14, ico: "🐺", name: "Одиночка (На распутье)", cls: "kp-neutral",
      summary: "Ты не принадлежишь ни Свету, ни Тени. Город присматривается, какую сторону ты выберешь.",
      effects: [
        "Свободный выбор пути: можно открыть бизнес (при Карме ≥ -10) или создать банду",
        "Нет штрафов ни от Ассоциации, ни от подполья",
        "Первые крупные шаги закрепят твой вектор"
      ]
    },
    {
      id: "shadow", min: -39, max: -15, ico: "🌑", name: "Теневой Игрок", cls: "kp-shadow",
      summary: "Твоё имя шепчут в тёмных переулках Хондэ и Итэвона. Закон больше не диктует тебе правила.",
      effects: [
        "Открыты: своя Банда, захват 8 районов и Войны с 32 Гильдиями!",
        "Доступен Тайный склад контрабанды и теневые операции",
        "Доход легальных бизнесов снижен (-25%), новые лицензии закрыты",
        "Ассоциация начинает отслеживать тяжёлые преступления"
      ]
    },
    {
      id: "villain", min: -74, max: -40, ico: "☠️", name: "Злодей Подполья", cls: "kp-villain",
      summary: "Опасный преступник-пробуждённый, наводящий ужас на гильдии и чиновников Ассоциации.",
      effects: [
        "Полный доступ к уничтожению и рейдерскому захвату гильдий",
        "Тёмные и безжалостные наёмники охотнее идут под твоё знамя",
        "Светлые NPC отказываются вступать в банду и теряют доверие",
        "Высокий риск внимания Надзора Ассоциации"
      ]
    },
    {
      id: "tyrant", min: -100, max: -75, ico: "👑", name: "Тиран Ночи", cls: "kp-villain",
      summary: "Абсолютная тьма Сеула. Одно твоё появление заставляет дрожать даже S-ранговых офицеров.",
      effects: [
        "Максимальное устрашение вражеских банд и гильдий",
        "Путь к титулам «Король Ночного Сеула» и «Пожиратель Гильдий»",
        "Легальный бизнес и светлые союзы полностью отрезаны",
        "Ассоциация Охотников считает тебя угрозой высшего класса"
      ]
    }
  ],

  getTier: function(karma) {
    var k = typeof karma === "number" ? karma : 0;
    for (var i = 0; i < this.TIERS.length; i++) {
      if (k >= this.TIERS[i].min && k <= this.TIERS[i].max) return this.TIERS[i];
    }
    return this.TIERS[3];
  },

  renderKarmaButton: function(s) {
    var k = s ? (s.karma || 0) : 0;
    var t = this.getTier(k);
    var sign = k > 0 ? ("+" + k) : String(k);
    return '<button class="karma-pill-btn ' + t.cls + '" onclick="SL.core.karmaUI.openKarmaModal()">' +
      '<span>' + t.ico + ' Статус Кармы: <b>' + t.name + '</b></span>' +
      '<span class="pill" style="background:rgba(0,0,0,0.35);color:#fff;">⚖️ ' + sign + ' ▸</span>' +
    '</button>';
  },

  openKarmaModal: function() {
    var s = SL.core.state.run;
    if (!s) return;
    var k = s.karma || 0;
    var t = this.getTier(k);
    var sign = k > 0 ? ("+" + k) : String(k);
    // Шкала: слева -100 (Тьма, 4%), центр 0 (50%), справа +100 (Свет, 96%)
    var pinPct = Math.max(4, Math.min(96, Math.round(50 + k * 0.46)));

    var effHtml = t.effects.map(function(e) {
      return '<div style="font-size:12px;padding:3px 0;">• ' + e + '</div>';
    }).join("");

    var tiersHtml = this.TIERS.map(function(tr) {
      var isCur = (tr.id === t.id);
      return '<div class="karma-tier-row ' + (isCur ? "is-cur" : "") + '">' +
        '<span><b>' + tr.ico + ' ' + tr.name + '</b>' + (isCur ? ' <span class="pill pill-gold">СЕЙЧАС</span>' : '') + '</span>' +
        '<span class="txt-dim">' + (tr.min > 0 ? ("+" + tr.min) : tr.min) + ' .. ' + (tr.max > 0 ? ("+" + tr.max) : tr.max) + '</span>' +
      '</div>';
    }).join("");

    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-accent">[ ⚖️ СТАТУС КАРМЫ И МИРОВОЗЗРЕНИЕ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +

        '<div class="karma-hero-banner ' + t.cls + ' stack" style="gap:6px;">' +
          '<div style="font-size:32px;line-height:1;">' + t.ico + '</div>' +
          '<div style="font-size:18px;font-weight:900;">' + t.name + ' (' + sign + ')</div>' +
          '<div style="font-size:12px;opacity:0.92;">' + t.summary + '</div>' +
          '<div class="empire-scale-track" style="margin-top:4px;background:linear-gradient(90deg,#9333ea,#f43f5e 46%,#38bdf8 50%,#34d399 54%,#fde047);">' +
            '<div class="empire-scale-pin" style="left:' + pinPct + '%;"></div>' +
          '</div>' +
          '<div class="row-between" style="font-size:10.5px;opacity:0.85;"><span>☠️ -100 Тьма</span><span>🐺 0 Одиночка</span><span>✨ +100 Свет</span></div>' +
        '</div>' +

        '<div class="card stack" style="gap:4px;">' +
          '<b class="txt-gold" style="font-size:12.5px;">📌 Активные эффекты текущего состояния:</b>' +
          effHtml +
        '</div>' +

        '<div class="card stack" style="gap:5px;font-size:12px;">' +
          '<b class="txt-accent" style="font-size:12.5px;">🧭 Как меняется Карма:</b>' +
          '<div><b class="txt-success">▲ К Свету (+):</b> открытие и развитие бизнесов, благотворительность, честные проверки, защита мирных и отбитие налётов банд.</div>' +
          '<div><b class="txt-danger">▼ К Тени (-):</b> основание банды, захват районов, теневые операции, казни главарей, серые схемы и уничтожение/захват гильдий.</div>' +
        '</div>' +

        '<div class="sys-title"><span>📊 Все 7 ступеней Кармы</span></div>' +
        '<div class="stack" style="gap:4px;">' + tiersHtml + '</div>' +

        '<button class="btn btn-primary" onclick="SL.ui.closeModal();SL.ui.goTab(\'empire\')">⚖️ Перейти во вкладку «Путь (Бизнес / Банды)» ▸</button>' +
      '</div>'
    );
  }
};

// ==========================================
// 2. ЗАМЕНА «СТЕНДОВ JOJO» НА «ДУХОВНЫЕ КОМПАНЬОНЫ» + УСЛОЖНЕНИЕ SS-НАВЫКОВ!
// ==========================================
(function() {
  // А) Обновляем тексты 4 Духовных Компаньонов (без отсылок к JoJo!)
  if (Array.isArray(SL.data.spiritualStands)) {
    var rebrand = {
      stand_chronos: {
        name: "Хронос — Дух Времени",
        cry: "«ПЕЧАТЬ ВРЕМЕНИ: ЗАМРИ!»",
        passiveText: "+12% уворота, +12% крита, +10% набора Импульса"
      },
      stand_star_breaker: {
        name: "Астральный Титан — Дух Мощи",
        cry: "«СОКРУШИ ИХ, АСТРАЛЬНЫЙ ТИТАН!»",
        passiveText: "+18% физ. урона, +20% по Стойке, 35% шанс контратаки Духовного Компаньона!"
      },
      stand_crimson_prophet: {
        name: "Багровый Оракул — Дух Прозрения",
        cry: "«НИТЬ СУДЬБЫ РАССЕЧЕНА!»",
        passiveText: "+16% крита, 100% точное чтение врага в PvP, игнор 25% брони!"
      },
      stand_golden_requiem: {
        name: "Сияющий Хранитель — Дух Жизни",
        cry: "«СВЕТ ДУХА, ИСЦЕЛИ И СОКРУШИ!»",
        passiveText: "+20% maxHP, +4% реген HP каждый ход, +12% урона отряда!"
      }
    };
    SL.data.spiritualStands.forEach(function(st) {
      if (rebrand[st.id]) {
        st.name = rebrand[st.id].name;
        st.cry = rebrand[st.id].cry;
        st.passiveText = rebrand[st.id].passiveText;
      }
    });
  }

  // Б) Повышаем сложность получения уникальных SS-навыков и Духовных Компаньонов!
  if (SL.core.standsForms) {
    SL.core.standsForms.PITY_MAX = 35; // Вместо 15 -> 35 Лут-боксов для гаранта!
  }

  // Переопределяем openLootbox: шанс 2% (вместо 6%), гарант 35/35 и доступ к SS-дропу только с B-ранга или Ур.25!
  if (SL.core.repSolo && SL.core.repSolo.openLootbox) {
    SL.core.repSolo.openLootbox = function() {
      var s = SL.core.state.run;
      if (!s) return;
      this.ensureFields(s);
      if (SL.core.standsForms) SL.core.standsForms.ensureFields(s);
      if (s.systemLootboxes <= 0) {
        SL.ui.toast("У тебя нет Лут-боксов Системы! Выполняй Срочные задания.", "warn");
        return;
      }

      s.systemLootboxes -= 1;
      s.lootboxesOpened += 1;

      var rIdx = SL.core.state.getRankIndex(s.rank || "E");
      var eligibleForSS = (rIdx >= 3) || (SL.core.state.getPowerRating() >= 860); // Минимум B-ранг или Мощь 860!

      var hasUnownedMythic = eligibleForSS && SL.data.lootboxMythicSkills && SL.data.spiritualStands && (
        SL.data.lootboxMythicSkills.some(function(sk) { return s.ownedSkills.indexOf(sk.id) === -1; }) ||
        SL.data.spiritualStands.some(function(st) { return s.ownedStands.indexOf(st.id) === -1; })
      );

      if (eligibleForSS) {
        s.lootboxMythicPity = (s.lootboxMythicPity || 0) + 1;
      }

      var pityMax = SL.core.standsForms ? SL.core.standsForms.PITY_MAX : 35;
      var hitPity = hasUnownedMythic && (s.lootboxMythicPity >= pityMax);
      var roll = Math.random();
      var resHtml = "";

      // A) 2% ШАНС (или ГАРАНТ 35/35 при B-ранге / Ур.25+) — МИФИЧЕСКИЙ SS-НАВЫК ИЛИ ДУХОВНЫЙ КОМПАНЬОН!
      if (hasUnownedMythic && (hitPity || roll < 0.02)) {
        s.lootboxMythicPity = 0;
        var drop = SL.core.standsForms.grantRandomLootboxMythic(s);
        if (drop && drop.kind === "stand") {
          var st = drop.item;
          SL.ui.spawnFloatText("👁 ДУХОВНЫЙ КОМПАНЬОН: " + st.name.split(" —")[0] + "!", "#fde047");
          resHtml = '<div class="card card-violet" style="border-color:var(--gold);text-align:center;">' +
            '<div style="font-size:34px;">' + st.ico + '✨</div>' +
            '<b class="txt-gold" style="font-size:16px;">' + (hitPity ? ("ГАРАНТ " + pityMax + "/" + pityMax + " • ") : "") + 'ДУХОВНЫЙ КОМПАНЬОН!</b>' +
            '<div style="font-size:15px;font-weight:900;margin-top:5px;">' + st.name + '</div>' +
            '<div class="txt-dim" style="margin-top:4px;">' + st.passiveText + '</div>' +
            '<div style="font-size:12px;color:#fde68a;margin-top:4px;">Ульта: ' + st.ultName + '</div>' +
          '</div>';
        } else if (drop && drop.kind === "skill") {
          var sk = drop.item;
          SL.ui.spawnFloatText("🌌 SS-НАВЫК: " + sk.name + "!", "#c084fc");
          resHtml = '<div class="card card-violet" style="border-color:#fde047;text-align:center;">' +
            '<div style="font-size:34px;">🌌⚡</div>' +
            '<b class="txt-gold" style="font-size:16px;">' + (hitPity ? ("ГАРАНТ " + pityMax + "/" + pityMax + " • ") : "") + 'МИФИЧЕСКИЙ SS-НАВЫК!</b>' +
            '<div style="font-size:15px;font-weight:900;margin-top:5px;">' + sk.name + '</div>' +
            '<div class="txt-dim" style="margin-top:4px;">' + sk.desc + '</div>' +
          '</div>';
        }
      } else if (roll < 0.24) {
        // B) КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ
        var keyRank = ["E", "D", "C", "B", "A", "S"][Math.min(5, Math.max(0, rIdx + (Math.random() < 0.22 ? 1 : 0)))];
        var keyObj = this.grantSoloKey(s, keyRank, "Лут-бокс Системы");
        resHtml = '<div class="card card-violet" style="text-align:center;">' +
          '<div style="font-size:30px;">🗝✨</div>' +
          '<b class="txt-violet">КЛЮЧ СОЛО-ПОДЗЕМЕЛЬЯ [' + keyRank + ']!</b>' +
          '<div style="margin-top:4px;">' + keyObj.title + '</div>' +
        '</div>';
      } else if (roll < 0.56) {
        // C) КРУПНЫЙ МЕШОК ЗОЛОТА + МАГ. КАМНИ
        var gP = Math.round((85 + rIdx * 95) * (0.9 + Math.random() * 0.4));
        var stP = 4 + rIdx * 2;
        s.gold += gP; s.stones += stP;
        resHtml = '<div class="card" style="border-color:var(--gold);text-align:center;">' +
          '<div style="font-size:30px;">🪙💎</div>' +
          '<b class="txt-gold">СУНДУК СИСТЕМЫ</b>' +
          '<div style="margin-top:4px;">+' + gP + ' 🪙 Золота Системы и +' + stP + ' Маг. камней!</div>' +
        '</div>';
      } else if (roll < 0.80) {
        // D) ЭЛИТНЫЕ ЗЕЛЬЯ И БОЕВЫЕ ГРАНАТЫ
        s.inventory.p_hp_big = (s.inventory.p_hp_big || 0) + 2;
        s.inventory.p_mp_small = (s.inventory.p_mp_small || 0) + 2;
        s.inventory.g_shred = (s.inventory.g_shred || 0) + 1;
        resHtml = '<div class="card" style="border-color:var(--accent);text-align:center;">' +
          '<div style="font-size:30px;">🧪💣</div>' +
          '<b class="txt-accent">АРСЕНАЛ РЕЙДЕРА</b>' +
          '<div style="margin-top:4px;">+2 Бол. зелья HP, +2 Зелья MP и +1 Бомба Разрыва Брони!</div>' +
        '</div>';
      } else {
        // E) КОТЛЕТА ВОН + ОЧКО ХАРАКТЕРИСТИК
        var wP = Math.round((95000 + rIdx * 135000) / 1000) * 1000;
        s.won += wP;
        var spAdd = Math.random() < 0.35 ? 1 : 0;
        if (spAdd) s.statPoints += 1;
        resHtml = '<div class="card" style="border-color:#34d399;text-align:center;">' +
          '<div style="font-size:30px;">💵⚡</div>' +
          '<b class="txt-success">ФОНД ОХОТНИКА</b>' +
          '<div style="margin-top:4px;">+₩' + wP.toLocaleString("ru-RU") + (spAdd ? " и +1 Очко Характеристик!" : "!") + '</div>' +
        '</div>';
      }

      var pityNote = eligibleForSS
        ? ('Шанс SS-навыка / Духовного Компаньона: <b>2%</b> • Гарант: <b>' + s.lootboxMythicPity + '/' + pityMax + '</b>')
        : ('🔒 Уникальные SS-навыки и Духовные Компаньоны открываются с <b>B-ранга</b> или <b>Мощи 860+</b>!');

      SL.core.state.recalcDerived(false);
      SL.core.state.saveRun();
      SL.ui.render();

      SL.ui.openModal(
        '<div class="stack">' +
          '<div class="sys-title"><span class="txt-gold">[ 🎁 ОТКРЫТИЕ ЛУТ-БОКСА СИСТЕМЫ ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
          resHtml +
          '<div class="card txt-dim" style="font-size:11.5px;text-align:center;">' + pityNote + '</div>' +
          (s.systemLootboxes > 0
            ? '<button class="btn btn-gold" onclick="SL.core.repSolo.openLootbox()">🎁 Открыть ещё (осталось ' + s.systemLootboxes + ')</button>'
            : '<button class="btn btn-primary" onclick="SL.ui.closeModal()">Закрыть</button>') +
        '</div>'
      );
    };
  }

  // В) Очистка всех надписей «Стенд / JoJo» на «Духовный Компаньон» во всех экранах!
  function replaceStandTerms(html) {
    if (!html || typeof html !== "string") return html;
    return html
      .replace(/ЗАЛ ДУХОВНЫХ СТЕНДОВ/g, "ЗАЛ ДУХОВНЫХ КОМПАНЬОНОВ")
      .replace(/Зал Духовных Стендов/g, "Зал Духовных Компаньонов")
      .replace(/Зал Стендов/g, "Зал Компаньонов")
      .replace(/ДУХОВНЫЙ НАПАРНИК \(СТЕНД/g, "ДУХОВНЫЙ КОМПАНЬОН (АСТРАЛ")
      .replace(/Духовные Стенды \(JoJo-стиль\)/g, "Духовные Компаньоны (Астрал)")
      .replace(/Духовных Стендов/g, "Духовных Компаньонов")
      .replace(/Духовный Стенд/g, "Духовный Компаньон")
      .replace(/Слот Стенда/g, "Слот Духовного Компаньона")
      .replace(/СТЕНД:/g, "ДУХ:")
      .replace(/Стенд:/g, "Дух:")
      .replace(/Ульта Стенда/g, "Ульта Компаньона")
      .replace(/Навыки и Стенды/g, "Навыки и Духи")
      .replace(/⏳ Стенд/g, "⏳ Дух")
      .replace(/Стенды/g, "Духовные Компаньоны")
      .replace(/Стенда/g, "Духовного Компаньона")
      .replace(/Стенд/g, "Духовный Компаньон");
  }

  // Обёртка openModal чтобы Зал Стендов сразу открывался как Зал Духовных Компаньонов!
  var origOpenM90 = SL.ui.openModal;
  SL.ui.openModal = function(html) {
    return origOpenM90.call(this, replaceStandTerms(html));
  };

  // Обёртка viewProfile: чистим слово «Стенд» + добавляем интерактивную кнопку Кармы!
  var origProf90 = SL.ui.viewProfile;
  SL.ui.viewProfile = function() {
    var html = replaceStandTerms(origProf90.call(this));
    var s = SL.core.state.run;
    if (s) {
      var kBtn = SL.core.karmaUI.renderKarmaButton(s);
      var kPos = html.indexOf('<div class="profile-kpi-grid">');
      if (kPos !== -1) {
        html = html.slice(0, kPos) + kBtn + html.slice(kPos);
      } else {
        var mPos = html.indexOf('<div class="main-content"');
        if (mPos !== -1) {
          var te = html.indexOf('>', mPos);
          html = html.slice(0, te + 1) + kBtn + html.slice(te + 1);
        }
      }
    }
    return html;
  };

  var origTabSk90 = SL.ui.tabSkills;
  SL.ui.tabSkills = function() {
    return replaceStandTerms(origTabSk90.call(this));
  };

  var origViewC90 = SL.ui.viewCombat;
  SL.ui.viewCombat = function() {
    return replaceStandTerms(origViewC90.call(this));
  };

  // ==========================================
  // 3. 100% ФИКС 7-Й ВКЛАДКИ «⚖️ ПУТЬ» В НИЖНЕЙ НАВИГАЦИИ (БЕЗ ПУСТОГО МЕСТА ПОСЛЕ «МИР»!)
  // ==========================================
  function ensureEmpireNavInHtml(html, isEmp) {
    if (!html || html.indexOf('data-sl-empire-nav="1"') !== -1) return html;
    // Если уже вставлено старым способом (SL.ui.goTab('empire')), просто помечаем и выходим
    if (html.indexOf("goTab('empire')") !== -1 || html.indexOf('goTab("empire")') !== -1) return html;

    var navStart = html.indexOf('<nav class="bottom-nav"');
    if (navStart === -1) navStart = html.indexOf('<div class="bottom-nav"');
    if (navStart === -1) return html;

    var empBtn = '<button class="nav-btn ' + (isEmp ? "active" : "") + '" data-sl-empire-nav="1" onclick="SL.ui.goTab(\'empire\')"><span class="nav-ico">⚖️</span><span>Путь</span></button>';

    // Ищем 3-й закрывающий </button> внутри .bottom-nav (после Сеул, Дела, Врата!)
    var searchPos = navStart;
    var found3 = -1;
    for (var k = 0; k < 3; k++) {
      var p = html.indexOf('</button>', searchPos);
      if (p === -1) break;
      found3 = p + 9;
      searchPos = found3;
    }

    if (found3 !== -1) {
      return html.slice(0, found3) + empBtn + html.slice(found3);
    }
    return html;
  }

  var origViewMain90 = SL.ui.viewMain;
  SL.ui.viewMain = function() {
    var isEmp = (SL.core.state.tab === "empire");
    var html = origViewMain90.call(this);
    html = ensureEmpireNavInHtml(html, isEmp);
    return html;
  };

  // ==========================================
  // 4. ПЕРЕНОС КНОПОК В СЕУЛЕ (КАЗИНО/КЛУБ, ГАЗЕТА И Т.Д.) СТРОГО ПОД БЛОК ЕДЫ!
  //    + ИНТЕРАКТИВНАЯ КНОПКА КАРМЫ В СЕУЛЕ
  // ==========================================
  var origTabCity90 = SL.ui.tabCity;
  SL.ui.tabCity = function() {
    var html = origTabCity90.call(this);
    var s = SL.core.state.run;
    if (!s) return html;

    // 1. Вырезаем кнопку «🎰 Клуб и Мини-Игры Сеула» и «📰 Вестник Сеула» с их старых мест, чтобы поставить строго ПОД Еду!
    var extracted = [];
    var patterns = [
      /<button[^>]*onclick="SL\.core\.minigames\.openHubModal\(\)"[^>]*>[\s\S]*?<\/button>/i,
      /<button[^>]*onclick="SL\.core\.seoulLife\.openNewspaperModal\(\)"[^>]*>[\s\S]*?<\/button>/i
    ];
    patterns.forEach(function(rx) {
      var m = html.match(rx);
      if (m && m[0]) {
        extracted.push(m[0]);
        html = html.replace(m[0], "");
      }
    });

    // 2. Вставляем их + Интерактивную кнопку статуса Кармы сразу ПОСЛЕ блока .food-jump-box!
    var extraBlock = '<div class="city-after-food-stack">' +
      extracted.join("") +
      SL.core.karmaUI.renderKarmaButton(s) +
    '</div>';

    var foodStart = html.indexOf('<div class="food-jump-box');
    if (foodStart !== -1) {
      // Ищем закрывающий </div> для .food-jump-box (учитываем вложенные div!)
      var depth = 0, pos = foodStart, endPos = -1;
      var tagRe = /<\/?div\b[^>]*>/gi;
      tagRe.lastIndex = foodStart;
      var tm;
      while ((tm = tagRe.exec(html)) !== null) {
        if (tm[0].indexOf("</") === 0) depth -= 1;
        else depth += 1;
        if (depth === 0) {
          endPos = tm.index + tm[0].length;
          break;
        }
      }
      if (endPos !== -1) {
        html = html.slice(0, endPos) + extraBlock + html.slice(endPos);
      } else {
        html += extraBlock;
      }
    } else {
      html += extraBlock;
    }

    return html;
  };

  // ==========================================
  // 5. DOM-СТРАХОВКА В SL.ui.render (7-я вкладка «⚖️ Путь» + клик по Карме в HUD)
  // ==========================================
  var origRender90 = SL.ui.render;
  SL.ui.render = function() {
    origRender90.call(this);
    if (SL.core.combat3 && SL.core.combat3._capturing) return;
    var s = SL.core.state.run;
    if (!s) return;

    // Гарантируем, что в .bottom-nav ровно 7 кнопок (вставляем ⚖️ Путь после 3-й кнопки, если вдруг её нет!)
    var nav = document.querySelector(".bottom-nav");
    if (nav) {
      var btns = nav.querySelectorAll(".nav-btn");
      var hasEmp = false;
      for (var i = 0; i < btns.length; i++) {
        var oc = btns[i].getAttribute("onclick") || "";
        if (oc.indexOf("empire") !== -1 || btns[i].dataset.slEmpireNav === "1") {
          hasEmp = true;
          if (SL.core.state.tab === "empire") btns[i].classList.add("active");
        } else if (SL.core.state.tab === "empire") {
          btns[i].classList.remove("active");
        }
      }
      if (!hasEmp && btns.length >= 3) {
        var empEl = document.createElement("button");
        empEl.className = "nav-btn" + (SL.core.state.tab === "empire" ? " active" : "");
        empEl.dataset.slEmpireNav = "1";
        empEl.innerHTML = '<span class="nav-ico">⚖️</span><span>Путь</span>';
        empEl.onclick = function() { SL.ui.goTab("empire"); };
        if (btns[2].nextSibling) nav.insertBefore(empEl, btns[2].nextSibling);
        else nav.appendChild(empEl);
      }
      // Переприменяем красные точки индикаторов
      if (SL.core.nav2 && SL.core.nav2.applyBottomNavBadges) {
        SL.core.nav2.applyBottomNavBadges(s);
      }
    }

    // Обновляем упоминания «Стенды» в аудио-треках (для Jukebox)
    if (SL.core.audio && SL.core.audio.TRACKS && SL.core.audio.TRACKS.skills) {
      SL.core.audio.TRACKS.skills.name = "Архив Системы (Навыки и Духи)";
    }
  };

  // Обновление версии на Титульном экране до v0.9.0!
  var origViewTitle90 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle90.call(this).replace(
      /v0\.\d+\.\d+[^<"]*/,
      "v0.9.0 • Фикс Навигации 7/7, Интерактивная Карма, Духовные Компаньоны и SS-баланс"
    );
  };
})();
