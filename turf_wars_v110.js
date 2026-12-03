window.SL = window.SL || { data: {}, core: {}, ui: {} };

// ==========================================
// МАСШТАБНОЕ ОБНОВЛЕНИЕ ВОЙНЫ БАНД — ЭТАПЫ 1 И 2 (v1.1.0):
//
// ЭТАП 1 (ФУНДАМЕНТ):
// 1. ЖЁСТКИЙ ВЫБОР СТОРОНЫ: нельзя иметь Бизнес и Банду одновременно!
//    - Есть бизнес -> нельзя создать банду (пока не продашь бизнесы).
//    - Есть банда -> нельзя купить бизнес (пока не распустишь банду).
//    - В банде появилась кнопка «🏳️ Распустить банду» для смены пути.
// 2. БАЛАНС ТРЕНИРОВОК В СЕУЛЕ (против абуза «Зал -> Сон -> Зал»):
//    - Лимит: 2 полноценные тренировки в день.
//    - Потолок характеристик в зале по рангу игрока (E:20, D:35, C:55, B:85, A:130, S:200).
//      Чтобы расти выше потолка — нужно закрывать Врата и поднимать ранг!
//    - Каждая тренировка даёт боевой бафф «🔥 Разогрев зала» (+10% урона на 2 дня)!
//
// ЭТАП 2 (КАРТА СЕУЛА 24 РАЙОНА + 20 УНИКАЛЬНЫХ БАНД):
// 3. БОЛЬШАЯ ИНТЕРАКТИВНАЯ КАРТА СЕУЛА (660×410 с рекой Хан, 5 мостами и дорогами):
//    - 24 района: 8 Бедных (Ур.1-3), 9 Средних (Ур.4-7), 7 Богатых (Ур.8-10).
//    - 20 уникальных банд со своими цветами, эмблемами, описаниями, уровнями 1-10
//      и составами 14–38 бойцов (20+ у всех средних и элитных банд).
//    - Привязка к Двум Великим Кланам (Чёрный Дракон Хангана vs Неоновый Синдикат Каннама).
//    - Банду НЕЛЬЗЯ уничтожить напрямую — ТОЛЬКО захватив все её районы!
// ==========================================
if (SL.core && SL.core.state) {
  SL.core.state.VERSION = "1.1.0";
}

// ==========================================
// 1. БАЗА 20 УНИКАЛЬНЫХ БАНД СЕУЛА И 24 РАЙОНОВ КАРТЫ
// ==========================================
window.SL.data.seoulGangs20 = [
  // --- 6 МЕЛКИХ БАНД (БЕДНЫЕ РАЙОНЫ, Ур. 1–3) ---
  { id: "g_rats",      lv: 1, members: 14, color: "#94a3b8", ico: "🐀", clan: null,        name: "Крысы Куро",               leader: "Ким «Хвост» Чхоль",  desc: "Мелкая шайка промзоны Куро. Промышляет скупкой осколков и грабежами одиночек у E-Врат." },
  { id: "g_rust",      lv: 2, members: 16, color: "#a16207", ico: "🔧", clan: null,        name: "Ржавые Клыки",             leader: "Пак «Ключ» До Ман",  desc: "Банда авторазборщиков Кымчхона. Держат старые склады и подпольный ремонт." },
  { id: "g_sillim",    lv: 2, members: 18, color: "#78716c", ico: "🔪", clan: null,        name: "Бродяги Силлима",          leader: "Чо «Нож» Бён Су",    desc: "Отчаянные уличные головорезы из трущоб у гор. Берутся за любую грязную работу." },
  { id: "g_rail",      lv: 3, members: 20, color: "#b45309", ico: "🚆", clan: null,        name: "Рельсовые Псы",            leader: "Сон «Шпала» Гун",    desc: "Контролируют вокзальные пути Ёндынпо и нелегальный провоз кристаллов маны." },
  { id: "g_north",     lv: 3, members: 20, color: "#64748b", ico: "🐺", clan: null,        name: "Северные Шакалы",          leader: "Хан «Клык» Джи Хо",  desc: "Стая из Тобона и Канбука. Агрессивно прощупывают слабых соседей на севере." },
  { id: "g_fog",       lv: 3, members: 21, color: "#6366f1", ico: "🌫️", clan: null,        name: "Туман Ынпхёна",            leader: "Ли «Дым» Сон У",     desc: "Карманники и разведчики старых переулков северо-запада Сеула." },

  // --- 8 КРУПНЫХ СРЕДНИХ БАНД (СРЕДНИЕ РАЙОНЫ, Ур. 4–7, 22–27 бойцов) ---
  { id: "g_neon_h",    lv: 4, members: 22, color: "#ec4899", ico: "⚡", clan: "clan_fox",   name: "Неон Хондэ",               leader: "Юн «Бит» Ми Рэ",     desc: "Стильная молодёжная банда ночных клубов Хондэ. Держат подпольные бои и тотализатор." },
  { id: "g_dock",      lv: 5, members: 24, color: "#0284c7", ico: "⚓", clan: "clan_dragon",name: "Докеры Мапхо",             leader: "Кан «Якорь» Тхэ Су", desc: "Суровые портовые бойцы Хангана. Привозят контрабанду и платят дань Чёрному Дракону." },
  { id: "g_viper",     lv: 5, members: 24, color: "#16a34a", ico: "🐍", clan: null,        name: "Гадюки Итхэвона",          leader: "Виктор «Яд» Пак",    desc: "Интернациональная банда Итхэвона. Торгуют ядами, сыворотками и нелегальными ключами." },
  { id: "g_iron_y",    lv: 6, members: 25, color: "#dc2626", ico: "⛓️", clan: "clan_dragon",name: "Железный Йонсан",          leader: "О «Цепь» Мин Хёк",   desc: "Бронированные штурмовики центрального вокзала. Ударный кулак северного альянса." },
  { id: "g_forge",     lv: 6, members: 25, color: "#ea580c", ico: "🔥", clan: null,        name: "Кузнецы Сонсу",            leader: "Чхве «Молот» Сок",   desc: "Независимые оружейники Сонсу. Куют нелегальные клинки и продают гранаты всем сторонам." },
  { id: "g_owl",       lv: 6, members: 26, color: "#7c3aed", ico: "🦉", clan: "clan_fox",   name: "Ночные Совы Кондэ",        leader: "Пэк «Филин» Хён",    desc: "Хитрые ассасины и хакеры востока. Работают разведкой на Неоновый Синдикат." },
  { id: "g_silk",      lv: 7, members: 27, color: "#e11d48", ico: "🏮", clan: "clan_dragon",name: "Красные Фонари",           leader: "Мадам Чон Хва",      desc: "Старая триада ночных рынков Тондэмуна. Богатые, безжалостные и верные традициям." },
  { id: "g_east",      lv: 7, members: 26, color: "#0d9488", ico: "🦅", clan: "clan_fox",   name: "Ястребы Кандона",          leader: "Со «Коготь» Джин",   desc: "Быстрые рейдеры восточных трасс. Перехватывают фуры гильдий на подъезде к Сеулу." },

  // --- 6 ЭЛИТНЫХ СИНДИКАТОВ (БОГАТЫЕ РАЙОНЫ, Ур. 8–10, 30–38 бойцов) ---
  { id: "g_lotus",     lv: 8, members: 30, color: "#be123c", ico: "🪷", clan: "clan_dragon",name: "Алый Лотос Чонно",         leader: "Мастер Чхве Гван",   desc: "Элитные подпольные мечники старого центра. Хранители кодекса Чёрного Дракона." },
  { id: "g_bank",      lv: 8, members: 30, color: "#0369a1", ico: "🏦", clan: "clan_fox",   name: "Акулы Ёыйдо",              leader: "Ан «Вексель» До Юн", desc: "Финансовые хищники острова банков. Отмывают миллиарды Вон для теневого рынка." },
  { id: "g_crown",     lv: 9, members: 32, color: "#d97706", ico: "💎", clan: "clan_fox",   name: "Бриллианты Чхондама",      leader: "Ким «Карат» Со Ра",  desc: "Аристократия подполья. Контролируют подпольные аукционы артефактов S-ранга." },
  { id: "g_titan",     lv: 9, members: 34, color: "#4f46e5", ico: "🗿", clan: null,        name: "Титаны Чамсиля",           leader: "Ли «Колосс» Ган",    desc: "Могущественная независимая армия небоскрёбов Сонпха. Не подчиняются даже Кланам." },
  { id: "g_dragon_hq", lv:10, members: 38, color: "#f43f5e", ico: "🐉", clan: "clan_dragon",name: "Чёрный Дракон (Штаб)",     leader: "Патриарх Хван Тхэ",  desc: "ГЛАВНОЕ ЯДРО КЛАНА «ЧЁРНЫЙ ДРАКОН ХАНГАНА». Подпольные S-охотники севера Сеула." },
  { id: "g_fox_hq",    lv:10, members: 38, color: "#f59e0b", ico: "🦊", clan: "clan_fox",   name: "Золотые Лисы (Штаб)",      leader: "Архитектор «Ноль»",  desc: "ГЛАВНОЕ ЯДРО КЛАНА «НЕОНОВЫЙ СИНДИКАТ КАННАМА». Владыки южного берега и казино." }
];

// 2 ВЕЛИКИХ ПОДПОЛЬНЫХ КЛАНА (основа для Этапа 2 + полная дипломатия в Этапе 4)
window.SL.data.greatClans = {
  clan_dragon: { id: "clan_dragon", ico: "🐉", name: "Клан «Чёрный Дракон Хангана»", color: "#f43f5e", side: "Север (Канбук)", enemy: "clan_fox" },
  clan_fox:    { id: "clan_fox",    ico: "🦊", name: "Клан «Неоновый Синдикат Каннама»", color: "#f59e0b", side: "Юг (Каннам)", enemy: "clan_dragon" }
};

// 24 РЕАЛИСТИЧНЫХ РАЙОНА СЕУЛА (660×410): БЕДНЫЕ (8), СРЕДНИЕ (9), БОГАТЫЕ (7)
window.SL.data.seoulDistricts24 = [
  // === СЕВЕРНЫЙ БЕРЕГ ХАНГАНА (КАНБУК) ===
  { id: "d_eunpyeong",   name: "Ынпхён",      tier: "poor", x: 105, y: 78,  income: 52000,  startOwner: "g_fog",       adj: ["d_gangbuk", "d_hongdae", "d_pyeongchang"] },
  { id: "d_gangbuk",     name: "Канбук",      tier: "poor", x: 245, y: 55,  income: 56000,  startOwner: "g_north",     adj: ["d_eunpyeong", "d_dobong", "d_pyeongchang", "d_jongno"] },
  { id: "d_dobong",      name: "Тобон",       tier: "poor", x: 405, y: 52,  income: 50000,  startOwner: "g_north",     adj: ["d_gangbuk", "d_jungnang", "d_dongdaemun"] },
  { id: "d_jungnang",    name: "Чуннан",      tier: "poor", x: 555, y: 82,  income: 58000,  startOwner: "g_east",      adj: ["d_dobong", "d_dongdaemun", "d_kondae"] },

  { id: "d_pyeongchang", name: "Пхёнчхан",    tier: "rich", x: 215, y: 122, income: 390000, startOwner: "g_dragon_hq", adj: ["d_eunpyeong", "d_gangbuk", "d_jongno", "d_hongdae"] },
  { id: "d_jongno",      name: "Чонно",       tier: "mid",  x: 325, y: 128, income: 210000, startOwner: "g_lotus",     adj: ["d_gangbuk", "d_pyeongchang", "d_dongdaemun", "d_itaewon", "d_yongsan"] },
  { id: "d_dongdaemun",  name: "Тондэмун",    tier: "mid",  x: 455, y: 125, income: 195000, startOwner: "g_silk",      adj: ["d_dobong", "d_jungnang", "d_jongno", "d_seongsu", "d_kondae"] },

  { id: "d_hongdae",     name: "Хондэ",       tier: "mid",  x: 112, y: 162, income: 165000, startOwner: "g_neon_h",    adj: ["d_eunpyeong", "d_pyeongchang", "d_mapo", "d_yongsan"] },
  { id: "d_mapo",        name: "Мапхо",       tier: "mid",  x: 175, y: 204, income: 175000, startOwner: "g_dock",      adj: ["d_hongdae", "d_yongsan", "d_yeouido", "d_yeongdeungpo"] },
  { id: "d_yongsan",     name: "Йонсан",      tier: "mid",  x: 278, y: 196, income: 185000, startOwner: "g_iron_y",    adj: ["d_hongdae", "d_mapo", "d_jongno", "d_itaewon", "d_yeouido", "d_seocho"] },
  { id: "d_itaewon",     name: "Итхэвон",     tier: "mid",  x: 370, y: 190, income: 190000, startOwner: "g_viper",     adj: ["d_jongno", "d_yongsan", "d_seongsu", "d_apgujeong"] },
  { id: "d_seongsu",     name: "Сонсу",       tier: "mid",  x: 472, y: 194, income: 205000, startOwner: "g_forge",     adj: ["d_dongdaemun", "d_itaewon", "d_kondae", "d_cheongdam"] },
  { id: "d_kondae",      name: "Кондэ",       tier: "mid",  x: 568, y: 176, income: 180000, startOwner: "g_owl",       adj: ["d_jungnang", "d_dongdaemun", "d_seongsu", "d_gangdong", "d_jamsil"] },

  // === ОСТРОВ ПОСРЕДИ РЕКИ ХАН ===
  { id: "d_yeouido",     name: "Ёыйдо",       tier: "rich", x: 208, y: 266, income: 380000, startOwner: "g_bank",      adj: ["d_mapo", "d_yongsan", "d_yeongdeungpo", "d_seocho"] },

  // === ЮЖНЫЙ БЕРЕГ ХАНГАНА (КАННАМ И ЮГО-ЗАПАД) ===
  { id: "d_yeongdeungpo",name: "Ёндынпо",     tier: "poor", x: 112, y: 274, income: 68000,  startOwner: "g_rail",      adj: ["d_mapo", "d_yeouido", "d_guro", "d_sillim"] },
  { id: "d_guro",        name: "Куро",        tier: "poor", x: 64,  y: 342, income: 45000,  startOwner: "g_rats",      adj: ["d_yeongdeungpo", "d_geumcheon", "d_sillim"] },
  { id: "d_geumcheon",   name: "Кымчхон",     tier: "poor", x: 135, y: 378, income: 48000,  startOwner: "g_rust",      adj: ["d_guro", "d_sillim"] },
  { id: "d_sillim",      name: "Силлим",      tier: "poor", x: 222, y: 356, income: 62000,  startOwner: "g_sillim",    adj: ["d_yeongdeungpo", "d_guro", "d_geumcheon", "d_seocho"] },

  { id: "d_seocho",      name: "Сочхо",       tier: "rich", x: 312, y: 332, income: 360000, startOwner: "g_bank",      adj: ["d_yongsan", "d_yeouido", "d_sillim", "d_apgujeong", "d_gangnam"] },
  { id: "d_apgujeong",   name: "Апкучжон",    tier: "rich", x: 386, y: 268, income: 440000, startOwner: "g_fox_hq",    adj: ["d_itaewon", "d_seocho", "d_gangnam", "d_cheongdam"] },
  { id: "d_gangnam",     name: "Каннам",      tier: "rich", x: 422, y: 346, income: 620000, startOwner: "g_fox_hq",    adj: ["d_seocho", "d_apgujeong", "d_cheongdam", "d_jamsil"] },
  { id: "d_cheongdam",   name: "Чхондам",     tier: "rich", x: 482, y: 266, income: 480000, startOwner: "g_crown",     adj: ["d_seongsu", "d_apgujeong", "d_gangnam", "d_jamsil"] },
  { id: "d_jamsil",      name: "Чамсиль",     tier: "rich", x: 552, y: 326, income: 460000, startOwner: "g_titan",     adj: ["d_kondae", "d_gangnam", "d_cheongdam", "d_gangdong"] },
  { id: "d_gangdong",    name: "Кандон",      tier: "mid",  x: 616, y: 256, income: 170000, startOwner: "g_east",      adj: ["d_kondae", "d_jamsil"] }
];

// ==========================================
// 2. ЭТАП 1: БАЛАНС ТРЕНИРОВОК + ЗАПРЕТ «БИЗНЕС + БАНДА» (SL.core.pathTrain110)
// ==========================================
SL.core.pathTrain110 = {
  DAILY_TRAIN_LIMIT: 2,
  RANK_STAT_CAP: { "E": 20, "D": 35, "C": 55, "B": 85, "A": 130, "S": 200, "S+": 260, "SS": 320 },

  ensureFields: function(s) {
    if (!s) return;
    if (!s.trainState || typeof s.trainState !== "object") {
      s.trainState = { day: s.day || 1, countToday: 0, buffDays: 0 };
    }
    if (s.trainState.day !== s.day) {
      s.trainState.day = s.day;
      s.trainState.countToday = 0;
    }
  },

  getStatCapForRank: function(rank) {
    return this.RANK_STAT_CAP[String(rank || "E").toUpperCase()] || 20;
  },

  hasBusiness: function(s) {
    return !!(s && s.empire && Array.isArray(s.empire.businesses) && s.empire.businesses.length > 0);
  },

  hasGang: function(s) {
    return !!(s && s.gangState && s.gangState.created);
  },

  // Проверка и запись тренировки (лимит 2/день + потолок ранга + бафф +10% урона на 2 дня!)
  checkAndRegisterTrain: function(s, statHint) {
    if (!s) return { ok: false };
    this.ensureFields(s);
    var ts = s.trainState;
    if (ts.countToday >= this.DAILY_TRAIN_LIMIT) {
      SL.ui.toast("🏋️ Лимит зала: максимум 2 тренировки в день (перетренированность)! Приходи завтра.", "warn");
      return { ok: false };
    }

    var cap = this.getStatCapForRank(s.rank || "E");
    var statHitCap = false;
    if (statHint && s.stats && typeof s.stats[statHint] === "number" && s.stats[statHint] >= cap) {
      statHitCap = true;
    }

    // Сохраняем статы ДО тренировки, чтобы не дать обойти потолок ранга в зале!
    var snapStats = Object.assign({}, s.stats || {});
    return { ok: true, cap: cap, statHitCap: statHitCap, snapStats: snapStats };
  },

  finalizeTrain: function(s, checkRes) {
    if (!s || !checkRes || !checkRes.ok) return;
    this.ensureFields(s);
    var ts = s.trainState;
    ts.countToday += 1;
    ts.buffDays = 2; // +10% урона в бою на 2 дня!

    // Ограничиваем рост стата потолком текущего ранга
    var cap = checkRes.cap;
    var cappedList = [];
    if (s.stats && checkRes.snapStats) {
      ["str", "agi", "vit", "int", "per"].forEach(function(k) {
        if (s.stats[k] > checkRes.snapStats[k] && s.stats[k] > cap) {
          s.stats[k] = Math.max(checkRes.snapStats[k], cap);
          cappedList.push(k.toUpperCase());
        }
      });
    }

    if (cappedList.length > 0) {
      SL.core.state.recalcDerived(false);
      SL.ui.toast("🏋️ Потолок зала для " + (s.rank || "E") + "-ранга (" + cap + ")! Подними ранг во Вратах! Но ты получил бафф 🔥 +10% урона на 2 дня!", "gold");
    } else {
      SL.ui.toast("🔥 Разогрев зала: +10% урона в бою на 2 дня (" + ts.countToday + "/2 трен. сегодня)!", "gold");
    }
    SL.core.state.saveRun();
  },

  // === РОСПУСК БАНДЫ (чтобы можно было честно перейти в Бизнес!) ===
  openDisbandGangModal: function() {
    var s = SL.core.state.run;
    if (!s || !this.hasGang(s)) return;
    var g = s.gangState;
    SL.ui.openModal(
      '<div class="stack">' +
        '<div class="sys-title"><span class="txt-danger">[ 🏳️ РАСПУСТИТЬ БАНДУ? ]</span><button class="btn-ghost" style="border:none;cursor:pointer;" onclick="SL.ui.closeModal()">✕</button></div>' +
        '<div class="card card-danger">' +
          '<b>Ты собираешься распустить «' + (g.name || "Банду") + '»!</b>' +
          '<div class="txt-dim" style="margin-top:5px;font-size:12px;">Нельзя владеть бизнесом и бандой одновременно. После роспуска ты потеряешь все захваченные районы и боевиков, но сможешь легально строить <b>Бизнес-Империю</b>! Твои Воны и Золото останутся при тебе.</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<button class="btn btn-ghost" onclick="SL.ui.closeModal()">Отмена</button>' +
          '<button class="btn btn-danger" onclick="SL.core.pathTrain110.confirmDisbandGang()">🏳️ Распустить банду</button>' +
        '</div>' +
      '</div>'
    );
  },

  confirmDisbandGang: function() {
    var s = SL.core.state.run;
    if (!s || !s.gangState) return;
    var oldName = s.gangState.name || "Банда";
    s.gangState.created = false;
    s.gangState.fighters = 0;
    s.gangState.namedMembers = [];
    s.gangState.activeWar = null;
    s.gangState.activeCrackdown = null;
    if (s.gangState.districts) {
      Object.keys(s.gangState.districts).forEach(function(k) {
        if (s.gangState.districts[k]) s.gangState.districts[k].owned = false;
      });
    }
    // На 24-районной карте возвращаем районы игрока обратно соседним бандам
    if (s.seoulMap24 && s.seoulMap24.owners) {
      SL.data.seoulDistricts24.forEach(function(d) {
        if (s.seoulMap24.owners[d.id] === "player") {
          s.seoulMap24.owners[d.id] = d.startOwner;
        }
      });
    }
    SL.ui.closeModal();
    if (SL.core.empire) SL.core.empire._view = "split";
    SL.core.state.addLog("warn", "🏳️ Банда «" + oldName + "» распущена. Теперь ты свободен и можешь открыть легальный Бизнес!");
    SL.ui.toast("🏳️ Банда распущена — путь Бизнеса открыт!", "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  }
};

// ==========================================
// 3. ЭТАП 2: ЯДРО 24-РАЙОННОЙ КАРТЫ СЕУЛА И 20 БАНД (SL.core.seoulMap)
// ==========================================
SL.core.seoulMap = {
  _filter: "all",     // "all" | "poor" | "mid" | "rich" | "gangs20"
  _selectedDist: "d_guro",

  ensureFields: function(s) {
    if (!s) return;
    if (!s.seoulMap24 || typeof s.seoulMap24 !== "object") {
      var owners = {};
      var defense = {};
      SL.data.seoulDistricts24.forEach(function(d) {
        owners[d.id] = d.startOwner;
        var gDef = SL.core.seoulMap.getGangById(d.startOwner);
        defense[d.id] = gDef ? (40 + gDef.lv * 12) : 50;
      });
      s.seoulMap24 = {
        owners: owners,         // { distId: gangId | "player" }
        defense: defense,       // { distId: 0..200 }
        gangStats: {},          // { gangId: { members, level, wins, losses } }
        lastWarFeed: [],        // Фронтовые сводки карты
        totalCapturedByPlayer: 0
      };
    }
    var m = s.seoulMap24;
    if (!m.owners) m.owners = {};
    if (!m.defense) m.defense = {};
    if (!m.gangStats) m.gangStats = {};
    if (!Array.isArray(m.lastWarFeed)) m.lastWarFeed = [];

    SL.data.seoulDistricts24.forEach(function(d) {
      if (!m.owners[d.id]) m.owners[d.id] = d.startOwner;
      if (typeof m.defense[d.id] !== "number") m.defense[d.id] = 60;
    });

    SL.data.seoulGangs20.forEach(function(g) {
      if (!m.gangStats[g.id]) {
        m.gangStats[g.id] = { members: g.members, level: g.lv, wins: 0, losses: 0 };
      }
    });
  },

  getGangById: function(id) {
    if (!id) return null;
    if (id === "player") {
      var s = SL.core.state.run;
      var gName = (s && s.gangState && s.gangState.name) ? s.gangState.name : "Твоя банда";
      var gLv = (s && s.gangState && s.gangState.level) ? s.gangState.level : 1;
      var gMem = (s && s.gangState) ? ((s.gangState.fighters || 0) + (s.gangState.namedMembers ? s.gangState.namedMembers.length : 0)) : 4;
      return { id: "player", lv: gLv, members: gMem, color: "#a855f7", ico: "👑", clan: null, name: gName, leader: s ? s.name : "Ты", desc: "Твой преступный синдикат в Сеуле." };
    }
    return (SL.data.seoulGangs20 || []).find(function(x) { return x.id === id; }) || null;
  },

  getDistrictById: function(id) {
    return (SL.data.seoulDistricts24 || []).find(function(x) { return x.id === id; }) || null;
  },

  getGangDistricts: function(s, gangId) {
    this.ensureFields(s);
    var own = s.seoulMap24.owners;
    return SL.data.seoulDistricts24.filter(function(d) { return own[d.id] === gangId; });
  },

  getPlayerDistrictCount: function(s) {
    return this.getGangDistricts(s, "player").length;
  },

  // Можно ли атаковать район (если 0 своих районов -> любой Бедный район; иначе -> любой соседствующий с твоими!)
  canPlayerAttackDistrict: function(s, distId) {
    this.ensureFields(s);
    var d = this.getDistrictById(distId);
    if (!d) return { ok: false, reason: "Район не найден" };
    if (s.seoulMap24.owners[distId] === "player") return { ok: false, reason: "Уже под твоим контролем" };

    var myDists = this.getGangDistricts(s, "player");
    if (myDists.length === 0) {
      if (d.tier !== "poor") return { ok: false, reason: "Первый плацдарм можно захватить только в Бедном районе!" };
      return { ok: true };
    }

    var myIds = myDists.map(function(x) { return x.id; });
    var touches = (d.adj || []).some(function(nb) { return myIds.indexOf(nb) !== -1; });
    if (!touches) return { ok: false, reason: "Район не граничит с твоими территориями — двигайся по дорогам и мостам!" };
    return { ok: true };
  },

  // Суммарный ежедневный доход со всех захваченных на 24-районной карте территорий
  calcDailyMapIncome: function(s) {
    if (!s || !s.gangState || !s.gangState.created) return 0;
    this.ensureFields(s);
    var myDists = this.getGangDistricts(s, "player");
    if (!myDists.length) return 0;
    var raw = myDists.reduce(function(acc, d) { return acc + (d.income || 50000); }, 0);
    var cfg = (SL.core.gangsV2 && SL.core.gangsV2.getLevelCfg) ? SL.core.gangsV2.getLevelCfg(s.gangState.level || 1) : { incPct: 0 };
    var npcPct = (s.gangState.namedMembers ? s.gangState.namedMembers.length : 0) * 8;
    return Math.round(raw * (1 + (cfg.incPct + npcPct) / 100));
  },

  // === ШТУРМ РАЙОНА НА 24-РАЙОННОЙ КАРТЕ СЕУЛА ===
  attackDistrict: function(distId) {
    var s = SL.core.state.run;
    if (!s || !s.gangState || !s.gangState.created) return;
    if (SL.core.stability97 && SL.core.stability97.guardPrisonBlock("Война за территории")) return;
    this.ensureFields(s);

    // Проверка взаимоисключения (если в старом сейве остался бизнес)
    if (SL.core.pathTrain110.hasBusiness(s)) {
      SL.ui.toast("🚫 Сначала продай свои бизнесы (нельзя иметь бизнес и банду одновременно)!", "danger");
      return;
    }

    // Проверка 15-дневного КД захватов из v1.0.0
    if (SL.core.balance100) {
      var cd = SL.core.balance100.getCaptureCooldownLeft(s);
      if (cd > 0) {
        SL.ui.toast("⏳ Захватывать район или гильдию можно 1 раз в 15 дней! Осталось: " + cd + " дн.", "danger");
        return;
      }
    }

    var chk = this.canPlayerAttackDistrict(s, distId);
    if (!chk.ok) { SL.ui.toast("🚫 " + chk.reason, "warn"); return; }

    var d = this.getDistrictById(distId);
    var ownerId = s.seoulMap24.owners[distId];
    var owner = this.getGangById(ownerId);
    var lv = owner ? owner.lv : 2;
    var gSt = s.seoulMap24.gangStats[ownerId] || { members: owner ? owner.members : 16, level: lv };
    var rankByLv = ["E", "E", "D", "D", "C", "C", "B", "B", "A", "S", "S"][Math.min(10, lv)];
    var hpScale = [0, 520, 920, 1550, 2900, 4800, 7400, 11500, 18500, 29000, 44000][Math.min(10, lv)];
    var atkScale = [0, 34, 52, 78, 125, 185, 260, 360, 520, 740, 1020][Math.min(10, lv)];

    var squad = (SL.core.gangs && SL.core.gangs.buildGangBattleSquad) ? SL.core.gangs.buildGangBattleSquad(s) : [];
    var isLastDist = this.getGangDistricts(s, ownerId).length <= 1;

    s.currentGate = {
      id: "seoul_turf_" + distId + "_" + Date.now(), isGangWar: false, isSeoulMapWar: true, isCrisis: true,
      rank: rankByLv, district: "🗺️ Штурм: " + d.name + " vs " + (owner ? owner.name : "Банда"),
      room: 1, roomsTotal: 1, minibossRooms: [], isRed: d.tier === "rich", raidSquad: squad,
      lootGold: 0, lootStones: 0, roomText: "Война за " + d.name
    };
    s.combat = {
      mode: "gate", isBoss: isLastDist || lv >= 7, isSeoulMapWar: true,
      mapDistId: distId, mapPrevOwner: ownerId, mapGangLv: lv,
      enemy: {
        id: "turf_boss_" + ownerId,
        name: (owner ? (owner.ico + " " + owner.name) : "Вражеская банда") + " [Ур." + lv + " • " + gSt.members + " бойц.]",
        baseName: owner ? owner.leader : "Главарь района",
        rank: rankByLv,
        hp: hpScale, maxHp: hpScale, atk: atkScale, baseAtk: atkScale,
        def: Math.round(atkScale * 0.42), crit: 14 + lv,
        gold: 0, won: 0, exp: 0, stones: 0,
        isHorde: true, count: Math.min(8, Math.max(3, Math.floor(gSt.members / 4))), maxCount: Math.min(8, Math.max(3, Math.floor(gSt.members / 4))),
        poise: 140 + lv * 22, maxPoise: 140 + lv * 22, brokenTurns: 0,
        telegraph: (owner ? owner.leader : "Главарь") + " ведёт штурмовой отряд в контратаку!",
        specialMult: 1.85 + lv * 0.04, injuryChance: 10 + lv, bleedChance: 15,
        charging: false, stunned: false, bleedTurns: 0
      },
      turn: 1, guarding: false, counterReady: false, dodgeNext: false, shieldPct: 0,
      momentum: 25, playerLine: s.preferredLine || "vanguard", order: s.preferredOrder || "balanced",
      markedTurns: 0, allyDiedThisBattle: false, cooldowns: {},
      log: [{ type: "sys", text: "🗺️ [ВОЙНА ЗА " + d.name.toUpperCase() + "] Противник: " + (owner ? owner.name : "Банда") + " (Ур." + lv + ", " + gSt.members + " бойцов)!" + (isLastDist ? " Это их ПОСЛЕДНИЙ район — победа выбьет их из Сеула!" : "") }]
    };

    if (SL.core.assoc) SL.core.assoc.reportCrime("serious", "вооружённый захват района " + d.name + " (50%)");
    if (SL.core.audio) SL.core.audio.playSfx("alarm_raid");
    SL.core.state.screen = "combat";
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onMapWarVictory: function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (!s || !c || !c.isSeoulMapWar) return;
    this.ensureFields(s);
    var distId = c.mapDistId, prevOwner = c.mapPrevOwner, lv = c.mapGangLv || 1;
    var d = this.getDistrictById(distId);
    var oldGang = this.getGangById(prevOwner);

    s.seoulMap24.owners[distId] = "player";
    s.seoulMap24.defense[distId] = 65 + (s.gangState.level || 1) * 10;
    s.seoulMap24.totalCapturedByPlayer = (s.seoulMap24.totalCapturedByPlayer || 0) + 1;

    var lootWon = Math.round(((d ? d.income : 60000) * (2.5 + lv * 0.35)) / 1000) * 1000;
    var lootGold = 35 + lv * 22;
    s.won += lootWon;
    s.gold += lootGold;
    if (s.gangState) s.gangState.fear = Math.min(100, (s.gangState.fear || 0) + 8);
    if (SL.core.balance100) SL.core.balance100.markMajorCaptureNow(s);

    var leftCount = this.getGangDistricts(s, prevOwner).length;
    var elimTxt = "";
    if (leftCount === 0 && oldGang) {
      elimTxt = " ☠️ БАНДА «" + oldGang.name + "» ПОТЕРЯЛА ВСЕ РАЙОНЫ И УНИЧТОЖЕНА!";
      s.seoulMap24.lastWarFeed.unshift("Д" + s.day + ": 👑 " + (s.gangState.name || "Ты") + " выбил банду «" + oldGang.name + "» с карты Сеула!");
    } else {
      s.seoulMap24.lastWarFeed.unshift("Д" + s.day + ": 👑 " + (s.gangState.name || "Ты") + " захватил " + (d ? d.name : distId) + " у «" + (oldGang ? oldGang.name : "банды") + "»!");
    }
    if (s.seoulMap24.lastWarFeed.length > 12) s.seoulMap24.lastWarFeed.length = 12;

    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.tab = "empire";

    SL.core.state.addLog("good", "🗺️ РАЙОН «" + (d ? d.name : distId) + "» ЗАХВАЧЕН! Трофеи: +₩" + lootWon.toLocaleString("ru-RU") + ", +" + lootGold + " 🪙!" + elimTxt);
    SL.ui.toast("🗺️ " + (d ? d.name : "Район") + " теперь твой! +₩" + lootWon.toLocaleString("ru-RU"), "gold");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  onMapWarLoss: function() {
    var s = SL.core.state.run;
    if (!s) return;
    s.hp = Math.max(10, Math.floor(s.maxHp * 0.25));
    if (s.gangState) s.gangState.fighters = Math.max(0, (s.gangState.fighters || 0) - 2);
    s.combat = null; s.currentGate = null;
    SL.core.state.screen = "main";
    SL.core.state.tab = "empire";
    SL.ui.toast("☠️ Штурм района отбит — твоя группа отступила (-2 боевика).", "danger");
    SL.core.state.saveRun();
    SL.ui.render();
  },

  setFilter: function(f) { this._filter = f; SL.ui.render(); },
  selectDist: function(id) { this._selectedDist = id; SL.ui.render(); },

  // === РЕНДЕР БОЛЬШОЙ ИНТЕРАКТИВНОЙ КАРТЫ СЕУЛА (24 РАЙОНА + 20 БАНД) ===
  renderSeoulMegaMap: function(s) {
    this.ensureFields(s);
    var m = s.seoulMap24;
    var self = this;
    var myCnt = this.getPlayerDistrictCount(s);
    var mapInc = this.calcDailyMapIncome(s);
    var aliveGangs = SL.data.seoulGangs20.filter(function(g) { return self.getGangDistricts(s, g.id).length > 0; }).length;

    var filterBar = '<div class="sm-filter-row">' +
      [["all","🗺 Все 24"],["poor","🏚 Бедн."],["mid","🏙 Средн."],["rich","💎 Богат."],["gangs20","🏴 20 Банд"]].map(function(p) {
        return '<button class="chip ' + (self._filter === p[0] ? "active" : "") + '" onclick="SL.core.seoulMap.setFilter(\'' + p[0] + '\')">' + p[1] + '</button>';
      }).join("") + '</div>';

    if (this._filter === "gangs20") {
      // Полный справочник всех 20 банд Сеула с цветами, описаниями, числом бойцов и территорий!
      var cards20 = SL.data.seoulGangs20.map(function(g) {
        var dists = self.getGangDistricts(s, g.id);
        var elim = dists.length === 0;
        var clanObj = g.clan ? SL.data.greatClans[g.clan] : null;
        return '<div class="gang20-card ' + (elim ? "g20-eliminated" : "") + '" style="border-color:' + (elim ? "rgba(148,163,184,0.28)" : g.color) + ';">' +
          '<div class="row-between">' +
            '<div style="display:flex;align-items:center;gap:6px;"><span class="gang20-color-bar" style="background:' + g.color + ';color:' + g.color + ';"></span><b>' + g.ico + ' ' + g.name + '</b></div>' +
            '<span class="pill ' + (elim ? "pill-danger" : "pill-gold") + '">' + (elim ? "☠️ ВЫБИТА" : ("Ур." + g.lv + " • " + dists.length + " р-н")) + '</span>' +
          '</div>' +
          '<div style="font-size:11px;color:#cbd5e1;">Босс: <b>' + g.leader + '</b> • Состав: <b>' + g.members + ' бойц.</b>' + (clanObj ? (' • <span style="color:' + clanObj.color + ';font-weight:900;">' + clanObj.ico + ' ' + clanObj.name.split("«")[1].replace("»","") + '</span>') : ' • Независимые') + '</div>' +
          '<div class="txt-dim" style="font-size:11px;">' + g.desc + '</div>' +
          (dists.length ? '<div style="font-size:10.5px;color:#7dd3fc;">Районы: ' + dists.map(function(d) { return d.name; }).join(", ") + '</div>' : '<div style="font-size:10.5px;color:#fda4af;">Потеряла все территории и расформирована.</div>') +
        '</div>';
      }).join("");

      return '<div class="stack" style="gap:7px;">' +
        filterBar +
        '<div class="card row-between" style="font-size:12px;"><span>🏴 Активных банд в Сеуле: <b class="txt-gold">' + aliveGangs + '/20</b></span><span class="txt-dim">Уничтожить банду можно только забрав все её районы!</span></div>' +
        '<div class="stack" style="gap:6px;">' + cards20 + '</div>' +
      '</div>';
    }

    // SVG дороги + широкая извилистая Река Хан + 5 мостов!
    var drawnPairs = {};
    var roadLines = "";
    SL.data.seoulDistricts24.forEach(function(d) {
      (d.adj || []).forEach(function(nbId) {
        var key = d.id < nbId ? (d.id + "_" + nbId) : (nbId + "_" + d.id);
        if (drawnPairs[key]) return;
        drawnPairs[key] = true;
        var nb = self.getDistrictById(nbId);
        if (!nb) return;
        var isBridge = (d.y < 230 && nb.y > 240) || (nb.y < 230 && d.y > 240);
        roadLines += '<line x1="' + d.x + '" y1="' + d.y + '" x2="' + nb.x + '" y2="' + nb.y + '" stroke="' + (isBridge ? "rgba(251,191,36,0.52)" : "rgba(148,163,184,0.28)") + '" stroke-width="' + (isBridge ? "3" : "1.8") + '" ' + (isBridge ? '' : 'stroke-dasharray="4 3"') + ' />';
      });
    });

    var svgLayer =
      '<svg class="seoul-mega-svg" viewBox="0 0 660 410" preserveAspectRatio="none">' +
        // Силуэт границ Большого Сеула
        '<path d="M 45,105 Q 150,18 335,16 Q 520,18 625,100 Q 652,215 628,325 Q 520,398 315,396 Q 125,402 35,335 Q 16,225 45,105 Z" fill="rgba(30,41,59,0.28)" stroke="rgba(56,189,248,0.22)" stroke-width="2" />' +
        // Река Хан (Ханган) через весь Сеул с островом Ёыйдо!
        '<path d="M 0,218 Q 115,244 210,256 Q 325,242 445,226 Q 555,212 660,192" fill="none" stroke="rgba(14,165,233,0.28)" stroke-width="34" stroke-linecap="round" />' +
        '<path class="han-river-flow" d="M 0,218 Q 115,244 210,256 Q 325,242 445,226 Q 555,212 660,192" fill="none" stroke="rgba(125,211,252,0.55)" stroke-width="4" stroke-linecap="round" />' +
        '<text x="305" y="246" fill="rgba(186,230,253,0.55)" font-size="11" font-weight="900" letter-spacing="3">≈ РЕКА ХАН (ХАНГАН) ≈</text>' +
        '<text x="26" y="34" fill="rgba(148,163,184,0.45)" font-size="10" font-weight="900">СЕВЕР • КАНБУК (Клан Дракона 🐉)</text>' +
        '<text x="412" y="394" fill="rgba(251,191,36,0.52)" font-size="10" font-weight="900">ЮГ • КАННАМ (Неоновый Синдикат 🦊)</text>' +
        roadLines +
      '</svg>';

    var nodesHtml = SL.data.seoulDistricts24.map(function(d) {
      var ownerId = m.owners[d.id];
      var owner = self.getGangById(ownerId);
      var col = owner ? owner.color : "#94a3b8";
      var isPl = ownerId === "player";
      var isSel = self._selectedDist === d.id;
      var atkChk = self.canPlayerAttackDistrict(s, d.id);
      var dimmed = (self._filter !== "all" && d.tier !== self._filter);
      var tierTag = d.tier === "rich" ? "💎" : (d.tier === "mid" ? "🏙" : "🏚");
      var tierCls = d.tier === "rich" ? "sm-tier-rich" : (d.tier === "mid" ? "sm-tier-mid" : "sm-tier-poor");

      return '<button class="sm-node ' + (isPl ? "sm-player" : "") + ' ' + (isSel ? "sm-selected" : "") + ' ' + (atkChk.ok ? "sm-can-attack" : "") + ' ' + (dimmed ? "sm-dim" : "") + '" style="left:' + d.x + 'px;top:' + d.y + 'px;border-color:' + col + ';background:linear-gradient(160deg,' + col + '44, rgba(10,14,28,0.95));" onclick="SL.core.seoulMap.selectDist(\'' + d.id + '\')">' +
        '<div class="sm-node-top"><span>' + (owner ? owner.ico : "🏴") + '</span><span class="sm-tier-dot ' + tierCls + '">' + tierTag + ' Ур.' + (owner ? owner.lv : 1) + '</span></div>' +
        '<div class="sm-node-name">' + d.name + '</div>' +
      '</button>';
    }).join("");

    // Карточка выбранного района под картой!
    var selD = this.getDistrictById(this._selectedDist) || SL.data.seoulDistricts24[0];
    var selOwnerId = m.owners[selD.id];
    var selOwner = this.getGangById(selOwnerId);
    var selOwnerDists = this.getGangDistricts(s, selOwnerId).length;
    var selClan = (selOwner && selOwner.clan) ? SL.data.greatClans[selOwner.clan] : null;
    var atkChkSel = this.canPlayerAttackDistrict(s, selD.id);
    var tierName = selD.tier === "rich" ? "💎 Богатый район" : (selD.tier === "mid" ? "🏙 Средний район" : "🏚 Бедный район");

    var selCard =
      '<div class="card stack" style="gap:6px;border-color:' + (selOwner ? selOwner.color : "#38bdf8") + ';">' +
        '<div class="row-between">' +
          '<b style="font-size:14px;">📍 ' + selD.name + '</b>' +
          '<span class="pill pill-gold">' + tierName + ' • +₩' + Math.round(selD.income / 1000) + 'к/д</span>' +
        '</div>' +
        '<div style="font-size:12px;">' +
          'Владелец: <span class="gang20-color-bar" style="background:' + (selOwner ? selOwner.color : "#94a3b8") + ';color:' + (selOwner ? selOwner.color : "#94a3b8") + ';vertical-align:middle;"></span> ' +
          '<b>' + (selOwner ? (selOwner.ico + ' ' + selOwner.name + ' [Ур.' + selOwner.lv + ']') : 'Ничей') + '</b>' +
          ' • Состав: <b>' + (selOwner ? selOwner.members : 0) + ' бойц.</b> • Районов: <b>' + selOwnerDists + '</b>' +
        '</div>' +
        (selClan ? '<div style="font-size:11.5px;color:' + selClan.color + ';font-weight:900;">' + selClan.ico + ' Под флагом: ' + selClan.name + '</div>' : '') +
        (selOwner && selOwner.desc ? '<div class="txt-dim" style="font-size:11px;">' + selOwner.desc + '</div>' : '') +
        '<div class="txt-dim" style="font-size:11px;">Соседи по дорогам/мостам: ' + selD.adj.map(function(id) { var x = self.getDistrictById(id); return x ? x.name : id; }).join(", ") + '</div>' +
        (selOwnerId === "player"
          ? '<div class="txt-success" style="font-size:12px;font-weight:900;">👑 Это твой район! Защита: ' + (m.defense[selD.id] || 75) + '%</div>'
          : (atkChkSel.ok
            ? '<button class="btn btn-danger" onclick="SL.core.seoulMap.attackDistrict(\'' + selD.id + '\')">⚔️ НАЧАТЬ ЗАХВАТ РАЙОНА «' + selD.name.toUpperCase() + '»</button>'
            : '<button class="btn btn-ghost" disabled>🔒 ' + atkChkSel.reason + '</button>')) +
      '</div>';

    return '<div class="stack" style="gap:7px;">' +
      '<div class="card row-between" style="font-size:12px;padding:8px 10px !important;">' +
        '<span>👑 Твои районы: <b class="txt-gold">' + myCnt + '/24</b></span>' +
        '<span>💰 Дань карты: <b class="txt-success">+₩' + mapInc.toLocaleString("ru-RU") + '/д</b></span>' +
        '<span>🏴 Банд: <b>' + aliveGangs + '/20</b></span>' +
      '</div>' +
      filterBar +
      '<div class="seoul-mega-map-wrap">' +
        '<div class="seoul-mega-scroll">' +
          '<div class="seoul-mega-canvas">' + svgLayer + nodesHtml + '</div>' +
        '</div>' +
        '<div class="sm-legend-row">' +
          '<span>👈 Свайпай карту Сеула (24 р-на) 👉</span>' +
          '<span>🏚 Бедн. • 🏙 Средн. • 💎 Богат. • 🟡 Мосты</span>' +
        '</div>' +
      '</div>' +
      selCard +
    '</div>';
  }
};

// ==========================================
// 4. ИНТЕГРАЦИЯ ЭТАПОВ 1 И 2 В ДВИЖОК (v1.1.0)
// ==========================================
(function() {
  // 1. Миграция
  var origMig110 = SL.core.state.migrateRun;
  SL.core.state.migrateRun = function(raw) {
    var s = origMig110.call(this, raw);
    SL.core.pathTrain110.ensureFields(s);
    SL.core.seoulMap.ensureFields(s);
    s.version = "1.1.0";
    return s;
  };

  // 2. Ежедневный тик: спад баффа зала + выплата дани с 24-районной карты Сеула!
  var origNewDay110 = SL.core.time.onNewDay;
  SL.core.time.onNewDay = function() {
    origNewDay110.call(this);
    var s = SL.core.state.run;
    if (!s || SL.core.state.screen === "defeat") return;
    SL.core.pathTrain110.ensureFields(s);
    if (s.trainState.buffDays > 0) s.trainState.buffDays -= 1;

    if (s.gangState && s.gangState.created && !(SL.core.prison && SL.core.prison.isInPrison(s))) {
      var mapWon = SL.core.seoulMap.calcDailyMapIncome(s);
      if (mapWon > 0) {
        s.won += mapWon;
        SL.core.state.addLog("good", "🗺️ [ДАНЬ КАРТЫ СЕУЛА] Получено +₩" + mapWon.toLocaleString("ru-RU") + " с " + SL.core.seoulMap.getPlayerDistrictCount(s) + " подконтрольных районов!");
      }
    }
  };

  // 3. Боевой бафф «🔥 Разогрев зала» (+10% урона на 2 дня) в calcDamage!
  var origCalc110 = SL.core.combat.calcDamage;
  SL.core.combat.calcDamage = function(opts) {
    var out = origCalc110.call(this, opts);
    var s = SL.core.state.run;
    if (out && out.dmg > 0 && s && s.trainState && s.trainState.buffDays > 0) {
      out.dmg = Math.round(out.dmg * 1.10);
    }
    return out;
  };

  // 4. ХУК НА ВСЕ ФУНКЦИИ ТРЕНИРОВОК В СЕУЛЕ (лимит 2/день + потолок по рангу + бафф!)
  ["life", "seoul", "seoulLife", "jobs", "world", "state"].forEach(function(modKey) {
    var mod = SL.core[modKey];
    if (!mod || typeof mod !== "object") return;
    Object.keys(mod).forEach(function(fnKey) {
      if (typeof mod[fnKey] !== "function") return;
      if (!/^(do)?train/i.test(fnKey)) return;
      var origTrain = mod[fnKey];
      mod[fnKey] = function() {
        var s = SL.core.state.run;
        var arg0 = typeof arguments[0] === "string" ? arguments[0].toLowerCase() : null;
        var statHint = (["str", "agi", "vit", "int", "per"].indexOf(arg0) !== -1) ? arg0 : null;
        var chk = SL.core.pathTrain110.checkAndRegisterTrain(s, statHint);
        if (!chk.ok) return;
        var ret = origTrain.apply(this, arguments);
        SL.core.pathTrain110.finalizeTrain(s, chk);
        return ret;
      };
    });
  });

  // Плашка лимита тренировок и потолка ранга на вкладке «💼 Дела» (tabJobs)
  if (SL.ui.tabJobs) {
    var origTabJobs110 = SL.ui.tabJobs;
    SL.ui.tabJobs = function() {
      var html = origTabJobs110.call(this);
      var s = SL.core.state.run;
      if (!s) return html;
      SL.core.pathTrain110.ensureFields(s);
      var ts = s.trainState;
      var cap = SL.core.pathTrain110.getStatCapForRank(s.rank || "E");
      var left = Math.max(0, SL.core.pathTrain110.DAILY_TRAIN_LIMIT - ts.countToday);
      var banner =
        '<div class="train-bal-banner ' + (ts.buffDays > 0 ? "tb-buffed" : "") + '">' +
          '<div class="row-between"><b>🏋️ Баланс Тренировок Сеула</b><span class="pill ' + (left > 0 ? "pill-gold" : "pill-danger") + '">Сегодня: ' + ts.countToday + '/2</span></div>' +
          '<div class="txt-dim" style="font-size:11px;">Потолок зала для <b>' + (s.rank || "E") + '-ранга</b>: <b>' + cap + '</b> в каждой характеристике (выше — только через Врата и повышение ранга). ' + (ts.buffDays > 0 ? ('<b class="txt-gold">🔥 Бафф +10% урона (' + ts.buffDays + ' дн.)</b>') : 'Тренировка даёт бафф 🔥 +10% урона на 2 дня!') + '</div>' +
        '</div>';
      return banner + html;
    };
  }

  // 5. ЖЁСТКИЙ ЗАПРЕТ: НЕЛЬЗЯ ИМЕТЬ БИЗНЕС И БАНДУ ОДНОВРЕМЕННО!
  if (SL.core.gangs && SL.core.gangs.createGang) {
    var origCreateG110 = SL.core.gangs.createGang;
    SL.core.gangs.createGang = function() {
      var s = SL.core.state.run;
      if (SL.core.pathTrain110.hasBusiness(s)) {
        SL.ui.toast("🚫 Нельзя создать банду, пока у тебя есть легальный бизнес! Сначала продай все бизнесы.", "danger");
        return;
      }
      return origCreateG110.apply(this, arguments);
    };
  }

  if (SL.core.empire) {
    ["buyBusiness", "purchaseBusiness", "openBusiness", "createBusiness"].forEach(function(fnKey) {
      if (typeof SL.core.empire[fnKey] === "function") {
        var origBuyB110 = SL.core.empire[fnKey];
        SL.core.empire[fnKey] = function() {
          var s = SL.core.state.run;
          if (SL.core.pathTrain110.hasGang(s)) {
            SL.ui.toast("🚫 Нельзя открыть бизнес, пока ты главарь банды! Сначала распусти банду во вкладке Тени.", "danger");
            return;
          }
          return origBuyB110.apply(this, arguments);
        };
      }
    });

    // Предупреждение на экране Пути (Свет vs Тень) о запрете совмещения!
    if (SL.core.empire.renderEmpireTab) {
      var origRenderEmp110 = SL.core.empire.renderEmpireTab;
      SL.core.empire.renderEmpireTab = function() {
        var html = origRenderEmp110.call(this);
        var s = SL.core.state.run;
        if (!s) return html;
        var hasB = SL.core.pathTrain110.hasBusiness(s);
        var hasG = SL.core.pathTrain110.hasGang(s);

        if (hasB && hasG) {
          var conflictBanner =
            '<div class="path-lock-banner">' +
              '<b style="color:#ffe4e6;">⚖️ КОНФЛИКТ ПУТИ: НЕЛЬЗЯ ИМЕТЬ БИЗНЕС И БАНДУ ОДНОВРЕМЕННО!</b>' +
              '<div class="txt-dim" style="font-size:11.5px;">Выбери одну сторону: либо распусти банду, чтобы развивать бизнес, либо продай свои бизнесы, чтобы продолжить войну за Сеул!</div>' +
              '<button class="btn btn-danger" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.pathTrain110.openDisbandGangModal()">🏳️ Распустить банду и остаться в Бизнесе</button>' +
            '</div>';
          html = conflictBanner + html;
        } else if (hasG && this._view === "light") {
          var lockL = '<div class="path-lock-banner"><b>🔒 Бизнес заблокирован: ты главарь банды!</b><div class="txt-dim" style="font-size:11.5px;">Чтобы открыть легальный бизнес, сначала распусти банду.</div><button class="btn btn-danger" style="min-height:38px;padding:6px;font-size:12px;" onclick="SL.core.pathTrain110.openDisbandGangModal()">🏳️ Распустить банду</button></div>';
          html = lockL + html;
        } else if (hasB && this._view === "dark_preview") {
          var lockD = '<div class="path-lock-banner"><b>🔒 Создание банды заблокировано: у тебя есть бизнес!</b><div class="txt-dim" style="font-size:11.5px;">Нельзя владеть легальным бизнесом и преступной бандой одновременно — сначала продай все бизнесы на Светлой стороне.</div></div>';
          html = lockD + html;
        }
        return html;
      };
    }
  }

  // 6. ЗАМЕНЯЕМ СТАРУЮ МАЛЕНЬКУЮ 8-РАЙОННУЮ КАРТУ НА БОЛЬШУЮ 24-РАЙОННУЮ КАРТУ СЕУЛА (20 БАНД) + КНОПКУ РОСПУСКА БАНДЫ!
  if (SL.core.gangs && SL.core.gangs.renderDarkSideScreen) {
    var origDark110 = SL.core.gangs.renderDarkSideScreen;
    SL.core.gangs.renderDarkSideScreen = function() {
      var html = origDark110.call(this);
      var s = SL.core.state.run;
      if (!s || !s.gangState || !s.gangState.created) return html;

      // Кнопка «🏳️ Распустить банду» внизу экрана банды
      var disbandBtn = '<button class="btn btn-ghost" style="min-height:38px;padding:6px;font-size:11.5px;margin-top:6px;border-color:rgba(244,63,94,0.4) !important;color:#fda4af !important;" onclick="SL.core.pathTrain110.openDisbandGangModal()">🏳️ Распустить банду (освободить путь для Бизнеса)</button>';

      if (this._activeSubTab === "map") {
        // Вставляем новую 24-районную карту Сеула сразу после подвкладок и убираем старую маленькую карту!
        var endTabs = html.indexOf('</div>', html.indexOf('gw-subtab-grid'));
        if (endTabs !== -1) {
          html = html.slice(0, endTabs + 6) + SL.core.seoulMap.renderSeoulMegaMap(s) + disbandBtn;
          return html;
        }
      }
      return html + disbandBtn;
    };
  }

  // Синхронизируем счётчик районов банды с новой 24-районной картой (чтобы Чёрный Склад открывался от ≥2 районов карты!)
  if (SL.core.gangsV2 && SL.core.gangsV2.getOwnedDistrictCount) {
    var origOwnCnt110 = SL.core.gangsV2.getOwnedDistrictCount;
    SL.core.gangsV2.getOwnedDistrictCount = function(s) {
      var cOld = origOwnCnt110.call(this, s);
      var cNew = SL.core.seoulMap.getPlayerDistrictCount(s);
      return Math.max(cOld, cNew);
    };
  }

  // 7. Победа / Поражение в штурме района на 24-районной карте Сеула!
  var origVic110 = SL.core.combat.onVictory;
  SL.core.combat.onVictory = function() {
    var s = SL.core.state.run, c = s ? s.combat : null;
    if (c && c.isSeoulMapWar) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origVic110.call(this);
        SL.core.combat3._pendingVictory = function() {
          if (SL.core.audio) SL.core.audio.playSfx("victory");
          SL.core.seoulMap.onMapWarVictory();
        };
        return;
      }
      SL.core.seoulMap.onMapWarVictory();
      return;
    }
    return origVic110.call(this);
  };

  var origDef110 = SL.core.state.triggerDefeat;
  SL.core.state.triggerDefeat = function(cause, repPenalty) {
    var s = this.run, c = s ? s.combat : null;
    if (c && c.isSeoulMapWar) {
      if (SL.core.combat3 && SL.core.combat3._capturing) {
        origDef110.call(this, cause, repPenalty);
        if (SL.core.combat3._pendingDefeat) SL.core.combat3._pendingDefeat.exec = function() { SL.core.seoulMap.onMapWarLoss(); };
        return;
      }
      SL.core.seoulMap.onMapWarLoss();
      return;
    }
    return origDef110.call(this, cause, repPenalty);
  };

  // 8. Версия v1.1.0 на Титульном экране
  var origViewTitle110 = SL.ui.viewTitle;
  SL.ui.viewTitle = function() {
    return origViewTitle110.call(this).replace(
      /v[01]\.\d+\.\d+[^<"]*/,
      "v1.1.0 • Карта Сеула (24 района, 20 Банд), Баланс Зала и Выбор Пути"
    );
  };
})();
